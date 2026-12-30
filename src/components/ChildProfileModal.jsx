import React, { useMemo, useState } from "react";

// ============================================================================
// AP Care — Unified Child Profile Modal (Task 4.4)
// Brings together Contacts, Health & Sleep, Learning & SEND, Safeguarding
// (DSL/Owner only), and Edit/PIN management in one accessible tabbed view.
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

function calculateAgeInMonths(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return months;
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

// Safe sample data used ONLY when previewed standalone outside src/App.jsx
const PREVIEW_SAMPLE_CHILD = {
  id: "preview-child-1",
  first_name: "Arthur",
  last_name: "Pendleton",
  date_of_birth: "2024-06-15",
  room_id: "preview-room-1",
  allergies: "Dairy (mild rash)",
  weaning_stage: "Family foods (choking-safe prep)",
  expected_days: ["Mon", "Tue", "Wed"],
  guardian_name: "Claire Pendleton",
  guardian_phone: "07700 900123",
  lives_with: "Both parents",
  parents_details: [
    {
      name: "Claire Pendleton",
      address: "14 Oakwood Lane, Durham, DH1 2AB",
      phone: "07700 900123",
      parental_responsibility: true,
    },
  ],
  emergency_contacts: [
    { name: "David Pendleton", phone: "07700 900456", relationship: "Father" },
    { name: "Margaret Smith", phone: "07700 900789", relationship: "Grandmother" },
  ],
  authorised_collectors: ["Claire Pendleton", "David Pendleton", "Margaret Smith"],
};

const PREVIEW_SAMPLE_ROOMS = [
  { id: "preview-room-1", name: "Buttercups", age_band: "age2" },
];

export default function ChildProfileModal({
  child,
  rooms = [],
  isSignedIn = false,
  childAttendance = [],
  medConsents = [],
  medLogs = [],
  accidentReports = [],
  sleepLogs = [],
  observations = [],
  ilpPlans = [],
  twoYearChecks = [],
  safeguardingRecords = [],
  isManagerOrDsl = true,
  isSiteOwnerOrDsl = true,
  editChildForm = null,
  setEditChildForm = null,
  editChildBusy = false,
  onUpdateChild = null,
  onArchiveChild = null,
  newPin1 = "",
  setNewPin1 = null,
  newPin2 = "",
  setNewPin2 = null,
  pinError = "",
  pinBusy = false,
  onResetPin = null,
  onClose = null,
}) {
  const isStandalonePreview = !child;
  const activeChild = child || PREVIEW_SAMPLE_CHILD;
  const activeRooms = isStandalonePreview ? PREVIEW_SAMPLE_ROOMS : rooms;

  const [activeSubTab, setActiveSubTab] = useState("overview");
  const [confirmArchive, setConfirmArchive] = useState(false);

  const [localEditForm, setLocalEditForm] = useState(() => ({
    firstName: activeChild.first_name || "",
    lastName: activeChild.last_name || "",
    dob: activeChild.date_of_birth || "",
    roomId: activeChild.room_id || "",
    allergies: activeChild.allergies || "",
    authorisedCollectorsText: Array.isArray(activeChild.authorised_collectors)
      ? activeChild.authorised_collectors.join(", ")
      : "",
  }));

  const currentEditForm = editChildForm || localEditForm;
  const updateEditForm = setEditChildForm || setLocalEditForm;

  const roomObj = useMemo(
    () => activeRooms.find((r) => r.id === activeChild.room_id) || null,
    [activeRooms, activeChild.room_id]
  );

  const ageMonths = calculateAgeInMonths(activeChild.date_of_birth);
  const allergyText = String(activeChild.allergies || "").trim();
  const hasAllergy = Boolean(
    allergyText && !/^(none|none recorded|no known allergies)$/i.test(allergyText)
  );

  const childIdStr = String(activeChild.id || "");
  const childInitials =
    (
      ((activeChild.first_name || "")[0] || "") +
      "." +
      ((activeChild.last_name || "")[0] || "") +
      "."
    ).toUpperCase();

  // Filter all records for this specific child
  const recentAttendance = useMemo(
    () =>
      (childAttendance || [])
        .filter((r) => String(r.child_id) === childIdStr)
        .slice(0, 6),
    [childAttendance, childIdStr]
  );

  const childConsents = useMemo(
    () => (medConsents || []).filter((c) => String(c.child_id) === childIdStr),
    [medConsents, childIdStr]
  );

  const childDoses = useMemo(
    () =>
      (medLogs || [])
        .filter((l) => String(l.child_id) === childIdStr)
        .slice(0, 10),
    [medLogs, childIdStr]
  );

  const childAccidents = useMemo(
    () =>
      (accidentReports || [])
        .filter((a) => String(a.child_id) === childIdStr)
        .slice(0, 10),
    [accidentReports, childIdStr]
  );

  const childSleeps = useMemo(
    () =>
      (sleepLogs || [])
        .filter((s) => String(s.child_id) === childIdStr)
        .slice(0, 8),
    [sleepLogs, childIdStr]
  );

  const childObservations = useMemo(
    () =>
      (observations || [])
        .filter((o) => String(o.child_id) === childIdStr)
        .slice(0, 10),
    [observations, childIdStr]
  );

  const childApdr = useMemo(
    () => (ilpPlans || []).filter((p) => String(p.child_id) === childIdStr),
    [ilpPlans, childIdStr]
  );

  const childTwoYear = useMemo(
    () => (twoYearChecks || []).filter((t) => String(t.child_id) === childIdStr),
    [twoYearChecks, childIdStr]
  );

  const childSafeguarding = useMemo(() => {
    if (!isSiteOwnerOrDsl) return [];
    return (safeguardingRecords || []).filter(
      (s) =>
        String(s.child_id || "") === childIdStr ||
        (!s.child_id && s.child_initials === childInitials)
    );
  }, [safeguardingRecords, childIdStr, childInitials, isSiteOwnerOrDsl]);

  const parentsList = Array.isArray(activeChild.parents_details)
    ? activeChild.parents_details
    : [];
  const emergencyList = Array.isArray(activeChild.emergency_contacts)
    ? activeChild.emergency_contacts
    : [];
  const collectorsList = Array.isArray(activeChild.authorised_collectors)
    ? activeChild.authorised_collectors
    : [];
  const expectedDaysList = Array.isArray(activeChild.expected_days)
    ? activeChild.expected_days
    : [];

  const tabs = [
    { id: "overview", label: "Overview & Contacts" },
    {
      id: "health",
      label:
        "Health & Sleep (" +
        (childConsents.length + childAccidents.length) +
        ")",
    },
    {
      id: "learning",
      label:
        "Learning & SEND (" +
        (childObservations.length + childApdr.length) +
        ")",
    },
    ...(isSiteOwnerOrDsl
      ? [
          {
            id: "safeguarding",
            label: "Safeguarding (" + childSafeguarding.length + ")",
          },
        ]
      : []),
    { id: "edit", label: "Edit & PIN" },
  ];

  const handleClose = () => {
    if (typeof onClose === "function") onClose();
  };

  const handleFormSubmit = (e) => {
    if (typeof onUpdateChild === "function") {
      onUpdateChild(e);
    } else {
      e.preventDefault();
    }
  };

  const handlePinSubmit = (e) => {
    if (typeof onResetPin === "function") {
      onResetPin(e);
    } else {
      e.preventDefault();
    }
  };

  return (
    <div
      className={
        isStandalonePreview
          ? "min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900"
          : "fixed inset-0 bg-black/45 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
      }
      role="dialog"
      aria-modal="true"
      aria-label={
        "Child profile for " +
        activeChild.first_name +
        " " +
        activeChild.last_name
      }
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl border border-stone-200 flex flex-col max-h-[92vh] overflow-hidden">
        {/* PINNED SAFETY HEADER */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-white space-y-2.5 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-stone-900 leading-tight">
                {activeChild.first_name} {activeChild.last_name}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                DOB: {activeChild.date_of_birth || "—"} ·{" "}
                {ageMonths !== null ? ageMonths + " months" : "Age unknown"} ·{" "}
                {roomObj ? roomObj.name : "Unassigned room"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-50 shrink-0"
            >
              Close
            </button>
          </div>

          {/* Safety & Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={
                "text-xs font-medium px-2.5 py-1 rounded-full " +
                (isSignedIn
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-stone-100 text-stone-700")
              }
            >
              {isSignedIn ? "Currently signed in" : "Currently out"}
            </span>
            {hasAllergy ? (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                Allergy: {allergyText}
              </span>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-600">
                No known allergies
              </span>
            )}
            {activeChild.weaning_stage && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-sky-100 text-sky-900">
                Eating: {activeChild.weaning_stage}
              </span>
            )}
          </div>

          {/* Modal Sub-Navigation Tabs */}
          <div className="overflow-x-auto -mx-4 px-4 sm:-mx-5 sm:px-5 pt-1">
            <div className="flex items-center gap-1.5 min-w-max">
              {tabs.map((tab) => {
                const isCurrent = activeSubTab === tab.id;
                const isSg = tab.id === "safeguarding";
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setActiveSubTab(tab.id)}
                    className={
                      "min-h-[40px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors " +
                      (isCurrent
                        ? isSg
                          ? "bg-[#B42318] text-white border-[#B42318]"
                          : "bg-[#0B5D44] text-white border-[#0B5D44]"
                        : isSg
                        ? "bg-red-50 text-red-900 border-red-200 hover:bg-red-100"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SCROLLABLE TAB BODY */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1 bg-[#FAF9F7]">
          {/* TAB 1: OVERVIEW & CONTACTS */}
          {activeSubTab === "overview" && (
            <div className="space-y-4">
              {/* Attendance & Expected Days */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Attendance &amp; Expected Days
                </h3>
                <p className="text-xs text-stone-600">
                  <strong>Expected days:</strong>{" "}
                  {expectedDaysList.length > 0
                    ? expectedDaysList.join(", ")
                    : "Not set"}
                </p>
                {recentAttendance.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No recent attendance records found.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100 text-xs">
                    {recentAttendance.map((att) => (
                      <div
                        key={att.id}
                        className="py-2 flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          <strong>In:</strong> {formatDateTimeUK(att.signed_in_at)}
                        </span>
                        <span>
                          {att.signed_out_at ? (
                            <>
                              <strong>Out:</strong>{" "}
                              {formatDateTimeUK(att.signed_out_at)}
                              {att.collected_by
                                ? " (" + att.collected_by + ")"
                                : ""}
                            </>
                          ) : (
                            <span className="text-emerald-700 font-semibold">
                              In setting now
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Parent / Carer & Household */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Parent / Carer &amp; Household (EYFS 2026 para 3.99)
                </h3>
                <p className="text-xs text-stone-700">
                  <strong>Normally lives with:</strong>{" "}
                  {activeChild.lives_with || "Not recorded"}
                </p>
                {parentsList.length > 0 ? (
                  <div className="space-y-2">
                    {parentsList.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {p.name || "Parent / Carer"}
                          </span>
                          {p.parental_responsibility && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                              Parental Responsibility
                            </span>
                          )}
                        </div>
                        {p.address && (
                          <p className="text-stone-600">{p.address}</p>
                        )}
                        {p.phone && (
                          <p>
                            <a
                              href={"tel:" + String(p.phone).replace(/\s+/g, "")}
                              className="text-[#0B5D44] font-semibold underline"
                            >
                              Call {p.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1">
                    <p className="font-semibold text-stone-900">
                      {activeChild.guardian_name || "No primary guardian listed"}
                    </p>
                    {activeChild.guardian_phone && (
                      <p>
                        <a
                          href={
                            "tel:" +
                            String(activeChild.guardian_phone).replace(/\s+/g, "")
                          }
                          className="text-[#0B5D44] font-semibold underline"
                        >
                          Call {activeChild.guardian_phone}
                        </a>
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Emergency Contacts */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Emergency Contacts ({emergencyList.length})
                </h3>
                {emergencyList.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No emergency contacts recorded yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {emergencyList.map((ec, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {ec.name || "Contact " + (idx + 1)}
                        </p>
                        {ec.relationship && (
                          <p className="text-stone-500">{ec.relationship}</p>
                        )}
                        {ec.phone && (
                          <p>
                            <a
                              href={"tel:" + String(ec.phone).replace(/\s+/g, "")}
                              className="text-[#0B5D44] font-semibold underline"
                            >
                              Call {ec.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Authorised Collectors */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-stone-900">
                  Authorised Collectors ({collectorsList.length})
                </h3>
                {collectorsList.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No authorised collectors listed.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {collectorsList.map((name, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 font-medium"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 2: HEALTH & SLEEP */}
          {activeSubTab === "health" && (
            <div className="space-y-4">
              {/* Medication Consents */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Medication Consents ({childConsents.length})
                </h3>
                {childConsents.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No medication consents recorded for this child.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childConsents.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {c.medicine_name} — {c.authorised_dose}
                        </p>
                        <p className="text-stone-600">
                          Signed by: {c.signed_by_parent || "—"}
                          {c.valid_to ? " · Valid to " + c.valid_to : ""}
                          {c.min_interval_hours
                            ? " · Min interval " + c.min_interval_hours + "h"
                            : ""}
                        </p>
                        {c.reason && (
                          <p className="text-stone-600">Reason: {c.reason}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Medication Doses */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent Medication Doses ({childDoses.length})
                </h3>
                {childDoses.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No medication doses recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childDoses.map((l) => (
                      <div
                        key={l.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {l.medicine_name || l.medication_name} (
                          {l.dose_given || l.dosage})
                        </p>
                        <p className="text-stone-600">
                          Given by {l.administered_by || "Staff"}
                          {l.witnessed_by ? " · Witness: " + l.witnessed_by : ""}
                          {" · " + formatDateTimeUK(l.time_given || l.created_at)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Accidents & Incidents */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Accident &amp; Incident Reports ({childAccidents.length})
                </h3>
                {childAccidents.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No accident reports recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childAccidents.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {a.incident_type || "Accident / Injury"}
                          </span>
                          <span className="text-stone-500">
                            {a.accident_date || formatDateTimeUK(a.created_at)}
                            {a.accident_time ? " " + a.accident_time : ""}
                          </span>
                        </div>
                        <p className="text-stone-700">
                          <strong>Summary:</strong> {a.injury_summary}
                        </p>
                        <p className="text-stone-700">
                          <strong>First aid:</strong> {a.first_aid_given}
                        </p>
                        {a.serious_ofsted && (
                          <p className="text-red-800 font-semibold">
                            Serious Ofsted notification — Deadline:{" "}
                            {a.ofsted_deadline || "14 days"}
                            {a.ofsted_notified_at
                              ? " (Notified " + a.ofsted_notified_at + ")"
                              : " (Pending)"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Recent Safer Sleep */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent Safer Sleep Sessions ({childSleeps.length})
                </h3>
                {childSleeps.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No sleep sessions recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childSleeps.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          <strong>{s.cot_identifier || "Cot"}</strong> · Started{" "}
                          {formatDateTimeUK(s.started_at || s.created_at)}
                          {s.ended_at
                            ? " · Ended " + formatDateTimeUK(s.ended_at)
                            : ""}
                        </span>
                        <span
                          className={
                            "px-2 py-0.5 rounded-full " +
                            (s.is_active && !s.ended_at
                              ? "bg-amber-100 text-amber-900 font-semibold"
                              : "bg-stone-200 text-stone-700")
                          }
                        >
                          {s.is_active && !s.ended_at ? "Asleep now" : "Completed"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: LEARNING & SEND */}
          {activeSubTab === "learning" && (
            <div className="space-y-4">
              {/* SEND & APDR Cycles */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  SEND &amp; APDR Cycles ({childApdr.length})
                </h3>
                {childApdr.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No active SEND / APDR cycles for this child.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childApdr.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {p.area_of_need}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                            {p.apdr_stage}
                          </span>
                        </div>
                        {p.targets && (
                          <p className="text-stone-700">
                            <strong>Targets:</strong> {p.targets}
                          </p>
                        )}
                        {p.strategies && (
                          <p className="text-stone-700">
                            <strong>Strategies:</strong> {p.strategies}
                          </p>
                        )}
                        <p className="text-stone-500">
                          Lead: {p.responsible_lead || "—"}
                          {p.review_date ? " · Review: " + p.review_date : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Two-Year Progress Checks */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Two-Year Progress Checks ({childTwoYear.length})
                </h3>
                {childTwoYear.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No two-year progress checks recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childTwoYear.map((t) => {
                      const pa = t.prime_areas || {};
                      return (
                        <div
                          key={t.id}
                          className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                        >
                          <p className="font-semibold text-stone-900">
                            Completed: {t.completed_date || formatDateTimeUK(t.created_at)}
                            {t.health_visitor_date
                              ? " · Health Visitor: " + t.health_visitor_date
                              : ""}
                          </p>
                          {(pa.communication_language || pa.communication) && (
                            <p className="text-stone-700">
                              <strong>C&amp;L:</strong>{" "}
                              {pa.communication_language || pa.communication}
                            </p>
                          )}
                          {t.delay_concerns && (
                            <p className="text-amber-900">
                              <strong>Delay concerns:</strong> {t.delay_concerns}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* ITMP Observations & Home Voice */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent ITMP Observations &amp; Home Voice ({childObservations.length})
                </h3>
                {childObservations.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No observations recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childObservations.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {o.developmental_area || "Observation"}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {o.source_type === "parent" && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                                Home Voice
                              </span>
                            )}
                            {o.flag_for_discussion && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                Flagged
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-stone-700">
                          {o.notice || o.what_child_can_do}
                        </p>
                        {(o.respond || o.next_steps) && (
                          <p className="text-stone-600">
                            <strong>Next steps:</strong> {o.respond || o.next_steps}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 4: SAFEGUARDING (DSL & SITE OWNER ONLY) */}
          {activeSubTab === "safeguarding" && isSiteOwnerOrDsl && (
            <section className="rounded-xl bg-white border-2 border-red-200 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#B42318]">
                  Safeguarding Vault Records ({childSafeguarding.length})
                </h3>
                <p className="text-xs text-stone-500">
                  Restricted view — visible only to Designated Safeguarding Lead
                  (DSL) and Site Owner.
                </p>
              </div>
              {childSafeguarding.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No safeguarding records logged for this child.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {childSafeguarding.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-lg border border-red-200 bg-red-50/50 p-3 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="font-semibold text-red-950">
                          {rec.category || "Concern"} ({rec.status || "Open"})
                        </span>
                        <span className="text-stone-500">
                          {rec.incident_date || formatDateTimeUK(rec.created_at)}
                        </span>
                      </div>
                      <p className="text-stone-800">{rec.chronology_note}</p>
                      {rec.action_taken && (
                        <p className="text-stone-700">
                          <strong>Action taken:</strong> {rec.action_taken}
                        </p>
                      )}
                      {rec.outcome && (
                        <p className="text-stone-700">
                          <strong>Outcome:</strong> {rec.outcome}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 5: EDIT & PIN */}
          {activeSubTab === "edit" && (
            <div className="space-y-4">
              {currentEditForm && (
                <form
                  onSubmit={handleFormSubmit}
                  className="rounded-xl bg-white border border-stone-200 p-4 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-stone-900">
                    Edit child details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        First name *
                      </label>
                      <input
                        required
                        value={currentEditForm.firstName}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            firstName: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Last name *
                      </label>
                      <input
                        required
                        value={currentEditForm.lastName}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            lastName: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Date of birth *
                      </label>
                      <input
                        type="date"
                        max={ukTodayISO()}
                        required
                        value={currentEditForm.dob}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            dob: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Room
                      </label>
                      <select
                        value={currentEditForm.roomId}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            roomId: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Unassigned</option>
                        {activeRooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Allergies
                    </label>
                    <input
                      value={currentEditForm.allergies}
                      onChange={(e) =>
                        updateEditForm({
                          ...currentEditForm,
                          allergies: e.target.value,
                        })
                      }
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Authorised collectors (comma separated)
                    </label>
                    <input
                      value={currentEditForm.authorisedCollectorsText}
                      onChange={(e) =>
                        updateEditForm({
                          ...currentEditForm,
                          authorisedCollectorsText: e.target.value,
                        })
                      }
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={editChildBusy}
                      className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
                    >
                      {editChildBusy ? "Saving..." : "Save child details"}
                    </button>
                    {isManagerOrDsl && !confirmArchive && (
                      <button
                        type="button"
                        disabled={editChildBusy}
                        onClick={() => setConfirmArchive(true)}
                        className="min-h-[44px] px-4 rounded-lg border border-red-300 text-red-800 text-sm font-medium hover:bg-red-50"
                      >
                        Archive child
                      </button>
                    )}
                    {isManagerOrDsl && confirmArchive && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-red-800 font-medium">
                          Archive this child?
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmArchive(false)}
                          className="min-h-[38px] px-3 rounded-lg border border-stone-300 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={editChildBusy}
                          onClick={() => {
                            if (typeof onArchiveChild === "function") {
                              onArchiveChild();
                            }
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium"
                        >
                          Confirm archive
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              )}

              {isManagerOrDsl && (
                <form
                  onSubmit={handlePinSubmit}
                  className="rounded-xl bg-white border border-stone-200 p-4 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-stone-900">
                    Set / reset 4-digit Collection PIN
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="rp-1" className="block text-xs font-medium mb-1">
                        New 4-digit PIN
                      </label>
                      <input
                        id="rp-1"
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        value={newPin1}
                        onChange={(e) => {
                          if (typeof setNewPin1 === "function") {
                            setNewPin1(e.target.value.replace(/\D/g, "").slice(0, 4));
                          }
                        }}
                        className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="rp-2" className="block text-xs font-medium mb-1">
                        Confirm PIN
                      </label>
                      <input
                        id="rp-2"
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        value={newPin2}
                        onChange={(e) => {
                          if (typeof setNewPin2 === "function") {
                            setNewPin2(e.target.value.replace(/\D/g, "").slice(0, 4));
                          }
                        }}
                        className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                  </div>
                  {pinError && <p className="text-sm text-red-700">{pinError}</p>}
                  <button
                    type="submit"
                    disabled={pinBusy}
                    className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
                  >
                    {pinBusy ? "Saving..." : "Save new PIN"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
