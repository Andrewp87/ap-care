import React, { useMemo, useState } from "react";

// ============================================================================
// AP Care — Visitor & Student Sign-In Panel (Linked to Fire Roll Call)
// - Records visitors, contractors, students, and LA/Ofsted guests on the Floor
// - Uses tap-first purpose dropdown + DBS/escorted status toggles
// - Anyone with signed_out_at === null is automatically available to Fire Roll Call
// - UK English dates & times (Europe/London)
// ============================================================================

const PURPOSE_OPTIONS = [
  "Parent show-around / visit",
  "Contractor / Maintenance",
  "Student / Work placement",
  "Local Authority / SEND specialist",
  "Health Visitor / Speech & Language",
  "Ofsted Inspector",
  "Delivery / Courier",
  "Other",
];

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    const datePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
    const timePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return `${datePart}, ${timePart}`;
  } catch {
    return d.toISOString();
  }
}

export default function VisitorSignInPanel({
  visitorLogs = [],
  setVisitorLogs = null,
  rooms = [],
  profile = null,
  supabaseFetch = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const isStandalonePreview = !supabaseFetch;
  const [previewLogs, setPreviewLogs] = useState([
    {
      id: "vis-1",
      visitor_name: "Claire Hughes",
      organisation: "Durham SEND Support",
      purpose: "Local Authority / SEND specialist",
      dbs_checked: true,
      escorted_only: false,
      signed_in_at: new Date(Date.now() - 45 * 60000).toISOString(),
      signed_out_at: null,
    },
  ]);

  const activeList = isStandalonePreview ? previewLogs : visitorLogs || [];
  const onSiteVisitors = useMemo(
    () => activeList.filter((v) => !v.signed_out_at),
    [activeList]
  );

  const [form, setForm] = useState({
    visitorName: "",
    organisation: "",
    purpose: PURPOSE_OPTIONS[0],
    visitingRoomId: "",
    dbsChecked: false,
    escortedOnly: true,
  });
  const [busy, setBusy] = useState(false);

  const notify = (tone, msg) => {
    if (typeof showToast === "function") showToast(tone, msg);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!form.visitorName.trim()) {
      notify("error", "Please enter the visitor's full name.");
      return;
    }

    const payload = {
      visitor_name: form.visitorName.trim(),
      organisation: form.organisation.trim() || null,
      purpose: form.purpose,
      visiting_room_id: form.visitingRoomId || null,
      dbs_checked: Boolean(form.dbsChecked),
      escorted_only: Boolean(form.escortedOnly),
      signed_in_at: new Date().toISOString(),
      signed_out_at: null,
    };

    if (isStandalonePreview) {
      setPreviewLogs((prev) => [{ id: "vis-" + Date.now(), ...payload }, ...prev]);
      setForm({
        visitorName: "",
        organisation: "",
        purpose: PURPOSE_OPTIONS[0],
        visitingRoomId: "",
        dbsChecked: false,
        escortedOnly: true,
      });
      return;
    }

    setBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/visitor_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          signed_in_by: profile.id,
          ...payload,
        }),
      });
      if (Array.isArray(created) && created[0] && typeof setVisitorLogs === "function") {
        setVisitorLogs((prev) => [created[0], ...prev]);
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "Visitors",
          `Signed in visitor ${payload.visitor_name} (${payload.purpose})`
        );
      }
      setForm({
        visitorName: "",
        organisation: "",
        purpose: PURPOSE_OPTIONS[0],
        visitingRoomId: "",
        dbsChecked: false,
        escortedOnly: true,
      });
      notify("success", `${payload.visitor_name} signed in and added to Fire Roll Call.`);
    } catch (err) {
      console.error("Visitor sign-in failed:", err);
      notify(
        "error",
        typeof formatError === "function" ? formatError(err) : "Could not sign in visitor."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async (visitor) => {
    const fallbackIso = new Date().toISOString();
    if (isStandalonePreview) {
      setPreviewLogs((prev) =>
        prev.map((v) => (v.id === visitor.id ? { ...v, signed_out_at: fallbackIso } : v))
      );
      return;
    }

    try {
      const updated = await supabaseFetch(`/rest/v1/visitor_logs?id=eq.${visitor.id}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          signed_out_at: fallbackIso,
          signed_out_by: profile?.id || null,
        }),
      });
      const serverRow = Array.isArray(updated) && updated[0] ? updated[0] : null;
      const signedOutAt = serverRow?.signed_out_at || fallbackIso;
      if (typeof setVisitorLogs === "function") {
        setVisitorLogs((prev) =>
          prev.map((v) => (v.id === visitor.id ? { ...v, signed_out_at: signedOutAt } : v))
        );
      }
      if (typeof appendAudit === "function") {
        await appendAudit("Visitors", `Signed out visitor ${visitor.visitor_name}`);
      }
      notify("success", `${visitor.visitor_name} signed out.`);
    } catch (err) {
      console.error("Visitor sign-out failed:", err);
      notify(
        "error",
        typeof formatError === "function" ? formatError(err) : "Could not sign out visitor."
      );
    }
  };

  const body = (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Visitors &amp; Students On Site ({onSiteVisitors.length})
          </h2>
          <p className="text-xs text-stone-500">
            Anyone signed in here is automatically included in your Fire Roll Call checklist.
          </p>
        </div>
        <span
          className={
            "text-xs font-medium px-2.5 py-1 rounded-full " +
            (onSiteVisitors.length > 0
              ? "bg-amber-100 text-amber-950"
              : "bg-stone-100 text-stone-600")
          }
        >
          {onSiteVisitors.length} on site now
        </span>
      </div>

      {/* Sign-In Form */}
      <form
        onSubmit={handleSignIn}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 rounded-xl bg-stone-50 border border-stone-200 p-3.5"
      >
        <input
          required
          placeholder="Visitor full name *"
          value={form.visitorName}
          onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
        />
        <input
          placeholder="Company / organisation"
          value={form.organisation}
          onChange={(e) => setForm({ ...form, organisation: e.target.value })}
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
        />
        <select
          aria-label="Purpose of visit"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
        >
          {PURPOSE_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
        >
          {busy ? "Signing in..." : "Sign in visitor"}
        </button>

        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-4 pt-1 text-xs">
          <label className="flex items-center gap-2 min-h-[36px] text-stone-800">
            <input
              type="checkbox"
              checked={form.dbsChecked}
              onChange={(e) => setForm({ ...form, dbsChecked: e.target.checked })}
            />
            DBS / ID verified
          </label>
          <label className="flex items-center gap-2 min-h-[36px] text-amber-950 font-medium">
            <input
              type="checkbox"
              checked={form.escortedOnly}
              onChange={(e) => setForm({ ...form, escortedOnly: e.target.checked })}
            />
            Escorted at all times (never left alone with children)
          </label>
          {rooms.length > 0 && (
            <select
              aria-label="Visiting room"
              value={form.visitingRoomId}
              onChange={(e) => setForm({ ...form, visitingRoomId: e.target.value })}
              className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="">All areas / office</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </form>

      {/* Active On-Site List */}
      {onSiteVisitors.length === 0 ? (
        <p className="text-sm text-stone-500">No visitors or students currently signed in.</p>
      ) : (
        <div className="divide-y divide-stone-100">
          {onSiteVisitors.map((v) => (
            <div key={v.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-stone-900">{v.visitor_name}</p>
                  {v.organisation && (
                    <span className="text-xs text-stone-500">· {v.organisation}</span>
                  )}
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {v.purpose}
                  </span>
                  {v.escorted_only && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-950">
                      Escorted only
                    </span>
                  )}
                  {v.dbs_checked && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                      DBS / ID ✓
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500">
                  Signed in: {formatDateTimeUK(v.signed_in_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSignOut(v)}
                className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                Sign out
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  if (isStandalonePreview) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900">
        <div className="max-w-4xl mx-auto">{body}</div>
      </div>
    );
  }

  return body;
}
