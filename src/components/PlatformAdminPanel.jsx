import React, { useCallback, useEffect, useRef, useState } from "react";

// ============================================================================
// AP Care — Part 3.14: Platform Administrator Screen (AP Care Employees Only)
// - Accessible ONLY after two-step sign-in (aal2) verified by platform_status()
// - Three lists: Nurseries, Staff Logins, Activity
// - Never loads or opens any nursery screen, child name, or child record
// - Automatically signs out after 5 minutes of inactivity
// ============================================================================

const IDLE_SIGN_OUT_MS = 5 * 60 * 1000;

const STAFF_ROLE_OPTIONS = [
  { value: "site_owner", label: "Site Owner" },
  { value: "setting_manager_dsl", label: "Setting Manager / DSL" },
  { value: "manager", label: "Manager" },
  { value: "floor_practitioner", label: "Floor Practitioner" },
];

function formatDateTimeUK(value) {
  if (!value) return "Never";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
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

export default function PlatformAdminPanel({
  session,
  supabaseFetch,
  onSignOut,
  onOpenPrivacyNotice,
}) {
  const [section, setSection] = useState("nurseries"); // "nurseries" | "accounts" | "activity"
  const [nurseries, setNurseries] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [activity, setActivity] = useState([]);
  const [supportGrants, setSupportGrants] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [snapshotBusyId, setSnapshotBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Add / edit nursery form
  const [editingNurseryId, setEditingNurseryId] = useState(null);
  const [nurseryName, setNurseryName] = useState("");
  const [nurseryUrn, setNurseryUrn] = useState("");
  const [nurseryBusy, setNurseryBusy] = useState(false);

  // Staff logins filter & per-row draft assignment
  const [filterSettingId, setFilterSettingId] = useState("");
  const [accountDrafts, setAccountDrafts] = useState({});
  const [accountBusyId, setAccountBusyId] = useState(null);

  // 5-minute idle auto-sign-out (re-checked on visibility/focus so sleeping tablets also lock)
  const lastActiveRef = useRef(Date.now());
  useEffect(() => {
    const touch = () => {
      lastActiveRef.current = Date.now();
    };
    const check = () => {
      if (Date.now() - lastActiveRef.current >= IDLE_SIGN_OUT_MS) {
        onSignOut("Platform administration signed out after 5 minutes of inactivity.");
      }
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const id = setInterval(check, 15 * 1000);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      clearInterval(id);
    };
  }, [onSignOut]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nRows, aRows, actRows, grantRows] = await Promise.all([
        supabaseFetch("/rest/v1/rpc/platform_nurseries", { method: "POST", body: "{}" }),
        supabaseFetch("/rest/v1/rpc/platform_accounts", { method: "POST", body: "{}" }),
        supabaseFetch("/rest/v1/rpc/platform_activity", {
          method: "POST",
          body: JSON.stringify({ p_limit: 200 }),
        }),
        supabaseFetch("/rest/v1/rpc/platform_active_support_grants", {
          method: "POST",
          body: "{}",
        }).catch(() => []),
      ]);
      const nList = Array.isArray(nRows) ? nRows : [];
      const aList = Array.isArray(aRows) ? aRows : [];
      const actList = Array.isArray(actRows) ? actRows : [];
      setNurseries(nList);
      setAccounts(aList);
      setActivity(actList);
      setSupportGrants(Array.isArray(grantRows) ? grantRows : []);
      const nextDrafts = {};
      for (const acc of aList) {
        nextDrafts[acc.id] = {
          settingId: acc.setting_id || "",
          role: acc.role || "manager",
        };
      }
      setAccountDrafts(nextDrafts);
    } catch (err) {
      console.error("Platform admin load failed:", err);
      setError(err?.message || "Could not load platform administration data.");
    } finally {
      setLoading(false);
    }
  }, [supabaseFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleOpenSupportSnapshot = async (settingId) => {
    setError("");
    setNotice("");
    setSnapshotBusyId(settingId);
    try {
      const snap = await supabaseFetch("/rest/v1/rpc/platform_support_snapshot", {
        method: "POST",
        body: JSON.stringify({ p_setting_id: settingId }),
      });
      setSnapshot(snap || null);
      setNotice("Opened read-only support diagnostics. This view was recorded in the nursery's Audit Log.");
      await loadAll();
    } catch (err) {
      setError(err?.message || "Could not load read-only support diagnostics.");
    } finally {
      setSnapshotBusyId("");
    }
  };

  const handleSaveNursery = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (nurseryName.trim().length < 2) {
      setError("Enter the nursery's name (at least 2 characters).");
      return;
    }
    setNurseryBusy(true);
    try {
      await supabaseFetch("/rest/v1/rpc/platform_save_nursery", {
        method: "POST",
        body: JSON.stringify({
          p_name: nurseryName.trim(),
          p_regulator_urn: nurseryUrn.trim() || null,
          p_id: editingNurseryId || null,
        }),
      });
      setNotice(
        editingNurseryId
          ? `Updated nursery "${nurseryName.trim()}".`
          : `Added nursery "${nurseryName.trim()}".`
      );
      setEditingNurseryId(null);
      setNurseryName("");
      setNurseryUrn("");
      await loadAll();
    } catch (err) {
      setError(err?.message || "Could not save nursery.");
    } finally {
      setNurseryBusy(false);
    }
  };

  const handleSaveAccount = async (acc) => {
    const draft = accountDrafts[acc.id] || { settingId: "", role: "" };
    if (!draft.settingId || !draft.role) {
      setError("Choose both a nursery and a staff role, or use Remove access.");
      return;
    }
    setError("");
    setNotice("");
    setAccountBusyId(acc.id);
    try {
      await supabaseFetch("/rest/v1/rpc/platform_set_account", {
        method: "POST",
        body: JSON.stringify({
          p_account_id: acc.id,
          p_setting_id: draft.settingId,
          p_role: draft.role,
        }),
      });
      setNotice(`Updated access for ${acc.email || acc.full_name || "login"}. Logged in the nursery's audit trail.`);
      await loadAll();
    } catch (err) {
      setError(err?.message || "Could not update login access.");
    } finally {
      setAccountBusyId(null);
    }
  };

  const handleRemoveAccess = async (acc) => {
    setError("");
    setNotice("");
    setAccountBusyId(acc.id);
    try {
      await supabaseFetch("/rest/v1/rpc/platform_set_account", {
        method: "POST",
        body: JSON.stringify({
          p_account_id: acc.id,
          p_setting_id: null,
          p_role: null,
        }),
      });
      setNotice(`Removed nursery access for ${acc.email || acc.full_name || "login"}.`);
      await loadAll();
    } catch (err) {
      setError(err?.message || "Could not remove access.");
    } finally {
      setAccountBusyId(null);
    }
  };

  const visibleAccounts = filterSettingId
    ? filterSettingId === "__unassigned__"
      ? accounts.filter((a) => !a.setting_id)
      : accounts.filter((a) => String(a.setting_id) === filterSettingId)
    : accounts;

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-stone-900 font-sans">
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-stone-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
              AP
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">
                AP Care — Platform Administration
              </h1>
              <p className="text-xs text-stone-500">
                {session?.email || "Administrator"} · Two-step verified · Auto-locks after 5 min idle
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="min-h-[40px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-medium hover:bg-stone-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => onSignOut()}
              className="min-h-[40px] px-3 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-stone-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs text-stone-600 flex flex-wrap items-center justify-between gap-2">
          <span>
            Platform administrators manage nurseries and staff logins only. Child records, medical logs, safeguarding files, and SCR vetting details are never accessible here, and every change is written to the nursery&apos;s own audit log.
          </span>
          {typeof onOpenPrivacyNotice === "function" && (
            <button
              type="button"
              onClick={onOpenPrivacyNotice}
              className="underline font-medium text-stone-700 hover:text-stone-900 shrink-0"
            >
              Privacy Notice
            </button>
          )}
        </div>

        <nav className="flex flex-wrap gap-2" aria-label="Platform admin sections">
          {[
            { id: "nurseries", label: `Nurseries (${nurseries.length})` },
            { id: "accounts", label: `Staff Logins (${accounts.length})` },
            { id: "activity", label: `Activity (${activity.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-medium border transition-colors ${
                section === tab.id
                  ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                  : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            {error}
          </div>
        )}

        {section === "nurseries" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
              <h2 className="text-base font-semibold">
                {editingNurseryId ? "Edit Nursery" : "Add Nursery"}
              </h2>
              <form onSubmit={handleSaveNursery} className="space-y-3">
                <div>
                  <label htmlFor="pa-nursery-name" className="block text-xs font-medium mb-1">
                    Nursery name *
                  </label>
                  <input
                    id="pa-nursery-name"
                    required
                    value={nurseryName}
                    onChange={(e) => setNurseryName(e.target.value)}
                    placeholder="e.g. Little Oaks Nursery"
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pa-nursery-urn" className="block text-xs font-medium mb-1">
                    Ofsted URN (optional)
                  </label>
                  <input
                    id="pa-nursery-urn"
                    value={nurseryUrn}
                    onChange={(e) => setNurseryUrn(e.target.value)}
                    placeholder="e.g. EY567890"
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={nurseryBusy}
                    className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                  >
                    {nurseryBusy
                      ? "Saving..."
                      : editingNurseryId
                      ? "Save changes"
                      : "Add nursery"}
                  </button>
                  {editingNurseryId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNurseryId(null);
                        setNurseryName("");
                        setNurseryUrn("");
                      }}
                      className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
              <h2 className="text-base font-semibold">Nurseries ({nurseries.length})</h2>
              {nurseries.length === 0 ? (
                <p className="text-sm text-stone-500">No nurseries found.</p>
              ) : (
                <div className="space-y-2.5">
                  {nurseries.map((n) => {
                    const activeGrant = supportGrants.find((g) => g.setting_id === n.id);
                    return (
                      <div
                        key={n.id}
                        className="rounded-xl border border-stone-200 p-3.5 space-y-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-stone-900">{n.name}</p>
                            <p className="text-stone-600">
                              Ofsted URN: {n.regulator_urn || "Not set"} · {Number(n.children || 0)} children · {Number(n.staff_logins || 0)} staff logins · {Number(n.parent_logins || 0)} parent logins
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {activeGrant && (
                              <button
                                type="button"
                                disabled={snapshotBusyId === n.id}
                                onClick={() => handleOpenSupportSnapshot(n.id)}
                                className="min-h-[38px] px-3 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36] disabled:opacity-50"
                              >
                                {snapshotBusyId === n.id ? "Loading..." : "View read-only diagnostics"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNurseryId(n.id);
                                setNurseryName(n.name || "");
                                setNurseryUrn(n.regulator_urn || "");
                              }}
                              className="min-h-[38px] px-3 rounded-lg border border-stone-300 font-medium text-stone-700 hover:bg-stone-50"
                            >
                              Rename / URN
                            </button>
                          </div>
                        </div>
                        {activeGrant && (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950">
                            <strong>Temporary support access granted</strong> until {formatDateTimeUK(activeGrant.expires_at)} by {activeGrant.granted_by_name} · Reason: {activeGrant.reason} (read-only; safeguarding excluded)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {snapshot && (
              <section className="lg:col-span-3 rounded-2xl bg-white border-2 border-[#0B5D44] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      Read-Only Support Diagnostics: {snapshot.setting?.name || "Nursery"}
                    </h2>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Grant reason: {snapshot.grant?.reason || "—"} · Approved by {snapshot.grant?.granted_by_name || "—"} · Expires {formatDateTimeUK(snapshot.grant?.expires_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSnapshot(null)}
                    className="min-h-[38px] px-3 rounded-lg border border-stone-300 text-xs font-medium hover:bg-stone-50"
                  >
                    Close diagnostics
                  </button>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                  <strong>Read-only &amp; Safeguarding Excluded:</strong> Safeguarding concerns, follow-ups, child names, collection PINs, and private parent messages are strictly excluded. This diagnostic view has been recorded in the nursery&apos;s Audit Log.
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Active / Archived children</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.active_children || 0)} / {Number(snapshot.counts?.archived_children || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Signed in (children / staff)</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.signed_in_children || 0)} / {Number(snapshot.counts?.signed_in_staff || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Active staff SCR / Valid PFA</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.active_staff_scr || 0)} / {Number(snapshot.counts?.valid_pfa_staff || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Parent accounts / Active links</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.parent_accounts || 0)} / {Number(snapshot.counts?.active_parent_links || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Pending invitations</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.pending_invitations || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Open outings / Active sleeps</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.open_outings || 0)} / {Number(snapshot.counts?.active_sleeps || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Pending Ofsted accident alerts</p>
                    <p className="text-base font-semibold text-stone-900 mt-0.5">
                      {Number(snapshot.counts?.pending_ofsted_accidents || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 p-3">
                    <p className="text-stone-500">Named DSL / Sleep interval</p>
                    <p className="text-sm font-semibold text-stone-900 mt-0.5">
                      {snapshot.setting?.dsl_name || "Unset"} · {snapshot.setting?.sleep_check_interval_minutes || 10}m
                    </p>
                  </div>
                </div>

                {Array.isArray(snapshot.rooms) && snapshot.rooms.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-stone-700">Room Occupancy Counts</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      {snapshot.rooms.map((r) => (
                        <div key={r.id} className="rounded-xl border border-stone-200 p-3">
                          <p className="font-semibold text-stone-900">{r.name}</p>
                          <p className="text-stone-600">
                            {r.age_band} · Target 1:{r.target_ratio} · {Number(r.children_signed_in || 0)} children, {Number(r.staff_signed_in || 0)} staff
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {section === "accounts" && (
          <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Staff Logins ({visibleAccounts.length})</h2>
                <p className="text-xs text-stone-500">
                  Assign a nursery and staff role to a login, or remove its access. New logins are created under Authentication in Supabase.
                </p>
              </div>
              <div>
                <label htmlFor="pa-filter-nursery" className="block text-[11px] font-medium text-stone-500 mb-0.5">
                  Filter by nursery
                </label>
                <select
                  id="pa-filter-nursery"
                  value={filterSettingId}
                  onChange={(e) => setFilterSettingId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-stone-300 px-3 text-xs bg-white"
                >
                  <option value="">All staff logins</option>
                  <option value="__unassigned__">Unassigned logins</option>
                  {nurseries.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {visibleAccounts.length === 0 ? (
              <p className="text-sm text-stone-500">No matching staff logins.</p>
            ) : (
              <div className="space-y-3">
                {visibleAccounts.map((acc) => {
                  const draft = accountDrafts[acc.id] || {
                    settingId: acc.setting_id || "",
                    role: acc.role || "manager",
                  };
                  const busy = accountBusyId === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className="rounded-xl border border-stone-200 p-3.5 text-xs space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-stone-900">
                            {acc.full_name || "Unnamed login"}{" "}
                            <span className="font-normal text-stone-500">({acc.email})</span>
                          </p>
                          <p className="text-stone-600">
                            Current: {acc.nursery ? `${acc.nursery} · ${acc.role}` : "No nursery assigned"} · Last sign-in: {formatDateTimeUK(acc.last_sign_in_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Nursery for ${acc.email}`}
                          value={draft.settingId}
                          onChange={(e) =>
                            setAccountDrafts((prev) => ({
                              ...prev,
                              [acc.id]: { ...draft, settingId: e.target.value },
                            }))
                          }
                          className="min-h-[40px] rounded-lg border border-stone-300 px-2.5 text-xs bg-white"
                        >
                          <option value="">Select nursery...</option>
                          {nurseries.map((n) => (
                            <option key={n.id} value={n.id}>
                              {n.name}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`Role for ${acc.email}`}
                          value={draft.role}
                          onChange={(e) =>
                            setAccountDrafts((prev) => ({
                              ...prev,
                              [acc.id]: { ...draft, role: e.target.value },
                            }))
                          }
                          className="min-h-[40px] rounded-lg border border-stone-300 px-2.5 text-xs bg-white"
                        >
                          {STAFF_ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSaveAccount(acc)}
                          className="min-h-[40px] px-3 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36] disabled:opacity-50"
                        >
                          {busy ? "Saving..." : "Save access"}
                        </button>
                        {acc.setting_id && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRemoveAccess(acc)}
                            className="min-h-[40px] px-3 rounded-lg border border-red-300 text-red-800 font-medium hover:bg-red-50 disabled:opacity-50"
                          >
                            Remove access
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {section === "activity" && (
          <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
            <h2 className="text-base font-semibold">Platform Activity Log ({activity.length})</h2>
            <p className="text-xs text-stone-500">
              Permanent, append-only record of all platform administration actions. Nursery changes are also written to that nursery&apos;s own audit log.
            </p>
            {activity.length === 0 ? (
              <p className="text-sm text-stone-500">No platform administration activity recorded yet.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {activity.map((item, idx) => (
                  <div key={`${item.created_at}-${idx}`} className="py-2.5 text-xs flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-stone-900">{item.action}</p>
                      <p className="text-stone-500">
                        By {item.admin_email}
                        {item.nursery ? ` · Nursery: ${item.nursery}` : ""}
                      </p>
                    </div>
                    <span className="text-stone-500 shrink-0">{formatDateTimeUK(item.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
