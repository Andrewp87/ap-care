import React, { useEffect, useMemo, useState } from "react";
import BRAND from "../config/brand";
import SuggestedActivities from "./SuggestedActivities";
// ============================================================================
// AP Care — Dedicated Parent Portal Shell (Task 4.6)
// Rendered automatically when a signed-in user has profile.role === 'parent'.
// Strictly scoped to linked children (enforced by Postgres RLS).
// ============================================================================

function ukDateISO(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function ukTodayISO() {
  return ukDateISO(Date.now());
}

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "2-digit",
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

export default function ParentPortalShell({
  session,
  profile,
  settingInfo,
  supabaseFetch,
  onSignOut,
  showToast,
  formatError,
}) {
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [linkedChildren, setLinkedChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [observations, setObservations] = useState([]);
  const [messages, setMessages] = useState([]);

  // Home Voice form
  const [voiceText, setVoiceText] = useState("");
  const [voiceBusy, setVoiceBusy] = useState(false);

  // Message form
  const [msgText, setMsgText] = useState("");
  const [msgBusy, setMsgBusy] = useState(false);

  // Collection PIN rotation form
  const [pin1, setPin1] = useState("");
  const [pin2, setPin2] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const [portalView, setPortalView] = useState("child");
  const loadParentData = async () => {
    if (!session?.accessToken || !profile?.setting_id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // The database sends only what this page shows. Parents cannot read the full child record,
      // because it holds the other parent's contact details.
      const page = await supabaseFetch("/rest/v1/rpc/get_parent_portal", { method: "POST" });
      const kids = page.children;
      setLinkedChildren(kids);
      setSelectedChildId((prev) =>
        prev && kids.some((k) => k.id === prev) ? prev : kids[0]?.id || ""
      );
      setAttendance(page.attendance);
      setObservations(page.observations);
      setMessages(page.messages);
      setLoadFailed(false);
    } catch (err) {
      // Keeps what was on screen and says so, instead of looking like "no records"
      console.error("Parent portal load failed:", err);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParentData();
  }, [session?.userId, profile?.setting_id]);

  const activeChild = useMemo(
    () => linkedChildren.find((c) => c.id === selectedChildId) || null,
    [linkedChildren, selectedChildId]
  );

  const childAttendance = useMemo(
    () => attendance.filter((r) => r.child_id === selectedChildId),
    [attendance, selectedChildId]
  );

  const openAttendance = useMemo(
    // Today only: a sign-in left open from an earlier day does not mean the child is here.
    () =>
      childAttendance.find((r) => !r.signed_out_at && ukDateISO(r.signed_in_at) === ukTodayISO()) ||
      null,
    [childAttendance]
  );

  const childObservations = useMemo(
    () => observations.filter((o) => o.child_id === selectedChildId),
    [observations, selectedChildId]
  );

  const childMessages = useMemo(
    () => messages.filter((m) => m.child_id === selectedChildId),
    [messages, selectedChildId]
  );

  const handleShareHomeVoice = async (e) => {
    e.preventDefault();
    if (!selectedChildId || !voiceText.trim()) return;
    setVoiceBusy(true);
    try {
      const note = voiceText.trim();
      const created = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: selectedChildId,
          framework_used: "EYFS 2026",
          developmental_area: "Communication and Language",
          what_child_can_do: note,
          next_steps: "Share with key person at next handover",
          notice: note,
          parent_carer_contribution: note,
          parent_voice_category: "Home Voice",
          source_type: "parent",
          approval_status: "approved",
          observation_date: ukTodayISO(),
          created_by: session.userId,
          practitioner: profile.full_name || "Parent / Carer",
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setObservations((prev) => [created[0], ...prev]);
      }
      setVoiceText("");
      if (typeof showToast === "function") {
        showToast("success", "Home Voice note shared with the setting.");
      }
    } catch (err) {
      console.error("Parent Home Voice failed:", err);
      if (typeof showToast === "function") {
        showToast(
          "error",
          typeof formatError === "function"
            ? formatError(err)
            : "Could not share Home Voice note."
        );
      }
    } finally {
      setVoiceBusy(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedChildId || !msgText.trim()) return;
    setMsgBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: selectedChildId,
          sender_id: session.userId,
          sender_name: profile.full_name || session.email || "Parent / Carer",
          sender_role: "parent",
          message_text: msgText.trim(),
          created_at: new Date().toISOString(),
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setMessages((prev) => [created[0], ...prev]);
      }
      setMsgText("");
      if (typeof showToast === "function") {
        showToast("success", "Message sent to the setting.");
      }
    } catch (err) {
      console.error("Parent message failed:", err);
      if (typeof showToast === "function") {
        showToast(
          "error",
          typeof formatError === "function"
            ? formatError(err)
            : "Could not send message."
        );
      }
    } finally {
      setMsgBusy(false);
    }
  };

  const handleRotatePin = async (e) => {
    e.preventDefault();
    if (!selectedChildId) return;
    if (!/^\d{4}$/.test(pin1) || pin1 !== pin2) {
      if (typeof showToast === "function") {
        showToast("error", "Enter matching 4-digit PINs.");
      }
      return;
    }
    setPinBusy(true);
    try {
      await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: JSON.stringify({ p_child_id: selectedChildId, p_pin: pin1 }),
      });
      setPin1("");
      setPin2("");
      if (typeof showToast === "function") {
        showToast("success", "Collection PIN updated.");
      }
    } catch (err) {
      console.error("Parent PIN update failed:", err);
      if (typeof showToast === "function") {
        showToast(
          "error",
          typeof formatError === "function"
            ? formatError(err)
            : "Could not update PIN."
        );
      }
    } finally {
      setPinBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-stone-900 font-sans pb-16">
      <style>{".pin-masked { -webkit-text-security: disc; }"}</style>

      <header className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm shrink-0">
              {BRAND.mark}
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">
                {settingInfo?.name || BRAND.name} — Parent Portal
              </h1>
              <p className="text-xs text-stone-500">
                {profile?.full_name || session?.email} · Parent Account · {BRAND.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadParentData}
              disabled={loading}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

       <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPortalView("child")}
            className={
              "min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors " +
              (portalView === "child"
                ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50")
            }
          >
            My Child
          </button>
          <button
            type="button"
            onClick={() => setPortalView("activities")}
            className={
              "min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors " +
              (portalView === "activities"
                ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50")
            }
          >
            Ideas at Home
          </button>
        </div>

        {loadFailed && !loading && (
          <section
            role="alert"
            className="rounded-2xl border-2 border-[#B42318] bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-900"
          >
            <span>Some information could not be loaded. Check your connection and try again.</span>
            <button
              type="button"
              onClick={loadParentData}
              className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white font-medium"
            >
              Retry
            </button>
          </section>
        )}
        {portalView === "activities" ? (
          <SuggestedActivities
            embedded={true}
            defaultContext="home"
            lockContext={true}
            childName={activeChild ? activeChild.first_name : ""}
          />
        ) : loading ? (
          <div className="h-32 rounded-2xl bg-stone-200 animate-pulse" />
        ) : linkedChildren.length === 0 && loadFailed ? null : linkedChildren.length === 0 ? (
          <section className="rounded-2xl bg-white border border-stone-200 p-6 text-center space-y-2">
            <h2 className="text-base font-semibold">No child linked yet</h2>
            <p className="text-sm text-stone-600">
              Your parent account is signed in, but no child profile is linked
              to it yet. Please ask the setting manager to link your child.
            </p>
          </section>
        ) : (
          <>
            {/* Child Switcher (when parent has multiple children) */}
            {linkedChildren.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {linkedChildren.map((kid) => {
                  const active = kid.id === selectedChildId;
                  return (
                    <button
                      key={kid.id}
                      type="button"
                      onClick={() => setSelectedChildId(kid.id)}
                      className={
                        "min-h-[44px] px-4 rounded-xl text-sm font-medium border " +
                        (active
                          ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                          : "bg-white text-stone-800 border-stone-300 hover:bg-stone-50")
                      }
                    >
                      {kid.first_name} {kid.last_name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Attendance Status Card */}
            {activeChild && (
              <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {activeChild.first_name} {activeChild.last_name}
                    </h2>
                    <p className="text-xs text-stone-500">
                      DOB: {activeChild.date_of_birth || "—"}
                      {activeChild.weaning_stage
                        ? " · " + activeChild.weaning_stage
                        : ""}
                      {activeChild.key_person_name
                        ? " · Key person: " + activeChild.key_person_name
                        : ""}
                    </p>
                  </div>
                  <span
                    className={
                      "text-xs font-semibold px-3 py-1 rounded-full " +
                      (openAttendance
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-100 text-stone-700")
                    }
                  >
                    {openAttendance ? "In setting now" : "Signed out"}
                  </span>
                </div>
                {openAttendance && (
                  <p className="text-xs text-stone-600">
                    Signed in today at{" "}
                    {formatDateTimeUK(openAttendance.signed_in_at)}.
                  </p>
                )}
                {activeChild.allergies && (
                  <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <strong>Allergies / care notes:</strong>{" "}
                    {activeChild.allergies}
                  </p>
                )}
              </section>
            )}

            <p className="text-xs text-stone-600">
              Your messages and Home Voice notes are private between you and the nursery team — other
              parents or carers linked to your child cannot see them.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Home Voice + Recent Observations */}
              <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                <h2 className="text-base font-semibold">
                  Home Voice &amp; Learning
                </h2>
                <form onSubmit={handleShareHomeVoice} className="space-y-3">
                  <textarea
                    rows={3}
                    required
                    placeholder="Share something your child enjoyed, tried, or said at home..."
                    value={voiceText}
                    onChange={(e) => setVoiceText(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={voiceBusy || !voiceText.trim()}
                    className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                  >
                    {voiceBusy ? "Sharing..." : "Share Home Voice note"}
                  </button>
                </form>

                <div className="border-t border-stone-200 pt-3 space-y-2">
                  {childObservations.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      No observations or Home Voice notes yet.
                    </p>
                  ) : (
                    childObservations.slice(0, 10).map((o) => (
                      <div
                        key={o.id}
                        className="rounded-xl border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold">
                            {o.source_type === "parent"
                              ? "Home Voice"
                              : o.developmental_area || "Observation"}
                          </span>
                          <span className="text-stone-500">
                            {formatDateTimeUK(o.created_at)}
                          </span>
                        </div>
                        <p className="text-stone-700">
                          {o.parent_carer_contribution ||
                            o.notice ||
                            o.what_child_can_do}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Messages + Collection PIN */}
              <div className="space-y-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold">
                    Messages with the Setting
                  </h2>
                  <form onSubmit={handleSendMessage} className="space-y-3">
                    <textarea
                      rows={2}
                      required
                      placeholder="Send a message to your child's room team..."
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={msgBusy || !msgText.trim()}
                      className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                    >
                      {msgBusy ? "Sending..." : "Send message"}
                    </button>
                  </form>

                  <div className="border-t border-stone-200 pt-3 space-y-2 max-h-60 overflow-y-auto">
                    {childMessages.length === 0 ? (
                      <p className="text-xs text-stone-500">No messages yet.</p>
                    ) : (
                      childMessages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-stone-200 p-3 text-xs space-y-1"
                        >
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold">
                              {m.sender_name || "Setting"}
                            </span>
                            <span className="text-stone-500">
                              {formatDateTimeUK(m.created_at)}
                            </span>
                          </div>
                          <p className="text-stone-700">{m.message_text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">
                    4-Digit Collection PIN
                  </h2>
                  <form onSubmit={handleRotatePin} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        placeholder="New PIN"
                        value={pin1}
                        onChange={(e) =>
                          setPin1(
                            e.target.value.replace(/\D/g, "").slice(0, 4)
                          )
                        }
                        className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                      <input
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        placeholder="Confirm PIN"
                        value={pin2}
                        onChange={(e) =>
                          setPin2(
                            e.target.value.replace(/\D/g, "").slice(0, 4)
                          )
                        }
                        className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={pinBusy}
                      className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                    >
                      {pinBusy ? "Updating..." : "Update Collection PIN"}
                    </button>
                  </form>
                </section>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
