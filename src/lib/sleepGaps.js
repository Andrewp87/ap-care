// ============================================================================
// AP Care — Phase 1.3: Pure Safer Sleep Gap & Missed-Check Analyzer
// Evaluates started_at -> checks -> ended_at (or nowMs if active) against
// the session's snapshotted policy_interval_minutes (or current setting policy
// for older rows where policy_interval_minutes is NULL).
// ============================================================================

import ENGLAND_EYFS_2026 from "../config/compliance/englandEyfs2026";

function parseTimestampMs(value) {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Formats a UK Europe/London date-time string: "30 Dec 2026, 10:34"
 */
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

/**
 * Formats a UK Europe/London clock time: "10:34"
 */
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

/**
 * Pure analysis of a single sleep_logs row and its associated sleep_checks.
 *
 * Rules:
 *  - Uses sleepLog.policy_interval_minutes when recorded on the session so
 *    later setting changes never rewrite historical flags.
 *  - Falls back to currentSettingIntervalMinutes for legacy NULL rows and sets
 *    usingCurrentPolicyFallback = true so the UI labels it clearly.
 *  - A session longer than the policy interval with 0 checks is flagged as
 *    "No checks recorded".
 *  - A session shorter than or equal to the policy interval with 0 checks is
 *    NOT flagged as missed.
 *  - For completed gaps: any gap strictly > intervalMinutes counts missed
 *    intervals via Math.floor((gap - 1) / intervalMinutes).
 *  - For active sessions: overdue turns true immediately when elapsed minutes
 *    since the last check (or start) >= intervalMinutes.
 */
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

  // Sort checks chronologically ascending and attach elapsed gap from previous point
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

  // Final segment from last check (or start) to end (or now if active)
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
