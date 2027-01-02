// Serves the built app and stands in for Supabase, with invented data. Nothing is saved.
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
// The browser is told it is this moment too, so the result does not depend on the day the check runs
export const NOW = new Date("2026-10-14T10:00:00Z");
const at = (hours = 0) => new Date(NOW.getTime() + hours * 3600e3).toISOString();
const S = "s1";

export const ROLES = {
  S: "site_owner",
  D: "setting_manager_dsl",
  M: "manager",
  F: "floor_practitioner",
  P: "parent",
};

const data = {
  settings: [{ id: S, name: "Sample Nursery", regulator_urn: "EY000000", sleep_check_interval_minutes: 10, dsl_name: "Dana Lead" }],
  rooms: [
    { id: "r1", name: "Acorns", age_band: "under2", target_ratio: 3, max_capacity: 9 },
    { id: "r2", name: "Oaks", age_band: "age3plus", target_ratio: 8, max_capacity: 16 },
  ],
  children: [
    {
      id: "c1", first_name: "Ann", last_name: "Sample", date_of_birth: "2025-06-01", room_id: "r1", key_person_id: "p1", key_person_name: "Pat Sample", allergies: "Peanut (severe)",
      weaning_stage: "Mashed & soft finger foods", guardian_name: "Mum Sample", guardian_phone: "07700900000", lives_with: "Both parents",
      authorised_collectors: ["Mum Sample"], expected_days: ["Mon"], photo_consent: true, archived: false,
      parents_details: [{ name: "Mum Sample", phone: "07700900000", address: "1 Sample Road", parental_responsibility: true }],
      other_pr_contacts: [{ name: "Dad Sample", relationship: "Father", phone: "07700900001", address: "2 Sample Road" }],
      emergency_contacts: [{ name: "Gran", phone: "07700900002", relationship: "Gran", priority: 1 }, { name: "Dad", phone: "07700900001", priority: 2 }],
      authorised_collectors_structured: [{ name: "Mum Sample", relationship: "Mother", phone: "07700900000" }],
    },
    { id: "c2", first_name: "Ben", last_name: "Sample", date_of_birth: "2025-05-01", room_id: "r1", allergies: "No known allergies", photo_consent: false, archived: false },
    { id: "c3", first_name: "Cal", last_name: "Sample", date_of_birth: "2022-05-01", room_id: "r2", allergies: "No known allergies", photo_consent: false, archived: false },
    { id: "c-arch", first_name: "Dan", last_name: "Archived", date_of_birth: "2023-04-01", room_id: "r2", allergies: "No known allergies", photo_consent: false, archived: true },
  ],
  child_attendance: [
    { id: "a1", child_id: "c1", room_id: "r1", signed_in_at: at(), signed_out_at: null },
    { id: "a3", child_id: "c2", room_id: "r1", signed_in_at: at(), signed_out_at: null },
    { id: "a2", child_id: "c1", room_id: "r1", signed_in_at: at(-50), signed_out_at: at(-44), collected_by: "Mum Sample" },
  ],
  staff_attendance: [
    { id: "t1", staff_id: "p1", room_id: "r1", signed_in_at: at(), signed_out_at: null },
    { id: "t2", staff_id: "p2", room_id: "r1", signed_in_at: at(-50), signed_out_at: at(-44) },
  ],
  scr_entries: [
    {
      id: "p1", staff_name: "Pat Sample", staff_role: "Practitioner", vetting_ref: "D1", start_date: "2024-01-01", qualification_level: "Level 3",
      pfa_expiry_date: "2099-01-01", supervised_only: false, has_qts_eyps_eyts: false, archived: false, identity_checked: true, references_verified: true,
    },
    { id: "p2", staff_name: "Sue Sample", staff_role: "Apprentice", vetting_ref: "D2", pfa_expiry: "None", supervised_only: true, archived: false },
  ],
  medication_consents: [
    {
      id: "m1", child_id: "c1", medicine_name: "Calpol", authorised_dose: "5 ml", dose_amount: 5, dose_unit: "ml", min_interval_hours: 4,
      max_doses_per_24h: 4, reason: "Teething", dose_times: [], is_prescribed: true, prescriber_type: "Doctor", valid_from: "2026-01-01",
      valid_to: "2099-01-01", signed_by_parent: "Mum Sample",
    },
    {
      id: "m2", child_id: "c1", medicine_name: "Old medicine", authorised_dose: "1 ml", signed_by_parent: "Mum Sample", dose_times: [],
      voided_at: at(-1), void_reason: "Parent withdrew consent",
    },
  ],
  medication_logs: [
    { id: "l1", child_id: "c1", child_label: "Ann Sample", consent_id: "m1", medicine_name: "Calpol", dose_given: "5 ml", administered_by: "Pat Sample", witnessed_by: "Dana Lead", time_given: at(-50), created_at: at(-50) },
    { id: "l2", child_id: "c1", child_label: "Ann Sample", consent_id: "m1", medicine_name: "Calpol", dose_given: "50 ml", administered_by: "Pat Sample", time_given: at(-60), created_at: at(-60), voided_at: at(-59), void_reason: "Incorrect dose" },
  ],
  accident_reports: [
    { id: "x1", child_id: "c1", child_label: "Ann Sample", accident_date: "2026-01-05", accident_time: "10:15", location: "Garden", injury_summary: "Bumped knee", first_aid_given: "Cold pack", staff_involved: "Pat Sample", witnesses: "Dana Lead", parent_informed_at: at(-50), parent_informed_by: "Pat Sample", guardian_signed: true, signed_by_name: "Mum Sample", amendments: [], ofsted_notifiable: false },
  ],
  child_observations: [
    { id: "o1", child_id: "c1", developmental_area: "Literacy", notice: "Stacked blocks", recognise: "Fine motor", respond: "Offer more", reflect: "Went well", flag_for_discussion: true, barrier_note: "Needs grip", practitioner: "Pat Sample", source_type: "practitioner", amendments: [] },
    { id: "o2", child_id: "c1", developmental_area: "Literacy", notice: "Sang at home", parent_carer_contribution: "Sang at home", source_type: "parent", practitioner: "Mum Sample", amendments: [] },
  ],
  ilp_plans: [
    { id: "i1", child_id: "c1", area_of_need: "Cognition and Learning", apdr_stage: "Plan", assess: { summary: "Observed expressive language delay in group time" }, strengths: "Loves music", targets: "Two-word phrases", strategies: "Signs", provision_summary: "Weekly group", responsible_lead: "Sam Senco", review_date: "2027-02-01", review_outcome: "Good progress", history: [{ at: at(-50), stage: "Assess", by: "Dana Lead", note: "Created" }] },
  ],
  two_year_checks: [
    { id: "y1", child_id: "c1", completed_date: "2026-01-05", practitioner: "Pat Sample", parents_voice: { summary: "Sleeps well" }, prime_areas: { communication_language: "Two words", physical_development: "Runs", psed: "Shares" }, delay_concerns: "Speech", health_visitor_date: "2027-01-10", history: [{ at: at(-50), by: "Pat Sample", note: "Created" }] },
  ],
  safeguarding_records: [
    { id: "g1", child_id: "c1", child_initials: "A.S.", category: "Physical / Injury", chronology_note: "Bruise noticed", anatomical_zone: "Left arm", action_taken: "Told DSL", referrals: { children_social_care: true, notes: "REF1" }, outcome: "Awaiting reply", status: "Open", incident_date: "2026-01-05" },
  ],
  invoices: [{ id: "n1", invoice_number: "INV-1", family_label: "Sample family", billing_period: "October 2026", gross_fee: 240, funded_deduction: 99.5, tfc_credit: 20, net_due: 120.5, status: "Issued" }],
  messages: [{ id: "e1", child_id: "c1", sender_name: "Dana Lead", recipient_user_id: "u-P", recipient_name: "Mum Sample", message_text: "Hello" }],
  audit_logs: [{ id: "u1", actor_name: "Dana Lead", category: "Attendance", action_description: "Signed in Ann Sample" }],
  sleep_logs: [
    { id: "z2", child_id: "c1", child_label: "Ann Sample", cot_identifier: "Cot 1", is_active: true, started_at: at(-0.1), ended_at: null, policy_interval_minutes: 10 },
    { id: "z1", child_id: "c1", child_label: "Ann Sample", cot_identifier: "Cot 1", is_active: false, started_at: at(-50), ended_at: at(-49), policy_interval_minutes: 10 },
  ],
  sleep_checks: [{ id: "k1", sleep_log_id: "z1", checked_at: at(-49.5), position: "Back", breathing_normal: true }],
  visitor_logs: [{ id: "v1", visitor_name: "Vic Visitor", organisation: "Boiler Co", purpose: "Contractor", signed_in_at: at(), signed_out_at: null }],
  absence_follow_ups: [],
  provision_records: [],
  mealtime_pfa_checks: [
    { id: "mp1", room_id: "r1", room_name: "Acorns", meal_date: "2026-10-14", meal_slot: "Lunch", first_aider_name: "Pat Sample", pfa_verified: true, confirmed_by_name: "Dana Lead" },
  ],
  outing_records: [
    { id: "out1", destination: "Local Park", outing_date: "2026-10-14", departure_time: "10:00", expected_return_time: "11:30", lead_staff_name: "Dana Lead", staff_names: ["Pat Sample"], child_ids: ["c1"], child_labels: ["Ann Sample"], pfa_holder_name: "Pat Sample", risk_assessment_completed: true, hazards_and_controls: "Hi-vis vests and walking rope", emergency_kit_checked: true, parent_consent_checked: true, headcount_out: 1, status: "Out" },
  ],
  setting_invitations: [
    { id: "inv1", email: "newstarter@sample.test", full_name: "New Starter", role: "floor_practitioner", invite_token: "tok-inv1", expires_at: at(168), status: "pending", invited_by_name: "Dana Lead" },
  ],
  parent_child_links: [
    { id: "pcl-1", child_id: "c1", child_name: "Ann Sample", parent_user_id: "u-P", parent_name: "Mum Sample", parent_email: "P@sample.test", relationship: "Mother" },
    { id: "pcl-2", child_id: "c1", child_name: "Ann Sample", parent_user_id: "u-P2", parent_name: "Dad Sample", parent_email: "P2@sample.test", relationship: "Father" },
  ],
  support_access_grants: [],
  choking_incidents: [],
  physical_interventions: [],
  email_outbox: [],
  alert_acknowledgements: [],
  child_booking_patterns: [
    { id: "bp1", child_id: "c1", day_of_week: 1, session_type: "full_day", start_time: "08:00", end_time: "18:00", effective_from: "2026-09-01", funded_hours_flag: false, is_active: true },
  ],
  daily_logs: [],
  roll_calls: [],
  roll_call_entries: [],
};
for (const rows of Object.values(data)) for (const row of rows) Object.assign(row, { setting_id: S, created_at: row.created_at || at(-50) });

const LEADER_ROLES = new Set(["S", "D", "M", "M0"]);
const ENFORCE_LEADER_MFA = String(process.env.VITE_ENFORCE_LEADER_MFA || "").toLowerCase() === "true";

function makeMockJwt(role, aal = "aal1", email = "") {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub: `u-${role}`, role, aal, email: email || `${role}@sample.test` })
  ).toString("base64url");
  return `${header}.${payload}.sig`;
}

function parseMockToken(authHeader = "") {
  const tok = String(authHeader || "").replace(/^Bearer\s+/i, "").trim();
  if (!tok) return { role: "", aal: "aal1", email: "" };
  const parts = tok.split(".");
  if (parts.length === 3) {
    try {
      const p = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      return { role: p.role || "", aal: p.aal || "aal1", email: p.email || "" };
    } catch {
      // fall through
    }
  }
  return { role: tok, aal: tok === "A2" ? "aal2" : "aal1", email: `${tok}@sample.test` };
}

// What the database rules allow each role to read
const HIDDEN = {
  F: ["safeguarding_records", "audit_logs", "scr_entries", "invoices", "setting_invitations", "support_access_grants"],
  M: ["safeguarding_records", "audit_logs", "support_access_grants"],
  M0: ["safeguarding_records", "audit_logs", "support_access_grants"],
};
const PARENT_MAY_READ = ["settings", "messages"];

function rowsFor(role, table, query, store = data, aal = "aal2") {
  if (table === "profiles") {
    if (store._acceptedProfiles?.[role]) return [store._acceptedProfiles[role]];
    if (role === "N" || role === "A" || role === "A2" || role === "NEWPARENT") return [];
    if (role === "G") return [{ id: "u-G", setting_id: S, full_name: "Guard Sample", role: "guardian" }];
    if (role === "M0") return [{ id: "u-M0", setting_id: S, full_name: "Unenrolled Manager", role: "manager" }];
    return [{ id: `u-${role}`, setting_id: S, full_name: "Sample User", role: ROLES[role] }];
  }
  if (role === "N" || role === "G" || role === "A" || role === "A2" || role === "NEWPARENT") return [];
  // Q3 DB-level enforcement when ENFORCE_LEADER_MFA is toggled ON
  if (ENFORCE_LEADER_MFA && LEADER_ROLES.has(role) && aal !== "aal2") return [];
  if (HIDDEN[role]?.includes(table) || (role === "P" && !PARENT_MAY_READ.includes(table))) return [];
  let rows = [...(store[table] || [])];
  if (role === "P" && table === "messages") rows = rows.filter((r) => r.child_id === "c1");
  for (const [key, value] of query) {
    if (key === "select" || key === "order" || key === "limit" || key === "offset") continue;
    if (value === "is.null") rows = rows.filter((r) => !r[key]);
    else if (value.startsWith("eq.") && key !== "setting_id") rows = rows.filter((r) => String(r[key]) === value.slice(3));
    else if (value.startsWith("gte.")) rows = rows.filter((r) => String(r[key] || "") >= value.slice(4));
    else if (value.startsWith("lte.")) rows = rows.filter((r) => String(r[key] || "") <= value.slice(4));
  }
  return rows;
}

import { resolveSchemaForRestPath } from "../src/lib/dbSchema.js";

export function startServer(port, options = {}) {
  const store = { _acceptedProfiles: {} };
  for (const [k, v] of Object.entries(data)) {
    store[k] = v.map((r) => ({ ...r }));
  }
  if (options.extraData) {
    for (const [k, v] of Object.entries(options.extraData)) {
      store[k] = [...(store[k] || []), ...v.map((r) => ({ setting_id: S, created_at: r.created_at || at(-50), ...r }))];
    }
  }
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      const json = (status, value, headers = {}) => {
        res.writeHead(status, { "content-type": "application/json", ...headers });
        res.end(JSON.stringify(value));
      };
      if (typeof options.onRequest === "function") {
        const hook = await options.onRequest({
          method: req.method,
          pathname: url.pathname,
          search: url.search,
          headers: req.headers,
          body,
        });
        if (hook?.delayMs) await new Promise((r) => setTimeout(r, hook.delayMs));
        if (hook?.respond) return json(hook.respond.status, hook.respond.body, hook.respond.headers || {});
      }
      if (url.pathname.startsWith("/api/rest/v1/")) {
        const expectedSchema = resolveSchemaForRestPath(url.pathname.replace(/^\/api/, ""));
        const acceptProfile = req.headers["accept-profile"];
        const contentProfile = req.headers["content-profile"];
        if (expectedSchema && acceptProfile !== expectedSchema) {
          return json(400, { message: `Missing or wrong Accept-Profile header for ${url.pathname}: expected ${expectedSchema}, got ${acceptProfile}` });
        }
        if (expectedSchema && req.method !== "GET" && req.method !== "HEAD" && contentProfile !== expectedSchema) {
          return json(400, { message: `Missing or wrong Content-Profile header for ${url.pathname}: expected ${expectedSchema}, got ${contentProfile}` });
        }
      }
      const { role: authRole, aal: authAal, email: authEmail } = parseMockToken(req.headers.authorization);
      if (url.pathname === "/api/auth/v1/token") {
        const rawEmail = String(JSON.parse(body || "{}").email || "D@sample.test").trim();
        const prefix = rawEmail.split("@")[0] || "D";
        const roleKey = ["S", "D", "M", "M0", "F", "P", "G", "N", "A", "A2", "NEWPARENT"].includes(prefix)
          ? prefix
          : prefix[0] || "D";
        const tok = makeMockJwt(roleKey, "aal1", rawEmail);
        return json(200, { access_token: tok, refresh_token: tok, expires_in: 3600, user: { id: `u-${roleKey}`, email: rawEmail } });
      }
      if (url.pathname === "/api/auth/v1/recover") {
        return json(200, {});
      }
      if (url.pathname === "/api/auth/v1/user") {
        if (req.method === "PUT") return json(200, { id: "u-recovery", email: "user@sample.test" });
        const factors = ["S", "D", "M", "A", "A2"].includes(authRole)
          ? [{ id: `f-${authRole}`, factor_type: "totp", status: "verified", friendly_name: "AP Care Authenticator" }]
          : [];
        return json(200, { id: `u-${authRole}`, email: authEmail || `${authRole}@sample.test`, factors });
      }
      if (url.pathname === "/api/auth/v1/factors" && req.method === "POST") {
        return json(200, {
          id: "f-new",
          type: "totp",
          totp: {
            qr_code: "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='120' height='120' fill='#eee'/></svg>",
            secret: "JBSWY3DPEHPK3PXP",
            uri: "otpauth://totp/APCare:user?secret=JBSWY3DPEHPK3PXP",
          },
        });
      }
      if (url.pathname.endsWith("/challenge") && url.pathname.startsWith("/api/auth/v1/factors/")) {
        return json(200, { id: "ch-1" });
      }
      if (url.pathname.endsWith("/verify") && url.pathname.startsWith("/api/auth/v1/factors/")) {
        const p = JSON.parse(body || "{}");
        if (String(p.code || "") !== "123456") {
          return json(400, { message: "Invalid 6-digit code." });
        }
        const nextRole = authRole === "A" ? "A2" : authRole;
        const nextTok = makeMockJwt(nextRole, "aal2", authEmail || `${nextRole}@sample.test`);
        return json(200, { access_token: nextTok, refresh_token: nextTok, expires_in: 3600, user: { id: `u-${nextRole}`, email: authEmail || `${nextRole}@sample.test` } });
      }
      if (url.pathname.startsWith("/api/auth/")) return json(200, {});
      if (url.pathname === "/api/rest/v1/rpc/get_floor_pfa_status") {
        return json(200, data.scr_entries.map((s) => ({ ...s, pfa_status: s.pfa_expiry_date ? "valid" : "expired" })));
      }
      if (url.pathname === "/api/rest/v1/rpc/get_parent_portal") {
        const ofAnn = (rows) => rows.filter((r) => r.child_id === "c1");
        return json(200, {
          children: store.children.filter((r) => r.id === "c1"),
          attendance: ofAnn(store.child_attendance).filter((r) => !r.signed_out_at),
          observations: ofAnn(store.child_observations).filter((r) => !r.flag_for_discussion),
          messages: ofAnn(store.messages),
          bookings: ofAnn(store.child_booking_patterns || []).filter((b) => b.is_active !== false),
        });
      }
      if (url.pathname === "/api/rest/v1/rpc/add_safeguarding_follow_up") {
        if (authRole !== "S" && authRole !== "D") {
          return json(403, { message: "Only the Designated Safeguarding Lead or Site Owner can update safeguarding concerns." });
        }
        const p = JSON.parse(body || "{}");
        const rec = data.safeguarding_records.find((r) => r.id === p.p_record_id);
        if (!rec) return json(404, { message: "Safeguarding record not found." });
        if (!String(p.p_note || "").trim()) return json(400, { message: "Please enter a follow-up note." });
        if (p.p_status === "Closed" && !String(p.p_outcome || "").trim()) {
          return json(400, { message: "Closing a safeguarding concern requires an outcome." });
        }
        const baseChron = Array.isArray(rec.chronology) && rec.chronology.length
          ? [...rec.chronology]
          : [{ at: rec.created_at, date: rec.incident_date, by: "Initial log", note: rec.chronology_note, action_taken: rec.action_taken, status: rec.status || "Open" }];
        const nextEntry = {
          id: `fu-${baseChron.length + 1}`,
          date: p.p_follow_up_date || "2026-10-14",
          at: at(),
          by: "Sample User",
          note: String(p.p_note).trim(),
          action_taken: p.p_action_taken || null,
          status: p.p_status || "Open",
          outcome: p.p_outcome || null,
          referrals: p.p_referrals || rec.referrals,
        };
        const updated = {
          ...rec,
          status: p.p_status || rec.status,
          outcome: p.p_outcome || rec.outcome,
          referrals: p.p_referrals || rec.referrals,
          referrals_checked_at: at(),
          chronology: [...baseChron, nextEntry],
        };
        const idx = data.safeguarding_records.findIndex((r) => r.id === rec.id);
        if (idx >= 0) data.safeguarding_records[idx] = updated;
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/sync_roll_call_safe") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) {
          return json(403, { message: "Only nursery staff can run a fire roll call." });
        }
        const p = JSON.parse(body || "{}");
        const children = Array.isArray(p.p_child_entries) ? p.p_child_entries : [];
        const staff = Array.isArray(p.p_staff_entries) ? p.p_staff_entries : [];
        const visitors = Array.isArray(p.p_visitor_entries) ? p.p_visitor_entries : [];
        const missing =
          children.filter((e) => !e.accounted_at).length +
          staff.filter((s) => !s.accounted).length +
          visitors.filter((v) => !v.accounted).length;
        if (p.p_ended_at && missing > 0 && !String(p.p_early_end_reason || "").trim()) {
          return json(400, { message: "Ending a fire roll call with people still unaccounted for requires a reason." });
        }
        const rc = {
          id: p.p_id,
          setting_id: S,
          is_drill: Boolean(p.p_is_drill),
          started_at: p.p_started_at || at(),
          ended_at: p.p_ended_at || null,
          staff_entries: staff,
          visitor_entries: visitors,
          early_end_reason: p.p_early_end_reason || null,
          created_at: at(),
        };
        const entries = children.map((e) => ({
          roll_call_id: p.p_id,
          child_id: e.child_id,
          accounted_at: e.accounted_at || null,
        }));
        return json(200, { roll_call: rc, entries, already_synced: false });
      }
      if (url.pathname === "/api/rest/v1/rpc/mark_accident_parent_informed") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) {
          return json(403, { message: "Only nursery staff can mark a parent as informed." });
        }
        const p = JSON.parse(body || "{}");
        const acc = data.accident_reports.find((a) => a.id === p.p_accident_id);
        return json(200, {
          ...(acc || { id: p.p_accident_id, child_label: "Ann Sample" }),
          parent_informed: true,
          parent_informed_at: at(),
          parent_informed_by: "Sample User",
          guardian_signed: Boolean(p.p_guardian_signed),
          signed_by_name: p.p_signed_by_name || null,
        });
      }
      if (url.pathname === "/api/rest/v1/rpc/record_medication_dose_override_safe") {
        if (!["S", "D", "M", "M0"].includes(authRole)) {
          return json(403, { message: "Only a manager, DSL or site owner can record a dose given outside consent limits." });
        }
        const p = JSON.parse(body || "{}");
        const reason = String(p.p_override_reason || "").trim();
        if (reason.length < 5) {
          return json(400, { message: "Recording a dose given outside limits requires a clear reason (at least 5 characters)." });
        }
        const consent = data.medication_consents.find((c) => c.id === p.p_consent_id);
        return json(200, {
          id: "ml-override-1",
          setting_id: S,
          child_id: consent?.child_id || "c1",
          child_label: "Ann Sample",
          consent_id: p.p_consent_id,
          medicine_name: consent?.medicine_name || "Medicine",
          dose_given: `${p.p_dose_amount} ${p.p_dose_unit || ""}`.trim(),
          dose_amount: p.p_dose_amount,
          dose_unit: p.p_dose_unit,
          administered_by: "Sample Manager",
          witnessed_by: p.p_witnessed_by || null,
          time_given: at(),
          parent_informed_at: p.p_parent_informed_at || null,
          is_limit_override: true,
          override_reason: reason,
          override_recorded_by: "Sample Manager",
          created_at: at(),
        });
      }
      if (url.pathname === "/api/rest/v1/rpc/get_staff_lock_pin_status") {
        return json(200, { has_pin: true, failed_attempts: 0, locked_out: false, locked_until: null, remaining_attempts: 5 });
      }
      if (url.pathname === "/api/rest/v1/rpc/set_staff_lock_pin") {
        return json(200, { ok: true, has_pin: true });
      }
      if (url.pathname === "/api/rest/v1/rpc/verify_staff_lock_pin") {
        const p = JSON.parse(body || "{}");
        if (String(p.p_pin || "") === "1234") {
          return json(200, { ok: true, has_pin: true, locked_out: false, locked_until: null, remaining_attempts: 5 });
        }
        return json(200, { ok: false, has_pin: true, locked_out: false, locked_until: null, failed_attempts: 1, remaining_attempts: 4 });
      }
      if (url.pathname === "/api/rest/v1/rpc/clear_staff_lock_pin") {
        return json(200, { ok: true, has_pin: false });
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_status") {
        if (authRole === "A") return json(200, { admin: true, two_step: false });
        if (authRole === "A2" && authAal === "aal2") return json(200, { admin: true, two_step: true });
        return json(200, { admin: false, two_step: false });
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_nurseries") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        return json(200, [
          { id: S, name: "Sample Nursery", regulator_urn: "EY000000", children: 3, staff_logins: 4, parent_logins: 1 },
        ]);
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_save_nursery") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        return json(200, "s-new");
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_accounts") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        return json(200, [
          { id: "u-unassigned", full_name: "New Manager", email: "newmgr@sample.test", role: null, setting_id: null, nursery: null, last_sign_in_at: null },
          { id: "u-D", full_name: "Dana Lead", email: "D@sample.test", role: "setting_manager_dsl", setting_id: S, nursery: "Sample Nursery", last_sign_in_at: at(-2) },
        ]);
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_set_account") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        return json(200, null);
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_activity") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        return json(200, [
          { created_at: at(-1), admin_email: "A@sample.test", action: "Added the nursery Sample Nursery", nursery: "Sample Nursery" },
        ]);
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_active_support_grants") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        const active = (store.support_access_grants || []).filter(
          (g) => !g.revoked_at && new Date(g.expires_at).getTime() > NOW.getTime()
        );
        return json(
          200,
          active.map((g) => ({
            grant_id: g.id,
            setting_id: g.setting_id,
            nursery_name: "Sample Nursery",
            granted_by_name: g.granted_by_name,
            reason: g.reason,
            granted_at: g.granted_at,
            expires_at: g.expires_at,
          }))
        );
      }
      if (url.pathname === "/api/rest/v1/rpc/platform_support_snapshot") {
        if (authRole !== "A2" || authAal !== "aal2") return json(403, { message: "Only an AP Care administrator who has passed two-step sign-in can do this." });
        const p = JSON.parse(body || "{}");
        const activeGrant = (store.support_access_grants || []).find(
          (g) => g.setting_id === p.p_setting_id && !g.revoked_at && new Date(g.expires_at).getTime() > NOW.getTime()
        );
        if (!activeGrant) {
          return json(403, { message: "This nursery has not granted active temporary support access." });
        }
        return json(200, {
          grant: {
            id: activeGrant.id,
            reason: activeGrant.reason,
            granted_by_name: activeGrant.granted_by_name,
            granted_at: activeGrant.granted_at,
            expires_at: activeGrant.expires_at,
            scope: "read_only_no_safeguarding",
          },
          setting: store.settings[0],
          rooms: store.rooms.map((r) => ({
            ...r,
            children_signed_in: store.child_attendance.filter((a) => a.room_id === r.id && !a.signed_out_at).length,
            staff_signed_in: store.staff_attendance.filter((a) => a.room_id === r.id && !a.signed_out_at).length,
          })),
          counts: {
            active_children: store.children.filter((c) => !c.archived).length,
            archived_children: store.children.filter((c) => c.archived).length,
            active_staff_scr: store.scr_entries.filter((s) => !s.archived).length,
            valid_pfa_staff: store.scr_entries.filter((s) => s.pfa_expiry_date).length,
            signed_in_children: store.child_attendance.filter((a) => !a.signed_out_at).length,
            signed_in_staff: store.staff_attendance.filter((a) => !a.signed_out_at).length,
            pending_invitations: (store.setting_invitations || []).filter((i) => i.status === "pending").length,
            open_outings: (store.outing_records || []).filter((o) => o.status === "Out").length,
            active_sleeps: store.sleep_logs.filter((s) => s.is_active).length,
            pending_ofsted_accidents: store.accident_reports.filter((a) => a.ofsted_notifiable && !a.ofsted_notified_at).length,
            parent_accounts: 2,
            active_parent_links: (store.parent_child_links || []).length,
          },
          safeguarding_excluded: true,
        });
      }
      const leaderAalOk = !ENFORCE_LEADER_MFA || authAal === "aal2";
      if (url.pathname === "/api/rest/v1/rpc/list_support_access_grants") {
        if (!["S", "D"].includes(authRole) || !leaderAalOk) return json(200, []);
        return json(200, store.support_access_grants || []);
      }
      if (url.pathname === "/api/rest/v1/rpc/grant_support_access") {
        if (!["S", "D"].includes(authRole) || !leaderAalOk) {
          return json(403, { message: "Only the Site Owner or DSL with two-step sign-in can grant support access." });
        }
        const p = JSON.parse(body || "{}");
        const hours = Math.max(1, Math.min(24, Number(p.p_duration_hours || 4)));
        const grant = {
          id: `sa-${Date.now()}`,
          setting_id: S,
          granted_by: `u-${authRole}`,
          granted_by_name: "Dana Lead",
          reason: p.p_reason,
          scope: "read_only_no_safeguarding",
          granted_at: at(),
          expires_at: at(hours),
          revoked_at: null,
        };
        if (options.stateful) {
          store.support_access_grants = [
            grant,
            ...(store.support_access_grants || []).map((g) => (g.revoked_at ? g : { ...g, revoked_at: at() })),
          ];
        }
        return json(200, grant);
      }
      if (url.pathname === "/api/rest/v1/rpc/revoke_support_access") {
        if (!["S", "D"].includes(authRole) || !leaderAalOk) {
          return json(403, { message: "Only the Site Owner or DSL can revoke support access." });
        }
        const p = JSON.parse(body || "{}");
        const existing = (store.support_access_grants || []).find((g) => g.id === p.p_grant_id);
        const updated = { ...(existing || { id: p.p_grant_id }), revoked_at: at(), revoked_by_name: "Dana Lead" };
        if (options.stateful) {
          store.support_access_grants = (store.support_access_grants || []).map((g) =>
            g.id === p.p_grant_id ? updated : g
          );
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/list_setting_parent_links") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(200, []);
        return json(
          200,
          (store.parent_child_links || []).map((l) => ({
            child_id: l.child_id,
            parent_user_id: l.parent_user_id,
            full_name: l.parent_name,
            email: l.parent_email,
          }))
        );
      }
      if (url.pathname === "/api/rest/v1/rpc/manage_list_parent_links") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) return json(200, []);
        return json(200, store.parent_child_links || []);
      }
      if (url.pathname === "/api/rest/v1/rpc/link_parent_to_child") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) {
          return json(403, { message: "Only a manager, DSL, or site owner can link parents to children." });
        }
        const p = JSON.parse(body || "{}");
        const child = store.children.find((c) => c.id === p.p_child_id);
        const created = {
          id: `pcl-${Date.now()}`,
          setting_id: S,
          child_id: p.p_child_id,
          child_name: child ? `${child.first_name} ${child.last_name}` : "Ann Sample",
          parent_user_id: p.p_parent_user_id,
          parent_name: p.p_parent_user_id === "u-P" ? "Mum Sample" : "Parent User",
          parent_email: p.p_parent_user_id === "u-P" ? "P@sample.test" : "parent@sample.test",
          relationship: p.p_relationship || "Parent / Carer",
          created_at: at(),
        };
        if (options.stateful) {
          store.parent_child_links = [
            created,
            ...(store.parent_child_links || []).filter(
              (l) => !(l.parent_user_id === created.parent_user_id && l.child_id === created.child_id)
            ),
          ];
        }
        return json(200, created);
      }
      if (url.pathname === "/api/rest/v1/rpc/unlink_parent_from_child") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) {
          return json(403, { message: "Only a manager, DSL, or site owner can revoke parent links." });
        }
        const p = JSON.parse(body || "{}");
        const existing = (store.parent_child_links || []).find((l) => l.id === p.p_link_id);
        if (options.stateful) {
          store.parent_child_links = (store.parent_child_links || []).filter((l) => l.id !== p.p_link_id);
        }
        return json(200, { ...(existing || { id: p.p_link_id }), revoked_at: at() });
      }
      if (url.pathname === "/api/rest/v1/rpc/accept_setting_invitation") {
        const p = JSON.parse(body || "{}");
        const inv = (store.setting_invitations || []).find(
          (i) => i.invite_token === p.p_token && i.status === "pending"
        );
        if (!inv) {
          return json(400, { code: "P0001", message: "This invitation link is invalid, already used, or has been revoked." });
        }
        if (String(inv.email || "").toLowerCase() !== String(authEmail || "").toLowerCase()) {
          return json(403, { code: "P0001", message: "This invitation was issued for a different email address." });
        }
        if (options.stateful) {
          store.setting_invitations = store.setting_invitations.map((i) =>
            i.id === inv.id ? { ...i, status: "accepted", accepted_at: at() } : i
          );
          store._acceptedProfiles[authRole] = {
            id: `u-${authRole}`,
            setting_id: S,
            full_name: inv.full_name,
            role: inv.role,
          };
        }
        const linkedCount = Array.isArray(inv.linked_child_ids)
          ? inv.linked_child_ids.length
          : inv.child_id
          ? 1
          : 0;
        return json(200, {
          ok: true,
          setting_id: S,
          setting_name: "Sample Nursery",
          role: inv.role,
          full_name: inv.full_name,
          linked_children: linkedCount,
        });
      }
      if (url.pathname === "/api/rest/v1/rpc/amend_accident_report") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can amend an accident report." });
        const p = JSON.parse(body || "{}");
        const rec = store.accident_reports.find((a) => a.id === p.p_accident_id);
        if (!rec) return json(404, { message: "Accident report not found." });
        const entry = { id: `am-${Date.now()}`, at: at(), by_name: "Sample User", reason: p.p_reason, note: p.p_note };
        const updated = { ...rec, amendments: [...(rec.amendments || []), entry] };
        if (options.stateful) {
          store.accident_reports = store.accident_reports.map((a) => (a.id === rec.id ? updated : a));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/amend_child_observation") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can amend an observation." });
        const p = JSON.parse(body || "{}");
        const rec = store.child_observations.find((o) => o.id === p.p_observation_id);
        if (!rec) return json(404, { message: "Observation not found." });
        const entry = { id: `am-${Date.now()}`, at: at(), by_name: "Sample User", reason: p.p_reason, note: p.p_note };
        const updated = { ...rec, amendments: [...(rec.amendments || []), entry] };
        if (options.stateful) {
          store.child_observations = store.child_observations.map((o) => (o.id === rec.id ? updated : o));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/mark_accident_ofsted_notified") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Only a manager, DSL, or site owner can record Ofsted notification." });
        const p = JSON.parse(body || "{}");
        const rec = store.accident_reports.find((a) => a.id === p.p_accident_id);
        if (!rec) return json(404, { message: "Accident report not found." });
        const updated = { ...rec, ofsted_notifiable: true, ofsted_notified_at: at(), ofsted_notified_by: "Sample User", ofsted_reference: p.p_reference || null };
        if (options.stateful) {
          store.accident_reports = store.accident_reports.map((a) => (a.id === rec.id ? updated : a));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/restore_archived_child") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Only a manager, DSL, or site owner can restore an archived child." });
        const p = JSON.parse(body || "{}");
        const rec = store.children.find((c) => c.id === p.p_child_id);
        if (!rec) return json(404, { message: "Archived child not found." });
        const updated = { ...rec, archived: false };
        if (options.stateful) {
          store.children = store.children.map((c) => (c.id === rec.id ? updated : c));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/list_setting_members") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) return json(200, []);
        return json(200, [
          { id: "u-S", full_name: "Owner Sample", email: "S@sample.test", role: "site_owner" },
          { id: "u-D", full_name: "Dana Lead", email: "D@sample.test", role: "setting_manager_dsl" },
          { id: "u-M", full_name: "Morgan Manager", email: "M@sample.test", role: "manager" },
          { id: "u-F", full_name: "Pat Sample", email: "F@sample.test", role: "floor_practitioner" },
          { id: "u-P", full_name: "Mum Sample", email: "P@sample.test", role: "parent" },
        ]);
      }
      if (url.pathname === "/api/rest/v1/rpc/update_setting_member_role") {
        if (!["S", "D"].includes(authRole) || !leaderAalOk) return json(403, { message: "Only Site Owner or DSL can change roles." });
        const p = JSON.parse(body || "{}");
        return json(200, { id: p.p_user_id, role: p.p_role });
      }
      if (url.pathname === "/api/rest/v1/rpc/create_setting_invitation") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) return json(403, { message: "Only a manager, DSL, or site owner can invite users." });
        const p = JSON.parse(body || "{}");
        const tokenStr = `tok-${Date.now()}`;
        const inv = {
          id: `inv-${Date.now()}`,
          setting_id: S,
          email: p.p_email,
          full_name: p.p_full_name,
          role: p.p_role,
          child_id: p.p_child_id || (Array.isArray(p.p_child_ids) ? p.p_child_ids[0] : null) || null,
          linked_child_ids: Array.isArray(p.p_child_ids) ? p.p_child_ids : p.p_child_id ? [p.p_child_id] : [],
          invite_token: tokenStr,
          expires_at: at(168),
          status: "pending",
          invited_by_name: "Sample User",
          created_at: at(),
        };
        if (options.stateful) store.setting_invitations = [inv, ...(store.setting_invitations || [])];
        return json(200, inv);
      }
      if (url.pathname === "/api/rest/v1/rpc/revoke_setting_invitation") {
        if (!["S", "D", "M", "M0"].includes(authRole) || !leaderAalOk) return json(403, { message: "Only a manager, DSL, or site owner can revoke invitations." });
        const p = JSON.parse(body || "{}");
        const rec = (store.setting_invitations || []).find((i) => i.id === p.p_invite_id);
        const updated = { ...(rec || { id: p.p_invite_id }), status: "revoked", revoked_at: at() };
        if (options.stateful) {
          store.setting_invitations = (store.setting_invitations || []).map((i) => (i.id === p.p_invite_id ? updated : i));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/mark_choking_parent_informed") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can mark parent informed." });
        const p = JSON.parse(body || "{}");
        const rec = (store.choking_incidents || []).find((c) => c.id === p.p_incident_id);
        const updated = { ...(rec || { id: p.p_incident_id }), parent_informed_at: at(), parent_informed_by: "Sample User" };
        if (options.stateful) {
          store.choking_incidents = (store.choking_incidents || []).map((c) => (c.id === p.p_incident_id ? updated : c));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/mark_choking_ofsted_notified") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Only a manager, DSL, or site owner can record Ofsted notification." });
        const p = JSON.parse(body || "{}");
        const rec = (store.choking_incidents || []).find((c) => c.id === p.p_incident_id);
        const updated = { ...(rec || { id: p.p_incident_id }), ofsted_notifiable: true, ofsted_notified_at: at(), ofsted_notified_by: "Sample User", ofsted_reference: p.p_reference || null };
        if (options.stateful) {
          store.choking_incidents = (store.choking_incidents || []).map((c) => (c.id === p.p_incident_id ? updated : c));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/mark_physical_intervention_parent_informed") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can mark parent informed." });
        const p = JSON.parse(body || "{}");
        const rec = (store.physical_interventions || []).find((c) => c.id === p.p_record_id);
        const updated = { ...(rec || { id: p.p_record_id }), parent_informed_at: at(), parent_informed_by: "Sample User" };
        if (options.stateful) {
          store.physical_interventions = (store.physical_interventions || []).map((c) => (c.id === p.p_record_id ? updated : c));
        }
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/review_physical_intervention") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Only a manager, DSL, or site owner can review a physical intervention." });
        const p = JSON.parse(body || "{}");
        const rec = (store.physical_interventions || []).find((c) => c.id === p.p_record_id);
        const updated = { ...(rec || { id: p.p_record_id }), dsl_reviewed_at: at(), dsl_reviewed_by: "Sample User", dsl_review_note: p.p_review_note };
        if (options.stateful) {
          store.physical_interventions = (store.physical_interventions || []).map((c) => (c.id === p.p_record_id ? updated : c));
        }
        return json(200, updated);
      }
      if (url.pathname.startsWith("/api/storage/v1/object/sign/")) {
        return json(200, { signedURL: `/object/sign/mock-signed?token=ok` });
      }
      if (url.pathname.startsWith("/api/storage/v1/object/") && req.method === "POST") {
        const rest = url.pathname.replace(/^\/api\/storage\/v1\/object\//, "");
        return json(200, { Key: rest, Id: `obj-${Date.now()}` });
      }
      if (url.pathname === "/api/rest/v1/rpc/queue_email_notification") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can queue notifications." });
        const p = JSON.parse(body || "{}");
        const row = {
          id: `mail-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          setting_id: S,
          event_type: p.p_event_type || "expiry_reminder",
          recipient_email: p.p_recipient_email,
          recipient_name: p.p_recipient_name || null,
          recipient_role: p.p_recipient_role || null,
          subject: p.p_subject,
          body_text: p.p_body_text,
          status: "queued",
          provider: "pending_setup",
          created_at: at(),
        };
        if (options.stateful) store.email_outbox = [row, ...(store.email_outbox || [])];
        return json(200, { ok: true, row });
      }
      if (url.pathname === "/api/rest/v1/rpc/acknowledge_alert") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Only staff can acknowledge alerts." });
        const p = JSON.parse(body || "{}");
        const row = {
          id: `ack-${Date.now()}`,
          setting_id: S,
          alert_key: p.p_alert_key,
          category: p.p_category || "compliance",
          acknowledged_by_name: "Sample User",
          acknowledged_at: at(),
          snooze_until: "2099-01-01",
          note: p.p_note || null,
        };
        if (options.stateful) store.alert_acknowledgements = [row, ...(store.alert_acknowledgements || [])];
        return json(200, row);
      }
      if (url.pathname === "/api/rest/v1/rpc/update_setting_email_prefs") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Managers only." });
        const p = JSON.parse(body || "{}");
        const updated = {
          ...(store.settings[0] || { id: S }),
          email_notifications_enabled: Boolean(p.p_enabled),
          email_notify_accidents: Boolean(p.p_accidents),
          email_notify_medications: Boolean(p.p_medications),
          email_notify_invoices: Boolean(p.p_invoices),
          email_notify_messages: Boolean(p.p_messages),
          email_notify_expiries: Boolean(p.p_expiries),
        };
        if (options.stateful) store.settings[0] = updated;
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/update_room_capacity") {
        if (!["S", "D", "M", "M0"].includes(authRole)) return json(403, { message: "Managers only." });
        const p = JSON.parse(body || "{}");
        const rm = (store.rooms || []).find((r) => r.id === p.p_room_id);
        const updated = { ...(rm || { id: p.p_room_id }), max_capacity: p.p_max_capacity };
        if (options.stateful) store.rooms = store.rooms.map((r) => (r.id === p.p_room_id ? updated : r));
        return json(200, updated);
      }
      if (url.pathname === "/api/rest/v1/rpc/save_child_weekly_pattern") {
        if (!["S", "D", "M", "M0", "F"].includes(authRole)) return json(403, { message: "Staff only." });
        const p = JSON.parse(body || "{}");
        const dayNames = ["", "Mon", "Tue", "Wed", "Thu", "Fri"];
        const sessions = Array.isArray(p.p_sessions) ? p.p_sessions : [];
        const newRows = sessions.map((s, idx) => ({
          id: `bp-${Date.now()}-${idx}`,
          setting_id: S,
          child_id: p.p_child_id,
          day_of_week: Number(s.day_of_week),
          session_type: s.session_type || "full_day",
          start_time: s.start_time || "08:00",
          end_time: s.end_time || "18:00",
          effective_from: p.p_effective_from || "2026-10-14",
          funded_hours_flag: Boolean(s.funded_hours_flag),
          is_active: true,
        }));
        const expectedDays = [...new Set(newRows.map((r) => dayNames[r.day_of_week]).filter(Boolean))];
        if (options.stateful) {
          store.child_booking_patterns = [
            ...(store.child_booking_patterns || []).filter((r) => r.child_id !== p.p_child_id),
            ...newRows,
          ];
          store.children = store.children.map((c) =>
            c.id === p.p_child_id ? { ...c, expected_days: expectedDays } : c
          );
        }
        return json(200, { ok: true, expected_days: expectedDays, patterns: newRows });
      }
      if (url.pathname.startsWith("/api/rest/v1/")) {
        const table = url.pathname.split("/").pop();
        if (req.method !== "GET") {
          const sent = [JSON.parse(body || "{}")].flat();
          const created = sent.map((row, i) => ({
            id: row.id || `new-${Date.now()}-${i}`,
            setting_id: S,
            created_at: at(),
            ...row,
          }));
          if (options.stateful && store[table]) {
            if (req.method === "POST") {
              store[table] = [...created, ...store[table]];
            } else if (req.method === "PATCH") {
              const idFilter = url.searchParams.get("id");
              if (idFilter?.startsWith("eq.")) {
                const targetId = idFilter.slice(3);
                store[table] = store[table].map((r) =>
                  String(r.id) === targetId ? { ...r, ...sent[0] } : r
                );
              }
            }
          }
          return json(201, created);
        }
        const allRows = rowsFor(authRole, table, url.searchParams, store, authAal);
        const total = allRows.length;
        const offset = Math.max(0, Number(url.searchParams.get("offset") || 0) || 0);
        const limit = url.searchParams.has("limit")
          ? Math.max(0, Number(url.searchParams.get("limit")) || 0)
          : total;
        const pageRows = allRows.slice(offset, offset + limit);
        const rangeHeader =
          pageRows.length > 0
            ? `${offset}-${offset + pageRows.length - 1}/${total}`
            : `*/${total}`;
        return json(200, pageRows, { "content-range": rangeHeader });
      }
      let file = path.join(DIST, url.pathname);
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, "index.html");
      const type = { ".js": "text/javascript", ".css": "text/css" }[path.extname(file)] || "text/html";
      res.writeHead(200, { "content-type": type });
      res.end(fs.readFileSync(file));
    });
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}
