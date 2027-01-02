import React, { useEffect, useState } from "react";
import {
  enrollTotpFactor,
  fetchAuthUserFactors,
  unenrollTotpFactor,
  verifyTotpFactor,
} from "../lib/mfaAuth";

// ============================================================================
// AP Care — Part 3.9: Two-Step Sign-in (TOTP Authenticator -> aal2)
// Works both as:
//   - Full-screen gate after password sign-in (mode="gate")
//   - Embedded security card inside Settings (mode="settings")
// ============================================================================

export default function TwoStepAuthPanel({
  mode = "settings", // "gate" | "settings"
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  email = "",
  roleLabel = "",
  recommended = false,
  required = false,
  initialFactorId = null,
  onVerified = null, // (tokenData) => void
  onCancelSignOut = null,
  showToast = null,
}) {
  const [factors, setFactors] = useState([]);
  const [loading, setLoading] = useState(mode === "settings" || !initialFactorId);
  const [enrolling, setEnrolling] = useState(null); // { id, totp: { qr_code, secret, uri } }
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const verifiedFactors = factors.filter((f) => f.factor_type === "totp" && f.status === "verified");
  const activeFactorId = initialFactorId || verifiedFactors[0]?.id || null;

  useEffect(() => {
    if (!supabaseUrl || !supabaseAnonKey || !accessToken) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchAuthUserFactors(supabaseUrl, supabaseAnonKey, accessToken);
        if (!cancelled) setFactors(res.factors || []);
      } catch (err) {
        if (!cancelled && mode === "gate") {
          setError(err?.message || "Could not load two-step sign-in status.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabaseUrl, supabaseAnonKey, accessToken, mode]);

  const handleStartEnroll = async () => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      const enrolled = await enrollTotpFactor(
        supabaseUrl,
        supabaseAnonKey,
        accessToken,
        `AP Care (${email || "Staff"})`
      );
      setEnrolling(enrolled);
      setCode("");
    } catch (err) {
      setError(err?.message || "Could not start authenticator setup.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e, targetFactorId) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!targetFactorId) {
      setError("No authenticator factor selected.");
      return;
    }
    setBusy(true);
    try {
      const verified = await verifyTotpFactor(
        supabaseUrl,
        supabaseAnonKey,
        accessToken,
        targetFactorId,
        code
      );
      setCode("");
      setEnrolling(null);
      if (mode === "settings") {
        const refreshed = await fetchAuthUserFactors(
          supabaseUrl,
          supabaseAnonKey,
          verified.access_token || accessToken
        );
        setFactors(refreshed.factors || []);
        setInfo("Two-step sign-in is now active on this account.");
        if (typeof showToast === "function") {
          showToast("success", "Two-step sign-in enabled.");
        }
      }
      if (typeof onVerified === "function") {
        await onVerified(verified);
      }
    } catch (err) {
      setError(err?.message || "Verification code was not accepted.");
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveFactor = async (factorId) => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await unenrollTotpFactor(supabaseUrl, supabaseAnonKey, accessToken, factorId);
      setFactors((prev) => prev.filter((f) => f.id !== factorId));
      setInfo("Two-step sign-in removed.");
      if (typeof showToast === "function") {
        showToast("success", "Authenticator app removed.");
      }
    } catch (err) {
      setError(err?.message || "Could not remove authenticator app.");
    } finally {
      setBusy(false);
    }
  };

  const qrDataUri = enrolling?.totp?.qr_code
    ? enrolling.totp.qr_code.startsWith("data:")
      ? enrolling.totp.qr_code
      : `data:image/svg+xml;utf8,${encodeURIComponent(enrolling.totp.qr_code)}`
    : null;

  const content = (
    <div className="space-y-4">
      {loading ? (
        <p className="text-xs text-stone-500">Checking two-step sign-in status…</p>
      ) : enrolling ? (
        <form onSubmit={(e) => handleVerify(e, enrolling.id)} className="space-y-3">
          <p className="text-xs text-stone-700">
            Scan this code with an authenticator app (Google Authenticator, Microsoft Authenticator, or Apple Passwords), then enter the 6-digit code below.
          </p>
          {qrDataUri && (
            <div className="flex justify-center p-3 rounded-xl border border-stone-200 bg-white">
              <img src={qrDataUri} alt="Two-step sign-in QR code" className="w-44 h-44" />
            </div>
          )}
          {enrolling?.totp?.secret && (
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-2.5 text-xs">
              <span className="text-stone-500 block mb-0.5">Manual setup key:</span>
              <code className="font-mono text-stone-900 break-all">{enrolling.totp.secret}</code>
            </div>
          )}
          <div>
            <label htmlFor="mfa-enroll-code" className="block text-xs font-medium mb-1">
              6-digit authenticator code *
            </label>
            <input
              id="mfa-enroll-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-base tracking-widest text-center"
            />
          </div>
          {error && <p className="text-xs text-red-700 rounded-lg bg-red-50 border border-red-200 p-2.5">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
            >
              {busy ? "Verifying..." : "Confirm & enable two-step sign-in"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const pendingId = enrolling?.id;
                setEnrolling(null);
                setCode("");
                setError("");
                if (pendingId && supabaseUrl && supabaseAnonKey && accessToken) {
                  unenrollTotpFactor(supabaseUrl, supabaseAnonKey, accessToken, pendingId).catch(() => {});
                }
              }}
              className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : mode === "gate" && activeFactorId ? (
        <form onSubmit={(e) => handleVerify(e, activeFactorId)} className="space-y-4">
          <p className="text-xs text-stone-600">
            Enter the 6-digit code from your authenticator app to complete sign-in
            {email ? ` for ${email}` : ""}.
          </p>
          <div>
            <label htmlFor="mfa-verify-code" className="block text-xs font-medium mb-1">
              6-digit authenticator code *
            </label>
            <input
              id="mfa-verify-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              autoFocus
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="w-full min-h-[48px] rounded-lg border border-stone-300 px-3 text-lg tracking-widest text-center"
            />
          </div>
          {error && <p className="text-xs text-red-700 rounded-lg bg-red-50 border border-red-200 p-2.5">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[48px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {busy ? "Checking code..." : "Verify & continue"}
          </button>
        </form>
      ) : mode === "gate" && required ? (
        <div className="space-y-3">
          <p className="text-xs text-stone-700">
            Two-step sign-in is required for <strong>{roleLabel || "this account"}</strong> before nursery or administration data is loaded. Password alone is refused by the server.
          </p>
          {error && <p className="text-xs text-red-700 rounded-lg bg-red-50 border border-red-200 p-2.5">{error}</p>}
          <button
            type="button"
            disabled={busy}
            onClick={handleStartEnroll}
            className="w-full min-h-[48px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {busy ? "Starting setup..." : "Set up authenticator app"}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {verifiedFactors.length > 0 ? (
            <>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Two-step sign-in is active</strong> ({verifiedFactors.length} authenticator{" "}
                  {verifiedFactors.length === 1 ? "app" : "apps"} linked)
                  {required ? " · Required for your role" : ""}.
                </span>
                {(!required || verifiedFactors.length > 1) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRemoveFactor(verifiedFactors[0].id)}
                    className="min-h-[36px] px-3 rounded-lg border border-red-300 bg-white text-red-800 font-medium hover:bg-red-50"
                  >
                    Remove authenticator
                  </button>
                )}
              </div>
              {required && verifiedFactors.length === 1 && (
                <p className="text-[11px] text-stone-500">
                  Two-step sign-in is mandatory for Site Owners, DSLs, and Managers. To switch phones, add a second authenticator first before removing this one.
                </p>
              )}
            </>
          ) : (
            <>
              {recommended && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                  <strong>{required ? "Required" : "Recommended"} for {roleLabel || "managers & DSLs"}:</strong> Turn on two-step sign-in with an authenticator app to protect children&apos;s and safeguarding records.
                </div>
              )}
              <p className="text-xs text-stone-600">
                When enabled, signing in requires both your password and a 6-digit code from an authenticator app.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleStartEnroll}
                className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
              >
                {busy ? "Starting setup..." : "Set up two-step sign-in"}
              </button>
            </>
          )}
          {info && <p className="text-xs text-emerald-800">{info}</p>}
          {error && <p className="text-xs text-red-700 rounded-lg bg-red-50 border border-red-200 p-2.5">{error}</p>}
        </div>
      )}
    </div>
  );

  if (mode === "gate") {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm shrink-0">
              AP
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">Two-Step Sign-In</h1>
              <p className="text-xs text-stone-500">{email || "AP Care Security Check"}</p>
            </div>
          </div>
          {content}
          {typeof onCancelSignOut === "function" && (
            <div className="border-t border-stone-200 pt-3">
              <button
                type="button"
                onClick={onCancelSignOut}
                className="text-xs text-stone-600 hover:text-stone-900 underline"
              >
                Cancel and sign out
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-stone-900">
          Two-Step Sign-In (Authenticator App)
        </h2>
        <p className="text-xs text-stone-500">
          Site Owners, DSLs, Managers, and Platform Administrators should protect their sign-in with two-step verification.
        </p>
      </div>
      {content}
    </section>
  );
}
