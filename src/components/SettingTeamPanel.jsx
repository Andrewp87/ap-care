import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.6 & 5.7: Nursery User Invitations & Team Roles
// - Lists accounts assigned to this nursery (Manager / DSL / Site Owner)
// - Lets Site Owner / DSL update roles within this nursery (never cross-tenant)
// - Lets Managers / DSL / Site Owner invite staff or parents & revoke invites
// ============================================================================

const ROLE_LABELS = {
  site_owner: "Site Owner",
  setting_manager_dsl: "Manager & DSL",
  manager: "Manager",
  floor_practitioner: "Floor Practitioner",
  parent: "Parent / Carer",
};

const EDITABLE_ROLES = [
  { value: "setting_manager_dsl", label: "Manager & DSL" },
  { value: "manager", label: "Manager" },
  { value: "floor_practitioner", label: "Floor Practitioner" },
  { value: "parent", label: "Parent / Carer" },
];

export default function SettingTeamPanel({
  profile = null,
  childrenRoster = [],
  isManagerOrDsl = false,
  isSiteOwnerOrDsl = false,
  supabaseFetch = null,
  showToast = null,
  formatError = null,
}) {
  const [members, setMembers] = useState([]);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleBusyId, setRoleBusyId] = useState("");
  const [inviteForm, setInviteForm] = useState({
    fullName: "",
    email: "",
    role: "floor_practitioner",
    childId: "",
  });
  const [inviteBusy, setInviteBusy] = useState(false);
  const [revokeBusyId, setRevokeBusyId] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!isManagerOrDsl || !supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [memberRows, inviteRows] = await Promise.all([
          supabaseFetch("/rest/v1/rpc/list_setting_members", { method: "POST" }).catch(() => []),
          supabaseFetch(
            `/rest/v1/setting_invitations?setting_id=eq.${profile.setting_id}&order=created_at.desc&limit=50`
          ).catch(() => []),
        ]);
        if (!cancelled) {
          const mList = Array.isArray(memberRows) ? memberRows : [];
          setMembers(mList);
          const nextDrafts = {};
          for (const m of mList) nextDrafts[m.id] = m.role;
          setRoleDrafts(nextDrafts);
          setInvitations(Array.isArray(inviteRows) ? inviteRows : []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isManagerOrDsl, profile?.setting_id, reloadTick]);

  if (!isManagerOrDsl) return null;

  const handleUpdateRole = async (member) => {
    const nextRole = roleDrafts[member.id];
    if (!nextRole || nextRole === member.role) return;
    setRoleBusyId(member.id);
    try {
      await supabaseFetch("/rest/v1/rpc/update_setting_member_role", {
        method: "POST",
        body: JSON.stringify({ p_user_id: member.id, p_role: nextRole }),
      });
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m))
      );
      showToast?.("success", `Updated ${member.full_name} to ${ROLE_LABELS[nextRole] || nextRole}.`);
    } catch (err) {
      console.error("Update role failed:", err);
      setRoleDrafts((prev) => ({ ...prev, [member.id]: member.role }));
      showToast?.("error", formatError ? formatError(err) : "Could not update role.");
    } finally {
      setRoleBusyId("");
    }
  };

  const handleCreateInvitation = async (e) => {
    e.preventDefault();
    if (!inviteForm.fullName.trim() || !inviteForm.email.trim()) return;
    setInviteBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/rpc/create_setting_invitation", {
        method: "POST",
        body: JSON.stringify({
          p_email: inviteForm.email.trim().toLowerCase(),
          p_full_name: inviteForm.fullName.trim(),
          p_role: inviteForm.role,
          p_child_id: inviteForm.role === "parent" && inviteForm.childId ? inviteForm.childId : null,
        }),
      });
      if (created && created.id) {
        setInvitations((prev) => [created, ...prev]);
      } else {
        setReloadTick((n) => n + 1);
      }
      setInviteForm({ fullName: "", email: "", role: "floor_practitioner", childId: "" });
      showToast?.("success", `Invitation recorded for ${inviteForm.fullName.trim()}.`);
    } catch (err) {
      console.error("Create invitation failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not create invitation.");
    } finally {
      setInviteBusy(false);
    }
  };

  const handleRevokeInvitation = async (inv) => {
    setRevokeBusyId(inv.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/revoke_setting_invitation", {
        method: "POST",
        body: JSON.stringify({ p_invite_id: inv.id }),
      });
      setInvitations((prev) =>
        prev.map((row) => (row.id === inv.id ? { ...row, ...(updated || {}), status: "revoked" } : row))
      );
      showToast?.("success", `Invitation for ${inv.full_name} revoked.`);
    } catch (err) {
      console.error("Revoke invitation failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not revoke invitation.");
    } finally {
      setRevokeBusyId("");
    }
  };

  const handleCopyInviteLink = async (inv) => {
    const appUrl = typeof window !== "undefined" ? window.location.origin : "";
    const text = `You have been invited to Sapling as ${ROLE_LABELS[inv.role] || inv.role}. Sign in at ${appUrl} using ${inv.email}.`;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast?.("success", "Sign-in details copied to clipboard.");
      }
    } catch {
      showToast?.("error", "Could not copy to clipboard.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* 5.7 Roles Within This Nursery */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Nursery Accounts &amp; Roles ({members.length})
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {isSiteOwnerOrDsl
              ? "Manage staff and parent access roles for this nursery. Every role change is written to the audit log."
              : "View accounts assigned to this nursery. Only the Site Owner or DSL can change roles."}
          </p>
        </div>

        {loading ? (
          <p className="text-xs text-stone-500">Loading nursery accounts...</p>
        ) : members.length === 0 ? (
          <p className="text-sm text-stone-500">No linked user accounts found.</p>
        ) : (
          <div className="space-y-2">
            {members.map((m) => {
              const canEdit = isSiteOwnerOrDsl && m.role !== "site_owner";
              const draftRole = roleDrafts[m.id] || m.role;
              const dirty = draftRole !== m.role;
              return (
                <div
                  key={m.id}
                  className="rounded-xl border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{m.full_name}</p>
                    <p className="text-stone-500 truncate">{m.email || "—"}</p>
                  </div>
                  {canEdit ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role for ${m.full_name}`}
                        value={draftRole}
                        onChange={(e) =>
                          setRoleDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                        }
                        className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
                      >
                        {EDITABLE_ROLES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!dirty || roleBusyId === m.id}
                        onClick={() => handleUpdateRole(m)}
                        className="min-h-[40px] px-3 rounded-lg bg-[#0B5D44] text-white font-medium disabled:opacity-40"
                      >
                        {roleBusyId === m.id ? "Saving..." : "Update role"}
                      </button>
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 font-medium">
                      {ROLE_LABELS[m.role] || m.role}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5.6 Invite Staff or Parents */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Invite Staff or Parent ({invitations.filter((i) => i.status === "pending").length} pending)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Record invitations for new staff or parents joining this nursery and copy their sign-in details.
          </p>
        </div>

        <form onSubmit={handleCreateInvitation} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="inv-name" className="block text-xs font-medium mb-1">
                Full name *
              </label>
              <input
                id="inv-name"
                required
                placeholder="e.g. Jordan Smith"
                value={inviteForm.fullName}
                onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="inv-email" className="block text-xs font-medium mb-1">
                Email address *
              </label>
              <input
                id="inv-email"
                type="email"
                required
                placeholder="name@example.co.uk"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="inv-role" className="block text-xs font-medium mb-1">
                Nursery role *
              </label>
              <select
                id="inv-role"
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
              >
                {EDITABLE_ROLES.filter(
                  (r) => r.value !== "setting_manager_dsl" || isSiteOwnerOrDsl
                ).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            {inviteForm.role === "parent" && (
              <div>
                <label htmlFor="inv-child" className="block text-xs font-medium mb-1">
                  Link to child (optional)
                </label>
                <select
                  id="inv-child"
                  value={inviteForm.childId}
                  onChange={(e) => setInviteForm({ ...inviteForm, childId: e.target.value })}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                >
                  <option value="">Select child...</option>
                  {(childrenRoster || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.first_name} {c.last_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={inviteBusy}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {inviteBusy ? "Sending..." : "Create invitation"}
          </button>
        </form>

        {invitations.length > 0 && (
          <div className="border-t border-stone-200 pt-3 space-y-2">
            <h3 className="text-xs font-semibold text-stone-700">Recent Invitations</h3>
            {invitations.map((inv) => {
              const ch = (childrenRoster || []).find((c) => c.id === inv.child_id);
              return (
                <div
                  key={inv.id}
                  className="rounded-xl border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900">
                      {inv.full_name} · {ROLE_LABELS[inv.role] || inv.role}
                      {ch ? ` (${ch.first_name} ${ch.last_name})` : ""}
                    </p>
                    <p className="text-stone-500">
                      {inv.email} · Status: <strong>{inv.status}</strong>
                    </p>
                  </div>
                  {inv.status === "pending" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyInviteLink(inv)}
                        className="min-h-[36px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 font-medium hover:bg-stone-50"
                      >
                        Copy details
                      </button>
                      <button
                        type="button"
                        disabled={revokeBusyId === inv.id}
                        onClick={() => handleRevokeInvitation(inv)}
                        className="min-h-[36px] px-2.5 rounded-lg border border-red-300 bg-white text-red-800 font-medium hover:bg-red-50 disabled:opacity-50"
                      >
                        {revokeBusyId === inv.id ? "Revoking..." : "Revoke"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
