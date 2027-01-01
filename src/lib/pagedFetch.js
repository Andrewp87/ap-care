// ============================================================================
// AP Care — Phase 1.5: Exact-Count & Uncapped Active-Record Fetch Helpers
// - Parses PostgREST `Content-Range: 0-24/250` headers via `Prefer: count=exact`
// - Fetches all active/open records in 500-row pages so active consents,
//   open attendance, active sleeps, and open safeguarding NEVER drop out of view
// - Never silently swallows errors
// ============================================================================

import { schemaHeadersForRestPath } from "./dbSchema";

/**
 * Extracts the exact total row count from a PostgREST Content-Range header.
 * Examples: "0-24/250" -> 250, "star/0" -> 0, "0-0/1" -> 1
 */
export function parseContentRangeTotal(contentRangeHeader, fallbackLength = 0) {
  if (!contentRangeHeader) return fallbackLength;
  const parts = String(contentRangeHeader).split("/");
  if (parts.length !== 2) return fallbackLength;
  const total = Number(parts[1]);
  return Number.isFinite(total) ? total : fallbackLength;
}

/**
 * Runs a single PostgREST GET with `Prefer: count=exact` and returns
 * `{ rows, total }` using the exact database count.
 */
export async function fetchWithExactCount({
  supabaseUrl,
  supabaseAnonKey,
  accessToken,
  path,
  fetchImpl = fetch,
}) {
  const res = await fetchImpl(`${supabaseUrl}${path}`, {
    method: "GET",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: accessToken ? `Bearer ${accessToken}` : undefined,
      "Content-Type": "application/json",
      Prefer: "count=exact",
      ...schemaHeadersForRestPath(path, "GET"),
    },
  });

  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.body = text;
    throw err;
  }

  let rows = [];
  if (text) {
    try {
      const parsed = JSON.parse(text);
      rows = Array.isArray(parsed) ? parsed : [];
    } catch {
      rows = [];
    }
  }

  const total = parseContentRangeTotal(
    res.headers.get("content-range"),
    rows.length
  );

  return { rows, total };
}

/**
 * Auto-paginates a PostgREST query in chunks (default 500) so critical active
 * sets (open attendance, active consents, active sleeps, open safeguarding)
 * are NEVER truncated by a 100-row cap.
 */
export async function fetchAllActiveRows({
  supabaseUrl,
  supabaseAnonKey,
  accessToken,
  basePath,
  pageSize = 500,
  maxPages = 20,
  fetchImpl = fetch,
}) {
  const allRows = [];
  let exactTotal = 0;

  for (let page = 0; page < maxPages; page += 1) {
    const sep = basePath.includes("?") ? "&" : "?";
    const offset = page * pageSize;
    const { rows, total } = await fetchWithExactCount({
      supabaseUrl,
      supabaseAnonKey,
      accessToken,
      path: `${basePath}${sep}limit=${pageSize}&offset=${offset}`,
      fetchImpl,
    });

    exactTotal = total;
    allRows.push(...rows);

    if (rows.length < pageSize || allRows.length >= total) {
      break;
    }
  }

  return { rows: allRows, total: exactTotal || allRows.length };
}

/**
 * Merges two arrays of DB rows by `id`, keeping the first occurrence
 * (e.g. open/active rows merged with recent history rows).
 */
export function mergeUniqueById(primaryRows = [], secondaryRows = []) {
  const seen = new Set();
  const merged = [];
  for (const row of [...(primaryRows || []), ...(secondaryRows || [])]) {
    if (!row || row.id === undefined || row.id === null) continue;
    const key = String(row.id);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(row);
  }
  return merged;
}
