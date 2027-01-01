// ============================================================================
// AP Care — Auto-Saved Local Draft Hook (Beats Famly's lost-form complaint)
// - Automatically saves form state to localStorage with a short debounce
// - Restores unsaved drafts seamlessly after tablet PIN lock, screen timeout,
//   or accidental tab refresh
// - Scopes draft keys by user/setting so shared tablets never leak one
//   practitioner's Safeguarding or Accident draft to another user
// - Safe in private/incognito browsers where localStorage may throw
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";

function readStorage(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeStorage(key) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

// Filled in by the app, not the user, so they do not make a blank form a draft.
const AUTO_FILLED = new Set([
  "_key",
  "date",
  "accidentTime",
  "parentInformedDate",
  "parentInformedTime",
  "completedDate",
  "validFrom",
]);
const userContent = (value) =>
  JSON.stringify(value, (key, val) => (AUTO_FILLED.has(key) ? undefined : val));

/**
 * Checks whether a draft object contains any meaningful user-entered content
 * compared to the initial blank state.
 */
function hasMeaningfulContent(current, initial) {
  if (current === initial) return false;
  try {
    return userContent(current) !== userContent(initial);
  } catch {
    return false;
  }
}

/**
 * useLocalDraft(draftKey, initialState, options)
 *
 * Returns:
 *   - value / setValue : drop-in replacement for React useState
 *   - clearDraft()     : clears saved draft from localStorage & resets state
 *   - hasDraft         : true when a non-empty draft is stored locally
 *   - restoredFromDraft: true if an existing draft was loaded on mount
 *   - lastSavedAt      : ISO timestamp of the latest local auto-save
 */
export function useLocalDraft(
  draftKey,
  initialState,
  { debounceMs = 450, enabled = true } = {}
) {
  const initialRef = useRef(initialState);

  const [state, setState] = useState(() => {
    if (!enabled || !draftKey) return initialState;
    const saved = readStorage(draftKey);
    if (saved && saved.data !== undefined && saved.data !== null) {
      return saved.data;
    }
    return initialState;
  });

  const [restoredFromDraft, setRestoredFromDraft] = useState(() => {
    if (!enabled || !draftKey) return false;
    const saved = readStorage(draftKey);
    return Boolean(saved && saved.data && hasMeaningfulContent(saved.data, initialState));
  });

  const [lastSavedAt, setLastSavedAt] = useState(() => {
    if (!enabled || !draftKey) return null;
    const saved = readStorage(draftKey);
    return saved?.savedAt || null;
  });

  // The key only becomes usable once the user's profile has loaded, which is after the first
  // render. Load that user's saved draft at that point.
  const loadedKeyRef = useRef(enabled && draftKey ? draftKey : null);
  const skipNextSaveRef = useRef(true);

  useEffect(() => {
    if (!enabled || !draftKey || loadedKeyRef.current === draftKey) return;
    loadedKeyRef.current = draftKey;
    skipNextSaveRef.current = true;
    const saved = readStorage(draftKey);
    const usable = Boolean(
      saved && saved.data && hasMeaningfulContent(saved.data, initialRef.current)
    );
    setState(usable ? saved.data : initialRef.current);
    setRestoredFromDraft(usable);
    setLastSavedAt(usable ? saved.savedAt || null : null);
  }, [draftKey, enabled]);

  useEffect(() => {
    if (!enabled || !draftKey || loadedKeyRef.current !== draftKey) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (hasMeaningfulContent(state, initialRef.current)) {
        const nowIso = new Date().toISOString();
        const ok = writeStorage(draftKey, { data: state, savedAt: nowIso });
        if (ok) {
          setLastSavedAt(nowIso);
        }
      } else {
        removeStorage(draftKey);
        setLastSavedAt(null);
        setRestoredFromDraft(false);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [draftKey, state, debounceMs, enabled]);

  const clearDraft = useCallback(
    (nextState = initialRef.current) => {
      if (draftKey) removeStorage(draftKey);
      setRestoredFromDraft(false);
      setLastSavedAt(null);
      setState(nextState);
    },
    [draftKey]
  );

  const hasDraft = Boolean(lastSavedAt);

  return {
    value: state,
    setValue: setState,
    clearDraft,
    hasDraft,
    restoredFromDraft,
    lastSavedAt,
  };
}

/**
 * Helper to build a user-scoped draft key so shared tablets never leak drafts
 * between different signed-in practitioners.
 */
export function makeDraftKey(formName, profile) {
  const userId = profile?.id || "anon";
  const settingId = profile?.setting_id || "default";
  return `apcare_draft:${settingId}:${userId}:${formName}`;
}

/**
 * useAutoSave(draftKey, state, setState, initialState, options)
 *
 * Ultra-simple 1-line alternative to swapping useState:
 * Keeps your existing `const [form, setForm] = useState(...)` untouched!
 * Automatically restores any saved draft on mount, saves changes with a short
 * debounce, and returns a `clearDraft()` function to call after submit.
 */
export function useAutoSave(
  draftKey,
  state,
  setState,
  initialState,
  { debounceMs = 450, enabled = true } = {}
) {
  const initialRef = useRef(initialState);
  const restoredRef = useRef(false);

  // Restore once when enabled and draftKey is ready
  useEffect(() => {
    if (!enabled || !draftKey || restoredRef.current) return;
    restoredRef.current = true;
    const saved = readStorage(draftKey);
    if (saved && saved.data !== undefined && saved.data !== null) {
      if (hasMeaningfulContent(saved.data, initialRef.current)) {
        setState(saved.data);
      }
    }
  }, [draftKey, enabled, setState]);

  // Auto-save whenever state changes
  useEffect(() => {
    if (!enabled || !draftKey || !restoredRef.current) return;
    const timer = setTimeout(() => {
      if (hasMeaningfulContent(state, initialRef.current)) {
        writeStorage(draftKey, { data: state, savedAt: new Date().toISOString() });
      } else {
        removeStorage(draftKey);
      }
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [draftKey, state, debounceMs, enabled]);

  return useCallback(() => {
    if (draftKey) removeStorage(draftKey);
  }, [draftKey]);
}

export default useLocalDraft;
