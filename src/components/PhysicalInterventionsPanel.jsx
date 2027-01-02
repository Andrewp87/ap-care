import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Roadmap 1.3: Physical Intervention Record (EYFS 2026 para 3.76)
// - Records any occasion where physical intervention is used to avert immediate
//   danger of personal injury or manage serious safety risk
// - Tracks same-day parent notification (EYFS 3.76) and Manager/DSL review sign-off
// ============================================================================

const REASON_CATEGORIES = [
  "Prevent immediate injury to child",
  "Prevent immediate injury to others",
  "Manage serious risk to safety",
  "Other statutory safeguarding reason",
];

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

function ukNowTimeHHMM() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "12:00";
  }
}

function formatUkDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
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

export default function PhysicalInterventionsPanel({
  profile = null,
  childrenRoster = [],
  isManagerOrDsl = false,
  supabaseFetch = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionBusyId, setActionBusyId] = useState("");
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [form, setForm] = useState({
    childId: "",
    incidentDate: ukTodayISO(),
    incidentTime: ukNowTimeHHMM(),
    location: "",
    reasonCategory: REASON_CATEGORIES[0],
    antecedentAndDeescalation: "",
    interventionDescription: "",
    durationNote: "",
    staffInvolved: profile?.full_name || "",
    witnesses: "",
    childInjuryOrDistress: "",
    parentInformedNow: false,
  });

  useEffect(() => {
    if (!supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const rows = await supabaseFetch(
          `/rest/v1/physical_interventions?setting_id=eq.${profile.setting_id}&order=incident_date.desc,created_at.desc&limit=50`
        );
        if (!cancelled) setRecords(Array.isArray(rows) ? rows : []);
      } catch (err) {
        console.error("Failed to load physical interventions:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.setting_id]);

  const activeChildren = (childrenRoster || []).filter((c) => !c.archived);
  const pendingParentSameDay = records.filter((r) => !r.parent_informed_at);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (
      !form.childId ||
      !form.location.trim() ||
      !form.antecedentAndDeescalation.trim() ||
      !form.interventionDescription.trim() ||
      !form.staffInvolved.trim()
    ) {
      showToast?.("error", "Please complete all required physical intervention fields.");
      return;
    }
    const ch = activeChildren.find((c) => c.id === form.childId);
    const childLabel = ch ? `${ch.first_name} ${ch.last_name}`.trim() : "Child";
    setBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/physical_interventions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: form.childId,
          child_label: childLabel,
          incident_date: form.incidentDate || ukTodayISO(),
          incident_time: form.incidentTime || ukNowTimeHHMM(),
          location: form.location.trim(),
          reason_category: form.reasonCategory,
          antecedent_and_deescalation: form.antecedentAndDeescalation.trim(),
          intervention_description: form.interventionDescription.trim(),
          duration_note: form.durationNote.trim() || null,
          staff_involved: form.staffInvolved.trim(),
          witnesses: form.witnesses.trim() || null,
          child_injury_or_distress: form.childInjuryOrDistress.trim() || null,
          parent_informed_at: form.parentInformedNow ? new Date().toISOString() : null,
          parent_informed_by: form.parentInformedNow ? profile?.full_name || "Staff" : null,
        }),
      });
      const rec = Array.isArray(created) ? created[0] : created;
      if (rec && rec.id) setRecords((prev) => [rec, ...prev]);
      await appendAudit?.(
        "Physical Intervention",
        `Recorded physical intervention for ${childLabel} (${form.reasonCategory})`
      );
      setForm({
        childId: "",
        incidentDate: ukTodayISO(),
        incidentTime: ukNowTimeHHMM(),
        location: "",
        reasonCategory: REASON_CATEGORIES[0],
        antecedentAndDeescalation: "",
        interventionDescription: "",
        durationNote: "",
        staffInvolved: profile?.full_name || "",
        witnesses: "",
        childInjuryOrDistress: "",
        parentInformedNow: false,
      });
      showToast?.("success", "Physical intervention recorded.");
    } catch (err) {
      console.error("Save physical intervention failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not save physical intervention.");
    } finally {
      setBusy(false);
    }
  };

  const handleMarkParentInformed = async (rec) => {
    setActionBusyId(rec.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_physical_intervention_parent_informed", {
        method: "POST",
        body: JSON.stringify({ p_record_id: rec.id }),
      });
      setRecords((prev) =>
        prev.map((r) =>
          r.id === rec.id
            ? { ...r, ...(updated || {}), parent_informed_at: updated?.parent_informed_at || new Date().toISOString() }
            : r
        )
      );
      showToast?.("success", `Parent marked informed for ${rec.child_label}.`);
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not update parent notification.");
    } finally {
      setActionBusyId("");
    }
  };

  const handleManagerReview = async (rec) => {
    const note = (reviewDrafts[rec.id] || "").trim();
    if (note.length < 3) {
      showToast?.("error", "Enter a brief review note before signing off.");
      return;
    }
    setActionBusyId(rec.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/review_physical_intervention", {
        method: "POST",
        body: JSON.stringify({ p_record_id: rec.id, p_review_note: note }),
      });
      setRecords((prev) =>
        prev.map((r) =>
          r.id === rec.id
            ? {
                ...r,
                ...(updated || {}),
                dsl_reviewed_at: updated?.dsl_reviewed_at || new Date().toISOString(),
                dsl_reviewed_by: updated?.dsl_reviewed_by || profile?.full_name || "Manager",
                dsl_review_note: note,
              }
            : r
        )
      );
      setReviewDrafts((prev) => ({ ...prev, [rec.id]: "" }));
      showToast?.("success", "Manager/DSL review signed off.");
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not save review.");
    } finally {
      setActionBusyId("");
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-stone-900">
          Physical Interventions ({records.length}) — EYFS 2026 para 3.76
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Statutory record of any occasion where physical intervention is used to avert immediate danger of personal injury or manage serious safety risk. Parents and/or carers must be informed on the same day, or as soon as reasonably practicable.
        </p>
      </div>

      {pendingParentSameDay.length > 0 && (
        <div className="rounded-xl border border-amber-400 bg-amber-50 p-3 text-xs text-amber-950 font-medium">
          Same-day parent notification pending for {pendingParentSameDay.length} physical{" "}
          {pendingParentSameDay.length === 1 ? "intervention" : "interventions"} (EYFS 2026 para 3.76).
        </div>
      )}

      <form onSubmit={handleCreate} className="space-y-3 border-b border-stone-200 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="pi-child" className="block text-xs font-medium mb-1">
              Child *
            </label>
            <select
              id="pi-child"
              required
              value={form.childId}
              onChange={(e) => setForm({ ...form, childId: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              <option value="">Select child...</option>
              {activeChildren.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.first_name} {c.last_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pi-date" className="block text-xs font-medium mb-1">
              Date *
            </label>
            <input
              id="pi-date"
              type="date"
              required
              value={form.incidentDate}
              onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pi-time" className="block text-xs font-medium mb-1">
              Time *
            </label>
            <input
              id="pi-time"
              type="time"
              required
              value={form.incidentTime}
              onChange={(e) => setForm({ ...form, incidentTime: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pi-location" className="block text-xs font-medium mb-1">
              Location *
            </label>
            <input
              id="pi-location"
              required
              placeholder="e.g. Garden gate"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="pi-reason" className="block text-xs font-medium mb-1">
              Reason category *
            </label>
            <select
              id="pi-reason"
              value={form.reasonCategory}
              onChange={(e) => setForm({ ...form, reasonCategory: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              {REASON_CATEGORIES.map((rc) => (
                <option key={rc} value={rc}>
                  {rc}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pi-staff" className="block text-xs font-medium mb-1">
              Staff involved *
            </label>
            <input
              id="pi-staff"
              required
              placeholder="Staff name(s)"
              value={form.staffInvolved}
              onChange={(e) => setForm({ ...form, staffInvolved: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pi-duration" className="block text-xs font-medium mb-1">
              Approximate duration &amp; witnesses
            </label>
            <input
              id="pi-duration"
              placeholder="e.g. 10 seconds · Witness: Dana Lead"
              value={form.durationNote}
              onChange={(e) => setForm({ ...form, durationNote: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="pi-antecedent" className="block text-xs font-medium mb-1">
              What happened beforehand &amp; de-escalation tried *
            </label>
            <textarea
              id="pi-antecedent"
              rows={2}
              required
              placeholder="e.g. Child ran towards open delivery gate after verbal prompt to stop"
              value={form.antecedentAndDeescalation}
              onChange={(e) => setForm({ ...form, antecedentAndDeescalation: e.target.value })}
              className="w-full rounded-lg border border-stone-300 p-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pi-description" className="block text-xs font-medium mb-1">
              Exact physical intervention used *
            </label>
            <textarea
              id="pi-description"
              rows={2}
              required
              placeholder="e.g. Gently guided child back inside play area by upper arms"
              value={form.interventionDescription}
              onChange={(e) => setForm({ ...form, interventionDescription: e.target.value })}
              className="w-full rounded-lg border border-stone-300 p-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div>
            <label htmlFor="pi-distress" className="block text-xs font-medium mb-1">
              Child wellbeing / any marks or distress check
            </label>
            <input
              id="pi-distress"
              placeholder="e.g. No marks or injury; child settled with key person"
              value={form.childInjuryOrDistress}
              onChange={(e) => setForm({ ...form, childInjuryOrDistress: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium pt-4">
            <input
              id="pi-parent-informed"
              type="checkbox"
              checked={form.parentInformedNow}
              onChange={(e) => setForm({ ...form, parentInformedNow: e.target.checked })}
            />
            Parent / carer already informed today
          </label>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
        >
          {busy ? "Saving..." : "Record physical intervention"}
        </button>
      </form>

      {loading ? (
        <p className="text-xs text-stone-500">Loading physical intervention records...</p>
      ) : records.length === 0 ? (
        <p className="text-sm text-stone-500">No physical interventions recorded.</p>
      ) : (
        <div className="space-y-2.5">
          {records.map((r) => (
            <div key={r.id} className="rounded-xl border border-stone-200 p-3.5 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  {r.child_label} · {r.reason_category}
                </p>
                <span className="text-stone-500">
                  {r.incident_date} at {r.incident_time} · {r.location}
                </span>
              </div>
              <p className="text-stone-700">
                <strong>Context &amp; de-escalation:</strong> {r.antecedent_and_deescalation}
              </p>
              <p className="text-stone-700">
                <strong>Intervention:</strong> {r.intervention_description}
                {r.duration_note ? ` (${r.duration_note})` : ""} · Staff: {r.staff_involved}
              </p>
              {r.child_injury_or_distress && (
                <p className="text-stone-600">
                  <strong>Wellbeing check:</strong> {r.child_injury_or_distress}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {r.parent_informed_at ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 font-medium">
                    Parent informed {formatUkDateTime(r.parent_informed_at)}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={actionBusyId === r.id}
                    onClick={() => handleMarkParentInformed(r)}
                    className="min-h-[34px] px-2.5 rounded-lg border border-amber-400 bg-amber-50 text-amber-950 font-medium hover:bg-amber-100"
                  >
                    Mark parent informed
                  </button>
                )}

                {r.dsl_reviewed_at ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950 font-medium">
                    Reviewed by {r.dsl_reviewed_by} ({formatUkDateTime(r.dsl_reviewed_at)}): {r.dsl_review_note}
                  </span>
                ) : isManagerOrDsl ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      aria-label={`Manager review note for ${r.child_label}`}
                      placeholder="Manager/DSL review note..."
                      value={reviewDrafts[r.id] || ""}
                      onChange={(e) =>
                        setReviewDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="min-h-[34px] rounded-lg border border-stone-300 px-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={actionBusyId === r.id}
                      onClick={() => handleManagerReview(r)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36]"
                    >
                      Sign off review
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
