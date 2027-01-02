import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.6, 5.7 & Part 6:
//   - Nursery Accounts & Roles (Site Owner / DSL can update roles)
//   - Shareable Expiring Invitations (?invite=<token>) with multi-child linking
//   - Parent-to-Child Portal Links management (link & soft-revoke with audit log)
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

const RELATIONSHIP_OPTIONS = [
  "Parent / Carer",
  "Mother",
  "Father",
  "Legal Guardian",
  "Grandparent",
  "Foster Carer",
];

function formatUkExpiry(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

export default function SettingTeamPanel({
  profile = null,
  childrenRoster = [],
  isManagerOrDsl = false,
  isSiteOwnerOrDsl = false,
  supabaseFetch = null,
  onParentLinksChanged = null,
  showToast = null,
  formatError = null,
}) {
  const [members, setMembers] = useState([]);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [invitations, setInvitations] = useState([]);
  const [parentLinks, setParentLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleBusyId, setRoleBusyId] = useState("");
  const [inviteForm, setInviteForm] = useState({
    fullName: "",
    email: "",
    role: "floor_practitioner",
    childIds: [],
  });
  const [inviteBusy, setInviteBusy] = useState(false);
  const [revokeBusyId, setRevokeBusyId] = useState("");
  const [linkForm, setLinkForm] = useState({
    parentUserId: "",
    childId: "",
    relationship: "Parent / Carer",
  });
  const [linkBusy, setLinkBusy] = useState(false);
  const [unlinkBusyId, setUnlinkBusyId] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!isManagerOrDsl || !supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [memberRows, inviteRows, linkRows] = await Promise.all([
          supabaseFetch("/rest/v1/rpc/list_setting_members", { method: "POST" }).catch(() => []),
          supabaseFetch(
            `/rest/v1/setting_invitations?setting_id=eq.${profile.setting_id}&order=created_at.desc&limit=50`
          ).catch(() => []),
          supabaseFetch("/rest/v1/rpc/manage_list_parent_links", { method: "POST" }).catch(() => []),
        ]);
        if (!cancelled) {
          const mList = Array.isArray(memberRows) ? memberRows : [];
          setMembers(mList);
          const nextDrafts = {};
          for (const m of mList) nextDrafts[m.id] = m.role;
          setRoleDrafts(nextDrafts);
          setInvitations(Array.isArray(inviteRows) ? inviteRows : []);
          setParentLinks(Array.isArray(linkRows) ? linkRows : []);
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

  const parentMembers = members.filter((m) => m.role === "parent");
  const activeChildren = (childrenRoster || []).filter((c) => !c.archived);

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

  const toggleInviteChild = (childId) => {
    setInviteForm((prev) => {
      const exists = prev.childIds.includes(childId);
      return {
        ...prev,
        childIds: exists
          ? prev.childIds.filter((id) => id !== childId)
          : [...prev.childIds, childId],
      };
    });
  };

  const handleCreateInvitation = async (e) => {
    e.preventDefault();
    if (!inviteForm.fullName.trim() || !inviteForm.email.trim()) return;
    setInviteBusy(true);
    try {
      const selectedChildIds = inviteForm.role === "parent" ? inviteForm.childIds : [];
      const created = await supabaseFetch("/rest/v1/rpc/create_setting_invitation", {
        method: "POST",
        body: JSON.stringify({
          p_email: inviteForm.email.trim().toLowerCase(),
          p_full_name: inviteForm.fullName.trim(),
          p_role: inviteForm.role,
          p_child_id: selectedChildIds[0] || null,
          p_child_ids: selectedChildIds.length > 0 ? selectedChildIds : null,
        }),
      });
      if (created && created.id) {
        setInvitations((prev) => [created, ...prev]);
        // Non-blocking: queue invite email in Email Outbox (ready for Resend/domain sender)
        const inviteUrl =
          typeof window !== "undefined" && created.token
            ? `${window.location.origin}/?invite=${encodeURIComponent(created.token)}`
            : "";
        supabaseFetch("/rest/v1/rpc/queue_email_notification", {
          method: "POST",
          body: JSON.stringify({
            p_event_type: "invite",
            p_recipient_email: inviteForm.email.trim().toLowerCase(),
            p_recipient_name: inviteForm.fullName.trim(),
            p_recipient_role: inviteForm.role,
            p_subject: "You've been invited to Sapling by AP Care",
            p_body_text: `Hello ${inviteForm.fullName.trim()},\n\nYou have been invited to join Sapling as ${ROLE_LABELS[inviteForm.role] || inviteForm.role}.${inviteUrl ? `\n\nOpen your invitation link: ${inviteUrl}` : ""}\n\nThis link expires in 7 days.`,
            p_payload: { invite_id: created.id, role: inviteForm.role },
            p_related_table: "setting_invitations",
            p_related_id: String(created.id),
            p_dedupe_key: `invite:${created.id}`,
          }),
        }).catch(() => {});
      } else {
        setReloadTick((n) => n + 1);
      }
      setInviteForm({ fullName: "", email: "", role: "floor_practitioner", childIds: [] });
      showToast?.(
        "success",
        `Invitation link created for ${inviteForm.fullName.trim()} (also queued in Email Outbox). Use "Copy invite link" to share it now.`
      );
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

  const buildInviteUrl = (inv) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return inv.invite_token
      ? `${origin}/?invite=${encodeURIComponent(inv.invite_token)}`
      : origin;
  };

  const handleCopyInviteLink = async (inv) => {
    const inviteUrl = buildInviteUrl(inv);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
        showToast?.("success", "Invite link copied to clipboard.");
      }
    } catch {
      showToast?.("error", "Could not copy invite link to clipboard.");
    }
  };

  const handleLinkParent = async (e) => {
    e.preventDefault();
    if (!linkForm.parentUserId || !linkForm.childId) return;
    setLinkBusy(true);
    try {
      await supabaseFetch("/rest/v1/rpc/link_parent_to_child", {
        method: "POST",
        body: JSON.stringify({
          p_parent_user_id: linkForm.parentUserId,
          p_child_id: linkForm.childId,
          p_relationship: linkForm.relationship || "Parent / Carer",
        }),
      });
      setLinkForm({ parentUserId: "", childId: "", relationship: "Parent / Carer" });
      setReloadTick((n) => n + 1);
      if (typeof onParentLinksChanged === "function") await onParentLinksChanged();
      showToast?.("success", "Parent linked to child.");
    } catch (err) {
      console.error("Link parent failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not link parent to child.");
    } finally {
      setLinkBusy(false);
    }
  };

  const handleUnlinkParent = async (linkRow) => {
    setUnlinkBusyId(linkRow.id);
    try {
      await supabaseFetch("/rest/v1/rpc/unlink_parent_from_child", {
        method: "POST",
        body: JSON.stringify({ p_link_id: linkRow.id }),
      });
      setParentLinks((prev) => prev.filter((r) => r.id !== linkRow.id));
      if (typeof onParentLinksChanged === "function") await onParentLinksChanged();
      showToast?.("success", `Revoked portal link for ${linkRow.parent_name}.`);
    } catch (err) {
      console.error("Unlink parent failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not revoke parent link.");
    } finally {
      setUnlinkBusyId("");
    }
  };

  return (
    <div className="space-y-6">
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

        {/* 5.6 & Part 6: Invite Staff or Parents with Shareable Tokenised Links */}
        <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Invite Staff or Parent ({invitations.filter((i) => i.status === "pending").length} pending)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Create an expiring 7-day invitation link. When the invited person signs in via their link with the matching email, their nursery role and linked children are assigned automatically.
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

            <div>
              <label htmlFor="inv-role" className="block text-xs font-medium mb-1">
                Nursery role *
              </label>
              <select
                id="inv-role"
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, role: e.target.value, childIds: [] })
                }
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
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2">
                <p className="text-xs font-medium text-stone-800">
                  Link to child(ren) upon acceptance
                </p>
                {activeChildren.length === 0 ? (
                  <p className="text-xs text-stone-500">No active children found.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeChildren.map((c) => {
                      const checked = inviteForm.childIds.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                            checked
                              ? "border-[#0B5D44] bg-emerald-50 text-emerald-950 font-medium"
                              : "border-stone-300 bg-white text-stone-700"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleInviteChild(c.id)}
                          />
                          {c.first_name} {c.last_name}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={inviteBusy}
              className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
            >
              {inviteBusy ? "Creating..." : "Create invitation"}
            </button>
          </form>

          {invitations.length > 0 && (
            <div className="border-t border-stone-200 pt-3 space-y-2">
              <h3 className="text-xs font-semibold text-stone-700">Recent Invitations</h3>
              {invitations.map((inv) => {
                const linkedIds = Array.isArray(inv.linked_child_ids) && inv.linked_child_ids.length > 0
                  ? inv.linked_child_ids
                  : inv.child_id
                  ? [inv.child_id]
                  : [];
                const linkedNames = linkedIds
                  .map((cid) => (childrenRoster || []).find((c) => c.id === cid))
                  .filter(Boolean)
                  .map((c) => `${c.first_name} ${c.last_name}`);
                const expiryText = formatUkExpiry(inv.expires_at);
                return (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900">
                        {inv.full_name} · {ROLE_LABELS[inv.role] || inv.role}
                        {linkedNames.length > 0 ? ` (${linkedNames.join(", ")})` : ""}
                      </p>
                      <p className="text-stone-500">
                        {inv.email} · Status: <strong>{inv.status}</strong>
                        {inv.status === "pending" && expiryText ? ` · Expires ${expiryText}` : ""}
                      </p>
                    </div>
                    {inv.status === "pending" && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyInviteLink(inv)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 font-medium hover:bg-stone-50"
                        >
                          Copy invite link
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

      {/* Part 6: Parent-to-Child Portal Links Management */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Parent–Child Portal Links ({parentLinks.length})
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Control exactly which children each parent account can view in the Parent Portal. Separated parents never see each other&apos;s messages or Home Voice notes. Revoking a link immediately removes portal access without deleting historical records.
          </p>
        </div>

        <form onSubmit={handleLinkParent} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label htmlFor="pcl-parent" className="block text-xs font-medium mb-1">
              Parent account *
            </label>
            <select
              id="pcl-parent"
              required
              value={linkForm.parentUserId}
              onChange={(e) => setLinkForm({ ...linkForm, parentUserId: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              <option value="">Select parent...</option>
              {parentMembers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.email || "no email"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pcl-child" className="block text-xs font-medium mb-1">
              Child *
            </label>
            <select
              id="pcl-child"
              required
              value={linkForm.childId}
              onChange={(e) => setLinkForm({ ...linkForm, childId: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              <option value="">Select child...</option>
              {activeChildren.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.first_name} {c.last_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pcl-relationship" className="block text-xs font-medium mb-1">
              Relationship
            </label>
            <select
              id="pcl-relationship"
              value={linkForm.relationship}
              onChange={(e) => setLinkForm({ ...linkForm, relationship: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              {RELATIONSHIP_OPTIONS.map((rel) => (
                <option key={rel} value={rel}>
                  {rel}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={linkBusy || parentMembers.length === 0 || activeChildren.length === 0}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
          >
            {linkBusy ? "Linking..." : "Link parent to child"}
          </button>
        </form>

        {parentLinks.length === 0 ? (
          <p className="text-sm text-stone-500">No active parent–child links recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {parentLinks.map((lnk) => (
              <div
                key={lnk.id}
                className="rounded-xl border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {lnk.parent_name} &rarr; {lnk.child_name}
                  </p>
                  <p className="text-stone-500">
                    {lnk.relationship} · {lnk.parent_email || "—"}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={unlinkBusyId === lnk.id}
                  onClick={() => handleUnlinkParent(lnk)}
                  className="min-h-[36px] px-3 rounded-lg border border-red-300 bg-white text-red-800 font-medium hover:bg-red-50 disabled:opacity-50"
                >
                  {unlinkBusyId === lnk.id ? "Revoking..." : "Revoke link"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
