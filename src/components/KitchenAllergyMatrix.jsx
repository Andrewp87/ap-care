import React, { useMemo, useState } from "react";
import { classifyChildAllergies } from "../lib/allergies";

// ============================================================================
// AP Care — Pilot-Ready Feature: Kitchen Allergy & Weaning Matrix
// - Shows ONLY children who are currently signed in right now
// - Highlights allergies & severe anaphylaxis risks (EpiPen / Jext) clearly
// - Displays weaning / eating stage (EYFS 2026 para 3.67) per child
// - Built-in filter: "Allergies & weaning only" vs "All signed-in children"
// - One-click "Print for Serving Hatch" (clean A4 landscape/portrait print CSS)
// - Self-contained: previews cleanly standalone or embedded in Floor & Ratios
// ============================================================================

function ukTodayDateLabel() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function ukTimeNow() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toTimeString().slice(0, 5);
  }
}

function isWeaningStageSpecial(stage) {
  const s = String(stage || "").trim();
  if (!s) return false;
  return !/^family foods/i.test(s);
}

// Sample preview data ONLY used when opened standalone outside src/App.jsx
const PREVIEW_ROOMS = [
  { id: "r1", name: "Acorns (Under 2s)" },
  { id: "r2", name: "Buttercups (2-year-olds)" },
  { id: "r3", name: "Oaks (3–4 years)" },
];

const PREVIEW_CHILDREN = [
  {
    id: "c1",
    first_name: "Amira",
    last_name: "Khan",
    room_id: "r1",
    allergies: "Dairy & egg (Mild)",
    allergies_structured: [{ allergen: "Dairy & egg", severity: "mild", symptoms: "Hives", medicine: "Antihistamine" }],
    weaning_stage: "Mashed & soft finger foods",
  },
  {
    id: "c2",
    first_name: "Oliver",
    last_name: "Bennett",
    room_id: "r1",
    allergies: "No known allergies",
    weaning_stage: "Milk only (under 6m)",
  },
  {
    id: "c3",
    first_name: "Noah",
    last_name: "Clarke",
    room_id: "r2",
    allergies: "Peanut & tree nut (Severe)",
    allergies_structured: [{ allergen: "Peanut & tree nut", severity: "severe", medicine: "EpiPen Jr" }],
    weaning_stage: "Family foods (choking-safe prep)",
  },
  {
    id: "c4",
    first_name: "Isla",
    last_name: "Davies",
    room_id: "r3",
    allergies: "Wheat / gluten (avoid gluten)",
    weaning_stage: "Mashed & soft finger foods",
  },
];

export default function KitchenAllergyMatrix({
  childrenRoster = null,
  openChildAttMap = null,
  rooms = null,
  settingName = "AP Care Setting",
  embedded = true,
}) {
  const isStandalonePreview = !childrenRoster;
  const activeChildren = isStandalonePreview ? PREVIEW_CHILDREN : childrenRoster;
  const activeRooms = isStandalonePreview ? PREVIEW_ROOMS : rooms || [];
  const activeOpenMap = isStandalonePreview
    ? { c1: true, c2: true, c3: true, c4: true }
    : openChildAttMap || {};

  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState("all");

  const signedInChildren = useMemo(() => {
    return (activeChildren || [])
      .filter((c) => Boolean(activeOpenMap[c.id]))
      .map((c) => {
        const allergy = classifyChildAllergies(c);
        const room = activeRooms.find((r) => r.id === c.room_id);
        const specialWeaning = isWeaningStageSpecial(c.weaning_stage);
        return {
          ...c,
          roomName: room?.name || "Unassigned",
          allergy,
          specialWeaning,
          isFlagged: allergy.hasAllergy || specialWeaning,
        };
      })
      .sort((a, b) => {
        // Severe confirmed allergies first, then unconfirmed legacy allergies, then other allergies
        if (a.allergy.isSevere !== b.allergy.isSevere) return a.allergy.isSevere ? -1 : 1;
        if (a.allergy.needsSeverityConfirm !== b.allergy.needsSeverityConfirm) {
          return a.allergy.needsSeverityConfirm ? -1 : 1;
        }
        if (a.allergy.hasAllergy !== b.allergy.hasAllergy) return a.allergy.hasAllergy ? -1 : 1;
        return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`);
      });
  }, [activeChildren, activeOpenMap, activeRooms]);

  const summary = useMemo(() => {
    let totalIn = signedInChildren.length;
    let allergyCount = 0;
    let severeCount = 0;
    let weaningCount = 0;
    for (const c of signedInChildren) {
      if (c.allergy.hasAllergy) allergyCount += 1;
      if (c.allergy.isSevere) severeCount += 1;
      if (c.specialWeaning) weaningCount += 1;
    }
    return { totalIn, allergyCount, severeCount, weaningCount };
  }, [signedInChildren]);

  const displayedChildren = useMemo(() => {
    return signedInChildren.filter((c) => {
      if (selectedRoomId !== "all" && c.room_id !== selectedRoomId) return false;
      if (onlyFlagged && !c.isFlagged) return false;
      return true;
    });
  }, [signedInChildren, selectedRoomId, onlyFlagged]);

  const body = (
    <section
      id="apcare-kitchen-matrix-print"
      className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4"
    >
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #apcare-kitchen-matrix-print,
          #apcare-kitchen-matrix-print * {
            visibility: visible !important;
          }
          #apcare-kitchen-matrix-print {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 16px !important;
            background: #ffffff !important;
          }
          .kitchen-print-hide { display: none !important; }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Kitchen Allergy &amp; Weaning Matrix (Live — Signed-In Only)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {settingName} · {ukTodayDateLabel()} · Printed/checked {ukTimeNow()} · EYFS 2026 para 3.65–3.68
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 kitchen-print-hide">
          <select
            aria-label="Filter kitchen matrix by room"
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-800"
          >
            <option value="all">All rooms</option>
            {activeRooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={onlyFlagged}
            onClick={() => setOnlyFlagged((v) => !v)}
            className={
              "min-h-[40px] px-3 rounded-lg border text-xs font-semibold transition-colors " +
              (onlyFlagged
                ? "bg-amber-100 border-amber-400 text-amber-950"
                : "bg-white border-stone-300 text-stone-700 hover:bg-stone-50")
            }
          >
            {onlyFlagged ? "Showing allergies/weaning only" : "Filter allergies & weaning"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] px-4 rounded-lg bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#094a36]"
          >
            Print for serving hatch
          </button>
        </div>
      </div>

      {/* Summary Pills */}
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 font-medium">
          Signed in: {summary.totalIn}
        </span>
        <span
          className={
            "px-2.5 py-1 rounded-full font-semibold " +
            (summary.severeCount > 0
              ? "bg-[#B42318] text-white"
              : "bg-stone-100 text-stone-600")
          }
        >
          Severe / Auto-injector: {summary.severeCount}
        </span>
        <span
          className={
            "px-2.5 py-1 rounded-full font-medium " +
            (summary.allergyCount > 0
              ? "bg-amber-100 text-amber-950 border border-amber-300"
              : "bg-emerald-50 text-emerald-900")
          }
        >
          Total allergies: {summary.allergyCount}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 font-medium">
          Modified weaning / texture: {summary.weaningCount}
        </span>
      </div>

      {/* Choking-Safe Reminder */}
      <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-3.5 py-2 text-xs text-amber-950">
        <strong>Choking-safe prep (EYFS 2026 para 3.68):</strong> Always quarter grapes,
        cherry tomatoes &amp; strawberries lengthways, remove pips/stones, and serve seated under
        close adult supervision.
      </div>

      {/* Live Table */}
      {displayedChildren.length === 0 ? (
        <p className="text-sm text-stone-500 py-2">
          {signedInChildren.length === 0
            ? "No children are currently signed in."
            : "No signed-in children match the selected filter."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-stone-200 text-stone-600">
                <th className="py-2 pr-3 font-semibold">Child</th>
                <th className="py-2 pr-3 font-semibold">Room</th>
                <th className="py-2 pr-3 font-semibold">Allergy / Medical Alert</th>
                <th className="py-2 font-semibold">Weaning / Eating Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {displayedChildren.map((c) => (
                <tr
                  key={c.id}
                  className={
                    c.allergy.isSevere
                      ? "bg-red-50/70"
                      : c.allergy.hasAllergy
                      ? "bg-amber-50/40"
                      : ""
                  }
                >
                  <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">
                    {c.first_name} {c.last_name}
                  </td>
                  <td className="py-2.5 pr-3 text-stone-600 whitespace-nowrap">
                    {c.roomName}
                  </td>
                  <td className="py-2.5 pr-3">
                    {c.allergy.isSevere ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B42318] text-white font-semibold">
                        SEVERE: {c.allergy.label}
                      </span>
                    ) : c.allergy.needsSeverityConfirm ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 font-semibold">
                          {c.allergy.label}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-900 border border-red-300 font-semibold text-[11px]">
                          Severity needs confirming
                        </span>
                      </div>
                    ) : c.allergy.hasAllergy ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 font-semibold">
                        {c.allergy.label}
                      </span>
                    ) : (
                      <span className="text-stone-400">No known allergies</span>
                    )}
                  </td>
                  <td className="py-2.5">
                    {c.weaning_stage ? (
                      <span
                        className={
                          "inline-flex px-2 py-0.5 rounded-full font-medium " +
                          (c.specialWeaning
                            ? "bg-sky-100 text-sky-900"
                            : "bg-stone-100 text-stone-700")
                        }
                      >
                        {c.weaning_stage}
                      </span>
                    ) : (
                      <span className="text-stone-400">Not set</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  if (!embedded || isStandalonePreview) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900">
        <div className="max-w-5xl mx-auto">{body}</div>
      </div>
    );
  }

  return body;
}
