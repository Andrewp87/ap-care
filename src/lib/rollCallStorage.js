// Offline-first storage & helpers for Fire Roll Call (Part 3.2).
// Saves active and pending-sync roll calls locally on the device first,
// scoped by setting_id, so staff can start, tick, refresh, and end with
// the network off and sync exactly once when online.

const STORAGE_PREFIX = "apcare_rollcall_v1:";

export function makeRollCallId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function emptyStore() {
  return { active: null, pendingSync: [], syncedIds: [] };
}

export function loadRollCallStore(settingId) {
  if (!settingId || typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${settingId}`);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    return {
      active: parsed && typeof parsed.active === "object" ? parsed.active : null,
      pendingSync: Array.isArray(parsed?.pendingSync) ? parsed.pendingSync : [],
      syncedIds: Array.isArray(parsed?.syncedIds) ? parsed.syncedIds.slice(-50) : [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveRollCallStore(settingId, store) {
  if (!settingId || typeof window === "undefined") return;
  try {
    const clean = {
      active: store?.active || null,
      pendingSync: Array.isArray(store?.pendingSync) ? store.pendingSync : [],
      syncedIds: Array.isArray(store?.syncedIds) ? store.syncedIds.slice(-50) : [],
    };
    window.localStorage.setItem(`${STORAGE_PREFIX}${settingId}`, JSON.stringify(clean));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function getUnaccountedSummary(childEntries, staffEntries, visitorEntries, childrenRoster = []) {
  const children = (Array.isArray(childEntries) ? childEntries : [])
    .filter((e) => !e.accounted_at)
    .map((e) => {
      const c = (childrenRoster || []).find((x) => x.id === e.child_id);
      return {
        id: e.child_id,
        name: c ? `${c.first_name} ${c.last_name}`.trim() : e.name || "Child",
      };
    });

  const staff = (Array.isArray(staffEntries) ? staffEntries : [])
    .filter((s) => !s.accounted)
    .map((s) => ({
      id: s.staff_id,
      name: s.name || "Unknown staff member",
    }));

  const visitors = (Array.isArray(visitorEntries) ? visitorEntries : [])
    .filter((v) => !v.accounted)
    .map((v, idx) => ({
      id: `v-${idx}-${v.name}`,
      name: v.name || "Visitor",
    }));

  return {
    children,
    staff,
    visitors,
    total: children.length + staff.length + visitors.length,
  };
}

export function buildSyncPayload(snapshot) {
  const rc = snapshot?.rollCall || {};
  return {
    p_id: rc.id,
    p_is_drill: Boolean(rc.is_drill),
    p_started_at: rc.started_at || rc.created_at || new Date().toISOString(),
    p_ended_at: rc.ended_at || null,
    p_child_entries: (snapshot?.childEntries || []).map((e) => ({
      child_id: e.child_id,
      accounted_at: e.accounted_at || null,
    })),
    p_staff_entries: (snapshot?.staffEntries || []).map((s) => ({
      staff_id: s.staff_id,
      name: s.name || "Unknown staff member",
      accounted: Boolean(s.accounted),
    })),
    p_visitor_entries: (snapshot?.visitorEntries || []).map((v) => ({
      name: v.name || "Visitor",
      accounted: Boolean(v.accounted),
    })),
    p_early_end_reason: snapshot?.earlyEndReason || rc.early_end_reason || null,
  };
}

export function isTransientOfflineError(err) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  if (!err) return false;
  if (err instanceof TypeError) return true;
  const status = Number(err.status || 0);
  return status === 0 || status >= 500 || status === 429;
}
