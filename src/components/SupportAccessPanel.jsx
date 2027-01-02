import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Brief Q9: Temporary, Nursery-Approved Read-Only Support Access
// - Visible ONLY to Site Owners and Designated Safeguarding Leads (aal2)
// - Default OFF: AP Care Platform Admins cannot inspect nursery diagnostics
// - Nursery can grant 1h–24h read-only access (safeguarding strictly excluded)
// - Nursery can revoke immediately at any time; all grants/views are audit-logged
// ============================================================================

function formatUkTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

export default function SupportAccessPanel({
  profile = null,
  isSiteOwnerOrDsl = false,
  supabaseFetch = null,
  showToast = null,
  formatError = null,
}) {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const [durationHours, setDurationHours] = useState("4");
  const [busy, setBusy] = useState(false);
  const [revokingId, setRevokingId] = useState("");

  useEffect(() => {
    if (!isSiteOwnerOrDsl || !supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const rows = await supabaseFetch("/rest/v1/rpc/list_support_access_grants", {
          method: "POST",
          body: "{}",
        });
        if (!cancelled) setGrants(Array.isArray(rows) ? rows : []);
      } catch (err) {
        console.error("Failed to load support access grants:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isSiteOwnerOrDsl, profile?.setting_id]);

  if (!isSiteOwnerOrDsl) return null;

  const nowMs = Date.now();
  const activeGrant = grants.find(
    (g) => !g.revoked_at && g.expires_at && new Date(g.expires_at).getTime() > nowMs
  );

  const handleGrant = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      showToast?.("error", "Enter a short reason (at least 5 characters).");
      return;
    }
    setBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/rpc/grant_support_access", {
        method: "POST",
        body: JSON.stringify({
          p_reason: reason.trim(),
          p_duration_hours: Number(durationHours || 4),
        }),
      });
      if (created && created.id) {
        setGrants((prev) => [
          created,
          ...prev.map((g) =>
            !g.revoked_at && new Date(g.expires_at).getTime() > Date.now()
              ? { ...g, revoked_at: new Date().toISOString() }
              : g
          ),
        ]);
      }
      setReason("");
      showToast?.(
        "success",
        `Temporary read-only support access granted for ${durationHours} hour(s).`
      );
    } catch (err) {
      console.error("Grant support access failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not grant support access.");
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (grantId) => {
    setRevokingId(grantId);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/revoke_support_access", {
        method: "POST",
        body: JSON.stringify({ p_grant_id: grantId }),
      });
      setGrants((prev) =>
        prev.map((g) =>
          g.id === grantId
            ? { ...g, ...(updated || {}), revoked_at: updated?.revoked_at || new Date().toISOString() }
            : g
        )
      );
      showToast?.("success", "Temporary support access revoked immediately.");
    } catch (err) {
      console.error("Revoke support access failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not revoke support access.");
    } finally {
      setRevokingId("");
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            AP Care Technical Support Access
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Off by default. If you need AP Care Support to troubleshoot a problem, you can grant time-limited, read-only operational diagnostics. Safeguarding concerns, follow-ups, child names, collection PINs, and private parent messages are <strong>never</strong> visible, and every view is logged in your Audit Log.
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
            activeGrant
              ? "bg-amber-100 text-amber-950 border border-amber-300"
              : "bg-emerald-50 text-emerald-900 border border-emerald-200"
          }`}
        >
          {activeGrant ? "Active (read-only)" : "Off (blocked)"}
        </span>
      </div>

      {loading ? (
        <p className="text-xs text-stone-500">Checking support access status...</p>
      ) : activeGrant ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2 text-xs text-amber-950">
          <p className="font-semibold">
            Temporary read-only support access is active until {formatUkTime(activeGrant.expires_at)}
          </p>
          <p>
            Granted by {activeGrant.granted_by_name} · Reason: {activeGrant.reason}
          </p>
          <p className="text-amber-900">
            Scope: Read-only operational counts &amp; settings only (safeguarding strictly excluded).
          </p>
          <div className="pt-1">
            <button
              type="button"
              disabled={revokingId === activeGrant.id}
              onClick={() => handleRevoke(activeGrant.id)}
              className="min-h-[40px] px-4 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 disabled:opacity-50"
            >
              {revokingId === activeGrant.id ? "Revoking..." : "Revoke support access now"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleGrant} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <label htmlFor="sa-reason" className="block text-xs font-medium mb-1">
              Reason for support request *
            </label>
            <input
              id="sa-reason"
              required
              minLength={5}
              placeholder="e.g. Check room ratio configuration"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sa-duration" className="block text-xs font-medium mb-1">
              Access window
            </label>
            <select
              id="sa-duration"
              value={durationHours}
              onChange={(e) => setDurationHours(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              <option value="1">1 hour</option>
              <option value="4">4 hours</option>
              <option value="12">12 hours</option>
              <option value="24">24 hours (max)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {busy ? "Granting..." : "Grant support access"}
          </button>
        </form>
      )}

      {grants.length > 0 && (
        <div className="border-t border-stone-200 pt-3 space-y-1.5">
          <h3 className="text-xs font-semibold text-stone-700">Support Access History</h3>
          <div className="space-y-1.5">
            {grants.slice(0, 5).map((g) => {
              const isRevoked = Boolean(g.revoked_at);
              const isExpired = !isRevoked && new Date(g.expires_at).getTime() <= nowMs;
              const statusLabel = isRevoked ? "Revoked" : isExpired ? "Expired" : "Active";
              return (
                <div
                  key={g.id}
                  className="rounded-lg border border-stone-200 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-stone-800">
                    <strong>{statusLabel}</strong> · {g.reason} (by {g.granted_by_name})
                  </span>
                  <span className="text-stone-500">
                    {isRevoked
                      ? `Revoked ${formatUkTime(g.revoked_at)}`
                      : `Expires ${formatUkTime(g.expires_at)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
