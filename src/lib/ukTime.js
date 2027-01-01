// UK (Europe/London) calendar day boundary helpers handling GMT (+00:00) and BST (+01:00) accurately.

function londonOffsetMsAt(utcMs) {
  const d = new Date(utcMs);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const h = get("hour") === 24 ? 0 : get("hour");
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), h, get("minute"), get("second"));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

function londonLocalToUtcIso(year, month, day, hour, minute, second, ms) {
  const naiveUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  // Two-pass fixed-point iteration handles DST spring-forward/fall-back transitions cleanly.
  let guess = naiveUtc - londonOffsetMsAt(naiveUtc);
  guess = naiveUtc - londonOffsetMsAt(guess);
  return new Date(guess + ms).toISOString();
}

export function ukDayStartUtcIso(dateStr) {
  const m = String(dateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return `${dateStr}T00:00:00.000Z`;
  return londonLocalToUtcIso(Number(m[1]), Number(m[2]), Number(m[3]), 0, 0, 0, 0);
}

export function ukDayEndUtcIso(dateStr) {
  const m = String(dateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return `${dateStr}T23:59:59.999Z`;
  return londonLocalToUtcIso(Number(m[1]), Number(m[2]), Number(m[3]), 23, 59, 59, 999);
}
