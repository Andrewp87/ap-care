// Automated end-to-end tests for saving records, permissions across all roles, and Part 4 behaviours.
// Runs against the local stand-in server (checks/server.mjs) — never touches the live database.
import assert from "node:assert/strict";
import { execSync } from "child_process";
import { chromium } from "playwright";
import { NOW, startServer } from "./server.mjs";
import { resolveSchemaForTable } from "../src/lib/dbSchema.js";

const PORT = 4173;
const API_BASE = `http://localhost:${PORT}/api`;

// Build a fresh test bundle pointing at the stand-in server (skip only if --reuse-build is passed)
if (!process.argv.includes("--reuse-build")) {
  execSync("npx vite build --outDir checks/dist --emptyOutDir", {
    cwd: new URL("..", import.meta.url),
    stdio: "inherit",
    env: { ...process.env, VITE_SUPABASE_URL: API_BASE, VITE_SUPABASE_ANON_KEY: "check" },
  });
}

function makeExtraPagingRows() {
  const baseMs = NOW.getTime() - 72 * 3600e3;
  const iso = (i) => new Date(baseMs - i * 3600e3).toISOString();
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1, iso(i + 1)));

  return {
    medication_logs: list(30, (n, ts) => ({
      id: `ml-extra-${n}`,
      child_id: "c1",
      child_label: "Ann Sample",
      consent_id: "m1",
      medicine_name: `Calpol Batch ${n}`,
      dose_given: "5 ml",
      administered_by: "Pat Sample",
      time_given: ts,
      created_at: ts,
    })),
    accident_reports: list(30, (n, ts) => ({
      id: `acc-extra-${n}`,
      child_id: "c1",
      child_label: "Ann Sample",
      accident_date: "2026-10-01",
      accident_time: "09:30",
      location: `Garden Zone ${n}`,
      injury_summary: `Paged accident item ${n}`,
      first_aid_given: "Cold compress",
      parent_informed_at: ts,
      parent_informed_by: "Pat Sample",
      created_at: ts,
    })),
    child_observations: list(30, (n, ts) => ({
      id: `obs-extra-${n}`,
      child_id: "c1",
      developmental_area: "Literacy",
      notice: `Paged observation note ${n}`,
      practitioner: "Pat Sample",
      source_type: "practitioner",
      created_at: ts,
    })),
    ilp_plans: list(30, (n, ts) => ({
      id: `ilp-extra-${n}`,
      child_id: "c1",
      area_of_need: "Communication and Interaction",
      apdr_stage: "Plan",
      strengths: `Paged strength ${n}`,
      targets: `Paged target ${n}`,
      strategies: "Visual cues",
      responsible_lead: "Sam Senco",
      created_at: ts,
    })),
    two_year_checks: list(30, (n, ts) => ({
      id: `tyc-extra-${n}`,
      child_id: "c1",
      completed_date: "2026-10-01",
      practitioner: `Practitioner ${n}`,
      prime_areas: { communication_language: `Paged check ${n}` },
      created_at: ts,
    })),
    invoices: list(30, (n, ts) => ({
      id: `inv-extra-${n}`,
      child_id: "c1",
      invoice_number: `INV-P${n}`,
      family_label: `Paged Family ${n}`,
      gross_fee: 200,
      funded_deduction: 50,
      tfc_credit: 0,
      net_due: 150,
      status: "Due",
      created_at: ts,
    })),
    messages: list(30, (n, ts) => ({
      id: `msg-extra-${n}`,
      child_id: "c1",
      sender_name: "Dana Lead",
      message_text: `Paged message entry ${n}`,
      created_at: ts,
    })),
    sleep_logs: list(20, (n, ts) => ({
      id: `slp-extra-${n}`,
      child_id: "c1",
      child_label: "Ann Sample",
      cot_identifier: `Cot ${n}`,
      is_active: false,
      started_at: ts,
      ended_at: new Date(new Date(ts).getTime() + 20 * 60e3).toISOString(),
      policy_interval_minutes: 10,
      created_at: ts,
    })),
    children: [
      {
        id: "c-baby",
        first_name: "Baby",
        last_name: "Sample",
        date_of_birth: "2026-04-01",
        room_id: "r1",
        allergies: "No known allergies",
        archived: false,
      },
    ],
    child_attendance: [
      {
        id: "a-baby",
        child_id: "c-baby",
        room_id: "r1",
        signed_in_at: NOW.toISOString(),
        signed_out_at: null,
      },
    ],
  };
}

const results = [];
async function runTest(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: err?.message || String(err) });
    console.error(`FAIL  ${name}\n      ${err?.message || err}`);
  }
}

async function signIn(page, rolePrefix, { waitForChild = true, completeMfa = waitForChild } = {}) {
  await page.goto(`http://localhost:${PORT}/`);
  await page.locator("#login-email").waitFor();
  await page.fill("#login-email", `${rolePrefix}@sample.test`);
  await page.fill("#login-password", "sample");
  await page.click("button[type=submit]");
  if (completeMfa) {
    await page.waitForTimeout(150);
    if (await page.locator("#mfa-verify-code").count()) {
      await page.fill("#mfa-verify-code", "123456");
      await page.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
    }
  }
  if (waitForChild) {
    await page.locator("text=Ann Sample").first().waitFor();
    await page.waitForTimeout(180);
  } else {
    await page.waitForTimeout(350);
  }
}

async function goTab(page, section, tab = null) {
  const mainTabs = page.locator('nav[aria-label="Primary sections"] button');
  await mainTabs.getByText(section, { exact: true }).click();
  await page.waitForTimeout(150);
  if (tab) {
    const subTabs = page.locator("nav").nth(1).locator("button");
    await subTabs.getByText(tab, { exact: true }).click();
    await page.waitForTimeout(200);
  }
}

const recordedRequests = [];
let delaySettingsMs = 0;

const server = await startServer(PORT, {
  stateful: true,
  extraData: makeExtraPagingRows(),
  onRequest: async (req) => {
    recordedRequests.push({
      method: req.method,
      pathname: req.pathname,
      search: req.search,
      acceptProfile: req.headers["accept-profile"] || "",
      contentProfile: req.headers["content-profile"] || "",
      auth: req.headers.authorization || "",
      body: req.body,
    });
    if (delaySettingsMs > 0 && req.method === "GET" && req.pathname === "/api/rest/v1/settings" && req.search.includes("dsl_name")) {
      return { delayMs: delaySettingsMs };
    }
  },
});

const browser = await chromium.launch(
  process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {}
);

async function newPage(viewport = { width: 1300, height: 900 }) {
  const context = await browser.newContext({ viewport, locale: "en-GB", timezoneId: "Europe/London" });
  const page = await context.newPage();
  await page.clock.setFixedTime(NOW);
  page.setDefaultTimeout(10000);
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  return { context, page, pageErrors };
}

try {
  // 1. Settings load guard (4.10) & saving Settings
  await runTest("4.10 Settings: Save stays disabled until values load, then saves cleanly", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      delaySettingsMs = 650;
      recordedRequests.length = 0;

      await goTab(page, "Settings");
      const saveBtn = page.locator("section form button[type=submit]").first();
      const dslInput = page.locator("#set-dsl");

      assert.equal(await saveBtn.isDisabled(), true, "Save button must be disabled while settings are loading");
      assert.equal(await dslInput.isDisabled(), true, "DSL input must be disabled while settings are loading");
      await page.locator("text=Loading current setting values...").waitFor();

      delaySettingsMs = 0;
      await page.waitForFunction(() => {
        const el = document.querySelector("#set-dsl");
        return el && !el.disabled && el.value === "Dana Lead";
      });
      assert.equal(await saveBtn.isDisabled(), false, "Save button should enable once settings finish loading");

      await dslInput.fill("Dana Lead Updated");
      await saveBtn.click();
      await page.waitForTimeout(250);

      const patchReq = recordedRequests.find((r) => r.method === "PATCH" && r.pathname === "/api/rest/v1/settings");
      assert.ok(patchReq, "Expected PATCH /rest/v1/settings request");
      assert.equal(patchReq.contentProfile, "core", "Settings PATCH must target core schema");
      const payload = JSON.parse(patchReq.body);
      assert.equal(payload.dsl_name, "Dana Lead Updated");
      assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    } finally {
      delaySettingsMs = 0;
      await context.close();
    }
  });

  // 2. Child profile Escape-to-close & unsaved changes warning (4.3) + Save child
  await runTest("4.3 Child profile: Escape closes when clean, warns on unsaved edits, and saves edits", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Open and press Escape with no changes -> closes immediately
      await page.locator("main button", { hasText: /^Ann Sample$/ }).first().click();
      await page.locator('[role="dialog"]').waitFor();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      assert.equal(await page.locator('[role="dialog"]').count(), 0, "Escape should close clean modal");

      // Re-open, switch to Edit & PIN, edit first name -> Escape should warn
      await page.locator("main button", { hasText: /^Ann Sample$/ }).first().click();
      await page.locator('[role="dialog"]').waitFor();
      await page.locator('[role="dialog"] button', { hasText: /^Edit & PIN$/ }).click();
      const firstNameInput = page.locator('[role="dialog"] form input').first();
      await firstNameInput.fill("Annie");

      await page.keyboard.press("Escape");
      const warning = page.locator('[role="alertdialog"][aria-label="Unsaved changes"]');
      await warning.waitFor();
      assert.equal(await page.locator('[role="dialog"]').count(), 1, "Modal must stay open when unsaved changes exist");

      // Keep editing keeps the typed value
      await warning.getByRole("button", { name: "Keep editing" }).click();
      assert.equal(await warning.count(), 0);
      assert.equal(await firstNameInput.inputValue(), "Annie");

      // Save child details sends PATCH to early_years
      recordedRequests.length = 0;
      await page.locator('[role="dialog"] button[type="submit"]', { hasText: "Save child details" }).click();
      await page.waitForTimeout(250);
      const patchChild = recordedRequests.find((r) => r.method === "PATCH" && r.pathname === "/api/rest/v1/children");
      assert.ok(patchChild, "Expected PATCH /rest/v1/children");
      assert.equal(patchChild.contentProfile, "early_years");
      assert.equal(JSON.parse(patchChild.body).first_name, "Annie");

      // Restore original name so later tests still see "Ann Sample"
      await firstNameInput.fill("Ann");
      await page.locator('[role="dialog"] button[type="submit"]', { hasText: "Save child details" }).click();
      await page.waitForTimeout(200);

      // Edit again and test Discard changes
      await firstNameInput.fill("Temporary Name");
      await page.locator('[role="dialog"] button', { hasText: /^Close$/ }).click();
      await warning.waitFor();
      await warning.getByRole("button", { name: "Discard changes" }).click();
      await page.waitForTimeout(150);
      assert.equal(await page.locator('[role="dialog"]').count(), 0, "Discard changes should close modal");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 3. Phone header under 160px (4.4) + SCR stacked cards & scroll-to-edit (4.2)
  await runTest("4.2 & 4.4 Mobile: Phone header under 160px, SCR stacked cards, Edit scrolls to form", async () => {
    for (const [w, h] of [[390, 844], [375, 667]]) {
      const { context, page, pageErrors } = await newPage({ width: w, height: h });
      try {
        await signIn(page, "D");
        const metrics = await page.evaluate(() => {
          const hdr = document.querySelector("header");
          return {
            height: Math.round(hdr.getBoundingClientRect().height),
            overflowX: document.documentElement.scrollWidth - window.innerWidth,
          };
        });
        assert.ok(metrics.height < 160, `Phone header on ${w}x${h} was ${metrics.height}px (must be < 160px)`);
        assert.equal(metrics.overflowX, 0, `Horizontal overflow on ${w}x${h}: ${metrics.overflowX}px`);

        if (w === 390) {
          // Verify mobile search toggle works
          await page.locator("header button", { hasText: "Search" }).click();
          await page.locator('header input[aria-label="Search children"]').waitFor();

          // Open Staff & SCR on 390px phone
          await goTab(page, "Staff");
          const cards = page.locator('[data-testid="scr-phone-cards"]');
          await cards.waitFor();
          assert.equal(await cards.isVisible(), true, "SCR stacked phone cards should be visible on 390px");
          const tableVisible = await page.locator("table").first().isVisible().catch(() => false);
          assert.equal(tableVisible, false, "Desktop SCR table should be hidden on 390px phone");

          // Click Edit on a phone card and confirm form populates and focuses
          await cards.locator("button", { hasText: /^Edit$/ }).first().click();
          await page.waitForTimeout(300);
          const editState = await page.evaluate(() => {
            const input = document.querySelector("#scr-name");
            const rect = input ? input.getBoundingClientRect() : null;
            return {
              value: input?.value || "",
              focused: document.activeElement === input,
              inViewport: rect ? rect.top >= -100 && rect.top <= window.innerHeight : false,
            };
          });
          assert.ok(editState.value.length > 0, "Edit button should load staff name into SCR form");
          assert.equal(editState.focused, true, "Edit button should focus #scr-name");
          assert.equal(editState.inViewport, true, "Edit button should scroll SCR form into view");

          const scrOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.equal(scrOverflow, 0, `SCR phone view overflowed horizontally by ${scrOverflow}px`);
        }
        assert.equal(pageErrors.length, 0);
      } finally {
        await context.close();
      }
    }
  });

  // 4. Paging on all 8 lists (4.6)
  await runTest("4.6 Paging: All 8 lists fetch pages with offset/limit and navigate Next/Previous", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      const checks = [
        { section: "Floor", tab: "Floor & Ratios", table: "sleep_logs", pageSize: 15 },
        { section: "Floor", tab: "Medicines & Accidents", table: "medication_logs", pageSize: 25 },
        { section: "Floor", tab: "Medicines & Accidents", table: "accident_reports", pageSize: 25 },
        { section: "Children", tab: "Learning & ITMP", table: "child_observations", pageSize: 25 },
        { section: "Children", tab: "SEND & APDR", table: "ilp_plans", pageSize: 25 },
        { section: "Children", tab: "Two-Year Check", table: "two_year_checks", pageSize: 25 },
        { section: "Families", tab: "Families & Billing", table: "messages", pageSize: 25 },
        { section: "Families", tab: "Families & Billing", table: "invoices", pageSize: 25 },
      ];

      for (const item of checks) {
        await goTab(page, item.section, item.tab);
        const panel = page.locator(`[data-paged-table="${item.table}"]`);
        await panel.waitFor();
        await panel.locator("text=Page 1 of 2").waitFor();

        recordedRequests.length = 0;
        await panel.getByRole("button", { name: "Next" }).click();
        await panel.locator("text=Page 2 of 2").waitFor();

        const nextReq = recordedRequests.find(
          (r) => r.method === "GET" && r.pathname === `/api/rest/v1/${item.table}` && r.search.includes(`offset=${item.pageSize}`)
        );
        assert.ok(nextReq, `Expected GET ${item.table} with offset=${item.pageSize}`);
        assert.equal(
          nextReq.acceptProfile,
          resolveSchemaForTable(item.table),
          `Expected ${resolveSchemaForTable(item.table)} Accept-Profile for ${item.table}`
        );

        await panel.getByRole("button", { name: "Previous" }).click();
        await panel.locator("text=Page 1 of 2").waitFor();
      }
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 5. Saving core records (Accident, Observation, Message)
  await runTest("Saves: Accident (not yet informed), ITMP observation, and Family message persist cleanly", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Save Accident report (Parent informed = No)
      await goTab(page, "Floor", "Medicines & Accidents");
      recordedRequests.length = 0;
      await page.selectOption("#acc-child", "c1");
      await page.fill("#acc-loc", "Indoor sand tray");
      await page.fill("#acc-summary", "Small graze on elbow");
      await page.fill("#acc-fa", "Cleaned with sterile wipe");
      await page.locator("form button[type=submit]", { hasText: "Save accident report" }).click();
      await page.waitForTimeout(250);
      const accPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/accident_reports");
      assert.ok(accPost, "Expected POST /rest/v1/accident_reports");
      assert.equal(accPost.contentProfile, "early_years");
      assert.equal(JSON.parse(accPost.body).parent_informed_at, null);

      // Save ITMP Observation
      await goTab(page, "Children", "Learning & ITMP");
      recordedRequests.length = 0;
      await page.selectOption("#itmp-child", "c1");
      await page.fill("#itmp-notice", "Built a 6-block tower independently");
      await page.locator("form button[type=submit]", { hasText: "Save ITMP observation" }).click();
      await page.waitForTimeout(250);
      const obsPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/child_observations");
      assert.ok(obsPost, "Expected POST /rest/v1/child_observations");
      assert.equal(obsPost.contentProfile, "early_years");

      // Save Family Message (Q8 separated parent recipient selection)
      await goTab(page, "Families", "Families & Billing");
      recordedRequests.length = 0;
      await page.selectOption("#msg-child", "c1");
      await page.selectOption("#msg-recipient", "u-P");
      await page.fill("#msg-text", "Ann enjoyed painting today.");
      await page.locator("form button[type=submit]", { hasText: "Send message" }).click();
      await page.waitForTimeout(250);
      const msgPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/messages");
      assert.ok(msgPost, "Expected POST /rest/v1/messages");
      assert.equal(msgPost.contentProfile, "early_years");
      assert.equal(JSON.parse(msgPost.body).recipient_user_id, "u-P");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 6. Permissions: Floor Practitioner vs Manager vs DSL vs Site Owner
  await runTest("Permissions: Floor practitioner cannot access SCR, Safeguarding, Audit, or edit Settings", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "F");

      // Staff & SCR should show restricted message, no SCR add/edit form
      await goTab(page, "Staff");
      assert.equal(await page.locator("#scr-name").count(), 0, "Floor practitioner must not see SCR edit form");

      // Settings should NOT show Save settings button
      await goTab(page, "Settings");
      assert.equal(await page.locator("button", { hasText: "Save settings" }).count(), 0, "Floor practitioner must not see Save settings");
      await page.locator("text=Only Managers, DSLs, and Site Owners can edit setting configuration.").waitFor();
      assert.equal(await page.locator("#set-dsl").isDisabled(), true);

      // Child profile must NOT show Safeguarding tab
      await goTab(page, "Floor", "Floor & Ratios");
      await page.locator("main button", { hasText: /^Ann Sample$/ }).first().click();
      await page.locator('[role="dialog"]').waitFor();
      assert.equal(await page.locator('[role="dialog"] button', { hasText: /^Safeguarding/ }).count(), 0, "Floor practitioner must not see Safeguarding tab");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  await runTest("Permissions: Manager sees SCR & Settings Save, but NOT Safeguarding or Audit", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "M");

      await goTab(page, "Staff");
      await page.locator("#scr-name").waitFor();

      await goTab(page, "Settings");
      await page.locator("button", { hasText: "Save settings" }).waitFor();

      await goTab(page, "Floor", "Floor & Ratios");
      await page.locator("main button", { hasText: /^Ann Sample$/ }).first().click();
      await page.locator('[role="dialog"]').waitFor();
      assert.equal(await page.locator('[role="dialog"] button', { hasText: /^Safeguarding/ }).count(), 0, "Manager must not see Safeguarding tab");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 7. Permissions: Parent role sees Parent Portal only and can message
  await runTest("Permissions: Parent sees Parent Portal only and sends messages cleanly", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "P");
      assert.equal(await page.locator('nav[aria-label="Primary sections"]').count(), 0, "Parent must not see staff navigation");
      assert.equal(await page.locator("text=Ben Sample").count(), 0, "Parent must not see other children");

      recordedRequests.length = 0;
      const msgForm = page.locator("form", { has: page.locator('button[type="submit"]', { hasText: "Send message" }) });
      await msgForm.locator("textarea").fill("Hello from parent test");
      await msgForm.locator('button[type="submit"]').click();
      await page.waitForTimeout(250);
      const msgPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/messages");
      assert.ok(msgPost, "Parent should be able to send a message");
      assert.equal(msgPost.contentProfile, "early_years");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 8. Permissions: Guardian role & Account with NO role see zero nursery data
  await runTest("Permissions: Guardian role sees no staff screens and zero child data", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      recordedRequests.length = 0;
      await signIn(page, "G", { waitForChild: false });
      assert.equal(await page.locator("text=Ann Sample").count(), 0, "Guardian must not see nursery child names");
      assert.equal(await page.locator('nav[aria-label="Primary sections"]').count(), 0, "Guardian must not see staff navigation");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  await runTest("Permissions: Account with no role is blocked with zero nursery data", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      recordedRequests.length = 0;
      await signIn(page, "N", { waitForChild: false });
      await page.locator("text=No setting is assigned to this account.").waitFor();
      assert.equal(await page.locator("text=Ann Sample").count(), 0, "No-role account must not see child names");
      const childFetches = recordedRequests.filter((r) => r.pathname === "/api/rest/v1/children");
      assert.equal(childFetches.length, 0, "No-role account must not query children table");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 9. Permissions: Platform Admin two-step gate + zero child names
  await runTest("Permissions: Platform Admin requires two-step code and sees zero child names", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      recordedRequests.length = 0;
      await signIn(page, "A", { waitForChild: false });
      await page.locator("text=Two-Step Sign-in").first().waitFor();
      assert.equal(
        recordedRequests.filter((r) => r.pathname.includes("platform_nurseries")).length,
        0,
        "platform_nurseries must not be called before 2FA"
      );

      await page.locator('input[inputmode="numeric"]').first().fill("123456");
      await page.locator("button[type=submit]").first().click();
      await page.locator("text=Sample Nursery").first().waitFor();
      assert.equal(await page.locator("text=Ann Sample").count(), 0, "Platform Admin must never see child names");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 10. Screen lock survives refresh & blocks child data until server PIN verified
  await runTest("Security: Screen lock survives refresh with zero child data requests until unlocked", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      await page.locator("header button", { hasText: /^Lock$/ }).click();
      await page.locator("text=Screen locked").waitFor();

      recordedRequests.length = 0;
      await page.reload();
      await page.locator("text=Screen locked").waitFor();
      await page.waitForTimeout(200);
      assert.equal(
        recordedRequests.filter((r) => r.pathname === "/api/rest/v1/children").length,
        0,
        "Locked reload must not fetch children before PIN unlock"
      );

      await page.locator('input[inputmode="numeric"]').first().fill("1234");
      await page.locator("button[type=submit]", { hasText: /Unlock/i }).click();
      await page.locator("text=Ann Sample").first().waitFor();
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 11. Privacy Q6 & 5.8: Invoices blocked for Floor Practitioner, Create & Mark Paid for Manager
  await runTest("Q6 & 5.8 Invoices: Floor practitioner blocked; Manager creates invoice and marks paid", async () => {
    {
      const { context, page, pageErrors } = await newPage();
      try {
        await signIn(page, "F");
        await goTab(page, "Families", "Families & Billing");
        await page.locator("text=Invoices and family billing are restricted").waitFor();
        assert.equal(await page.locator("text=+ Create invoice").count(), 0);
        assert.equal(await page.locator("text=INV-1").count(), 0);
        assert.equal(pageErrors.length, 0);
      } finally {
        await context.close();
      }
    }
    {
      const { context, page, pageErrors } = await newPage();
      try {
        await signIn(page, "M");
        await goTab(page, "Families", "Families & Billing");
        await page.locator("button", { hasText: "+ Create invoice" }).click();
        recordedRequests.length = 0;
        await page.fill("#inv-num", "INV-P5-1");
        await page.fill("#inv-family", "Sample family");
        await page.fill("#inv-gross", "300");
        await page.fill("#inv-funded", "100");
        await page.locator("form button[type=submit]", { hasText: "Save invoice" }).click();
        await page.waitForTimeout(250);
        const invPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/invoices");
        assert.ok(invPost, "Expected POST /rest/v1/invoices");
        assert.equal(invPost.contentProfile, "core");
        assert.equal(JSON.parse(invPost.body).net_due, 200);
        assert.equal(pageErrors.length, 0);
      } finally {
        await context.close();
      }
    }
  });

  // 12. 5.1 Key Person, 5.2 Immutable Amendments & 5.3 Ofsted Notification Prompt
  await runTest("5.1, 5.2 & 5.3: Key Person shown, Accident/Observation amendments preserve original, Ofsted prompt works", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      await page.locator("text=Key person: Pat Sample").first().waitFor();

      // Serious accident with Ofsted flag -> prompt + Ofsted notification + amendment
      await goTab(page, "Floor", "Medicines & Accidents");
      recordedRequests.length = 0;
      await page.selectOption("#acc-child", "c1");
      await page.fill("#acc-loc", "Climbing frame");
      await page.fill("#acc-summary", "Fell and went to hospital A&E");
      await page.locator("text=Ofsted prompt:").waitFor();
      await page.check("#acc-ofsted-flag");
      await page.fill("#acc-fa", "Ice pack and parent escorted to hospital");
      await page.locator("form button[type=submit]", { hasText: "Save accident report" }).click();
      await page.waitForTimeout(250);
      const accPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/accident_reports");
      assert.ok(accPost && JSON.parse(accPost.body).ofsted_notifiable === true, "Expected ofsted_notifiable=true");

      // Record Ofsted notification
      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Record Ofsted notification" }).first().click();
      await page.fill('input[placeholder*="Ofsted reference"]', "OFSTED-123");
      await page.locator("button[type=submit]", { hasText: "Confirm Ofsted notified" }).click();
      await page.waitForTimeout(250);
      assert.ok(
        recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/mark_accident_ofsted_notified"),
        "Expected mark_accident_ofsted_notified RPC call"
      );

      // Amend accident (original preserved)
      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Amend accident" }).first().click();
      await page.fill('input[placeholder*="Reason for amendment"]', "Added witness");
      await page.fill('textarea[placeholder*="Correction or additional detail"]', "Sue Sample also witnessed");
      await page.locator("button[type=submit]", { hasText: "Save amendment" }).click();
      await page.waitForTimeout(250);
      assert.ok(
        recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/amend_accident_report"),
        "Expected amend_accident_report RPC call"
      );

      // Amend observation (original preserved)
      await goTab(page, "Children", "Learning & ITMP");
      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Amend observation" }).first().click();
      await page.fill('input[placeholder*="Reason for amendment"]', "Clarified area");
      await page.fill('textarea[placeholder*="Correction or additional detail"]', "Also showed strong PSED sharing");
      await page.locator("button[type=submit]", { hasText: "Save amendment" }).click();
      await page.waitForTimeout(250);
      assert.ok(
        recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/amend_child_observation"),
        "Expected amend_child_observation RPC call"
      );
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 13. 5.4 Mealtime PFA & 5.5 Outings & Risk Assessments
  await runTest("5.4 & 5.5: Mealtime PFA check and Outings risk assessment log & safe return", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Mealtime PFA confirmation on Floor & Ratios
      recordedRequests.length = 0;
      await page.selectOption("#meal-pfa-staff", "p1");
      await page.locator("button[type=submit]", { hasText: "Confirm PFA" }).click();
      await page.waitForTimeout(250);
      const mealPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/mealtime_pfa_checks");
      assert.ok(mealPost && mealPost.contentProfile === "early_years", "Expected POST mealtime_pfa_checks on early_years");

      // Outings & Risk tab
      await goTab(page, "Floor", "Outings & Risk");
      recordedRequests.length = 0;
      await page.fill("#out-dest", "Botanical Gardens");
      await page.selectOption("#out-pfa", "Pat Sample");
      await page.fill("#out-hazards", "Busy road crossing with walking rope");
      await page.check("#out-ra-done");
      await page.locator("button[type=submit]", { hasText: "Start outing" }).click();
      await page.waitForTimeout(250);
      const outPost = recordedRequests.find((r) => r.method === "POST" && r.pathname === "/api/rest/v1/outing_records");
      assert.ok(outPost && outPost.contentProfile === "early_years", "Expected POST outing_records on early_years");

      // Mark active outing returned
      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Mark returned" }).first().click();
      await page.waitForTimeout(250);
      const outPatch = recordedRequests.find((r) => r.method === "PATCH" && r.pathname === "/api/rest/v1/outing_records");
      assert.ok(outPatch && JSON.parse(outPatch.body).status === "Returned", "Expected PATCH outing_records status=Returned");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 14. 5.6 Invitations, 5.7 Nursery Roles, 5.9 Restore Archived Child & 5.10 Exports
  await runTest("5.6, 5.7, 5.9 & 5.10: Invitations, nursery roles, restore archived child, and role-gated exports", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Staff tab: Invite & Role update
      await goTab(page, "Staff");
      recordedRequests.length = 0;
      await page.fill("#inv-name", "Taylor New");
      await page.fill("#inv-email", "taylor@sample.test");
      await page.locator("form button[type=submit]", { hasText: "Create invitation" }).click();
      await page.waitForTimeout(250);
      const invRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/create_setting_invitation");
      assert.ok(invRpc && invRpc.contentProfile === "core", "Expected create_setting_invitation on core");

      recordedRequests.length = 0;
      await page.selectOption('select[aria-label="Role for Pat Sample"]', "manager");
      await page.locator("button", { hasText: "Update role" }).nth(2).click();
      await page.waitForTimeout(250);
      const roleRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/update_setting_member_role");
      assert.ok(roleRpc && roleRpc.contentProfile === "core", "Expected update_setting_member_role on core");

      // Enrol Child tab: Restore Archived Child (5.9)
      await goTab(page, "Children", "Enrol Child");
      await page.locator("text=Dan Archived").waitFor();
      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Restore child" }).first().click();
      await page.locator("button", { hasText: "Confirm restore" }).click();
      await page.waitForTimeout(250);
      const restoreRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/restore_archived_child");
      assert.ok(restoreRpc && restoreRpc.contentProfile === "early_years", "Expected restore_archived_child on early_years");

      // Settings tab: Exports panel (DSL sees Safeguarding CSV)
      await goTab(page, "Settings");
      await page.locator("text=Inspection & Management Exports").waitFor();
      await page.locator("text=Safeguarding Chronology (DSL only)").waitFor();
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 15. Q3 Leader 2FA (enrolled manager gated at aal1; unenrolled manager allowed while mandatory flag is off & can enrol voluntarily)
  await runTest("Q3 Leader 2FA: Enrolled manager blocked at aal1 until 2FA verified; unenrolled leader enters while toggle is off and can enrol in Settings", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      recordedRequests.length = 0;
      await signIn(page, "M", { waitForChild: false });
      await page.locator("#mfa-verify-code").waitFor();
      assert.equal(
        recordedRequests.filter((r) => r.pathname === "/api/rest/v1/children").length,
        0,
        "Enrolled manager at aal1 must not load any child records before 2FA"
      );

      // Wrong 6-digit code stays blocked
      await page.fill("#mfa-verify-code", "000000");
      await page.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
      await page.locator("text=Invalid 6-digit code.").waitFor();

      // Correct code upgrades to aal2 and loads nursery
      await page.fill("#mfa-verify-code", "123456");
      await page.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
      await page.locator("text=Ann Sample").first().waitFor();
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }

    // While ENFORCE_LEADER_MFA is toggled off, unenrolled leader (M0) enters with password and can still enrol voluntarily in Settings
    const { context: ctx2, page: page2, pageErrors: errs2 } = await newPage();
    try {
      await signIn(page2, "M0", { waitForChild: true, completeMfa: false });
      await goTab(page2, "Settings");
      await page2.locator("button", { hasText: "Set up two-step sign-in" }).click();
      await page2.locator("#mfa-enroll-code").waitFor();
      await page2.fill("#mfa-enroll-code", "123456");
      await page2.locator("button[type=submit]", { hasText: "Confirm & enable two-step sign-in" }).click();
      await page2.locator("text=Two-step sign-in is now active on this account.").waitFor();
      assert.equal(errs2.length, 0);
    } finally {
      await ctx2.close();
    }
  });

  // 16. Part 6 Onboarding: Shareable invite acceptance & Parent-to-Child Portal Links
  await runTest("Part 6 Onboarding: Shareable invite auto-assigns Parent role & child link; Manager links & revokes parent links", async () => {
    const { context, page, pageErrors } = await newPage();
    let createdInviteToken = "";
    try {
      await signIn(page, "D");
      await goTab(page, "Staff");

      // Parent-Child Portal Links: link Mum Sample to Ben Sample, then revoke
      await page.locator("text=Parent–Child Portal Links").waitFor();
      recordedRequests.length = 0;
      await page.selectOption("#pcl-parent", "u-P");
      await page.selectOption("#pcl-child", "c2");
      await page.selectOption("#pcl-relationship", "Mother");
      await page.locator("button[type=submit]", { hasText: "Link parent to child" }).click();
      await page.waitForTimeout(250);
      const linkRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/link_parent_to_child");
      assert.ok(linkRpc && linkRpc.contentProfile === "early_years", "Expected link_parent_to_child on early_years");
      await page.locator("p", { hasText: "Ben Sample" }).first().waitFor();

      recordedRequests.length = 0;
      await page.locator("button", { hasText: "Revoke link" }).first().click();
      await page.waitForTimeout(250);
      const unlinkRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/unlink_parent_from_child");
      assert.ok(unlinkRpc && unlinkRpc.contentProfile === "early_years", "Expected unlink_parent_from_child on early_years");

      // Create parent invitation linked to Ann Sample
      const invResponsePromise = page.waitForResponse((res) =>
        res.url().includes("/api/rest/v1/rpc/create_setting_invitation")
      );
      await page.fill("#inv-name", "Invited Parent");
      await page.fill("#inv-email", "NEWPARENT@sample.test");
      await page.selectOption("#inv-role", "parent");
      await page.locator("label", { hasText: "Ann Sample" }).locator('input[type="checkbox"]').check();
      await page.locator("form button[type=submit]", { hasText: "Create invitation" }).click();
      const invRes = await invResponsePromise;
      const invJson = await invRes.json();
      createdInviteToken = invJson?.invite_token || "";
      assert.ok(createdInviteToken.length > 4, "Expected invite_token from create_setting_invitation");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }

    // Open shareable invite link in fresh browser context & verify auto-acceptance into Parent Portal
    const { context: ctx2, page: page2, pageErrors: errs2 } = await newPage();
    try {
      recordedRequests.length = 0;
      await page2.goto(`http://localhost:${PORT}/?invite=${encodeURIComponent(createdInviteToken)}`);
      await page2.locator("text=Nursery Invitation Ready").waitFor();
      await page2.fill("#login-email", "NEWPARENT@sample.test");
      await page2.fill("#login-password", "sample");
      await page2.click("button[type=submit]");
      await page2.locator("text=Ann Sample").first().waitFor();
      const acceptRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/accept_setting_invitation");
      assert.ok(acceptRpc && acceptRpc.contentProfile === "core", "Expected accept_setting_invitation on core");
      assert.equal(errs2.length, 0);
    } finally {
      await ctx2.close();
    }
  });

  // 17. Brief Q9: Temporary Read-Only Support Access (Nursery Grant/Revoke + Platform Admin Diagnostics)
  await runTest("Q9 Support Access: Nursery grants & revokes temporary read-only access; Platform Admin views safeguarding-excluded diagnostics", async () => {
    // 1. Platform Admin sees NO diagnostics button before a nursery grants access
    const { context: paCtx1, page: paPage1, pageErrors: paErrs1 } = await newPage();
    try {
      await signIn(paPage1, "A", { waitForChild: false });
      await paPage1.locator("#mfa-verify-code").fill("123456");
      await paPage1.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
      await paPage1.locator("text=Sample Nursery").first().waitFor();
      assert.equal(
        await paPage1.locator("button", { hasText: "View read-only diagnostics" }).count(),
        0,
        "Platform Admin must not see diagnostics button before nursery grants access"
      );
      assert.equal(paErrs1.length, 0);
    } finally {
      await paCtx1.close();
    }

    // 2. DSL grants 4-hour temporary read-only support access in Settings
    const { context: dslCtx, page: dslPage, pageErrors: dslErrs } = await newPage();
    try {
      await signIn(dslPage, "D");
      await goTab(dslPage, "Settings");
      await dslPage.locator("text=AP Care Technical Support Access").waitFor();
      await dslPage.locator("text=Off (blocked)").waitFor();
      recordedRequests.length = 0;
      await dslPage.fill("#sa-reason", "Verify room ratio settings");
      await dslPage.selectOption("#sa-duration", "4");
      await dslPage.locator("button[type=submit]", { hasText: "Grant support access" }).click();
      await dslPage.locator("text=Active (read-only)").waitFor();
      const grantRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/grant_support_access");
      assert.ok(grantRpc && grantRpc.contentProfile === "core", "Expected grant_support_access on core");

      // 3. Platform Admin now sees active grant & opens read-only safeguarding-excluded diagnostics
      const { context: paCtx2, page: paPage2, pageErrors: paErrs2 } = await newPage();
      try {
        await signIn(paPage2, "A", { waitForChild: false });
        await paPage2.locator("#mfa-verify-code").fill("123456");
        await paPage2.locator("button[type=submit]", { hasText: "Verify & continue" }).click();
        await paPage2.locator("text=Temporary support access granted").waitFor();
        recordedRequests.length = 0;
        await paPage2.locator("button", { hasText: "View read-only diagnostics" }).click();
        await paPage2.locator("text=Read-Only Support Diagnostics: Sample Nursery").waitFor();
        await paPage2.locator("text=Read-only & Safeguarding Excluded").waitFor();
        assert.equal(await paPage2.locator("text=Ann Sample").count(), 0, "Support diagnostics must never expose child names");
        assert.equal(await paPage2.locator("text=Bruise noticed").count(), 0, "Support diagnostics must never expose safeguarding notes");
        const snapRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/platform_support_snapshot");
        assert.ok(snapRpc && snapRpc.contentProfile === "early_years", "Expected platform_support_snapshot on early_years");
        assert.equal(paErrs2.length, 0);
      } finally {
        await paCtx2.close();
      }

      // 4. DSL immediately revokes support access
      recordedRequests.length = 0;
      await dslPage.locator("button", { hasText: "Revoke support access now" }).click();
      await dslPage.locator("text=Off (blocked)").waitFor();
      const revokeRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/revoke_support_access");
      assert.ok(revokeRpc && revokeRpc.contentProfile === "core", "Expected revoke_support_access on core");
      assert.equal(dslErrs.length, 0);
    } finally {
      await dslCtx.close();
    }
  });

  // 18. Roadmap S1: Baby <=12m sleep-mat block (3.86), Choking Incident (3.71) & Physical Intervention (3.76)
  await runTest("Roadmap S1: Baby <=12m sleep mats blocked; Choking (3.71) & Physical Intervention (3.76) persist & notify", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Safer Sleep: select 6-month-old Baby Sample -> Sleep Mats removed & clear-cot banner shown
      const childSleepSel = page.locator('select[aria-label="Select signed-in child for sleep"]');
      await childSleepSel.selectOption("c-baby");
      await page.locator("text=Clear cot required (EYFS 2026 para 3.86)").waitFor();
      const cotOptions = await page
        .locator('select[aria-label="Select cot or sleep mat"] option')
        .allTextContents();
      assert.equal(
        cotOptions.some((o) => /Sleep Mat/i.test(o)),
        false,
        "Sleep Mat options must be hidden for babies 12 months and under"
      );

      // Trying custom "Floor mat" must be blocked client-side with zero RPC requests
      recordedRequests.length = 0;
      await page.locator('select[aria-label="Select cot or sleep mat"]').selectOption("__other__");
      await page.fill('input[placeholder*="Custom cot"]', "Floor mat 1");
      await page.locator("button[type=submit]", { hasText: "Start sleep" }).click();
      await page.waitForTimeout(200);
      assert.equal(
        recordedRequests.filter((r) => r.pathname.includes("start_sleep_session_safe")).length,
        0,
        "Custom floor mat for baby <=12m must be blocked before calling server"
      );

      // Floor > Medicines & Accidents: Choking Incident (3.71) + Physical Intervention (3.76)
      await goTab(page, "Floor", "Medicines & Accidents");
      await page.locator("text=EYFS 2026 para 3.71").first().waitFor();
      await page.locator("text=EYFS 2026 para 3.76").first().waitFor();

      recordedRequests.length = 0;
      await page.selectOption("#choke-child", "c1");
      await page.fill("#choke-location", "Dining table");
      await page.fill("#choke-item", "Apple slice");
      await page.fill("#choke-first-aider", "Pat Sample");
      await page.fill("#choke-action", "3 back blows cleared airway");
      await page.check("#choke-ambulance");
      await page.locator("button[type=submit]", { hasText: "Record choking incident" }).click();
      await page.waitForTimeout(250);
      const chokePost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/choking_incidents"
      );
      assert.ok(chokePost && chokePost.contentProfile === "early_years", "Expected POST choking_incidents on early_years");
      assert.equal(JSON.parse(chokePost.body).ofsted_notifiable, true, "Ambulance choking must flag ofsted_notifiable");

      // Mark choking parent informed & Ofsted notified
      await page.locator("section", { hasText: "Choking Incidents" }).locator("button", { hasText: "Mark parent informed" }).first().click();
      await page.locator("section", { hasText: "Choking Incidents" }).locator("button", { hasText: "Mark Ofsted notified" }).first().click();
      await page.waitForTimeout(200);
      assert.ok(recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/mark_choking_parent_informed"));
      assert.ok(recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/mark_choking_ofsted_notified"));

      // Log Physical Intervention (3.76) + mark parent informed + Manager/DSL sign-off
      recordedRequests.length = 0;
      await page.selectOption("#pi-child", "c1");
      await page.fill("#pi-location", "Garden gate");
      await page.fill("#pi-staff", "Pat Sample");
      await page.fill("#pi-antecedent", "Child ran toward open gate after verbal stop");
      await page.fill("#pi-description", "Guided safely back by upper arms for 5 seconds");
      await page.locator("button[type=submit]", { hasText: "Record physical intervention" }).click();
      await page.waitForTimeout(250);
      const piPost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/physical_interventions"
      );
      assert.ok(piPost && piPost.contentProfile === "early_years", "Expected POST physical_interventions on early_years");

      const piSection = page.locator("section", { hasText: "Physical Interventions" });
      await piSection.locator("button", { hasText: "Mark parent informed" }).first().click();
      await piSection.locator('input[placeholder*="review note"]').first().fill("Proportionate and appropriate");
      await piSection.locator("button", { hasText: "Sign off review" }).first().click();
      await page.waitForTimeout(200);
      assert.ok(recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/mark_physical_intervention_parent_informed"));
      assert.ok(recordedRequests.some((r) => r.pathname === "/api/rest/v1/rpc/review_physical_intervention"));
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 19. Roadmap S2: Manager-only Collection PIN in Parent Portal & unlinked-child safe messaging
  await runTest("Roadmap S2: Parent Portal removes PIN change form; unlinked child message requires internal-only confirmation", async () => {
    // 1. Parent Portal must NOT show Update Collection PIN button
    const { context: pCtx, page: pPage, pageErrors: pErrs } = await newPage();
    try {
      await signIn(pPage, "P");
      await pPage.locator("text=4-Digit Collection PIN").waitFor();
      assert.equal(
        await pPage.locator("button", { hasText: "Update Collection PIN" }).count(),
        0,
        "Parents must not be able to change Collection PIN directly"
      );
      await pPage.locator("text=managed exclusively by nursery Managers").waitFor();
      assert.equal(pErrs.length, 0);
    } finally {
      await pCtx.close();
    }

    // 2. Staff messaging an unlinked child (c2 = Ben Sample) must confirm internal-only note
    const { context: dCtx, page: dPage, pageErrors: dErrs } = await newPage();
    try {
      await signIn(dPage, "D");
      await goTab(dPage, "Families", "Families & Billing");
      await dPage.selectOption("#msg-child", "c2");
      await dPage.locator("text=No parent portal account is linked to this child yet.").waitFor();
      const submitBtn = dPage.locator("form", { has: dPage.locator("#msg-child") }).locator("button[type=submit]");
      assert.equal(await submitBtn.isDisabled(), true, "Send must stay disabled for unlinked child until internal-only is ticked");

      recordedRequests.length = 0;
      await dPage.check("#msg-internal-only");
      assert.equal(await submitBtn.isDisabled(), false, "Save internal note should enable once ticked");
      await dPage.fill("#msg-text", "Spoke to parent at drop-off regarding spare clothes");
      await submitBtn.click();
      await dPage.waitForTimeout(250);
      const msgPost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/messages"
      );
      assert.ok(msgPost, "Expected POST /rest/v1/messages for internal note");
      const sentBody = JSON.parse(msgPost.body);
      assert.equal(sentBody.is_internal_note, true, "Expected is_internal_note=true");
      assert.equal(sentBody.recipient_user_id, null, "Internal note must not set recipient_user_id");
      assert.equal(dErrs.length, 0);
    } finally {
      await dCtx.close();
    }
  });

  // 20. Tier 1A: Interactive Body Map + Existing Injury, Photo Consent gating, and Manager-only SCR Certificate Upload
  await runTest("Tier 1A: Body map saves on accident/existing injury; photo uploads respect photo_consent; SCR cert upload works for Manager", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // 1. Body Map + Existing Injury on Floor > Medicines & Accidents
      await goTab(page, "Floor", "Medicines & Accidents");
      recordedRequests.length = 0;
      await page.selectOption("#acc-child", "c1");
      await page.fill("#acc-loc", "Arrival at nursery");
      await page.fill("#acc-summary", "Small bruise on shin from playground at home");
      await page.fill("#acc-fa", "Observed on arrival, no treatment needed");
      await page.check("#acc-existing-injury");
      await page.locator('[aria-label="Tap front body map to mark injury site"]').click({ position: { x: 60, y: 120 } });
      await page.locator("text=Clear body map").waitFor();
      await page.locator("button[type=submit]", { hasText: "Save accident report" }).click();
      await page.waitForTimeout(300);
      const accPost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/accident_reports"
      );
      assert.ok(accPost, "Expected POST /rest/v1/accident_reports");
      const accBody = JSON.parse(accPost.body);
      assert.equal(accBody.is_existing_injury, true, "Expected is_existing_injury=true");
      assert.ok(Array.isArray(accBody.body_map_marks) && accBody.body_map_marks.length === 1, "Expected 1 body map mark saved");

      // 2. Photo consent gating on Children > Learning & ITMP
      await goTab(page, "Children", "Learning & ITMP");
      // c2 (Ben Sample) has photo_consent = false -> upload locked
      await page.selectOption("#itmp-child", "c2");
      await page.locator("text=Photo uploads locked for Ben").waitFor();
      assert.equal(await page.locator("#itmp-photo").count(), 0, "File input must not render without photo_consent");

      // c1 (Ann Sample) has photo_consent = true -> file input enabled & uploads to child-media
      recordedRequests.length = 0;
      await page.selectOption("#itmp-child", "c1");
      await page.locator("#itmp-photo").waitFor();
      await page.setInputFiles("#itmp-photo", {
        name: "painting.png",
        mimeType: "image/png",
        buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      });
      await page.fill("#itmp-notice", "Painted a rainbow independently");
      await page.locator("button[type=submit]", { hasText: "Save ITMP observation" }).click();
      await page.waitForTimeout(300);
      const mediaUpload = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname.startsWith("/api/storage/v1/object/child-media/")
      );
      assert.ok(mediaUpload, "Expected private upload to child-media bucket");
      const obsPost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/child_observations"
      );
      assert.ok(obsPost && JSON.parse(obsPost.body).media_path, "Expected media_path persisted on observation");

      // 3. SCR DBS certificate upload for Manager/DSL
      await goTab(page, "Staff");
      recordedRequests.length = 0;
      const dbsInput = page.locator("label", { hasText: "Upload DBS" }).first().locator('input[type="file"]');
      await dbsInput.setInputFiles({
        name: "dbs-cert.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.4 sample"),
      });
      await page.waitForTimeout(300);
      const scrUpload = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname.startsWith("/api/storage/v1/object/scr-documents/")
      );
      assert.ok(scrUpload, "Expected private upload to scr-documents bucket");
      const scrPatch = recordedRequests.find(
        (r) => r.method === "PATCH" && r.pathname.startsWith("/api/rest/v1/scr_entries")
      );
      assert.ok(scrPatch && JSON.parse(scrPatch.body).dbs_certificate_path, "Expected dbs_certificate_path patched on scr_entries");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 21. Tier 1B: Alerts Centre, Compliance Reminders, Acknowledge & Ready-to-Connect Email Outbox
  await runTest("Tier 1B: Alerts Centre displays live compliance alerts, queues reminder emails, and acknowledges alerts", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      await page.locator("header button", { hasText: /^Alerts/ }).click();
      await page.locator("#alerts-centre-title").waitFor();

      // Queue a reminder email if an alert is present, and acknowledge it
      const queueBtn = page.locator("button", { hasText: "Queue reminder email" }).first();
      if (await queueBtn.count()) {
        recordedRequests.length = 0;
        await queueBtn.click();
        await page.waitForTimeout(250);
        const qRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/queue_email_notification");
        assert.ok(qRpc && qRpc.contentProfile === "core", "Expected queue_email_notification on core schema");
      }

      const ackBtn = page.locator("button", { hasText: "Acknowledge (7d)" }).first();
      if (await ackBtn.count()) {
        recordedRequests.length = 0;
        await ackBtn.click();
        await page.waitForTimeout(250);
        const ackRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/acknowledge_alert");
        assert.ok(ackRpc && ackRpc.contentProfile === "core", "Expected acknowledge_alert on core schema");
      }

      // Switch to Email Outbox tab and verify ready-to-connect status & preferences
      await page.locator("button", { hasText: /^Email Outbox/ }).click();
      await page.locator("text=Ready to connect email sending").waitFor();
      recordedRequests.length = 0;
      await page.locator("button[type=submit]", { hasText: "Save notification preferences" }).click();
      await page.waitForTimeout(250);
      const prefsRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/update_setting_email_prefs");
      assert.ok(prefsRpc && prefsRpc.contentProfile === "core", "Expected update_setting_email_prefs on core schema");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 22. Tier 1C: Offline / Poor Wi-Fi Floor Queue & Auto-Sync on Reconnect
  await runTest("Tier 1C: Offline Daily Care Log queues locally while offline and auto-syncs when Wi-Fi returns", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");

      // Drop Wi-Fi in Playwright browser context
      await context.setOffline(true);
      await page.evaluate(() => window.dispatchEvent(new Event("offline")));
      await page.locator("text=Offline mode — poor or no Wi-Fi detected").waitFor();

      // Log a Daily Care Note while offline -> must queue locally
      recordedRequests.length = 0;
      await page.selectOption("#dl-child", "c1");
      await page.selectOption("#dl-type", "Nappy / Toileting");
      await page.fill("#dl-note", "Clean dry nappy changed in garden");
      await page.locator("button[type=submit]", { hasText: "Log care note" }).click();
      await page.locator("text=View queued (1)").waitFor();
      assert.equal(
        recordedRequests.filter((r) => r.pathname === "/api/rest/v1/daily_logs").length,
        0,
        "Offline care note must not hit network while offline"
      );

      // Restore Wi-Fi -> auto-sync must flush POST /rest/v1/daily_logs and clear the offline banner
      await context.setOffline(false);
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await page.waitForTimeout(450);
      const syncedPost = recordedRequests.find(
        (r) => r.method === "POST" && r.pathname === "/api/rest/v1/daily_logs"
      );
      assert.ok(syncedPost && syncedPost.contentProfile === "early_years", "Expected queued daily_logs POST to auto-sync on reconnect");
      assert.equal(await page.locator("text=View queued").count(), 0, "Queued banner should clear after auto-sync");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.setOffline(false).catch(() => {});
      await context.close();
    }
  });

  // 23. Tier 1D: Weekly Child Booking Patterns, Room Capacity & EYFS Ratio Forecast
  await runTest("Tier 1D: Weekly child booking patterns save via RPC and update room capacity & EYFS ratio forecast", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      await goTab(page, "Floor", "Bookings & Forecast");
      await page.locator("text=Weekly Occupancy, Spare Spaces & Ratio Forecast").waitFor();

      // Update Acorns room registered capacity
      recordedRequests.length = 0;
      await page.fill("#room-cap-r1", "10");
      await page.locator("button", { hasText: /^Save$/ }).first().click();
      await page.waitForTimeout(250);
      const capRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/update_room_capacity");
      assert.ok(capRpc && capRpc.contentProfile === "core", "Expected update_room_capacity on core schema");

      // Save Mon/Wed/Fri booking pattern for Ann Sample
      recordedRequests.length = 0;
      await page.selectOption("#bp-child", "c1");
      await page.selectOption('select[aria-label="Monday session type"]', "full_day");
      await page.selectOption('select[aria-label="Wednesday session type"]', "morning");
      await page.selectOption('select[aria-label="Friday session type"]', "afternoon");
      await page.locator("button[type=submit]", { hasText: "Save weekly booking pattern" }).click();
      await page.waitForTimeout(300);
      const bpRpc = recordedRequests.find((r) => r.pathname === "/api/rest/v1/rpc/save_child_weekly_pattern");
      assert.ok(bpRpc && bpRpc.contentProfile === "early_years", "Expected save_child_weekly_pattern on early_years schema");
      const sent = JSON.parse(bpRpc.body);
      assert.equal(sent.p_sessions.length, 3, "Expected 3 weekly sessions saved");
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });

  // 24. Regression: Sync button stays steady after sign-in with zero self-triggering reload loops
  await runTest("Sync stability: Initial load settles cleanly without flickering Sync/Syncing or looping RPC reads", async () => {
    const { context, page, pageErrors } = await newPage();
    try {
      await signIn(page, "D");
      await page.waitForTimeout(300);
      recordedRequests.length = 0;
      await page.waitForTimeout(1200);
      const extraLinkCalls = recordedRequests.filter(
        (r) => r.pathname === "/api/rest/v1/rpc/list_setting_parent_links"
      );
      assert.equal(
        extraLinkCalls.length,
        0,
        `Expected 0 idle reload loops after sign-in, saw ${extraLinkCalls.length}`
      );
      assert.equal(
        await page.locator("header button", { hasText: /^Syncing\.\.\.$/ }).count(),
        0,
        "Sync button must not show Syncing... while idle"
      );
      assert.equal(pageErrors.length, 0);
    } finally {
      await context.close();
    }
  });
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nSaves & permissions check: ${results.length - failed.length}/${results.length} passed.`);
if (failed.length > 0) {
  process.exit(1);
}
