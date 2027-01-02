import React, { useMemo, useState } from "react";
import PagedHistoryPanel from "./PagedHistoryPanel";

// ============================================================================
// AP Care — Phase 1.4: Medication Consents, Doses & Voiding Panel
// - Calls server-side RPC void_medication_record(p_table_name, p_record_id, p_reason)
//   which writes the void + audit_logs row atomically in one Postgres transaction
// - Voiding restricted to site_owner, setting_manager_dsl, and manager
// - Structured Void Reason dropdown (tap-first, reduces free text)
// - Preserves all voided rows with reason, actor, and Europe/London timestamp
// - Self-contained so it compiles and previews cleanly without external imports
// ============================================================================

const VOID_REASON_PRESETS = [
  "Logged against wrong child",
  "Incorrect dose or medicine entered",
  "Duplicate entry",
  "Parent withdrew consent",
  "Medicine expired or returned home",
  "Other (specify below)",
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

function formatDateUK(value) {
  if (!value) return "—";
  const str = String(value).trim();
  const d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(`${str}T12:00:00Z`) : new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return str;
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

export default function MedicationRecordsPanel({
  childrenRoster = [],
  medConsents = [],
  setMedConsents = null,
  medLogs = [],
  setMedLogs = null,
  isManagerOrDsl = false,
  profile = null,
  supabaseFetch = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  fetchImpl = fetch,
  onMarkDoseParentInformed = null,
  showToast = null,
  formatError = null,
}) {
  const [showVoidedConsents, setShowVoidedConsents] = useState(true);
  const [showVoidedDoses, setShowVoidedDoses] = useState(true);

  // Void Modal state
  const [voidTarget, setVoidTarget] = useState(null); // { tableName, record, label }
  const [reasonPreset, setReasonPreset] = useState(VOID_REASON_PRESETS[0]);
  const [reasonDetail, setReasonDetail] = useState("");
  const [voidError, setVoidError] = useState("");
  const [voidBusy, setVoidBusy] = useState(false);

  const todayISO = ukTodayISO();

  const childMap = useMemo(() => {
    const map = {};
    for (const c of childrenRoster || []) {
      map[String(c.id)] = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Child";
    }
    return map;
  }, [childrenRoster]);

  const activeConsentCount = useMemo(
    () =>
      (medConsents || []).filter(
        (c) => !c.voided_at && (!c.valid_to || String(c.valid_to).slice(0, 10) >= todayISO)
      ).length,
    [medConsents, todayISO]
  );

  const voidedConsentCount = useMemo(
    () => (medConsents || []).filter((c) => Boolean(c.voided_at)).length,
    [medConsents]
  );

  const visibleConsents = useMemo(
    () => (medConsents || []).filter((c) => (showVoidedConsents ? true : !c.voided_at)),
    [medConsents, showVoidedConsents]
  );

  const voidedDoseCount = useMemo(
    () => (medLogs || []).filter((l) => Boolean(l.voided_at)).length,
    [medLogs]
  );

  const visibleDoses = useMemo(
    () => (medLogs || []).filter((l) => (showVoidedDoses ? true : !l.voided_at)),
    [medLogs, showVoidedDoses]
  );

  const notify = (tone, msg) => {
    if (typeof showToast === "function") showToast(tone, msg);
  };

  const openVoidModal = (tableName, record, label) => {
    setVoidTarget({ tableName, record, label });
    setReasonPreset(VOID_REASON_PRESETS[0]);
    setReasonDetail("");
    setVoidError("");
  };

  const resolveVoidActor = (record) => {
    if (record?.voided_by_name) return record.voided_by_name;
    if (record?.voided_by && profile?.id && String(record.voided_by) === String(profile.id)) {
      return profile.full_name || "Manager / DSL";
    }
    return record?.voided_by ? `Manager (${String(record.voided_by).slice(0, 8)})` : "Manager / DSL";
  };

  const handleConfirmVoid = async (e) => {
    e.preventDefault();
    if (!voidTarget || typeof supabaseFetch !== "function") return;
    setVoidError("");

    const isOther = reasonPreset === "Other (specify below)";
    const detail = reasonDetail.trim();
    const finalReason = isOther
      ? detail
      : detail
      ? `${reasonPreset} — ${detail}`
      : reasonPreset;

    if (finalReason.length < 5) {
      setVoidError("Please enter a void reason of at least 5 characters.");
      return;
    }

    setVoidBusy(true);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/void_medication_record", {
        method: "POST",
        body: JSON.stringify({
          p_table_name: voidTarget.tableName,
          p_record_id: voidTarget.record.id,
          p_reason: finalReason,
        }),
      });

      const mergedFields = {
        ...(updated && typeof updated === "object" ? updated : {}),
        voided_at: updated?.voided_at || new Date().toISOString(),
        voided_by: updated?.voided_by || profile?.id || null,
        voided_by_name: profile?.full_name || "Manager / DSL",
        void_reason: updated?.void_reason || finalReason,
      };

      if (voidTarget.tableName === "medication_consents" && typeof setMedConsents === "function") {
        setMedConsents((prev) =>
          prev.map((row) => (row.id === voidTarget.record.id ? { ...row, ...mergedFields } : row))
        );
      } else if (voidTarget.tableName === "medication_logs" && typeof setMedLogs === "function") {
        setMedLogs((prev) =>
          prev.map((row) => (row.id === voidTarget.record.id ? { ...row, ...mergedFields } : row))
        );
      }

      setVoidTarget(null);
      notify("success", "Medication record voided and logged in the audit trail.");
    } catch (err) {
      console.error("Void medication record failed:", err);
      setVoidError(
        typeof formatError === "function"
          ? formatError(err)
          : "Could not void medication record."
      );
    } finally {
      setVoidBusy(false);
    }
  };

  return (
    <>
      {/* 1. MEDICATION CONSENTS */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Medication Consents ({activeConsentCount} active
              {voidedConsentCount > 0 ? ` · ${voidedConsentCount} voided` : ""})
            </h2>
            <p className="text-xs text-stone-500">
              Records cannot be deleted. Managers and DSLs can void a consent with a reason.
            </p>
          </div>
          {voidedConsentCount > 0 && (
            <button
              type="button"
              onClick={() => setShowVoidedConsents((v) => !v)}
              className="min-h-[38px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              {showVoidedConsents ? "Hide voided" : `Show voided (${voidedConsentCount})`}
            </button>
          )}
        </div>

        {visibleConsents.length === 0 ? (
          <p className="text-sm text-stone-500">No medication consents recorded.</p>
        ) : (
          <div className="space-y-2">
            {visibleConsents.map((c) => {
              const childName = childMap[String(c.child_id)] || "Child";
              const isVoided = Boolean(c.voided_at);
              const isExpired =
                !isVoided && Boolean(c.valid_to && String(c.valid_to).slice(0, 10) < todayISO);

              return (
                <div
                  key={c.id}
                  className={
                    "rounded-xl border p-3 text-xs space-y-1.5 " +
                    (isVoided
                      ? "border-red-200 bg-red-50/40"
                      : isExpired
                      ? "border-stone-200 bg-stone-50/70"
                      : "border-stone-200 bg-white")
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p
                        className={
                          "font-semibold " +
                          (isVoided ? "line-through text-stone-500" : "text-stone-900")
                        }
                      >
                        {childName} · {c.medicine_name} ({c.authorised_dose})
                      </p>
                      <p className="text-stone-600">
                        Signed by: {c.signed_by_parent || "—"}
                        {c.valid_from ? ` · From ${formatDateUK(c.valid_from)}` : ""}
                        {c.valid_to ? ` · To ${formatDateUK(c.valid_to)}` : ""}
                        {c.min_interval_hours ? ` · Min ${c.min_interval_hours}h` : ""}
                        {c.max_doses_per_24h ? ` · Max ${c.max_doses_per_24h}/24h` : ""}
                      </p>
                      <p className="text-stone-600">
                        Reason: {c.reason || "not recorded"}
                        {Array.isArray(c.dose_times) && c.dose_times.length > 0
                          ? ` · Due ${c.dose_times.join(", ")}`
                          : ""}
                        {c.is_prescribed
                          ? ` · Prescribed${c.prescriber_type ? ` by ${c.prescriber_type.toLowerCase()}` : ""}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isVoided ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#B42318] text-white font-semibold">
                          Voided
                        </span>
                      ) : isExpired ? (
                        <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 font-medium">
                          Expired
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                          Active
                        </span>
                      )}

                      {isManagerOrDsl && !isVoided && (
                        <button
                          type="button"
                          onClick={() =>
                            openVoidModal(
                              "medication_consents",
                              c,
                              `${childName} — ${c.medicine_name} (${c.authorised_dose})`
                            )
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-red-300 text-red-800 font-semibold hover:bg-red-50"
                        >
                          Void
                        </button>
                      )}
                    </div>
                  </div>

                  {isVoided && (
                    <div className="rounded-lg bg-red-100/70 border border-red-200 px-2.5 py-1.5 text-red-950">
                      <strong>Voided:</strong> {c.void_reason || "No reason recorded"} · By{" "}
                      {resolveVoidActor(c)} on {formatDateTimeUK(c.voided_at)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. RECORDED MEDICATION DOSES (Paged) */}
      <PagedHistoryPanel
        title="Recorded Medication Doses"
        subtitle="Every dose writes a matching audit entry atomically. Voided doses stay visible for audit."
        table="medication_logs"
        settingId={profile?.setting_id}
        orderColumn="created_at"
        dateColumn="created_at"
        extraQuery={showVoidedDoses ? "" : "voided_at=is.null"}
        pageSize={25}
        refreshKey={`${medLogs.length}:${voidedDoseCount}:${medLogs.filter((l) => l.parent_informed_at).length}:${medLogs[0]?.id || ""}`}
        supabaseUrl={supabaseUrl}
        supabaseAnonKey={supabaseAnonKey}
        accessToken={accessToken}
        fetchImpl={fetchImpl}
        fallbackRows={visibleDoses}
        emptyMessage="No medication doses recorded."
        headerActions={
          voidedDoseCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowVoidedDoses((v) => !v)}
              className="min-h-[40px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              {showVoidedDoses ? "Hide voided" : `Show voided (${voidedDoseCount})`}
            </button>
          ) : null
        }
        renderContent={(pageRows) => (
          <div className="space-y-2">
            {pageRows.map((l) => {
              const isVoided = Boolean(l.voided_at);
              const isOverride = Boolean(l.is_limit_override);
              const medLabel = l.medicine_name || l.medication_name || "Medicine";
              const doseLabel = l.dose_given || l.dosage || "";
              const childLabel = l.child_label || childMap[String(l.child_id)] || "Child";

              return (
                <div
                  key={l.id}
                  className={
                    "rounded-xl border p-3 text-xs space-y-1.5 " +
                    (isVoided
                      ? "border-red-200 bg-red-50/40"
                      : isOverride
                      ? "border-amber-300 bg-amber-50/40"
                      : "border-stone-200 bg-white")
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p
                        className={
                          "font-semibold flex flex-wrap items-center gap-1.5 " +
                          (isVoided ? "line-through text-stone-500" : "text-stone-900")
                        }
                      >
                        <span>{childLabel} · {medLabel} ({doseLabel})</span>
                        {isOverride && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-400 text-[11px] font-semibold no-underline">
                            Recorded outside limits (Manager override)
                          </span>
                        )}
                      </p>
                      <p className="text-stone-600">
                        Given by: {l.administered_by || "Staff"}
                        {l.witnessed_by ? ` · Witness: ${l.witnessed_by}` : ""}
                        {` · ${formatDateTimeUK(l.time_given || l.created_at)}`}
                      </p>
                      {!isVoided && (
                        <p className="text-stone-500">
                          {l.parent_informed_at
                            ? `Parent informed: ${formatDateTimeUK(l.parent_informed_at)}`
                            : "Parent not yet marked informed"}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {isVoided ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#B42318] text-white font-semibold">
                          Voided
                        </span>
                      ) : (
                        <>
                          {!l.parent_informed_at && typeof onMarkDoseParentInformed === "function" && (
                            <button
                              type="button"
                              onClick={() => onMarkDoseParentInformed(l)}
                              className="min-h-[36px] px-2.5 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36]"
                            >
                              Parent informed
                            </button>
                          )}
                          {isManagerOrDsl && (
                            <button
                              type="button"
                              onClick={() =>
                                openVoidModal(
                                  "medication_logs",
                                  l,
                                  `${childLabel} — ${medLabel} (${doseLabel})`
                                )
                              }
                              className="min-h-[36px] px-2.5 rounded-lg border border-red-300 text-red-800 font-semibold hover:bg-red-50"
                            >
                              Void
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {isOverride && (
                    <div className="rounded-lg bg-amber-100/80 border border-amber-300 px-2.5 py-1.5 text-amber-950">
                      <strong>Manager override reason:</strong> {l.override_reason || "Not recorded"}
                      {l.override_recorded_by ? ` · Recorded by ${l.override_recorded_by}` : ""}
                    </div>
                  )}

                  {isVoided && (
                    <div className="rounded-lg bg-red-100/70 border border-red-200 px-2.5 py-1.5 text-red-950">
                      <strong>Voided:</strong> {l.void_reason || "No reason recorded"} · By{" "}
                      {resolveVoidActor(l)} on {formatDateTimeUK(l.voided_at)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      />

      {/* 3. VOID MEDICATION RECORD MODAL (Manager / DSL Only) */}
      {voidTarget && (
        <div
          className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Void medication record"
        >
          <form
            onSubmit={handleConfirmVoid}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-[#B42318]">
                Void{" "}
                {voidTarget.tableName === "medication_consents"
                  ? "medication consent"
                  : "medication dose"}
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">{voidTarget.label}</p>
              <p className="text-xs text-stone-500 mt-1">
                This record will stay in the database marked as voided, along with your name,
                timestamp, and reason in the audit log.
              </p>
            </div>

            <div>
              <label htmlFor="void-preset" className="block text-xs font-medium text-stone-700 mb-1">
                Reason for voiding *
              </label>
              <select
                id="void-preset"
                value={reasonPreset}
                onChange={(e) => setReasonPreset(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
              >
                {VOID_REASON_PRESETS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="void-detail" className="block text-xs font-medium text-stone-700 mb-1">
                {reasonPreset === "Other (specify below)"
                  ? "Details (required, min 5 characters) *"
                  : "Additional note (optional)"}
              </label>
              <textarea
                id="void-detail"
                rows={2}
                required={reasonPreset === "Other (specify below)"}
                value={reasonDetail}
                onChange={(e) => setReasonDetail(e.target.value)}
                placeholder="e.g. Entered 5 ml instead of 2.5 ml; re-logged accurately."
                className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
              />
            </div>

            {voidError && (
              <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-900">
                {voidError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={voidBusy}
                onClick={() => setVoidTarget(null)}
                className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={voidBusy}
                className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium hover:bg-red-800 disabled:opacity-50"
              >
                {voidBusy ? "Voiding..." : "Confirm void"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
