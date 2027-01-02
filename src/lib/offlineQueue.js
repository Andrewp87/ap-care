// ============================================================================
// Sapling by AP Care — Floor Offline Queue (Poor Wi-Fi Resilience)
// - Queues floor writes locally in localStorage (scoped by setting_id) when
//   a tablet loses Wi-Fi in baby rooms or gardens:
//     * Child sign-in & sign-out
//     * Sleep start, sleep check & sleep end
//     * Daily care logs (nappy, meal, drink, mood)
// - Replays strictly FIFO on reconnect; never silently discards failed items.
// ============================================================================

const QUEUE_PREFIX = "apcare_floor_offline_queue_v1:";

export function makeOfflineActionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `off-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isOfflineNetworkError(err) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  if (!err) return false;
  if (err instanceof TypeError) return true;
  const msg = String(err?.message || "").toLowerCase();
  if (msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("load failed")) {
    return true;
  }
  const status = Number(err.status || 0);
  return status === 0 || status >= 502;
}

export function loadOfflineQueue(settingId) {
  if (!settingId || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${QUEUE_PREFIX}${settingId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineQueue(settingId, items) {
  if (!settingId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${QUEUE_PREFIX}${settingId}`,
      JSON.stringify(Array.isArray(items) ? items : [])
    );
  } catch {
    // ignore storage quota / private mode issues
  }
}

export function enqueueOfflineAction(settingId, action) {
  const existing = loadOfflineQueue(settingId);
  const entry = {
    id: makeOfflineActionId(),
    queuedAt: new Date().toISOString(),
    kind: action.kind,
    label: action.label || "Floor update",
    path: action.path,
    method: action.method || "POST",
    headers: action.headers || {},
    body: action.body || null,
    meta: action.meta || {},
    status: "pending", // pending | failed
    lastError: "",
  };
  const next = [...existing, entry];
  saveOfflineQueue(settingId, next);
  return { entry, queue: next };
}

export function removeOfflineAction(settingId, actionId) {
  const existing = loadOfflineQueue(settingId);
  const next = existing.filter((item) => item.id !== actionId);
  saveOfflineQueue(settingId, next);
  return next;
}

export async function flushOfflineQueue({
  settingId,
  supabaseFetch,
  onItemSynced = null,
}) {
  if (!settingId || !supabaseFetch) {
    return { synced: 0, failed: 0, remaining: [] };
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { synced: 0, failed: 0, remaining: loadOfflineQueue(settingId) };
  }

  const queue = loadOfflineQueue(settingId);
  if (queue.length === 0) {
    return { synced: 0, failed: 0, remaining: [] };
  }

  const remaining = [];
  let synced = 0;
  let failed = 0;
  let networkDropped = false;

  for (const item of queue) {
    if (networkDropped) {
      remaining.push(item);
      continue;
    }
    try {
      const result = await supabaseFetch(item.path, {
        method: item.method || "POST",
        headers: item.headers || {},
        body: item.body != null ? (typeof item.body === "string" ? item.body : JSON.stringify(item.body)) : undefined,
      });
      synced += 1;
      onItemSynced?.(item, result);
    } catch (err) {
      if (isOfflineNetworkError(err)) {
        networkDropped = true;
        remaining.push({ ...item, status: "pending", lastError: "" });
      } else {
        failed += 1;
        remaining.push({
          ...item,
          status: "failed",
          lastError: String(err?.body || err?.message || "Server rejected this update."),
        });
      }
    }
  }

  saveOfflineQueue(settingId, remaining);
  return { synced, failed, remaining };
}
