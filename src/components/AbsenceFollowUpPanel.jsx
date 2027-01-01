import React, { useMemo, useState } from "react";

// ============================================================================
// AP Care — Part 3.13: Unexplained Absence Follow-Up Panel (EYFS 2026)
// Restores the absence follow-up workflow backed by public.absence_follow_ups.
// ============================================================================

const CONTACT_METHODS = ["Phone call", "SMS", "Email", "Emergency contact", "In person"];

function ukWeekdayShort() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      weekday: "short",
    }).format(new Date());
  } catch {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
  }
}

function ukTodayISO() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

export default function AbsenceFollowUpPanel({
  childrenRoster = [],
  openChildAttMap = {},
  absenceFollowUps = [],
  setAbsenceFollowUps = null,
  profile = null,
  supabaseFetch = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const todayISO = ukTodayISO();
  const weekday = ukWeekdayShort();

  const [selectedChildId, setSelectedChildId] = useState("");
  const [contactMethod, setContactMethod] = useState(CONTACT_METHODS[0]);
  const [outcome, setOutcome] = useState("");
  const [escalatedToDsl, setEscalatedToDsl] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const expectedAbsentToday = useMemo(() => {
    const dayLower = weekday.toLowerCase().slice(0, 3);
    return (childrenRoster || []).filter((c) => {
      if (openChildAttMap[c.id]) return false;
      const days = Array.isArray(c.expected_days) ? c.expected_days : [];
      return days.some((d) => String(d || "").trim().toLowerCase().slice(0, 3) === dayLower);
    });
  }, [childrenRoster, openChildAttMap, weekday]);

  const childMap = useMemo(() => {
    const m = {};
    for (const c of childrenRoster || []) {
      m[String(c.id)] = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Child";
    }
    return m;
  }, [childrenRoster]);

  const handleLogFollowUp = async (e) => {
    e.preventDefault();
    setError("");
    if (!selectedChildId || !outcome.trim()) {
      setError("Please select a child and enter the contact outcome.");
      return;
    }
    if (typeof supabaseFetch !== "function" || !profile?.setting_id) return;
    setBusy(true);
    try {
      const payload = {
        setting_id: profile.setting_id,
        child_id: selectedChildId,
        absence_date: todayISO,
        contacted_by: profile.full_name || "Staff",
        contact_method: contactMethod,
        outcome: outcome.trim(),
        escalated_to_dsl: Boolean(escalatedToDsl),
      };
      const created = await supabaseFetch("/rest/v1/absence_follow_ups", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      const row = Array.isArray(created) && created[0] ? created[0] : null;
      if (row && typeof setAbsenceFollowUps === "function") {
        setAbsenceFollowUps((prev) => [row, ...prev]);
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "Absence Follow-Up",
          `Logged absence follow-up (${contactMethod}) for ${childMap[selectedChildId] || "Child"}${
            escalatedToDsl ? " — escalated to DSL" : ""
          }`
        );
      }
      setOutcome("");
      setEscalatedToDsl(false);
      if (typeof showToast === "function") {
        showToast("success", "Absence follow-up recorded.");
      }
    } catch (err) {
      console.error("Absence follow-up save failed:", err);
      setError(typeof formatError === "function" ? formatError(err) : "Could not save absence follow-up.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Absence Follow-Up (EYFS 2026 Safeguarding)
          </h2>
          <p className="text-xs text-stone-500">
            Expected today ({weekday}) not yet signed in: <strong>{expectedAbsentToday.length}</strong> · Recorded follow-ups: <strong>{absenceFollowUps.length}</strong>
          </p>
        </div>
      </div>

      {expectedAbsentToday.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-3 space-y-2">
          <p className="text-xs font-semibold text-amber-950">
            Expected today ({weekday}) — not yet signed in
          </p>
          <div className="space-y-1.5">
            {expectedAbsentToday.map((c) => {
              const loggedToday = (absenceFollowUps || []).some(
                (f) => String(f.child_id) === String(c.id) && String(f.absence_date || "").slice(0, 10) === todayISO
              );
              return (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-stone-900">
                      {c.first_name} {c.last_name}
                    </span>
                    <span className="text-stone-600 ml-2">
                      Contact: {c.guardian_name || "Parent"} {c.guardian_phone ? `(${c.guardian_phone})` : ""}
                    </span>
                    {loggedToday && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                        Followed up today
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedChildId(c.id)}
                    className="min-h-[36px] px-3 rounded-lg bg-amber-800 text-white text-xs font-medium hover:bg-amber-900"
                  >
                    Log contact attempt
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <form onSubmit={handleLogFollowUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-stone-100 pt-3">
        <div>
          <label htmlFor="abs-child" className="block text-xs font-medium mb-1">Child *</label>
          <select
            id="abs-child"
            required
            value={selectedChildId}
            onChange={(e) => setSelectedChildId(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            <option value="">Select child...</option>
            {(childrenRoster || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.first_name} {c.last_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="abs-method" className="block text-xs font-medium mb-1">Contact method</label>
          <select
            id="abs-method"
            value={contactMethod}
            onChange={(e) => setContactMethod(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {CONTACT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-xs font-medium text-stone-800 min-h-[44px]">
            <input
              type="checkbox"
              checked={escalatedToDsl}
              onChange={(e) => setEscalatedToDsl(e.target.checked)}
            />
            Escalated to DSL (unexplained / no reply)
          </label>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="abs-outcome" className="block text-xs font-medium mb-1">Outcome / reason for absence *</label>
          <input
            id="abs-outcome"
            required
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
            placeholder="e.g. Spoke with Mum — child has a mild cold, expected back Thursday."
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
        {error && <p className="sm:col-span-2 lg:col-span-3 text-xs text-red-700">{error}</p>}
        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
          >
            {busy ? "Saving..." : "Save absence follow-up"}
          </button>
        </div>
      </form>

      {absenceFollowUps.length > 0 && (
        <div className="space-y-2 border-t border-stone-100 pt-3">
          <h3 className="text-xs font-semibold text-stone-700 uppercase tracking-wide">
            Recent absence follow-ups
          </h3>
          {absenceFollowUps.slice(0, 15).map((f) => (
            <div
              key={f.id}
              className={`rounded-xl border p-3 text-xs space-y-1 ${
                f.escalated_to_dsl ? "border-red-200 bg-red-50/40" : "border-stone-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-stone-900">
                  {childMap[String(f.child_id)] || "Child"} · {f.absence_date || "—"}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {f.contact_method || "Contact"}
                  </span>
                  {f.escalated_to_dsl && (
                    <span className="px-2 py-0.5 rounded-full bg-[#B42318] text-white font-semibold">
                      Escalated to DSL
                    </span>
                  )}
                </div>
              </div>
              <p className="text-stone-700">{f.outcome}</p>
              <p className="text-stone-500">
                By {f.contacted_by || "Staff"} · {formatDateTimeUK(f.contact_attempted_at || f.created_at)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
