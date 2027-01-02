import React, { useMemo, useState } from "react";

// ============================================================================
// Sapling by AP Care — Weekly Child Booking Patterns & Room Ratio Forecast
// - Set each child's regular Mon–Fri sessions (Full Day, Morning, Afternoon, Custom)
// - Forecasts upcoming room occupancy, spare spaces vs registered room capacity,
//   and minimum EYFS 2026 staff ratios based on each child's exact age on each date
// - Saves via early_years.save_child_weekly_pattern (zero-delete history + syncs expected_days)
// ============================================================================

const DAYS = [
  { num: 1, short: "Mon", label: "Monday" },
  { num: 2, short: "Tue", label: "Tuesday" },
  { num: 3, short: "Wed", label: "Wednesday" },
  { num: 4, short: "Thu", label: "Thursday" },
  { num: 5, short: "Fri", label: "Friday" },
];

const SESSION_OPTIONS = [
  { value: "none", label: "Not booked", start: "", end: "" },
  { value: "full_day", label: "Full day (08:00–18:00)", start: "08:00", end: "18:00" },
  { value: "morning", label: "Morning (08:00–13:00)", start: "08:00", end: "13:00" },
  { value: "afternoon", label: "Afternoon (13:00–18:00)", start: "13:00", end: "18:00" },
  { value: "custom", label: "Custom hours", start: "09:00", end: "15:00" },
];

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

function getMondayOfWeekOffset(weekOffset = 0) {
  const today = new Date(`${ukTodayISO()}T12:00:00Z`);
  const day = today.getUTCDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  today.setUTCDate(today.getUTCDate() + diffToMon + weekOffset * 7);
  return today;
}

function addDaysISO(baseDate, offsetDays) {
  const d = new Date(baseDate.getTime());
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function formatShortDateUK(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
    }).format(d);
  } catch {
    return iso;
  }
}

function ageMonthsOnDate(dobStr, targetIso) {
  if (!dobStr || !targetIso) return 36;
  const dob = new Date(`${String(dobStr).slice(0, 10)}T12:00:00Z`);
  const target = new Date(`${targetIso}T12:00:00Z`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(target.getTime())) return 36;
  let months = (target.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (target.getUTCMonth() - dob.getUTCMonth());
  if (target.getUTCDate() < dob.getUTCDate()) months -= 1;
  return Math.max(0, months);
}

// EYFS 2026 England group-provider standard minimum staff count for a mixed-age set of children
function calculateEyfsMinStaff(childrenOnSession, targetIso) {
  if (!childrenOnSession || childrenOnSession.length === 0) return 0;
  let fraction = 0;
  for (const child of childrenOnSession) {
    const months = ageMonthsOnDate(child.date_of_birth, targetIso);
    if (months < 24) fraction += 1 / 3;
    else if (months < 36) fraction += 1 / 5;
    else fraction += 1 / 8;
  }
  return Math.ceil(fraction - 1e-9);
}

function coversSessionBlock(pattern, block) {
  if (!pattern) return false;
  if (pattern.session_type === "full_day") return true;
  if (pattern.session_type === "morning") return block === "am";
  if (pattern.session_type === "afternoon") return block === "pm";
  const start = String(pattern.start_time || "08:00").slice(0, 5);
  const end = String(pattern.end_time || "18:00").slice(0, 5);
  if (block === "am") return start < "13:00" && end > "08:00";
  return start < "18:00" && end > "13:00";
}

function buildEditorDraft(child, activePatternsForChild) {
  const byDay = new Map();
  for (const p of activePatternsForChild || []) {
    byDay.set(Number(p.day_of_week), p);
  }
  const legacyDays = Array.isArray(child?.expected_days) ? child.expected_days : [];

  const draft = {};
  for (const d of DAYS) {
    const row = byDay.get(d.num);
    if (row) {
      draft[d.num] = {
        session_type: row.session_type || "full_day",
        start_time: String(row.start_time || "08:00").slice(0, 5),
        end_time: String(row.end_time || "18:00").slice(0, 5),
        funded_hours_flag: Boolean(row.funded_hours_flag),
      };
    } else if (activePatternsForChild.length === 0 && legacyDays.includes(d.short)) {
      draft[d.num] = {
        session_type: "full_day",
        start_time: "08:00",
        end_time: "18:00",
        funded_hours_flag: false,
      };
    } else {
      draft[d.num] = {
        session_type: "none",
        start_time: "08:00",
        end_time: "18:00",
        funded_hours_flag: false,
      };
    }
  }
  return draft;
}

export default function BookingPatternsPanel({
  rooms = [],
  childrenRoster = [],
  bookingPatterns = [],
  isManagerOrDsl = false,
  supabaseFetch = null,
  onPatternsSaved = null,
  onRoomUpdated = null,
  showToast = null,
  formatError = null,
}) {
  const activeChildren = useMemo(
    () =>
      (Array.isArray(childrenRoster) ? childrenRoster : [])
        .filter((c) => !c.archived && !c.is_archived)
        .sort((a, b) =>
          `${a.first_name || ""} ${a.last_name || ""}`.localeCompare(
            `${b.first_name || ""} ${b.last_name || ""}`
          )
        ),
    [childrenRoster]
  );

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedChildId, setSelectedChildId] = useState(() => activeChildren[0]?.id || "");
  const [savingPattern, setSavingPattern] = useState(false);
  const [capDrafts, setCapDrafts] = useState({});
  const [savingCapId, setSavingCapId] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState(() => ukTodayISO());

  const activePatterns = useMemo(
    () => (Array.isArray(bookingPatterns) ? bookingPatterns : []).filter((p) => p.is_active !== false),
    [bookingPatterns]
  );

  const effectiveChildId =
    selectedChildId && activeChildren.some((c) => c.id === selectedChildId)
      ? selectedChildId
      : activeChildren[0]?.id || "";

  const selectedChild = useMemo(
    () => activeChildren.find((c) => c.id === effectiveChildId) || null,
    [activeChildren, effectiveChildId]
  );

  const patternsByChild = useMemo(() => {
    const map = new Map();
    for (const p of activePatterns) {
      const list = map.get(p.child_id) || [];
      list.push(p);
      map.set(p.child_id, list);
    }
    return map;
  }, [activePatterns]);

  const [draftByChild, setDraftByChild] = useState({});
  const currentDraft = useMemo(() => {
    if (!effectiveChildId) return {};
    if (draftByChild[effectiveChildId]) return draftByChild[effectiveChildId];
    return buildEditorDraft(selectedChild, patternsByChild.get(effectiveChildId) || []);
  }, [effectiveChildId, draftByChild, selectedChild, patternsByChild]);

  const updateDayDraft = (dayNum, patch) => {
    if (!effectiveChildId) return;
    setDraftByChild((prev) => {
      const base = prev[effectiveChildId] || buildEditorDraft(selectedChild, patternsByChild.get(effectiveChildId) || []);
      return {
        ...prev,
        [effectiveChildId]: {
          ...base,
          [dayNum]: { ...base[dayNum], ...patch },
        },
      };
    });
  };

  const mondayDate = useMemo(() => getMondayOfWeekOffset(weekOffset), [weekOffset]);
  const weekDates = useMemo(
    () =>
      DAYS.map((d, idx) => ({
        ...d,
        iso: addDaysISO(mondayDate, idx),
        dateLabel: formatShortDateUK(addDaysISO(mondayDate, idx)),
      })),
    [mondayDate]
  );

  const handleSavePattern = async (e) => {
    e.preventDefault();
    if (!effectiveChildId || !supabaseFetch) return;
    const sessions = [];
    for (const d of DAYS) {
      const item = currentDraft[d.num];
      if (!item || item.session_type === "none") continue;
      if (item.end_time <= item.start_time) {
        showToast?.("error", `${d.label}: end time must be after start time.`);
        return;
      }
      sessions.push({
        day_of_week: d.num,
        session_type: item.session_type,
        start_time: item.start_time,
        end_time: item.end_time,
        funded_hours_flag: Boolean(item.funded_hours_flag),
      });
    }

    setSavingPattern(true);
    try {
      const res = await supabaseFetch("/rest/v1/rpc/save_child_weekly_pattern", {
        method: "POST",
        body: JSON.stringify({
          p_child_id: effectiveChildId,
          p_sessions: sessions,
          p_effective_from: effectiveFrom || ukTodayISO(),
        }),
      });
      setDraftByChild((prev) => {
        const next = { ...prev };
        delete next[effectiveChildId];
        return next;
      });
      await onPatternsSaved?.(effectiveChildId, res);
      showToast?.(
        "success",
        `Saved weekly booking pattern for ${selectedChild?.first_name || "child"} (${sessions.length} day${sessions.length === 1 ? "" : "s"}/week).`
      );
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not save booking pattern.");
    } finally {
      setSavingPattern(false);
    }
  };

  const handleSaveCapacity = async (room) => {
    if (!supabaseFetch || !isManagerOrDsl) return;
    const raw = capDrafts[room.id];
    const parsed = raw === "" || raw === undefined ? null : Number(raw);
    if (parsed !== null && (!Number.isInteger(parsed) || parsed < 1 || parsed > 200)) {
      showToast?.("error", "Enter a whole number between 1 and 200 (or leave blank).");
      return;
    }
    setSavingCapId(room.id);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/update_room_capacity", {
        method: "POST",
        body: JSON.stringify({
          p_room_id: room.id,
          p_max_capacity: parsed,
        }),
      });
      if (updated) onRoomUpdated?.(updated);
      showToast?.("success", `Updated registered capacity for ${room.name}.`);
    } catch (err) {
      showToast?.("error", formatError ? formatError(err) : "Could not save room capacity.");
    } finally {
      setSavingCapId("");
    }
  };

  // Build occupancy + ratio forecast per room x day x AM/PM
  const forecastByRoom = useMemo(() => {
    return (Array.isArray(rooms) ? rooms : []).map((room) => {
      const roomChildren = activeChildren.filter((c) => c.room_id === room.id);
      const daysForecast = weekDates.map((day) => {
        const amKids = [];
        const pmKids = [];
        for (const child of roomChildren) {
          const childPats = patternsByChild.get(child.id) || [];
          const dayPat = childPats.find(
            (p) =>
              Number(p.day_of_week) === day.num &&
              (!p.effective_from || String(p.effective_from).slice(0, 10) <= day.iso) &&
              (!p.effective_to || String(p.effective_to).slice(0, 10) >= day.iso)
          );
          if (dayPat) {
            if (coversSessionBlock(dayPat, "am")) amKids.push(child);
            if (coversSessionBlock(dayPat, "pm")) pmKids.push(child);
          } else if (childPats.length === 0) {
            // Fall back to legacy expected_days so existing nurseries immediately get a forecast
            const legacy = Array.isArray(child.expected_days) ? child.expected_days : [];
            if (legacy.includes(day.short)) {
              amKids.push(child);
              pmKids.push(child);
            }
          }
        }
        const cap = Number.isFinite(Number(room.max_capacity)) && Number(room.max_capacity) > 0
          ? Number(room.max_capacity)
          : null;
        return {
          ...day,
          amCount: amKids.length,
          pmCount: pmKids.length,
          amStaff: calculateEyfsMinStaff(amKids, day.iso),
          pmStaff: calculateEyfsMinStaff(pmKids, day.iso),
          amSpare: cap !== null ? cap - amKids.length : null,
          pmSpare: cap !== null ? cap - pmKids.length : null,
        };
      });
      return { room, daysForecast };
    });
  }, [rooms, activeChildren, weekDates, patternsByChild]);

  return (
    <div className="space-y-6">
      {/* 1. Weekly Occupancy & Ratio Forecast */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              Weekly Occupancy, Spare Spaces &amp; Ratio Forecast
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Calculates booked children, spare spaces against registered room capacity, and minimum EYFS 2026 staff required using each child&apos;s exact age on each date (Under 2s 1:3, Age 2 1:5, Age 3+ 1:8).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Forecast week">
            {[
              { offset: 0, label: "This week" },
              { offset: 1, label: "Next week" },
              { offset: 2, label: "+2 weeks" },
              { offset: 3, label: "+3 weeks" },
            ].map((w) => (
              <button
                key={w.offset}
                type="button"
                onClick={() => setWeekOffset(w.offset)}
                className={
                  "min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors " +
                  (weekOffset === w.offset
                    ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                }
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {forecastByRoom.map(({ room, daysForecast }) => (
            <div key={room.id} className="rounded-xl border border-stone-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">
                    {room.name}
                    {room.age_band ? (
                      <span className="ml-2 text-xs font-normal text-stone-600">
                        ({room.age_band})
                      </span>
                    ) : null}
                  </h3>
                </div>
                {isManagerOrDsl ? (
                  <div className="flex items-center gap-2 text-xs">
                    <label htmlFor={`room-cap-${room.id}`} className="text-stone-600">
                      Registered spaces:
                    </label>
                    <input
                      id={`room-cap-${room.id}`}
                      type="number"
                      min="1"
                      max="200"
                      placeholder="e.g. 12"
                      value={
                        capDrafts[room.id] !== undefined
                          ? capDrafts[room.id]
                          : room.max_capacity ?? ""
                      }
                      onChange={(e) =>
                        setCapDrafts((prev) => ({ ...prev, [room.id]: e.target.value }))
                      }
                      className="w-20 min-h-[32px] rounded border border-stone-300 bg-white px-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingCapId === room.id}
                      onClick={() => handleSaveCapacity(room)}
                      className="min-h-[32px] px-2.5 rounded bg-stone-800 text-white text-xs font-medium hover:bg-stone-900 disabled:opacity-60"
                    >
                      {savingCapId === room.id ? "Saving..." : "Save"}
                    </button>
                  </div>
                ) : room.max_capacity ? (
                  <span className="text-xs text-stone-600">
                    Registered spaces: <strong>{room.max_capacity}</strong>
                  </span>
                ) : null}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-white text-stone-600">
                      <th className="text-left px-3 py-2 font-semibold w-24">Session</th>
                      {daysForecast.map((d) => (
                        <th key={d.iso} className="text-left px-3 py-2 font-semibold">
                          {d.short}{" "}
                          <span className="font-normal text-stone-500">{d.dateLabel}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-stone-700 bg-stone-50/40">
                        Morning
                      </td>
                      {daysForecast.map((d) => (
                        <td key={`${d.iso}-am`} className="px-3 py-2.5 align-top">
                          <div className="font-semibold text-stone-900">
                            {d.amCount} booked
                          </div>
                          <div className="text-[11px] text-stone-600">
                            Min staff: <strong>{d.amStaff}</strong>
                          </div>
                          {d.amSpare !== null && (
                            <span
                              className={
                                "inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold " +
                                (d.amSpare < 0
                                  ? "bg-red-100 text-red-900"
                                  : d.amSpare === 0
                                  ? "bg-amber-100 text-amber-950"
                                  : "bg-emerald-100 text-emerald-900")
                              }
                            >
                              {d.amSpare < 0
                                ? `${Math.abs(d.amSpare)} over capacity`
                                : d.amSpare === 0
                                ? "Full"
                                : `${d.amSpare} spare`}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-stone-700 bg-stone-50/40">
                        Afternoon
                      </td>
                      {daysForecast.map((d) => (
                        <td key={`${d.iso}-pm`} className="px-3 py-2.5 align-top">
                          <div className="font-semibold text-stone-900">
                            {d.pmCount} booked
                          </div>
                          <div className="text-[11px] text-stone-600">
                            Min staff: <strong>{d.pmStaff}</strong>
                          </div>
                          {d.pmSpare !== null && (
                            <span
                              className={
                                "inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold " +
                                (d.pmSpare < 0
                                  ? "bg-red-100 text-red-900"
                                  : d.pmSpare === 0
                                  ? "bg-amber-100 text-amber-950"
                                  : "bg-emerald-100 text-emerald-900")
                              }
                            >
                              {d.pmSpare < 0
                                ? `${Math.abs(d.pmSpare)} over capacity`
                                : d.pmSpare === 0
                                ? "Full"
                                : `${d.pmSpare} spare`}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Child Weekly Booking Pattern Editor */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Child Weekly Booking Pattern
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Set a child&apos;s regular Monday–Friday sessions. Saving automatically keeps expected absence days and the Parent Portal schedule in sync.
          </p>
        </div>

        {activeChildren.length === 0 ? (
          <p className="text-sm text-stone-500">Enrol a child first to set their weekly sessions.</p>
        ) : (
          <form onSubmit={handleSavePattern} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bp-child" className="block text-xs font-medium text-stone-700 mb-1">
                  Child *
                </label>
                <select
                  id="bp-child"
                  value={effectiveChildId}
                  onChange={(e) => setSelectedChildId(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                >
                  {activeChildren.map((c) => {
                    const rm = rooms.find((r) => r.id === c.room_id);
                    return (
                      <option key={c.id} value={c.id}>
                        {c.first_name} {c.last_name}
                        {rm ? ` — ${rm.name}` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label htmlFor="bp-effective" className="block text-xs font-medium text-stone-700 mb-1">
                  Effective from
                </label>
                <input
                  id="bp-effective"
                  type="date"
                  value={effectiveFrom}
                  onChange={(e) => setEffectiveFrom(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              {DAYS.map((d) => {
                const row = currentDraft[d.num] || {
                  session_type: "none",
                  start_time: "08:00",
                  end_time: "18:00",
                  funded_hours_flag: false,
                };
                return (
                  <div
                    key={d.num}
                    className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 flex flex-wrap items-center gap-3"
                  >
                    <span className="w-24 text-sm font-semibold text-stone-900">{d.label}</span>
                    <select
                      aria-label={`${d.label} session type`}
                      value={row.session_type}
                      onChange={(e) => {
                        const val = e.target.value;
                        const opt = SESSION_OPTIONS.find((o) => o.value === val);
                        updateDayDraft(d.num, {
                          session_type: val,
                          ...(opt && opt.start ? { start_time: opt.start, end_time: opt.end } : {}),
                        });
                      }}
                      className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-2.5 text-xs flex-1 min-w-[180px]"
                    >
                      {SESSION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {row.session_type === "custom" && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <input
                          type="time"
                          aria-label={`${d.label} start time`}
                          value={row.start_time}
                          onChange={(e) => updateDayDraft(d.num, { start_time: e.target.value })}
                          className="min-h-[36px] rounded border border-stone-300 bg-white px-2 text-xs"
                        />
                        <span>to</span>
                        <input
                          type="time"
                          aria-label={`${d.label} end time`}
                          value={row.end_time}
                          onChange={(e) => updateDayDraft(d.num, { end_time: e.target.value })}
                          className="min-h-[36px] rounded border border-stone-300 bg-white px-2 text-xs"
                        />
                      </div>
                    )}

                    {row.session_type !== "none" && (
                      <label className="inline-flex items-center gap-1.5 text-xs text-stone-700">
                        <input
                          type="checkbox"
                          checked={Boolean(row.funded_hours_flag)}
                          onChange={(e) =>
                            updateDayDraft(d.num, { funded_hours_flag: e.target.checked })
                          }
                        />
                        Funded hours
                      </label>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={savingPattern}
              className="min-h-[44px] px-5 rounded-xl bg-[#0B5D44] text-white text-sm font-semibold hover:bg-[#084431] disabled:opacity-60"
            >
              {savingPattern ? "Saving weekly pattern..." : "Save weekly booking pattern"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
