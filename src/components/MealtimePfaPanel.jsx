import React, { useMemo, useState } from "react";
import PagedHistoryPanel from "./PagedHistoryPanel";

// ============================================================================
// Sapling (AP Care) — Part 5.4: First Aider at Mealtimes (EYFS 2026 para 3.67)
// - Confirms a Paediatric First Aid (PFA) holder is present at each meal/snack
// - Highlights signed-in valid PFA staff and warns if none are currently on site
// ============================================================================

const MEAL_SLOTS = ["Breakfast", "Morning snack", "Lunch", "Afternoon snack", "Tea"];

function ukTodayISO() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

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

export default function MealtimePfaPanel({
  rooms = [],
  floorPfaList = [],
  openStaffIds = null,
  profile = null,
  supabaseFetch = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  fetchImpl = fetch,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const [roomId, setRoomId] = useState("");
  const [mealSlot, setMealSlot] = useState("Lunch");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [customFirstAider, setCustomFirstAider] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const validPfaStaff = useMemo(
    () => (floorPfaList || []).filter((s) => s.pfa_status === "valid" || s.pfa_status === "expiring"),
    [floorPfaList]
  );

  const signedInValidPfa = useMemo(() => {
    if (!openStaffIds) return validPfaStaff;
    return validPfaStaff.filter((s) => openStaffIds.has(String(s.id)));
  }, [validPfaStaff, openStaffIds]);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!supabaseFetch || !profile?.setting_id) return;

    const chosenStaff = (floorPfaList || []).find((s) => String(s.id) === String(selectedStaffId));
    const firstAiderName = chosenStaff ? chosenStaff.staff_name : customFirstAider.trim();
    if (!firstAiderName) {
      showToast?.("error", "Please select or enter the Paediatric First Aider present for this meal.");
      return;
    }

    const roomObj = (rooms || []).find((r) => String(r.id) === String(roomId));
    setBusy(true);
    try {
      await supabaseFetch("/rest/v1/mealtime_pfa_checks", {
        method: "POST",
        body: JSON.stringify({
          setting_id: profile.setting_id,
          room_id: roomObj ? roomObj.id : null,
          room_name: roomObj ? roomObj.name : "All rooms",
          meal_date: ukTodayISO(),
          meal_slot: mealSlot,
          first_aider_scr_id: chosenStaff ? chosenStaff.id : null,
          first_aider_name: firstAiderName,
          pfa_verified: chosenStaff ? chosenStaff.pfa_status === "valid" || chosenStaff.pfa_status === "expiring" : true,
          confirmed_by_user_id: profile.id || null,
          confirmed_by_name: profile.full_name || "Staff",
          notes: notes.trim() || null,
        }),
      });
      await appendAudit?.(
        "Health & Safety",
        `Confirmed Paediatric First Aider (${firstAiderName}) present for ${mealSlot} (${roomObj ? roomObj.name : "All rooms"})`
      );
      showToast?.("success", `Mealtime first aider confirmed for ${mealSlot}.`);
      setNotes("");
      setRefreshTick((n) => n + 1);
    } catch (err) {
      console.error("Save mealtime PFA check failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not save mealtime first aider check.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            First Aider at Mealtimes (EYFS 2026 para 3.67)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Confirm a current Paediatric First Aid (PFA) holder is in sight and hearing whenever children eat.
          </p>
        </div>
        <span
          className={
            "text-xs font-semibold px-2.5 py-1 rounded-full " +
            (signedInValidPfa.length > 0
              ? "bg-emerald-100 text-emerald-900"
              : "bg-amber-100 text-amber-950 border border-amber-300")
          }
        >
          {signedInValidPfa.length > 0
            ? `${signedInValidPfa.length} valid PFA holder${signedInValidPfa.length === 1 ? "" : "s"} signed in`
            : "No valid PFA holder signed in"}
        </span>
      </div>

      <form onSubmit={handleConfirm} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
          <label htmlFor="meal-room" className="block text-xs font-medium mb-1">
            Room
          </label>
          <select
            id="meal-room"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            <option value="">All rooms</option>
            {(rooms || []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="meal-slot" className="block text-xs font-medium mb-1">
            Meal / snack *
          </label>
          <select
            id="meal-slot"
            value={mealSlot}
            onChange={(e) => setMealSlot(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
          >
            {MEAL_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="meal-pfa-staff" className="block text-xs font-medium mb-1">
            Named PFA first aider *
          </label>
          {validPfaStaff.length > 0 ? (
            <select
              id="meal-pfa-staff"
              required
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
            >
              <option value="">Select PFA holder...</option>
              {validPfaStaff.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.staff_name}
                  {openStaffIds?.has(String(st.id)) ? " (Signed in)" : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="meal-pfa-staff"
              required
              placeholder="First aider full name"
              value={customFirstAider}
              onChange={(e) => setCustomFirstAider(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
            />
          )}
        </div>

        <div className="flex gap-2">
          <input
            aria-label="Mealtime notes"
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="flex-1 min-w-0 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50 shrink-0"
          >
            {busy ? "Saving..." : "Confirm PFA"}
          </button>
        </div>
      </form>

      <PagedHistoryPanel
        embedded={true}
        title="Mealtime PFA Confirmation Log"
        table="mealtime_pfa_checks"
        settingId={profile?.setting_id}
        orderColumn="created_at"
        dateColumn="created_at"
        pageSize={15}
        refreshKey={refreshTick}
        supabaseUrl={supabaseUrl}
        supabaseAnonKey={supabaseAnonKey}
        accessToken={accessToken}
        fetchImpl={fetchImpl}
        emptyMessage="No mealtime first aider checks recorded yet."
        renderContent={(pageRows) => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {pageRows.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-stone-200 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-stone-900">
                    {row.meal_slot} · {row.room_name || "All rooms"}
                  </p>
                  <p className="text-stone-700">
                    First aider: <strong>{row.first_aider_name}</strong>
                    {row.notes ? ` · ${row.notes}` : ""}
                  </p>
                  <p className="text-stone-500">
                    Confirmed by {row.confirmed_by_name || "Staff"} · {formatDateTimeUK(row.created_at)}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                  PFA present
                </span>
              </div>
            ))}
          </div>
        )}
      />
    </section>
  );
}
