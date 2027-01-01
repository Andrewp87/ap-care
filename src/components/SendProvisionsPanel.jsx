import React, { useMemo, useState } from "react";

// ============================================================================
// AP Care — Part 3.13: Costed SEND Provisions Panel
// Restores the Costed SEND Provisions screen backed by public.provision_records
// (recovered from Git commit ae847d3 before it was dropped in 0a14aec).
// ============================================================================

const PROVISION_TIERS = ["Universal", "Targeted", "Specialist"];
const IMPACT_STATUSES = ["Planned", "In progress", "Positive impact", "Review needed"];

function formatMoneyGBP(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "£0.00";
  return `£${n.toFixed(2)}`;
}

export default function SendProvisionsPanel({
  childrenRoster = [],
  sendAreas = [],
  provisionRecords = [],
  setProvisionRecords = null,
  profile = null,
  supabaseFetch = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const [form, setForm] = useState({
    childId: "",
    areaOfNeed: sendAreas[0] || "Communication and Interaction",
    provisionTier: "Targeted",
    supportDescription: "",
    providerName: "",
    frequency: "",
    duration: "",
    costAmount: "",
    startDate: "",
    reviewDate: "",
    intendedOutcomes: "",
    impactStatus: "In progress",
    evidenceOfImpact: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const childMap = useMemo(() => {
    const m = {};
    for (const c of childrenRoster || []) {
      m[String(c.id)] = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Child";
    }
    return m;
  }, [childrenRoster]);

  const handleSaveProvision = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.childId || !form.supportDescription.trim()) {
      setError("Please select a child and describe the SEND provision.");
      return;
    }
    if (typeof supabaseFetch !== "function" || !profile?.setting_id) return;
    setBusy(true);
    try {
      const costNum = form.costAmount === "" ? null : Number(form.costAmount);
      const payload = {
        setting_id: profile.setting_id,
        child_id: form.childId,
        area_of_need: form.areaOfNeed,
        provision_tier: form.provisionTier,
        support_description: form.supportDescription.trim(),
        provider_name: form.providerName.trim() || null,
        frequency: form.frequency.trim() || null,
        duration: form.duration.trim() || null,
        cost_amount: Number.isFinite(costNum) ? costNum : null,
        start_date: form.startDate || null,
        review_date: form.reviewDate || null,
        intended_outcomes: form.intendedOutcomes.trim() || null,
        impact_status: form.impactStatus,
        evidence_of_impact: form.evidenceOfImpact.trim() || null,
      };
      const created = await supabaseFetch("/rest/v1/provision_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      const row = Array.isArray(created) && created[0] ? created[0] : null;
      if (row && typeof setProvisionRecords === "function") {
        setProvisionRecords((prev) => [row, ...prev]);
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "SEND Provisions",
          `Added ${form.provisionTier} SEND provision for ${childMap[form.childId] || "Child"}`
        );
      }
      setForm({
        ...form,
        supportDescription: "",
        providerName: "",
        frequency: "",
        duration: "",
        costAmount: "",
        intendedOutcomes: "",
        evidenceOfImpact: "",
      });
      if (typeof showToast === "function") showToast("success", "Costed SEND provision saved.");
    } catch (err) {
      console.error("Save provision failed:", err);
      setError(typeof formatError === "function" ? formatError(err) : "Could not save SEND provision.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-stone-900">
          Costed SEND Provisions ({provisionRecords.length})
        </h2>
        <p className="text-xs text-stone-500">
          Record targeted and specialist support, funding cost, frequency, and evidence of impact (SEND Code of Practice).
        </p>
      </div>

      <form onSubmit={handleSaveProvision} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label htmlFor="prov-child" className="block text-xs font-medium mb-1">Child *</label>
          <select
            id="prov-child"
            required
            value={form.childId}
            onChange={(e) => setForm({ ...form, childId: e.target.value })}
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
          <label htmlFor="prov-area" className="block text-xs font-medium mb-1">Area of need</label>
          <select
            id="prov-area"
            value={form.areaOfNeed}
            onChange={(e) => setForm({ ...form, areaOfNeed: e.target.value })}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {(sendAreas.length ? sendAreas : ["Communication and Interaction"]).map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prov-tier" className="block text-xs font-medium mb-1">Tier</label>
          <select
            id="prov-tier"
            value={form.provisionTier}
            onChange={(e) => setForm({ ...form, provisionTier: e.target.value })}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {PROVISION_TIERS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="prov-desc" className="block text-xs font-medium mb-1">Support / intervention description *</label>
          <input
            id="prov-desc"
            required
            value={form.supportDescription}
            onChange={(e) => setForm({ ...form, supportDescription: e.target.value })}
            placeholder="e.g. Small-group speech and language bucket time (EYPP funded)"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prov-cost" className="block text-xs font-medium mb-1">Cost (£)</label>
          <input
            id="prov-cost"
            type="number"
            step="0.01"
            min="0"
            value={form.costAmount}
            onChange={(e) => setForm({ ...form, costAmount: e.target.value })}
            placeholder="e.g. 45.00"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prov-freq" className="block text-xs font-medium mb-1">Frequency</label>
          <input
            id="prov-freq"
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            placeholder="e.g. 3x weekly"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prov-provider" className="block text-xs font-medium mb-1">Provider / staff lead</label>
          <input
            id="prov-provider"
            value={form.providerName}
            onChange={(e) => setForm({ ...form, providerName: e.target.value })}
            placeholder="e.g. Setting SENCO / SaLT"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prov-impact" className="block text-xs font-medium mb-1">Impact status</label>
          <select
            id="prov-impact"
            value={form.impactStatus}
            onChange={(e) => setForm({ ...form, impactStatus: e.target.value })}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {IMPACT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="prov-outcomes" className="block text-xs font-medium mb-1">Intended outcomes / evidence of impact</label>
          <input
            id="prov-outcomes"
            value={form.intendedOutcomes}
            onChange={(e) => setForm({ ...form, intendedOutcomes: e.target.value })}
            placeholder="e.g. Child joins attention group for 5 minutes and uses two-word phrases"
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
            {busy ? "Saving..." : "Save SEND provision"}
          </button>
        </div>
      </form>

      {provisionRecords.length === 0 ? (
        <p className="text-sm text-stone-500">No costed SEND provisions recorded yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-stone-100">
          {provisionRecords.map((pr) => (
            <div key={pr.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-stone-900">
                  {childMap[String(pr.child_id)] || "Child"} · {pr.provision_tier || "Targeted"}
                </p>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-medium">
                  {pr.impact_status || "In progress"}
                </span>
              </div>
              <p className="text-stone-800 font-medium">{pr.support_description}</p>
              <p className="text-stone-600">
                {pr.area_of_need ? `${pr.area_of_need} · ` : ""}
                {pr.frequency ? `${pr.frequency} · ` : ""}
                {pr.provider_name ? `${pr.provider_name} · ` : ""}
                {pr.cost_amount != null ? `Cost: ${formatMoneyGBP(pr.cost_amount)}` : "No cost recorded"}
              </p>
              {pr.intended_outcomes && (
                <p className="text-stone-600">
                  <strong>Outcomes:</strong> {pr.intended_outcomes}
                </p>
              )}
              {pr.evidence_of_impact && (
                <p className="text-stone-600">
                  <strong>Impact evidence:</strong> {pr.evidence_of_impact}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
