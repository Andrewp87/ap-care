import React, { useState, useEffect, useMemo } from "react";

const APP_VERSION = "4.9.2-CHILD-AND-STAFF-PROFILES";
const WEEKDAYS_LIST = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const QUALIFICATION_LEVELS = [
  "Level 3+ Early Years",
  "EYTS / QTS",
  "Level 2 Early Years",
  "Unqualified / In Training",
];
const DIGEST_LANGUAGES = [import React, { useState, useEffect, useMemo } from "react";

const APP_VERSION = "4.9.2-CHILD-AND-STAFF-PROFILES";
const WEEKDAYS_LIST = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const QUALIFICATION_LEVELS = [
  "Level 3+ Early Years",
  "EYTS / QTS",
  "Level 2 Early Years",
  "Unqualified / In Training",
];
const DIGEST_LANGUAGES = [
  { code: "en", label: "English (UK)" },
  { code: "pl", label: "Polski" },
  { code: "ur", label: "اردو (Urdu)" },
  { code: "ro", label: "Română" },
];

const COT_TYPES = [
  "Standard Cot",
  "Travel Cot",
  "Moses Basket",
  "Carrycot",
  "Floor Sleep Mat (>12m only)",
  "Toddler Bed (>12m only)",
];

function Icon({ name, className = "h-3.5 w-3.5" }) {
  const paths = {
    users:
      "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    heart:
      "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
    sparkles:
      "M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z",
    message:
      "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
    logout:
      "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    alert:
      "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
    plus: "M12 5v14M5 12h14",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6",
    card: "M21 4H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM1 10h22",
    briefcase:
      "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2",
    globe:
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
    edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
    archive: "M21 8v13H3V8M1 3h22v5H1zM10 12h4",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    eyeOff:
      "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22",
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

function getSupabaseConfig() {
  const g = typeof globalThis !== "undefined" ? globalThis : {};
  const w = typeof window !== "undefined" ? window : {};
  const d = typeof document !== "undefined" ? document : null;

  // Vite 6 requires direct static member access for build-time replacement
  let viteUrl = "";
  let viteAnonKey = "";
  let viteAiEndpoint = "";
  try {
    viteUrl = import.meta.env.VITE_SUPABASE_URL || "";
    viteAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
    viteAiEndpoint = import.meta.env.VITE_AI_SENCO_ENDPOINT || "";
  } catch {
    // Non-Vite runtime fallback
  }

  const runtimeEnv =
    w.__AP_CARE_CONFIG__ ||
    w.__VITE_ENV__ ||
    g.__VITE_ENV__ ||
    g.process?.env ||
    {};

  const metaUrl =
    d?.querySelector?.('meta[name="supabase-url"]')?.getAttribute("content") ||
    "";
  const metaAnonKey =
    d?.querySelector?.('meta[name="supabase-anon-key"]')?.getAttribute("content") ||
    "";

  const rawUrl = String(
    viteUrl || runtimeEnv.VITE_SUPABASE_URL || metaUrl || ""
  ).trim();
  const rawAnonKey = String(
    viteAnonKey || runtimeEnv.VITE_SUPABASE_ANON_KEY || metaAnonKey || ""
  )
    .trim()
    .replace(/^["'\s]+|["'\s]+$/g, "");
  const rawAiEndpoint = String(
    viteAiEndpoint || runtimeEnv.VITE_AI_SENCO_ENDPOINT || ""
  ).trim();

  const normalizedUrl = normalizeSupabaseUrl(rawUrl);

  return {
    url: normalizedUrl,
    rawUrl,
    anonKey: rawAnonKey,
    aiEndpoint: rawAiEndpoint,
  };
}

function normalizeSupabaseUrl(rawValue) {
  const rawStr = String(rawValue || "").trim();
  const mdMatch = rawStr.match(/\[?(https?:\/\/[a-z0-9-]+\.supabase\.co)\b/i);
  const candidate = mdMatch ? mdMatch[1] : rawStr;
  const trimmed = candidate.replace(/^["'<\s]+|["'>)\]\s]+$/g, "").replace(/\/+$/, "");
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const currentOrigin =
    typeof window !== "undefined" ? window.location?.origin || "" : "";
  if (
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(withProtocol) &&
    withProtocol !== currentOrigin
  ) {
    return withProtocol;
  }
  return "";
}

function sanitizeCsvCell(val) {
  const s = String(val ?? "");
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function calculateAgeInMonths(dobIso) {
  if (!dobIso) return null;
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) months -= 1;
  return Math.max(0, months);
}

function evaluateExpiryTrafficLight(expiryIso) {
  if (!expiryIso || expiryIso === "Active") {
    return { status: "ok", label: expiryIso || "Active" };
  }
  const exp = new Date(expiryIso);
  if (Number.isNaN(exp.getTime())) {
    return { status: "ok", label: expiryIso };
  }
  const now = new Date();
  const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: "expired", label: `${expiryIso} (EXPIRED)` };
  if (diffDays <= 60) return { status: "warning", label: `${expiryIso} (${diffDays}d)` };
  return { status: "ok", label: expiryIso };
}

function wipeBrowserStorage() {
  try {
    window.localStorage?.clear();
  } catch {
    // Ignore sandbox restriction
  }
  try {
    window.sessionStorage?.clear();
  } catch {
    // Ignore sandbox restriction
  }
}

const DEFAULT_ROOMS = [
  {
    id: "r-baby",
    name: "Little Acorns (0–2s)",
    ratioLabel: "1:3",
    maxPerStaff: 3,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
  {
    id: "r-toddler",
    name: "Two-Year-Old Studio (2s)",
    ratioLabel: "1:5",
    maxPerStaff: 5,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
  {
    id: "r-preschool",
    name: "Oak Explorers (3–5s)",
    ratioLabel: "1:8",
    maxPerStaff: 8,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
];

const INITIAL_DEMO_CHILDREN = [
  {
    id: "c-1",
    firstName: "Arthur",
    lastName: "Pendleton",
    dob: "2024-02-14",
    roomId: "r-toddler",
    keyPerson: "Emma Lee",
    allergies: "Dairy (EpiPen in Red Box)",
    fundingCode: "50012938471",
    pickupPin: "4829",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
  {
    id: "c-2",
    firstName: "Maya",
    lastName: "Patel",
    dob: "2026-08-20",
    roomId: "r-baby",
    keyPerson: "Sarah Jenkins",
    allergies: "None",
    fundingCode: "Pending",
    pickupPin: "7314",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
  {
    id: "c-3",
    firstName: "Leo",
    lastName: "Okafor",
    dob: "2022-06-11",
    roomId: "r-preschool",
    keyPerson: "Emma Lee",
    allergies: "Sesame",
    fundingCode: "50098411204",
    pickupPin: "9150",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
];

const INITIAL_DEMO_CONTACTS = {
  "c-1": {
    contact1: "Claire Pendleton (Mum) — 07700 900112",
    contact2: "David Pendleton (Dad) — 07700 900113",
    contact3: "Gran (Margaret) — 07700 900119",
    expectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    eyppEligible: true,
    dafEligible: true,
  },
  "c-2": {
    contact1: "Priya Patel (Mum) — 07700 900221",
    contact2: "Rohan Patel (Dad) — 07700 900222",
    contact3: "",
    expectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    eyppEligible: false,
    dafEligible: false,
  },
  "c-3": {
    contact1: "Amara Okafor (Mum) — 07700 900331",
    contact2: "Chidi Okafor (Dad) — 07700 900332",
    contact3: "Auntie Tolu — 07700 900339",
    expectedDays: ["Mon", "Wed", "Fri"],
    eyppEligible: true,
    dafEligible: false,
  },
};

const INITIAL_DEMO_SCR = [
  {
    id: "scr-1",
    staffName: "Emma Lee",
    staffRole: "Nursery Manager & DSL",
    personType: "Paid Staff",
    qualificationLevel: "EYTS / QTS",
    vettingRef: "DBS-0018492011 (Barred List Clear)",
    dbsIssueDate: "2025-09-01",
    clearedToStart: true,
    pfaExpiry: "2028-04-15",
    sgExpiry: "2027-09-01",
  },
  {
    id: "scr-2",
    staffName: "Sarah Jenkins",
    staffRole: "Room Leader (Baby & Toddler)",
    personType: "Paid Staff",
    qualificationLevel: "Level 3+ Early Years",
    vettingRef: "DBS-0019204418 (Barred List Clear)",
    dbsIssueDate: "2025-11-12",
    clearedToStart: true,
    pfaExpiry: "2028-01-20",
    sgExpiry: "2027-11-12",
  },
  {
    id: "scr-3",
    staffName: "Hannah Brooks",
    staffRole: "Reading Volunteer (Sept 2026 Vetted)",
    personType: "Volunteer (2026 DBS)",
    qualificationLevel: "Level 2 Early Years",
    vettingRef: "DBS-0020194812 (Barred List Clear)",
    dbsIssueDate: "2026-09-02",
    clearedToStart: true,
    pfaExpiry: "2028-06-10",
    sgExpiry: "2028-06-10",
  },
];

export default function App() {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = useMemo(
    () => getSupabaseConfig(),
    []
  );

  // Pure RAM Session State (persistSession: false)
  const [currentUser, setCurrentUser] = useState(null);
  const [accessToken, setAccessToken] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [activeSetting] = useState({
    id: "setting-demo-1",
    name: "Oak Tree Early Years (EYFS England)",
    urn: "EY558912",
    currency: "£",
  });

  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState("");
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const hasLiveSupabaseSession = Boolean(
    supabaseUrl && supabaseAnonKey && accessToken && activeSetting?.id
  );

  // Roster, Rooms & Attendance State
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [childrenRoster, setChildrenRoster] = useState(INITIAL_DEMO_CHILDREN);
  const [childContactsByChildId, setChildContactsByChildId] = useState(
    INITIAL_DEMO_CONTACTS
  );
  const [checkedInChildIds, setCheckedInChildIds] = useState([
    "c-1",
    "c-2",
    "c-3",
  ]);
  const [rosterSearch, setRosterSearch] = useState("");
  const [showArchivedLeavers, setShowArchivedLeavers] = useState(false);

  // Enrol Child Form & One-Time Click-to-Reveal PIN
  const [showEnrolForm, setShowEnrolForm] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newDob, setNewDob] = useState("2024-05-10");
  const [newRoomId, setNewRoomId] = useState("r-toddler");
  const [newAllergies, setNewAllergies] = useState("None");
  const [newFundingCode, setNewFundingCode] = useState("Pending");
  const [newContact1, setNewContact1] = useState("");
  const [newContact2, setNewContact2] = useState("");
  const [newContact3, setNewContact3] = useState("");
  const [newExpectedDays, setNewExpectedDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);
  const [newEyppEligible, setNewEyppEligible] = useState(false);
  const [newDafEligible, setNewDafEligible] = useState(false);
  const [revealedInitialPin, setRevealedInitialPin] = useState(null);
  const [showInitialPinDigits, setShowInitialPinDigits] = useState(false);

  // Collection PIN Sign-Out Verification Modal
  const [pinSignOutChild, setPinSignOutChild] = useState(null);
  const [pinVerifyInput, setPinVerifyInput] = useState("");
  const [pinVerifyError, setPinVerifyError] = useState("");

  // Consolidated Child Profile Drawer/Modal State
  const [profileChildId, setProfileChildId] = useState(null);

  // Staff Vetting & Qualification Profile Modal State (4.9.2)
  const [profileStaffId, setProfileStaffId] = useState(null);

  // Edit Child Modal State
  const [editingChild, setEditingChild] = useState(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editRoomId, setEditRoomId] = useState("r-toddler");
  const [editAllergies, setEditAllergies] = useState("");
  const [editFundingCode, setEditFundingCode] = useState("");
  const [editPickupPin, setEditPickupPin] = useState("");
  const [editContact1, setEditContact1] = useState("");
  const [editContact2, setEditContact2] = useState("");
  const [editContact3, setEditContact3] = useState("");
  const [editExpectedDays, setEditExpectedDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);
  const [editEyppEligible, setEditEyppEligible] = useState(false);
  const [editDafEligible, setEditDafEligible] = useState(false);

  // On-Shift SCR Staff linked to rooms (Qualification-Aware Ratios)
  const [onShiftStaffByRoom] = useState({
    "r-baby": [INITIAL_DEMO_SCR[1]],
    "r-toddler": [INITIAL_DEMO_SCR[0]],
    "r-preschool": [INITIAL_DEMO_SCR[2]],
  });

  // 15-Second Floor Care Logs
  const [dailyLogs, setDailyLogs] = useState([
    {
      id: "dl-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      type: "Meal / Snack",
      note: "Ate full portion of fruit & oat crackers; drank water.",
      time: "09:45",
      by: "Emma Lee",
    },
  ]);
  const [newLogChildId, setNewLogChildId] = useState("c-1");
  const [newLogType, setNewLogType] = useState("Meal / Snack");
  const [newLogNote, setNewLogNote] = useState("");

  // EYFS 1 Sept 2026 Safer Sleep State
  const [sleepLogs, setSleepLogs] = useState([
    {
      id: "slp-1",
      childId: "c-2",
      childLabel: "Maya Patel",
      cotIdentifier: "Standard Cot · Cot 1",
      checkedAt: "10:15",
      startedAt: "10:05",
      endedAt: null,
      sleepPosition:
        "Supine (On Back) · Breathing Regular · Head Uncovered · 18°C · Adult in Same Room (<6m)",
    },
  ]);
  const [newSleepChildId, setNewSleepChildId] = useState("c-2");
  const [newSleepCotType, setNewSleepCotType] = useState("Standard Cot");
  const [newSleepCotLabel, setNewSleepCotLabel] = useState("Cot 1");
  const [newSleepTempC, setNewSleepTempC] = useState("18");
  const [newSleepPosition, setNewSleepPosition] = useState("Supine (On Back)");
  const [newSleepBreathingOk, setNewSleepBreathingOk] = useState(true);
  const [newSleepHeadUncovered, setNewSleepHeadUncovered] = useState(true);
  const [newSleepUnder6SameRoomConfirmed, setNewSleepUnder6SameRoomConfirmed] =
    useState(false);

  // Accidents & 14-Day Serious Ofsted Notification Tracker
  const [accidentReports, setAccidentReports] = useState([]);
  const [accChildId, setAccChildId] = useState("c-1");
  const [accTime, setAccTime] = useState("");
  const [accLocation, setAccLocation] = useState("");
  const [accSummary, setAccSummary] = useState("");
  const [accFirstAid, setAccFirstAid] = useState("");
  const [accIsSeriousOfsted, setAccIsSeriousOfsted] = useState(false);

  // Medication Administration Record (MAR) with Prerequisite Written Parental Consent
  const [medicationConsents, setMedicationConsents] = useState([
    {
      id: "mc-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      medicationName: "Cetirizine Oral Solution",
      authorisedDose: "2.5 ml",
      reason: "Mild seasonal allergy flare-up",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      parentSignature: "Claire Pendleton",
    },
  ]);
  const [consentChildId, setConsentChildId] = useState("c-1");
  const [consentMedName, setConsentMedName] = useState("");
  const [consentDose, setConsentDose] = useState("");
  const [consentReason, setConsentReason] = useState("");
  const [consentStartDate, setConsentStartDate] = useState("2026-12-15");
  const [consentEndDate, setConsentEndDate] = useState("2026-12-31");
  const [consentParentSig, setConsentParentSig] = useState("");

  const [medicationLogs, setMedicationLogs] = useState([]);
  const [marChildId, setMarChildId] = useState("c-1");
  const [marSelectedConsentId, setMarSelectedConsentId] = useState("mc-1");
  const [marTimeGiven, setMarTimeGiven] = useState("");
  const [marWitnessName, setMarWitnessName] = useState("");
  const [isSavingMarDose, setIsSavingMarDose] = useState(false);

  // SEND Observations, ILPs (APDR), Provision & Progress Check at Age Two
  const [childObservations, setChildObservations] = useState([
    {
      id: "obs-1",
      childId: "c-1",
      frameworkUsed: "EYFS 2026",
      developmentalArea: "Communication & Language",
      sendArea: "Speech, Language & Communication",
      whatChildCanDo:
        "Used two-word request ('more water') with clear eye contact during snack.",
      findingDifficult: "Transitions between outdoor play and tidy-up.",
      nextSteps: "Use Now & Next visual board 2 minutes prior to transitions.",
      parentCarerContribution: "Mum uses visual cue cards at home.",
      createdAt: "Today",
    },
  ]);
  const [obsChildId, setObsChildId] = useState("c-1");
  const [obsArea, setObsArea] = useState("Communication & Language");
  const [obsWhatCanDo, setObsWhatCanDo] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");

  const [ilpPlans, setIlpPlans] = useState([
    {
      id: "ilp-1",
      childId: "c-1",
      areaOfNeed: "Communication & Interaction",
      apdrStage: "Do",
      targets: "Respond to Now/Next visual board during 4 out of 5 transitions.",
      reviewDate: "2027-01-20",
    },
  ]);
  const [ilpChildId, setIlpChildId] = useState("c-1");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState(
    "Communication & Interaction"
  );
  const [ilpTargets, setIlpTargets] = useState("");

  const [provisions, setProvisions] = useState([
    {
      id: "prov-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      stream: "DAF (£975/yr) & EYPP (£1.15/hr)",
      intervention: "1:1 Attention Autism Sensory Bucket & Visual Prompt Kit",
      costAllocated: 480,
    },
  ]);
  const [provChildId, setProvChildId] = useState("c-1");
  const [provIntervention, setProvIntervention] = useState("");
  const [provCost, setProvCost] = useState("150");

  // Statutory Progress Check at Age Two (24-36 Months)
  const [twoYearChecks, setTwoYearChecks] = useState([]);
  const [twoYearChildId, setTwoYearChildId] = useState("c-1");
  const [twoYearCommSummary, setTwoYearCommSummary] = useState("");
  const [twoYearPsedSummary, setTwoYearPsedSummary] = useState("");
  const [twoYearPhysSummary, setTwoYearPhysSummary] = useState("");
  const [twoYearHvReviewDate, setTwoYearHvReviewDate] = useState("");
  const [twoYearParentShared, setTwoYearParentShared] = useState(true);

  // Family Messaging, Itemised Funded Invoices, Digest, Bank Cover
  const [messages, setMessages] = useState([
    {
      id: "msg-1",
      senderName: "Emma Lee (Manager)",
      time: "09:50",
      text: "Arthur had a lovely morning exploring the sensory water tray and finished his snack.",
    },
  ]);
  const [newMessageText, setNewMessageText] = useState("");

  const [invoices, setInvoices] = useState([
    {
      id: "inv-1",
      invoiceNumber: "INV-2026-104",
      familyLabel:
        "Pendleton Family [60 funded hrs = £0.00 | Private: £120.00 | Food: £24.00 | Consumables: £6.00]",
      grossFee: 150,
      fundedDeduction: 0,
      tfcCredit: 30,
      netDue: 120,
      status: "Issued",
    },
  ]);
  const [newInvNumber, setNewInvNumber] = useState("");
  const [newInvFamily, setNewInvFamily] = useState("");
  const [newInvFundedHours, setNewInvFundedHours] = useState("60");
  const [newInvPrivateHoursCharge, setNewInvPrivateHoursCharge] = useState("0");
  const [newInvFoodCharge, setNewInvFoodCharge] = useState("0");
  const [newInvConsumablesCharge, setNewInvConsumablesCharge] = useState("0");
  const [newInvTfc, setNewInvTfc] = useState("0");

  const [digestChildId, setDigestChildId] = useState("c-1");
  const [digestLanguage, setDigestLanguage] = useState("en");
  const [digestDraft, setDigestDraft] = useState("");
  const [digestGenerating, setDigestGenerating] = useState(false);

  const [extraRequests, setExtraRequests] = useState([]);
  const [newExtraSessionLabel, setNewExtraSessionLabel] = useState("");
  const [guardianNewPin, setGuardianNewPin] = useState("");

  const [bankShifts, setBankShifts] = useState([
    {
      id: "bs-1",
      roomName: "Little Acorns (0–2s)",
      shiftWindow: "Tomorrow 08:30–16:30",
      hourlyRate: 14.5,
      status: "Open",
    },
  ]);
  const [newShiftRoom, setNewShiftRoom] = useState("Little Acorns (0–2s)");
  const [newShiftWindow, setNewShiftWindow] = useState("");
  const [newShiftRate, setNewShiftRate] = useState("14.50");

  // DSL Safeguarding Vault, SCR & Immutable Audit Trail
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgRecordCategory, setSgRecordCategory] = useState("child_welfare");
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("");
  const [sgAllegationSubject, setSgAllegationSubject] = useState("");
  const [sgOfstedNotifiedDate, setSgOfstedNotifiedDate] = useState("");
  const [sgNote, setSgNote] = useState("");

  const [scrEntries, setScrEntries] = useState(INITIAL_DEMO_SCR);
  const [newScrStaffName, setNewScrStaffName] = useState("");
  const [newScrRole, setNewScrRole] = useState("");
  const [newScrPersonType, setNewScrPersonType] = useState("Paid Staff");
  const [newScrQualification, setNewScrQualification] = useState(
    "Level 3+ Early Years"
  );
  const [newScrVettingRef, setNewScrVettingRef] = useState("");
  const [newScrDbsDate, setNewScrDbsDate] = useState("2026-09-01");
  const [newScrRefsChecked, setNewScrRefsChecked] = useState(true);
  const [newScrBarredListChecked, setNewScrBarredListChecked] = useState(true);
  const [newScrRtwChecked, setNewScrRtwChecked] = useState(true);
  const [newScrPfaExpiry] = useState("2029-06-01");
  const [newScrSgExpiry] = useState("2028-06-01");

  const [auditLogs, setAuditLogs] = useState([
    {
      id: "aud-1",
      timestamp: "2026-12-15 08:15",
      category: "Attendance & Fire Register",
      action: "Arthur Pendleton signed in via Guardian PIN",
      actor: "Emma Lee",
      legalBasis: "EYFS Safeguarding & Welfare — Attendance Register",
      hash: "8a4f92d1",
    },
  ]);

  useEffect(() => {
    wipeBrowserStorage();
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const currency = activeSetting?.currency || "£";
  const canAccessSafeguardingVault =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const canManageCrud =
    currentUser &&
    ["setting_manager_dsl", "site_owner", "floor_practitioner"].includes(
      currentUser.role
    );

  async function persistSupabaseRecord(path, options, label) {
    if (!hasLiveSupabaseSession) return { persisted: false };
    try {
      const result = await supabaseFetch(path, options);
      return { persisted: true, data: result };
    } catch (err) {
      const msg = err?.message || "Database write failed";
      setStatusBanner(
        `⚠️ ${label} saved locally, but Supabase sync failed: ${msg}`
      );
      return { persisted: false, error: msg };
    }
  }

  async function supabaseFetch(path, options = {}) {
    if (!supabaseUrl || !supabaseAnonKey || !accessToken) {
      return null;
    }
    const res = await fetch(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!res.ok) {
      const detail =
        parsed?.message ||
        parsed?.msg ||
        parsed?.error_description ||
        text.slice(0, 120) ||
        `HTTP ${res.status}`;
      throw new Error(detail);
    }
    return parsed;
  }

  async function appendAudit(category, action, legalBasis) {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toTimeString()
      .slice(0, 5)}`;
    const hash = Math.abs(
      `${stamp}|${category}|${action}`
        .split("")
        .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )
      .toString(16)
      .padStart(8, "0");
    const actor = currentUser?.name || "System";
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: stamp,
      category,
      action,
      actor,
      legalBasis,
      hash,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    if (hasLiveSupabaseSession) {
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            category,
            action,
            actor,
            legal_basis: legalBasis,
            entry_hash: hash,
          }),
        });
      } catch {
        // Keep local audit entry even if offline or restricted
      }
    }
  }

  function startDemoRoleSession(role, name, email) {
    wipeBrowserStorage();
    setAccessToken("");
    setCurrentUser({
      id: `demo-${role}`,
      name,
      email,
      role,
    });
    setActiveTab(role === "guardian" ? "guardian_portal" : "floor");
    setStatusBanner(
      `Started in-memory ${name} preview session (zero browser storage).`
    );
  }

  async function handleLiveSignIn(e) {
    e.preventDefault();
    setLoginError("");
    const resolvedUrl = normalizeSupabaseUrl(supabaseUrl);
    const resolvedKey = String(supabaseAnonKey || "").trim();
    if (!resolvedUrl || !resolvedKey) {
      setLoginError(
        "Supabase URL or Anon Key is missing in environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)."
      );
      return;
    }
    setLoginLoading(true);
    try {
      const authEndpoint = `${resolvedUrl}/auth/v1/token?grant_type=password`;
      const res = await fetch(authEndpoint, {
        method: "POST",
        headers: {
          apikey: resolvedKey,
          Authorization: `Bearer ${resolvedKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const rawText = await res.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        throw new Error(
          `Unexpected response from auth endpoint (${res.status}): ${
            rawText.slice(0, 100) || "Non-JSON response"
          }`
        );
      }
      if (!res.ok || !data?.access_token) {
        throw new Error(data?.error_description || data?.msg || "Invalid login");
      }
      wipeBrowserStorage();
      setAccessToken(data.access_token);
      setCurrentUser({
        id: data.user?.id || "user-live",
        name: data.user?.email?.split("@")[0] || "Staff User",
        email: data.user?.email || loginEmail.trim(),
        role: "setting_manager_dsl",
      });
      setLoginPassword("");
      setActiveTab("floor");
    } catch (err) {
      setLoginError(err.message || "Sign-in failed.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleSignOutAndWipe() {
    wipeBrowserStorage();
    setAccessToken("");
    setCurrentUser(null);
    setRevealedInitialPin(null);
    setShowInitialPinDigits(false);
    setProfileChildId(null);
    setProfileStaffId(null);
  }

  function recomputeRoomHeadcounts(activeChildren, checkedIds, roomList) {
    return roomList.map((r) => {
      const presentCount = activeChildren.filter(
        (c) => c.roomId === r.id && checkedIds.includes(c.id)
      ).length;
      const shiftCount = (onShiftStaffByRoom[r.id] || []).length;
      const effectiveStaff = shiftCount > 0 ? shiftCount : r.staffCount || 0;
      return { ...r, childCount: presentCount, staffCount: effectiveStaff };
    });
  }

  function evaluateRoomQualificationCompliance(room) {
    const present = room.childCount || 0;
    const staffList = onShiftStaffByRoom[room.id] || [];
    const effectiveStaff =
      staffList.length > 0 ? staffList.length : room.staffCount || 0;
    const capacity = effectiveStaff * (room.maxPerStaff || 4);
    const ratioOk = present <= capacity;

    const hasLevel3 = staffList.some((s) =>
      ["Level 3+ Early Years", "EYTS / QTS"].includes(s.qualificationLevel)
    );
    const otherStaff = staffList.slice(1);
    const qualifiedOthers = otherStaff.filter((s) =>
      [
        "Level 2 Early Years",
        "Level 3+ Early Years",
        "EYTS / QTS",
      ].includes(s.qualificationLevel)
    );
    const halfLevel2Ok =
      otherStaff.length === 0 ||
      qualifiedOthers.length >= Math.ceil(otherStaff.length / 2);

    const qualOk = staffList.length === 0 ? true : hasLevel3 && halfLevel2Ok;
    return {
      ratioOk,
      qualOk,
      effectiveStaff,
      capacity,
      summary: !ratioOk
        ? `Over Ratio (${present}/${capacity})`
        : !qualOk
        ? "Needs Level 3 / 50% Level 2"
        : `Compliant (${present}/${capacity}) ✓`,
    };
  }

  function computeGranularRetention(child) {
    const hasSendOrSafeguarding =
      ilpPlans.some((p) => p.childId === child.id) ||
      accidentReports.some((a) => a.childId === child.id);
    const targetYears = hasSendOrSafeguarding ? 25 : 21;
    try {
      const dob = new Date(child.dob || "2024-01-15");
      const target = new Date(
        dob.getFullYear() + targetYears,
        dob.getMonth(),
        dob.getDate()
      );
      return {
        dateIso: target.toISOString().slice(0, 10),
        ageYears: targetYears,
      };
    } catch {
      return {
        dateIso: targetYears === 25 ? "2051-01-01" : "2047-01-01",
        ageYears: targetYears,
      };
    }
  }

  function getChildSendSummary(childId) {
    const obs = childObservations.filter((o) => o.childId === childId);
    const plans = ilpPlans.filter((p) => p.childId === childId);
    const provs = provisions.filter((p) => p.childId === childId);
    return {
      observations: obs,
      observationsCount: obs.length,
      ilpPlans: plans,
      ilpPlansCount: plans.length,
      provisionCount: provs.length,
    };
  }

  function openEditChildModal(child) {
    const meta = childContactsByChildId[child.id] || {};
    setEditingChild(child);
    setEditFirstName(child.firstName || "");
    setEditLastName(child.lastName || "");
    setEditDob(child.dob || "2024-05-10");
    setEditRoomId(child.roomId || "r-toddler");
    setEditAllergies(child.allergies || "None");
    setEditFundingCode(child.fundingCode || "Pending");
    setEditPickupPin(child.pickupPin || "");
    setEditContact1(meta.contact1 || "");
    setEditContact2(meta.contact2 || "");
    setEditContact3(meta.contact3 || "");
    setEditExpectedDays(
      Array.isArray(meta.expectedDays) && meta.expectedDays.length > 0
        ? meta.expectedDays
        : ["Mon", "Tue", "Wed", "Thu", "Fri"]
    );
    setEditEyppEligible(Boolean(meta.eyppEligible));
    setEditDafEligible(Boolean(meta.dafEligible));
  }

  async function handleAddChild(e) {
    e.preventDefault();
    if (!newFirstName.trim() || !newLastName.trim()) return;
    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    const newChild = {
      id: `c-${Date.now()}`,
      firstName: newFirstName.trim(),
      lastName: newLastName.trim(),
      dob: newDob || "2024-05-10",
      roomId: newRoomId,
      keyPerson: currentUser?.name || "Emma Lee",
      allergies: newAllergies.trim() || "None",
      fundingCode: newFundingCode.trim() || "Pending",
      pickupPin: generatedPin,
      isArchived: false,
      leaverDate: null,
      retentionUntilDate: null,
    };

    const nextRoster = [newChild, ...childrenRoster];
    const nextChecked = [...checkedInChildIds, newChild.id];
    setChildrenRoster(nextRoster);
    setCheckedInChildIds(nextChecked);
    setChildContactsByChildId((prev) => ({
      ...prev,
      [newChild.id]: {
        contact1: newContact1.trim(),
        contact2: newContact2.trim(),
        contact3: newContact3.trim(),
        expectedDays:
          newExpectedDays.length > 0
            ? newExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
        eyppEligible: newEyppEligible,
        dafEligible: newDafEligible,
      },
    }));
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        nextRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );

    setRevealedInitialPin({
      childName: `${newChild.firstName} ${newChild.lastName}`,
      pin: generatedPin,
    });
    setShowInitialPinDigits(false);

    const childSync = await persistSupabaseRecord(
      "/rest/v1/children",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          first_name: newChild.firstName,
          last_name: newChild.lastName,
          dob: newChild.dob,
          room_id: newChild.roomId,
          key_person: newChild.keyPerson,
          allergies: newChild.allergies,
          funding_code: newChild.fundingCode,
          pickup_pin: newChild.pickupPin,
          is_archived: false,
        }),
      },
      "Child enrolment"
    );

    setNewFirstName("");
    setNewLastName("");
    setNewAllergies("None");
    setNewFundingCode("Pending");
    setNewContact1("");
    setNewContact2("");
    setNewContact3("");
    setNewEyppEligible(false);
    setNewDafEligible(false);
    setShowEnrolForm(false);

    if (!childSync.error) {
      setStatusBanner(
        `Enrolled & signed in ${newChild.firstName} ${newChild.lastName}${
          childSync.persisted ? " (synced to Supabase)" : ""
        }. Use the one-time reveal bar below to share their initial Collection PIN.`
      );
    }
    await appendAudit(
      "Child Enrolment & Contacts",
      `Enrolled ${newChild.firstName} ${newChild.lastName} with emergency contacts & attendance schedule`,
      "EYFS Safeguarding & Welfare — Child Information Record"
    );
  }

  async function handleChildCheckIn(child) {
    if (checkedInChildIds.includes(child.id)) return;
    const nextChecked = [...checkedInChildIds, child.id];
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        childrenRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          log_type: "Attendance Register",
          note: `${child.firstName} ${child.lastName} Checked In`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "Attendance check-in"
    );
    if (!sync.error) {
      setStatusBanner(
        `${child.firstName} ${child.lastName} signed in on live register${
          sync.persisted ? " & Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Attendance Register",
      `${child.firstName} ${child.lastName} signed in`,
      "EYFS Daily Attendance & Fire Register"
    );
  }

  async function handleConfirmPinSignOut(e) {
    e.preventDefault();
    if (!pinSignOutChild) return;
    if (pinVerifyInput.trim() !== pinSignOutChild.pickupPin) {
      setPinVerifyError(
        "Incorrect Collection PIN. Verify with authorised collector."
      );
      return;
    }
    const nextChecked = checkedInChildIds.filter(
      (id) => id !== pinSignOutChild.id
    );
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        childrenRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: pinSignOutChild.id,
          log_type: "Attendance Register",
          note: `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} Checked Out (PIN Verified)`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "PIN sign-out"
    );
    if (!sync.error) {
      setStatusBanner(
        `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} signed out via verified Collection PIN${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Collection Handover",
      `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} signed out with verified guardian PIN`,
      "EYFS Safeguarding Handover"
    );
    setPinSignOutChild(null);
    setPinVerifyInput("");
    setPinVerifyError("");
  }

  async function handleLogUnexplainedAbsenceContact(child) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const meta = childContactsByChildId[child.id] || {};
    const entry = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: "Unexplained Absence Follow-Up",
      note: `Contact attempt logged at ${timeStr} (${
        meta.contact1 || "Primary contact"
      }).`,
      time: timeStr,
      by: currentUser?.name || "Staff",
    };
    setDailyLogs((prev) => [entry, ...prev]);
    await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          log_type: entry.type,
          note: entry.note,
          recorded_by: entry.by,
        }),
      },
      "Absence contact attempt"
    );
    setStatusBanner(
      `Logged absence contact attempt for ${child.firstName} ${child.lastName} at ${timeStr}.`
    );
    await appendAudit(
      "Unexplained Absence Follow-Up",
      `Contact attempt logged for ${child.firstName} ${child.lastName} at ${timeStr}`,
      "EYFS Safeguarding — Unexplained Absence Procedure"
    );
  }

  async function handleSaveEditedChild(e) {
    e.preventDefault();
    if (!editingChild) return;
    const updatedRoster = childrenRoster.map((c) =>
      c.id === editingChild.id
        ? {
            ...c,
            firstName: editFirstName.trim(),
            lastName: editLastName.trim(),
            dob: editDob,
            roomId: editRoomId,
            allergies: editAllergies.trim() || "None",
            fundingCode: editFundingCode.trim() || "Pending",
            pickupPin: editPickupPin.trim() || c.pickupPin,
          }
        : c
    );
    setChildrenRoster(updatedRoster);
    setChildContactsByChildId((prev) => ({
      ...prev,
      [editingChild.id]: {
        contact1: editContact1.trim(),
        contact2: editContact2.trim(),
        contact3: editContact3.trim(),
        expectedDays:
          editExpectedDays.length > 0
            ? editExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
        eyppEligible: editEyppEligible,
        dafEligible: editDafEligible,
      },
    }));
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        updatedRoster.filter((c) => !c.isArchived),
        checkedInChildIds,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${encodeURIComponent(editingChild.id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          first_name: editFirstName.trim(),
          last_name: editLastName.trim(),
          dob: editDob,
          room_id: editRoomId,
          allergies: editAllergies.trim() || "None",
          funding_code: editFundingCode.trim() || "Pending",
          pickup_pin: editPickupPin.trim() || editingChild.pickupPin,
        }),
      },
      "Child profile update"
    );
    setEditingChild(null);
    if (!sync.error) {
      setStatusBanner(
        `Updated profile & emergency contacts for ${editFirstName.trim()} ${editLastName.trim()}${
          sync.persisted ? " (synced to Supabase)" : ""
        }.`
      );
    }
    await appendAudit(
      "Child Profile Edit",
      `Updated profile & emergency contacts for ${editFirstName.trim()} ${editLastName.trim()}`,
      "EYFS Child Information Record"
    );
  }

  async function handleArchiveChildLeaver(child) {
    if (!child || child.isArchived) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const retentionPlan = computeGranularRetention(child);
    const nextRoster = childrenRoster.map((c) =>
      c.id === child.id
        ? {
            ...c,
            isArchived: true,
            leaverDate: todayIso,
            retentionUntilDate: retentionPlan.dateIso,
          }
        : c
    );
    const nextChecked = checkedInChildIds.filter((id) => id !== child.id);
    setChildrenRoster(nextRoster);
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        nextRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${encodeURIComponent(child.id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          is_archived: true,
          leaver_date: todayIso,
          retention_until_date: retentionPlan.dateIso,
        }),
      },
      "Child archive lock"
    );
    if (!sync.error) {
      setStatusBanner(
        `${child.firstName} ${child.lastName} archived under UK GDPR Storage Limitation until ${retentionPlan.dateIso} (Age ${retentionPlan.ageYears})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "UK GDPR Retention Lock",
      `Archived ${child.firstName} ${child.lastName} until ${retentionPlan.dateIso} (Age ${retentionPlan.ageYears})`,
      "UK GDPR Art. 5(1)(e) Storage Limitation"
    );
  }

  async function handleAddDailyLog(e) {
    e.preventDefault();
    if (!newLogNote.trim() || !newLogChildId) return;
    const child = childrenRoster.find((c) => c.id === newLogChildId);
    const childName = child ? `${child.firstName} ${child.lastName}` : "Child";
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const noteText = newLogNote.trim();
    setDailyLogs((prev) => [
      {
        id: `dl-${Date.now()}`,
        childId: newLogChildId,
        childName,
        type: newLogType,
        note: noteText,
        time: timeStr,
        by: currentUser?.name || "Practitioner",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newLogChildId,
          log_type: newLogType,
          note: noteText,
          recorded_by: currentUser?.name || "Practitioner",
        }),
      },
      "Floor care log"
    );
    setNewLogNote("");
    if (!sync.error) {
      setStatusBanner(
        `Logged ${newLogType} for ${childName}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Care & Floor Log",
      `Logged ${newLogType} for ${childName}`,
      "EYFS Daily Care Record"
    );
  }

  async function handleStartSaferSleep(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === newSleepChildId);
    if (!child) return;
    const ageMonths = calculateAgeInMonths(child.dob);
    if (ageMonths !== null && ageMonths < 6 && !newSleepUnder6SameRoomConfirmed) {
      setStatusBanner(
        "EYFS Sept 2026 Rule: Confirm an adult will remain in the same room for babies under 6 months."
      );
      return;
    }
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const summary = `${newSleepPosition} · ${
      newSleepBreathingOk ? "Breathing Regular" : "Breathing Flagged"
    } · ${
      newSleepHeadUncovered ? "Head Uncovered" : "Head Check"
    } · ${newSleepTempC}°C${
      ageMonths !== null && ageMonths < 6 ? " · Adult in Same Room (<6m)" : ""
    }`;
    const cotIdentifier = `${newSleepCotType} · ${newSleepCotLabel || "Cot"}`;

    setSleepLogs((prev) => [
      {
        id: `slp-${Date.now()}`,
        childId: child.id,
        childLabel: `${child.firstName} ${child.lastName}`,
        cotIdentifier,
        checkedAt: timeStr,
        startedAt: timeStr,
        endedAt: null,
        sleepPosition: summary,
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/sleep_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          cot_identifier: cotIdentifier,
          checked_at: timeStr,
          sleep_position: summary,
        }),
      },
      "Safer Sleep log"
    );
    if (!sync.error) {
      setStatusBanner(
        `Started Safer Sleep session for ${child.firstName} ${child.lastName} (${newSleepCotType})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Safer Sleep (EYFS Sept 2026)",
      `Started sleep for ${child.firstName} ${child.lastName} in ${newSleepCotType}: ${summary}`,
      "EYFS Statutory Framework Para 3.86 (1 Sept 2026)"
    );
  }

  function handleEndSaferSleep(sleepId) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const target = sleepLogs.find((s) => s.id === sleepId);
    setSleepLogs((prev) =>
      prev.map((s) => (s.id === sleepId ? { ...s, endedAt: timeStr } : s))
    );
    if (target) {
      setStatusBanner(
        `Ended sleep session for ${target.childLabel} at ${timeStr}.`
      );
      appendAudit(
        "Safer Sleep (EYFS Sept 2026)",
        `Ended sleep session for ${target.childLabel} at ${timeStr}`,
        "EYFS Statutory Framework Para 3.86"
      );
    }
  }

  async function handleLogAccident(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === accChildId);
    if (!child || !accTime.trim() || !accLocation.trim() || !accSummary.trim()) {
      setStatusBanner(
        "Enter exact time, exact location, and injury details (no pre-filled defaults)."
      );
      return;
    }
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 14);
    const deadlineIso = deadlineDate.toISOString().slice(0, 10);

    const rec = {
      id: `acc-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      time: accTime.trim(),
      location: accLocation.trim(),
      summary: accSummary.trim(),
      firstAid: accFirstAid.trim() || "Cold compress & comfort",
      isSeriousOfsted: accIsSeriousOfsted,
      ofstedDeadlineIso: accIsSeriousOfsted ? deadlineIso : null,
      ofstedNotifiedAt: null,
    };
    setAccidentReports((prev) => [rec, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/accident_reports",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: rec.childId,
          incident_time: rec.time,
          location: rec.location,
          summary: rec.summary,
          first_aid: rec.firstAid,
          is_serious_ofsted: rec.isSeriousOfsted,
          ofsted_deadline_iso: rec.ofstedDeadlineIso,
        }),
      },
      "Accident report"
    );
    setAccTime("");
    setAccLocation("");
    setAccSummary("");
    setAccFirstAid("");
    setAccIsSeriousOfsted(false);
    if (!sync.error) {
      setStatusBanner(
        accIsSeriousOfsted
          ? `Serious incident logged for ${rec.childName} — Ofsted 14-day notification deadline: ${deadlineIso}${
              sync.persisted ? " (synced to Supabase)" : ""
            }.`
          : `Accident logged for ${rec.childName} & guardian notified${
              sync.persisted ? " (synced to Supabase)" : ""
            }.`
      );
    }
    await appendAudit(
      accIsSeriousOfsted
        ? "Serious Incident (Ofsted 14-Day Duty)"
        : "Accident & First Aid",
      `Logged incident for ${rec.childName} at ${rec.location} (${rec.time})`,
      "EYFS Accident Record & Ofsted 14-Day Serious Incident Duty"
    );
  }

  function handleMarkOfstedNotified(accId) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const target = accidentReports.find((a) => a.id === accId);
    setAccidentReports((prev) =>
      prev.map((a) =>
        a.id === accId ? { ...a, ofstedNotifiedAt: todayIso } : a
      )
    );
    if (target) {
      setStatusBanner(
        `Marked Ofsted notification completed on ${todayIso} for ${target.childName}.`
      );
      appendAudit(
        "Ofsted 14-Day Notification",
        `Recorded Ofsted notification on ${todayIso} for ${target.childName}`,
        "EYFS Serious Incident Notification Duty"
      );
    }
  }

  async function handleSaveMedicationConsent(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === consentChildId);
    if (
      !child ||
      !consentMedName.trim() ||
      !consentDose.trim() ||
      !consentReason.trim() ||
      !consentParentSig.trim()
    ) {
      return;
    }
    const newConsent = {
      id: `mc-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      medicationName: consentMedName.trim(),
      authorisedDose: consentDose.trim(),
      reason: consentReason.trim(),
      startDate: consentStartDate,
      endDate: consentEndDate,
      parentSignature: consentParentSig.trim(),
    };
    setMedicationConsents((prev) => [newConsent, ...prev]);
    setMarChildId(child.id);
    setMarSelectedConsentId(newConsent.id);
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newConsent.childId,
          log_type: "Medication Consent",
          note: `${newConsent.medicationName} (${newConsent.authorisedDose}) — Reason: ${newConsent.reason} (${newConsent.startDate} to ${newConsent.endDate}) — Signed: ${newConsent.parentSignature}`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "Medication consent"
    );
    setConsentMedName("");
    setConsentDose("");
    setConsentReason("");
    setConsentParentSig("");
    if (!sync.error) {
      setStatusBanner(
        `Recorded written parental consent for ${newConsent.childName} (${newConsent.medicationName})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Written Parental Medication Consent",
      `Recorded written consent signed by ${newConsent.parentSignature} for ${newConsent.childName} (${newConsent.medicationName})`,
      "EYFS Statutory Framework Para 3.55 — Prior Written Permission"
    );
  }

  async function handleLogMarDose(e) {
    e.preventDefault();
    if (isSavingMarDose) return;
    const consent = medicationConsents.find(
      (mc) => mc.id === marSelectedConsentId && mc.childId === marChildId
    );
    if (!consent || !marTimeGiven.trim()) {
      setStatusBanner(
        "Select a valid written parental consent record and enter exact time given."
      );
      return;
    }
    setIsSavingMarDose(true);
    try {
      const entry = {
        id: `mar-${Date.now()}`,
        childId: consent.childId,
        childName: consent.childName,
        medicationName: consent.medicationName,
        dose: consent.authorisedDose,
        timeGiven: marTimeGiven.trim(),
        witness: marWitnessName.trim() || "Optional (Not required)",
        parentSignature: consent.parentSignature,
        parentInformedAt: null,
      };
      setMedicationLogs((prev) => [entry, ...prev]);
      const sync = await persistSupabaseRecord(
        "/rest/v1/medication_logs",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: entry.childId,
            medication_name: entry.medicationName,
            dosage: `${entry.dose} at ${entry.timeGiven} (Consent: ${entry.parentSignature})`,
            administered_by: currentUser?.name || "Staff",
            witnessed_by: entry.witness,
          }),
        },
        "MAR dose"
      );
      setMarTimeGiven("");
      setMarWitnessName("");
      if (!sync.error) {
        setStatusBanner(
          `Logged ${entry.medicationName} (${entry.dose}) for ${entry.childName} at ${entry.timeGiven}${
            sync.persisted ? " & synced to Supabase" : ""
          }. Remember to mark parent informed today.`
        );
      }
      await appendAudit(
        "Medication Administration (MAR)",
        `Administered ${entry.medicationName} (${entry.dose}) to ${entry.childName} at ${entry.timeGiven}`,
        "EYFS Statutory Framework Para 3.56 — Written MAR & Same-Day Parent Notice"
      );
    } finally {
      setIsSavingMarDose(false);
    }
  }

  function handleMarkMarParentInformed(marId) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const target = medicationLogs.find((m) => m.id === marId);
    setMedicationLogs((prev) =>
      prev.map((m) => (m.id === marId ? { ...m, parentInformedAt: timeStr } : m))
    );
    if (target) {
      setStatusBanner(
        `Recorded same-day parent notification at ${timeStr} for ${target.childName}.`
      );
      appendAudit(
        "Same-Day Parent MAR Notification",
        `Informed parent at ${timeStr} regarding ${target.medicationName} for ${target.childName}`,
        "EYFS Statutory Framework Para 3.56"
      );
    }
  }

  async function handleAddObservation(e) {
    e.preventDefault();
    if (!obsWhatCanDo.trim()) return;
    const child = childrenRoster.find((c) => c.id === obsChildId);
    const whatCanDoText = obsWhatCanDo.trim();
    const nextStepsText = obsNextSteps.trim() || "Continue scaffolded play";
    setChildObservations((prev) => [
      {
        id: `obs-${Date.now()}`,
        childId: obsChildId,
        frameworkUsed: "EYFS 2026",
        developmentalArea: obsArea,
        sendArea: null,
        whatChildCanDo: whatCanDoText,
        findingDifficult: "",
        nextSteps: nextStepsText,
        parentCarerContribution: "",
        createdAt: "Today",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: obsChildId,
          framework_used: "EYFS 2026",
          developmental_area: obsArea,
          what_child_can_do: whatCanDoText,
          next_steps: nextStepsText,
        }),
      },
      "Observation"
    );
    setObsWhatCanDo("");
    setObsNextSteps("");
    if (!sync.error) {
      setStatusBanner(
        `Saved observation for ${child?.firstName || "child"} (${obsArea})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "EYFS Observation",
      `Logged ${obsArea} observation for ${child?.firstName} ${child?.lastName}`,
      "EYFS Assessment & SEND Early Identification"
    );
  }

  async function handleAddIlp(e) {
    e.preventDefault();
    if (!ilpTargets.trim()) return;
    const child = childrenRoster.find((c) => c.id === ilpChildId);
    const targetText = ilpTargets.trim();
    setIlpPlans((prev) => [
      {
        id: `ilp-${Date.now()}`,
        childId: ilpChildId,
        areaOfNeed: ilpAreaOfNeed,
        apdrStage: "Plan",
        targets: targetText,
        reviewDate: "2027-02-15",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/ilp_plans",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: ilpChildId,
          area_of_need: ilpAreaOfNeed,
          apdr_stage: "Plan",
          targets: targetText,
          review_date: "2027-02-15",
        }),
      },
      "SEND ILP"
    );
    setIlpTargets("");
    if (!sync.error) {
      setStatusBanner(
        `Added APDR Individual Learning Plan for ${child?.firstName || "child"}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "SEND APDR Plan",
      `Created ILP (${ilpAreaOfNeed}) for ${child?.firstName} ${child?.lastName}`,
      "SEND Code of Practice — Graduated Approach"
    );
  }

  async function handleAddProvision(e) {
    e.preventDefault();
    if (!provIntervention.trim()) return;
    const child = childrenRoster.find((c) => c.id === provChildId);
    const cost = Math.max(0, Number(provCost) || 0);
    const interventionText = provIntervention.trim();
    setProvisions((prev) => [
      {
        id: `prov-${Date.now()}`,
        childId: provChildId,
        childName: child ? `${child.firstName} ${child.lastName}` : "Child",
        stream: "EYPP (£1.15/hr) / DAF (£975/yr)",
        intervention: interventionText,
        costAllocated: cost,
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/provision_records",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: provChildId,
          stream: "EYPP (£1.15/hr) / DAF (£975/yr)",
          intervention: interventionText,
          cost_allocated: cost,
        }),
      },
      "Costed provision"
    );
    setProvIntervention("");
    if (!sync.error) {
      setStatusBanner(
        `Recorded costed SEND/EYPP provision (${currency}${cost.toFixed(2)})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Costed Provision (EYPP / DAF)",
      `Recorded ${interventionText} (${currency}${cost.toFixed(2)}) for ${
        child ? `${child.firstName} ${child.lastName}` : "child"
      }`,
      "SEND Graduated Response & EYPP/DAF Accountability"
    );
  }

  async function handleSaveTwoYearCheck(e) {
    e.preventDefault();
    if (
      !twoYearChildId ||
      !twoYearCommSummary.trim() ||
      !twoYearPsedSummary.trim() ||
      !twoYearPhysSummary.trim()
    ) {
      return;
    }
    const targetChild = childrenRoster.find((c) => c.id === twoYearChildId);
    const childName = targetChild
      ? `${targetChild.firstName} ${targetChild.lastName}`
      : "Child";
    const combinedSummary = `C&L: ${twoYearCommSummary.trim()} | PSED: ${twoYearPsedSummary.trim()} | Physical: ${twoYearPhysSummary.trim()}`;
    const hvLink = twoYearHvReviewDate
      ? `Health Visitor Integrated Review: ${twoYearHvReviewDate}`
      : "Health Visitor Integrated Review: To be scheduled";

    setTwoYearChecks((prev) => [
      {
        id: `obs-2yr-${Date.now()}`,
        childId: twoYearChildId,
        childName,
        primeSummary: combinedSummary,
        hvLink,
        createdAt: "Today",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: twoYearChildId,
          framework_used: "EYFS 2026 — Progress Check at Age Two",
          developmental_area: "Prime Areas (C&L, PSED, Physical)",
          what_child_can_do: combinedSummary,
          next_steps: hvLink,
        }),
      },
      "Progress Check at Age Two"
    );
    setTwoYearCommSummary("");
    setTwoYearPsedSummary("");
    setTwoYearPhysSummary("");
    if (!sync.error) {
      setStatusBanner(
        `Saved EYFS Statutory Progress Check at Age Two for ${childName}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Progress Check at Age Two",
      `Completed 2-year Prime Areas summary for ${childName}`,
      "EYFS Statutory Framework — Progress Check at Age Two"
    );
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!newMessageText.trim()) return;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const text = newMessageText.trim();
    const senderName = currentUser?.name || "Staff";
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderName,
        time: timeStr,
        text,
      },
    ]);
    await persistSupabaseRecord(
      "/rest/v1/messages",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          sender_name: senderName,
          message_text: text,
        }),
      },
      "Family message"
    );
    setNewMessageText("");
  }

  async function handleCreateInvoice(e) {
    e.preventDefault();
    if (!newInvFamily.trim()) return;
    const fundedHrs = Math.max(0, Number(newInvFundedHours) || 0);
    const privateFee = Math.max(0, Number(newInvPrivateHoursCharge) || 0);
    const foodFee = Math.max(0, Number(newInvFoodCharge) || 0);
    const consumablesFee = Math.max(0, Number(newInvConsumablesCharge) || 0);
    const tfc = Math.max(0, Number(newInvTfc) || 0);
    const gross = privateFee + foodFee + consumablesFee;
    const netDue = Math.max(0, gross - tfc);
    const invNum =
      newInvNumber.trim() || `INV-${Math.floor(10000 + Math.random() * 90000)}`;
    const itemisedLabel = `${newInvFamily.trim()} [${fundedHrs} funded hrs = ${currency}0.00 | Private: ${currency}${privateFee.toFixed(
      2
    )} | Food: ${currency}${foodFee.toFixed(
      2
    )} | Consumables: ${currency}${consumablesFee.toFixed(2)}]`;

    setInvoices((prev) => [
      {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNum,
        familyLabel: itemisedLabel,
        grossFee: gross,
        fundedDeduction: 0,
        tfcCredit: tfc,
        netDue,
        status: "Issued",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/invoices",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          invoice_number: invNum,
          family_label: itemisedLabel,
          gross_fee: gross,
          funded_deduction: 0,
          tfc_credit: tfc,
          net_due: netDue,
          status: "Issued",
        }),
      },
      "Itemised invoice"
    );
    setNewInvNumber("");
    setNewInvFamily("");
    setNewInvFundedHours("60");
    setNewInvPrivateHoursCharge("0");
    setNewInvFoodCharge("0");
    setNewInvConsumablesCharge("0");
    setNewInvTfc("0");
    if (!sync.error) {
      setStatusBanner(
        `Issued itemised invoice ${invNum} (${fundedHrs} funded hrs = ${currency}0.00)${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Itemised Funded Billing",
      `Issued itemised invoice ${invNum} (${fundedHrs} funded hrs = ${currency}0.00)`,
      "DfE Early Years Entitlement Operational Guidance 2026–27"
    );
  }

  function handleMarkInvoicePaid(invId) {
    setInvoices((prev) =>
      prev.map((i) => (i.id === invId ? { ...i, status: "Paid" } : i))
    );
    setStatusBanner("Invoice marked Paid ✓");
  }

  function handleGenerateFridayDigest(e) {
    e.preventDefault();
    setDigestGenerating(true);
    const child = childrenRoster.find((c) => c.id === digestChildId);
    const first = child?.firstName || "Your child";
    setTimeout(() => {
      setDigestDraft(
        `Weekly Summary for ${first} (${digestLanguage.toUpperCase()}): ${first} enjoyed sensory water play, practiced turn-taking with friends, and built confidence using visual prompts during group transitions.`
      );
      setDigestGenerating(false);
    }, 200);
  }

  function handleSendDigestToParentFeed() {
    if (!digestDraft.trim()) return;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-dig-${Date.now()}`,
        senderName: `${currentUser?.name || "Key Person"} (Friday Digest)`,
        time: timeStr,
        text: digestDraft.trim(),
      },
    ]);
    setDigestDraft("");
    setStatusBanner("Approved Friday Family Digest posted to Parent Feed ✓");
  }

  function handleRequestExtraSession(e) {
    e.preventDefault();
    if (!newExtraSessionLabel.trim()) return;
    const targetChild = guardianChildren[0] || activeChildrenRoster[0];
    const label = newExtraSessionLabel.trim();
    const req = {
      id: `er-${Date.now()}`,
      childName: targetChild
        ? `${targetChild.firstName} ${targetChild.lastName}`
        : "Child",
      requestedSession: label,
      fee: 55,
      status: "Pending",
    };
    setExtraRequests((prev) => [req, ...prev]);
    setNewExtraSessionLabel("");
    setStatusBanner(`Requested extra session (${label}) for manager review.`);
    appendAudit(
      "Extra Sessions",
      `Requested extra session (${label}) for ${req.childName}`,
      "EYFS Flexible & Additional Session Records"
    );
  }

  async function handleApproveExtraSession(reqId) {
    setExtraRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: "Approved & Billed" } : r
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/extra_session_requests?id=eq.${encodeURIComponent(reqId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "Approved & Billed" }),
      },
      "Extra session approval"
    );
    setStatusBanner(
      `Extra session approved & scheduled${sync.persisted ? " in Supabase" : ""} ✓`
    );
    await appendAudit(
      "Extra Sessions",
      `Approved extra session request ${reqId}`,
      "EYFS Flexible & Additional Session Records"
    );
  }

  function handleGuardianRotatePin(e, childId) {
    e.preventDefault();
    const cleanPin = guardianNewPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      setStatusBanner("Enter a 4-digit numeric Collection PIN.");
      return;
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, pickupPin: cleanPin } : c))
    );
    setGuardianNewPin("");
    setStatusBanner("Updated 4-digit Collection PIN ✓");
    appendAudit(
      "Collection PIN Update",
      `Guardian rotated Collection PIN for child ${childId}`,
      "Safeguarding Handover Security"
    );
  }

  function handlePostBankShift(e) {
    e.preventDefault();
    if (!newShiftWindow.trim()) return;
    const rate = Math.max(0, Number(newShiftRate) || 14.5);
    const shift = {
      id: `bs-${Date.now()}`,
      roomName: newShiftRoom.trim() || "Little Acorns (0–2s)",
      shiftWindow: newShiftWindow.trim(),
      hourlyRate: rate,
      status: "Open",
    };
    setBankShifts((prev) => [shift, ...prev]);
    setNewShiftWindow("");
    setStatusBanner(
      `Published bank cover shift for ${shift.roomName} (${shift.shiftWindow}).`
    );
    appendAudit(
      "Bank Staff Cover",
      `Posted bank shift for ${shift.roomName} (${shift.shiftWindow})`,
      "EYFS Staffing & Ratio Cover"
    );
  }

  function handleAcceptBankShift(shiftId) {
    setBankShifts((prev) =>
      prev.map((s) => (s.id === shiftId ? { ...s, status: "Accepted" } : s))
    );
    setStatusBanner("Bank cover shift accepted ✓");
    appendAudit(
      "Bank Staff Cover",
      `Accepted bank shift ${shiftId}`,
      "EYFS Staffing & Ratio Cover"
    );
  }

  async function handleSaveSafeguardingRecord(e) {
    e.preventDefault();
    if (!sgInitials.trim() || !sgNote.trim()) return;
    const rec = {
      id: `sg-${Date.now()}`,
      category: sgRecordCategory,
      initials: sgInitials.trim(),
      zone: sgZone.trim() || "N/A",
      allegationSubject: sgAllegationSubject.trim(),
      ofstedNotifiedDate: sgOfstedNotifiedDate,
      note: sgNote.trim(),
      recordedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    setSafeguardingRecords((prev) => [rec, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/safeguarding_records",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          category: rec.category,
          child_initials: rec.initials,
          injury_zone: rec.zone,
          allegation_subject: rec.allegationSubject || null,
          ofsted_notified_date: rec.ofstedNotifiedDate || null,
          chronology_note: rec.note,
        }),
      },
      "DSL Safeguarding Vault record"
    );
    setSgInitials("");
    setSgZone("");
    setSgAllegationSubject("");
    setSgOfstedNotifiedDate("");
    setSgNote("");
    if (!sync.error) {
      setStatusBanner(
        (sgRecordCategory === "staff_allegation_2026"
          ? "Saved Sept 2026 Allegation of Harm record to restricted DSL Vault."
          : "Saved restricted Child Welfare record to DSL Vault.") +
          (sync.persisted ? " (Synced to Supabase)" : "")
      );
    }
    await appendAudit(
      "DSL Safeguarding Vault",
      `Recorded restricted ${
        sgRecordCategory === "staff_allegation_2026"
          ? "Staff/Volunteer Allegation of Harm (2026)"
          : "Child Welfare"
      } entry for ${rec.initials}`,
      "Working Together & EYFS Sept 2026 Safeguarding Duty"
    );
  }

  async function handleAddScrEntry(e) {
    e.preventDefault();
    if (!newScrStaffName.trim() || !newScrRole.trim() || !newScrVettingRef.trim()) {
      return;
    }
    const cleared =
      newScrRefsChecked && newScrBarredListChecked && newScrRtwChecked;
    const entry = {
      id: `scr-${Date.now()}`,
      staffName: newScrStaffName.trim(),
      staffRole: newScrRole.trim(),
      personType: newScrPersonType,
      qualificationLevel: newScrQualification,
      vettingRef: newScrVettingRef.trim(),
      dbsIssueDate: newScrDbsDate,
      clearedToStart: cleared,
      pfaExpiry: newScrPfaExpiry,
      sgExpiry: newScrSgExpiry,
    };
    setScrEntries((prev) => [entry, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/scr_entries",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: entry.staffName,
          staff_role: entry.staffRole,
          person_type: entry.personType,
          qualification_level: entry.qualificationLevel,
          vetting_ref: entry.vettingRef,
          dbs_issue_date: entry.dbsIssueDate,
          cleared_to_start: entry.clearedToStart,
          pfa_expiry: entry.pfaExpiry,
          sg_expiry: entry.sgExpiry,
        }),
      },
      "SCR vetting entry"
    );
    setNewScrStaffName("");
    setNewScrRole("");
    setNewScrVettingRef("");
    if (!sync.error) {
      setStatusBanner(
        `Added ${entry.staffName} (${entry.personType}) to Single Central Record${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Safer Recruitment SCR",
      `Added ${entry.staffName} (${entry.personType}, ${entry.qualificationLevel}) to SCR`,
      "EYFS Safer Recruitment & 1 Sept 2026 Volunteer Enhanced DBS Rules"
    );
  }

  function handleExportCsvPack() {
    const rows = [
      ["Child", "DOB", "Allergies", "Funding Code", "EYPP", "DAF", "Status"],
      ...childrenRoster.map((c) => {
        const meta = childContactsByChildId[c.id] || {};
        return [
          `${c.firstName} ${c.lastName}`,
          c.dob,
          c.allergies,
          c.fundingCode,
          meta.eyppEligible ? "Yes (£1.15/hr)" : "No",
          meta.dafEligible ? "Yes (£975/yr)" : "No",
          c.isArchived ? `Archived until ${c.retentionUntilDate}` : "Active",
        ];
      }),
    ];
    const csv = rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ap-care-inspection-pack-${APP_VERSION}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportChildSarPack(child) {
    const meta = childContactsByChildId[child.id] || {};
    const retention = computeGranularRetention(child);
    const text = [
      `UK GDPR SUBJECT ACCESS REQUEST (SAR) PACK — ${child.firstName} ${child.lastName}`,
      `DOB: ${child.dob} | Allergies: ${child.allergies} | Funding: ${child.fundingCode}`,
      `Contacts: ${meta.contact1 || "N/A"} | ${meta.contact2 || "N/A"}`,
      `Retention Tier: Age ${retention.ageYears} (${retention.dateIso})`,
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sar-${child.firstName.toLowerCase()}-${child.lastName.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.isArchived),
    [childrenRoster]
  );

  const visibleRoster = useMemo(() => {
    const base = showArchivedLeavers
      ? childrenRoster
      : activeChildrenRoster;
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.allergies.toLowerCase().includes(q)
    );
  }, [childrenRoster, activeChildrenRoster, showArchivedLeavers, rosterSearch]);

  const todayWeekdayShort = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const d = days[new Date().getDay()];
    return WEEKDAYS_LIST.includes(d) ? d : "Tue";
  }, []);

  const expectedButAbsentChildren = useMemo(() => {
    return activeChildrenRoster.filter((c) => {
      if (checkedInChildIds.includes(c.id)) return false;
      const days = childContactsByChildId[c.id]?.expectedDays || [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
      ];
      return days.includes(todayWeekdayShort);
    });
  }, [
    activeChildrenRoster,
    checkedInChildIds,
    childContactsByChildId,
    todayWeekdayShort,
  ]);

  const selectedSleepChild = useMemo(
    () => childrenRoster.find((c) => c.id === newSleepChildId),
    [childrenRoster, newSleepChildId]
  );
  const selectedSleepChildAgeMonths = useMemo(
    () => calculateAgeInMonths(selectedSleepChild?.dob),
    [selectedSleepChild]
  );

  const validConsentsForSelectedMarChild = useMemo(
    () => medicationConsents.filter((mc) => mc.childId === marChildId),
    [medicationConsents, marChildId]
  );

  const guardianChildren = useMemo(
    () => activeChildrenRoster.slice(0, 1),
    [activeChildrenRoster]
  );

  const profChild = useMemo(
    () =>
      profileChildId
        ? childrenRoster.find((c) => c.id === profileChildId) || null
        : null,
    [profileChildId, childrenRoster]
  );

  const profStaff = useMemo(
    () =>
      profileStaffId
        ? scrEntries.find((s) => s.id === profileStaffId) || null
        : null,
    [profileStaffId, scrEntries]
  );

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-stone-100 text-stone-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-base">
                AP
              </div>
              <div>
                <h1 className="text-lg font-bold text-stone-900">
                  AP Care — Early Years &amp; SEND
                </h1>
                <p className="text-xs text-stone-500">
                  EYFS Sept 2026 · Safer Sleep · SEND APDR · DSL Vault
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
              v{APP_VERSION}
            </span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 space-y-1">
            <p className="font-bold">
              Shared-Device Zero Browser Storage (persistSession: false)
            </p>
            <p>
              No tokens or child records are ever stored in{" "}
              <code>localStorage</code> or <code>sessionStorage</code>. Sessions
              stay strictly in RAM and clear automatically on lock or reload.
            </p>
          </div>

          <form onSubmit={handleLiveSignIn} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Staff / Guardian Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="emma@oaktree-eyfs.co.uk"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>

            {loginError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-900 font-medium">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 text-xs"
            >
              {loginLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 pb-12">
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                  URN: {activeSetting.urn}
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                  v{APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Signed in as <strong>{currentUser.name}</strong> ({currentUser.role})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                isOnline
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              {isOnline ? "Online · RAM Session" : "Offline"}
            </span>
            <button
              type="button"
              onClick={handleExportCsvPack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800"
            >
              <Icon name="download" />
              Export CSV Pack
            </button>
            <button
              type="button"
              onClick={handleSignOutAndWipe}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Icon name="logout" />
              Lock &amp; Wipe
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-4 space-y-5">
        {statusBanner && (
          <div className="rounded-2xl bg-stone-900 text-white px-4 py-3 text-xs flex items-center justify-between gap-3">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-stone-300 hover:text-white font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {revealedInitialPin && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-950">
              <Icon name="lock" className="h-4 w-4 text-amber-800" />
              <span>
                New Guardian Collection PIN generated for{" "}
                <strong>{revealedInitialPin.childName}</strong>:{" "}
                <strong className="font-mono text-sm">
                  {showInitialPinDigits ? revealedInitialPin.pin : "••••"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowInitialPinDigits((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-800 text-white px-3 py-1.5 font-semibold"
              >
                {showInitialPinDigits ? (
                  <>
                    <Icon name="eyeOff" /> Hide PIN
                  </>
                ) : (
                  <>
                    <Icon name="eye" /> Reveal PIN Once
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevealedInitialPin(null);
                  setShowInitialPinDigits(false);
                }}
                className="rounded-xl border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-950"
              >
                Done &amp; Clear
              </button>
            </div>
          </div>
        )}

        <nav className="flex flex-wrap gap-2">
          {currentUser.role !== "guardian" ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("floor")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "floor"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="users" />
                Floor, Ratios &amp; Absence
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("health")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "health"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="moon" />
                Safer Sleep, Ofsted 14d &amp; MAR
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "send"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="sparkles" />
                SEND APDR, 2-Yr Check &amp; EYPP
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("family")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "family"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="message" />
                Families &amp; Itemised Invoices
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("bank_cover")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "bank_cover"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="briefcase" />
                Bank Cover
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("safeguarding")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "safeguarding"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="shield" />
                DSL Vault, SCR &amp; Audit
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("guardian_portal")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 text-white px-3.5 py-2 text-xs font-semibold"
            >
              <Icon name="heart" />
              Parent &amp; Guardian Portal
            </button>
          )}
        </nav>

        {/* PIN Sign-Out Modal */}
        {pinSignOutChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleConfirmPinSignOut}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-sm w-full space-y-4"
            >
              <h3 className="text-base font-bold text-stone-900">
                Verify Guardian Collection PIN
              </h3>
              <p className="text-xs text-stone-600">
                Enter the 4-digit Collection PIN for{" "}
                <strong>
                  {pinSignOutChild.firstName} {pinSignOutChild.lastName}
                </strong>{" "}
                (Demo PIN: {pinSignOutChild.pickupPin}).
              </p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pinVerifyInput}
                onChange={(e) => setPinVerifyInput(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-center font-mono text-base tracking-widest"
              />
              {pinVerifyError && (
                <p className="text-xs font-semibold text-rose-700">
                  {pinVerifyError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPinSignOutChild(null);
                    setPinVerifyInput("");
                    setPinVerifyError("");
                  }}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold"
                >
                  Verify &amp; Sign Out ✓
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Consolidated Child Profile Modal */}
        {profChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-3xl w-full space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-stone-900">
                      {profChild.firstName} {profChild.lastName}
                    </h3>
                    {calculateAgeInMonths(profChild.dob) !== null && (
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                        {calculateAgeInMonths(profChild.dob)} months old
                      </span>
                    )}
                    {childContactsByChildId[profChild.id]?.eyppEligible && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                        EYPP (£1.15/hr)
                      </span>
                    )}
                    {childContactsByChildId[profChild.id]?.dafEligible && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                        DAF (£975/yr)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    DOB: {profChild.dob} · Allergies:{" "}
                    <strong className="text-rose-800">
                      {profChild.allergies}
                    </strong>{" "}
                    · Funding Code: {profChild.fundingCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileChildId(null)}
                  className="rounded-xl border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Emergency Contacts &amp; Schedule
                  </p>
                  <p>
                    1.{" "}
                    {childContactsByChildId[profChild.id]?.contact1 ||
                      "Not recorded"}
                  </p>
                  <p>
                    2.{" "}
                    {childContactsByChildId[profChild.id]?.contact2 ||
                      "Not recorded"}
                  </p>
                  {childContactsByChildId[profChild.id]?.contact3 && (
                    <p>3. {childContactsByChildId[profChild.id]?.contact3}</p>
                  )}
                  <p className="pt-1 text-stone-600">
                    Expected Days:{" "}
                    <strong>
                      {(
                        childContactsByChildId[profChild.id]?.expectedDays || [
                          "Mon",
                          "Tue",
                          "Wed",
                          "Thu",
                          "Fri",
                        ]
                      ).join(", ")}
                    </strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Learning, SEND &amp; UK GDPR Retention
                  </p>
                  <p>
                    Observations:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).observationsCount}
                    </strong>{" "}
                    · Active ILPs:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).ilpPlansCount}
                    </strong>{" "}
                    · Provisions:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).provisionCount}
                    </strong>
                  </p>
                  <p>
                    Active MAR Consents:{" "}
                    <strong>
                      {
                        medicationConsents.filter(
                          (mc) => mc.childId === profChild.id
                        ).length
                      }
                    </strong>{" "}
                    · Safer Sleep Logs:{" "}
                    <strong>
                      {
                        sleepLogs.filter((s) => s.childId === profChild.id)
                          .length
                      }
                    </strong>
                  </p>
                  <p className="pt-1 text-stone-600">
                    Retention Tier:{" "}
                    <strong>
                      {profChild.isArchived
                        ? `Locked until ${profChild.retentionUntilDate}`
                        : `Age ${
                            computeGranularRetention(profChild).ageYears
                          } (${computeGranularRetention(profChild).dateIso})`}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-1.5">
                  <p className="font-bold text-emerald-950">
                    Written Medication Consents (MAR)
                  </p>
                  {medicationConsents.filter((mc) => mc.childId === profChild.id)
                    .length === 0 ? (
                    <p className="text-stone-500">
                      No active parental medication consents on file.
                    </p>
                  ) : (
                    medicationConsents
                      .filter((mc) => mc.childId === profChild.id)
                      .map((mc) => (
                        <div
                          key={mc.id}
                          className="rounded-lg bg-white border border-emerald-200 px-2.5 py-1.5"
                        >
                          <p className="font-semibold text-stone-900">
                            {mc.medicationName} ({mc.authorisedDose})
                          </p>
                          <p className="text-[11px] text-stone-600">
                            Signed: {mc.parentSignature} · Until {mc.endDate}
                          </p>
                        </div>
                      ))
                  )}
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-1.5">
                  <p className="font-bold text-indigo-950">
                    Recent Safer Sleep Checks
                  </p>
                  {sleepLogs.filter((s) => s.childId === profChild.id)
                    .length === 0 ? (
                    <p className="text-stone-500">
                      No Safer Sleep sessions recorded today.
                    </p>
                  ) : (
                    sleepLogs
                      .filter((s) => s.childId === profChild.id)
                      .slice(0, 4)
                      .map((sl) => (
                        <div
                          key={sl.id}
                          className="rounded-lg bg-white border border-indigo-200 px-2.5 py-1.5"
                        >
                          <p className="font-semibold text-stone-900">
                            {sl.cotIdentifier} · {sl.checkedAt}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            {sl.sleepPosition}
                          </p>
                        </div>
                      ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-stone-900">
                  Recent Care &amp; Attendance Entries (
                  {dailyLogs.filter((l) => l.childId === profChild.id).length})
                </p>
                {dailyLogs
                  .filter((l) => l.childId === profChild.id)
                  .slice(0, 6)
                  .map((l) => (
                    <div
                      key={l.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-stone-900">
                        {l.time} · {l.type}:
                      </span>{" "}
                      <span className="text-stone-700">{l.note}</span>
                    </div>
                  ))}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => {
                    setProfileChildId(null);
                    openEditChildModal(profChild);
                  }}
                  className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  Edit Profile &amp; Contacts
                </button>
                <button
                  type="button"
                  onClick={() => handleExportChildSarPack(profChild)}
                  className="rounded-xl bg-stone-900 text-white px-3.5 py-2 text-xs font-semibold hover:bg-stone-800"
                >
                  Export UK GDPR SAR Pack
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Staff Vetting & Qualification Profile Modal (4.9.2) */}
        {profStaff && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-xl w-full space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-stone-900">
                      {profStaff.staffName}
                    </h3>
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
                      {profStaff.qualificationLevel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        profStaff.clearedToStart
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {profStaff.clearedToStart
                        ? "Cleared to Start ✓"
                        : "Checks Pending"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {profStaff.staffRole} · Category: {profStaff.personType}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileStaffId(null)}
                  className="rounded-xl border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Safer Recruitment &amp; DBS
                  </p>
                  <p>
                    DBS / Vetting Ref:{" "}
                    <strong>{profStaff.vettingRef}</strong>
                  </p>
                  <p>DBS Issue Date: {profStaff.dbsIssueDate}</p>
                  <p>
                    Room Shift:{" "}
                    <strong>
                      {rooms.find((r) =>
                        (onShiftStaffByRoom[r.id] || []).some(
                          (st) => st.id === profStaff.id
                        )
                      )?.name || "Not currently assigned to a room"}
                    </strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                  <p className="font-bold text-stone-900">
                    Statutory Training Expiry
                  </p>
                  <p>
                    Paediatric First Aid (PFA):{" "}
                    <strong>
                      {evaluateExpiryTrafficLight(profStaff.pfaExpiry).label}
                    </strong>
                  </p>
                  <p>
                    Safeguarding (SG):{" "}
                    <strong>
                      {evaluateExpiryTrafficLight(profStaff.sgExpiry).label}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setProfileStaffId(null)}
                  className="rounded-xl bg-stone-900 text-white px-4 py-2 text-xs font-semibold hover:bg-stone-800"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Child Modal */}
        {editingChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveEditedChild}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-lg w-full space-y-3 text-xs max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-base font-bold text-stone-900">
                Edit Child Profile &amp; Emergency Contacts
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  placeholder="First Name"
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  placeholder="Last Name"
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={editDob}
                  onChange={(e) => setEditDob(e.target.value)}
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
                <select
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={editAllergies}
                onChange={(e) => setEditAllergies(e.target.value)}
                placeholder="Allergies / Dietary"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact1}
                onChange={(e) => setEditContact1(e.target.value)}
                placeholder="Emergency Contact 1 (Parent/Carer & Phone)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact2}
                onChange={(e) => setEditContact2(e.target.value)}
                placeholder="Emergency Contact 2 (Alternative & Phone)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact3}
                onChange={(e) => setEditContact3(e.target.value)}
                placeholder="Emergency Contact 3 (Optional)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS_LIST.map((day) => {
                  const active = editExpectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setEditExpectedDays((prev) =>
                          active
                            ? prev.filter((d) => d !== day)
                            : [...prev, day]
                        )
                      }
                      className={`rounded-lg px-2.5 py-1 font-semibold ${
                        active
                          ? "bg-stone-900 text-white"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={editEyppEligible}
                    onChange={(e) => setEditEyppEligible(e.target.checked)}
                  />
                  EYPP Eligible (£1.15/hr)
                </label>
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={editDafEligible}
                    onChange={(e) => setEditDafEligible(e.target.checked)}
                  />
                  DAF Eligible (£975/yr)
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingChild(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-700 text-white px-4 py-2 font-semibold"
                >
                  Save Changes ✓
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: FLOOR REGISTER, QUALIFICATION-AWARE RATIOS, ABSENCE FOLLOW-UP & 15-SECOND DAILY LOGS */}
        {activeTab === "floor" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((r) => {
                const status = evaluateRoomQualificationCompliance(r);
                const staffAssigned = onShiftStaffByRoom[r.id] || [];
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        {r.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          status.ratioOk && status.qualOk
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-rose-100 text-rose-900"
                        }`}
                      >
                        {status.summary}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      EYFS Ratio: <strong>{r.ratioLabel}</strong> · Staff on
                      floor: <strong>{status.effectiveStaff}</strong>
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {staffAssigned.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setProfileStaffId(st.id)}
                          className="rounded-md bg-stone-100 hover:bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700 underline decoration-stone-300"
                          title="Open Staff Vetting & Qualification Profile"
                        >
                          {st.staffName} ({st.qualificationLevel.split(" ")[0]})
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {expectedButAbsentChildren.length > 0 && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 space-y-2.5">
                <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Icon name="clock" className="h-3.5 w-3.5 text-amber-700" />
                  Expected Today ({todayWeekdayShort}) — Not Yet Signed In (
                  {expectedButAbsentChildren.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {expectedButAbsentChildren.map((child) => {
                    const meta = childContactsByChildId[child.id] || {};
                    return (
                      <div
                        key={child.id}
                        className="rounded-xl border border-amber-200 bg-white p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-stone-900">
                            {child.firstName} {child.lastName}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            C1: {meta.contact1 || "None"} · C2:{" "}
                            {meta.contact2 || "None"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleLogUnexplainedAbsenceContact(child)}
                          className="rounded-lg bg-amber-800 hover:bg-amber-900 text-white px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          Log Contact Attempt ✓
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Live Room &amp; Fire Register ({checkedInChildIds.length}{" "}
                      Signed In)
                    </h2>
                    <p className="text-xs text-stone-500">
                      Tap any child&apos;s name to open their Consolidated Child
                      Profile.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowArchivedLeavers((v) => !v)}
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700"
                    >
                      {showArchivedLeavers ? "Hide Leavers" : "Show Leavers"}
                    </button>
                    {canManageCrud && (
                      <button
                        type="button"
                        onClick={() => setShowEnrolForm((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <Icon name="plus" />
                        Enrol Child
                      </button>
                    )}
                  </div>
                </div>

                {showEnrolForm && (
                  <form
                    onSubmit={handleAddChild}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3 text-xs"
                  >
                    <p className="font-bold text-emerald-950">
                      Enrol New Child &amp; Emergency Contacts (2+ Required)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={newFirstName}
                        onChange={(e) => setNewFirstName(e.target.value)}
                        placeholder="First Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        value={newLastName}
                        onChange={(e) => setNewLastName(e.target.value)}
                        placeholder="Last Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="date"
                        required
                        value={newDob}
                        onChange={(e) => setNewDob(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={newRoomId}
                        onChange={(e) => setNewRoomId(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      >
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newAllergies}
                        onChange={(e) => setNewAllergies(e.target.value)}
                        placeholder="Allergies / Medical"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newFundingCode}
                        onChange={(e) => setNewFundingCode(e.target.value)}
                        placeholder="11-digit Funding Code"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={newContact1}
                        onChange={(e) => setNewContact1(e.target.value)}
                        placeholder="Parent/Carer Contact 1 & Tel"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        value={newContact2}
                        onChange={(e) => setNewContact2(e.target.value)}
                        placeholder="Alternative Contact 2 & Tel"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newContact3}
                        onChange={(e) => setNewContact3(e.target.value)}
                        placeholder="Emergency Contact 3 (Optional)"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-stone-700">
                          Expected Days:
                        </span>
                        {WEEKDAYS_LIST.map((day) => {
                          const active = newExpectedDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() =>
                                setNewExpectedDays((prev) =>
                                  active
                                    ? prev.filter((d) => d !== day)
                                    : [...prev, day]
                                )
                              }
                              className={`rounded-lg px-2 py-1 font-semibold ${
                                active
                                  ? "bg-stone-900 text-white"
                                  : "bg-white border border-stone-300 text-stone-700"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={newEyppEligible}
                            onChange={(e) =>
                              setNewEyppEligible(e.target.checked)
                            }
                          />
                          EYPP (£1.15/hr)
                        </label>
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={newDafEligible}
                            onChange={(e) =>
                              setNewDafEligible(e.target.checked)
                            }
                          />
                          DAF (£975/yr)
                        </label>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEnrolForm(false)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 font-semibold"
                      >
                        Save &amp; Sign In Child ✓
                      </button>
                    </div>
                  </form>
                )}

                <div className="relative">
                  <Icon
                    name="search"
                    className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-2.5"
                  />
                  <input
                    type="text"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Filter register by child name or allergy..."
                    className="w-full rounded-xl border border-stone-300 pl-8 pr-3 py-1.5 text-xs"
                  />
                </div>

                <div className="divide-y divide-stone-200">
                  {visibleRoster.map((child) => {
                    const isCheckedIn = checkedInChildIds.includes(child.id);
                    const roomName =
                      rooms.find((r) => r.id === child.roomId)?.name ||
                      "Main Room";
                    const hasAllergy =
                      child.allergies &&
                      child.allergies.toLowerCase() !== "none";
                    const contactMeta = childContactsByChildId[child.id] || {};
                    return (
                      <div
                        key={child.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setProfileChildId(child.id)}
                              className="text-sm font-semibold text-stone-900 hover:text-amber-700 underline decoration-stone-300"
                              title="Open Consolidated Child Profile"
                            >
                              {child.firstName} {child.lastName}
                            </button>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                              {roomName}
                            </span>
                            {hasAllergy && (
                              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                                Allergy: {child.allergies}
                              </span>
                            )}
                            {contactMeta?.eyppEligible && (
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                                EYPP (£1.15/hr)
                              </span>
                            )}
                            {contactMeta?.dafEligible && (
                              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                                DAF (£975/yr)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {child.isArchived ? (
                              <>
                                Archived until {child.retentionUntilDate} (UK
                                GDPR Storage Limitation)
                              </>
                            ) : (
                              <>
                                Key Person: {child.keyPerson} · PIN:{" "}
                                <strong>••••</strong> · Days:{" "}
                                {(
                                  contactMeta.expectedDays || [
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                  ]
                                ).join("/")}
                              </>
                            )}
                          </p>
                        </div>

                        {!child.isArchived && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditChildModal(child)}
                              className="rounded-lg border border-stone-300 px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                              title="Edit Child & Contacts"
                            >
                              <Icon name="edit" className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchiveChildLeaver(child)}
                              className="rounded-lg border border-stone-300 px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                              title="Archive Leaver"
                            >
                              <Icon name="archive" className="h-3 w-3" />
                            </button>
                            {isCheckedIn ? (
                              <button
                                type="button"
                                onClick={() => setPinSignOutChild(child)}
                                className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 text-xs font-semibold"
                              >
                                PIN Sign Out
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleChildCheckIn(child)}
                                className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-semibold"
                              >
                                Sign In ✓
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-stone-900">
                  15-Second Care &amp; Floor Log
                </h2>
                <form
                  onSubmit={handleAddDailyLog}
                  className="space-y-2.5 text-xs"
                >
                  <select
                    value={newLogChildId}
                    onChange={(e) => setNewLogChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newLogType}
                    onChange={(e) => setNewLogType(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="Meal / Snack">Meal / Snack</option>
                    <option value="Nappy / Toileting">Nappy / Toileting</option>
                    <option value="Play & Wellbeing">Play &amp; Wellbeing</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={newLogNote}
                    onChange={(e) => setNewLogNote(e.target.value)}
                    placeholder="Quick care update..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                  >
                    Save Floor Log ✓
                  </button>
                </form>

                <div className="space-y-2 pt-2 border-t border-stone-100 max-h-72 overflow-y-auto">
                  {dailyLogs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{l.childName}</span>
                        <span className="text-stone-500">{l.time}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-800">
                        {l.type}
                      </p>
                      <p className="text-stone-700 mt-0.5">{l.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAFER SLEEP (EYFS SEPT 2026), SERIOUS ACCIDENTS (14-DAY OFSTED) & MAR */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Safer Sleep (EYFS Sept 2026)
                </h2>
                <span className="rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                  Para 3.86
                </span>
              </div>

              <form
                onSubmit={handleStartSaferSleep}
                className="space-y-2.5 text-xs"
              >
                <select
                  value={newSleepChildId}
                  onChange={(e) => {
                    setNewSleepChildId(e.target.value);
                    setNewSleepUnder6SameRoomConfirmed(false);
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => {
                    const m = calculateAgeInMonths(c.dob);
                    return (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}{" "}
                        {m !== null ? `(${m} months)` : ""}
                      </option>
                    );
                  })}
                </select>

                {selectedSleepChildAgeMonths !== null &&
                  selectedSleepChildAgeMonths < 6 && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-rose-950 space-y-1.5">
                      <p className="font-bold flex items-center gap-1">
                        <Icon
                          name="alert"
                          className="h-3.5 w-3.5 text-rose-700"
                        />
                        Under 6 Months Statutory Rule
                      </p>
                      <p className="text-[11px]">
                        An adult MUST remain in the same room at all times for
                        every sleep (monitors alone are not permitted).
                      </p>
                      <label className="flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={newSleepUnder6SameRoomConfirmed}
                          onChange={(e) =>
                            setNewSleepUnder6SameRoomConfirmed(e.target.checked)
                          }
                        />
                        Confirm adult staying in same room ✓
                      </label>
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newSleepCotType}
                    onChange={(e) => setNewSleepCotType(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-2"
                  >
                    {COT_TYPES.filter((ct) => {
                      if (
                        selectedSleepChildAgeMonths !== null &&
                        selectedSleepChildAgeMonths <= 12
                      ) {
                        return !ct.includes(">12m only");
                      }
                      return true;
                    }).map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newSleepCotLabel}
                    onChange={(e) => setNewSleepCotLabel(e.target.value)}
                    placeholder="Cot ID (e.g. Cot 1)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSleepPosition}
                    onChange={(e) => setNewSleepPosition(e.target.value)}
                    placeholder="Position (Supine)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                  <input
                    type="number"
                    value={newSleepTempC}
                    onChange={(e) => setNewSleepTempC(e.target.value)}
                    placeholder="Room °C (16-20)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>

                <div className="flex gap-3">
                  <label className="flex items-center gap-1 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSleepBreathingOk}
                      onChange={(e) => setNewSleepBreathingOk(e.target.checked)}
                    />
                    Breathing Regular
                  </label>
                  <label className="flex items-center gap-1 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSleepHeadUncovered}
                      onChange={(e) =>
                        setNewSleepHeadUncovered(e.target.checked)
                      }
                    />
                    Head Uncovered
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2"
                >
                  Start Sleep &amp; Log Check ✓
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-100">
                {sleepLogs.map((sl) => (
                  <div
                    key={sl.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{sl.childLabel}</span>
                      <span>{sl.checkedAt}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-indigo-900">
                      {sl.cotIdentifier}
                    </p>
                    <p className="text-stone-700">{sl.sleepPosition}</p>
                    {!sl.endedAt && (
                      <button
                        type="button"
                        onClick={() => handleEndSaferSleep(sl.id)}
                        className="mt-1 rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        End Sleep / Woke Up
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Accidents &amp; Ofsted 14-Day Tracker
                </h2>
              </div>

              <form onSubmit={handleLogAccident} className="space-y-2.5 text-xs">
                <select
                  value={accChildId}
                  onChange={(e) => setAccChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    required
                    value={accTime}
                    onChange={(e) => setAccTime(e.target.value)}
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={accLocation}
                    onChange={(e) => setAccLocation(e.target.value)}
                    placeholder="Exact Location (Blank default)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={accSummary}
                  onChange={(e) => setAccSummary(e.target.value)}
                  placeholder="Describe injury & how it happened..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <input
                  type="text"
                  value={accFirstAid}
                  onChange={(e) => setAccFirstAid(e.target.value)}
                  placeholder="Paediatric First Aid administered"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <label className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 font-semibold text-rose-950">
                  <input
                    type="checkbox"
                    checked={accIsSeriousOfsted}
                    onChange={(e) => setAccIsSeriousOfsted(e.target.checked)}
                  />
                  Serious Incident (Requires Ofsted notification within 14 days)
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2"
                >
                  Log Accident &amp; Notify Guardian
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-100">
                {accidentReports.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No accidents or serious incidents recorded today.
                  </p>
                ) : (
                  accidentReports.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>
                          {a.childName} · {a.time}
                        </span>
                        <span>{a.location}</span>
                      </div>
                      <p className="text-stone-700">{a.summary}</p>
                      {a.isSeriousOfsted && (
                        <div className="rounded-lg bg-rose-100 border border-rose-300 p-2 text-rose-950 space-y-1">
                          <p className="font-bold">
                            Ofsted 14-Day Deadline: {a.ofstedDeadlineIso}
                          </p>
                          {a.ofstedNotifiedAt ? (
                            <p className="text-emerald-900 font-semibold">
                              Ofsted Notified on {a.ofstedNotifiedAt} ✓
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkOfstedNotified(a.id)}
                              className="rounded bg-rose-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Mark Ofsted Notified ✓
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Medication (MAR) &amp; Written Consent
                </h2>
                <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  Paras 3.55–3.56
                </span>
              </div>

              <form
                onSubmit={handleSaveMedicationConsent}
                className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2 text-xs"
              >
                <p className="font-bold text-emerald-950">
                  Step 1: Record Prior Written Parental Consent
                </p>
                <select
                  value={consentChildId}
                  onChange={(e) => setConsentChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    required
                    value={consentMedName}
                    onChange={(e) => setConsentMedName(e.target.value)}
                    placeholder="Medicine Name"
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    required
                    value={consentDose}
                    onChange={(e) => setConsentDose(e.target.value)}
                    placeholder="Authorised Dose"
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={consentReason}
                  onChange={(e) => setConsentReason(e.target.value)}
                  placeholder="Clinical Reason"
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={consentStartDate}
                    onChange={(e) => setConsentStartDate(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2 py-1.5"
                  />
                  <input
                    type="date"
                    value={consentEndDate}
                    onChange={(e) => setConsentEndDate(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2 py-1.5"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={consentParentSig}
                  onChange={(e) => setConsentParentSig(e.target.value)}
                  placeholder="Parent/Carer Written Signature Name"
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-1.5"
                >
                  Save Written Parental Consent ✓
                </button>
              </form>

              <form
                onSubmit={handleLogMarDose}
                className="space-y-2 text-xs border-t border-stone-100 pt-3"
              >
                <p className="font-bold text-stone-900">
                  Step 2: Log Administered Dose (Requires Consent)
                </p>
                <select
                  value={marChildId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setMarChildId(cid);
                    const first = medicationConsents.find(
                      (m) => m.childId === cid
                    );
                    setMarSelectedConsentId(first?.id || "");
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>

                {validConsentsForSelectedMarChild.length === 0 ? (
                  <p className="rounded-xl bg-rose-50 border border-rose-200 p-2 text-rose-900 font-semibold">
                    No written parental consent on file for this child. Record
                    consent above before administering.
                  </p>
                ) : (
                  <>
                    <select
                      value={marSelectedConsentId}
                      onChange={(e) => setMarSelectedConsentId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      {validConsentsForSelectedMarChild.map((mc) => (
                        <option key={mc.id} value={mc.id}>
                          {mc.medicationName} ({mc.authorisedDose}) — Signed:{" "}
                          {mc.parentSignature}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="time"
                        required
                        value={marTimeGiven}
                        onChange={(e) => setMarTimeGiven(e.target.value)}
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={marWitnessName}
                        onChange={(e) => setMarWitnessName(e.target.value)}
                        placeholder="2nd Witness (Optional)"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingMarDose}
                      className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white font-semibold py-2"
                    >
                      {isSavingMarDose
                        ? "Logging Dose..."
                        : "Log Administered Dose ✓"}
                    </button>
                  </>
                )}
              </form>

              <div className="space-y-2 pt-1">
                {medicationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-1"
                  >
                    <p className="font-bold text-stone-900">
                      {m.childName} — {m.medicationName} ({m.dose}) at{" "}
                      {m.timeGiven}
                    </p>
                    <p className="text-[11px] text-stone-600">
                      Signed Consent: {m.parentSignature} · Witness: {m.witness}
                    </p>
                    {m.parentInformedAt ? (
                      <p className="text-[11px] font-bold text-emerald-800">
                        Parent Informed Same Day at {m.parentInformedAt} ✓
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleMarkMarParentInformed(m.id)}
                        className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Mark Parent Informed Today ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SEND APDR, PROGRESS CHECK AT AGE TWO & EYPP/DAF */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  EYFS &amp; SEND Observations
                </h2>
                <form onSubmit={handleAddObservation} className="space-y-2">
                  <select
                    value={obsChildId}
                    onChange={(e) => setObsChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={obsArea}
                    onChange={(e) => setObsArea(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="Communication & Language">
                      Communication &amp; Language
                    </option>
                    <option value="Personal, Social & Emotional Development">
                      Personal, Social &amp; Emotional Development
                    </option>
                    <option value="Physical Development">
                      Physical Development
                    </option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={obsWhatCanDo}
                    onChange={(e) => setObsWhatCanDo(e.target.value)}
                    placeholder="What the child can do..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    value={obsNextSteps}
                    onChange={(e) => setObsNextSteps(e.target.value)}
                    placeholder="Next steps & scaffold"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 text-white font-semibold py-2"
                  >
                    Save Observation
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {childObservations.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5"
                    >
                      <p className="font-bold text-stone-900">
                        {o.developmentalArea}
                      </p>
                      <p className="text-stone-700">{o.whatChildCanDo}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  SEND ILPs (Assess, Plan, Do, Review)
                </h2>
                <form onSubmit={handleAddIlp} className="space-y-2">
                  <select
                    value={ilpChildId}
                    onChange={(e) => setIlpChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={ilpAreaOfNeed}
                    onChange={(e) => setIlpAreaOfNeed(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={ilpTargets}
                    onChange={(e) => setIlpTargets(e.target.value)}
                    placeholder="SMART APDR Target..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 text-white font-semibold py-2"
                  >
                    Save APDR Target
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {ilpPlans.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/50 p-2.5"
                    >
                      <p className="font-bold text-amber-950">
                        [{p.apdrStage}] {p.areaOfNeed}
                      </p>
                      <p className="text-stone-800">{p.targets}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  Costed Provision (EYPP £1.15/hr · DAF £975/yr)
                </h2>
                <form onSubmit={handleAddProvision} className="space-y-2">
                  <select
                    value={provChildId}
                    onChange={(e) => setProvChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={provIntervention}
                    onChange={(e) => setProvIntervention(e.target.value)}
                    placeholder="Specialist Intervention / Resource"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    value={provCost}
                    onChange={(e) => setProvCost(e.target.value)}
                    placeholder="Allocated Cost (£)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2"
                  >
                    Record Costed Provision
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {provisions.map((pr) => (
                    <div
                      key={pr.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5"
                    >
                      <p className="font-bold text-emerald-950">
                        {pr.childName} — {currency}
                        {pr.costAllocated}
                      </p>
                      <p className="text-stone-700">{pr.intervention}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  EYFS Progress Check at Age Two (24–36 Months) &amp; Health
                  Visitor Review
                </h2>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Covers the three EYFS Prime Areas (Communication &amp;
                  Language, PSED, Physical Development) and links with the Health
                  Visitor integrated review.
                </p>
              </div>

              <form
                onSubmit={handleSaveTwoYearCheck}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
              >
                <div className="space-y-2">
                  <select
                    value={twoYearChildId}
                    onChange={(e) => setTwoYearChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={twoYearHvReviewDate}
                    onChange={(e) => setTwoYearHvReviewDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <label className="flex items-center gap-1.5 font-semibold text-stone-700">
                    <input
                      type="checkbox"
                      checked={twoYearParentShared}
                      onChange={(e) => setTwoYearParentShared(e.target.checked)}
                    />
                    Share written summary with parents/carers
                  </label>
                </div>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    required
                    value={twoYearCommSummary}
                    onChange={(e) => setTwoYearCommSummary(e.target.value)}
                    placeholder="Prime Area 1: Communication & Language..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={twoYearPsedSummary}
                    onChange={(e) => setTwoYearPsedSummary(e.target.value)}
                    placeholder="Prime Area 2: Personal, Social & Emotional..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    required
                    value={twoYearPhysSummary}
                    onChange={(e) => setTwoYearPhysSummary(e.target.value)}
                    placeholder="Prime Area 3: Physical Development..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2"
                  >
                    Save Progress Check at Age Two ✓
                  </button>
                </div>
              </form>

              {twoYearChecks.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                  {twoYearChecks.map((tyc) => (
                    <div
                      key={tyc.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-emerald-950">
                        <span>{tyc.childName} — 2-Year Check</span>
                        <span>{tyc.createdAt}</span>
                      </div>
                      <p className="text-stone-800">{tyc.primeSummary}</p>
                      <p className="text-[11px] font-semibold text-indigo-900">
                        {tyc.hvLink}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: FAMILIES, ITEMISED FUNDED INVOICES & DIGEST */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Icon name="message" className="h-4 w-4 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Parent &amp; Key Person Direct Feed
                </h2>
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{m.senderName}</span>
                      <span className="text-[10px] text-stone-500">
                        {m.time}
                      </span>
                    </div>
                    <p className="text-stone-700">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder="Write update to family or room..."
                  className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3.5 py-2 text-xs"
                >
                  Send
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="card" className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Itemised Funded &amp; TFC Invoices
                  </h2>
                </div>
                <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  DfE 2026–27
                </span>
              </div>

              <form onSubmit={handleCreateInvoice} className="space-y-2.5">
                <p className="text-[11px] text-stone-600">
                  DfE 2026-27 Rule: Free entitlement hours shown as hours at{" "}
                  <strong>{currency}0.00</strong> separate from private hours,
                  food &amp; consumables.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newInvNumber}
                    onChange={(e) => setNewInvNumber(e.target.value)}
                    placeholder="Invoice # (Auto)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newInvFamily}
                    onChange={(e) => setNewInvFamily(e.target.value)}
                    placeholder="Family / Child Label"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-emerald-900 mb-0.5">
                      Free Funded Hours (= {currency}0.00)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newInvFundedHours}
                      onChange={(e) => setNewInvFundedHours(e.target.value)}
                      className="w-full rounded-xl border border-emerald-300 bg-emerald-50/50 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Private Paid Hours ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvPrivateHoursCharge}
                      onChange={(e) =>
                        setNewInvPrivateHoursCharge(e.target.value)
                      }
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Food ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvFoodCharge}
                      onChange={(e) => setNewInvFoodCharge(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Consumables ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvConsumablesCharge}
                      onChange={(e) =>
                        setNewInvConsumablesCharge(e.target.value)
                      }
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      TFC Credit ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvTfc}
                      onChange={(e) => setNewInvTfc(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                >
                  Issue Itemised Funded Invoice
                </button>
              </form>

              <div className="space-y-2.5 pt-2 max-h-[340px] overflow-y-auto">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{inv.invoiceNumber}</span>
                      <span
                        className={
                          inv.status === "Paid"
                            ? "text-emerald-700"
                            : "text-amber-800"
                        }
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-stone-800 font-medium">
                      {inv.familyLabel}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-stone-900">
                        Net Parent Balance Due: {currency}
                        {inv.netDue.toFixed(2)}
                      </span>
                      {inv.status !== "Paid" && (
                        <button
                          type="button"
                          onClick={() => handleMarkInvoicePaid(inv.id)}
                          className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                        >
                          Mark Paid ✓
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Icon name="globe" className="h-4 w-4 text-indigo-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Friday Family Digest &amp; Extra Sessions
                </h2>
              </div>

              <form onSubmit={handleGenerateFridayDigest} className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={digestChildId}
                    onChange={(e) => setDigestChildId(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={digestLanguage}
                    onChange={(e) => setDigestLanguage(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {DIGEST_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={digestGenerating}
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 text-xs"
                >
                  {digestGenerating
                    ? "Drafting Weekly Digest..."
                    : "Generate Friday Family Digest"}
                </button>
              </form>

              {digestDraft && (
                <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs">
                  <textarea
                    rows={4}
                    value={digestDraft}
                    onChange={(e) => setDigestDraft(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white p-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSendDigestToParentFeed}
                    className="w-full rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-1.5 text-xs"
                  >
                    Approve &amp; Post to Family Feed ✓
                  </button>
                </div>
              )}

              <div className="border-t border-stone-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-stone-800">
                  Ad-Hoc Extra Session Requests
                </p>
                <form onSubmit={handleRequestExtraSession} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newExtraSessionLabel}
                    onChange={(e) => setNewExtraSessionLabel(e.target.value)}
                    placeholder="e.g. Friday Full Day"
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-900 text-white font-semibold px-3 py-1.5 text-xs"
                  >
                    Request
                  </button>
                </form>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {extraRequests.map((er) => (
                    <div
                      key={er.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          {er.childName} · {er.requestedSession}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {currency}
                          {er.fee.toFixed(2)} · {er.status}
                        </p>
                      </div>
                      {er.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => handleApproveExtraSession(er.id)}
                          className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4B: DEDICATED PARENT / GUARDIAN PORTAL */}
        {activeTab === "guardian_portal" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                  Parent &amp; Guardian Home View
                </span>
                <h2 className="text-base font-bold text-stone-900 mt-1">
                  Welcome, {currentUser.name} · {activeSetting.name}
                </h2>
                <p className="text-xs text-stone-600">
                  Manage your child&apos;s 4-digit Collection PIN and view
                  today&apos;s care feed.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guardianChildren.map((gc) => (
                <div
                  key={gc.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-stone-900">
                      {gc.firstName} {gc.lastName}
                    </h3>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                      {checkedInChildIds.includes(gc.id)
                        ? "Signed In Today ✓"
                        : "Not Signed In"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    Allergies: <strong>{gc.allergies}</strong> · Funding Code:{" "}
                    <strong>{gc.fundingCode}</strong>
                  </p>
                  <form
                    onSubmit={(e) => handleGuardianRotatePin(e, gc.id)}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={guardianNewPin}
                      onChange={(e) => setGuardianNewPin(e.target.value)}
                      placeholder="New 4-digit PIN"
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-mono w-36"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
                    >
                      Update Collection PIN
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4C: BANK STAFF COVER MARKETPLACE */}
        {activeTab === "bank_cover" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handlePostBankShift}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="text-sm font-bold text-stone-900">
                Post Urgent Bank Cover Shift
              </h2>
              <input
                type="text"
                required
                value={newShiftRoom}
                onChange={(e) => setNewShiftRoom(e.target.value)}
                placeholder="Room Name"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={newShiftWindow}
                onChange={(e) => setNewShiftWindow(e.target.value)}
                placeholder="Shift Window (e.g. Tomorrow 08:00–16:00)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.5"
                required
                value={newShiftRate}
                onChange={(e) => setNewShiftRate(e.target.value)}
                placeholder="Hourly Rate"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 text-xs"
              >
                Publish Vetted Bank Shift
              </button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Available &amp; Accepted Bank Cover Shifts ({bankShifts.length})
              </h2>
              <div className="space-y-2.5">
                {bankShifts.map((bs) => (
                  <div
                    key={bs.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-stone-900">
                        {bs.roomName} · {bs.shiftWindow}
                      </p>
                      <p className="text-stone-600">
                        Rate: {currency}
                        {bs.hourlyRate.toFixed(2)}/hr · Status:{" "}
                        <strong>{bs.status}</strong>
                      </p>
                    </div>
                    {bs.status === "Open" && (
                      <button
                        type="button"
                        onClick={() => handleAcceptBankShift(bs.id)}
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-1.5 text-xs"
                      >
                        Accept Shift ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DSL SAFEGUARDING VAULT, SCR (SEPT 2026) & AI DPIA */}
        {activeTab === "safeguarding" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                    <Icon name="lock" className="h-4 w-4 text-rose-700" />
                    DSL Vault (Sept 2026)
                  </h2>
                </div>

                {!canAccessSafeguardingVault ? (
                  <p className="rounded-xl bg-stone-100 p-3 text-xs text-stone-700">
                    Restricted to Designated Safeguarding Lead (DSL) &amp; Site
                    Owner accounts.
                  </p>
                ) : (
                  <>
                    <form
                      onSubmit={handleSaveSafeguardingRecord}
                      className="space-y-2.5 text-xs"
                    >
                      <select
                        value={sgRecordCategory}
                        onChange={(e) => setSgRecordCategory(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      >
                        <option value="child_welfare">
                          Child Welfare / Concern Chronology
                        </option>
                        <option value="staff_allegation_2026">
                          Staff / Volunteer Allegation of Harm (Sept 2026)
                        </option>
                      </select>

                      <input
                        type="text"
                        required
                        value={sgInitials}
                        onChange={(e) => setSgInitials(e.target.value)}
                        placeholder={
                          sgRecordCategory === "staff_allegation_2026"
                            ? "Child Initials Affected (Blank default)"
                            : "Child Initials (Blank default)"
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2"
                      />

                      {sgRecordCategory === "staff_allegation_2026" ? (
                        <>
                          <input
                            type="text"
                            required
                            value={sgAllegationSubject}
                            onChange={(e) =>
                              setSgAllegationSubject(e.target.value)
                            }
                            placeholder="Person Subject of Allegation (Staff/Volunteer)"
                            className="w-full rounded-xl border border-rose-300 bg-rose-50/40 px-3 py-2"
                          />
                          <div>
                            <label className="block text-[10px] font-semibold text-rose-900 mb-0.5">
                              Date Ofsted &amp; LADO Notified (Sept 2026 Duty)
                            </label>
                            <input
                              type="date"
                              value={sgOfstedNotifiedDate}
                              onChange={(e) =>
                                setSgOfstedNotifiedDate(e.target.value)
                              }
                              className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                            />
                          </div>
                        </>
                      ) : (
                        <input
                          type="text"
                          value={sgZone}
                          onChange={(e) => setSgZone(e.target.value)}
                          placeholder="Injury / Body Location (Blank default)"
                          className="w-full rounded-xl border border-stone-300 px-3 py-2"
                        />
                      )}

                      <textarea
                        rows={3}
                        required
                        value={sgNote}
                        onChange={(e) => setSgNote(e.target.value)}
                        placeholder="Factual chronology & DSL actions..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                      >
                        Save Restricted DSL Record ✓
                      </button>
                    </form>

                    <div className="space-y-2 pt-1 max-h-64 overflow-y-auto">
                      {safeguardingRecords.map((sr) => (
                        <div
                          key={sr.id}
                          className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs space-y-1"
                        >
                          <p className="font-bold text-rose-950">
                            {sr.category === "staff_allegation_2026"
                              ? `Allegation of Harm (2026): ${sr.allegationSubject}`
                              : `Child Welfare: ${sr.initials}`}
                          </p>
                          <p className="text-stone-800">{sr.note}</p>
                          {sr.ofstedNotifiedDate && (
                            <p className="text-[11px] font-semibold text-emerald-900">
                              Ofsted/LADO Notified: {sr.ofstedNotifiedDate} ✓
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Icon name="shield" className="h-4 w-4 text-emerald-700" />
                    Single Central Record (SCR — Sept 2026)
                  </h2>
                </div>

                {canAccessSafeguardingVault && (
                  <form onSubmit={handleAddScrEntry} className="space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrStaffName}
                        onChange={(e) => setNewScrStaffName(e.target.value)}
                        placeholder="Full Name"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <select
                        value={newScrPersonType}
                        onChange={(e) => setNewScrPersonType(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                      >
                        <option value="Paid Staff">Paid Staff</option>
                        <option value="Volunteer (2026 DBS)">
                          Volunteer (Sept 2026 DBS)
                        </option>
                        <option value="Bank / Agency">Bank / Agency</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrRole}
                        onChange={(e) => setNewScrRole(e.target.value)}
                        placeholder="Role Title"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <select
                        value={newScrQualification}
                        onChange={(e) => setNewScrQualification(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                      >
                        {QUALIFICATION_LEVELS.map((q) => (
                          <option key={q} value={q}>
                            {q}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrVettingRef}
                        onChange={(e) => setNewScrVettingRef(e.target.value)}
                        placeholder="Enhanced DBS Ref"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <input
                        type="date"
                        value={newScrDbsDate}
                        onChange={(e) => setNewScrDbsDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrRefsChecked}
                          onChange={(e) =>
                            setNewScrRefsChecked(e.target.checked)
                          }
                        />
                        2 References
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrBarredListChecked}
                          onChange={(e) =>
                            setNewScrBarredListChecked(e.target.checked)
                          }
                        />
                        Barred List
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrRtwChecked}
                          onChange={(e) => setNewScrRtwChecked(e.target.checked)}
                        />
                        ID &amp; RTW
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2"
                    >
                      Add Vetted Person to SCR ✓
                    </button>
                  </form>
                )}

                <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                  {scrEntries.map((s) => {
                    const pfaStatus = evaluateExpiryTrafficLight(s.pfaExpiry);
                    const sgStatus = evaluateExpiryTrafficLight(s.sgExpiry);
                    const assignedRoom = rooms.find((r) =>
                      (onShiftStaffByRoom[r.id] || []).some(
                        (st) => st.id === s.id
                      )
                    );
                    const badgeClass = (st) =>
                      st.status === "expired"
                        ? "bg-rose-100 text-rose-900 border border-rose-300 font-bold"
                        : st.status === "warning"
                        ? "bg-amber-100 text-amber-950 border border-amber-300 font-bold"
                        : "bg-emerald-50 text-emerald-800 border border-emerald-200";
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <button
                            type="button"
                            onClick={() => setProfileStaffId(s.id)}
                            className="text-left hover:text-emerald-800 underline decoration-stone-300"
                            title="Open Staff Profile"
                          >
                            {s.staffName}{" "}
                            <span className="font-normal text-stone-500">
                              ({s.personType})
                            </span>
                          </button>
                          <span
                            className={
                              s.clearedToStart
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }
                          >
                            {s.clearedToStart
                              ? "Cleared to Start ✓"
                              : "Checks Pending"}
                          </span>
                        </div>
                        <p className="text-stone-700 font-medium">
                          {s.staffRole} ·{" "}
                          <span className="text-indigo-900">
                            {s.qualificationLevel}
                          </span>
                          {assignedRoom && (
                            <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                              On Shift: {assignedRoom.name.split(" (")[0]}
                            </span>
                          )}
                        </p>
                        <p className="text-stone-600">
                          Enhanced DBS: <strong>{s.vettingRef}</strong> (Issued:{" "}
                          {s.dbsIssueDate})
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px]">
                          <span
                            className={`rounded-md px-2 py-0.5 ${badgeClass(
                              pfaStatus
                            )}`}
                          >
                            PFA: {pfaStatus.label}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 ${badgeClass(
                              sgStatus
                            )}`}
                          >
                            SG: {sgStatus.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Icon name="file" className="h-4 w-4 text-stone-700" />
                  Audit Trail &amp; DfE AI DPIA Notice
                </h2>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs space-y-1">
                  <p className="font-bold text-indigo-950">
                    DfE AI &amp; Digital Devices DPIA + Parent Privacy Notice
                  </p>
                  <p className="text-indigo-900 text-[11px]">
                    AI SENCO &amp; Friday Family Digest run local deterministic
                    playbooks by default (zero external LLM calls). Full
                    surnames, DOBs, and DSL notes are never transmitted.
                  </p>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto">
                  {auditLogs.map((al) => (
                    <div
                      key={al.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-0.5"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{al.category}</span>
                        <span className="font-mono text-[10px] text-stone-500">
                          #{al.hash}
                        </span>
                      </div>
                      <p className="text-stone-800">{al.action}</p>
                      <p className="text-[10px] text-stone-500">
                        {al.timestamp} · {al.legalBasis}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
  { code: "en", label: "English (UK)" },
  { code: "pl", label: "Polski" },
  { code: "ur", label: "اردو (Urdu)" },
  { code: "ro", label: "Română" },
];

const COT_TYPES = [
  "Standard Cot",
  "Travel Cot",
  "Moses Basket",
  "Carrycot",
  "Floor Sleep Mat (>12m only)",
  "Toddler Bed (>12m only)",
];

function Icon({ name, className = "h-3.5 w-3.5" }) {
  const paths = {
    users:
      "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    heart:
      "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
    sparkles:
      "M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z",
    message:
      "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
    logout:
      "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    alert:
      "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
    plus: "M12 5v14M5 12h14",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6",
    card: "M21 4H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM1 10h22",
    briefcase:
      "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2",
    globe:
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
    edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
    archive: "M21 8v13H3V8M1 3h22v5H1zM10 12h4",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    eyeOff:
      "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22",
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

function getSupabaseConfig() {
  const g = typeof globalThis !== "undefined" ? globalThis : {};
  const w = typeof window !== "undefined" ? window : {};
  const d = typeof document !== "undefined" ? document : null;
  let viteEnv = {};
  try {
    viteEnv =
      typeof import.meta !== "undefined" && import.meta.env
        ? import.meta.env
        : {};
  } catch {
    viteEnv = {};
  }
  const winEnv =
    w.__AP_CARE_CONFIG__ ||
    w.__VITE_ENV__ ||
    g.__VITE_ENV__ ||
    viteEnv ||
    g.process?.env ||
    {};

  const metaUrl =
    d?.querySelector?.('meta[name="supabase-url"]')?.getAttribute("content") ||
    "";
  const metaAnonKey =
    d?.querySelector?.('meta[name="supabase-anon-key"]')?.getAttribute("content") ||
    "";

  const rawUrl = String(winEnv.VITE_SUPABASE_URL || metaUrl || "").trim();
  const rawAnonKey = String(
    winEnv.VITE_SUPABASE_ANON_KEY || metaAnonKey || ""
  ).trim();
  const rawAiEndpoint = String(
    winEnv.VITE_AI_SENCO_ENDPOINT || ""
  ).trim();

  const currentOrigin = w.location?.origin || "";
  const isValidSupabaseUrl =
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(rawUrl) &&
    rawUrl !== currentOrigin;

  return {
    url: isValidSupabaseUrl ? rawUrl.replace(/\/+$/, "") : "",
    rawUrl,
    anonKey: rawAnonKey,
    aiEndpoint: rawAiEndpoint,
  };
}

function normalizeSupabaseUrl(rawValue) {
  const rawStr = String(rawValue || "").trim();
  const mdMatch = rawStr.match(/\[?(https?:\/\/[a-z0-9-]+\.supabase\.co)\b/i);
  const candidate = mdMatch ? mdMatch[1] : rawStr;
  const trimmed = candidate.replace(/^["'<\s]+|["'>)\]\s]+$/g, "").replace(/\/+$/, "");
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const currentOrigin =
    typeof window !== "undefined" ? window.location?.origin || "" : "";
  if (
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(withProtocol) &&
    withProtocol !== currentOrigin
  ) {
    return withProtocol;
  }
  return "";
}

function sanitizeCsvCell(val) {
  const s = String(val ?? "");
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function calculateAgeInMonths(dobIso) {
  if (!dobIso) return null;
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) months -= 1;
  return Math.max(0, months);
}

function evaluateExpiryTrafficLight(expiryIso) {
  if (!expiryIso || expiryIso === "Active") {
    return { status: "ok", label: expiryIso || "Active" };
  }
  const exp = new Date(expiryIso);
  if (Number.isNaN(exp.getTime())) {
    return { status: "ok", label: expiryIso };
  }
  const now = new Date();
  const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: "expired", label: `${expiryIso} (EXPIRED)` };
  if (diffDays <= 60) return { status: "warning", label: `${expiryIso} (${diffDays}d)` };
  return { status: "ok", label: expiryIso };
}

function wipeBrowserStorage() {
  try {
    window.localStorage?.clear();
  } catch {
    // Ignore sandbox restriction
  }
  try {
    window.sessionStorage?.clear();
  } catch {
    // Ignore sandbox restriction
  }
}

const DEFAULT_ROOMS = [
  {
    id: "r-baby",
    name: "Little Acorns (0–2s)",
    ratioLabel: "1:3",
    maxPerStaff: 3,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
  {
    id: "r-toddler",
    name: "Two-Year-Old Studio (2s)",
    ratioLabel: "1:5",
    maxPerStaff: 5,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
  {
    id: "r-preschool",
    name: "Oak Explorers (3–5s)",
    ratioLabel: "1:8",
    maxPerStaff: 8,
    requiresLevel3: true,
    staffCount: 1,
    childCount: 1,
  },
];

const INITIAL_DEMO_CHILDREN = [
  {
    id: "c-1",
    firstName: "Arthur",
    lastName: "Pendleton",
    dob: "2024-02-14",
    roomId: "r-toddler",
    keyPerson: "Emma Lee",
    allergies: "Dairy (EpiPen in Red Box)",
    fundingCode: "50012938471",
    pickupPin: "4829",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
  {
    id: "c-2",
    firstName: "Maya",
    lastName: "Patel",
    dob: "2026-08-20",
    roomId: "r-baby",
    keyPerson: "Sarah Jenkins",
    allergies: "None",
    fundingCode: "Pending",
    pickupPin: "7314",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
  {
    id: "c-3",
    firstName: "Leo",
    lastName: "Okafor",
    dob: "2022-06-11",
    roomId: "r-preschool",
    keyPerson: "Emma Lee",
    allergies: "Sesame",
    fundingCode: "50098411204",
    pickupPin: "9150",
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
];

const INITIAL_DEMO_CONTACTS = {
  "c-1": {
    contact1: "Claire Pendleton (Mum) — 07700 900112",
    contact2: "David Pendleton (Dad) — 07700 900113",
    contact3: "Gran (Margaret) — 07700 900119",
    expectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    eyppEligible: true,
    dafEligible: true,
  },
  "c-2": {
    contact1: "Priya Patel (Mum) — 07700 900221",
    contact2: "Rohan Patel (Dad) — 07700 900222",
    contact3: "",
    expectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    eyppEligible: false,
    dafEligible: false,
  },
  "c-3": {
    contact1: "Amara Okafor (Mum) — 07700 900331",
    contact2: "Chidi Okafor (Dad) — 07700 900332",
    contact3: "Auntie Tolu — 07700 900339",
    expectedDays: ["Mon", "Wed", "Fri"],
    eyppEligible: true,
    dafEligible: false,
  },
};

const INITIAL_DEMO_SCR = [
  {
    id: "scr-1",
    staffName: "Emma Lee",
    staffRole: "Nursery Manager & DSL",
    personType: "Paid Staff",
    qualificationLevel: "EYTS / QTS",
    vettingRef: "DBS-0018492011 (Barred List Clear)",
    dbsIssueDate: "2025-09-01",
    clearedToStart: true,
    pfaExpiry: "2028-04-15",
    sgExpiry: "2027-09-01",
  },
  {
    id: "scr-2",
    staffName: "Sarah Jenkins",
    staffRole: "Room Leader (Baby & Toddler)",
    personType: "Paid Staff",
    qualificationLevel: "Level 3+ Early Years",
    vettingRef: "DBS-0019204418 (Barred List Clear)",
    dbsIssueDate: "2025-11-12",
    clearedToStart: true,
    pfaExpiry: "2028-01-20",
    sgExpiry: "2027-11-12",
  },
  {
    id: "scr-3",
    staffName: "Hannah Brooks",
    staffRole: "Reading Volunteer (Sept 2026 Vetted)",
    personType: "Volunteer (2026 DBS)",
    qualificationLevel: "Level 2 Early Years",
    vettingRef: "DBS-0020194812 (Barred List Clear)",
    dbsIssueDate: "2026-09-02",
    clearedToStart: true,
    pfaExpiry: "2028-06-10",
    sgExpiry: "2028-06-10",
  },
];

export default function App() {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = useMemo(
    () => getSupabaseConfig(),
    []
  );

  // Pure RAM Session State (persistSession: false)
  const [currentUser, setCurrentUser] = useState(null);
  const [accessToken, setAccessToken] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [activeSetting] = useState({
    id: "setting-demo-1",
    name: "Oak Tree Early Years (EYFS England)",
    urn: "EY558912",
    currency: "£",
  });

  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState("");
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const hasLiveSupabaseSession = Boolean(
    supabaseUrl && supabaseAnonKey && accessToken && activeSetting?.id
  );

  // Roster, Rooms & Attendance State
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [childrenRoster, setChildrenRoster] = useState(INITIAL_DEMO_CHILDREN);
  const [childContactsByChildId, setChildContactsByChildId] = useState(
    INITIAL_DEMO_CONTACTS
  );
  const [checkedInChildIds, setCheckedInChildIds] = useState([
    "c-1",
    "c-2",
    "c-3",
  ]);
  const [rosterSearch, setRosterSearch] = useState("");
  const [showArchivedLeavers, setShowArchivedLeavers] = useState(false);

  // Enrol Child Form & One-Time Click-to-Reveal PIN
  const [showEnrolForm, setShowEnrolForm] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newDob, setNewDob] = useState("2024-05-10");
  const [newRoomId, setNewRoomId] = useState("r-toddler");
  const [newAllergies, setNewAllergies] = useState("None");
  const [newFundingCode, setNewFundingCode] = useState("Pending");
  const [newContact1, setNewContact1] = useState("");
  const [newContact2, setNewContact2] = useState("");
  const [newContact3, setNewContact3] = useState("");
  const [newExpectedDays, setNewExpectedDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);
  const [newEyppEligible, setNewEyppEligible] = useState(false);
  const [newDafEligible, setNewDafEligible] = useState(false);
  const [revealedInitialPin, setRevealedInitialPin] = useState(null);
  const [showInitialPinDigits, setShowInitialPinDigits] = useState(false);

  // Collection PIN Sign-Out Verification Modal
  const [pinSignOutChild, setPinSignOutChild] = useState(null);
  const [pinVerifyInput, setPinVerifyInput] = useState("");
  const [pinVerifyError, setPinVerifyError] = useState("");

  // Consolidated Child Profile Drawer/Modal State
  const [profileChildId, setProfileChildId] = useState(null);

  // Staff Vetting & Qualification Profile Modal State (4.9.2)
  const [profileStaffId, setProfileStaffId] = useState(null);

  // Edit Child Modal State
  const [editingChild, setEditingChild] = useState(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editRoomId, setEditRoomId] = useState("r-toddler");
  const [editAllergies, setEditAllergies] = useState("");
  const [editFundingCode, setEditFundingCode] = useState("");
  const [editPickupPin, setEditPickupPin] = useState("");
  const [editContact1, setEditContact1] = useState("");
  const [editContact2, setEditContact2] = useState("");
  const [editContact3, setEditContact3] = useState("");
  const [editExpectedDays, setEditExpectedDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);
  const [editEyppEligible, setEditEyppEligible] = useState(false);
  const [editDafEligible, setEditDafEligible] = useState(false);

  // On-Shift SCR Staff linked to rooms (Qualification-Aware Ratios)
  const [onShiftStaffByRoom] = useState({
    "r-baby": [INITIAL_DEMO_SCR[1]],
    "r-toddler": [INITIAL_DEMO_SCR[0]],
    "r-preschool": [INITIAL_DEMO_SCR[2]],
  });

  // 15-Second Floor Care Logs
  const [dailyLogs, setDailyLogs] = useState([
    {
      id: "dl-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      type: "Meal / Snack",
      note: "Ate full portion of fruit & oat crackers; drank water.",
      time: "09:45",
      by: "Emma Lee",
    },
  ]);
  const [newLogChildId, setNewLogChildId] = useState("c-1");
  const [newLogType, setNewLogType] = useState("Meal / Snack");
  const [newLogNote, setNewLogNote] = useState("");

  // EYFS 1 Sept 2026 Safer Sleep State
  const [sleepLogs, setSleepLogs] = useState([
    {
      id: "slp-1",
      childId: "c-2",
      childLabel: "Maya Patel",
      cotIdentifier: "Standard Cot · Cot 1",
      checkedAt: "10:15",
      startedAt: "10:05",
      endedAt: null,
      sleepPosition:
        "Supine (On Back) · Breathing Regular · Head Uncovered · 18°C · Adult in Same Room (<6m)",
    },
  ]);
  const [newSleepChildId, setNewSleepChildId] = useState("c-2");
  const [newSleepCotType, setNewSleepCotType] = useState("Standard Cot");
  const [newSleepCotLabel, setNewSleepCotLabel] = useState("Cot 1");
  const [newSleepTempC, setNewSleepTempC] = useState("18");
  const [newSleepPosition, setNewSleepPosition] = useState("Supine (On Back)");
  const [newSleepBreathingOk, setNewSleepBreathingOk] = useState(true);
  const [newSleepHeadUncovered, setNewSleepHeadUncovered] = useState(true);
  const [newSleepUnder6SameRoomConfirmed, setNewSleepUnder6SameRoomConfirmed] =
    useState(false);

  // Accidents & 14-Day Serious Ofsted Notification Tracker
  const [accidentReports, setAccidentReports] = useState([]);
  const [accChildId, setAccChildId] = useState("c-1");
  const [accTime, setAccTime] = useState("");
  const [accLocation, setAccLocation] = useState("");
  const [accSummary, setAccSummary] = useState("");
  const [accFirstAid, setAccFirstAid] = useState("");
  const [accIsSeriousOfsted, setAccIsSeriousOfsted] = useState(false);

  // Medication Administration Record (MAR) with Prerequisite Written Parental Consent
  const [medicationConsents, setMedicationConsents] = useState([
    {
      id: "mc-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      medicationName: "Cetirizine Oral Solution",
      authorisedDose: "2.5 ml",
      reason: "Mild seasonal allergy flare-up",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      parentSignature: "Claire Pendleton",
    },
  ]);
  const [consentChildId, setConsentChildId] = useState("c-1");
  const [consentMedName, setConsentMedName] = useState("");
  const [consentDose, setConsentDose] = useState("");
  const [consentReason, setConsentReason] = useState("");
  const [consentStartDate, setConsentStartDate] = useState("2026-12-15");
  const [consentEndDate, setConsentEndDate] = useState("2026-12-31");
  const [consentParentSig, setConsentParentSig] = useState("");

  const [medicationLogs, setMedicationLogs] = useState([]);
  const [marChildId, setMarChildId] = useState("c-1");
  const [marSelectedConsentId, setMarSelectedConsentId] = useState("mc-1");
  const [marTimeGiven, setMarTimeGiven] = useState("");
  const [marWitnessName, setMarWitnessName] = useState("");
  const [isSavingMarDose, setIsSavingMarDose] = useState(false);

  // SEND Observations, ILPs (APDR), Provision & Progress Check at Age Two
  const [childObservations, setChildObservations] = useState([
    {
      id: "obs-1",
      childId: "c-1",
      frameworkUsed: "EYFS 2026",
      developmentalArea: "Communication & Language",
      sendArea: "Speech, Language & Communication",
      whatChildCanDo:
        "Used two-word request ('more water') with clear eye contact during snack.",
      findingDifficult: "Transitions between outdoor play and tidy-up.",
      nextSteps: "Use Now & Next visual board 2 minutes prior to transitions.",
      parentCarerContribution: "Mum uses visual cue cards at home.",
      createdAt: "Today",
    },
  ]);
  const [obsChildId, setObsChildId] = useState("c-1");
  const [obsArea, setObsArea] = useState("Communication & Language");
  const [obsWhatCanDo, setObsWhatCanDo] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");

  const [ilpPlans, setIlpPlans] = useState([
    {
      id: "ilp-1",
      childId: "c-1",
      areaOfNeed: "Communication & Interaction",
      apdrStage: "Do",
      targets: "Respond to Now/Next visual board during 4 out of 5 transitions.",
      reviewDate: "2027-01-20",
    },
  ]);
  const [ilpChildId, setIlpChildId] = useState("c-1");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState(
    "Communication & Interaction"
  );
  const [ilpTargets, setIlpTargets] = useState("");

  const [provisions, setProvisions] = useState([
    {
      id: "prov-1",
      childId: "c-1",
      childName: "Arthur Pendleton",
      stream: "DAF (£975/yr) & EYPP (£1.15/hr)",
      intervention: "1:1 Attention Autism Sensory Bucket & Visual Prompt Kit",
      costAllocated: 480,
    },
  ]);
  const [provChildId, setProvChildId] = useState("c-1");
  const [provIntervention, setProvIntervention] = useState("");
  const [provCost, setProvCost] = useState("150");

  // Statutory Progress Check at Age Two (24-36 Months)
  const [twoYearChecks, setTwoYearChecks] = useState([]);
  const [twoYearChildId, setTwoYearChildId] = useState("c-1");
  const [twoYearCommSummary, setTwoYearCommSummary] = useState("");
  const [twoYearPsedSummary, setTwoYearPsedSummary] = useState("");
  const [twoYearPhysSummary, setTwoYearPhysSummary] = useState("");
  const [twoYearHvReviewDate, setTwoYearHvReviewDate] = useState("");
  const [twoYearParentShared, setTwoYearParentShared] = useState(true);

  // Family Messaging, Itemised Funded Invoices, Digest, Bank Cover
  const [messages, setMessages] = useState([
    {
      id: "msg-1",
      senderName: "Emma Lee (Manager)",
      time: "09:50",
      text: "Arthur had a lovely morning exploring the sensory water tray and finished his snack.",
    },
  ]);
  const [newMessageText, setNewMessageText] = useState("");

  const [invoices, setInvoices] = useState([
    {
      id: "inv-1",
      invoiceNumber: "INV-2026-104",
      familyLabel:
        "Pendleton Family [60 funded hrs = £0.00 | Private: £120.00 | Food: £24.00 | Consumables: £6.00]",
      grossFee: 150,
      fundedDeduction: 0,
      tfcCredit: 30,
      netDue: 120,
      status: "Issued",
    },
  ]);
  const [newInvNumber, setNewInvNumber] = useState("");
  const [newInvFamily, setNewInvFamily] = useState("");
  const [newInvFundedHours, setNewInvFundedHours] = useState("60");
  const [newInvPrivateHoursCharge, setNewInvPrivateHoursCharge] = useState("0");
  const [newInvFoodCharge, setNewInvFoodCharge] = useState("0");
  const [newInvConsumablesCharge, setNewInvConsumablesCharge] = useState("0");
  const [newInvTfc, setNewInvTfc] = useState("0");

  const [digestChildId, setDigestChildId] = useState("c-1");
  const [digestLanguage, setDigestLanguage] = useState("en");
  const [digestDraft, setDigestDraft] = useState("");
  const [digestGenerating, setDigestGenerating] = useState(false);

  const [extraRequests, setExtraRequests] = useState([]);
  const [newExtraSessionLabel, setNewExtraSessionLabel] = useState("");
  const [guardianNewPin, setGuardianNewPin] = useState("");

  const [bankShifts, setBankShifts] = useState([
    {
      id: "bs-1",
      roomName: "Little Acorns (0–2s)",
      shiftWindow: "Tomorrow 08:30–16:30",
      hourlyRate: 14.5,
      status: "Open",
    },
  ]);
  const [newShiftRoom, setNewShiftRoom] = useState("Little Acorns (0–2s)");
  const [newShiftWindow, setNewShiftWindow] = useState("");
  const [newShiftRate, setNewShiftRate] = useState("14.50");

  // DSL Safeguarding Vault, SCR & Immutable Audit Trail
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgRecordCategory, setSgRecordCategory] = useState("child_welfare");
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("");
  const [sgAllegationSubject, setSgAllegationSubject] = useState("");
  const [sgOfstedNotifiedDate, setSgOfstedNotifiedDate] = useState("");
  const [sgNote, setSgNote] = useState("");

  const [scrEntries, setScrEntries] = useState(INITIAL_DEMO_SCR);
  const [newScrStaffName, setNewScrStaffName] = useState("");
  const [newScrRole, setNewScrRole] = useState("");
  const [newScrPersonType, setNewScrPersonType] = useState("Paid Staff");
  const [newScrQualification, setNewScrQualification] = useState(
    "Level 3+ Early Years"
  );
  const [newScrVettingRef, setNewScrVettingRef] = useState("");
  const [newScrDbsDate, setNewScrDbsDate] = useState("2026-09-01");
  const [newScrRefsChecked, setNewScrRefsChecked] = useState(true);
  const [newScrBarredListChecked, setNewScrBarredListChecked] = useState(true);
  const [newScrRtwChecked, setNewScrRtwChecked] = useState(true);
  const [newScrPfaExpiry] = useState("2029-06-01");
  const [newScrSgExpiry] = useState("2028-06-01");

  const [auditLogs, setAuditLogs] = useState([
    {
      id: "aud-1",
      timestamp: "2026-12-15 08:15",
      category: "Attendance & Fire Register",
      action: "Arthur Pendleton signed in via Guardian PIN",
      actor: "Emma Lee",
      legalBasis: "EYFS Safeguarding & Welfare — Attendance Register",
      hash: "8a4f92d1",
    },
  ]);

  useEffect(() => {
    wipeBrowserStorage();
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const currency = activeSetting?.currency || "£";
  const canAccessSafeguardingVault =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const canManageCrud =
    currentUser &&
    ["setting_manager_dsl", "site_owner", "floor_practitioner"].includes(
      currentUser.role
    );

  async function persistSupabaseRecord(path, options, label) {
    if (!hasLiveSupabaseSession) return { persisted: false };
    try {
      const result = await supabaseFetch(path, options);
      return { persisted: true, data: result };
    } catch (err) {
      const msg = err?.message || "Database write failed";
      setStatusBanner(
        `⚠️ ${label} saved locally, but Supabase sync failed: ${msg}`
      );
      return { persisted: false, error: msg };
    }
  }

  async function supabaseFetch(path, options = {}) {
    if (!supabaseUrl || !supabaseAnonKey || !accessToken) {
      return null;
    }
    const res = await fetch(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!res.ok) {
      const detail =
        parsed?.message ||
        parsed?.msg ||
        parsed?.error_description ||
        text.slice(0, 120) ||
        `HTTP ${res.status}`;
      throw new Error(detail);
    }
    return parsed;
  }

  async function appendAudit(category, action, legalBasis) {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toTimeString()
      .slice(0, 5)}`;
    const hash = Math.abs(
      `${stamp}|${category}|${action}`
        .split("")
        .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )
      .toString(16)
      .padStart(8, "0");
    const actor = currentUser?.name || "System";
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: stamp,
      category,
      action,
      actor,
      legalBasis,
      hash,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    if (hasLiveSupabaseSession) {
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            category,
            action,
            actor,
            legal_basis: legalBasis,
            entry_hash: hash,
          }),
        });
      } catch {
        // Keep local audit entry even if offline or restricted
      }
    }
  }

  function startDemoRoleSession(role, name, email) {
    wipeBrowserStorage();
    setAccessToken("");
    setCurrentUser({
      id: `demo-${role}`,
      name,
      email,
      role,
    });
    setActiveTab(role === "guardian" ? "guardian_portal" : "floor");
    setStatusBanner(
      `Started in-memory ${name} preview session (zero browser storage).`
    );
  }

  async function handleLiveSignIn(e) {
    e.preventDefault();
    setLoginError("");
    const resolvedUrl = normalizeSupabaseUrl(supabaseUrl);
    const resolvedKey = String(supabaseAnonKey || "").trim();
    if (!resolvedUrl || !resolvedKey) {
      setLoginError(
        "Supabase URL or Anon Key is missing in environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)."
      );
      return;
    }
    setLoginLoading(true);
    try {
      const authEndpoint = `${resolvedUrl}/auth/v1/token?grant_type=password`;
      const res = await fetch(authEndpoint, {
        method: "POST",
        headers: {
          apikey: resolvedKey,
          Authorization: `Bearer ${resolvedKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const rawText = await res.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        throw new Error(
          `Unexpected response from auth endpoint (${res.status}): ${
            rawText.slice(0, 100) || "Non-JSON response"
          }`
        );
      }
      if (!res.ok || !data?.access_token) {
        throw new Error(data?.error_description || data?.msg || "Invalid login");
      }
      wipeBrowserStorage();
      setAccessToken(data.access_token);
      setCurrentUser({
        id: data.user?.id || "user-live",
        name: data.user?.email?.split("@")[0] || "Staff User",
        email: data.user?.email || loginEmail.trim(),
        role: "setting_manager_dsl",
      });
      setLoginPassword("");
      setActiveTab("floor");
    } catch (err) {
      setLoginError(err.message || "Sign-in failed.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleSignOutAndWipe() {
    wipeBrowserStorage();
    setAccessToken("");
    setCurrentUser(null);
    setRevealedInitialPin(null);
    setShowInitialPinDigits(false);
    setProfileChildId(null);
    setProfileStaffId(null);
  }

  function recomputeRoomHeadcounts(activeChildren, checkedIds, roomList) {
    return roomList.map((r) => {
      const presentCount = activeChildren.filter(
        (c) => c.roomId === r.id && checkedIds.includes(c.id)
      ).length;
      const shiftCount = (onShiftStaffByRoom[r.id] || []).length;
      const effectiveStaff = shiftCount > 0 ? shiftCount : r.staffCount || 0;
      return { ...r, childCount: presentCount, staffCount: effectiveStaff };
    });
  }

  function evaluateRoomQualificationCompliance(room) {
    const present = room.childCount || 0;
    const staffList = onShiftStaffByRoom[room.id] || [];
    const effectiveStaff =
      staffList.length > 0 ? staffList.length : room.staffCount || 0;
    const capacity = effectiveStaff * (room.maxPerStaff || 4);
    const ratioOk = present <= capacity;

    const hasLevel3 = staffList.some((s) =>
      ["Level 3+ Early Years", "EYTS / QTS"].includes(s.qualificationLevel)
    );
    const otherStaff = staffList.slice(1);
    const qualifiedOthers = otherStaff.filter((s) =>
      [
        "Level 2 Early Years",
        "Level 3+ Early Years",
        "EYTS / QTS",
      ].includes(s.qualificationLevel)
    );
    const halfLevel2Ok =
      otherStaff.length === 0 ||
      qualifiedOthers.length >= Math.ceil(otherStaff.length / 2);

    const qualOk = staffList.length === 0 ? true : hasLevel3 && halfLevel2Ok;
    return {
      ratioOk,
      qualOk,
      effectiveStaff,
      capacity,
      summary: !ratioOk
        ? `Over Ratio (${present}/${capacity})`
        : !qualOk
        ? "Needs Level 3 / 50% Level 2"
        : `Compliant (${present}/${capacity}) ✓`,
    };
  }

  function computeGranularRetention(child) {
    const hasSendOrSafeguarding =
      ilpPlans.some((p) => p.childId === child.id) ||
      accidentReports.some((a) => a.childId === child.id);
    const targetYears = hasSendOrSafeguarding ? 25 : 21;
    try {
      const dob = new Date(child.dob || "2024-01-15");
      const target = new Date(
        dob.getFullYear() + targetYears,
        dob.getMonth(),
        dob.getDate()
      );
      return {
        dateIso: target.toISOString().slice(0, 10),
        ageYears: targetYears,
      };
    } catch {
      return {
        dateIso: targetYears === 25 ? "2051-01-01" : "2047-01-01",
        ageYears: targetYears,
      };
    }
  }

  function getChildSendSummary(childId) {
    const obs = childObservations.filter((o) => o.childId === childId);
    const plans = ilpPlans.filter((p) => p.childId === childId);
    const provs = provisions.filter((p) => p.childId === childId);
    return {
      observations: obs,
      observationsCount: obs.length,
      ilpPlans: plans,
      ilpPlansCount: plans.length,
      provisionCount: provs.length,
    };
  }

  function openEditChildModal(child) {
    const meta = childContactsByChildId[child.id] || {};
    setEditingChild(child);
    setEditFirstName(child.firstName || "");
    setEditLastName(child.lastName || "");
    setEditDob(child.dob || "2024-05-10");
    setEditRoomId(child.roomId || "r-toddler");
    setEditAllergies(child.allergies || "None");
    setEditFundingCode(child.fundingCode || "Pending");
    setEditPickupPin(child.pickupPin || "");
    setEditContact1(meta.contact1 || "");
    setEditContact2(meta.contact2 || "");
    setEditContact3(meta.contact3 || "");
    setEditExpectedDays(
      Array.isArray(meta.expectedDays) && meta.expectedDays.length > 0
        ? meta.expectedDays
        : ["Mon", "Tue", "Wed", "Thu", "Fri"]
    );
    setEditEyppEligible(Boolean(meta.eyppEligible));
    setEditDafEligible(Boolean(meta.dafEligible));
  }

  async function handleAddChild(e) {
    e.preventDefault();
    if (!newFirstName.trim() || !newLastName.trim()) return;
    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    const newChild = {
      id: `c-${Date.now()}`,
      firstName: newFirstName.trim(),
      lastName: newLastName.trim(),
      dob: newDob || "2024-05-10",
      roomId: newRoomId,
      keyPerson: currentUser?.name || "Emma Lee",
      allergies: newAllergies.trim() || "None",
      fundingCode: newFundingCode.trim() || "Pending",
      pickupPin: generatedPin,
      isArchived: false,
      leaverDate: null,
      retentionUntilDate: null,
    };

    const nextRoster = [newChild, ...childrenRoster];
    const nextChecked = [...checkedInChildIds, newChild.id];
    setChildrenRoster(nextRoster);
    setCheckedInChildIds(nextChecked);
    setChildContactsByChildId((prev) => ({
      ...prev,
      [newChild.id]: {
        contact1: newContact1.trim(),
        contact2: newContact2.trim(),
        contact3: newContact3.trim(),
        expectedDays:
          newExpectedDays.length > 0
            ? newExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
        eyppEligible: newEyppEligible,
        dafEligible: newDafEligible,
      },
    }));
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        nextRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );

    setRevealedInitialPin({
      childName: `${newChild.firstName} ${newChild.lastName}`,
      pin: generatedPin,
    });
    setShowInitialPinDigits(false);

    const childSync = await persistSupabaseRecord(
      "/rest/v1/children",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          first_name: newChild.firstName,
          last_name: newChild.lastName,
          dob: newChild.dob,
          room_id: newChild.roomId,
          key_person: newChild.keyPerson,
          allergies: newChild.allergies,
          funding_code: newChild.fundingCode,
          pickup_pin: newChild.pickupPin,
          is_archived: false,
        }),
      },
      "Child enrolment"
    );

    setNewFirstName("");
    setNewLastName("");
    setNewAllergies("None");
    setNewFundingCode("Pending");
    setNewContact1("");
    setNewContact2("");
    setNewContact3("");
    setNewEyppEligible(false);
    setNewDafEligible(false);
    setShowEnrolForm(false);

    if (!childSync.error) {
      setStatusBanner(
        `Enrolled & signed in ${newChild.firstName} ${newChild.lastName}${
          childSync.persisted ? " (synced to Supabase)" : ""
        }. Use the one-time reveal bar below to share their initial Collection PIN.`
      );
    }
    await appendAudit(
      "Child Enrolment & Contacts",
      `Enrolled ${newChild.firstName} ${newChild.lastName} with emergency contacts & attendance schedule`,
      "EYFS Safeguarding & Welfare — Child Information Record"
    );
  }

  async function handleChildCheckIn(child) {
    if (checkedInChildIds.includes(child.id)) return;
    const nextChecked = [...checkedInChildIds, child.id];
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        childrenRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          log_type: "Attendance Register",
          note: `${child.firstName} ${child.lastName} Checked In`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "Attendance check-in"
    );
    if (!sync.error) {
      setStatusBanner(
        `${child.firstName} ${child.lastName} signed in on live register${
          sync.persisted ? " & Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Attendance Register",
      `${child.firstName} ${child.lastName} signed in`,
      "EYFS Daily Attendance & Fire Register"
    );
  }

  async function handleConfirmPinSignOut(e) {
    e.preventDefault();
    if (!pinSignOutChild) return;
    if (pinVerifyInput.trim() !== pinSignOutChild.pickupPin) {
      setPinVerifyError(
        "Incorrect Collection PIN. Verify with authorised collector."
      );
      return;
    }
    const nextChecked = checkedInChildIds.filter(
      (id) => id !== pinSignOutChild.id
    );
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        childrenRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: pinSignOutChild.id,
          log_type: "Attendance Register",
          note: `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} Checked Out (PIN Verified)`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "PIN sign-out"
    );
    if (!sync.error) {
      setStatusBanner(
        `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} signed out via verified Collection PIN${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Collection Handover",
      `${pinSignOutChild.firstName} ${pinSignOutChild.lastName} signed out with verified guardian PIN`,
      "EYFS Safeguarding Handover"
    );
    setPinSignOutChild(null);
    setPinVerifyInput("");
    setPinVerifyError("");
  }

  async function handleLogUnexplainedAbsenceContact(child) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const meta = childContactsByChildId[child.id] || {};
    const entry = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: "Unexplained Absence Follow-Up",
      note: `Contact attempt logged at ${timeStr} (${
        meta.contact1 || "Primary contact"
      }).`,
      time: timeStr,
      by: currentUser?.name || "Staff",
    };
    setDailyLogs((prev) => [entry, ...prev]);
    await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          log_type: entry.type,
          note: entry.note,
          recorded_by: entry.by,
        }),
      },
      "Absence contact attempt"
    );
    setStatusBanner(
      `Logged absence contact attempt for ${child.firstName} ${child.lastName} at ${timeStr}.`
    );
    await appendAudit(
      "Unexplained Absence Follow-Up",
      `Contact attempt logged for ${child.firstName} ${child.lastName} at ${timeStr}`,
      "EYFS Safeguarding — Unexplained Absence Procedure"
    );
  }

  async function handleSaveEditedChild(e) {
    e.preventDefault();
    if (!editingChild) return;
    const updatedRoster = childrenRoster.map((c) =>
      c.id === editingChild.id
        ? {
            ...c,
            firstName: editFirstName.trim(),
            lastName: editLastName.trim(),
            dob: editDob,
            roomId: editRoomId,
            allergies: editAllergies.trim() || "None",
            fundingCode: editFundingCode.trim() || "Pending",
            pickupPin: editPickupPin.trim() || c.pickupPin,
          }
        : c
    );
    setChildrenRoster(updatedRoster);
    setChildContactsByChildId((prev) => ({
      ...prev,
      [editingChild.id]: {
        contact1: editContact1.trim(),
        contact2: editContact2.trim(),
        contact3: editContact3.trim(),
        expectedDays:
          editExpectedDays.length > 0
            ? editExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
        eyppEligible: editEyppEligible,
        dafEligible: editDafEligible,
      },
    }));
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        updatedRoster.filter((c) => !c.isArchived),
        checkedInChildIds,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${encodeURIComponent(editingChild.id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          first_name: editFirstName.trim(),
          last_name: editLastName.trim(),
          dob: editDob,
          room_id: editRoomId,
          allergies: editAllergies.trim() || "None",
          funding_code: editFundingCode.trim() || "Pending",
          pickup_pin: editPickupPin.trim() || editingChild.pickupPin,
        }),
      },
      "Child profile update"
    );
    setEditingChild(null);
    if (!sync.error) {
      setStatusBanner(
        `Updated profile & emergency contacts for ${editFirstName.trim()} ${editLastName.trim()}${
          sync.persisted ? " (synced to Supabase)" : ""
        }.`
      );
    }
    await appendAudit(
      "Child Profile Edit",
      `Updated profile & emergency contacts for ${editFirstName.trim()} ${editLastName.trim()}`,
      "EYFS Child Information Record"
    );
  }

  async function handleArchiveChildLeaver(child) {
    if (!child || child.isArchived) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const retentionPlan = computeGranularRetention(child);
    const nextRoster = childrenRoster.map((c) =>
      c.id === child.id
        ? {
            ...c,
            isArchived: true,
            leaverDate: todayIso,
            retentionUntilDate: retentionPlan.dateIso,
          }
        : c
    );
    const nextChecked = checkedInChildIds.filter((id) => id !== child.id);
    setChildrenRoster(nextRoster);
    setCheckedInChildIds(nextChecked);
    setRooms((prev) =>
      recomputeRoomHeadcounts(
        nextRoster.filter((c) => !c.isArchived),
        nextChecked,
        prev
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${encodeURIComponent(child.id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          is_archived: true,
          leaver_date: todayIso,
          retention_until_date: retentionPlan.dateIso,
        }),
      },
      "Child archive lock"
    );
    if (!sync.error) {
      setStatusBanner(
        `${child.firstName} ${child.lastName} archived under UK GDPR Storage Limitation until ${retentionPlan.dateIso} (Age ${retentionPlan.ageYears})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "UK GDPR Retention Lock",
      `Archived ${child.firstName} ${child.lastName} until ${retentionPlan.dateIso} (Age ${retentionPlan.ageYears})`,
      "UK GDPR Art. 5(1)(e) Storage Limitation"
    );
  }

  async function handleAddDailyLog(e) {
    e.preventDefault();
    if (!newLogNote.trim() || !newLogChildId) return;
    const child = childrenRoster.find((c) => c.id === newLogChildId);
    const childName = child ? `${child.firstName} ${child.lastName}` : "Child";
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const noteText = newLogNote.trim();
    setDailyLogs((prev) => [
      {
        id: `dl-${Date.now()}`,
        childId: newLogChildId,
        childName,
        type: newLogType,
        note: noteText,
        time: timeStr,
        by: currentUser?.name || "Practitioner",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newLogChildId,
          log_type: newLogType,
          note: noteText,
          recorded_by: currentUser?.name || "Practitioner",
        }),
      },
      "Floor care log"
    );
    setNewLogNote("");
    if (!sync.error) {
      setStatusBanner(
        `Logged ${newLogType} for ${childName}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Care & Floor Log",
      `Logged ${newLogType} for ${childName}`,
      "EYFS Daily Care Record"
    );
  }

  async function handleStartSaferSleep(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === newSleepChildId);
    if (!child) return;
    const ageMonths = calculateAgeInMonths(child.dob);
    if (ageMonths !== null && ageMonths < 6 && !newSleepUnder6SameRoomConfirmed) {
      setStatusBanner(
        "EYFS Sept 2026 Rule: Confirm an adult will remain in the same room for babies under 6 months."
      );
      return;
    }
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const summary = `${newSleepPosition} · ${
      newSleepBreathingOk ? "Breathing Regular" : "Breathing Flagged"
    } · ${
      newSleepHeadUncovered ? "Head Uncovered" : "Head Check"
    } · ${newSleepTempC}°C${
      ageMonths !== null && ageMonths < 6 ? " · Adult in Same Room (<6m)" : ""
    }`;
    const cotIdentifier = `${newSleepCotType} · ${newSleepCotLabel || "Cot"}`;

    setSleepLogs((prev) => [
      {
        id: `slp-${Date.now()}`,
        childId: child.id,
        childLabel: `${child.firstName} ${child.lastName}`,
        cotIdentifier,
        checkedAt: timeStr,
        startedAt: timeStr,
        endedAt: null,
        sleepPosition: summary,
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/sleep_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          cot_identifier: cotIdentifier,
          checked_at: timeStr,
          sleep_position: summary,
        }),
      },
      "Safer Sleep log"
    );
    if (!sync.error) {
      setStatusBanner(
        `Started Safer Sleep session for ${child.firstName} ${child.lastName} (${newSleepCotType})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Safer Sleep (EYFS Sept 2026)",
      `Started sleep for ${child.firstName} ${child.lastName} in ${newSleepCotType}: ${summary}`,
      "EYFS Statutory Framework Para 3.86 (1 Sept 2026)"
    );
  }

  function handleEndSaferSleep(sleepId) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const target = sleepLogs.find((s) => s.id === sleepId);
    setSleepLogs((prev) =>
      prev.map((s) => (s.id === sleepId ? { ...s, endedAt: timeStr } : s))
    );
    if (target) {
      setStatusBanner(
        `Ended sleep session for ${target.childLabel} at ${timeStr}.`
      );
      appendAudit(
        "Safer Sleep (EYFS Sept 2026)",
        `Ended sleep session for ${target.childLabel} at ${timeStr}`,
        "EYFS Statutory Framework Para 3.86"
      );
    }
  }

  async function handleLogAccident(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === accChildId);
    if (!child || !accTime.trim() || !accLocation.trim() || !accSummary.trim()) {
      setStatusBanner(
        "Enter exact time, exact location, and injury details (no pre-filled defaults)."
      );
      return;
    }
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 14);
    const deadlineIso = deadlineDate.toISOString().slice(0, 10);

    const rec = {
      id: `acc-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      time: accTime.trim(),
      location: accLocation.trim(),
      summary: accSummary.trim(),
      firstAid: accFirstAid.trim() || "Cold compress & comfort",
      isSeriousOfsted: accIsSeriousOfsted,
      ofstedDeadlineIso: accIsSeriousOfsted ? deadlineIso : null,
      ofstedNotifiedAt: null,
    };
    setAccidentReports((prev) => [rec, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/accident_reports",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: rec.childId,
          incident_time: rec.time,
          location: rec.location,
          summary: rec.summary,
          first_aid: rec.firstAid,
          is_serious_ofsted: rec.isSeriousOfsted,
          ofsted_deadline_iso: rec.ofstedDeadlineIso,
        }),
      },
      "Accident report"
    );
    setAccTime("");
    setAccLocation("");
    setAccSummary("");
    setAccFirstAid("");
    setAccIsSeriousOfsted(false);
    if (!sync.error) {
      setStatusBanner(
        accIsSeriousOfsted
          ? `Serious incident logged for ${rec.childName} — Ofsted 14-day notification deadline: ${deadlineIso}${
              sync.persisted ? " (synced to Supabase)" : ""
            }.`
          : `Accident logged for ${rec.childName} & guardian notified${
              sync.persisted ? " (synced to Supabase)" : ""
            }.`
      );
    }
    await appendAudit(
      accIsSeriousOfsted
        ? "Serious Incident (Ofsted 14-Day Duty)"
        : "Accident & First Aid",
      `Logged incident for ${rec.childName} at ${rec.location} (${rec.time})`,
      "EYFS Accident Record & Ofsted 14-Day Serious Incident Duty"
    );
  }

  function handleMarkOfstedNotified(accId) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const target = accidentReports.find((a) => a.id === accId);
    setAccidentReports((prev) =>
      prev.map((a) =>
        a.id === accId ? { ...a, ofstedNotifiedAt: todayIso } : a
      )
    );
    if (target) {
      setStatusBanner(
        `Marked Ofsted notification completed on ${todayIso} for ${target.childName}.`
      );
      appendAudit(
        "Ofsted 14-Day Notification",
        `Recorded Ofsted notification on ${todayIso} for ${target.childName}`,
        "EYFS Serious Incident Notification Duty"
      );
    }
  }

  async function handleSaveMedicationConsent(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === consentChildId);
    if (
      !child ||
      !consentMedName.trim() ||
      !consentDose.trim() ||
      !consentReason.trim() ||
      !consentParentSig.trim()
    ) {
      return;
    }
    const newConsent = {
      id: `mc-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      medicationName: consentMedName.trim(),
      authorisedDose: consentDose.trim(),
      reason: consentReason.trim(),
      startDate: consentStartDate,
      endDate: consentEndDate,
      parentSignature: consentParentSig.trim(),
    };
    setMedicationConsents((prev) => [newConsent, ...prev]);
    setMarChildId(child.id);
    setMarSelectedConsentId(newConsent.id);
    const sync = await persistSupabaseRecord(
      "/rest/v1/daily_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newConsent.childId,
          log_type: "Medication Consent",
          note: `${newConsent.medicationName} (${newConsent.authorisedDose}) — Reason: ${newConsent.reason} (${newConsent.startDate} to ${newConsent.endDate}) — Signed: ${newConsent.parentSignature}`,
          recorded_by: currentUser?.name || "Staff",
        }),
      },
      "Medication consent"
    );
    setConsentMedName("");
    setConsentDose("");
    setConsentReason("");
    setConsentParentSig("");
    if (!sync.error) {
      setStatusBanner(
        `Recorded written parental consent for ${newConsent.childName} (${newConsent.medicationName})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Written Parental Medication Consent",
      `Recorded written consent signed by ${newConsent.parentSignature} for ${newConsent.childName} (${newConsent.medicationName})`,
      "EYFS Statutory Framework Para 3.55 — Prior Written Permission"
    );
  }

  async function handleLogMarDose(e) {
    e.preventDefault();
    if (isSavingMarDose) return;
    const consent = medicationConsents.find(
      (mc) => mc.id === marSelectedConsentId && mc.childId === marChildId
    );
    if (!consent || !marTimeGiven.trim()) {
      setStatusBanner(
        "Select a valid written parental consent record and enter exact time given."
      );
      return;
    }
    setIsSavingMarDose(true);
    try {
      const entry = {
        id: `mar-${Date.now()}`,
        childId: consent.childId,
        childName: consent.childName,
        medicationName: consent.medicationName,
        dose: consent.authorisedDose,
        timeGiven: marTimeGiven.trim(),
        witness: marWitnessName.trim() || "Optional (Not required)",
        parentSignature: consent.parentSignature,
        parentInformedAt: null,
      };
      setMedicationLogs((prev) => [entry, ...prev]);
      const sync = await persistSupabaseRecord(
        "/rest/v1/medication_logs",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: entry.childId,
            medication_name: entry.medicationName,
            dosage: `${entry.dose} at ${entry.timeGiven} (Consent: ${entry.parentSignature})`,
            administered_by: currentUser?.name || "Staff",
            witnessed_by: entry.witness,
          }),
        },
        "MAR dose"
      );
      setMarTimeGiven("");
      setMarWitnessName("");
      if (!sync.error) {
        setStatusBanner(
          `Logged ${entry.medicationName} (${entry.dose}) for ${entry.childName} at ${entry.timeGiven}${
            sync.persisted ? " & synced to Supabase" : ""
          }. Remember to mark parent informed today.`
        );
      }
      await appendAudit(
        "Medication Administration (MAR)",
        `Administered ${entry.medicationName} (${entry.dose}) to ${entry.childName} at ${entry.timeGiven}`,
        "EYFS Statutory Framework Para 3.56 — Written MAR & Same-Day Parent Notice"
      );
    } finally {
      setIsSavingMarDose(false);
    }
  }

  function handleMarkMarParentInformed(marId) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const target = medicationLogs.find((m) => m.id === marId);
    setMedicationLogs((prev) =>
      prev.map((m) => (m.id === marId ? { ...m, parentInformedAt: timeStr } : m))
    );
    if (target) {
      setStatusBanner(
        `Recorded same-day parent notification at ${timeStr} for ${target.childName}.`
      );
      appendAudit(
        "Same-Day Parent MAR Notification",
        `Informed parent at ${timeStr} regarding ${target.medicationName} for ${target.childName}`,
        "EYFS Statutory Framework Para 3.56"
      );
    }
  }

  async function handleAddObservation(e) {
    e.preventDefault();
    if (!obsWhatCanDo.trim()) return;
    const child = childrenRoster.find((c) => c.id === obsChildId);
    const whatCanDoText = obsWhatCanDo.trim();
    const nextStepsText = obsNextSteps.trim() || "Continue scaffolded play";
    setChildObservations((prev) => [
      {
        id: `obs-${Date.now()}`,
        childId: obsChildId,
        frameworkUsed: "EYFS 2026",
        developmentalArea: obsArea,
        sendArea: null,
        whatChildCanDo: whatCanDoText,
        findingDifficult: "",
        nextSteps: nextStepsText,
        parentCarerContribution: "",
        createdAt: "Today",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: obsChildId,
          framework_used: "EYFS 2026",
          developmental_area: obsArea,
          what_child_can_do: whatCanDoText,
          next_steps: nextStepsText,
        }),
      },
      "Observation"
    );
    setObsWhatCanDo("");
    setObsNextSteps("");
    if (!sync.error) {
      setStatusBanner(
        `Saved observation for ${child?.firstName || "child"} (${obsArea})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "EYFS Observation",
      `Logged ${obsArea} observation for ${child?.firstName} ${child?.lastName}`,
      "EYFS Assessment & SEND Early Identification"
    );
  }

  async function handleAddIlp(e) {
    e.preventDefault();
    if (!ilpTargets.trim()) return;
    const child = childrenRoster.find((c) => c.id === ilpChildId);
    const targetText = ilpTargets.trim();
    setIlpPlans((prev) => [
      {
        id: `ilp-${Date.now()}`,
        childId: ilpChildId,
        areaOfNeed: ilpAreaOfNeed,
        apdrStage: "Plan",
        targets: targetText,
        reviewDate: "2027-02-15",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/ilp_plans",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: ilpChildId,
          area_of_need: ilpAreaOfNeed,
          apdr_stage: "Plan",
          targets: targetText,
          review_date: "2027-02-15",
        }),
      },
      "SEND ILP"
    );
    setIlpTargets("");
    if (!sync.error) {
      setStatusBanner(
        `Added APDR Individual Learning Plan for ${child?.firstName || "child"}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "SEND APDR Plan",
      `Created ILP (${ilpAreaOfNeed}) for ${child?.firstName} ${child?.lastName}`,
      "SEND Code of Practice — Graduated Approach"
    );
  }

  async function handleAddProvision(e) {
    e.preventDefault();
    if (!provIntervention.trim()) return;
    const child = childrenRoster.find((c) => c.id === provChildId);
    const cost = Math.max(0, Number(provCost) || 0);
    const interventionText = provIntervention.trim();
    setProvisions((prev) => [
      {
        id: `prov-${Date.now()}`,
        childId: provChildId,
        childName: child ? `${child.firstName} ${child.lastName}` : "Child",
        stream: "EYPP (£1.15/hr) / DAF (£975/yr)",
        intervention: interventionText,
        costAllocated: cost,
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/provision_records",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: provChildId,
          stream: "EYPP (£1.15/hr) / DAF (£975/yr)",
          intervention: interventionText,
          cost_allocated: cost,
        }),
      },
      "Costed provision"
    );
    setProvIntervention("");
    if (!sync.error) {
      setStatusBanner(
        `Recorded costed SEND/EYPP provision (${currency}${cost.toFixed(2)})${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Costed Provision (EYPP / DAF)",
      `Recorded ${interventionText} (${currency}${cost.toFixed(2)}) for ${
        child ? `${child.firstName} ${child.lastName}` : "child"
      }`,
      "SEND Graduated Response & EYPP/DAF Accountability"
    );
  }

  async function handleSaveTwoYearCheck(e) {
    e.preventDefault();
    if (
      !twoYearChildId ||
      !twoYearCommSummary.trim() ||
      !twoYearPsedSummary.trim() ||
      !twoYearPhysSummary.trim()
    ) {
      return;
    }
    const targetChild = childrenRoster.find((c) => c.id === twoYearChildId);
    const childName = targetChild
      ? `${targetChild.firstName} ${targetChild.lastName}`
      : "Child";
    const combinedSummary = `C&L: ${twoYearCommSummary.trim()} | PSED: ${twoYearPsedSummary.trim()} | Physical: ${twoYearPhysSummary.trim()}`;
    const hvLink = twoYearHvReviewDate
      ? `Health Visitor Integrated Review: ${twoYearHvReviewDate}`
      : "Health Visitor Integrated Review: To be scheduled";

    setTwoYearChecks((prev) => [
      {
        id: `obs-2yr-${Date.now()}`,
        childId: twoYearChildId,
        childName,
        primeSummary: combinedSummary,
        hvLink,
        createdAt: "Today",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: twoYearChildId,
          framework_used: "EYFS 2026 — Progress Check at Age Two",
          developmental_area: "Prime Areas (C&L, PSED, Physical)",
          what_child_can_do: combinedSummary,
          next_steps: hvLink,
        }),
      },
      "Progress Check at Age Two"
    );
    setTwoYearCommSummary("");
    setTwoYearPsedSummary("");
    setTwoYearPhysSummary("");
    if (!sync.error) {
      setStatusBanner(
        `Saved EYFS Statutory Progress Check at Age Two for ${childName}${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Progress Check at Age Two",
      `Completed 2-year Prime Areas summary for ${childName}`,
      "EYFS Statutory Framework — Progress Check at Age Two"
    );
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!newMessageText.trim()) return;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const text = newMessageText.trim();
    const senderName = currentUser?.name || "Staff";
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderName,
        time: timeStr,
        text,
      },
    ]);
    await persistSupabaseRecord(
      "/rest/v1/messages",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          sender_name: senderName,
          message_text: text,
        }),
      },
      "Family message"
    );
    setNewMessageText("");
  }

  async function handleCreateInvoice(e) {
    e.preventDefault();
    if (!newInvFamily.trim()) return;
    const fundedHrs = Math.max(0, Number(newInvFundedHours) || 0);
    const privateFee = Math.max(0, Number(newInvPrivateHoursCharge) || 0);
    const foodFee = Math.max(0, Number(newInvFoodCharge) || 0);
    const consumablesFee = Math.max(0, Number(newInvConsumablesCharge) || 0);
    const tfc = Math.max(0, Number(newInvTfc) || 0);
    const gross = privateFee + foodFee + consumablesFee;
    const netDue = Math.max(0, gross - tfc);
    const invNum =
      newInvNumber.trim() || `INV-${Math.floor(10000 + Math.random() * 90000)}`;
    const itemisedLabel = `${newInvFamily.trim()} [${fundedHrs} funded hrs = ${currency}0.00 | Private: ${currency}${privateFee.toFixed(
      2
    )} | Food: ${currency}${foodFee.toFixed(
      2
    )} | Consumables: ${currency}${consumablesFee.toFixed(2)}]`;

    setInvoices((prev) => [
      {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNum,
        familyLabel: itemisedLabel,
        grossFee: gross,
        fundedDeduction: 0,
        tfcCredit: tfc,
        netDue,
        status: "Issued",
      },
      ...prev,
    ]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/invoices",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          invoice_number: invNum,
          family_label: itemisedLabel,
          gross_fee: gross,
          funded_deduction: 0,
          tfc_credit: tfc,
          net_due: netDue,
          status: "Issued",
        }),
      },
      "Itemised invoice"
    );
    setNewInvNumber("");
    setNewInvFamily("");
    setNewInvFundedHours("60");
    setNewInvPrivateHoursCharge("0");
    setNewInvFoodCharge("0");
    setNewInvConsumablesCharge("0");
    setNewInvTfc("0");
    if (!sync.error) {
      setStatusBanner(
        `Issued itemised invoice ${invNum} (${fundedHrs} funded hrs = ${currency}0.00)${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Itemised Funded Billing",
      `Issued itemised invoice ${invNum} (${fundedHrs} funded hrs = ${currency}0.00)`,
      "DfE Early Years Entitlement Operational Guidance 2026–27"
    );
  }

  function handleMarkInvoicePaid(invId) {
    setInvoices((prev) =>
      prev.map((i) => (i.id === invId ? { ...i, status: "Paid" } : i))
    );
    setStatusBanner("Invoice marked Paid ✓");
  }

  function handleGenerateFridayDigest(e) {
    e.preventDefault();
    setDigestGenerating(true);
    const child = childrenRoster.find((c) => c.id === digestChildId);
    const first = child?.firstName || "Your child";
    setTimeout(() => {
      setDigestDraft(
        `Weekly Summary for ${first} (${digestLanguage.toUpperCase()}): ${first} enjoyed sensory water play, practiced turn-taking with friends, and built confidence using visual prompts during group transitions.`
      );
      setDigestGenerating(false);
    }, 200);
  }

  function handleSendDigestToParentFeed() {
    if (!digestDraft.trim()) return;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-dig-${Date.now()}`,
        senderName: `${currentUser?.name || "Key Person"} (Friday Digest)`,
        time: timeStr,
        text: digestDraft.trim(),
      },
    ]);
    setDigestDraft("");
    setStatusBanner("Approved Friday Family Digest posted to Parent Feed ✓");
  }

  function handleRequestExtraSession(e) {
    e.preventDefault();
    if (!newExtraSessionLabel.trim()) return;
    const targetChild = guardianChildren[0] || activeChildrenRoster[0];
    const label = newExtraSessionLabel.trim();
    const req = {
      id: `er-${Date.now()}`,
      childName: targetChild
        ? `${targetChild.firstName} ${targetChild.lastName}`
        : "Child",
      requestedSession: label,
      fee: 55,
      status: "Pending",
    };
    setExtraRequests((prev) => [req, ...prev]);
    setNewExtraSessionLabel("");
    setStatusBanner(`Requested extra session (${label}) for manager review.`);
    appendAudit(
      "Extra Sessions",
      `Requested extra session (${label}) for ${req.childName}`,
      "EYFS Flexible & Additional Session Records"
    );
  }

  async function handleApproveExtraSession(reqId) {
    setExtraRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: "Approved & Billed" } : r
      )
    );
    const sync = await persistSupabaseRecord(
      `/rest/v1/extra_session_requests?id=eq.${encodeURIComponent(reqId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "Approved & Billed" }),
      },
      "Extra session approval"
    );
    setStatusBanner(
      `Extra session approved & scheduled${sync.persisted ? " in Supabase" : ""} ✓`
    );
    await appendAudit(
      "Extra Sessions",
      `Approved extra session request ${reqId}`,
      "EYFS Flexible & Additional Session Records"
    );
  }

  function handleGuardianRotatePin(e, childId) {
    e.preventDefault();
    const cleanPin = guardianNewPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      setStatusBanner("Enter a 4-digit numeric Collection PIN.");
      return;
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, pickupPin: cleanPin } : c))
    );
    setGuardianNewPin("");
    setStatusBanner("Updated 4-digit Collection PIN ✓");
    appendAudit(
      "Collection PIN Update",
      `Guardian rotated Collection PIN for child ${childId}`,
      "Safeguarding Handover Security"
    );
  }

  function handlePostBankShift(e) {
    e.preventDefault();
    if (!newShiftWindow.trim()) return;
    const rate = Math.max(0, Number(newShiftRate) || 14.5);
    const shift = {
      id: `bs-${Date.now()}`,
      roomName: newShiftRoom.trim() || "Little Acorns (0–2s)",
      shiftWindow: newShiftWindow.trim(),
      hourlyRate: rate,
      status: "Open",
    };
    setBankShifts((prev) => [shift, ...prev]);
    setNewShiftWindow("");
    setStatusBanner(
      `Published bank cover shift for ${shift.roomName} (${shift.shiftWindow}).`
    );
    appendAudit(
      "Bank Staff Cover",
      `Posted bank shift for ${shift.roomName} (${shift.shiftWindow})`,
      "EYFS Staffing & Ratio Cover"
    );
  }

  function handleAcceptBankShift(shiftId) {
    setBankShifts((prev) =>
      prev.map((s) => (s.id === shiftId ? { ...s, status: "Accepted" } : s))
    );
    setStatusBanner("Bank cover shift accepted ✓");
    appendAudit(
      "Bank Staff Cover",
      `Accepted bank shift ${shiftId}`,
      "EYFS Staffing & Ratio Cover"
    );
  }

  async function handleSaveSafeguardingRecord(e) {
    e.preventDefault();
    if (!sgInitials.trim() || !sgNote.trim()) return;
    const rec = {
      id: `sg-${Date.now()}`,
      category: sgRecordCategory,
      initials: sgInitials.trim(),
      zone: sgZone.trim() || "N/A",
      allegationSubject: sgAllegationSubject.trim(),
      ofstedNotifiedDate: sgOfstedNotifiedDate,
      note: sgNote.trim(),
      recordedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    setSafeguardingRecords((prev) => [rec, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/safeguarding_records",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          category: rec.category,
          child_initials: rec.initials,
          injury_zone: rec.zone,
          allegation_subject: rec.allegationSubject || null,
          ofsted_notified_date: rec.ofstedNotifiedDate || null,
          chronology_note: rec.note,
        }),
      },
      "DSL Safeguarding Vault record"
    );
    setSgInitials("");
    setSgZone("");
    setSgAllegationSubject("");
    setSgOfstedNotifiedDate("");
    setSgNote("");
    if (!sync.error) {
      setStatusBanner(
        (sgRecordCategory === "staff_allegation_2026"
          ? "Saved Sept 2026 Allegation of Harm record to restricted DSL Vault."
          : "Saved restricted Child Welfare record to DSL Vault.") +
          (sync.persisted ? " (Synced to Supabase)" : "")
      );
    }
    await appendAudit(
      "DSL Safeguarding Vault",
      `Recorded restricted ${
        sgRecordCategory === "staff_allegation_2026"
          ? "Staff/Volunteer Allegation of Harm (2026)"
          : "Child Welfare"
      } entry for ${rec.initials}`,
      "Working Together & EYFS Sept 2026 Safeguarding Duty"
    );
  }

  async function handleAddScrEntry(e) {
    e.preventDefault();
    if (!newScrStaffName.trim() || !newScrRole.trim() || !newScrVettingRef.trim()) {
      return;
    }
    const cleared =
      newScrRefsChecked && newScrBarredListChecked && newScrRtwChecked;
    const entry = {
      id: `scr-${Date.now()}`,
      staffName: newScrStaffName.trim(),
      staffRole: newScrRole.trim(),
      personType: newScrPersonType,
      qualificationLevel: newScrQualification,
      vettingRef: newScrVettingRef.trim(),
      dbsIssueDate: newScrDbsDate,
      clearedToStart: cleared,
      pfaExpiry: newScrPfaExpiry,
      sgExpiry: newScrSgExpiry,
    };
    setScrEntries((prev) => [entry, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/scr_entries",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: entry.staffName,
          staff_role: entry.staffRole,
          person_type: entry.personType,
          qualification_level: entry.qualificationLevel,
          vetting_ref: entry.vettingRef,
          dbs_issue_date: entry.dbsIssueDate,
          cleared_to_start: entry.clearedToStart,
          pfa_expiry: entry.pfaExpiry,
          sg_expiry: entry.sgExpiry,
        }),
      },
      "SCR vetting entry"
    );
    setNewScrStaffName("");
    setNewScrRole("");
    setNewScrVettingRef("");
    if (!sync.error) {
      setStatusBanner(
        `Added ${entry.staffName} (${entry.personType}) to Single Central Record${
          sync.persisted ? " & synced to Supabase" : ""
        }.`
      );
    }
    await appendAudit(
      "Safer Recruitment SCR",
      `Added ${entry.staffName} (${entry.personType}, ${entry.qualificationLevel}) to SCR`,
      "EYFS Safer Recruitment & 1 Sept 2026 Volunteer Enhanced DBS Rules"
    );
  }

  function handleExportCsvPack() {
    const rows = [
      ["Child", "DOB", "Allergies", "Funding Code", "EYPP", "DAF", "Status"],
      ...childrenRoster.map((c) => {
        const meta = childContactsByChildId[c.id] || {};
        return [
          `${c.firstName} ${c.lastName}`,
          c.dob,
          c.allergies,
          c.fundingCode,
          meta.eyppEligible ? "Yes (£1.15/hr)" : "No",
          meta.dafEligible ? "Yes (£975/yr)" : "No",
          c.isArchived ? `Archived until ${c.retentionUntilDate}` : "Active",
        ];
      }),
    ];
    const csv = rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ap-care-inspection-pack-${APP_VERSION}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportChildSarPack(child) {
    const meta = childContactsByChildId[child.id] || {};
    const retention = computeGranularRetention(child);
    const text = [
      `UK GDPR SUBJECT ACCESS REQUEST (SAR) PACK — ${child.firstName} ${child.lastName}`,
      `DOB: ${child.dob} | Allergies: ${child.allergies} | Funding: ${child.fundingCode}`,
      `Contacts: ${meta.contact1 || "N/A"} | ${meta.contact2 || "N/A"}`,
      `Retention Tier: Age ${retention.ageYears} (${retention.dateIso})`,
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sar-${child.firstName.toLowerCase()}-${child.lastName.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.isArchived),
    [childrenRoster]
  );

  const visibleRoster = useMemo(() => {
    const base = showArchivedLeavers
      ? childrenRoster
      : activeChildrenRoster;
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.allergies.toLowerCase().includes(q)
    );
  }, [childrenRoster, activeChildrenRoster, showArchivedLeavers, rosterSearch]);

  const todayWeekdayShort = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const d = days[new Date().getDay()];
    return WEEKDAYS_LIST.includes(d) ? d : "Tue";
  }, []);

  const expectedButAbsentChildren = useMemo(() => {
    return activeChildrenRoster.filter((c) => {
      if (checkedInChildIds.includes(c.id)) return false;
      const days = childContactsByChildId[c.id]?.expectedDays || [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
      ];
      return days.includes(todayWeekdayShort);
    });
  }, [
    activeChildrenRoster,
    checkedInChildIds,
    childContactsByChildId,
    todayWeekdayShort,
  ]);

  const selectedSleepChild = useMemo(
    () => childrenRoster.find((c) => c.id === newSleepChildId),
    [childrenRoster, newSleepChildId]
  );
  const selectedSleepChildAgeMonths = useMemo(
    () => calculateAgeInMonths(selectedSleepChild?.dob),
    [selectedSleepChild]
  );

  const validConsentsForSelectedMarChild = useMemo(
    () => medicationConsents.filter((mc) => mc.childId === marChildId),
    [medicationConsents, marChildId]
  );

  const guardianChildren = useMemo(
    () => activeChildrenRoster.slice(0, 1),
    [activeChildrenRoster]
  );

  const profChild = useMemo(
    () =>
      profileChildId
        ? childrenRoster.find((c) => c.id === profileChildId) || null
        : null,
    [profileChildId, childrenRoster]
  );

  const profStaff = useMemo(
    () =>
      profileStaffId
        ? scrEntries.find((s) => s.id === profileStaffId) || null
        : null,
    [profileStaffId, scrEntries]
  );

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-stone-100 text-stone-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-base">
                AP
              </div>
              <div>
                <h1 className="text-lg font-bold text-stone-900">
                  AP Care — Early Years &amp; SEND
                </h1>
                <p className="text-xs text-stone-500">
                  EYFS Sept 2026 · Safer Sleep · SEND APDR · DSL Vault
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
              v{APP_VERSION}
            </span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 space-y-1">
            <p className="font-bold">
              Shared-Device Zero Browser Storage (persistSession: false)
            </p>
            <p>
              No tokens or child records are ever stored in{" "}
              <code>localStorage</code> or <code>sessionStorage</code>. Sessions
              stay strictly in RAM and clear automatically on lock or reload.
            </p>
          </div>

          <form onSubmit={handleLiveSignIn} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Staff / Guardian Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="emma@oaktree-eyfs.co.uk"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>

            {loginError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-900 font-medium">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 text-xs"
            >
              {loginLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 pb-12">
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                  URN: {activeSetting.urn}
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                  v{APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Signed in as <strong>{currentUser.name}</strong> ({currentUser.role})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                isOnline
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              {isOnline ? "Online · RAM Session" : "Offline"}
            </span>
            <button
              type="button"
              onClick={handleExportCsvPack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800"
            >
              <Icon name="download" />
              Export CSV Pack
            </button>
            <button
              type="button"
              onClick={handleSignOutAndWipe}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Icon name="logout" />
              Lock &amp; Wipe
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-4 space-y-5">
        {statusBanner && (
          <div className="rounded-2xl bg-stone-900 text-white px-4 py-3 text-xs flex items-center justify-between gap-3">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-stone-300 hover:text-white font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {revealedInitialPin && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-950">
              <Icon name="lock" className="h-4 w-4 text-amber-800" />
              <span>
                New Guardian Collection PIN generated for{" "}
                <strong>{revealedInitialPin.childName}</strong>:{" "}
                <strong className="font-mono text-sm">
                  {showInitialPinDigits ? revealedInitialPin.pin : "••••"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowInitialPinDigits((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-800 text-white px-3 py-1.5 font-semibold"
              >
                {showInitialPinDigits ? (
                  <>
                    <Icon name="eyeOff" /> Hide PIN
                  </>
                ) : (
                  <>
                    <Icon name="eye" /> Reveal PIN Once
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevealedInitialPin(null);
                  setShowInitialPinDigits(false);
                }}
                className="rounded-xl border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-950"
              >
                Done &amp; Clear
              </button>
            </div>
          </div>
        )}

        <nav className="flex flex-wrap gap-2">
          {currentUser.role !== "guardian" ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("floor")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "floor"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="users" />
                Floor, Ratios &amp; Absence
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("health")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "health"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="moon" />
                Safer Sleep, Ofsted 14d &amp; MAR
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "send"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="sparkles" />
                SEND APDR, 2-Yr Check &amp; EYPP
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("family")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "family"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="message" />
                Families &amp; Itemised Invoices
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("bank_cover")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "bank_cover"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="briefcase" />
                Bank Cover
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("safeguarding")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  activeTab === "safeguarding"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Icon name="shield" />
                DSL Vault, SCR &amp; Audit
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("guardian_portal")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 text-white px-3.5 py-2 text-xs font-semibold"
            >
              <Icon name="heart" />
              Parent &amp; Guardian Portal
            </button>
          )}
        </nav>

        {/* PIN Sign-Out Modal */}
        {pinSignOutChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleConfirmPinSignOut}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-sm w-full space-y-4"
            >
              <h3 className="text-base font-bold text-stone-900">
                Verify Guardian Collection PIN
              </h3>
              <p className="text-xs text-stone-600">
                Enter the 4-digit Collection PIN for{" "}
                <strong>
                  {pinSignOutChild.firstName} {pinSignOutChild.lastName}
                </strong>{" "}
                (Demo PIN: {pinSignOutChild.pickupPin}).
              </p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pinVerifyInput}
                onChange={(e) => setPinVerifyInput(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-center font-mono text-base tracking-widest"
              />
              {pinVerifyError && (
                <p className="text-xs font-semibold text-rose-700">
                  {pinVerifyError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPinSignOutChild(null);
                    setPinVerifyInput("");
                    setPinVerifyError("");
                  }}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold"
                >
                  Verify &amp; Sign Out ✓
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Consolidated Child Profile Modal */}
        {profChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-3xl w-full space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-stone-900">
                      {profChild.firstName} {profChild.lastName}
                    </h3>
                    {calculateAgeInMonths(profChild.dob) !== null && (
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                        {calculateAgeInMonths(profChild.dob)} months old
                      </span>
                    )}
                    {childContactsByChildId[profChild.id]?.eyppEligible && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                        EYPP (£1.15/hr)
                      </span>
                    )}
                    {childContactsByChildId[profChild.id]?.dafEligible && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                        DAF (£975/yr)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    DOB: {profChild.dob} · Allergies:{" "}
                    <strong className="text-rose-800">
                      {profChild.allergies}
                    </strong>{" "}
                    · Funding Code: {profChild.fundingCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileChildId(null)}
                  className="rounded-xl border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Emergency Contacts &amp; Schedule
                  </p>
                  <p>
                    1.{" "}
                    {childContactsByChildId[profChild.id]?.contact1 ||
                      "Not recorded"}
                  </p>
                  <p>
                    2.{" "}
                    {childContactsByChildId[profChild.id]?.contact2 ||
                      "Not recorded"}
                  </p>
                  {childContactsByChildId[profChild.id]?.contact3 && (
                    <p>3. {childContactsByChildId[profChild.id]?.contact3}</p>
                  )}
                  <p className="pt-1 text-stone-600">
                    Expected Days:{" "}
                    <strong>
                      {(
                        childContactsByChildId[profChild.id]?.expectedDays || [
                          "Mon",
                          "Tue",
                          "Wed",
                          "Thu",
                          "Fri",
                        ]
                      ).join(", ")}
                    </strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Learning, SEND &amp; UK GDPR Retention
                  </p>
                  <p>
                    Observations:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).observationsCount}
                    </strong>{" "}
                    · Active ILPs:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).ilpPlansCount}
                    </strong>{" "}
                    · Provisions:{" "}
                    <strong>
                      {getChildSendSummary(profChild.id).provisionCount}
                    </strong>
                  </p>
                  <p>
                    Active MAR Consents:{" "}
                    <strong>
                      {
                        medicationConsents.filter(
                          (mc) => mc.childId === profChild.id
                        ).length
                      }
                    </strong>{" "}
                    · Safer Sleep Logs:{" "}
                    <strong>
                      {
                        sleepLogs.filter((s) => s.childId === profChild.id)
                          .length
                      }
                    </strong>
                  </p>
                  <p className="pt-1 text-stone-600">
                    Retention Tier:{" "}
                    <strong>
                      {profChild.isArchived
                        ? `Locked until ${profChild.retentionUntilDate}`
                        : `Age ${
                            computeGranularRetention(profChild).ageYears
                          } (${computeGranularRetention(profChild).dateIso})`}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-1.5">
                  <p className="font-bold text-emerald-950">
                    Written Medication Consents (MAR)
                  </p>
                  {medicationConsents.filter((mc) => mc.childId === profChild.id)
                    .length === 0 ? (
                    <p className="text-stone-500">
                      No active parental medication consents on file.
                    </p>
                  ) : (
                    medicationConsents
                      .filter((mc) => mc.childId === profChild.id)
                      .map((mc) => (
                        <div
                          key={mc.id}
                          className="rounded-lg bg-white border border-emerald-200 px-2.5 py-1.5"
                        >
                          <p className="font-semibold text-stone-900">
                            {mc.medicationName} ({mc.authorisedDose})
                          </p>
                          <p className="text-[11px] text-stone-600">
                            Signed: {mc.parentSignature} · Until {mc.endDate}
                          </p>
                        </div>
                      ))
                  )}
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-1.5">
                  <p className="font-bold text-indigo-950">
                    Recent Safer Sleep Checks
                  </p>
                  {sleepLogs.filter((s) => s.childId === profChild.id)
                    .length === 0 ? (
                    <p className="text-stone-500">
                      No Safer Sleep sessions recorded today.
                    </p>
                  ) : (
                    sleepLogs
                      .filter((s) => s.childId === profChild.id)
                      .slice(0, 4)
                      .map((sl) => (
                        <div
                          key={sl.id}
                          className="rounded-lg bg-white border border-indigo-200 px-2.5 py-1.5"
                        >
                          <p className="font-semibold text-stone-900">
                            {sl.cotIdentifier} · {sl.checkedAt}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            {sl.sleepPosition}
                          </p>
                        </div>
                      ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-stone-900">
                  Recent Care &amp; Attendance Entries (
                  {dailyLogs.filter((l) => l.childId === profChild.id).length})
                </p>
                {dailyLogs
                  .filter((l) => l.childId === profChild.id)
                  .slice(0, 6)
                  .map((l) => (
                    <div
                      key={l.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-stone-900">
                        {l.time} · {l.type}:
                      </span>{" "}
                      <span className="text-stone-700">{l.note}</span>
                    </div>
                  ))}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => {
                    setProfileChildId(null);
                    openEditChildModal(profChild);
                  }}
                  className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  Edit Profile &amp; Contacts
                </button>
                <button
                  type="button"
                  onClick={() => handleExportChildSarPack(profChild)}
                  className="rounded-xl bg-stone-900 text-white px-3.5 py-2 text-xs font-semibold hover:bg-stone-800"
                >
                  Export UK GDPR SAR Pack
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Staff Vetting & Qualification Profile Modal (4.9.2) */}
        {profStaff && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-xl w-full space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-stone-900">
                      {profStaff.staffName}
                    </h3>
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
                      {profStaff.qualificationLevel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        profStaff.clearedToStart
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {profStaff.clearedToStart
                        ? "Cleared to Start ✓"
                        : "Checks Pending"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {profStaff.staffRole} · Category: {profStaff.personType}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileStaffId(null)}
                  className="rounded-xl border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
                  <p className="font-bold text-stone-900">
                    Safer Recruitment &amp; DBS
                  </p>
                  <p>
                    DBS / Vetting Ref:{" "}
                    <strong>{profStaff.vettingRef}</strong>
                  </p>
                  <p>DBS Issue Date: {profStaff.dbsIssueDate}</p>
                  <p>
                    Room Shift:{" "}
                    <strong>
                      {rooms.find((r) =>
                        (onShiftStaffByRoom[r.id] || []).some(
                          (st) => st.id === profStaff.id
                        )
                      )?.name || "Not currently assigned to a room"}
                    </strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                  <p className="font-bold text-stone-900">
                    Statutory Training Expiry
                  </p>
                  <p>
                    Paediatric First Aid (PFA):{" "}
                    <strong>
                      {evaluateExpiryTrafficLight(profStaff.pfaExpiry).label}
                    </strong>
                  </p>
                  <p>
                    Safeguarding (SG):{" "}
                    <strong>
                      {evaluateExpiryTrafficLight(profStaff.sgExpiry).label}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setProfileStaffId(null)}
                  className="rounded-xl bg-stone-900 text-white px-4 py-2 text-xs font-semibold hover:bg-stone-800"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Child Modal */}
        {editingChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveEditedChild}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-lg w-full space-y-3 text-xs max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-base font-bold text-stone-900">
                Edit Child Profile &amp; Emergency Contacts
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  placeholder="First Name"
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  placeholder="Last Name"
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={editDob}
                  onChange={(e) => setEditDob(e.target.value)}
                  className="rounded-xl border border-stone-300 px-3 py-2"
                />
                <select
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={editAllergies}
                onChange={(e) => setEditAllergies(e.target.value)}
                placeholder="Allergies / Dietary"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact1}
                onChange={(e) => setEditContact1(e.target.value)}
                placeholder="Emergency Contact 1 (Parent/Carer & Phone)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact2}
                onChange={(e) => setEditContact2(e.target.value)}
                placeholder="Emergency Contact 2 (Alternative & Phone)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                type="text"
                value={editContact3}
                onChange={(e) => setEditContact3(e.target.value)}
                placeholder="Emergency Contact 3 (Optional)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS_LIST.map((day) => {
                  const active = editExpectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setEditExpectedDays((prev) =>
                          active
                            ? prev.filter((d) => d !== day)
                            : [...prev, day]
                        )
                      }
                      className={`rounded-lg px-2.5 py-1 font-semibold ${
                        active
                          ? "bg-stone-900 text-white"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={editEyppEligible}
                    onChange={(e) => setEditEyppEligible(e.target.checked)}
                  />
                  EYPP Eligible (£1.15/hr)
                </label>
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={editDafEligible}
                    onChange={(e) => setEditDafEligible(e.target.checked)}
                  />
                  DAF Eligible (£975/yr)
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingChild(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-700 text-white px-4 py-2 font-semibold"
                >
                  Save Changes ✓
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: FLOOR REGISTER, QUALIFICATION-AWARE RATIOS, ABSENCE FOLLOW-UP & 15-SECOND DAILY LOGS */}
        {activeTab === "floor" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((r) => {
                const status = evaluateRoomQualificationCompliance(r);
                const staffAssigned = onShiftStaffByRoom[r.id] || [];
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        {r.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          status.ratioOk && status.qualOk
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-rose-100 text-rose-900"
                        }`}
                      >
                        {status.summary}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      EYFS Ratio: <strong>{r.ratioLabel}</strong> · Staff on
                      floor: <strong>{status.effectiveStaff}</strong>
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {staffAssigned.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setProfileStaffId(st.id)}
                          className="rounded-md bg-stone-100 hover:bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700 underline decoration-stone-300"
                          title="Open Staff Vetting & Qualification Profile"
                        >
                          {st.staffName} ({st.qualificationLevel.split(" ")[0]})
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {expectedButAbsentChildren.length > 0 && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 space-y-2.5">
                <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Icon name="clock" className="h-3.5 w-3.5 text-amber-700" />
                  Expected Today ({todayWeekdayShort}) — Not Yet Signed In (
                  {expectedButAbsentChildren.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {expectedButAbsentChildren.map((child) => {
                    const meta = childContactsByChildId[child.id] || {};
                    return (
                      <div
                        key={child.id}
                        className="rounded-xl border border-amber-200 bg-white p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-stone-900">
                            {child.firstName} {child.lastName}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            C1: {meta.contact1 || "None"} · C2:{" "}
                            {meta.contact2 || "None"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleLogUnexplainedAbsenceContact(child)}
                          className="rounded-lg bg-amber-800 hover:bg-amber-900 text-white px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          Log Contact Attempt ✓
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Live Room &amp; Fire Register ({checkedInChildIds.length}{" "}
                      Signed In)
                    </h2>
                    <p className="text-xs text-stone-500">
                      Tap any child&apos;s name to open their Consolidated Child
                      Profile.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowArchivedLeavers((v) => !v)}
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700"
                    >
                      {showArchivedLeavers ? "Hide Leavers" : "Show Leavers"}
                    </button>
                    {canManageCrud && (
                      <button
                        type="button"
                        onClick={() => setShowEnrolForm((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <Icon name="plus" />
                        Enrol Child
                      </button>
                    )}
                  </div>
                </div>

                {showEnrolForm && (
                  <form
                    onSubmit={handleAddChild}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3 text-xs"
                  >
                    <p className="font-bold text-emerald-950">
                      Enrol New Child &amp; Emergency Contacts (2+ Required)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={newFirstName}
                        onChange={(e) => setNewFirstName(e.target.value)}
                        placeholder="First Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        value={newLastName}
                        onChange={(e) => setNewLastName(e.target.value)}
                        placeholder="Last Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="date"
                        required
                        value={newDob}
                        onChange={(e) => setNewDob(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={newRoomId}
                        onChange={(e) => setNewRoomId(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      >
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newAllergies}
                        onChange={(e) => setNewAllergies(e.target.value)}
                        placeholder="Allergies / Medical"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newFundingCode}
                        onChange={(e) => setNewFundingCode(e.target.value)}
                        placeholder="11-digit Funding Code"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={newContact1}
                        onChange={(e) => setNewContact1(e.target.value)}
                        placeholder="Parent/Carer Contact 1 & Tel"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        value={newContact2}
                        onChange={(e) => setNewContact2(e.target.value)}
                        placeholder="Alternative Contact 2 & Tel"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newContact3}
                        onChange={(e) => setNewContact3(e.target.value)}
                        placeholder="Emergency Contact 3 (Optional)"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-stone-700">
                          Expected Days:
                        </span>
                        {WEEKDAYS_LIST.map((day) => {
                          const active = newExpectedDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() =>
                                setNewExpectedDays((prev) =>
                                  active
                                    ? prev.filter((d) => d !== day)
                                    : [...prev, day]
                                )
                              }
                              className={`rounded-lg px-2 py-1 font-semibold ${
                                active
                                  ? "bg-stone-900 text-white"
                                  : "bg-white border border-stone-300 text-stone-700"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={newEyppEligible}
                            onChange={(e) =>
                              setNewEyppEligible(e.target.checked)
                            }
                          />
                          EYPP (£1.15/hr)
                        </label>
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={newDafEligible}
                            onChange={(e) =>
                              setNewDafEligible(e.target.checked)
                            }
                          />
                          DAF (£975/yr)
                        </label>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEnrolForm(false)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 font-semibold"
                      >
                        Save &amp; Sign In Child ✓
                      </button>
                    </div>
                  </form>
                )}

                <div className="relative">
                  <Icon
                    name="search"
                    className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-2.5"
                  />
                  <input
                    type="text"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Filter register by child name or allergy..."
                    className="w-full rounded-xl border border-stone-300 pl-8 pr-3 py-1.5 text-xs"
                  />
                </div>

                <div className="divide-y divide-stone-200">
                  {visibleRoster.map((child) => {
                    const isCheckedIn = checkedInChildIds.includes(child.id);
                    const roomName =
                      rooms.find((r) => r.id === child.roomId)?.name ||
                      "Main Room";
                    const hasAllergy =
                      child.allergies &&
                      child.allergies.toLowerCase() !== "none";
                    const contactMeta = childContactsByChildId[child.id] || {};
                    return (
                      <div
                        key={child.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setProfileChildId(child.id)}
                              className="text-sm font-semibold text-stone-900 hover:text-amber-700 underline decoration-stone-300"
                              title="Open Consolidated Child Profile"
                            >
                              {child.firstName} {child.lastName}
                            </button>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                              {roomName}
                            </span>
                            {hasAllergy && (
                              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                                Allergy: {child.allergies}
                              </span>
                            )}
                            {contactMeta?.eyppEligible && (
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                                EYPP (£1.15/hr)
                              </span>
                            )}
                            {contactMeta?.dafEligible && (
                              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                                DAF (£975/yr)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {child.isArchived ? (
                              <>
                                Archived until {child.retentionUntilDate} (UK
                                GDPR Storage Limitation)
                              </>
                            ) : (
                              <>
                                Key Person: {child.keyPerson} · PIN:{" "}
                                <strong>••••</strong> · Days:{" "}
                                {(
                                  contactMeta.expectedDays || [
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                  ]
                                ).join("/")}
                              </>
                            )}
                          </p>
                        </div>

                        {!child.isArchived && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditChildModal(child)}
                              className="rounded-lg border border-stone-300 px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                              title="Edit Child & Contacts"
                            >
                              <Icon name="edit" className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchiveChildLeaver(child)}
                              className="rounded-lg border border-stone-300 px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-50"
                              title="Archive Leaver"
                            >
                              <Icon name="archive" className="h-3 w-3" />
                            </button>
                            {isCheckedIn ? (
                              <button
                                type="button"
                                onClick={() => setPinSignOutChild(child)}
                                className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 text-xs font-semibold"
                              >
                                PIN Sign Out
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleChildCheckIn(child)}
                                className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-semibold"
                              >
                                Sign In ✓
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-stone-900">
                  15-Second Care &amp; Floor Log
                </h2>
                <form
                  onSubmit={handleAddDailyLog}
                  className="space-y-2.5 text-xs"
                >
                  <select
                    value={newLogChildId}
                    onChange={(e) => setNewLogChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newLogType}
                    onChange={(e) => setNewLogType(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="Meal / Snack">Meal / Snack</option>
                    <option value="Nappy / Toileting">Nappy / Toileting</option>
                    <option value="Play & Wellbeing">Play &amp; Wellbeing</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={newLogNote}
                    onChange={(e) => setNewLogNote(e.target.value)}
                    placeholder="Quick care update..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                  >
                    Save Floor Log ✓
                  </button>
                </form>

                <div className="space-y-2 pt-2 border-t border-stone-100 max-h-72 overflow-y-auto">
                  {dailyLogs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{l.childName}</span>
                        <span className="text-stone-500">{l.time}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-800">
                        {l.type}
                      </p>
                      <p className="text-stone-700 mt-0.5">{l.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAFER SLEEP (EYFS SEPT 2026), SERIOUS ACCIDENTS (14-DAY OFSTED) & MAR */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Safer Sleep (EYFS Sept 2026)
                </h2>
                <span className="rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                  Para 3.86
                </span>
              </div>

              <form
                onSubmit={handleStartSaferSleep}
                className="space-y-2.5 text-xs"
              >
                <select
                  value={newSleepChildId}
                  onChange={(e) => {
                    setNewSleepChildId(e.target.value);
                    setNewSleepUnder6SameRoomConfirmed(false);
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => {
                    const m = calculateAgeInMonths(c.dob);
                    return (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}{" "}
                        {m !== null ? `(${m} months)` : ""}
                      </option>
                    );
                  })}
                </select>

                {selectedSleepChildAgeMonths !== null &&
                  selectedSleepChildAgeMonths < 6 && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-rose-950 space-y-1.5">
                      <p className="font-bold flex items-center gap-1">
                        <Icon
                          name="alert"
                          className="h-3.5 w-3.5 text-rose-700"
                        />
                        Under 6 Months Statutory Rule
                      </p>
                      <p className="text-[11px]">
                        An adult MUST remain in the same room at all times for
                        every sleep (monitors alone are not permitted).
                      </p>
                      <label className="flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={newSleepUnder6SameRoomConfirmed}
                          onChange={(e) =>
                            setNewSleepUnder6SameRoomConfirmed(e.target.checked)
                          }
                        />
                        Confirm adult staying in same room ✓
                      </label>
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newSleepCotType}
                    onChange={(e) => setNewSleepCotType(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-2"
                  >
                    {COT_TYPES.filter((ct) => {
                      if (
                        selectedSleepChildAgeMonths !== null &&
                        selectedSleepChildAgeMonths <= 12
                      ) {
                        return !ct.includes(">12m only");
                      }
                      return true;
                    }).map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newSleepCotLabel}
                    onChange={(e) => setNewSleepCotLabel(e.target.value)}
                    placeholder="Cot ID (e.g. Cot 1)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSleepPosition}
                    onChange={(e) => setNewSleepPosition(e.target.value)}
                    placeholder="Position (Supine)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                  <input
                    type="number"
                    value={newSleepTempC}
                    onChange={(e) => setNewSleepTempC(e.target.value)}
                    placeholder="Room °C (16-20)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>

                <div className="flex gap-3">
                  <label className="flex items-center gap-1 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSleepBreathingOk}
                      onChange={(e) => setNewSleepBreathingOk(e.target.checked)}
                    />
                    Breathing Regular
                  </label>
                  <label className="flex items-center gap-1 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSleepHeadUncovered}
                      onChange={(e) =>
                        setNewSleepHeadUncovered(e.target.checked)
                      }
                    />
                    Head Uncovered
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2"
                >
                  Start Sleep &amp; Log Check ✓
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-100">
                {sleepLogs.map((sl) => (
                  <div
                    key={sl.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{sl.childLabel}</span>
                      <span>{sl.checkedAt}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-indigo-900">
                      {sl.cotIdentifier}
                    </p>
                    <p className="text-stone-700">{sl.sleepPosition}</p>
                    {!sl.endedAt && (
                      <button
                        type="button"
                        onClick={() => handleEndSaferSleep(sl.id)}
                        className="mt-1 rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        End Sleep / Woke Up
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Accidents &amp; Ofsted 14-Day Tracker
                </h2>
              </div>

              <form onSubmit={handleLogAccident} className="space-y-2.5 text-xs">
                <select
                  value={accChildId}
                  onChange={(e) => setAccChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    required
                    value={accTime}
                    onChange={(e) => setAccTime(e.target.value)}
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={accLocation}
                    onChange={(e) => setAccLocation(e.target.value)}
                    placeholder="Exact Location (Blank default)"
                    className="rounded-xl border border-stone-300 px-2.5 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={accSummary}
                  onChange={(e) => setAccSummary(e.target.value)}
                  placeholder="Describe injury & how it happened..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <input
                  type="text"
                  value={accFirstAid}
                  onChange={(e) => setAccFirstAid(e.target.value)}
                  placeholder="Paediatric First Aid administered"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <label className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 font-semibold text-rose-950">
                  <input
                    type="checkbox"
                    checked={accIsSeriousOfsted}
                    onChange={(e) => setAccIsSeriousOfsted(e.target.checked)}
                  />
                  Serious Incident (Requires Ofsted notification within 14 days)
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2"
                >
                  Log Accident &amp; Notify Guardian
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-stone-100">
                {accidentReports.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No accidents or serious incidents recorded today.
                  </p>
                ) : (
                  accidentReports.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>
                          {a.childName} · {a.time}
                        </span>
                        <span>{a.location}</span>
                      </div>
                      <p className="text-stone-700">{a.summary}</p>
                      {a.isSeriousOfsted && (
                        <div className="rounded-lg bg-rose-100 border border-rose-300 p-2 text-rose-950 space-y-1">
                          <p className="font-bold">
                            Ofsted 14-Day Deadline: {a.ofstedDeadlineIso}
                          </p>
                          {a.ofstedNotifiedAt ? (
                            <p className="text-emerald-900 font-semibold">
                              Ofsted Notified on {a.ofstedNotifiedAt} ✓
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkOfstedNotified(a.id)}
                              className="rounded bg-rose-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Mark Ofsted Notified ✓
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Medication (MAR) &amp; Written Consent
                </h2>
                <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  Paras 3.55–3.56
                </span>
              </div>

              <form
                onSubmit={handleSaveMedicationConsent}
                className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2 text-xs"
              >
                <p className="font-bold text-emerald-950">
                  Step 1: Record Prior Written Parental Consent
                </p>
                <select
                  value={consentChildId}
                  onChange={(e) => setConsentChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    required
                    value={consentMedName}
                    onChange={(e) => setConsentMedName(e.target.value)}
                    placeholder="Medicine Name"
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    required
                    value={consentDose}
                    onChange={(e) => setConsentDose(e.target.value)}
                    placeholder="Authorised Dose"
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={consentReason}
                  onChange={(e) => setConsentReason(e.target.value)}
                  placeholder="Clinical Reason"
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={consentStartDate}
                    onChange={(e) => setConsentStartDate(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2 py-1.5"
                  />
                  <input
                    type="date"
                    value={consentEndDate}
                    onChange={(e) => setConsentEndDate(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2 py-1.5"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={consentParentSig}
                  onChange={(e) => setConsentParentSig(e.target.value)}
                  placeholder="Parent/Carer Written Signature Name"
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-1.5"
                >
                  Save Written Parental Consent ✓
                </button>
              </form>

              <form
                onSubmit={handleLogMarDose}
                className="space-y-2 text-xs border-t border-stone-100 pt-3"
              >
                <p className="font-bold text-stone-900">
                  Step 2: Log Administered Dose (Requires Consent)
                </p>
                <select
                  value={marChildId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setMarChildId(cid);
                    const first = medicationConsents.find(
                      (m) => m.childId === cid
                    );
                    setMarSelectedConsentId(first?.id || "");
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>

                {validConsentsForSelectedMarChild.length === 0 ? (
                  <p className="rounded-xl bg-rose-50 border border-rose-200 p-2 text-rose-900 font-semibold">
                    No written parental consent on file for this child. Record
                    consent above before administering.
                  </p>
                ) : (
                  <>
                    <select
                      value={marSelectedConsentId}
                      onChange={(e) => setMarSelectedConsentId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                    >
                      {validConsentsForSelectedMarChild.map((mc) => (
                        <option key={mc.id} value={mc.id}>
                          {mc.medicationName} ({mc.authorisedDose}) — Signed:{" "}
                          {mc.parentSignature}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="time"
                        required
                        value={marTimeGiven}
                        onChange={(e) => setMarTimeGiven(e.target.value)}
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={marWitnessName}
                        onChange={(e) => setMarWitnessName(e.target.value)}
                        placeholder="2nd Witness (Optional)"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingMarDose}
                      className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white font-semibold py-2"
                    >
                      {isSavingMarDose
                        ? "Logging Dose..."
                        : "Log Administered Dose ✓"}
                    </button>
                  </>
                )}
              </form>

              <div className="space-y-2 pt-1">
                {medicationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-1"
                  >
                    <p className="font-bold text-stone-900">
                      {m.childName} — {m.medicationName} ({m.dose}) at{" "}
                      {m.timeGiven}
                    </p>
                    <p className="text-[11px] text-stone-600">
                      Signed Consent: {m.parentSignature} · Witness: {m.witness}
                    </p>
                    {m.parentInformedAt ? (
                      <p className="text-[11px] font-bold text-emerald-800">
                        Parent Informed Same Day at {m.parentInformedAt} ✓
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleMarkMarParentInformed(m.id)}
                        className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Mark Parent Informed Today ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SEND APDR, PROGRESS CHECK AT AGE TWO & EYPP/DAF */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  EYFS &amp; SEND Observations
                </h2>
                <form onSubmit={handleAddObservation} className="space-y-2">
                  <select
                    value={obsChildId}
                    onChange={(e) => setObsChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={obsArea}
                    onChange={(e) => setObsArea(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="Communication & Language">
                      Communication &amp; Language
                    </option>
                    <option value="Personal, Social & Emotional Development">
                      Personal, Social &amp; Emotional Development
                    </option>
                    <option value="Physical Development">
                      Physical Development
                    </option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={obsWhatCanDo}
                    onChange={(e) => setObsWhatCanDo(e.target.value)}
                    placeholder="What the child can do..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    value={obsNextSteps}
                    onChange={(e) => setObsNextSteps(e.target.value)}
                    placeholder="Next steps & scaffold"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 text-white font-semibold py-2"
                  >
                    Save Observation
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {childObservations.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5"
                    >
                      <p className="font-bold text-stone-900">
                        {o.developmentalArea}
                      </p>
                      <p className="text-stone-700">{o.whatChildCanDo}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  SEND ILPs (Assess, Plan, Do, Review)
                </h2>
                <form onSubmit={handleAddIlp} className="space-y-2">
                  <select
                    value={ilpChildId}
                    onChange={(e) => setIlpChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={ilpAreaOfNeed}
                    onChange={(e) => setIlpAreaOfNeed(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={ilpTargets}
                    onChange={(e) => setIlpTargets(e.target.value)}
                    placeholder="SMART APDR Target..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 text-white font-semibold py-2"
                  >
                    Save APDR Target
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {ilpPlans.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/50 p-2.5"
                    >
                      <p className="font-bold text-amber-950">
                        [{p.apdrStage}] {p.areaOfNeed}
                      </p>
                      <p className="text-stone-800">{p.targets}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-stone-900">
                  Costed Provision (EYPP £1.15/hr · DAF £975/yr)
                </h2>
                <form onSubmit={handleAddProvision} className="space-y-2">
                  <select
                    value={provChildId}
                    onChange={(e) => setProvChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={provIntervention}
                    onChange={(e) => setProvIntervention(e.target.value)}
                    placeholder="Specialist Intervention / Resource"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    value={provCost}
                    onChange={(e) => setProvCost(e.target.value)}
                    placeholder="Allocated Cost (£)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2"
                  >
                    Record Costed Provision
                  </button>
                </form>
                <div className="space-y-2 pt-2">
                  {provisions.map((pr) => (
                    <div
                      key={pr.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5"
                    >
                      <p className="font-bold text-emerald-950">
                        {pr.childName} — {currency}
                        {pr.costAllocated}
                      </p>
                      <p className="text-stone-700">{pr.intervention}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  EYFS Progress Check at Age Two (24–36 Months) &amp; Health
                  Visitor Review
                </h2>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Covers the three EYFS Prime Areas (Communication &amp;
                  Language, PSED, Physical Development) and links with the Health
                  Visitor integrated review.
                </p>
              </div>

              <form
                onSubmit={handleSaveTwoYearCheck}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
              >
                <div className="space-y-2">
                  <select
                    value={twoYearChildId}
                    onChange={(e) => setTwoYearChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={twoYearHvReviewDate}
                    onChange={(e) => setTwoYearHvReviewDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <label className="flex items-center gap-1.5 font-semibold text-stone-700">
                    <input
                      type="checkbox"
                      checked={twoYearParentShared}
                      onChange={(e) => setTwoYearParentShared(e.target.checked)}
                    />
                    Share written summary with parents/carers
                  </label>
                </div>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    required
                    value={twoYearCommSummary}
                    onChange={(e) => setTwoYearCommSummary(e.target.value)}
                    placeholder="Prime Area 1: Communication & Language..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={twoYearPsedSummary}
                    onChange={(e) => setTwoYearPsedSummary(e.target.value)}
                    placeholder="Prime Area 2: Personal, Social & Emotional..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    required
                    value={twoYearPhysSummary}
                    onChange={(e) => setTwoYearPhysSummary(e.target.value)}
                    placeholder="Prime Area 3: Physical Development..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2"
                  >
                    Save Progress Check at Age Two ✓
                  </button>
                </div>
              </form>

              {twoYearChecks.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                  {twoYearChecks.map((tyc) => (
                    <div
                      key={tyc.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-emerald-950">
                        <span>{tyc.childName} — 2-Year Check</span>
                        <span>{tyc.createdAt}</span>
                      </div>
                      <p className="text-stone-800">{tyc.primeSummary}</p>
                      <p className="text-[11px] font-semibold text-indigo-900">
                        {tyc.hvLink}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: FAMILIES, ITEMISED FUNDED INVOICES & DIGEST */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Icon name="message" className="h-4 w-4 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Parent &amp; Key Person Direct Feed
                </h2>
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{m.senderName}</span>
                      <span className="text-[10px] text-stone-500">
                        {m.time}
                      </span>
                    </div>
                    <p className="text-stone-700">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder="Write update to family or room..."
                  className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3.5 py-2 text-xs"
                >
                  Send
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon name="card" className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Itemised Funded &amp; TFC Invoices
                  </h2>
                </div>
                <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  DfE 2026–27
                </span>
              </div>

              <form onSubmit={handleCreateInvoice} className="space-y-2.5">
                <p className="text-[11px] text-stone-600">
                  DfE 2026-27 Rule: Free entitlement hours shown as hours at{" "}
                  <strong>{currency}0.00</strong> separate from private hours,
                  food &amp; consumables.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newInvNumber}
                    onChange={(e) => setNewInvNumber(e.target.value)}
                    placeholder="Invoice # (Auto)"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newInvFamily}
                    onChange={(e) => setNewInvFamily(e.target.value)}
                    placeholder="Family / Child Label"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-emerald-900 mb-0.5">
                      Free Funded Hours (= {currency}0.00)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newInvFundedHours}
                      onChange={(e) => setNewInvFundedHours(e.target.value)}
                      className="w-full rounded-xl border border-emerald-300 bg-emerald-50/50 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Private Paid Hours ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvPrivateHoursCharge}
                      onChange={(e) =>
                        setNewInvPrivateHoursCharge(e.target.value)
                      }
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Food ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvFoodCharge}
                      onChange={(e) => setNewInvFoodCharge(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      Consumables ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvConsumablesCharge}
                      onChange={(e) =>
                        setNewInvConsumablesCharge(e.target.value)
                      }
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                      TFC Credit ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newInvTfc}
                      onChange={(e) => setNewInvTfc(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                >
                  Issue Itemised Funded Invoice
                </button>
              </form>

              <div className="space-y-2.5 pt-2 max-h-[340px] overflow-y-auto">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{inv.invoiceNumber}</span>
                      <span
                        className={
                          inv.status === "Paid"
                            ? "text-emerald-700"
                            : "text-amber-800"
                        }
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-stone-800 font-medium">
                      {inv.familyLabel}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-stone-900">
                        Net Parent Balance Due: {currency}
                        {inv.netDue.toFixed(2)}
                      </span>
                      {inv.status !== "Paid" && (
                        <button
                          type="button"
                          onClick={() => handleMarkInvoicePaid(inv.id)}
                          className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                        >
                          Mark Paid ✓
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Icon name="globe" className="h-4 w-4 text-indigo-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Friday Family Digest &amp; Extra Sessions
                </h2>
              </div>

              <form onSubmit={handleGenerateFridayDigest} className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={digestChildId}
                    onChange={(e) => setDigestChildId(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={digestLanguage}
                    onChange={(e) => setDigestLanguage(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {DIGEST_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={digestGenerating}
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 text-xs"
                >
                  {digestGenerating
                    ? "Drafting Weekly Digest..."
                    : "Generate Friday Family Digest"}
                </button>
              </form>

              {digestDraft && (
                <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs">
                  <textarea
                    rows={4}
                    value={digestDraft}
                    onChange={(e) => setDigestDraft(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white p-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSendDigestToParentFeed}
                    className="w-full rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-1.5 text-xs"
                  >
                    Approve &amp; Post to Family Feed ✓
                  </button>
                </div>
              )}

              <div className="border-t border-stone-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-stone-800">
                  Ad-Hoc Extra Session Requests
                </p>
                <form onSubmit={handleRequestExtraSession} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newExtraSessionLabel}
                    onChange={(e) => setNewExtraSessionLabel(e.target.value)}
                    placeholder="e.g. Friday Full Day"
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-900 text-white font-semibold px-3 py-1.5 text-xs"
                  >
                    Request
                  </button>
                </form>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {extraRequests.map((er) => (
                    <div
                      key={er.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          {er.childName} · {er.requestedSession}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {currency}
                          {er.fee.toFixed(2)} · {er.status}
                        </p>
                      </div>
                      {er.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => handleApproveExtraSession(er.id)}
                          className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4B: DEDICATED PARENT / GUARDIAN PORTAL */}
        {activeTab === "guardian_portal" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                  Parent &amp; Guardian Home View
                </span>
                <h2 className="text-base font-bold text-stone-900 mt-1">
                  Welcome, {currentUser.name} · {activeSetting.name}
                </h2>
                <p className="text-xs text-stone-600">
                  Manage your child&apos;s 4-digit Collection PIN and view
                  today&apos;s care feed.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guardianChildren.map((gc) => (
                <div
                  key={gc.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-stone-900">
                      {gc.firstName} {gc.lastName}
                    </h3>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                      {checkedInChildIds.includes(gc.id)
                        ? "Signed In Today ✓"
                        : "Not Signed In"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    Allergies: <strong>{gc.allergies}</strong> · Funding Code:{" "}
                    <strong>{gc.fundingCode}</strong>
                  </p>
                  <form
                    onSubmit={(e) => handleGuardianRotatePin(e, gc.id)}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={guardianNewPin}
                      onChange={(e) => setGuardianNewPin(e.target.value)}
                      placeholder="New 4-digit PIN"
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-mono w-36"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
                    >
                      Update Collection PIN
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4C: BANK STAFF COVER MARKETPLACE */}
        {activeTab === "bank_cover" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handlePostBankShift}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="text-sm font-bold text-stone-900">
                Post Urgent Bank Cover Shift
              </h2>
              <input
                type="text"
                required
                value={newShiftRoom}
                onChange={(e) => setNewShiftRoom(e.target.value)}
                placeholder="Room Name"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={newShiftWindow}
                onChange={(e) => setNewShiftWindow(e.target.value)}
                placeholder="Shift Window (e.g. Tomorrow 08:00–16:00)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.5"
                required
                value={newShiftRate}
                onChange={(e) => setNewShiftRate(e.target.value)}
                placeholder="Hourly Rate"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 text-xs"
              >
                Publish Vetted Bank Shift
              </button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Available &amp; Accepted Bank Cover Shifts ({bankShifts.length})
              </h2>
              <div className="space-y-2.5">
                {bankShifts.map((bs) => (
                  <div
                    key={bs.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-stone-900">
                        {bs.roomName} · {bs.shiftWindow}
                      </p>
                      <p className="text-stone-600">
                        Rate: {currency}
                        {bs.hourlyRate.toFixed(2)}/hr · Status:{" "}
                        <strong>{bs.status}</strong>
                      </p>
                    </div>
                    {bs.status === "Open" && (
                      <button
                        type="button"
                        onClick={() => handleAcceptBankShift(bs.id)}
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-1.5 text-xs"
                      >
                        Accept Shift ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DSL SAFEGUARDING VAULT, SCR (SEPT 2026) & AI DPIA */}
        {activeTab === "safeguarding" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                    <Icon name="lock" className="h-4 w-4 text-rose-700" />
                    DSL Vault (Sept 2026)
                  </h2>
                </div>

                {!canAccessSafeguardingVault ? (
                  <p className="rounded-xl bg-stone-100 p-3 text-xs text-stone-700">
                    Restricted to Designated Safeguarding Lead (DSL) &amp; Site
                    Owner accounts.
                  </p>
                ) : (
                  <>
                    <form
                      onSubmit={handleSaveSafeguardingRecord}
                      className="space-y-2.5 text-xs"
                    >
                      <select
                        value={sgRecordCategory}
                        onChange={(e) => setSgRecordCategory(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      >
                        <option value="child_welfare">
                          Child Welfare / Concern Chronology
                        </option>
                        <option value="staff_allegation_2026">
                          Staff / Volunteer Allegation of Harm (Sept 2026)
                        </option>
                      </select>

                      <input
                        type="text"
                        required
                        value={sgInitials}
                        onChange={(e) => setSgInitials(e.target.value)}
                        placeholder={
                          sgRecordCategory === "staff_allegation_2026"
                            ? "Child Initials Affected (Blank default)"
                            : "Child Initials (Blank default)"
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2"
                      />

                      {sgRecordCategory === "staff_allegation_2026" ? (
                        <>
                          <input
                            type="text"
                            required
                            value={sgAllegationSubject}
                            onChange={(e) =>
                              setSgAllegationSubject(e.target.value)
                            }
                            placeholder="Person Subject of Allegation (Staff/Volunteer)"
                            className="w-full rounded-xl border border-rose-300 bg-rose-50/40 px-3 py-2"
                          />
                          <div>
                            <label className="block text-[10px] font-semibold text-rose-900 mb-0.5">
                              Date Ofsted &amp; LADO Notified (Sept 2026 Duty)
                            </label>
                            <input
                              type="date"
                              value={sgOfstedNotifiedDate}
                              onChange={(e) =>
                                setSgOfstedNotifiedDate(e.target.value)
                              }
                              className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                            />
                          </div>
                        </>
                      ) : (
                        <input
                          type="text"
                          value={sgZone}
                          onChange={(e) => setSgZone(e.target.value)}
                          placeholder="Injury / Body Location (Blank default)"
                          className="w-full rounded-xl border border-stone-300 px-3 py-2"
                        />
                      )}

                      <textarea
                        rows={3}
                        required
                        value={sgNote}
                        onChange={(e) => setSgNote(e.target.value)}
                        placeholder="Factual chronology & DSL actions..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                      >
                        Save Restricted DSL Record ✓
                      </button>
                    </form>

                    <div className="space-y-2 pt-1 max-h-64 overflow-y-auto">
                      {safeguardingRecords.map((sr) => (
                        <div
                          key={sr.id}
                          className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs space-y-1"
                        >
                          <p className="font-bold text-rose-950">
                            {sr.category === "staff_allegation_2026"
                              ? `Allegation of Harm (2026): ${sr.allegationSubject}`
                              : `Child Welfare: ${sr.initials}`}
                          </p>
                          <p className="text-stone-800">{sr.note}</p>
                          {sr.ofstedNotifiedDate && (
                            <p className="text-[11px] font-semibold text-emerald-900">
                              Ofsted/LADO Notified: {sr.ofstedNotifiedDate} ✓
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Icon name="shield" className="h-4 w-4 text-emerald-700" />
                    Single Central Record (SCR — Sept 2026)
                  </h2>
                </div>

                {canAccessSafeguardingVault && (
                  <form onSubmit={handleAddScrEntry} className="space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrStaffName}
                        onChange={(e) => setNewScrStaffName(e.target.value)}
                        placeholder="Full Name"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <select
                        value={newScrPersonType}
                        onChange={(e) => setNewScrPersonType(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                      >
                        <option value="Paid Staff">Paid Staff</option>
                        <option value="Volunteer (2026 DBS)">
                          Volunteer (Sept 2026 DBS)
                        </option>
                        <option value="Bank / Agency">Bank / Agency</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrRole}
                        onChange={(e) => setNewScrRole(e.target.value)}
                        placeholder="Role Title"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <select
                        value={newScrQualification}
                        onChange={(e) => setNewScrQualification(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5"
                      >
                        {QUALIFICATION_LEVELS.map((q) => (
                          <option key={q} value={q}>
                            {q}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        required
                        value={newScrVettingRef}
                        onChange={(e) => setNewScrVettingRef(e.target.value)}
                        placeholder="Enhanced DBS Ref"
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                      <input
                        type="date"
                        value={newScrDbsDate}
                        onChange={(e) => setNewScrDbsDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-2.5 py-1.5"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrRefsChecked}
                          onChange={(e) =>
                            setNewScrRefsChecked(e.target.checked)
                          }
                        />
                        2 References
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrBarredListChecked}
                          onChange={(e) =>
                            setNewScrBarredListChecked(e.target.checked)
                          }
                        />
                        Barred List
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newScrRtwChecked}
                          onChange={(e) => setNewScrRtwChecked(e.target.checked)}
                        />
                        ID &amp; RTW
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2"
                    >
                      Add Vetted Person to SCR ✓
                    </button>
                  </form>
                )}

                <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                  {scrEntries.map((s) => {
                    const pfaStatus = evaluateExpiryTrafficLight(s.pfaExpiry);
                    const sgStatus = evaluateExpiryTrafficLight(s.sgExpiry);
                    const assignedRoom = rooms.find((r) =>
                      (onShiftStaffByRoom[r.id] || []).some(
                        (st) => st.id === s.id
                      )
                    );
                    const badgeClass = (st) =>
                      st.status === "expired"
                        ? "bg-rose-100 text-rose-900 border border-rose-300 font-bold"
                        : st.status === "warning"
                        ? "bg-amber-100 text-amber-950 border border-amber-300 font-bold"
                        : "bg-emerald-50 text-emerald-800 border border-emerald-200";
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <button
                            type="button"
                            onClick={() => setProfileStaffId(s.id)}
                            className="text-left hover:text-emerald-800 underline decoration-stone-300"
                            title="Open Staff Profile"
                          >
                            {s.staffName}{" "}
                            <span className="font-normal text-stone-500">
                              ({s.personType})
                            </span>
                          </button>
                          <span
                            className={
                              s.clearedToStart
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }
                          >
                            {s.clearedToStart
                              ? "Cleared to Start ✓"
                              : "Checks Pending"}
                          </span>
                        </div>
                        <p className="text-stone-700 font-medium">
                          {s.staffRole} ·{" "}
                          <span className="text-indigo-900">
                            {s.qualificationLevel}
                          </span>
                          {assignedRoom && (
                            <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                              On Shift: {assignedRoom.name.split(" (")[0]}
                            </span>
                          )}
                        </p>
                        <p className="text-stone-600">
                          Enhanced DBS: <strong>{s.vettingRef}</strong> (Issued:{" "}
                          {s.dbsIssueDate})
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px]">
                          <span
                            className={`rounded-md px-2 py-0.5 ${badgeClass(
                              pfaStatus
                            )}`}
                          >
                            PFA: {pfaStatus.label}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 ${badgeClass(
                              sgStatus
                            )}`}
                          >
                            SG: {sgStatus.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Icon name="file" className="h-4 w-4 text-stone-700" />
                  Audit Trail &amp; DfE AI DPIA Notice
                </h2>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs space-y-1">
                  <p className="font-bold text-indigo-950">
                    DfE AI &amp; Digital Devices DPIA + Parent Privacy Notice
                  </p>
                  <p className="text-indigo-900 text-[11px]">
                    AI SENCO &amp; Friday Family Digest run local deterministic
                    playbooks by default (zero external LLM calls). Full
                    surnames, DOBs, and DSL notes are never transmitted.
                  </p>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto">
                  {auditLogs.map((al) => (
                    <div
                      key={al.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-0.5"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{al.category}</span>
                        <span className="font-mono text-[10px] text-stone-500">
                          #{al.hash}
                        </span>
                      </div>
                      <p className="text-stone-800">{al.action}</p>
                      <p className="text-[10px] text-stone-500">
                        {al.timestamp} · {al.legalBasis}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
