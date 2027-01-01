import React, { useEffect, useState } from "react";
import BRAND from "../config/brand";

const LEGACY_PIN_STORAGE_PREFIX = "apcare_staff_pin_hash_v1_";

export function clearLegacyLocalPin(userId) {
  if (!userId || typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_PIN_STORAGE_PREFIX + userId);
  } catch {
    // ignore storage errors
  }
}

function formatUkTime(isoValue) {
  if (!isoValue) return "";
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return "";
  }
}

export default function StaffPinLock({
  userId,
  staffName,
  settingName,
  supabaseFetch,
  onUnlock,
  onVerifyPassword,
  onFullLogout,
}) {
  const [mode, setMode] = useState("loading"); // "loading" | "setup" | "unlock"
  const [password, setPassword] = useState("");
  const [pin1, setPin1] = useState("");
  const [pin2, setPin2] = useState("");
  const [lockedUntil, setLockedUntil] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    clearLegacyLocalPin(userId);
    let cancelled = false;
    (async () => {
      if (typeof supabaseFetch !== "function") {
        if (!cancelled) setMode("setup");
        return;
      }
      try {
        const res = await supabaseFetch("/rest/v1/rpc/get_staff_lock_pin_status", {
          method: "POST",
          body: JSON.stringify({}),
        });
        if (cancelled) return;
        if (res && res.has_pin) {
          setMode("unlock");
          if (res.locked_out && res.locked_until) {
            setLockedUntil(res.locked_until);
          }
        } else {
          setMode("setup");
        }
      } catch {
        if (!cancelled) {
          setMode("unlock");
          setError("Could not reach the server to check lock PIN status. Check Wi-Fi or sign out.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, supabaseFetch]);

  const handleSetupPin = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4,6}$/.test(pin1)) {
      setError("Enter a 4 to 6 digit numeric PIN.");
      return;
    }
    if (pin1 !== pin2) {
      setError("PINs do not match. Try again.");
      return;
    }
    setBusy(true);
    try {
      let passwordOk;
      try {
        passwordOk = await onVerifyPassword(password);
      } catch {
        setError("Your password could not be checked. Setting a PIN needs Wi-Fi.");
        return;
      }
      setPassword("");
      if (!passwordOk) {
        setError("Password not recognised. You need your password to set a PIN.");
        return;
      }
      await supabaseFetch("/rest/v1/rpc/set_staff_lock_pin", {
        method: "POST",
        body: JSON.stringify({ p_pin: pin1 }),
      });
      setPin1("");
      setPin2("");
      setLockedUntil(null);
      setMode("unlock");
    } catch (err) {
      setError(err?.message || "Could not save PIN on the server. Check Wi-Fi and try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4,6}$/.test(pin1)) {
      setError("Enter your 4 to 6 digit staff PIN.");
      return;
    }
    setBusy(true);
    try {
      const res = await supabaseFetch("/rest/v1/rpc/verify_staff_lock_pin", {
        method: "POST",
        body: JSON.stringify({ p_pin: pin1 }),
      });
      setPin1("");
      if (res && res.ok) {
        setLockedUntil(null);
        onUnlock();
        return;
      }
      if (res && res.has_pin === false) {
        setMode("setup");
        setError("No staff PIN is set on the server yet. Set one below.");
        return;
      }
      if (res && res.locked_out) {
        setLockedUntil(res.locked_until || null);
        const untilStr = formatUkTime(res.locked_until);
        setError(
          untilStr
            ? `Too many incorrect PIN attempts. PIN unlock is locked until ${untilStr}. You can still sign out and use your password.`
            : "Too many incorrect PIN attempts. PIN unlock is temporarily locked. You can sign out and use your password."
        );
        return;
      }
      const rem = typeof res?.remaining_attempts === "number" ? res.remaining_attempts : null;
      setError(
        rem !== null
          ? `Incorrect PIN (${rem} ${rem === 1 ? "attempt" : "attempts"} left before temporary lockout).`
          : "Incorrect PIN. Try again."
      );
    } catch (err) {
      setError(err?.message || "Could not verify PIN on the server. Check Wi-Fi or sign out.");
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPin = async () => {
    setBusy(true);
    try {
      if (typeof supabaseFetch === "function") {
        await supabaseFetch("/rest/v1/rpc/clear_staff_lock_pin", {
          method: "POST",
          body: JSON.stringify({}),
        }).catch(() => {});
      }
    } finally {
      setBusy(false);
      clearLegacyLocalPin(userId);
      onFullLogout("PIN cleared. Sign in with your password to set a new PIN.");
    }
  };

  const isLockedOut = Boolean(lockedUntil && new Date(lockedUntil).getTime() > Date.now());

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
      <style>{".pin-masked { -webkit-text-security: disc; }"}</style>
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm shrink-0">
            {BRAND.mark}
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">
              {mode === "setup" ? "Set Quick-Unlock PIN" : "Screen Locked"}
            </h1>
            <p className="text-xs text-stone-500">
              {settingName || BRAND.name} · {staffName || "Staff"}
            </p>
          </div>
        </div>

        {mode === "loading" ? (
          <p className="text-xs text-stone-500 py-4 text-center">
            Checking lock screen status…
          </p>
        ) : mode === "setup" ? (
          <form onSubmit={handleSetupPin} className="space-y-4">
            <p className="text-xs text-stone-600">
              Set a 4 to 6 digit PIN stored securely on the server so you can unlock after locking
              or a 5-minute idle timeout. No child records are loaded while locked.
            </p>
            <div>
              <label htmlFor="staff-password" className="block text-xs font-medium mb-1">
                Your password
              </label>
              <input
                id="staff-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="staff-pin-1" className="block text-xs font-medium mb-1">
                New PIN (4–6 digits)
              </label>
              <input
                id="staff-pin-1"
                name="staff-quick-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                maxLength={6}
                autoComplete="one-time-code"
                autoFocus
                required
                value={pin1}
                onChange={(e) => setPin1(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="pin-masked w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-lg tracking-widest text-center"
              />
            </div>
            <div>
              <label htmlFor="staff-pin-2" className="block text-xs font-medium mb-1">
                Confirm PIN
              </label>
              <input
                id="staff-pin-2"
                name="staff-quick-pin-confirm"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                maxLength={6}
                autoComplete="one-time-code"
                required
                value={pin2}
                onChange={(e) => setPin2(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="pin-masked w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-lg tracking-widest text-center"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
            >
              {busy ? "Saving PIN..." : "Save PIN & Keep Locked"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnlock} className="space-y-4">
            <p className="text-xs text-stone-600">
              All child and nursery records are hidden and not loaded while locked. Enter your staff
              PIN to resume.
            </p>
            <div>
              <label htmlFor="staff-pin-unlock" className="block text-xs font-medium mb-1">
                Staff PIN (4–6 digits)
              </label>
              <input
                id="staff-pin-unlock"
                name="staff-quick-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                maxLength={6}
                autoComplete="one-time-code"
                autoFocus
                required
                disabled={isLockedOut}
                value={pin1}
                onChange={(e) => setPin1(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="pin-masked w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-lg tracking-widest text-center disabled:bg-stone-100"
              />
            </div>
            {isLockedOut && !error && (
              <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
                PIN unlock is locked until {formatUkTime(lockedUntil) || "shortly"} after too many incorrect attempts.
              </p>
            )}
            {error && (
              <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || isLockedOut}
              className="w-full min-h-[48px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
            >
              {busy ? "Checking..." : "Unlock"}
            </button>
          </form>
        )}

        <div className="border-t border-stone-200 pt-3 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => onFullLogout()}
            className="text-stone-600 hover:text-stone-900 underline"
          >
            Full sign out / switch user
          </button>
          {mode === "unlock" && (
            <button
              type="button"
              disabled={busy}
              onClick={handleForgotPin}
              className="text-stone-500 hover:text-stone-800"
            >
              Forgot PIN?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
