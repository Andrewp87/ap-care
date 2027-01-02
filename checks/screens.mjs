// Opens every screen as each role and compares what is there with screens.json. See README.md.
import fs from "fs";
import { execSync } from "child_process";
import { chromium } from "playwright";
import { NOW, ROLES, startServer } from "./server.mjs";

const PORT = 4173;
const LIST = new URL("./screens.json", import.meta.url);
const accept = process.argv.includes("--accept");

// Builds a copy of the app that talks to the stand-in below, never to the real database
execSync("npx vite build --outDir checks/dist --emptyOutDir", {
  cwd: new URL("..", import.meta.url),
  stdio: "inherit",
  env: { ...process.env, VITE_SUPABASE_URL: `http://localhost:${PORT}/api`, VITE_SUPABASE_ANON_KEY: "check" },
});
const server = await startServer(PORT);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
const found = {}; // { screen: { item: "SDMFP" } }
const crashes = [];

for (const role of Object.keys(ROLES)) {
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 }, locale: "en-GB", timezoneId: "Europe/London" });
  await page.clock.setFixedTime(NOW);
  page.setDefaultTimeout(10000);
  let fault = "";
  let loading = 0;
  page.on("pageerror", (e) => (fault = e.message));
  page.on("request", () => loading++);
  page.on("requestfinished", () => loading--);
  page.on("requestfailed", () => loading--);

  const settle = async () => {
    await page.waitForTimeout(120);
    for (let i = 0; i < 100; i++) {
      const syncing = await page.locator("header button", { hasText: /^Syncing\.\.\.$/ }).count().catch(() => 0);
      if (loading <= 0 && syncing === 0) break;
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(80);
  };
  async function open() {
    await page.goto(`http://localhost:${PORT}/`);
    await settle();
    if (await page.locator("#login-email").count()) {
      await page.fill("#login-email", `${role}@sample.test`);
      await page.fill("#login-password", "sample");
      await page.click("button[type=submit]");
      await page.waitForTimeout(150);
      if (await page.locator("#mfa-verify-code").count()) {
        await page.fill("#mfa-verify-code", "123456");
        await page.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
      }
    }
    await page.locator("text=Ann Sample").first().waitFor();
    await settle();
  }
  // Opens one screen and lists its headings, labels, buttons, columns and boxes
  async function screen(name, area, openIt) {
    try {
      await openIt();
    } catch {
      fault ||= "could not be opened";
    }
    await settle();
    if (!fault && (await page.locator("text=Something went wrong").count())) fault = "shows the error message";
    if (fault) {
      crashes.push(`${ROLES[role]}: ${name}: ${fault}`);
      fault = "";
      await open();
      return;
    }
    const items = await page.locator(area).first().evaluate((node) => {
      const kind = { h1: "heading", h2: "heading", h3: "heading", h4: "heading", th: "column", legend: "label", strong: "text" };
      const text = [...node.querySelectorAll("h1,h2,h3,h4,label,legend,th,button,strong")].map((el) => {
        const tag = el.tagName.toLowerCase();
        const raw = (el.innerText || "").trim().split("\n")[0].replace(/\d+/g, "#");
        return [kind[tag] || tag, raw === "Syncing..." ? "Sync" : raw];
      });
      const boxes = [...node.querySelectorAll("input,select,textarea")].map((el) => ["box", el.getAttribute("aria-label") || el.placeholder]);
      return [...text, ...boxes].filter((item) => item[1]).map((item) => item.join(": "));
    });
    for (const item of new Set(items)) {
      found[name] ??= {};
      found[name][item] = (found[name][item] || "") + role;
    }
  }

  const mainTabs = page.locator('nav[aria-label="Primary sections"] button');
  const subTabs = page.locator("nav").nth(1).locator("button");
  const go = async (section, tab) => {
    await mainTabs.getByText(section, { exact: true }).click();
    if (tab) await subTabs.getByText(tab, { exact: true }).click();
    await settle();
  };
  const closeWindow = async () => {
    const button = page.locator("div.fixed button", { hasText: /^(Close|Cancel|Return)$/ }).first();
    if (await button.count()) await button.click();
    if (await page.locator("div.fixed").count()) await open();
  };
  const main = (text) => page.locator("main button", { hasText: text }).first();

  await screen("Sign-in page", "body", () => page.goto(`http://localhost:${PORT}/`));
  try {
    await open();
  } catch {
    // Report it and carry on with the other roles
    crashes.push(`${ROLES[role]}: signed in, but no child appeared`);
    await page.close();
    continue;
  }
  if (role === "P") {
    await screen("Parent portal", "body", async () => {});
  } else {
    for (const section of await mainTabs.allInnerTexts()) {
      await go(section);
      const tabs = (await page.locator("nav").count()) > 1 ? await subTabs.allInnerTexts() : [""];
      for (const tab of tabs) await screen(tab ? `${section} > ${tab}` : section, "body", () => go(section, tab));
    }
    for (const tab of ["Overview", "Health", "Learning", "Safeguarding", "Edit"]) {
      await go("Floor");
      await main(/^Ann Sample$/).click();
      const button = page.locator("[role=dialog] button", { hasText: new RegExp(`^${tab}`) }).first();
      if (await button.count()) await screen(`Child profile > ${tab}`, "[role=dialog]", () => button.click());
      await closeWindow();
    }
    const windows = [
      ["Edit SEND plan", "Children", "SEND & APDR", main("Two-word phrases")],
      ["Edit two-year check", "Children", "Two-Year Check", main("Two words")],
      ["Activity details", "Children", "Activities", main("View steps")],
      ["Void a medicine record", "Floor", "Medicines & Accidents", main(/^Void/)],
      ["Sleep check", "Floor", "", main(/check/i)],
      ["Sign a child out", "Floor", "", main(/^Sign out$/)],
      ["Start a fire roll call", "Floor", "", page.locator("header button", { hasText: "Fire roll call" })],
    ];
    for (const [name, section, tab, button] of windows) {
      await go(section, tab);
      if (await button.count()) await screen(name, "div.fixed", () => button.click());
      await closeWindow();
    }
    await screen("Fire roll call", "section.border-2", async () => {
      await page.locator("header button", { hasText: "Fire roll call" }).click();
      await page.locator("div.fixed button", { hasText: "Fire Drill" }).click();
    });
    await screen("End a roll call with a child missing", "div.fixed", () => page.locator("header button", { hasText: "End roll call" }).click());
    await closeWindow();
    await screen("Lock screen", "body", () => page.locator("header button", { hasText: /^Lock$/ }).click());
  }
  await page.close();
}
await browser.close();
server.close();

if (accept) {
  const sorted = Object.fromEntries(
    Object.entries(found).map(([name, items]) => [name, Object.fromEntries(Object.entries(items).sort(([a], [b]) => (a < b ? -1 : 1)))])
  );
  fs.writeFileSync(LIST, JSON.stringify(sorted, null, 1) + "\n");
}
const expected = JSON.parse(fs.readFileSync(LIST, "utf8"));
const problems = crashes.map((c) => `CRASHED  ${c}`);
const names = (letters) => letters.map((l) => ROLES[l]).join(", ");
for (const [name, items] of Object.entries(expected)) {
  for (const [item, roles] of Object.entries(items)) {
    const now = found[name]?.[item] || "";
    const lost = [...roles].filter((r) => !now.includes(r));
    const gained = [...now].filter((r) => !roles.includes(r));
    if (lost.length) problems.push(`REMOVED  ${name}: "${item}" for ${names(lost)}`);
    if (gained.length) problems.push(`NOW SEEN ${name}: "${item}" by ${names(gained)}`);
  }
}
for (const [name, items] of Object.entries(found)) {
  for (const item of Object.keys(items)) if (!expected[name]?.[item]) console.log(`new      ${name}: "${item}"`);
}
if (problems.length) {
  console.error(`\n${problems.join("\n")}\n\n${problems.length} problem(s). If you meant to remove something, run "npm run accept" and commit screens.json.`);
  process.exit(1);
}
const total = Object.values(expected).reduce((n, items) => n + Object.keys(items).length, 0);
console.log(`\nAll ${Object.keys(expected).length} screens opened for every role that can see them. All ${total} listed items are present.`);
process.exit(0);
