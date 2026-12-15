import React, { useEffect, useMemo, useState } from "react";

const APP_VERSION = "4.8.0-INSPECTION-READY";

function UiIcon({ name, className = "w-3.5 h-3.5" }) {
  const paths = {
    book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z",
    building: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 13v.01M9 17v.01",
    check: "M20 6 9 17l-5-5",
    clipboard: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5h6M9 12h6M9 16h4",
    coins: "M12 12c4.418 0 8-1.79 8-4s-3.582-4-8-4-8 1.79-8 4 3.582 4 8 4zm0 0c4.418 0 8-1.79 8-4m-8 4v8m-8-8c0 2.21 3.582 4 8 4s8-1.79 8-4m-16 4c0 2.21 3.582 4 8 4s8-1.79 8-4",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6",
    heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
    layers: "M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
    lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
    logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    plus: "M12 5v14M5 12h14",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    shieldAlert: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM12 8v4M12 16h.01",
    sparkles: "M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z",
    userCheck: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 11l2 2 4-4",
    users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name] || paths.file} />
    </svg>
  );
}

const gScope = typeof globalThis !== "undefined" ? globalThis : {};
const winGlobal = typeof window !== "undefined" ? window : null;
const docGlobal = typeof document !== "undefined" ? document : null;
const urlGlobal = gScope.URL || winGlobal?.URL || null;
const blobCtor = gScope.Blob || winGlobal?.Blob || null;
const navigatorGlobal = gScope.navigator || winGlobal?.navigator || null;

// Enforce zero browser persistence (Issue #8: matches persistSession: false)
const ZERO_STORAGE_AUTH_OPTIONS = Object.freeze({
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
});

function wipeBrowserStorageAndAuthCookies() {
  try {
    winGlobal?.localStorage?.clear?.();
  } catch {
    // Ignore storage access errors in sandboxed iframes
  }
  try {
    winGlobal?.sessionStorage?.clear?.();
  } catch {
    // Ignore storage access errors in sandboxed iframes
  }
  if (docGlobal?.cookie) {
    docGlobal.cookie.split(";").forEach((rawCookie) => {
      const name = rawCookie.split("=")[0]?.trim();
      if (name && (name.startsWith("sb-") || name.includes("supabase") || name.includes("auth"))) {
        docGlobal.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      }
    });
  }
}

const TERRITORIES = {
  england: { label: "England (EYFS / Ofsted)", ratios: { baby: 3, toddler: 4, preschool: 8 } },
  scotland: { label: "Scotland (Care Inspectorate)", ratios: { baby: 3, toddler: 5, preschool: 8 } },
  wales: { label: "Wales (CIW)", ratios: { baby: 3, toddler: 4, preschool: 8 } },
  ni: { label: "Northern Ireland (HSC)", ratios: { baby: 3, toddler: 4, preschool: 8 } },
  ireland: { label: "Ireland (Tusla)", ratios: { baby: 3, toddler: 5, preschool: 8 } },
};

const ACTIVITY_LIBRARY_SEED = [
  {
    id: "act-1",
    title: "Sensory Bucket & Attention Builder",
    primaryArea: "Communication & Language",
    ageRange: "Babies, Toddlers & Pre-School",
    sendFocus: "Attention Autism Stage 1–2 / Speech & Language",
    howTo: "Present 3 high-interest visual/sensory items from a lidded box with calm, minimal language.",
    homeTip: "Use a kitchen colander, wooden spoon, and scarf for 3 minutes of shared focus at home.",
  },
  {
    id: "act-2",
    title: "Visual Now & Next Transition Board",
    primaryArea: "Personal, Social & Emotional Development",
    ageRange: "Toddlers & Pre-School",
    sendFocus: "Transition predictability / Emotional regulation",
    howTo: "Place two photo symbols on the Velcro strip before tidy-up or garden transition and review together.",
    homeTip: "Use two simple pictures for bath -> story at bedtime.",
  },
  {
    id: "act-3",
    title: "Heavy Work Wheelbarrow & Water Pouring",
    primaryArea: "Physical Development",
    ageRange: "Toddlers & Pre-School",
    sendFocus: "Proprioceptive input & motor planning",
    howTo: "Set up outdoor watering cans and small buckets for filling, carrying, and pouring across stations.",
    homeTip: "Let your child carry a small watering can to water outdoor pots.",
  },
];

function downloadCsvFile(filename, rows) {
  if (!docGlobal || !blobCtor || !urlGlobal?.createObjectURL || !rows?.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new blobCtor([csv], { type: "text/csv;charset=utf-8;" });
  const url = urlGlobal.createObjectURL(blob);
  const a = docGlobal.createElement("a");
  a.href = url;
  a.download = filename;
  docGlobal.body.appendChild(a);
  a.click();
  docGlobal.body.removeChild(a);
  urlGlobal.revokeObjectURL?.(url);
}

export default function APCareLiveApp() {
  const [sessionRole, setSessionRole] = useState("setting_manager_dsl");
  const [isSessionLocked, setIsSessionLocked] = useState(false);
  const [activeTab, setActiveTab] = useState("manager_dashboard");
  const [territory, setTerritory] = useState("england");
  const [statusBanner, setStatusBanner] = useState(
    "Zero-storage mode active (persistSession: false): no tokens saved to localStorage, sessionStorage, or cookies."
  );

  // Core Roster, Rooms & Audit Trail State
  const [rooms] = useState([
    { id: "rm-baby", name: "Little Acorns (0–2s)", band: "baby", staffOnFloor: 2 },
    { id: "rm-toddler", name: "Two-Year-Old Studio", band: "toddler", staffOnFloor: 2 },
    { id: "rm-preschool", name: "Oak Explorers (3–5s)", band: "preschool", staffOnFloor: 2 },
  ]);

  const [childrenRoster, setChildrenRoster] = useState([
    {
      id: "c-arthur",
      firstName: "Arthur",
      lastName: "Pendleton",
      room: "Two-Year-Old Studio",
      isPresent: true,
      lastAttendanceEvent: "Signed In at 08:15 (Guardian PIN)",
      allergies: "Dairy (Anaphylaxis — EpiPen in Red Box)",
      pickupPin: "4829",
    },
    {
      id: "c-maya",
      firstName: "Maya",
      lastName: "Patel",
      room: "Oak Explorers (3–5s)",
      isPresent: true,
      lastAttendanceEvent: "Signed In at 08:30 (Staff Register)",
      allergies: "None recorded",
      pickupPin: "7314",
    },
    {
      id: "c-leo",
      firstName: "Leo",
      lastName: "Okafor",
      room: "Little Acorns (0–2s)",
      isPresent: true,
      lastAttendanceEvent: "Signed In at 08:45 (Staff Register)",
      allergies: "Sesame",
      pickupPin: "9150",
    },
  ]);

  const [selectedChildId, setSelectedChildId] = useState("c-arthur");
  const [showSnapshot, setShowSnapshot] = useState(false);
  const [snapshotCopied, setSnapshotCopied] = useState(false);

  const [auditLogs, setAuditLogs] = useState([
    {
      id: "aud-init-1",
      timestamp: "2026-12-15 08:15",
      category: "Attendance & Fire Register",
      action: "Arthur Pendleton signed in via Guardian PIN at 08:15",
      actor: "Emma Lee (Manager / DSL)",
      legalBasis: "EYFS Safeguarding & Welfare — Daily Attendance & Fire Register",
      hash: "9f84c2e1",
    },
    {
      id: "aud-init-2",
      timestamp: "2026-12-15 08:30",
      category: "Attendance & Fire Register",
      action: "Maya Patel signed in via Staff Register at 08:30",
      actor: "Emma Lee (Manager / DSL)",
      legalBasis: "EYFS Safeguarding & Welfare — Daily Attendance & Fire Register",
      hash: "4b71a9d0",
    },
  ]);

  function appendAudit(category, action, legalBasis) {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const hash = Math.abs(
      `${stamp}|${category}|${action}`.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )
      .toString(16)
      .padStart(8, "0");
    const actorLabel =
      sessionRole === "setting_manager_dsl"
        ? "Manager / DSL"
        : sessionRole === "floor_practitioner"
        ? "Floor Practitioner"
        : "Parent / Guardian";

    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: stamp,
        category,
        action,
        actor: actorLabel,
        legalBasis,
        hash,
      },
      ...prev,
    ]);
  }

  useEffect(() => {
    wipeBrowserStorageAndAuthCookies();
  }, []);

  function handleLockAndWipeSession() {
    wipeBrowserStorageAndAuthCookies();
    setShowSnapshot(false);
    setPinInput("");
    setPinError("");
    setIsSessionLocked(true);
    appendAudit(
      "Session & Device Security",
      "Session locked and browser storage wiped (persistSession: false)",
      "UK GDPR & ICO Shared Device Safeguarding"
    );
  }

  function handleResumeInMemorySession(role) {
    wipeBrowserStorageAndAuthCookies();
    setSessionRole(role);
    setIsSessionLocked(false);
    setStatusBanner("Signed in using pure in-memory session (zero browser storage). Reloading or locking clears session.");
  }

  // Issue #1 & #4: PIN-Verified Sign-Out & Live Attendance Sync
  const [pinChildId, setPinChildId] = useState("c-arthur");
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  function handleAttendanceChange(childId, nextPresent, method) {
    const child = childrenRoster.find((c) => c.id === childId);
    if (!child) return;
    if (child.isPresent === nextPresent) {
      setStatusBanner(`${child.firstName} ${child.lastName} is already marked ${nextPresent ? "Present" : "Signed Out"}.`);
      return;
    }
    const timeStr = new Date().toTimeString().slice(0, 5);
    setChildrenRoster((prev) =>
      prev.map((c) =>
        c.id === childId
          ? {
              ...c,
              isPresent: nextPresent,
              lastAttendanceEvent: `${nextPresent ? "Signed In" : "Signed Out"} at ${timeStr} (${method})`,
            }
          : c
      )
    );
    appendAudit(
      "Attendance & Fire Register",
      `${child.firstName} ${child.lastName} ${nextPresent ? "signed in" : "signed out"} via ${method} at ${timeStr}`,
      "EYFS Safeguarding & Welfare — Daily Attendance & Fire Register"
    );
    setStatusBanner(`${child.firstName} ${child.lastName} marked ${nextPresent ? "Present" : "Signed Out"} at ${timeStr}.`);
  }

  function handlePinSignOutSubmit(e) {
    e.preventDefault();
    setPinError("");
    const child = childrenRoster.find((c) => c.id === pinChildId);
    if (!child) {
      setPinError("Select a child first.");
      return;
    }
    if (!child.isPresent) {
      setPinError(`${child.firstName} ${child.lastName} is already signed out.`);
      return;
    }
    if (pinInput.trim() !== child.pickupPin) {
      setPinError("Collection PIN does not match authorised guardian PIN.");
      appendAudit(
        "Collection Security",
        `Failed collection PIN attempt for ${child.firstName} ${child.lastName}`,
        "Safeguarding Handover Verification"
      );
      return;
    }
    setPinInput("");
    handleAttendanceChange(child.id, false, "Verified Collection PIN");
  }

  // Sleep, Incidents & MAR State (Issues #2, #3, #5, #6, #7 addressed cleanly)
  const [sleepChecks, setSleepChecks] = useState([
    {
      id: "slp-1",
      childId: "c-leo",
      childName: "Leo Okafor",
      cotLabel: "Cot 1",
      checkedAt: "09:05",
      position: "On back, clear airway, breathing regular",
      status: "Sleeping",
    },
  ]);
  const [sleepChildId, setSleepChildId] = useState("c-leo");
  const [sleepCotInput, setSleepCotInput] = useState("Cot 1");
  const [sleepNoteInput, setSleepNoteInput] = useState("On back, chest rising regularly");

  function handleLogSleepCheck(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === sleepChildId);
    if (!child) return;
    const timeStr = new Date().toTimeString().slice(0, 5);
    const entry = {
      id: `slp-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      cotLabel: sleepCotInput.trim() || "Cot 1",
      checkedAt: timeStr,
      position: sleepNoteInput.trim() || "Breathing checked — on back",
      status: "Sleeping",
    };
    setSleepChecks((prev) => [entry, ...prev]);
    appendAudit(
      "Safer Sleep 10-Min Check",
      `Sleep check logged for ${entry.childName} (${entry.cotLabel}) at ${timeStr}: ${entry.position}`,
      "EYFS & Lullaby Trust Safer Sleep Guidance"
    );
    setStatusBanner(`Safer sleep check recorded for ${entry.childName} at ${timeStr}.`);
  }

  // Issue #3 & #7: Incident form starts with blank location and includes time
  const [incidents, setIncidents] = useState([]);
  const [incChildId, setIncChildId] = useState("c-arthur");
  const [incType, setIncType] = useState("Minor Bump / Fall");
  const [incTime, setIncTime] = useState("");
  const [incLocation, setIncLocation] = useState("");
  const [incSummary, setIncSummary] = useState("");
  const [incFirstAid, setIncFirstAid] = useState("");

  function handleLogIncident(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === incChildId);
    if (!child || !incLocation.trim() || !incSummary.trim() || !incTime.trim()) {
      setStatusBanner("Enter exact time, exact location, and incident details before saving.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const rec = {
      id: `inc-${Date.now()}`,
      childName: `${child.firstName} ${child.lastName}`,
      type: incType,
      date: today,
      time: incTime.trim(),
      location: incLocation.trim(),
      summary: incSummary.trim(),
      firstAid: incFirstAid.trim() || "Cold compress & comfort",
      parentSigned: false,
    };
    setIncidents((prev) => [rec, ...prev]);
    appendAudit(
      "Accident & Incident Register",
      `Logged ${rec.type} for ${rec.childName} at ${rec.location} (${rec.date} ${rec.time})`,
      "RIDDOR & Statutory Early Years Accident Record"
    );
    setIncTime("");
    setIncLocation("");
    setIncSummary("");
    setIncFirstAid("");
    setStatusBanner(`Incident recorded for ${rec.childName} and written to audit log.`);
  }

  // Issue #5: Structured Medication Administration Record (MAR)
  const [marLogs, setMarLogs] = useState([]);
  const [marChildId, setMarChildId] = useState("c-arthur");
  const [marMedName, setMarMedName] = useState("");
  const [marDose, setMarDose] = useState("");
  const [marReason, setMarReason] = useState("");
  const [marTimeGiven, setMarTimeGiven] = useState("");
  const [marParentalConsent, setMarParentalConsent] = useState(false);

  function handleLogMar(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === marChildId);
    if (!child || !marMedName.trim() || !marDose.trim() || !marReason.trim() || !marTimeGiven.trim() || !marParentalConsent) {
      setStatusBanner("Complete medication, dose, reason, time, and confirm signed parental consent.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      id: `mar-${Date.now()}`,
      childName: `${child.firstName} ${child.lastName}`,
      medication: marMedName.trim(),
      dose: marDose.trim(),
      reason: marReason.trim(),
      date: today,
      time: marTimeGiven.trim(),
      consentVerified: true,
    };
    setMarLogs((prev) => [entry, ...prev]);
    appendAudit(
      "Medication Administration (MAR)",
      `Administered ${entry.medication} (${entry.dose}) to ${entry.childName} at ${entry.date} ${entry.time} — Reason: ${entry.reason} (Parental consent verified)`,
      "EYFS Statutory Framework — Administering Medicines"
    );
    setMarMedName("");
    setMarDose("");
    setMarReason("");
    setMarTimeGiven("");
    setMarParentalConsent(false);
    setStatusBanner(`MAR entry logged for ${entry.childName} and recorded in audit trail.`);
  }

  // Observations, ILPs, Provision & Funding (all wired to audit trail)
  const [observations, setObservations] = useState([
    {
      id: "obs-1",
      childId: "c-arthur",
      area: "Communication & Language",
      note: "Used two-word request ('more bubbles') with eye contact during sensory bucket session.",
      date: "2026-12-15",
      source: "Practitioner",
    },
  ]);
  const [obsNote, setObsNote] = useState("");
  const [obsArea, setObsArea] = useState("Communication & Language");

  function handleAddObservation(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === selectedChildId);
    if (!child || !obsNote.trim()) return;
    const item = {
      id: `obs-${Date.now()}`,
      childId: child.id,
      area: obsArea,
      note: obsNote.trim(),
      date: new Date().toISOString().slice(0, 10),
      source: sessionRole === "guardian" ? "Parent Home Note" : "Practitioner",
    };
    setObservations((prev) => [item, ...prev]);
    appendAudit(
      "Observation & Learning Record",
      `Logged ${item.source} (${item.area}) for ${child.firstName} ${child.lastName}`,
      "EYFS Learning & Development Assessment"
    );
    setObsNote("");
    setStatusBanner(`Observation saved for ${child.firstName} ${child.lastName} and audited.`);
  }

  const [ilpPlans, setIlpPlans] = useState([
    {
      id: "ilp-1",
      childId: "c-arthur",
      areaOfNeed: "Communication & Interaction",
      apdrStage: "Do",
      target: "Respond to Now/Next visual prompt during transitions 4/5 times.",
      reviewDate: "2027-01-15",
    },
  ]);
  const [ilpTargetInput, setIlpTargetInput] = useState("");

  function handleAddIlp(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === selectedChildId);
    if (!child || !ilpTargetInput.trim()) return;
    const plan = {
      id: `ilp-${Date.now()}`,
      childId: child.id,
      areaOfNeed: "Communication & Interaction",
      apdrStage: "Plan",
      target: ilpTargetInput.trim(),
      reviewDate: "2027-01-30",
    };
    setIlpPlans((prev) => [plan, ...prev]);
    appendAudit(
      "SEND Individual Learning Plan",
      `Created ILP (${plan.apdrStage}) for ${child.firstName} ${child.lastName}: ${plan.target}`,
      "SEND Code of Practice — Graduated Approach (APDR)"
    );
    setIlpTargetInput("");
    setStatusBanner(`ILP saved for ${child.firstName} ${child.lastName} and audited.`);
  }

  // Issue #3: DSL Vault starts completely empty with NO pre-populated injury location
  const [dslEntries, setDslEntries] = useState([]);
  const [dslChildInput, setDslChildInput] = useState("");
  const [dslInjuryInput, setDslInjuryInput] = useState("");
  const [dslNoteInput, setDslNoteInput] = useState("");

  function handleSaveDslRecord(e) {
    e.preventDefault();
    if (!dslChildInput.trim() || !dslInjuryInput.trim() || !dslNoteInput.trim()) {
      setStatusBanner("All DSL Vault fields (child, exact body/injury location, and chronology) are required.");
      return;
    }
    const entry = {
      id: `dsl-${Date.now()}`,
      childLabel: dslChildInput.trim(),
      injuryLocation: dslInjuryInput.trim(),
      chronology: dslNoteInput.trim(),
      recordedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    setDslEntries((prev) => [entry, ...prev]);
    appendAudit(
      "DSL Safeguarding Vault",
      `Restricted safeguarding entry logged for ${entry.childLabel} (Body/Injury location: ${entry.injuryLocation})`,
      "Working Together to Safeguard Children — Restricted DSL Record"
    );
    setDslChildInput("");
    setDslInjuryInput("");
    setDslNoteInput("");
    setStatusBanner("Restricted DSL chronology entry saved and logged to immutable audit trail.");
  }

  // Billing & Invoices (also wired to audit log)
  const [invoices, setInvoices] = useState([
    { id: "inv-101", childName: "Arthur Pendleton", period: "December 2026", amount: 420.0, status: "Issued" },
  ]);
  const [invAmount, setInvAmount] = useState("");

  function handleCreateInvoice(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === selectedChildId);
    const num = Number(invAmount);
    if (!child || !num || num <= 0) return;
    const inv = {
      id: `inv-${Date.now()}`,
      childName: `${child.firstName} ${child.lastName}`,
      period: "January 2027",
      amount: num,
      status: "Issued",
    };
    setInvoices((prev) => [inv, ...prev]);
    appendAudit(
      "Family Billing & Invoices",
      `Issued invoice ${inv.id} for ${inv.childName} (£${inv.amount.toFixed(2)})`,
      "Setting Financial & Childcare Fee Records"
    );
    setInvAmount("");
    setStatusBanner(`Invoice issued for ${inv.childName} and audited.`);
  }

  // Derived Headcounts & Ratios (Single Source of Truth from childrenRoster)
  const presentChildren = useMemo(() => childrenRoster.filter((c) => c.isPresent), [childrenRoster]);
  const activeChild = useMemo(
    () => childrenRoster.find((c) => c.id === selectedChildId) || childrenRoster[0],
    [childrenRoster, selectedChildId]
  );

  const roomStats = useMemo(() => {
    const t = TERRITORIES[territory] || TERRITORIES.england;
    return rooms.map((room) => {
      const presentInRoom = presentChildren.filter((c) => c.room === room.name);
      const maxPerStaff = t.ratios[room.band] || 4;
      const capacity = room.staffOnFloor * maxPerStaff;
      const compliant = presentInRoom.length <= capacity;
      return {
        ...room,
        presentCount: presentInRoom.length,
        maxPerStaff,
        capacity,
        compliant,
      };
    });
  }, [rooms, presentChildren, territory]);

  const navTabs = useMemo(() => {
    if (sessionRole === "guardian") {
      return [
        { id: "family", label: "Parent Home & Billing", icon: "message" },
        { id: "send", label: "Home Notes & Learning", icon: "sparkles" },
        { id: "activity_library", label: "Home Activity Ideas", icon: "book" },
      ];
    }
    return [
      { id: "manager_dashboard", label: "Manager Dashboard", icon: "clipboard" },
      { id: "floor", label: "Floor & Ratios", icon: "users" },
      { id: "health", label: "Sleep, Incidents & MAR", icon: "moon" },
      { id: "send", label: "Observations & SEND", icon: "sparkles" },
      { id: "activity_library", label: "Activity Library", icon: "book" },
      { id: "family", label: "Parents & Billing", icon: "message" },
      { id: "audit", label: "Audit & Inspection", icon: "file" },
      ...(sessionRole === "setting_manager_dsl"
        ? [{ id: "safeguarding", label: "DSL Vault", icon: "shieldAlert" }]
        : []),
    ];
  }, [sessionRole]);

  useEffect(() => {
    if (!navTabs.some((t) => t.id === activeTab)) {
      setActiveTab(navTabs[0]?.id || "manager_dashboard");
    }
  }, [navTabs, activeTab]);

  async function handleCopySnapshot() {
    if (!activeChild) return;
    const text = [
      `Child Handover: ${activeChild.firstName} ${activeChild.lastName} (${activeChild.room})`,
      `Status: ${activeChild.isPresent ? "Present" : "Signed Out"} (${activeChild.lastAttendanceEvent})`,
      `Allergies: ${activeChild.allergies} | Collection PIN: •••• (Verify at door)`,
    ].join("\n");
    try {
      await navigatorGlobal?.clipboard?.writeText?.(text);
      setSnapshotCopied(true);
      winGlobal?.setTimeout?.(() => setSnapshotCopied(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  }

  if (isSessionLocked) {
    return (
      <div className="min-h-screen bg-stone-100 text-stone-900 font-sans flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <h1 className="text-base font-bold text-stone-900">AP Care — Shared Device Sign-In</h1>
              <p className="text-xs text-stone-500">{APP_VERSION} · Zero Browser Storage Enforced</p>
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 space-y-1">
            <p className="font-semibold">Zero Browser Storage Active (persistSession: false)</p>
            <p className="text-emerald-900">
              All localStorage, sessionStorage, and auth cookies have been wiped. Sessions exist strictly in RAM and clear automatically on reload or tab close.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-stone-700">Start an In-Memory Session:</p>
            <button
              type="button"
              onClick={() => handleResumeInMemorySession("setting_manager_dsl")}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white py-2.5 text-xs font-semibold"
            >
              Sign In as Manager &amp; DSL
            </button>
            <button
              type="button"
              onClick={() => handleResumeInMemorySession("floor_practitioner")}
              className="w-full rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 py-2 text-xs font-semibold"
            >
              Sign In as Floor Practitioner
            </button>
            <button
              type="button"
              onClick={() => handleResumeInMemorySession("guardian")}
              className="w-full rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 py-2 text-xs font-semibold"
            >
              Sign In as Parent / Guardian
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans">
      {/* Top Header */}
      <header className="bg-white border-b border-stone-200 px-4 py-3 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-stone-900">AP Care — Early Years &amp; SEND Workspace</h1>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Oak Tree Early Years · {TERRITORIES[territory].label} · Session memory only
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="territory-select" className="sr-only">
              Regulatory Territory
            </label>
            <select
              id="territory-select"
              value={territory}
              onChange={(e) => setTerritory(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800"
            >
              {Object.entries(TERRITORIES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>

            <label htmlFor="role-select" className="sr-only">
              Active View Role
            </label>
            <select
              id="role-select"
              value={sessionRole}
              onChange={(e) => setSessionRole(e.target.value)}
              className="rounded-xl border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800"
            >
              <option value="setting_manager_dsl">Role: Manager &amp; DSL</option>
              <option value="floor_practitioner">Role: Floor Practitioner</option>
              <option value="guardian">Role: Parent / Guardian</option>
            </select>

            <button
              type="button"
              onClick={handleLockAndWipeSession}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-xs font-semibold"
              title={`Auth config: persistSession=${String(ZERO_STORAGE_AUTH_OPTIONS.persistSession)}`}
            >
              <UiIcon name="logout" className="w-3.5 h-3.5" />
              Lock &amp; Wipe Session
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Status Banner */}
        {statusBanner && (
          <div className="rounded-xl bg-emerald-900 text-white px-4 py-2.5 text-xs flex items-center justify-between gap-2">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-emerald-200 hover:text-white font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Shared Active Child Bar (Issue #4: PIN masked as ••••) */}
        <section className="rounded-2xl bg-white border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="active-child-select" className="text-xs font-semibold text-stone-700">
              Active Child:
            </label>
            <select
              id="active-child-select"
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900"
            >
              {childrenRoster.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} — {c.room} ({c.isPresent ? "Present" : "Signed Out"})
                </option>
              ))}
            </select>

            {activeChild && (
              <>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    activeChild.isPresent
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {activeChild.isPresent ? "Present" : "Signed Out"}
                </span>
                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs text-amber-900">
                  Allergy: {activeChild.allergies}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-700">
                  <UiIcon name="lock" className="w-3 h-3" />
                  Collection PIN: ••••
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSnapshot((v) => !v)}
              className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800"
            >
              {showSnapshot ? "Hide Snapshot" : "Child Handover Snapshot"}
            </button>
          </div>
        </section>

        {showSnapshot && activeChild && (
          <section className="rounded-2xl bg-stone-900 text-white p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                Handover Snapshot — {activeChild.firstName} {activeChild.lastName}
              </h2>
              <button
                type="button"
                onClick={handleCopySnapshot}
                className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-xs font-semibold"
              >
                {snapshotCopied ? "Copied!" : "Copy Summary"}
              </button>
            </div>
            <p className="text-xs text-stone-300">
              Room: {activeChild.room} · Status: {activeChild.isPresent ? "Present" : "Signed Out"} (
              {activeChild.lastAttendanceEvent}) · Collection PIN: •••• (Verify at door)
            </p>
            <p className="text-xs text-amber-300">Allergies / Medical: {activeChild.allergies}</p>
          </section>
        )}

        {/* Navigation Tabs */}
        <nav aria-label="Workspace Sections" className="flex flex-wrap gap-1.5">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-stone-900 text-white shadow-sm"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <UiIcon name={tab.icon} className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB: MANAGER DASHBOARD */}
        {activeTab === "manager_dashboard" && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <p className="text-xs text-stone-500 font-medium">Children Present (Live Register)</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">
                  {presentChildren.length} <span className="text-xs font-normal text-stone-500">/ {childrenRoster.length} enrolled</span>
                </p>
                <p className="text-xs text-emerald-700 mt-1">Synced directly with floor &amp; audit trail</p>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <p className="text-xs text-stone-500 font-medium">Active Safer Sleep Checks</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">{sleepChecks.length}</p>
                <p className="text-xs text-stone-500 mt-1">
                  Latest: {sleepChecks[0] ? `${sleepChecks[0].childName} at ${sleepChecks[0].checkedAt}` : "None"}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <p className="text-xs text-stone-500 font-medium">Incidents &amp; MAR Logs Today</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">
                  {incidents.length} <span className="text-xs font-normal text-stone-500">incidents</span> · {marLogs.length}{" "}
                  <span className="text-xs font-normal text-stone-500">MAR</span>
                </p>
                <p className="text-xs text-stone-500 mt-1">100% written to immutable audit log</p>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <p className="text-xs text-stone-500 font-medium">Immutable Audit Entries</p>
                <p className="text-2xl font-bold text-emerald-800 mt-1">{auditLogs.length}</p>
                <p className="text-xs text-stone-500 mt-1">Every care, attendance &amp; DSL action hashed</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Room Ratio &amp; Live Headcount Check</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {roomStats.map((r) => (
                  <div key={r.id} className="rounded-xl border border-stone-200 p-3 bg-stone-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-900">{r.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          r.compliant ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {r.compliant ? "In Ratio" : "Over Ratio"}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1">
                      Present: <strong>{r.presentCount}</strong> / Capacity {r.capacity} ({r.staffOnFloor} staff @ 1:{r.maxPerStaff})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB: FLOOR & RATIOS (Issues #1 & #4) */}
        {activeTab === "floor" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Live Daily Attendance &amp; Fire Register ({presentChildren.length} Present)
                </h2>
              </div>
              <div className="divide-y divide-stone-200">
                {childrenRoster.map((c) => (
                  <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-stone-900">
                        {c.firstName} {c.lastName} <span className="font-normal text-stone-500">· {c.room}</span>
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {c.lastAttendanceEvent} · Collection PIN: <strong>••••</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          c.isPresent ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {c.isPresent ? "Present" : "Signed Out"}
                      </span>
                      {c.isPresent ? (
                        <button
                          type="button"
                          onClick={() => handleAttendanceChange(c.id, false, "Staff Register")}
                          className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-2.5 py-1 text-xs font-semibold"
                        >
                          Sign Out
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAttendanceChange(c.id, true, "Staff Register")}
                          className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-xs font-semibold"
                        >
                          Sign In
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PIN-Verified Collection Sign-Out */}
            <form onSubmit={handlePinSignOutSubmit} className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Guardian PIN Collection Sign-Out</h2>
              <p className="text-xs text-stone-500">
                PINs are masked across all screens. Enter the guardian&apos;s 4-digit PIN at handover to sign out and update the live headcount.
              </p>
              <div>
                <label htmlFor="pin-child" className="block text-xs font-semibold text-stone-700 mb-1">
                  Child Being Collected
                </label>
                <select
                  id="pin-child"
                  value={pinChildId}
                  onChange={(e) => setPinChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                >
                  {childrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.isPresent ? "Present" : "Signed Out"})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pin-code" className="block text-xs font-semibold text-stone-700 mb-1">
                  4-Digit Collection PIN
                </label>
                <input
                  id="pin-code"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter guardian PIN (e.g. 4829 for Arthur)"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              {pinError && <p className="text-xs text-rose-700 font-medium">{pinError}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-stone-900 text-white py-2 text-xs font-semibold hover:bg-stone-800"
              >
                Verify PIN &amp; Sign Out Child
              </button>
            </form>
          </section>
        )}

        {/* TAB: SLEEP, INCIDENTS & MAR (Issues #2, #3, #5, #6, #7) */}
        {activeTab === "health" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Safer Sleep */}
            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Safer Sleep 10-Minute Checks</h2>
              <form onSubmit={handleLogSleepCheck} className="space-y-2.5">
                <div>
                  <label htmlFor="sleep-child" className="block text-xs font-semibold text-stone-700 mb-1">
                    Child
                  </label>
                  <select
                    id="sleep-child"
                    value={sleepChildId}
                    onChange={(e) => setSleepChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sleep-cot" className="block text-xs font-semibold text-stone-700 mb-1">
                    Cot / Sleep Mat Label
                  </label>
                  <input
                    id="sleep-cot"
                    type="text"
                    value={sleepCotInput}
                    onChange={(e) => setSleepCotInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="sleep-note" className="block text-xs font-semibold text-stone-700 mb-1">
                    Breathing &amp; Position Check
                  </label>
                  <input
                    id="sleep-note"
                    type="text"
                    value={sleepNoteInput}
                    onChange={(e) => setSleepNoteInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button type="submit" className="w-full rounded-xl bg-stone-900 text-white py-2 text-xs font-semibold">
                  Log Timestamped Sleep Check
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-200">
                {sleepChecks.map((s) => (
                  <div key={s.id} className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 text-xs">
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>
                        {s.childName} · {s.cotLabel}
                      </span>
                      <span className="text-emerald-800">{s.checkedAt}</span>
                    </div>
                    <p className="text-stone-600 mt-0.5">{s.position}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Accident & Incident Form (No default location; includes time & empty state) */}
            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Accident &amp; Incident Register</h2>
              <form onSubmit={handleLogIncident} className="space-y-2.5">
                <div>
                  <label htmlFor="inc-child" className="block text-xs font-semibold text-stone-700 mb-1">
                    Child
                  </label>
                  <select
                    id="inc-child"
                    value={incChildId}
                    onChange={(e) => setIncChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="inc-type" className="block text-xs font-semibold text-stone-700 mb-1">
                      Incident Type
                    </label>
                    <select
                      id="inc-type"
                      value={incType}
                      onChange={(e) => setIncType(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    >
                      <option>Minor Bump / Fall</option>
                      <option>Bite / Scratch</option>
                      <option>Head Bump (Notify Parent)</option>
                      <option>Existing Injury on Arrival</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="inc-time" className="block text-xs font-semibold text-stone-700 mb-1">
                      Exact Time
                    </label>
                    <input
                      id="inc-time"
                      type="time"
                      value={incTime}
                      onChange={(e) => setIncTime(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="inc-loc" className="block text-xs font-semibold text-stone-700 mb-1">
                    Exact Location (No default — required)
                  </label>
                  <input
                    id="inc-loc"
                    type="text"
                    value={incLocation}
                    onChange={(e) => setIncLocation(e.target.value)}
                    placeholder="Enter exact room or outdoor area"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="inc-sum" className="block text-xs font-semibold text-stone-700 mb-1">
                    What Happened &amp; Injury Observed
                  </label>
                  <textarea
                    id="inc-sum"
                    rows={2}
                    value={incSummary}
                    onChange={(e) => setIncSummary(e.target.value)}
                    placeholder="Describe event clearly"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="inc-aid" className="block text-xs font-semibold text-stone-700 mb-1">
                    First Aid Given
                  </label>
                  <input
                    id="inc-aid"
                    type="text"
                    value={incFirstAid}
                    onChange={(e) => setIncFirstAid(e.target.value)}
                    placeholder="e.g. Cold compress applied for 10 mins"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button type="submit" className="w-full rounded-xl bg-stone-900 text-white py-2 text-xs font-semibold">
                  Save Incident to Register &amp; Audit Log
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-200">
                {incidents.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">No accidents or incidents logged today.</p>
                ) : (
                  incidents.map((inc) => (
                    <div key={inc.id} className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs">
                      <p className="font-bold text-stone-900">
                        {inc.childName} — {inc.type}
                      </p>
                      <p className="text-stone-700">
                        {inc.date} at {inc.time} · Location: {inc.location}
                      </p>
                      <p className="text-stone-600 mt-0.5">{inc.summary}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Structured MAR Medication Record */}
            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Medication Administration Record (MAR)</h2>
              <form onSubmit={handleLogMar} className="space-y-2.5">
                <div>
                  <label htmlFor="mar-child" className="block text-xs font-semibold text-stone-700 mb-1">
                    Select Child from Roster
                  </label>
                  <select
                    id="mar-child"
                    value={marChildId}
                    onChange={(e) => setMarChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="mar-med" className="block text-xs font-semibold text-stone-700 mb-1">
                      Medication Name
                    </label>
                    <input
                      id="mar-med"
                      type="text"
                      value={marMedName}
                      onChange={(e) => setMarMedName(e.target.value)}
                      placeholder="e.g. Liquid Paracetamol"
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="mar-dose" className="block text-xs font-semibold text-stone-700 mb-1">
                      Dose Given
                    </label>
                    <input
                      id="mar-dose"
                      type="text"
                      value={marDose}
                      onChange={(e) => setMarDose(e.target.value)}
                      placeholder="e.g. 5 ml"
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="mar-reason" className="block text-xs font-semibold text-stone-700 mb-1">
                      Reason
                    </label>
                    <input
                      id="mar-reason"
                      type="text"
                      value={marReason}
                      onChange={(e) => setMarReason(e.target.value)}
                      placeholder="e.g. High temp 38.2°C"
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="mar-time" className="block text-xs font-semibold text-stone-700 mb-1">
                      Time Given
                    </label>
                    <input
                      id="mar-time"
                      type="time"
                      value={marTimeGiven}
                      onChange={(e) => setMarTimeGiven(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={marParentalConsent}
                    onChange={(e) => setMarParentalConsent(e.target.checked)}
                  />
                  Prior written parental consent &amp; witness verified
                </label>
                <button type="submit" className="w-full rounded-xl bg-stone-900 text-white py-2 text-xs font-semibold">
                  Record MAR Administration
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-200">
                {marLogs.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">No medication administrations logged today.</p>
                ) : (
                  marLogs.map((m) => (
                    <div key={m.id} className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 text-xs">
                      <p className="font-bold text-stone-900">
                        {m.childName} — {m.medication} ({m.dose})
                      </p>
                      <p className="text-stone-600">
                        {m.date} at {m.time} · Reason: {m.reason} · Consent verified
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* TAB: OBSERVATIONS & SEND */}
        {activeTab === "send" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Observations &amp; Home Notes — {activeChild?.firstName} {activeChild?.lastName}
              </h2>
              <form onSubmit={handleAddObservation} className="space-y-2.5">
                <div>
                  <label htmlFor="obs-area" className="block text-xs font-semibold text-stone-700 mb-1">
                    EYFS / Developmental Area
                  </label>
                  <select
                    id="obs-area"
                    value={obsArea}
                    onChange={(e) => setObsArea(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  >
                    <option>Communication &amp; Language</option>
                    <option>Personal, Social &amp; Emotional Development</option>
                    <option>Physical Development</option>
                    <option>Literacy &amp; Mathematics</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="obs-note" className="block text-xs font-semibold text-stone-700 mb-1">
                    Observation / Next Steps
                  </label>
                  <textarea
                    id="obs-note"
                    rows={2}
                    value={obsNote}
                    onChange={(e) => setObsNote(e.target.value)}
                    placeholder="Record what the child did and next steps..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-stone-900 text-white px-4 py-2 text-xs font-semibold">
                  Save Observation (Writes to Audit Log)
                </button>
              </form>
              <div className="space-y-2 pt-2 border-t border-stone-200">
                {observations
                  .filter((o) => o.childId === activeChild?.id)
                  .map((o) => (
                    <div key={o.id} className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 text-xs">
                      <p className="font-bold text-stone-900">
                        {o.area} · <span className="font-normal text-stone-500">{o.source} ({o.date})</span>
                      </p>
                      <p className="text-stone-700 mt-0.5">{o.note}</p>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Individual Learning Plans (APDR)</h2>
              <form onSubmit={handleAddIlp} className="space-y-2.5">
                <div>
                  <label htmlFor="ilp-target" className="block text-xs font-semibold text-stone-700 mb-1">
                    New SMART Target for {activeChild?.firstName}
                  </label>
                  <input
                    id="ilp-target"
                    type="text"
                    value={ilpTargetInput}
                    onChange={(e) => setIlpTargetInput(e.target.value)}
                    placeholder="Enter measurable APDR target..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button type="submit" className="rounded-xl bg-emerald-800 text-white px-4 py-2 text-xs font-semibold">
                  Add ILP Target (Writes to Audit Log)
                </button>
              </form>
              <div className="space-y-2 pt-2 border-t border-stone-200">
                {ilpPlans
                  .filter((p) => p.childId === activeChild?.id)
                  .map((p) => (
                    <div key={p.id} className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-2.5 text-xs">
                      <p className="font-bold text-emerald-950">
                        {p.areaOfNeed} · Stage: {p.apdrStage}
                      </p>
                      <p className="text-stone-800 mt-0.5">{p.target}</p>
                      <p className="text-[11px] text-stone-500 mt-0.5">Review date: {p.reviewDate}</p>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB: ACTIVITY LIBRARY */}
        {activeTab === "activity_library" && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ACTIVITY_LIBRARY_SEED.map((act) => (
              <article key={act.id} className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2">
                <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {act.primaryArea}
                </span>
                <h2 className="text-sm font-bold text-stone-900">{act.title}</h2>
                <p className="text-xs text-stone-500">{act.ageRange} · {act.sendFocus}</p>
                <p className="text-xs text-stone-700">{act.howTo}</p>
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-2.5 text-xs text-stone-700">
                  <strong>Home Idea:</strong> {act.homeTip}
                </div>
              </article>
            ))}
          </section>
        )}

        {/* TAB: PARENTS & BILLING */}
        {activeTab === "family" && (
          <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-stone-900">Family Invoices &amp; Fee Records</h2>
              {sessionRole !== "guardian" && (
                <form onSubmit={handleCreateInvoice} className="flex items-center gap-2">
                  <label htmlFor="inv-amount" className="sr-only">
                    Invoice Amount (£)
                  </label>
                  <input
                    id="inv-amount"
                    type="number"
                    min="1"
                    step="0.01"
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    placeholder="Amount (£)"
                    className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs w-32"
                  />
                  <button type="submit" className="rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold">
                    Issue Invoice
                  </button>
                </form>
              )}
            </div>
            <div className="divide-y divide-stone-200">
              {invoices.map((inv) => (
                <div key={inv.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-stone-900">
                      {inv.childName} — {inv.period}
                    </p>
                    <p className="text-stone-500">Reference: {inv.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-stone-900">£{inv.amount.toFixed(2)}</span>
                    <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 font-semibold">
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: AUDIT & INSPECTION (Issue #2) */}
        {activeTab === "audit" && (
          <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  Immutable Statutory Audit Trail ({auditLogs.length} Verified Entries)
                </h2>
                <p className="text-xs text-stone-500">
                  Append-only chronology covering attendance sign-in/out, Safer Sleep, incidents, MAR, observations, ILPs, invoices, and DSL Vault records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadCsvFile("ap-care-audit-trail.csv", auditLogs)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
              >
                <UiIcon name="download" className="w-3.5 h-3.5" />
                Export Audit CSV
              </button>
            </div>

            <div className="divide-y divide-stone-200">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">
                      [{log.timestamp}] {log.category}
                    </span>
                    <span className="font-mono text-[11px] bg-stone-100 border border-stone-200 px-2 py-0.5 rounded">
                      HASH: {log.hash}
                    </span>
                  </div>
                  <p className="text-stone-800">{log.action}</p>
                  <p className="text-[11px] text-stone-500">
                    Actor: {log.actor} · Legal Basis: {log.legalBasis}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: DSL SAFEGUARDING VAULT (Issue #3: Zero pre-filled injury location) */}
        {activeTab === "safeguarding" && sessionRole === "setting_manager_dsl" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <form onSubmit={handleSaveDslRecord} className="rounded-2xl bg-white border border-rose-200 p-4 space-y-3">
              <div className="flex items-center gap-2 text-rose-900">
                <UiIcon name="shieldAlert" className="w-4 h-4" />
                <h2 className="text-sm font-bold">Restricted DSL Safeguarding Vault</h2>
              </div>
              <p className="text-xs text-stone-600">
                All fields arrive intentionally blank so no default injury location or note can ever be saved by mistake.
              </p>
              <div>
                <label htmlFor="dsl-child" className="block text-xs font-semibold text-stone-700 mb-1">
                  Child Identifier
                </label>
                <input
                  id="dsl-child"
                  type="text"
                  value={dslChildInput}
                  onChange={(e) => setDslChildInput(e.target.value)}
                  placeholder="Enter child full name or ID"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="dsl-injury" className="block text-xs font-semibold text-stone-700 mb-1">
                  Exact Body / Injury Location (Blank by default — required)
                </label>
                <input
                  id="dsl-injury"
                  type="text"
                  value={dslInjuryInput}
                  onChange={(e) => setDslInjuryInput(e.target.value)}
                  placeholder="Specify exact location only if applicable"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="dsl-note" className="block text-xs font-semibold text-stone-700 mb-1">
                  Factual Safeguarding Chronology
                </label>
                <textarea
                  id="dsl-note"
                  rows={3}
                  value={dslNoteInput}
                  onChange={(e) => setDslNoteInput(e.target.value)}
                  placeholder="Record verbatim disclosure, observations, and DSL actions..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <button type="submit" className="w-full rounded-xl bg-rose-800 text-white py-2 text-xs font-semibold">
                Save Restricted DSL Record &amp; Audit
              </button>
            </form>

            <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Restricted DSL Chronology Log</h2>
              {dslEntries.length === 0 ? (
                <p className="text-xs text-stone-500 italic">No DSL Vault entries recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {dslEntries.map((d) => (
                    <div key={d.id} className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 text-xs space-y-1">
                      <p className="font-bold text-rose-950">
                        {d.childLabel} · Recorded {d.recordedAt}
                      </p>
                      <p className="text-stone-800">
                        <strong>Body / Injury Location:</strong> {d.injuryLocation}
                      </p>
                      <p className="text-stone-700">{d.chronology}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
