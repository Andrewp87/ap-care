import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Roadmap 1.2: Choking Incident Record (EYFS 2026 para 3.71)
// - Dedicated statutory log for choking incidents (food or object)
// - Captures food preparation notes, first aider, ambulance/hospital, and
//   preventive changes; auto-prompts Ofsted notification (EYFS para 3.79)
// - Supports "Not yet informed" with 1-tap Mark parent informed & Ofsted sign-off
// ============================================================================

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

export default function ChokingIncidentsPanel({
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
  const [ofstedRefById, setOfstedRefById] = useState({});
  const [form, setForm] = useState({
    childId: "",
    incidentDate: ukTodayISO(),
    incidentTime: ukNowTimeHHMM(),
    location: "",
    foodOrObject: "",
    foodPreparationNote: "",
    actionTaken: "",
    firstAiderName: profile?.full_name || "",
    ambulanceCalled: false,
    hospitalAttended: false,
    ofstedNotifiable: false,
    parentInformedNow: false,
    reviewPreventiveAction: "",
  });

  useEffect(() => {
    if (!supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const rows = await supabaseFetch(
          `/rest/v1/choking_incidents?setting_id=eq.${profile.setting_id}&order=incident_date.desc,created_at.desc&limit=50`
        );
        if (!cancelled) setRecords(Array.isArray(rows) ? rows : []);
      } catch (err) {
        console.error("Failed to load choking incidents:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.setting_id]);

  const activeChildren = (childrenRoster || []).filter((c) => !c.archived);
  const pendingOfsted = records.filter((r) => r.ofsted_notifiable && !r.ofsted_notified_at);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.childId || !form.location.trim() || !form.foodOrObject.trim() || !form.actionTaken.trim() || !form.firstAiderName.trim()) {
      showToast?.("error", "Please complete all required choking incident fields.");
      return;
    }
    const ch = activeChildren.find((c) => c.id === form.childId);
    const childLabel = ch ? `${ch.first_name} ${ch.last_name}`.trim() : "Child";
    setBusy(true);
    try {
      const autoOfsted = Boolean(form.ofstedNotifiable || form.ambulanceCalled || form.hospitalAttended);
      const created = await supabaseFetch("/rest/v1/choking_incidents", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: form.childId,
          child_label: childLabel,
          incident_date: form.incidentDate || ukTodayISO(),
          incident_time: form.incidentTime || ukNowTimeHHMM(),
          location: form.location.trim(),
          food_or_object: form.foodOrObject.trim(),
          food_preparation_note: form.foodPreparationNote.trim() || null,
          action_taken: form.actionTaken.trim(),
          first_aider_name: form.firstAiderName.trim(),
          ambulance_called: Boolean(form.ambulanceCalled),
          hospital_attended: Boolean(form.hospitalAttended),
          ofsted_notifiable: autoOfsted,
          parent_informed_at: form.parentInformedNow ? new Date().toISOString() : null,
          parent_informed_by: form.parentInformedNow ? profile?.full_name || "Staff" : null,
          review_preventive_action: form.reviewPreventiveAction.trim() || null,
        }),
      });
      const rec = Array.isArray(created) ? created[0] : created;
      if (rec && rec.id) setRecords((prev) => [rec, ...prev]);
      await appendAudit?.(
        "Choking Incident",
        `Logged choking incident for ${childLabel} (${form.foodOrObject.trim()})`
      );
      setForm({
        childId: "",
        incidentDate: ukTodayISO(),
        incidentTime: ukNowTimeHHMM(),
        location: "",
        foodOrObject: "",
        foodPreparationNote: "",
        actionTaken: "",
        firstAiderName: profile?.full_name || "",
        ambulanceCalled: false,
        hospitalAttended: false,
        ofstedNotifiable: false,
        parentInformedNow: false,
        reviewPreventiveAction: "",
      });
      showToast?.("success", "Choking incident recorded.");
    } catch (err) {
      console.error("Save choking incident failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not record choking incident.");
    } finally {
      setBusy(false);
    }
  };

  const handleMarkParentInformed = async (rec) => {
    setActionBusyId(rec.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_choking_parent_informed", {
        method: "POST",
        body: JSON.stringify({ p_incident_id: rec.id }),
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

  const handleMarkOfstedNotified = async (rec) => {
    setActionBusyId(rec.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_choking_ofsted_notified", {
        method: "POST",
        body: JSON.stringify({
          p_incident_id: rec.id,
          p_reference: (ofstedRefById[rec.id] || "").trim() || null,
        }),
      });
      setRecords((prev) =>
        prev.map((r) =>
          r.id === rec.id
            ? { ...r, ...(updated || {}), ofsted_notified_at: updated?.ofsted_notified_at || new Date().toISOString() }
            : r
        )
      );
      showToast?.("success", "Ofsted notification recorded.");
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not record Ofsted notification.");
    } finally {
      setActionBusyId("");
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-stone-900">
          Choking Incidents ({records.length}) — EYFS 2026 para 3.71
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Record every choking incident (food or object), food preparation details, first aid given, and preventive review actions. Serious incidents requiring ambulance or hospital care are automatically flagged for Ofsted notification (EYFS 2026 para 3.79).
        </p>
      </div>

      {pendingOfsted.length > 0 && (
        <div className="rounded-xl border-2 border-[#B42318] bg-red-50 p-3 text-xs text-red-950 font-medium">
          Ofsted notification required for {pendingOfsted.length} choking{" "}
          {pendingOfsted.length === 1 ? "incident" : "incidents"} (within 14 days — EYFS 2026 para 3.79).
        </div>
      )}

      <form onSubmit={handleCreate} className="space-y-3 border-b border-stone-200 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="choke-child" className="block text-xs font-medium mb-1">
              Child *
            </label>
            <select
              id="choke-child"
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
            <label htmlFor="choke-date" className="block text-xs font-medium mb-1">
              Date *
            </label>
            <input
              id="choke-date"
              type="date"
              required
              value={form.incidentDate}
              onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="choke-time" className="block text-xs font-medium mb-1">
              Time *
            </label>
            <input
              id="choke-time"
              type="time"
              required
              value={form.incidentTime}
              onChange={(e) => setForm({ ...form, incidentTime: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="choke-location" className="block text-xs font-medium mb-1">
              Location *
            </label>
            <input
              id="choke-location"
              required
              placeholder="e.g. Dining table"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="choke-item" className="block text-xs font-medium mb-1">
              Food or object involved *
            </label>
            <input
              id="choke-item"
              required
              placeholder="e.g. Piece of apple"
              value={form.foodOrObject}
              onChange={(e) => setForm({ ...form, foodOrObject: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="choke-prep" className="block text-xs font-medium mb-1">
              How food was prepared / served
            </label>
            <input
              id="choke-prep"
              placeholder="e.g. Quartered / grated"
              value={form.foodPreparationNote}
              onChange={(e) => setForm({ ...form, foodPreparationNote: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="choke-first-aider" className="block text-xs font-medium mb-1">
              First aider who responded *
            </label>
            <input
              id="choke-first-aider"
              required
              placeholder="Name of PFA holder"
              value={form.firstAiderName}
              onChange={(e) => setForm({ ...form, firstAiderName: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="choke-action" className="block text-xs font-medium mb-1">
              First aid &amp; emergency action taken *
            </label>
            <textarea
              id="choke-action"
              rows={2}
              required
              placeholder="e.g. 3 back blows delivered, obstruction cleared, child checked and calmed"
              value={form.actionTaken}
              onChange={(e) => setForm({ ...form, actionTaken: e.target.value })}
              className="w-full rounded-lg border border-stone-300 p-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="choke-preventive" className="block text-xs font-medium mb-1">
              Preventive review action (menu / food prep / supervision)
            </label>
            <textarea
              id="choke-preventive"
              rows={2}
              placeholder="e.g. Updated kitchen prep chart and eating-stage review"
              value={form.reviewPreventiveAction}
              onChange={(e) => setForm({ ...form, reviewPreventiveAction: e.target.value })}
              className="w-full rounded-lg border border-stone-300 p-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5 font-medium">
            <input
              id="choke-ambulance"
              type="checkbox"
              checked={form.ambulanceCalled}
              onChange={(e) =>
                setForm({
                  ...form,
                  ambulanceCalled: e.target.checked,
                  ofstedNotifiable: e.target.checked ? true : form.ofstedNotifiable,
                })
              }
            />
            999 / ambulance called
          </label>
          <label className="inline-flex items-center gap-1.5 font-medium">
            <input
              id="choke-hospital"
              type="checkbox"
              checked={form.hospitalAttended}
              onChange={(e) =>
                setForm({
                  ...form,
                  hospitalAttended: e.target.checked,
                  ofstedNotifiable: e.target.checked ? true : form.ofstedNotifiable,
                })
              }
            />
            Hospital / A&amp;E attended
          </label>
          <label className="inline-flex items-center gap-1.5 font-medium">
            <input
              id="choke-ofsted"
              type="checkbox"
              checked={form.ofstedNotifiable || form.ambulanceCalled || form.hospitalAttended}
              onChange={(e) => setForm({ ...form, ofstedNotifiable: e.target.checked })}
            />
            Flag for Ofsted notification (EYFS 2026 para 3.79)
          </label>
          <label className="inline-flex items-center gap-1.5 font-medium">
            <input
              id="choke-parent-informed"
              type="checkbox"
              checked={form.parentInformedNow}
              onChange={(e) => setForm({ ...form, parentInformedNow: e.target.checked })}
            />
            Parent already informed
          </label>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
        >
          {busy ? "Saving..." : "Record choking incident"}
        </button>
      </form>

      {loading ? (
        <p className="text-xs text-stone-500">Loading choking incidents...</p>
      ) : records.length === 0 ? (
        <p className="text-sm text-stone-500">No choking incidents recorded.</p>
      ) : (
        <div className="space-y-2.5">
          {records.map((r) => (
            <div key={r.id} className="rounded-xl border border-stone-200 p-3.5 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  {r.child_label} · {r.food_or_object}
                </p>
                <span className="text-stone-500">
                  {r.incident_date} at {r.incident_time} · {r.location}
                </span>
              </div>
              <p className="text-stone-700">
                <strong>Action taken:</strong> {r.action_taken} (First aider: {r.first_aider_name})
              </p>
              {r.food_preparation_note && (
                <p className="text-stone-600">
                  <strong>Food prep:</strong> {r.food_preparation_note}
                </p>
              )}
              {r.review_preventive_action && (
                <p className="text-stone-600">
                  <strong>Preventive review:</strong> {r.review_preventive_action}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {r.ambulance_called && (
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-900 font-semibold">
                    999 called
                  </span>
                )}
                {r.hospital_attended && (
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-900 font-semibold">
                    Hospital attended
                  </span>
                )}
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
                {r.ofsted_notifiable && r.ofsted_notified_at && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950 font-medium">
                    Ofsted notified {formatUkDateTime(r.ofsted_notified_at)}
                    {r.ofsted_reference ? ` (Ref: ${r.ofsted_reference})` : ""}
                  </span>
                )}
                {r.ofsted_notifiable && !r.ofsted_notified_at && isManagerOrDsl && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      aria-label={`Ofsted reference for choking ${r.child_label}`}
                      placeholder="Ofsted ref (optional)"
                      value={ofstedRefById[r.id] || ""}
                      onChange={(e) =>
                        setOfstedRefById((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="min-h-[34px] rounded-lg border border-stone-300 px-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={actionBusyId === r.id}
                      onClick={() => handleMarkOfstedNotified(r)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-red-700 text-white font-medium hover:bg-red-800"
                    >
                      Mark Ofsted notified
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
