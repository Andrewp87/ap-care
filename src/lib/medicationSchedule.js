// Medication due-time slot matching (Part 3.5).
// Matches each non-voided dose given today to a specific scheduled due slot
// within a realistic window (at most 60 minutes early), so an early 09:15 dose
// never clears a later 13:00 reminder.

export function parseTimeToMinutes(str) {
  const m = String(str || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function toUkMinutes(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const h = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
    return (h === 24 ? 0 : h) * 60 + m;
  } catch {
    return d.getHours() * 60 + d.getMinutes();
  }
}

/**
 * Given sorted scheduled slots [{ label, mins }] and today's dose timestamps (in UK minutes),
 * returns the first unmatched slot that is due now or within 30 minutes (slot.mins <= nowMin + 30).
 */
export function findNextDueSlot(parsedSlots, givenMinutesList, nowMin, earlyToleranceMins = 60) {
  const slots = (parsedSlots || [])
    .filter((s) => s && typeof s.mins === "number")
    .sort((a, b) => a.mins - b.mins);
  if (slots.length === 0) return null;

  const matched = new Set();
  const sortedGiven = (givenMinutesList || [])
    .filter((m) => typeof m === "number" && !Number.isNaN(m))
    .sort((a, b) => a - b);

  for (const logMin of sortedGiven) {
    // Match this dose to the earliest unmatched slot that isn't more than `earlyToleranceMins` in the future.
    let bestIdx = -1;
    let bestDiff = Infinity;
    for (let i = 0; i < slots.length; i += 1) {
      if (matched.has(i)) continue;
      if (logMin < slots[i].mins - earlyToleranceMins) continue;
      const diff = Math.abs(logMin - slots[i].mins);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      matched.add(bestIdx);
    }
  }

  for (let i = 0; i < slots.length; i += 1) {
    if (matched.has(i)) continue;
    if (slots[i].mins <= nowMin + 30) {
      return slots[i];
    }
  }
  return null;
}
