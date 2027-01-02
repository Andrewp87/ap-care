import React, { useEffect, useMemo, useState } from "react";
import PagedHistoryPanel from "./PagedHistoryPanel";
import { isOfflineNetworkError } from "../lib/offlineQueue";

// ============================================================================
// AP Care — Phase 1.3: Safer Sleep Panel (Self-Contained Floor Component)
// - Isolates its own 15-second live timer so active sessions turn overdue
//   without a page refresh AND without re-rendering root src/App.jsx
// - Dropdown presets for Cot / Sleep Mat + Quick-tap chips for check notes
// - Clear missed-check, longest-gap, "No checks recorded", and legacy
//   "Using current policy interval" badges
// - Clarifies that the interval is the setting's own policy (EYFS para 3.86)
// - Self-contained so it previews and compiles cleanly without external imports
// ============================================================================

const ENGLAND_EYFS_2026 = {
  defaultTimezone: "Europe/London",
  thresholds: {
    defaultSleepPolicyIntervalMinutes: 10,
    sleepUnder6mAdultInRoomMaxMonths: 6,
    sleepClearCotMaxMonths: 12,
  },
  refs: {
    SAFER_SLEEP: "EYFS 2026 para 3.86",
  },
  policyNotes: {
    saferSleepInterval:
      "Your setting's own sleep-check policy (EYFS 2026 para 3.86 requires frequent physical checks but sets no fixed number of minutes).",
  },
};

function parseTimestampMs(value) {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function formatSleepDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    const datePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: ENGLAND_EYFS_2026.defaultTimezone,
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
    const timePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: ENGLAND_EYFS_2026.defaultTimezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return `${datePart}, ${timePart}`;
  } catch {
    return d.toISOString();
  }
}

export function formatSleepTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: ENGLAND_EYFS_2026.defaultTimezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString().slice(11, 16);
  }
}

export function analyzeSleepSession(
  sleepLog,
  sessionChecks = [],
  currentSettingIntervalMinutes = ENGLAND_EYFS_2026.thresholds.defaultSleepPolicyIntervalMinutes,
  nowMs = Date.now()
) {
  const hasSnapshot =
    sleepLog?.policy_interval_minutes !== null &&
    sleepLog?.policy_interval_minutes !== undefined &&
    Number.isFinite(Number(sleepLog.policy_interval_minutes)) &&
    Number(sleepLog.policy_interval_minutes) > 0;

  const fallbackInterval = Math.max(
    1,
    Number(currentSettingIntervalMinutes) ||
      ENGLAND_EYFS_2026.thresholds.defaultSleepPolicyIntervalMinutes
  );

  const intervalMinutes = hasSnapshot
    ? Number(sleepLog.policy_interval_minutes)
    : fallbackInterval;

  const isActive = Boolean(sleepLog && sleepLog.is_active !== false && !sleepLog.ended_at);
  const startMs = parseTimestampMs(sleepLog?.started_at || sleepLog?.created_at);
  const endMs = isActive ? nowMs : parseTimestampMs(sleepLog?.ended_at);

  if (startMs === null || endMs === null) {
    return {
      isActive,
      intervalMinutes,
      usingCurrentPolicyFallback: !hasSnapshot,
      totalDurationMinutes: 0,
      checkCount: 0,
      minutesSinceLastCheck: null,
      isOverdueNow: false,
      overdueByMinutes: 0,
      longestGapMinutes: 0,
      missedIntervalsCount: 0,
      noChecksRecorded: false,
      isFlagged: false,
      sortedChecks: [],
      gaps: [],
    };
  }

  const clampedEndMs = Math.max(startMs, endMs);
  const totalDurationMinutes = Math.max(0, Math.floor((clampedEndMs - startMs) / 60000));

  const sortedChecksRaw = (Array.isArray(sessionChecks) ? sessionChecks : [])
    .map((chk) => ({ ...chk, _ts: parseTimestampMs(chk?.checked_at) }))
    .filter((chk) => chk._ts !== null)
    .sort((a, b) => a._ts - b._ts);

  const gaps = [];
  const sortedChecks = [];
  let prevMs = startMs;

  for (const chk of sortedChecksRaw) {
    const pointMs = Math.max(prevMs, Math.min(chk._ts, clampedEndMs));
    const gapMinutes = Math.max(0, Math.floor((pointMs - prevMs) / 60000));
    const isMissed = gapMinutes > intervalMinutes;
    const missedCount = isMissed ? Math.floor((gapMinutes - 1) / intervalMinutes) : 0;

    gaps.push({
      fromMs: prevMs,
      toMs: pointMs,
      minutes: gapMinutes,
      isMissed,
      missedCount,
      kind: "check",
    });

    sortedChecks.push({
      ...chk,
      gapFromPreviousMinutes: gapMinutes,
      wasGapMissed: isMissed,
    });

    prevMs = pointMs;
  }

  const tailMinutes = Math.max(0, Math.floor((clampedEndMs - prevMs) / 60000));
  const tailIsMissed = isActive
    ? tailMinutes >= intervalMinutes
    : tailMinutes > intervalMinutes;
  const tailMissedCount =
    tailMinutes > intervalMinutes
      ? Math.floor((tailMinutes - 1) / intervalMinutes)
      : isActive && tailMinutes >= intervalMinutes
      ? 1
      : 0;

  gaps.push({
    fromMs: prevMs,
    toMs: clampedEndMs,
    minutes: tailMinutes,
    isMissed: tailIsMissed,
    missedCount: tailMissedCount,
    kind: isActive ? "live" : "end",
  });

  const checkCount = sortedChecks.length;
  const longestGapMinutes = gaps.reduce((max, g) => Math.max(max, g.minutes), 0);
  const missedIntervalsCount = gaps.reduce((sum, g) => sum + g.missedCount, 0);

  const noChecksRecorded =
    checkCount === 0 &&
    (isActive ? totalDurationMinutes >= intervalMinutes : totalDurationMinutes > intervalMinutes);

  const minutesSinceLastCheck = tailMinutes;
  const isOverdueNow = isActive && minutesSinceLastCheck >= intervalMinutes;
  const overdueByMinutes = isOverdueNow ? minutesSinceLastCheck - intervalMinutes : 0;
  const isFlagged = noChecksRecorded || missedIntervalsCount > 0 || isOverdueNow;

  return {
    isActive,
    intervalMinutes,
    usingCurrentPolicyFallback: !hasSnapshot,
    totalDurationMinutes,
    checkCount,
    minutesSinceLastCheck,
    isOverdueNow,
    overdueByMinutes,
    longestGapMinutes,
    missedIntervalsCount,
    noChecksRecorded,
    isFlagged,
    sortedChecks,
    gaps,
  };
}

const CLEAR_COT_PRESETS = [
  "Cot 1",
  "Cot 2",
  "Cot 3",
  "Cot 4",
  "Cot 5",
  "Cot 6",
];

const SLEEP_MAT_PRESETS = [
  "Sleep Mat 1",
  "Sleep Mat 2",
  "Sleep Mat 3",
  "Sleep Mat 4",
  "Sleep Mat 5",
  "Sleep Mat 6",
];

const COT_PRESETS = [...CLEAR_COT_PRESETS, ...SLEEP_MAT_PRESETS];

const UNSAFE_BABY_SLEEP_RE =
  /\b(mat|mats|sleep\s*mat|floor|bean\s*bag|sofa|couch|cushion|bouncer|pram|buggy|pushchair|car\s*seat|rocker)\b/i;
const CLEAR_COT_RE = /\b(cot|crib|moses\s*basket)\b/i;

export function isClearCotIdentifier(value) {
  const clean = String(value || "").trim();
  return Boolean(clean) && !UNSAFE_BABY_SLEEP_RE.test(clean) && CLEAR_COT_RE.test(clean);
}

const SLEEP_NOTE_CHIPS = [
  "Settled & calm",
  "Light sleep / stirring",
  "Repositioned onto back",
  "Temperature normal",
  "Comforted — back to sleep",
];

function calculateAgeInMonths(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return months;
}

export function isBaby12MonthsOrUnder(dob) {
  if (!dob) return false;
  const parts = String(dob).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const m = calculateAgeInMonths(dob);
    return m !== null && m <= 12;
  }
  const [y, m, d] = parts;
  const ukToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: ENGLAND_EYFS_2026.defaultTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const firstBirthday = new Date(Date.UTC(y + 1, m - 1, d)).toISOString().slice(0, 10);
  return ukToday <= firstBirthday;
}

export default function SaferSleepPanel({
  childrenRoster = [],
  openChildAttMap = {},
  sleepLogs = [],
  setSleepLogs = null,
  sleepChecks = [],
  setSleepChecks = null,
  sleepCheckIntervalMin = ENGLAND_EYFS_2026.thresholds.defaultSleepPolicyIntervalMinutes,
  profile = null,
  supabaseFetch = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  fetchImpl = fetch,
  appendAudit = null,
  showToast = null,
  formatError = null,
  onQueueOffline = null,
}) {
  // Isolated live clock: updates every 15s so overdue banners flip automatically
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  // Start sleep form state (dropdown preset + optional custom)
  const [startChildId, setStartChildId] = useState("");
  const [cotChoice, setCotChoice] = useState(COT_PRESETS[0]);
  const [customCot, setCustomCot] = useState("");
  const [startBusy, setStartBusy] = useState(false);

  // History expansion & filter
  const [expandedSleepId, setExpandedSleepId] = useState(null);
  const [onlyFlaggedHistory, setOnlyFlaggedHistory] = useState(false);

  // Log check modal state
  const [checkTarget, setCheckTarget] = useState(null);
  const [checkForm, setCheckForm] = useState({
    position: "Back",
    breathingNormal: false,
    adultInRoomConfirmed: false,
    cotEmptyConfirmed: false,
    selectedChips: [],
    extraNote: "",
  });
  const [checkBusy, setCheckBusy] = useState(false);

  // Group sleep_checks by sleep_log_id once for O(1) lookups
  const checksBySleepId = useMemo(() => {
    const map = {};
    for (const chk of sleepChecks || []) {
      const sid = chk?.sleep_log_id;
      if (!sid) continue;
      if (!map[sid]) map[sid] = [];
      map[sid].push(chk);
    }
    return map;
  }, [sleepChecks]);

  const activeSessions = useMemo(
    () =>
      (sleepLogs || [])
        .filter((s) => s.is_active !== false && !s.ended_at)
        .map((sl) => ({
          log: sl,
          analysis: analyzeSleepSession(
            sl,
            checksBySleepId[sl.id] || [],
            sleepCheckIntervalMin,
            nowMs
          ),
        })),
    [sleepLogs, checksBySleepId, sleepCheckIntervalMin, nowMs]
  );

  const overdueActiveCount = useMemo(
    () => activeSessions.filter((item) => item.analysis.isOverdueNow).length,
    [activeSessions]
  );

  const eligibleSignedInChildren = useMemo(() => {
    const sleepingChildIds = new Set(activeSessions.map((item) => item.log.child_id));
    return (childrenRoster || []).filter(
      (c) => Boolean(openChildAttMap[c.id]) && !sleepingChildIds.has(c.id)
    );
  }, [childrenRoster, openChildAttMap, activeSessions]);

  const analyzedHistory = useMemo(() => {
    const list = (sleepLogs || []).map((sl) => ({
      log: sl,
      analysis: analyzeSleepSession(
        sl,
        checksBySleepId[sl.id] || [],
        sleepCheckIntervalMin,
        nowMs
      ),
    }));
    if (onlyFlaggedHistory) {
      return list.filter((item) => item.analysis.isFlagged);
    }
    return list;
  }, [sleepLogs, checksBySleepId, sleepCheckIntervalMin, nowMs, onlyFlaggedHistory]);

  const flaggedHistoryCount = useMemo(
    () =>
      (sleepLogs || []).filter(
        (sl) =>
          analyzeSleepSession(
            sl,
            checksBySleepId[sl.id] || [],
            sleepCheckIntervalMin,
            nowMs
          ).isFlagged
      ).length,
    [sleepLogs, checksBySleepId, sleepCheckIntervalMin, nowMs]
  );

  const notify = (tone, msg) => {
    if (typeof showToast === "function") showToast(tone, msg);
  };

  const selectedStartChild = useMemo(
    () => (childrenRoster || []).find((c) => c.id === startChildId) || null,
    [childrenRoster, startChildId]
  );
  const selectedChildRequiresClearCot = Boolean(
    selectedStartChild && isBaby12MonthsOrUnder(selectedStartChild.date_of_birth)
  );
  const availableSleepPresets = selectedChildRequiresClearCot ? CLEAR_COT_PRESETS : COT_PRESETS;

  useEffect(() => {
    if (selectedChildRequiresClearCot && SLEEP_MAT_PRESETS.includes(cotChoice)) {
      setCotChoice(CLEAR_COT_PRESETS[0]);
    }
  }, [selectedChildRequiresClearCot, cotChoice]);

  const handleStartSleep = async (e) => {
    e.preventDefault();
    const resolvedCot = cotChoice === "__other__" ? customCot.trim() : cotChoice;
    if (!startChildId) {
      notify("error", "Please select a signed-in child.");
      return;
    }
    if (!resolvedCot) {
      notify("error", "Please select or enter a cot or sleep mat identifier.");
      return;
    }
    if (selectedChildRequiresClearCot && !isClearCotIdentifier(resolvedCot)) {
      notify(
        "error",
        "Babies 12 months and under must sleep in a clear cot — sleep mats are blocked (EYFS 2026 para 3.86)."
      );
      return;
    }
    if (typeof supabaseFetch !== "function") return;

    setStartBusy(true);
    const selectedChildObj = (childrenRoster || []).find((c) => c.id === startChildId);
    const childLabel = selectedChildObj
      ? `${selectedChildObj.first_name || ""} ${selectedChildObj.last_name || ""}`.trim()
      : "Child";
    try {
      const created = await supabaseFetch("/rest/v1/rpc/start_sleep_session_safe", {
        method: "POST",
        body: JSON.stringify({
          p_child_id: startChildId,
          p_cot_identifier: resolvedCot,
        }),
      });
      if (created && created.id && typeof setSleepLogs === "function") {
        setSleepLogs((prev) => [created, ...prev]);
      }
      setStartChildId("");
      setCustomCot("");
      notify("success", "Sleep session started.");
    } catch (err) {
      if (isOfflineNetworkError(err) && typeof onQueueOffline === "function") {
        const nowIso = new Date().toISOString();
        onQueueOffline({
          kind: "sleep_start",
          label: `Start sleep: ${childLabel} (${resolvedCot})`,
          path: "/rest/v1/rpc/start_sleep_session_safe",
          method: "POST",
          body: { p_child_id: startChildId, p_cot_identifier: resolvedCot },
        });
        if (typeof setSleepLogs === "function") {
          setSleepLogs((prev) => [
            {
              id: `offline-sleep-${Date.now().toString(36)}`,
              setting_id: profile?.setting_id,
              child_id: startChildId,
              child_label: childLabel,
              cot_identifier: resolvedCot,
              started_at: nowIso,
              is_active: true,
              ended_at: null,
              policy_interval_minutes: sleepCheckIntervalMin,
              _offlinePending: true,
            },
            ...prev,
          ]);
        }
        setStartChildId("");
        setCustomCot("");
        notify("success", `Sleep session for ${childLabel} saved offline. Will sync when Wi-Fi returns.`);
      } else {
        console.error("Start sleep failed:", err);
        notify(
          "error",
          typeof formatError === "function" ? formatError(err) : "Could not start sleep session."
        );
      }
    } finally {
      setStartBusy(false);
    }
  };

  const handleEndSleep = async (sleepLog) => {
    if (!sleepLog?.id || typeof supabaseFetch !== "function") return;
    const fallbackIso = new Date().toISOString();
    const isOfflineTemp = String(sleepLog.id).startsWith("offline-sleep-");
    const endPayload = {
      is_active: false,
      ended_at: fallbackIso,
      last_check_summary: "Woke up / session ended",
    };
    try {
      const updated = isOfflineTemp
        ? null
        : await supabaseFetch(`/rest/v1/sleep_logs?id=eq.${sleepLog.id}`, {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(endPayload),
          });
      const serverRow = Array.isArray(updated) && updated[0] ? updated[0] : null;
      const endedAt = serverRow?.ended_at || fallbackIso;
      if (typeof setSleepLogs === "function") {
        setSleepLogs((prev) =>
          prev.map((s) =>
            s.id === sleepLog.id
              ? {
                  ...s,
                  is_active: false,
                  ended_at: endedAt,
                  last_check_summary: "Woke up / session ended",
                }
              : s
          )
        );
      }
      if (!isOfflineTemp && typeof appendAudit === "function") {
        await appendAudit("Safer Sleep", `Ended sleep session for ${sleepLog.child_label || "Child"}`);
      }
      notify("success", `${sleepLog.child_label || "Child"} marked awake.`);
    } catch (err) {
      if (isOfflineNetworkError(err) && typeof onQueueOffline === "function" && !isOfflineTemp) {
        onQueueOffline({
          kind: "sleep_end",
          label: `End sleep: ${sleepLog.child_label || "Child"}`,
          path: `/rest/v1/sleep_logs?id=eq.${sleepLog.id}`,
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: endPayload,
        });
        if (typeof setSleepLogs === "function") {
          setSleepLogs((prev) =>
            prev.map((s) =>
              s.id === sleepLog.id
                ? { ...s, is_active: false, ended_at: fallbackIso, last_check_summary: "Woke up (pending sync)" }
                : s
            )
          );
        }
        notify("success", `${sleepLog.child_label || "Child"} marked awake offline. Will sync when Wi-Fi returns.`);
      } else {
        console.error("End sleep failed:", err);
        notify(
          "error",
          typeof formatError === "function" ? formatError(err) : "Could not end sleep session."
        );
      }
    }
  };

  const openCheckModal = (sleepLog) => {
    setCheckTarget(sleepLog);
    setCheckForm({
      position: "Back",
      breathingNormal: false,
      adultInRoomConfirmed: false,
      cotEmptyConfirmed: false,
      selectedChips: [],
      extraNote: "",
    });
  };

  const toggleNoteChip = (chip) => {
    setCheckForm((prev) => {
      const exists = prev.selectedChips.includes(chip);
      return {
        ...prev,
        selectedChips: exists
          ? prev.selectedChips.filter((c) => c !== chip)
          : [...prev.selectedChips, chip],
      };
    });
  };

  const handleLogCheck = async (e) => {
    e.preventDefault();
    if (!checkTarget || typeof supabaseFetch !== "function") return;

    const child = (childrenRoster || []).find((c) => c.id === checkTarget.child_id);
    const ageMonths = calculateAgeInMonths(child?.date_of_birth);

    if (
      ageMonths !== null &&
      ageMonths < ENGLAND_EYFS_2026.thresholds.sleepUnder6mAdultInRoomMaxMonths &&
      !checkForm.adultInRoomConfirmed
    ) {
      notify("error", "Confirm an adult is in the room with this child (under 6 months).");
      return;
    }
    if (
      ageMonths !== null &&
      ageMonths <= ENGLAND_EYFS_2026.thresholds.sleepClearCotMaxMonths &&
      !checkForm.cotEmptyConfirmed
    ) {
      notify("error", "Confirm the cot is completely empty (12 months and under).");
      return;
    }

    const combinedNotes = [
      ...checkForm.selectedChips,
      checkForm.extraNote.trim(),
    ]
      .filter(Boolean)
      .join(" · ");

    const fallbackIso = new Date().toISOString();
    const checkPayload = {
      setting_id: profile.setting_id,
      sleep_log_id: checkTarget.id,
      checked_at: fallbackIso,
      checked_by: profile.id,
      position: checkForm.position,
      breathing_normal: checkForm.breathingNormal,
      adult_in_room_confirmed: checkForm.adultInRoomConfirmed,
      cot_empty_confirmed: checkForm.cotEmptyConfirmed,
      notes: combinedNotes || null,
    };
    const summaryText = `${checkForm.position} · Breathing ${
      checkForm.breathingNormal ? "normal" : "concern"
    }`;
    const isOfflineTemp = String(checkTarget.id).startsWith("offline-sleep-");

    setCheckBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/sleep_checks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(checkPayload),
      });
      const serverCheck = Array.isArray(created) && created[0] ? created[0] : null;
      if (serverCheck && typeof setSleepChecks === "function") {
        setSleepChecks((prev) => [serverCheck, ...prev]);
      }

      const serverCheckIso = serverCheck?.checked_at || fallbackIso;
      const updatedLog = await supabaseFetch(`/rest/v1/sleep_logs?id=eq.${checkTarget.id}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          last_check_at: serverCheckIso,
          last_check_summary: summaryText,
        }),
      });
      const serverLogRow = Array.isArray(updatedLog) && updatedLog[0] ? updatedLog[0] : null;
      const lastCheckIso = serverLogRow?.last_check_at || serverCheckIso;
      if (typeof setSleepLogs === "function") {
        setSleepLogs((prev) =>
          prev.map((s) =>
            s.id === checkTarget.id
              ? { ...s, last_check_at: lastCheckIso, last_check_summary: summaryText }
              : s
          )
        );
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "Safer Sleep",
          `Logged sleep check for ${checkTarget.child_label || "Child"} (${summaryText})`
        );
      }
      setCheckTarget(null);
      notify("success", "Sleep check logged.");
    } catch (err) {
      if (isOfflineNetworkError(err) && typeof onQueueOffline === "function" && !isOfflineTemp) {
        onQueueOffline({
          kind: "sleep_check",
          label: `Sleep check: ${checkTarget.child_label || "Child"} (${summaryText})`,
          path: "/rest/v1/sleep_checks",
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: checkPayload,
        });
        onQueueOffline({
          kind: "sleep_check_summary",
          label: `Update sleep summary: ${checkTarget.child_label || "Child"}`,
          path: `/rest/v1/sleep_logs?id=eq.${checkTarget.id}`,
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: { last_check_at: fallbackIso, last_check_summary: summaryText },
        });
        if (typeof setSleepChecks === "function") {
          setSleepChecks((prev) => [{ id: `offline-chk-${Date.now().toString(36)}`, ...checkPayload }, ...prev]);
        }
        if (typeof setSleepLogs === "function") {
          setSleepLogs((prev) =>
            prev.map((s) =>
              s.id === checkTarget.id
                ? { ...s, last_check_at: fallbackIso, last_check_summary: `${summaryText} (pending sync)` }
                : s
            )
          );
        }
        setCheckTarget(null);
        notify("success", "Sleep check saved offline. Will sync automatically when Wi-Fi returns.");
      } else {
        console.error("Sleep check failed:", err);
        notify(
          "error",
          typeof formatError === "function" ? formatError(err) : "Could not save sleep check."
        );
      }
    } finally {
      setCheckBusy(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      {/* Header & Start Sleep Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Safer Sleep Checks ({ENGLAND_EYFS_2026.refs.SAFER_SLEEP})
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Setting policy: check every{" "}
            <strong className="text-stone-900">{sleepCheckIntervalMin} minutes</strong>.{" "}
            <span className="text-stone-500">
              {ENGLAND_EYFS_2026.policyNotes.saferSleepInterval}
            </span>
          </p>
        </div>

        <form onSubmit={handleStartSleep} className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select signed-in child for sleep"
            required
            value={startChildId}
            onChange={(e) => setStartChildId(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            <option value="">Start sleep for signed-in child...</option>
            {eligibleSignedInChildren.map((c) => (
              <option key={c.id} value={c.id}>
                {c.first_name} {c.last_name}
              </option>
            ))}
          </select>

          <select
            aria-label="Select cot or sleep mat"
            value={cotChoice}
            onChange={(e) => setCotChoice(e.target.value)}
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {availableSleepPresets.map((cot) => (
              <option key={cot} value={cot}>
                {cot}
              </option>
            ))}
            <option value="__other__">
              {selectedChildRequiresClearCot ? "Other clear cot..." : "Other cot / mat..."}
            </option>
          </select>

          {cotChoice === "__other__" && (
            <input
              required
              placeholder={selectedChildRequiresClearCot ? "Custom cot ID (e.g. Cot 7) *" : "Custom cot / mat ID *"}
              value={customCot}
              onChange={(e) => setCustomCot(e.target.value)}
              className="w-44 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          )}

          <button
            type="submit"
            disabled={startBusy}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {startBusy ? "Starting..." : "Start sleep"}
          </button>
        </form>
      </div>

      {selectedChildRequiresClearCot && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <strong>Clear cot required (EYFS 2026 para 3.86):</strong>{" "}
          {selectedStartChild.first_name} {selectedStartChild.last_name} is 12 months or under. Sleep mats are blocked on screen and in the database.
        </div>
      )}

      {/* Prominent Live Overdue Alert Banner */}
      {overdueActiveCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border-2 border-[#B42318] bg-red-50 p-3.5 text-sm font-semibold text-red-950 flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            OVERDUE SLEEP CHECK: {overdueActiveCount}{" "}
            {overdueActiveCount === 1 ? "sleeping child is" : "sleeping children are"} overdue
            a physical check right now.
          </span>
        </div>
      )}

      {/* Active Sleeping Children Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {activeSessions.length === 0 ? (
          <p className="text-sm text-stone-500">No children asleep right now.</p>
        ) : (
          activeSessions.map(({ log: sl, analysis }) => (
            <div
              key={sl.id}
              className={
                "rounded-xl border p-3.5 flex flex-col justify-between gap-3 " +
                (analysis.isOverdueNow
                  ? "border-2 border-[#B42318] bg-red-50"
                  : "border-amber-200 bg-amber-50/70")
              }
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-900">
                    {sl.child_label || "Child"}
                  </p>
                  <span
                    className={
                      "text-[11px] font-semibold px-2 py-0.5 rounded-full " +
                      (analysis.isOverdueNow
                        ? "bg-[#B42318] text-white"
                        : "bg-amber-200 text-amber-950")
                    }
                  >
                    {analysis.isOverdueNow
                      ? `OVERDUE (${analysis.minutesSinceLastCheck}m)`
                      : `Asleep ${analysis.totalDurationMinutes}m`}
                  </span>
                </div>

                <p className="text-xs text-stone-600">
                  {sl.cot_identifier || "Cot"} · Started {formatSleepDateTimeUK(sl.started_at)} ·
                  Policy: {analysis.intervalMinutes}m
                </p>

                <p
                  className={
                    "text-xs font-medium " +
                    (analysis.isOverdueNow ? "text-[#B42318]" : "text-stone-700")
                  }
                >
                  {analysis.checkCount > 0
                    ? `Last checked ${analysis.minutesSinceLastCheck} min ago (${analysis.checkCount} ${
                        analysis.checkCount === 1 ? "check" : "checks"
                      } logged)`
                    : `Awaiting first check (${analysis.totalDurationMinutes} min elapsed)`}
                </p>

                {analysis.missedIntervalsCount > 0 && !analysis.isOverdueNow && (
                  <p className="text-xs font-semibold text-amber-900">
                    Earlier gap: {analysis.longestGapMinutes}m ({analysis.missedIntervalsCount} missed)
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openCheckModal(sl)}
                  className={
                    "min-h-[44px] flex-1 px-3 rounded-lg text-white text-xs font-semibold " +
                    (analysis.isOverdueNow
                      ? "bg-[#B42318] hover:bg-red-800"
                      : "bg-[#B54708] hover:bg-amber-800")
                  }
                >
                  Log check
                </button>
                <button
                  type="button"
                  onClick={() => handleEndSleep(sl)}
                  className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium hover:bg-stone-50"
                >
                  Woke up
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sleep Sessions History with Gap & Missed-Check Flags (Paged) */}
      <PagedHistoryPanel
        embedded={true}
        title="Recent Sleep Sessions & Gap Audit"
        table="sleep_logs"
        settingId={profile?.setting_id}
        orderColumn="started_at"
        dateColumn="started_at"
        pageSize={15}
        refreshKey={`${sleepLogs.length}:${sleepLogs.filter((s) => s.ended_at).length}:${sleepChecks.length}:${sleepLogs[0]?.id || ""}`}
        supabaseUrl={supabaseUrl}
        supabaseAnonKey={supabaseAnonKey}
        accessToken={accessToken}
        fetchImpl={fetchImpl}
        fallbackRows={sleepLogs}
        emptyMessage="No sleep sessions recorded yet."
        headerActions={
          flaggedHistoryCount > 0 ? (
            <button
              type="button"
              onClick={() => setOnlyFlaggedHistory((v) => !v)}
              className={
                "min-h-[40px] px-3 rounded-lg text-xs font-semibold border transition-colors " +
                (onlyFlaggedHistory
                  ? "bg-[#B42318] text-white border-[#B42318]"
                  : "bg-red-50 text-red-900 border-red-200 hover:bg-red-100")
              }
            >
              {onlyFlaggedHistory
                ? `Showing flagged (${flaggedHistoryCount}) · Show all`
                : `Filter flagged (${flaggedHistoryCount})`}
            </button>
          ) : null
        }
        renderContent={(pageRows) => {
          const items = pageRows
            .map((sl) => ({
              log: sl,
              analysis: analyzeSleepSession(
                sl,
                checksBySleepId[sl.id] || [],
                sleepCheckIntervalMin,
                nowMs
              ),
            }))
            .filter((item) => (!onlyFlaggedHistory ? true : item.analysis.isFlagged));

          if (items.length === 0) {
            return <p className="text-xs text-stone-500">No sleep sessions on this page match this filter.</p>;
          }

          return (
            <div className="space-y-2">
              {items.map(({ log: sl, analysis }) => {
                const isExpanded = expandedSleepId === sl.id;
                return (
                  <div
                    key={sl.id}
                    className={
                      "rounded-xl border p-3 text-xs space-y-2 " +
                      (analysis.isFlagged
                        ? "border-red-300 bg-red-50/40"
                        : "border-stone-200 bg-white")
                    }
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div>
                          <span className="font-semibold text-stone-900">
                            {sl.child_label || "Child"}
                          </span>
                          <span className="text-stone-500">
                            {" "}
                            · {sl.cot_identifier || "Cot"} · Started{" "}
                            {formatSleepDateTimeUK(sl.started_at || sl.created_at)}
                          </span>
                          {sl.ended_at && (
                            <span className="text-stone-500">
                              {" "}
                              · Ended {formatSleepTimeUK(sl.ended_at)} ({analysis.totalDurationMinutes}m)
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                            Policy: {analysis.intervalMinutes}m
                          </span>

                          {analysis.usingCurrentPolicyFallback && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 font-medium">
                              Using current policy interval
                            </span>
                          )}

                          {analysis.noChecksRecorded ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#B42318] text-white font-semibold">
                              No checks recorded ({analysis.totalDurationMinutes}m sleep)
                            </span>
                          ) : analysis.missedIntervalsCount > 0 ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-900 border border-red-300 font-semibold">
                              Missed checks: {analysis.missedIntervalsCount} · Longest gap:{" "}
                              {analysis.longestGapMinutes}m
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                              Within policy (longest gap {analysis.longestGapMinutes}m)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={
                            "px-2 py-0.5 rounded-full font-medium " +
                            (analysis.isActive
                              ? "bg-amber-100 text-amber-900"
                              : "bg-stone-100 text-stone-700")
                          }
                        >
                          {analysis.isActive ? "Asleep" : "Completed"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedSleepId(isExpanded ? null : sl.id)}
                          className="min-h-[36px] px-2 text-[#0B5D44] font-semibold underline"
                        >
                          {isExpanded ? "Hide" : `Checks (${analysis.checkCount})`}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-stone-200 pt-2 space-y-1.5">
                        {analysis.sortedChecks.length === 0 ? (
                          <p className="text-stone-600">
                            {analysis.noChecksRecorded
                              ? `No checks were recorded during this ${analysis.totalDurationMinutes}-minute sleep (policy: every ${analysis.intervalMinutes}m).`
                              : `No checks needed — session lasted ${analysis.totalDurationMinutes}m (within ${analysis.intervalMinutes}m policy).`}
                          </p>
                        ) : (
                          <>
                            {analysis.sortedChecks.map((chk) => (
                              <div
                                key={chk.id}
                                className={
                                  "rounded-lg p-2 flex flex-wrap items-center justify-between gap-2 " +
                                  (chk.wasGapMissed
                                    ? "bg-red-100/70 border border-red-200 text-red-950"
                                    : "bg-stone-50 text-stone-800")
                                }
                              >
                                <span>
                                  <strong>{formatSleepDateTimeUK(chk.checked_at)}</strong> ·{" "}
                                  {chk.position} · Breathing{" "}
                                  {chk.breathing_normal ? "normal" : "CONCERN"}
                                  {chk.adult_in_room_confirmed ? " · Adult in room ✓" : ""}
                                  {chk.cot_empty_confirmed ? " · Clear cot ✓" : ""}
                                  {chk.notes ? ` · ${chk.notes}` : ""}
                                </span>
                                <span
                                  className={
                                    "font-semibold " +
                                    (chk.wasGapMissed ? "text-[#B42318]" : "text-stone-500")
                                  }
                                >
                                  +{chk.gapFromPreviousMinutes}m gap
                                  {chk.wasGapMissed ? " (OVER POLICY)" : ""}
                                </span>
                              </div>
                            ))}
                            {!analysis.isActive && analysis.gaps.length > 0 && (
                              <p className="text-[11px] text-stone-500 pt-0.5">
                                Final gap to wake-up:{" "}
                                <strong>
                                  {analysis.gaps[analysis.gaps.length - 1].minutes}m
                                </strong>
                                {analysis.gaps[analysis.gaps.length - 1].isMissed
                                  ? " (over policy interval)"
                                  : " (within policy)"}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        }}
      />

      {/* Log Safer Sleep Check Modal (Quick-Tap Chips + Optional Note) */}
      {checkTarget && (() => {
        const scChild = (childrenRoster || []).find((c) => c.id === checkTarget.child_id);
        const scAgeMonths = calculateAgeInMonths(scChild?.date_of_birth);
        const requireAdultInRoom =
          scAgeMonths !== null &&
          scAgeMonths < ENGLAND_EYFS_2026.thresholds.sleepUnder6mAdultInRoomMaxMonths;
        const requireClearCot =
          scAgeMonths !== null &&
          scAgeMonths <= ENGLAND_EYFS_2026.thresholds.sleepClearCotMaxMonths;

        return (
          <div
            className="fixed inset-0 bg-black/45 flex items-center justify-center p-4 z-50"
            role="dialog"
            aria-modal="true"
            aria-label={`Log safer sleep check for ${checkTarget.child_label || "Child"}`}
          >
            <form
              onSubmit={handleLogCheck}
              className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div>
                <h2 className="text-base font-semibold text-stone-900">
                  Log safer sleep check — {checkTarget.child_label || "Child"}
                </h2>
                <p className="text-xs text-stone-500">
                  {checkTarget.cot_identifier || "Cot"}
                  {scAgeMonths !== null ? ` · Age: ${scAgeMonths} months` : ""}
                </p>
              </div>

              <div>
                <label htmlFor="sc-pos" className="block text-xs font-medium mb-1">
                  Sleep position
                </label>
                <select
                  id="sc-pos"
                  value={checkForm.position}
                  onChange={(e) => setCheckForm({ ...checkForm, position: e.target.value })}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                >
                  <option value="Back">Back</option>
                  <option value="Side">Side</option>
                  <option value="Front – repositioned">Front – repositioned</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2.5 min-h-[40px] text-sm">
                  <input
                    type="checkbox"
                    checked={checkForm.breathingNormal}
                    onChange={(e) =>
                      setCheckForm({ ...checkForm, breathingNormal: e.target.checked })
                    }
                  />
                  Breathing normal (visually checked)
                </label>
                <label className="flex items-center gap-2.5 min-h-[40px] text-sm">
                  <input
                    type="checkbox"
                    checked={checkForm.adultInRoomConfirmed}
                    onChange={(e) =>
                      setCheckForm({ ...checkForm, adultInRoomConfirmed: e.target.checked })
                    }
                  />
                  Adult in room confirmed{" "}
                  {requireAdultInRoom ? "(REQUIRED — under 6m)" : "(required under 6m)"}
                </label>
                <label className="flex items-center gap-2.5 min-h-[40px] text-sm">
                  <input
                    type="checkbox"
                    checked={checkForm.cotEmptyConfirmed}
                    onChange={(e) =>
                      setCheckForm({ ...checkForm, cotEmptyConfirmed: e.target.checked })
                    }
                  />
                  Cot empty / clear cot confirmed{" "}
                  {requireClearCot ? "(REQUIRED — 12m & under)" : "(required 12m & under)"}
                </label>
              </div>

              {/* Quick-tap chips (reducing floor typing) */}
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-stone-700">
                  Quick observations (optional — tap to add)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SLEEP_NOTE_CHIPS.map((chip) => {
                    const active = checkForm.selectedChips.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleNoteChip(chip)}
                        className={
                          "min-h-[38px] px-3 rounded-full text-xs font-medium border transition-colors " +
                          (active
                            ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                            : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                        }
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="sc-notes" className="block text-xs font-medium mb-1">
                  Additional note (optional)
                </label>
                <input
                  id="sc-notes"
                  value={checkForm.extraNote}
                  onChange={(e) => setCheckForm({ ...checkForm, extraNote: e.target.value })}
                  placeholder="Only if something extra to record..."
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckTarget(null)}
                  className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={checkBusy}
                  className="min-h-[44px] px-4 rounded-lg bg-[#B54708] text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-50"
                >
                  {checkBusy ? "Saving..." : "Save check"}
                </button>
              </div>
            </form>
          </div>
        );
      })()}
    </section>
  );
}
