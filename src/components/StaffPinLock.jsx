import React, { useState } from "react";

const PIN_STORAGE_PREFIX = "apcare_staff_pin_hash_v1_";
const MAX_PIN_ATTEMPTS = 5;

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function hasStaffPin(userId) {
  if (!userId || typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(PIN_STORAGE_PREFIX + userId));
}

export function clearStaffPin(userId) {
  if (!userId || typeof window === "undefined") return;
  window.localStorage.removeItem(PIN_STORAGE_PREFIX + userId);
}

export default function StaffPinLock({
  userId,
  staffName,
  settingName,
  onUnlock,
  onVerifyPassword,
  onFullLogout,
}) {
  const alreadyHasPin = hasStaffPin(userId);
  const [mode, setMode] = useState(alreadyHasPin ? "unlock" : "setup");
  const [password, setPassword] = useState("");
  const [pin1, setPin1] = useState("");
  const [pin2, setPin2] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSetupPin = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4}$/.test(pin1)) {
      setError("Enter a 4-digit numeric PIN.");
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
        setError("Your password could not be checked. Setting a first PIN needs Wi-Fi.");
        return;
      }
      setPassword("");
      if (!passwordOk) {
        setError("Password not recognised. You need your password to set a PIN.");
        return;
      }
      const hash = await sha256Hex(userId + ":" + pin1);
      window.localStorage.setItem(PIN_STORAGE_PREFIX + userId, hash);
      setPin1("");
      setPin2("");
      setMode("unlock");
    } catch {
      setError("Could not save PIN on this device.");
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4}$/.test(pin1)) {
      setError("Enter your 4-digit staff PIN.");
      return;
    }
    setBusy(true);
    try {
      const storedHash = window.localStorage.getItem(PIN_STORAGE_PREFIX + userId);
      const enteredHash = await sha256Hex(userId + ":" + pin1);
      if (storedHash && enteredHash === storedHash) {
        setPin1("");
        setAttempts(0);
        onUnlock();
        return;
      }
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setPin1("");
      if (nextAttempts >= MAX_PIN_ATTEMPTS) {
        clearStaffPin(userId);
        onFullLogout("Too many incorrect PIN attempts. Signed out for safety.");
        return;
      }
      setError(
        "Incorrect PIN (" +
          nextAttempts +
          "/" +
          MAX_PIN_ATTEMPTS +
          " attempts before full sign-out)."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
      <style>{".pin-masked { -webkit-text-security: disc; }"}</style>
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm shrink-0">
            AP
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">
              {mode === "setup" ? "Set 4-Digit Quick-Unlock PIN" : "Screen Locked"}
            </h1>
            <p className="text-xs text-stone-500">
              {settingName || "AP Care"} · {staffName || "Staff"}
            </p>
          </div>
        </div>

        {mode === "setup" ? (
          <form onSubmit={handleSetupPin} className="space-y-4">
            <p className="text-xs text-stone-600">
              Set a 4-digit PIN for this device so you can quickly unlock after locking or a
              5-minute idle timeout without re-typing your full password.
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
                New 4-digit PIN
              </label>
              <input
                id="staff-pin-1"
                name="staff-quick-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="one-time-code"
                autoFocus
                required
                value={pin1}
                onChange={(e) => setPin1(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="pin-masked w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-lg tracking-widest text-center"
              />
            </div>
            <div>
              <label htmlFor="staff-pin-2" className="block text-xs font-medium mb-1">
                Confirm 4-digit PIN
              </label>
              <input
                id="staff-pin-2"
                name="staff-quick-pin-confirm"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="one-time-code"
                required
                value={pin2}
                onChange={(e) => setPin2(e.target.value.replace(/\D/g, "").slice(0, 4))}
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
              All child and setting records are hidden while locked. Enter your 4-digit PIN to
              resume.
            </p>
            <div>
              <label htmlFor="staff-pin-unlock" className="block text-xs font-medium mb-1">
                4-digit Staff PIN
              </label>
              <input
                id="staff-pin-unlock"
                name="staff-quick-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="one-time-code"
                autoFocus
                required
                value={pin1}
                onChange={(e) => setPin1(e.target.value.replace(/\D/g, "").slice(0, 4))}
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
              onClick={() => {
                clearStaffPin(userId);
                onFullLogout("PIN cleared. Sign in with your password to set a new PIN.");
              }}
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
