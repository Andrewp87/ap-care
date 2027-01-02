import React, { useMemo, useState } from "react";

// ============================================================================
// Sapling by AP Care — In-App Alerts Centre, Expiry Reminders & Email Outbox
// - Computes live compliance & safeguarding alerts from loaded setting data
// - Lets staff acknowledge/snooze alerts (audit-logged in core.alert_acknowledgements)
// - Shows queued transactional emails (core.email_outbox) ready for Resend/SMTP
// - Lets Managers/DSLs configure setting-level email notification preferences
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

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const clean = String(dateStr).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return null;
  const target = new Date(`${clean}T00:00:00Z`);
  const today = new Date(`${ukTodayISO()}T00:00:00Z`);
  if (Number.isNaN(target.getTime()) || Number.isNaN(today.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "2-digit",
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

export function computeLiveSettingAlerts({
  isManagerOrDsl = false,
  staffList = [],
  childrenRoster = [],
  medConsents = [],
  accidentReports = [],
  chokingIncidents = [],
  physicalInterventions = [],
  alertAcks = [],
}) {
  const today = ukTodayISO();
  const activeAckMap = new Map();
  for (const ack of Array.isArray(alertAcks) ? alertAcks : []) {
    if (!ack?.alert_key) continue;
    if (!ack.snooze_until || String(ack.snooze_until).slice(0, 10) >= today) {
      activeAckMap.set(ack.alert_key, ack);
    }
  }

  const alerts = [];

  // 1. SCR certificate & DBS alerts (Managers / DSLs / Site Owners only)
  if (isManagerOrDsl) {
    for (const s of (Array.isArray(staffList) ? staffList : []).filter((x) => !x.archived)) {
      const pfaDays = daysUntil(s.pfa_expiry_date || s.pfa_expiry);
      if (pfaDays !== null && pfaDays <= 60) {
        alerts.push({
          key: `scr-pfa:${s.id}:${s.pfa_expiry_date || s.pfa_expiry}`,
          severity: pfaDays < 0 ? "urgent" : "soon",
          category: "SCR / First Aid",
          title:
            pfaDays < 0
              ? `Expired PFA certificate: ${s.staff_name}`
              : `PFA certificate expiring in ${pfaDays} day${pfaDays === 1 ? "" : "s"}: ${s.staff_name}`,
          detail: `Expiry date: ${String(s.pfa_expiry_date || s.pfa_expiry).slice(0, 10)}. Renew before counting as Paediatric First Aider (EYFS 3.29).`,
          canEmailReminder: true,
        });
      }

      const sgDays = daysUntil(s.sg_expiry);
      if (sgDays !== null && sgDays <= 60) {
        alerts.push({
          key: `scr-sg:${s.id}:${s.sg_expiry}`,
          severity: sgDays < 0 ? "urgent" : "soon",
          category: "Safeguarding Training",
          title:
            sgDays < 0
              ? `Expired safeguarding training: ${s.staff_name}`
              : `Safeguarding training expiring in ${sgDays} day${sgDays === 1 ? "" : "s"}: ${s.staff_name}`,
          detail: `Expiry date: ${String(s.sg_expiry).slice(0, 10)}. Book refresher training (EYFS 3.26).`,
          canEmailReminder: true,
        });
      }

      if (!String(s.vetting_ref || "").trim()) {
        alerts.push({
          key: `scr-dbs:${s.id}`,
          severity: "urgent",
          category: "SCR / DBS",
          title: `Missing DBS certificate number: ${s.staff_name}`,
          detail: "Must remain supervised at all times until DBS vetting reference is recorded.",
          canEmailReminder: true,
        });
      }
    }
  }

  // 2. Child allergy plan & emergency contact alerts
  for (const c of (Array.isArray(childrenRoster) ? childrenRoster : []).filter(
    (x) => !x.archived && !x.is_archived
  )) {
    const childName = `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Child";
    const structured = Array.isArray(c.allergies_structured) ? c.allergies_structured : [];
    const hasSevere = structured.some((a) =>
      ["severe", "anaphylaxis"].includes(String(a?.severity || "").toLowerCase())
    );
    const hasLegacyOnly =
      structured.length === 0 &&
      String(c.allergies || "").trim() &&
      !/^(none|n\/a|nil|no known allergies)$/i.test(String(c.allergies || "").trim());
    if (hasLegacyOnly) {
      alerts.push({
        key: `allergy-confirm:${c.id}`,
        severity: "soon",
        category: "Allergy Plan",
        title: `Confirm allergy severity for ${childName}`,
        detail: `Recorded as "${c.allergies}". Open the child profile to confirm severity and management plan (EYFS 3.65).`,
        canEmailReminder: true,
      });
    } else if (hasSevere && !structured.some((a) => String(a?.action_plan || a?.notes || "").trim())) {
      alerts.push({
        key: `allergy-plan:${c.id}`,
        severity: "urgent",
        category: "Allergy Plan",
        title: `Severe allergy action plan check: ${childName}`,
        detail: "Confirm written emergency allergy action plan and in-date auto-injector / medication consent.",
        canEmailReminder: true,
      });
    }
  }

  // 3. Medication consents expiring within 14 days
  for (const mc of (Array.isArray(medConsents) ? medConsents : []).filter((x) => !x.voided_at)) {
    const days = daysUntil(mc.valid_to);
    if (days !== null && days <= 14) {
      alerts.push({
        key: `med-consent:${mc.id}:${mc.valid_to}`,
        severity: days < 0 ? "urgent" : "soon",
        category: "Medication Consent",
        title:
          days < 0
            ? `Expired medicine consent: ${mc.medicine_name}`
            : `Medicine consent expires in ${days} day${days === 1 ? "" : "s"}: ${mc.medicine_name}`,
        detail: `Valid until ${String(mc.valid_to).slice(0, 10)}. Request fresh written parent consent before giving further doses.`,
        canEmailReminder: true,
      });
    }
  }

  // 4. Incidents awaiting parent notification
  for (const acc of (Array.isArray(accidentReports) ? accidentReports : []).filter(
    (a) => !a.parent_informed
  )) {
    alerts.push({
      key: `acc-notify:${acc.id}`,
      severity: "urgent",
      category: "Parent Notification",
      title: `Accident report awaiting parent notification: ${acc.child_label || "Child"}`,
      detail: `${acc.injury_summary || "Injury logged"} — inform parent/carer on the same day (EYFS 3.77).`,
      canEmailReminder: false,
    });
  }

  for (const chk of (Array.isArray(chokingIncidents) ? chokingIncidents : []).filter(
    (a) => !a.parent_informed
  )) {
    alerts.push({
      key: `choking-notify:${chk.id}`,
      severity: "urgent",
      category: "Parent Notification",
      title: `Choking incident awaiting parent notification: ${chk.child_label || "Child"}`,
      detail: "Inform parent/carer on the same day (EYFS 3.71 / 3.77).",
      canEmailReminder: false,
    });
  }

  for (const pi of (Array.isArray(physicalInterventions) ? physicalInterventions : []).filter(
    (a) => !a.parent_informed
  )) {
    alerts.push({
      key: `phys-notify:${pi.id}`,
      severity: "urgent",
      category: "Parent Notification",
      title: `Physical intervention awaiting parent notification: ${pi.child_label || "Child"}`,
      detail: "Inform parent/carer on the same day (EYFS 3.76).",
      canEmailReminder: false,
    });
  }

  const enriched = alerts.map((a) => ({
    ...a,
    acknowledged: activeAckMap.get(a.key) || null,
  }));

  enriched.sort((a, b) => {
    if (Boolean(a.acknowledged) !== Boolean(b.acknowledged)) {
      return a.acknowledged ? 1 : -1;
    }
    if (a.severity !== b.severity) return a.severity === "urgent" ? -1 : 1;
    return a.title.localeCompare(b.title);
  });

  return enriched;
}

export default function AlertsCentreModal({
  open,
  onClose,
  alerts = [],
  emailOutbox = [],
  settingInfo = null,
  profile = null,
  sessionEmail = "",
  isManagerOrDsl = false,
  supabaseFetch = null,
  onRefreshAlerts = null,
  onSettingUpdated = null,
  showToast = null,
  formatError = null,
}) {
  const [activeSubTab, setActiveSubTab] = useState("alerts");
  const [busyKey, setBusyKey] = useState("");
  const [prefsBusy, setPrefsBusy] = useState(false);

  const [prefs, setPrefs] = useState({
    enabled: settingInfo?.email_notifications_enabled !== false,
    accidents: settingInfo?.email_notify_accidents !== false,
    medications: settingInfo?.email_notify_medications !== false,
    invoices: settingInfo?.email_notify_invoices !== false,
    messages: settingInfo?.email_notify_messages !== false,
    expiries: settingInfo?.email_notify_expiries !== false,
  });

  const activeAlerts = useMemo(
    () => alerts.filter((a) => !a.acknowledged),
    [alerts]
  );
  const ackedAlerts = useMemo(
    () => alerts.filter((a) => Boolean(a.acknowledged)),
    [alerts]
  );

  if (!open) return null;

  const handleAcknowledge = async (alert) => {
    if (!supabaseFetch) return;
    setBusyKey(`ack:${alert.key}`);
    try {
      await supabaseFetch("/rest/v1/rpc/acknowledge_alert", {
        method: "POST",
        body: JSON.stringify({
          p_alert_key: alert.key,
          p_category: alert.category,
          p_snooze_days: 7,
          p_note: "Reviewed in Alerts Centre",
        }),
      });
      await onRefreshAlerts?.();
      showToast?.("success", "Alert acknowledged for 7 days (logged in audit trail).");
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not acknowledge alert.");
    } finally {
      setBusyKey("");
    }
  };

  const handleQueueExpiryEmail = async (alert) => {
    if (!supabaseFetch) return;
    const recipientEmail = profile?.email || sessionEmail || "";
    if (!recipientEmail) {
      showToast?.("error", "No manager email address found on your account.");
      return;
    }
    setBusyKey(`email:${alert.key}`);
    try {
      const res = await supabaseFetch("/rest/v1/rpc/queue_email_notification", {
        method: "POST",
        body: JSON.stringify({
          p_event_type: "expiry_reminder",
          p_recipient_email: recipientEmail,
          p_recipient_name: profile?.full_name || "Manager",
          p_recipient_role: profile?.role || "manager",
          p_subject: `[Sapling Reminder] ${alert.title}`,
          p_body_text: `${alert.title}\n\n${alert.detail}\n\nSetting: ${settingInfo?.name || "Nursery"}`,
          p_payload: { category: alert.category, alert_key: alert.key },
          p_related_table: "alerts",
          p_related_id: alert.key,
          p_dedupe_key: `expiry:${alert.key}`,
        }),
      });
      await onRefreshAlerts?.();
      if (res?.duplicate) {
        showToast?.("success", "Reminder email was already queued today in the Email Outbox.");
      } else if (res?.skipped) {
        showToast?.("error", "Expiry reminder emails are currently switched off in preferences.");
      } else {
        showToast?.("success", "Reminder email added to Email Outbox.");
      }
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not queue reminder email.");
    } finally {
      setBusyKey("");
    }
  };

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    if (!supabaseFetch || !isManagerOrDsl) return;
    setPrefsBusy(true);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/update_setting_email_prefs", {
        method: "POST",
        body: JSON.stringify({
          p_enabled: prefs.enabled,
          p_accidents: prefs.accidents,
          p_medications: prefs.medications,
          p_invoices: prefs.invoices,
          p_messages: prefs.messages,
          p_expiries: prefs.expiries,
        }),
      });
      if (updated) onSettingUpdated?.(updated);
      showToast?.("success", "Email notification preferences saved.");
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not save preferences.");
    } finally {
      setPrefsBusy(false);
    }
  };

  const senderConnected = settingInfo?.email_sender_status === "connected";

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alerts-centre-title"
    >
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
          <div>
            <h2 id="alerts-centre-title" className="text-lg font-semibold text-stone-900">
              Alerts &amp; Email Outbox
            </h2>
            <p className="text-xs text-stone-600">
              Live compliance reminders (DBS, PFA, allergies, medicine consents, parent notifications) and queued emails.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Close
          </button>
        </div>

        <div className="px-5 pt-3 border-b border-stone-200 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab("alerts")}
            className={
              "min-h-[38px] px-3 rounded-t-lg text-xs font-semibold border-b-2 " +
              (activeSubTab === "alerts"
                ? "border-[#0B5D44] text-[#0B5D44]"
                : "border-transparent text-stone-600 hover:text-stone-900")
            }
          >
            Live Alerts ({activeAlerts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("outbox")}
            className={
              "min-h-[38px] px-3 rounded-t-lg text-xs font-semibold border-b-2 " +
              (activeSubTab === "outbox"
                ? "border-[#0B5D44] text-[#0B5D44]"
                : "border-transparent text-stone-600 hover:text-stone-900")
            }
          >
            Email Outbox ({emailOutbox.length})
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeSubTab === "alerts" && (
            <>
              {activeAlerts.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  All caught up — no active compliance or parent-notification alerts right now.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeAlerts.map((a) => (
                    <div
                      key={a.key}
                      className={
                        "rounded-xl border p-3.5 flex flex-wrap items-start justify-between gap-3 " +
                        (a.severity === "urgent"
                          ? "border-red-200 bg-red-50/70"
                          : "border-amber-200 bg-amber-50/70")
                      }
                    >
                      <div className="space-y-0.5 flex-1 min-w-[220px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={
                              "text-[10px] font-bold uppercase px-2 py-0.5 rounded-full " +
                              (a.severity === "urgent"
                                ? "bg-[#B42318] text-white"
                                : "bg-amber-600 text-white")
                            }
                          >
                            {a.severity === "urgent" ? "Urgent" : "Due soon"}
                          </span>
                          <span className="text-[11px] font-medium text-stone-600">
                            {a.category}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-stone-900">{a.title}</p>
                        <p className="text-xs text-stone-700">{a.detail}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {a.canEmailReminder && (
                          <button
                            type="button"
                            disabled={busyKey === `email:${a.key}`}
                            onClick={() => handleQueueExpiryEmail(a)}
                            className="min-h-[36px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-60"
                          >
                            {busyKey === `email:${a.key}` ? "Queuing..." : "Queue reminder email"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyKey === `ack:${a.key}`}
                          onClick={() => handleAcknowledge(a)}
                          className="min-h-[36px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium hover:bg-[#084431] disabled:opacity-60"
                        >
                          {busyKey === `ack:${a.key}` ? "Saving..." : "Acknowledge (7d)"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {ackedAlerts.length > 0 && (
                <div className="pt-2 border-t border-stone-200 space-y-2">
                  <p className="text-xs font-semibold text-stone-600">
                    Recently acknowledged ({ackedAlerts.length})
                  </p>
                  {ackedAlerts.map((a) => (
                    <div
                      key={a.key}
                      className="rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-xs text-stone-600 flex flex-wrap justify-between gap-2"
                    >
                      <span>{a.title}</span>
                      <span>
                        Acknowledged by {a.acknowledged?.acknowledged_by_name || "Staff"} until{" "}
                        {a.acknowledged?.snooze_until || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeSubTab === "outbox" && (
            <div className="space-y-4">
              <div
                className={
                  "rounded-xl border p-3.5 text-xs " +
                  (senderConnected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-amber-200 bg-amber-50 text-amber-950")
                }
              >
                {senderConnected ? (
                  <p>
                    <strong>Email delivery connected.</strong> Queued notifications send automatically from your nursery domain.
                  </p>
                ) : (
                  <p>
                    <strong>Ready to connect email sending:</strong> Invites, accident/medication alerts, new invoices, and expiry reminders are automatically queued here. Once you connect your custom domain and Resend API key, queued emails will deliver automatically with zero code changes.
                  </p>
                )}
              </div>

              {isManagerOrDsl && (
                <form
                  onSubmit={handleSavePrefs}
                  className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-stone-900">
                    Automatic email queueing preferences (Managers &amp; DSLs)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-800">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={prefs.enabled}
                        onChange={(e) => setPrefs((p) => ({ ...p, enabled: e.target.checked }))}
                      />
                      Enable automatic email queueing
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!prefs.enabled}
                        checked={prefs.accidents}
                        onChange={(e) => setPrefs((p) => ({ ...p, accidents: e.target.checked }))}
                      />
                      Accident, choking &amp; injury alerts
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!prefs.enabled}
                        checked={prefs.medications}
                        onChange={(e) => setPrefs((p) => ({ ...p, medications: e.target.checked }))}
                      />
                      Medication dose alerts
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!prefs.enabled}
                        checked={prefs.invoices}
                        onChange={(e) => setPrefs((p) => ({ ...p, invoices: e.target.checked }))}
                      />
                      New invoice notifications
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!prefs.enabled}
                        checked={prefs.messages}
                        onChange={(e) => setPrefs((p) => ({ ...p, messages: e.target.checked }))}
                      />
                      Parent message notifications
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!prefs.enabled}
                        checked={prefs.expiries}
                        onChange={(e) => setPrefs((p) => ({ ...p, expiries: e.target.checked }))}
                      />
                      DBS / PFA / allergy expiry reminders
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={prefsBusy}
                    className="min-h-[36px] px-3.5 rounded-lg bg-[#0B5D44] text-white text-xs font-medium hover:bg-[#084431] disabled:opacity-60"
                  >
                    {prefsBusy ? "Saving..." : "Save notification preferences"}
                  </button>
                </form>
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold text-stone-800">
                  Recent Email Outbox ({emailOutbox.length})
                </p>
                {emailOutbox.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No emails queued yet. Invitations, accident/medication alerts, invoices, and expiry reminders will appear here automatically.
                  </p>
                ) : (
                  emailOutbox.slice(0, 30).map((row) => (
                    <div
                      key={row.id}
                      className="rounded-xl border border-stone-200 bg-white p-3 space-y-1 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-stone-900">{row.subject}</span>
                        <span
                          className={
                            "px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase " +
                            (row.status === "sent"
                              ? "bg-emerald-100 text-emerald-900"
                              : row.status === "failed"
                              ? "bg-red-100 text-red-900"
                              : "bg-amber-100 text-amber-950")
                          }
                        >
                          {row.status === "queued"
                            ? row.provider === "pending_setup"
                              ? "Queued (ready for sender)"
                              : "Queued"
                            : row.status}
                        </span>
                      </div>
                      <p className="text-stone-600">
                        To: <strong>{row.recipient_name ? `${row.recipient_name} <${row.recipient_email}>` : row.recipient_email}</strong>{" "}
                        · {String(row.event_type || "").replace(/_/g, " ")} · {formatDateTimeUK(row.created_at)}
                      </p>
                      <p className="text-stone-700 whitespace-pre-line line-clamp-2">{row.body_text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
