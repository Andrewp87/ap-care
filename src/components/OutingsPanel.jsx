import React, { useMemo, useState } from "react";
import PagedHistoryPanel from "./PagedHistoryPanel";

// ============================================================================
// Sapling (AP Care) — Part 5.5: Outings & Risk Assessments (EYFS para 3.74-3.75)
// - Records destination, headcount out/return, PFA holder, risk assessment,
//   emergency kit & parent consent checks, and 1-tap safe return sign-off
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

function ukTimeNow() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(11, 16);
  }
}

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    const datePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
    const timePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return `${datePart}, ${timePart}`;
  } catch {
    return d.toISOString();
  }
}

export default function OutingsPanel({
  childrenRoster = [],
  floorPfaList = [],
  profile = null,
  supabaseFetch = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  fetchImpl = fetch,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const [destination, setDestination] = useState("");
  const [outingDate, setOutingDate] = useState(() => ukTodayISO());
  const [departureTime, setDepartureTime] = useState(() => ukTimeNow());
  const [expectedReturnTime, setExpectedReturnTime] = useState("");
  const [leadStaffName, setLeadStaffName] = useState(() => profile?.full_name || "");
  const [pfaHolderName, setPfaHolderName] = useState("");
  const [extraStaffText, setExtraStaffText] = useState("");
  const [selectedChildIds, setSelectedChildIds] = useState([]);
  const [riskAssessmentCompleted, setRiskAssessmentCompleted] = useState(false);
  const [emergencyKitChecked, setEmergencyKitChecked] = useState(false);
  const [parentConsentChecked, setParentConsentChecked] = useState(false);
  const [hazardsAndControls, setHazardsAndControls] = useState("");
  const [busy, setBusy] = useState(false);
  const [returnBusyId, setReturnBusyId] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const validPfaStaff = useMemo(
    () => (floorPfaList || []).filter((s) => s.pfa_status === "valid" || s.pfa_status === "expiring"),
    [floorPfaList]
  );

  const toggleChild = (id) => {
    setSelectedChildIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveOuting = async (e) => {
    e.preventDefault();
    if (!supabaseFetch || !profile?.setting_id) return;
    if (!destination.trim() || !leadStaffName.trim() || !pfaHolderName.trim() || !hazardsAndControls.trim()) {
      showToast?.("error", "Please complete destination, lead staff, PFA holder, and risk assessment controls.");
      return;
    }
    if (!riskAssessmentCompleted) {
      showToast?.("error", "Please confirm the risk assessment has been completed before departing.");
      return;
    }

    const childLabels = selectedChildIds.map((id) => {
      const c = (childrenRoster || []).find((x) => x.id === id);
      return c ? `${c.first_name} ${c.last_name}`.trim() : "Child";
    });
    const extraStaff = extraStaffText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      await supabaseFetch("/rest/v1/outing_records", {
        method: "POST",
        body: JSON.stringify({
          setting_id: profile.setting_id,
          destination: destination.trim(),
          outing_date: outingDate,
          departure_time: departureTime || null,
          expected_return_time: expectedReturnTime || null,
          lead_staff_name: leadStaffName.trim(),
          staff_names: extraStaff,
          child_ids: selectedChildIds,
          child_labels: childLabels,
          pfa_holder_name: pfaHolderName.trim(),
          risk_assessment_completed: true,
          hazards_and_controls: hazardsAndControls.trim(),
          emergency_kit_checked: Boolean(emergencyKitChecked),
          parent_consent_checked: Boolean(parentConsentChecked),
          headcount_out: selectedChildIds.length,
          status: "Out",
          created_by_user_id: profile.id || null,
        }),
      });
      await appendAudit?.(
        "Outings",
        `Logged outing to ${destination.trim()} (${selectedChildIds.length} children, PFA: ${pfaHolderName.trim()})`
      );
      showToast?.("success", `Outing to ${destination.trim()} recorded.`);
      setDestination("");
      setExpectedReturnTime("");
      setExtraStaffText("");
      setSelectedChildIds([]);
      setRiskAssessmentCompleted(false);
      setEmergencyKitChecked(false);
      setParentConsentChecked(false);
      setHazardsAndControls("");
      setRefreshTick((n) => n + 1);
    } catch (err) {
      console.error("Save outing failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not save outing.");
    } finally {
      setBusy(false);
    }
  };

  const handleMarkReturned = async (outing) => {
    if (!supabaseFetch || !outing?.id) return;
    setReturnBusyId(outing.id);
    try {
      const nowIso = new Date().toISOString();
      await supabaseFetch(`/rest/v1/outing_records?id=eq.${outing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Returned",
          returned_at: nowIso,
          headcount_return: outing.headcount_out,
          updated_at: nowIso,
        }),
      });
      await appendAudit?.(
        "Outings",
        `Marked outing from ${outing.destination} safely returned (${outing.headcount_out} of ${outing.headcount_out} children)`
      );
      showToast?.("success", `Outing from ${outing.destination} marked returned.`);
      setRefreshTick((n) => n + 1);
    } catch (err) {
      console.error("Mark outing returned failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not mark outing returned.");
    } finally {
      setReturnBusyId("");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Log Outing &amp; Risk Assessment (EYFS 2026 para 3.74–3.75)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Record hazards, control measures, Paediatric First Aider, parent consent, and headcount before leaving site.
          </p>
        </div>

        <form onSubmit={handleSaveOuting} className="space-y-3">
          <div>
            <label htmlFor="out-dest" className="block text-xs font-medium mb-1">
              Destination *
            </label>
            <input
              id="out-dest"
              required
              placeholder="e.g. Local park / library walk"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="out-date" className="block text-xs font-medium mb-1">
                Date *
              </label>
              <input
                id="out-date"
                type="date"
                required
                value={outingDate}
                onChange={(e) => setOutingDate(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="out-dep" className="block text-xs font-medium mb-1">
                Departure time
              </label>
              <input
                id="out-dep"
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="out-ret" className="block text-xs font-medium mb-1">
                Expected return
              </label>
              <input
                id="out-ret"
                type="time"
                value={expectedReturnTime}
                onChange={(e) => setExpectedReturnTime(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="out-lead" className="block text-xs font-medium mb-1">
                Lead staff member *
              </label>
              <input
                id="out-lead"
                required
                value={leadStaffName}
                onChange={(e) => setLeadStaffName(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="out-pfa" className="block text-xs font-medium mb-1">
                Paediatric First Aider on outing *
              </label>
              {validPfaStaff.length > 0 ? (
                <select
                  id="out-pfa"
                  required
                  value={pfaHolderName}
                  onChange={(e) => setPfaHolderName(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                >
                  <option value="">Select PFA holder...</option>
                  {validPfaStaff.map((st) => (
                    <option key={st.id} value={st.staff_name}>
                      {st.staff_name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="out-pfa"
                  required
                  placeholder="Named PFA holder"
                  value={pfaHolderName}
                  onChange={(e) => setPfaHolderName(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                />
              )}
            </div>
          </div>

          <div>
            <label htmlFor="out-staff" className="block text-xs font-medium mb-1">
              Additional staff attending (comma separated)
            </label>
            <input
              id="out-staff"
              placeholder="e.g. Sue Sample, Alex Jones"
              value={extraStaffText}
              onChange={(e) => setExtraStaffText(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>

          <div className="rounded-xl border border-stone-200 p-3 space-y-2">
            <p className="text-xs font-semibold text-stone-800">
              Children attending ({selectedChildIds.length} selected)
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {(childrenRoster || []).map((c) => {
                const checked = selectedChildIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleChild(c.id)}
                    className={
                      "min-h-[36px] px-2.5 rounded-lg border text-xs font-medium transition-colors " +
                      (checked
                        ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                        : "bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100")
                    }
                  >
                    {c.first_name} {c.last_name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="out-hazards" className="block text-xs font-medium mb-1">
              Identified hazards &amp; control measures *
            </label>
            <textarea
              id="out-hazards"
              rows={3}
              required
              placeholder="e.g. Road crossings (walking rope & hi-vis vests), water/dogs, allergy emergency kit carried..."
              value={hazardsAndControls}
              onChange={(e) => setHazardsAndControls(e.target.value)}
              className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
            />
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-2 text-xs">
            <label className="flex items-center gap-2 font-medium text-stone-900">
              <input
                id="out-ra-done"
                type="checkbox"
                checked={riskAssessmentCompleted}
                onChange={(e) => setRiskAssessmentCompleted(e.target.checked)}
              />
              Risk assessment completed &amp; briefed to all staff *
            </label>
            <label className="flex items-center gap-2 text-stone-800">
              <input
                type="checkbox"
                checked={emergencyKitChecked}
                onChange={(e) => setEmergencyKitChecked(e.target.checked)}
              />
              First aid kit, emergency contacts &amp; individual child medicines packed
            </label>
            <label className="flex items-center gap-2 text-stone-800">
              <input
                type="checkbox"
                checked={parentConsentChecked}
                onChange={(e) => setParentConsentChecked(e.target.checked)}
              />
              Parent / carer outing consent verified
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {busy ? "Saving..." : "Start outing & save risk assessment"}
          </button>
        </form>
      </section>

      <PagedHistoryPanel
        title="Outings & Risk Assessment Log"
        table="outing_records"
        settingId={profile?.setting_id}
        orderColumn="created_at"
        dateColumn="created_at"
        pageSize={15}
        refreshKey={refreshTick}
        supabaseUrl={supabaseUrl}
        supabaseAnonKey={supabaseAnonKey}
        accessToken={accessToken}
        fetchImpl={fetchImpl}
        emptyMessage="No outings recorded yet."
        renderContent={(pageRows) => (
          <div className="space-y-3">
            {pageRows.map((o) => {
              const isOut = o.status === "Out" && !o.returned_at;
              return (
                <div
                  key={o.id}
                  className={
                    "rounded-xl border p-3.5 text-xs space-y-1.5 " +
                    (isOut ? "border-amber-300 bg-amber-50/50" : "border-stone-200 bg-white")
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{o.destination}</p>
                      <p className="text-stone-500">
                        {o.outing_date}
                        {o.departure_time ? ` · Out ${o.departure_time}` : ""}
                        {o.expected_return_time ? ` · Due back ${o.expected_return_time}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          "px-2 py-0.5 rounded-full font-semibold " +
                          (isOut
                            ? "bg-amber-200 text-amber-950"
                            : "bg-emerald-100 text-emerald-900")
                        }
                      >
                        {isOut ? "Out now" : "Returned"}
                      </span>
                      {isOut && (
                        <button
                          type="button"
                          disabled={returnBusyId === o.id}
                          onClick={() => handleMarkReturned(o)}
                          className="min-h-[36px] px-3 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36] disabled:opacity-50"
                        >
                          {returnBusyId === o.id ? "Saving..." : "Mark returned"}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-stone-700">
                    <strong>Lead:</strong> {o.lead_staff_name} · <strong>PFA holder:</strong> {o.pfa_holder_name}
                    {Array.isArray(o.staff_names) && o.staff_names.length > 0
                      ? ` · Staff: ${o.staff_names.join(", ")}`
                      : ""}
                  </p>
                  <p className="text-stone-700">
                    <strong>Headcount:</strong> {o.headcount_out} out
                    {o.returned_at
                      ? ` · ${o.headcount_return ?? o.headcount_out} returned (${formatDateTimeUK(o.returned_at)})`
                      : ""}
                    {Array.isArray(o.child_labels) && o.child_labels.length > 0
                      ? ` (${o.child_labels.join(", ")})`
                      : ""}
                  </p>
                  <p className="text-stone-700">
                    <strong>Controls:</strong> {o.hazards_and_controls}
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-stone-600">
                    {o.risk_assessment_completed && <span className="px-2 py-0.5 rounded bg-stone-100">Risk assessment ✓</span>}
                    {o.emergency_kit_checked && <span className="px-2 py-0.5 rounded bg-stone-100">Emergency kit ✓</span>}
                    {o.parent_consent_checked && <span className="px-2 py-0.5 rounded bg-stone-100">Parent consent ✓</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      />
    </div>
  );
}
