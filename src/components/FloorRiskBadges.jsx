import React, { useMemo } from "react";
import { classifyChildAllergies } from "../lib/allergies";

// ============================================================================
// AP Care — Floor Risk Badges Component (Task 4.5)
// Surfaces high-contrast safety badges directly on Floor room cards:
//   1. Allergy (Amber — all staff)
//   2. Medication Due / Active Med (Red / Indigo — all staff, one-tap to Health)
//   3. Safeguarding Open Flag (Red — DSL & Site Owner ONLY, discreet label)
//   4. Asleep Now (Purple — all staff, shows active cot)
// ============================================================================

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

function toUkDateISO(isoValue) {
  if (!isoValue) return "";
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return String(isoValue).slice(0, 10);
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

function ukMinutesNow() {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
    return h * 60 + m;
  } catch {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
}

function parseTimeToMinutes(timeStr) {
  const match = String(timeStr || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/**
 * Renders inline risk badges for a single child row on the Floor tab.
 * When rendered with no `child` prop (e.g. in standalone Preview), displays
 * sample Floor cards illustrating all badge states.
 */
export default function FloorRiskBadges({
  child,
  medConsents = [],
  medLogs = [],
  safeguardingRecords = [],
  sleepLogs = [],
  isSiteOwnerOrDsl = false,
  onOpenHealth = null,
  onOpenProfile = null,
}) {
  // Standalone preview showcase when opened directly outside src/App.jsx
  if (!child) {
    const today = ukTodayISO();
    const previewChildren = [
      {
        child: {
          id: "c1",
          first_name: "Arthur",
          last_name: "Pendleton",
          allergies: "Dairy (mild rash)",
        },
        medConsents: [
          {
            id: "mc1",
            child_id: "c1",
            medicine_name: "Calpol",
            dose_times: ["00:01"],
            valid_from: today,
            valid_to: today,
          },
        ],
        medLogs: [],
        safeguardingRecords: [
          { id: "sg1", child_id: "c1", status: "Open" },
        ],
        sleepLogs: [
          {
            id: "sl1",
            child_id: "c1",
            cot_identifier: "Cot 1",
            is_active: true,
            ended_at: null,
          },
        ],
        isSiteOwnerOrDsl: true,
        caption: "DSL / Site Owner view (all 4 badges active)",
      },
      {
        child: {
          id: "c2",
          first_name: "Maya",
          last_name: "Patel",
          allergies: "No known allergies",
        },
        medConsents: [
          {
            id: "mc2",
            child_id: "c2",
            medicine_name: "Inhaler",
            dose_times: [],
            valid_from: today,
            valid_to: "",
          },
        ],
        medLogs: [],
        safeguardingRecords: [
          { id: "sg2", child_id: "c2", status: "Open" },
        ],
        sleepLogs: [],
        isSiteOwnerOrDsl: false,
        caption: "Practitioner view (PRN med shown; DSL flag hidden)",
      },
    ];

    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900 flex items-center justify-center">
        <div className="w-full max-w-lg space-y-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm">
            <h1 className="text-base font-semibold">
              Floor Risk Badges — Standalone Preview
            </h1>
            <p className="text-xs text-stone-500">
              Previewing how badges wrap cleanly inside Floor room cards on
              phone and tablet widths.
            </p>
            <div className="divide-y divide-stone-100">
              {previewChildren.map((item) => (
                <div key={item.child.id} className="py-3 space-y-1.5">
                  <p className="text-[11px] font-medium text-stone-500">
                    {item.caption}
                  </p>
                  <p className="text-sm font-semibold">
                    {item.child.first_name} {item.child.last_name}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-stone-500">Signed in</span>
                    <FloorRiskBadges
                      child={item.child}
                      medConsents={item.medConsents}
                      medLogs={item.medLogs}
                      safeguardingRecords={item.safeguardingRecords}
                      sleepLogs={item.sleepLogs}
                      isSiteOwnerOrDsl={item.isSiteOwnerOrDsl}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const childIdStr = String(child.id || "");
  const childInitials =
    (
      ((child.first_name || "")[0] || "") +
      "." +
      ((child.last_name || "")[0] || "") +
      "."
    ).toUpperCase();

  // 1. Allergy check (structured severity chosen by staff; legacy text flagged for confirmation)
  const allergyInfo = classifyChildAllergies(child);
  const hasAllergy = allergyInfo.hasAllergy;
  const allergyText = allergyInfo.label;

  // 2. Medication status (due within 30 mins / overdue vs active PRN / given)
  const todayStr = ukTodayISO();
  const nowMin = ukMinutesNow(); // the Floor screen redraws every minute
  const medBadge = useMemo(() => {
    const activeConsents = (medConsents || []).filter((c) => {
      if (String(c.child_id) !== childIdStr) return false;
      if (c.voided_at) return false;
      const validTo = String(c.valid_to || "").trim().slice(0, 10);
      if (validTo && validTo < todayStr) return false;
      const validFrom = String(c.valid_from || "").trim().slice(0, 10);
      if (validFrom && validFrom > todayStr) return false;
      return true;
    });

    if (activeConsents.length === 0) return null;

    // Check if any consent has a scheduled dose due now or within 30 minutes
    for (const consent of activeConsents) {
      const rawTimes = Array.isArray(consent.dose_times)
        ? consent.dose_times
        : [];
      const parsedSlots = rawTimes
        .map((t) => ({ label: String(t).trim(), mins: parseTimeToMinutes(t) }))
        .filter((s) => s.mins !== null)
        .sort((a, b) => a.mins - b.mins);

      if (parsedSlots.length === 0) continue;

      const givenTodayCount = (medLogs || []).filter((l) => {
        if (l.voided_at) return false;
        const sameConsent =
          String(l.consent_id || "") === String(consent.id) ||
          (String(l.child_id) === childIdStr &&
            String(l.medicine_name || l.medication_name || "").toLowerCase() ===
              String(consent.medicine_name || "").toLowerCase());
        if (!sameConsent) return false;
        const logDate = toUkDateISO(l.created_at || l.time_given);
        return logDate === todayStr;
      }).length;

      const nextSlot = parsedSlots[givenTodayCount];
      if (nextSlot && nextSlot.mins <= nowMin + 30) {
        return {
          tone: "due",
          label: "Med due: " + consent.medicine_name + " " + nextSlot.label,
        };
      }
    }

    // Otherwise show discreet active medication badge
    const firstMed = activeConsents[0].medicine_name || "Medicine";
    const extraCount = activeConsents.length > 1 ? " +" + (activeConsents.length - 1) : "";
    return {
      tone: "active",
      label: "Active med: " + firstMed + extraCount,
    };
  }, [medConsents, medLogs, childIdStr, todayStr, nowMin]);

  // 3. Safeguarding open flag (DSL & Site Owner ONLY)
  const hasOpenSafeguarding = useMemo(() => {
    if (!isSiteOwnerOrDsl) return false;
    return (safeguardingRecords || []).some((rec) => {
      const matchesChild =
        String(rec.child_id || "") === childIdStr ||
        (!rec.child_id && rec.child_initials === childInitials);
      if (!matchesChild) return false;
      const statusLower = String(rec.status || "open").trim().toLowerCase();
      return statusLower !== "closed" && statusLower !== "resolved";
    });
  }, [safeguardingRecords, childIdStr, childInitials, isSiteOwnerOrDsl]);

  // 4. Active sleep session check
  const activeSleep = useMemo(() => {
    return (
      (sleepLogs || []).find(
        (sl) =>
          String(sl.child_id) === childIdStr &&
          sl.is_active !== false &&
          !sl.ended_at
      ) || null
    );
  }, [sleepLogs, childIdStr]);

  return (
    <>
      {hasAllergy && (
        <span
          className={
            allergyInfo.isSevere
              ? "inline-flex items-center text-xs font-semibold bg-[#B42318] text-white px-2 py-0.5 rounded-full"
              : "inline-flex items-center text-xs font-semibold bg-amber-100 text-amber-950 border border-amber-300 px-2 py-0.5 rounded-full"
          }
        >
          Allergy: {allergyText}
          {allergyInfo.needsSeverityConfirm ? " · Severity needs confirming" : ""}
        </span>
      )}

      {medBadge && (
        <button
          type="button"
          onClick={() => {
            if (typeof onOpenHealth === "function") onOpenHealth();
          }}
          title="Open Medicines & Accidents"
          className={
            "inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border transition-colors " +
            (medBadge.tone === "due"
              ? "bg-red-100 text-red-900 border-red-300 hover:bg-red-200"
              : "bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100")
          }
        >
          {medBadge.label}
        </button>
      )}

      {hasOpenSafeguarding && (
        <button
          type="button"
          onClick={() => {
            if (typeof onOpenProfile === "function") onOpenProfile(child);
          }}
          title="Open Child Profile (DSL Safeguarding)"
          className="inline-flex items-center text-xs font-semibold bg-[#B42318] text-white px-2 py-0.5 rounded-full hover:bg-red-800"
        >
          DSL: Open
        </button>
      )}

      {activeSleep && (
        <span className="inline-flex items-center text-xs font-medium bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-full">
          Asleep ({activeSleep.cot_identifier || "Cot"})
        </span>
      )}
    </>
  );
}
