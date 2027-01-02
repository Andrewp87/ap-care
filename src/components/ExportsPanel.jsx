import React, { useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.10: Inspection & Management Exports (CSV + Print)
// - Escapes CSV formula-injection characters (=, +, -, @) safely
// - Uses UTF-8 BOM and Europe/London timestamps for UK Excel compatibility
// - Safeguarding export is strictly restricted to Site Owner & DSL
// ============================================================================

function formatUkStamp(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

function escapeCsvCell(raw) {
  let str = raw === null || raw === undefined ? "" : String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsv(headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

function triggerCsvDownload(filename, csvContent) {
  const blob = new window.Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function ExportsPanel({
  settingName = "Sapling Nursery",
  childrenRoster = [],
  rooms = [],
  childAttendance = [],
  accidentReports = [],
  medLogs = [],
  staffList = [],
  invoices = [],
  safeguardingRecords = [],
  isManagerOrDsl = false,
  isSiteOwnerOrDsl = false,
  appendAudit = null,
  showToast = null,
}) {
  const [busyKey, setBusyKey] = useState("");

  if (!isManagerOrDsl) return null;

  const slug = String(settingName || "sapling")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const dateStamp = new Date().toISOString().slice(0, 10);

  const roomName = (id) => (rooms || []).find((r) => r.id === id)?.name || "";
  const childName = (id) => {
    const c = (childrenRoster || []).find((x) => x.id === id);
    return c ? `${c.first_name} ${c.last_name}`.trim() : "";
  };

  const runExport = async (key, label, headers, rows) => {
    setBusyKey(key);
    try {
      const csv = buildCsv(headers, rows);
      triggerCsvDownload(`${slug}-${key}-${dateStamp}.csv`, csv);
      await appendAudit?.("Export", `Exported ${label} CSV (${rows.length} rows)`);
      showToast?.("success", `Downloaded ${label} CSV (${rows.length} rows).`);
    } catch (err) {
      console.error(`Export ${key} failed:`, err);
      showToast?.("error", `Could not export ${label}.`);
    } finally {
      setBusyKey("");
    }
  };

  return (
    <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Inspection &amp; Management Exports (CSV / Print)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Download UK-formatted CSV files for Ofsted inspections, management reviews, or accounting. Every export is logged in the audit trail.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[40px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-800 hover:bg-stone-50"
        >
          Print current view
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <button
          type="button"
          disabled={busyKey === "children"}
          onClick={() =>
            runExport(
              "children",
              "Child Roster & Key Persons",
              ["First Name", "Last Name", "DOB", "Room", "Key Person", "Allergies", "Weaning Stage", "Expected Days"],
              (childrenRoster || []).map((c) => [
                c.first_name,
                c.last_name,
                c.date_of_birth,
                roomName(c.room_id),
                c.key_person_name || "",
                c.allergies || "",
                c.weaning_stage || "",
                Array.isArray(c.expected_days) ? c.expected_days.join(" ") : "",
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Child Roster &amp; Key Persons</span>
          <span className="text-stone-500">{childrenRoster.length} active children · CSV</span>
        </button>

        <button
          type="button"
          disabled={busyKey === "attendance"}
          onClick={() =>
            runExport(
              "attendance",
              "Attendance Register",
              ["Child", "Room", "Signed In (UK)", "Signed Out (UK)", "Collected By"],
              (childAttendance || []).map((a) => [
                childName(a.child_id),
                roomName(a.room_id),
                formatUkStamp(a.signed_in_at),
                a.signed_out_at ? formatUkStamp(a.signed_out_at) : "Still signed in",
                a.collected_by || "",
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Attendance Register</span>
          <span className="text-stone-500">{childAttendance.length} recent records · CSV</span>
        </button>

        <button
          type="button"
          disabled={busyKey === "accidents"}
          onClick={() =>
            runExport(
              "accidents",
              "Accident & Injury Reports",
              ["Child", "Date", "Time", "Location", "Summary", "First Aid", "Parent Informed", "Ofsted Notifiable", "Ofsted Notified", "Ofsted Ref", "Amendments"],
              (accidentReports || []).map((a) => [
                a.child_label || childName(a.child_id),
                a.accident_date || "",
                a.accident_time || "",
                a.location || "",
                a.injury_summary || "",
                a.first_aid_given || "",
                a.parent_informed_at ? formatUkStamp(a.parent_informed_at) : "Not yet informed",
                a.ofsted_notifiable ? "Yes" : "No",
                a.ofsted_notified_at ? formatUkStamp(a.ofsted_notified_at) : "",
                a.ofsted_reference || "",
                Array.isArray(a.amendments) ? a.amendments.length : 0,
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Accident &amp; Injury Reports</span>
          <span className="text-stone-500">{accidentReports.length} reports incl. Ofsted &amp; amendments · CSV</span>
        </button>

        <button
          type="button"
          disabled={busyKey === "medication"}
          onClick={() =>
            runExport(
              "medication",
              "Medication Doses",
              ["Child", "Medicine", "Dose", "Given By", "Witness", "Time Given (UK)", "Parent Informed", "Override", "Voided", "Void Reason"],
              (medLogs || []).map((l) => [
                l.child_label || childName(l.child_id),
                l.medicine_name || "",
                l.dose_given || "",
                l.administered_by || "",
                l.witnessed_by || "",
                formatUkStamp(l.time_given || l.created_at),
                l.parent_informed_at ? formatUkStamp(l.parent_informed_at) : "No",
                l.is_limit_override ? `Yes: ${l.override_reason || ""}` : "No",
                l.voided_at ? formatUkStamp(l.voided_at) : "No",
                l.void_reason || "",
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Medication Doses &amp; Voids</span>
          <span className="text-stone-500">{medLogs.length} doses · CSV</span>
        </button>

        <button
          type="button"
          disabled={busyKey === "scr"}
          onClick={() =>
            runExport(
              "scr",
              "Single Central Record",
              ["Staff Name", "Role", "Start Date", "DBS Ref", "DBS Date", "Qualification", "PFA Expiry", "Safeguarding Trained", "Supervised Only", "Archived"],
              (staffList || []).map((s) => [
                s.staff_name,
                s.staff_role || "",
                s.start_date || "",
                s.vetting_ref || "",
                s.dbs_check_date || "",
                s.qualification_level || "",
                s.pfa_expiry_date || s.pfa_expiry || "",
                s.sg_training_date || "",
                s.supervised_only ? "Yes" : "No",
                s.archived ? "Yes" : "No",
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Single Central Record (SCR)</span>
          <span className="text-stone-500">{staffList.length} staff entries · CSV</span>
        </button>

        <button
          type="button"
          disabled={busyKey === "invoices"}
          onClick={() =>
            runExport(
              "invoices",
              "Invoices Summary",
              ["Invoice Number", "Family", "Period", "Gross (£)", "Funded (£)", "TFC (£)", "Net Due (£)", "Status"],
              (invoices || []).map((i) => [
                i.invoice_number,
                i.family_label,
                i.billing_period || "",
                Number(i.gross_fee || 0).toFixed(2),
                Number(i.funded_deduction || 0).toFixed(2),
                Number(i.tfc_credit || 0).toFixed(2),
                Number(i.net_due || 0).toFixed(2),
                i.status,
              ])
            )
          }
          className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-left text-xs hover:bg-stone-50"
        >
          <span className="block font-semibold text-stone-900">Invoices Summary</span>
          <span className="text-stone-500">{invoices.length} invoices · CSV</span>
        </button>

        {isSiteOwnerOrDsl && (
          <button
            type="button"
            disabled={busyKey === "safeguarding"}
            onClick={() =>
              runExport(
                "safeguarding",
                "Safeguarding Chronology (Confidential)",
                ["Child Initials", "Incident Date", "Category", "Status", "Chronology Note", "Action Taken", "Outcome"],
                (safeguardingRecords || []).map((g) => [
                  g.child_initials || "",
                  g.incident_date || formatUkStamp(g.created_at),
                  g.category || "",
                  g.status || "Open",
                  g.chronology_note || "",
                  g.action_taken || "",
                  g.outcome || "",
                ])
              )
            }
            className="min-h-[44px] px-3 py-2 rounded-xl border border-red-300 bg-red-50/50 text-left text-xs hover:bg-red-50"
          >
            <span className="block font-semibold text-[#B42318]">Safeguarding Chronology (DSL only)</span>
            <span className="text-red-900/80">{safeguardingRecords.length} records · Confidential CSV</span>
          </button>
        )}
      </div>
    </section>
  );
}
