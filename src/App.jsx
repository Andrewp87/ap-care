// AP Care — Production Build v4.9.6 (APDR Cycle, Two-Year Check, Parents' Voice & Audit Trail)
import React, { useState, useEffect, useMemo } from "react";

const APP_VERSION = "4.9.6-PARENT-PORTAL-APDR-AUDIT";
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

const PRIME_DEVELOPMENTAL_AREAS = [
  "Communication & Language",
  "Personal, Social & Emotional Development",
  "Physical Development",
];

const PARENTS_VOICE_PROMPTS = [
  {
    key: "homeEnjoys",
    label: "What does your child particularly enjoy doing at home?",
    placeholder: "Favourite toys, books, songs, outdoor play or routines...",
  },
  {
    key: "homeCommunicates",
    label: "How does your child communicate their needs and interests?",
    placeholder: "Words, phrases, gestures, pointing, home language...",
  },
  {
    key: "homeIndependence",
    label: "How are they developing their independence?",
    placeholder: "Feeding, drinking, dressing, handwashing, helping tidy...",
  },
  {
    key: "homePlay",
    label: "How do they play and interact with family members and other children?",
    placeholder: "Turn-taking, imaginative play, siblings, social confidence...",
  },
  {
    key: "homeMilestones",
    label: "Have you noticed any new skills or milestones?",
    placeholder: "New words, climbing, drawing, toileting interest...",
  },
  {
    key: "homeConcerns",
    label: "Is there anything you are concerned or unsure about?",
    placeholder: "Speech, sleep, eating, hearing, transitions, behaviour...",
  },
  {
    key: "homeSupport",
    label: "Is there anything you would particularly like us to support?",
    placeholder: "Shared goals we can work on together at nursery & home...",
  },
];

const INITIAL_DEMO_TWO_YEAR_CHECKS = [
  {
    id: "chk-2yr-1",
    childId: "c-1",
    childName: "Arthur Pendleton",
    completedDate: "2026-12-10",
    completedBy: "Emma Lee",
    ageAtCheckMonths: 34,
    parentsVoice: {
      status: "contributed",
      contributorName: "Claire Pendleton (Mum)",
      recordedMethod: "Conversation recorded by practitioner",
      dateRecorded: "2026-12-08",
      linkedAreas: [
        "Communication & Language",
        "Personal, Social & Emotional Development",
      ],
      answers: {
        homeEnjoys: "Loves singing nursery rhymes, water play and wooden trains.",
        homeCommunicates:
          "Uses single words and points confidently at home; starting to join two words.",
        homeIndependence: "Drinks from an open cup and puts on his own wellies.",
        homePlay: "Enjoys parallel play with his older cousin and copies actions.",
        homeMilestones: "Started asking for 'more water' and naming favourite animals.",
        homeConcerns: "Sometimes gets upset when stopping play quickly.",
        homeSupport: "Building confidence using spoken words in small groups.",
      },
      influenceOnAssessmentAndIlp:
        "Mum's insight that Arthur communicates more confidently at home guided our Communication & Language APDR Cycle #1 to focus on small-group singing, 10-second response time, and shared Now & Next visuals.",
      followUps: [],
      amendments: [
        {
          date: "2026-12-08",
          by: "Emma Lee",
          note: "Recorded conversation with Claire Pendleton (Mum) to inform Two-Year Progress Check.",
        },
      ],
    },
    commSummary:
      "Enjoys songs, rhymes and follows familiar instructions; using more spontaneous words during play.",
    psedSummary:
      "Warm attachment with key person; benefits from visual transition warnings between activities.",
    physSummary:
      "Confident climber outdoors; holds chunky crayons with developing control and feeds independently.",
    areasLessThanExpected:
      "Spoken vocabulary range during larger group times is slightly below age-related expectations.",
    delayConcerns:
      "Monitoring expressive speech in group contexts; no immediate referral required—reviewing with Health Visitor.",
    plannedStrategies:
      "Daily small-group singing, vocabulary modelling, 10-second wait time, Now & Next board, and weekly song cards shared with home.",
    hvReviewDate: "2027-01-20",
    parentShared: true,
    primeSummary:
      "C&L: Enjoys songs, rhymes and follows familiar instructions | PSED: Warm attachment with key person | Physical: Confident climber outdoors",
    hvLink: "Health Visitor Integrated Review: 2027-01-20",
    createdAt: "2026-12-10",
  },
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
  const trimmed = candidate
    .replace(/^["'<\s]+|["'>)\]\s]+$/g, "")
    .replace(/\/+$/, "");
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

function evaluateReviewReminder(reviewDateIso, isReviewed) {
  if (isReviewed) {
    return { status: "completed", label: "Reviewed ✓" };
  }
  if (!reviewDateIso) {
    return { status: "upcoming", label: "No review date set" };
  }
  const target = new Date(reviewDateIso);
  if (Number.isNaN(target.getTime())) {
    return { status: "upcoming", label: `Due ${reviewDateIso}` };
  }
  const now = new Date();
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      status: "overdue",
      label: `Review Overdue (${Math.abs(diffDays)}d ago)`,
    };
  }
  if (diffDays <= 14) {
    return { status: "due_soon", label: `Review Due in ${diffDays}d` };
  }
  return { status: "upcoming", label: `Review Due ${reviewDateIso}` };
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

const INITIAL_DEMO_APDR_PLANS = [
  {
    id: "ilp-1",
    childId: "c-1",
    cycleNumber: 1,
    previousCycleId: null,
    areaOfNeed: "Communication & Language",
    apdrStage: "Do",
    reviewDate: "2026-12-28",
    linkedObservationId: "obs-1",
    assess: {
      date: "2026-11-10",
      practitioner: "Emma Lee",
      summary:
        "Enjoys songs and rhymes and follows familiar instructions, using a limited range of spoken words in nursery.",
      parentVoice:
        "Claire (Mum) reports Arthur communicates more confidently at home using single words and gestures.",
    },
    plan: {
      date: "2026-11-12",
      practitioner: "Emma Lee",
      targets:
        "Support Arthur to develop vocabulary and use words or gestures to communicate needs and interests during 4 out of 5 transitions.",
    },
    doStage: {
      date: "2026-11-18",
      practitioner: "Emma Lee",
      actions:
        "Daily small-group singing; model new vocabulary during play; allow 10 seconds response time; use Now & Next visual board and share songs with parents.",
    },
    review: {
      date: "",
      practitioner: "",
      impact: "",
      parentFeedback: "",
      nextDecision: "",
      linkedObservationId: null,
    },
    history: [
      {
        date: "2026-11-10",
        stage: "Assess",
        by: "Emma Lee",
        note: "Initial assessment & parent voice recorded (linked to Obs obs-1).",
      },
      {
        date: "2026-11-12",
        stage: "Plan",
        by: "Emma Lee",
        note: "Agreed Communication & Language ILP target.",
      },
      {
        date: "2026-11-18",
        stage: "Do",
        by: "Emma Lee",
        note: "Started daily small-group singing, vocabulary modelling & home sharing.",
      },
    ],
    targets:
      "Support Arthur to develop vocabulary and use words or gestures to communicate needs and interests during 4 out of 5 transitions.",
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

  // Consolidated Child Profile & Staff Profile Modals
  const [profileChildId, setProfileChildId] = useState(null);
  const [expandedProfilePlanId, setExpandedProfilePlanId] = useState(null);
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

  // On-Shift SCR Staff linked to rooms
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

  // Safer Sleep State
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

  // MAR with Prerequisite Written Parental Consent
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

  // SEND Observations & Connected APDR Cycles (Part 1)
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
      createdAt: "2026-11-10",
    },
  ]);
  const [obsChildId, setObsChildId] = useState("c-1");
  const [obsArea, setObsArea] = useState("Communication & Language");
  const [obsWhatCanDo, setObsWhatCanDo] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");
  const [obsParentVoice, setObsParentVoice] = useState("");

  const [ilpPlans, setIlpPlans] = useState(INITIAL_DEMO_APDR_PLANS);
  const [ilpChildId, setIlpChildId] = useState("c-1");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState(
    "Communication & Language"
  );
  const [ilpLinkedObsId, setIlpLinkedObsId] = useState("obs-1");
  const [ilpAssessSummary, setIlpAssessSummary] = useState("");
  const [ilpParentVoice, setIlpParentVoice] = useState("");
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpDoActions, setIlpDoActions] = useState("");
  const [ilpReviewDate, setIlpReviewDate] = useState("2027-01-30");
  const [ilpFromCycleId, setIlpFromCycleId] = useState(null);

  // Active Review Modal for an APDR Cycle
  const [reviewingPlanId, setReviewingPlanId] = useState(null);
  const [reviewDoActions, setReviewDoActions] = useState("");
  const [reviewImpact, setReviewImpact] = useState("");
  const [reviewParentFeedback, setReviewParentFeedback] = useState("");
  const [reviewNextDecision, setReviewNextDecision] = useState("");
  const [reviewLinkedObsId, setReviewLinkedObsId] = useState("");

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

  // Progress Check at Age Two & Dedicated Parents' Voice (Batch 2)
  const [twoYearChecks, setTwoYearChecks] = useState(
    INITIAL_DEMO_TWO_YEAR_CHECKS
  );
  const [twoYearChildId, setTwoYearChildId] = useState("c-1");
  const [twoYearParentStatus, setTwoYearParentStatus] = useState("contributed");
  const [twoYearParentName, setTwoYearParentName] = useState("");
  const [twoYearParentMethod, setTwoYearParentMethod] = useState(
    "Parent direct comment"
  );
  const [twoYearParentDate, setTwoYearParentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [twoYearParentAreas, setTwoYearParentAreas] = useState([
    "Communication & Language",
  ]);
  const [twoYearParentAnswers, setTwoYearParentAnswers] = useState({
    homeEnjoys: "",
    homeCommunicates: "",
    homeIndependence: "",
    homePlay: "",
    homeMilestones: "",
    homeConcerns: "",
    homeSupport: "",
  });
  const [twoYearParentInfluence, setTwoYearParentInfluence] = useState("");
  const [twoYearCommSummary, setTwoYearCommSummary] = useState("");
  const [twoYearPsedSummary, setTwoYearPsedSummary] = useState("");
  const [twoYearPhysSummary, setTwoYearPhysSummary] = useState("");
  const [twoYearLessThanExpected, setTwoYearLessThanExpected] = useState("");
  const [twoYearDelayConcerns, setTwoYearDelayConcerns] = useState("");
  const [twoYearPlannedStrategies, setTwoYearPlannedStrategies] = useState("");
  const [twoYearHvReviewDate, setTwoYearHvReviewDate] = useState("");
  const [twoYearParentShared, setTwoYearParentShared] = useState(true);
  const [viewingTwoYearCheckId, setViewingTwoYearCheckId] = useState(null);

  // Family Messaging, Invoices, Digest, Bank Cover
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

  // Parent Portal — Direct Parents' Voice & Two-Year Check Submission (Batch 4)
  const [guardianApdrPlanId, setGuardianApdrPlanId] = useState("");
  const [guardianApdrVoiceText, setGuardianApdrVoiceText] = useState("");
  const [guardianTwoYearAnswers, setGuardianTwoYearAnswers] = useState({
    homeEnjoys: "",
    homeCommunicates: "",
    homeIndependence: "",
    homePlay: "",
    homeMilestones: "",
    homeConcerns: "",
    homeSupport: "",
  });
  const [guardianTwoYearAreas, setGuardianTwoYearAreas] = useState([
    "Communication & Language",
  ]);
  const [expandedApdrAuditIds, setExpandedApdrAuditIds] = useState({});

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
  const roleLabel =
    currentUser?.role === "setting_manager_dsl"
      ? "Manager & DSL"
      : currentUser?.role === "site_owner"
      ? "Site Owner"
      : currentUser?.role === "guardian"
      ? "Parent / Guardian"
      : "Practitioner";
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
    setReviewingPlanId(null);
    setViewingTwoYearCheckId(null);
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
        }.`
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
        `${child.firstName} ${child.lastName} archived until ${retentionPlan.dateIso} (Age ${retentionPlan.ageYears})${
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
        "Confirm an adult will remain in the same room for babies under 6 months."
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
        `Started Safer Sleep session for ${child.firstName} ${child.lastName}${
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
        "Enter exact time, exact location, and injury details."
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
          ? `Serious incident logged for ${rec.childName} — Ofsted 14-day deadline: ${deadlineIso}.`
          : `Accident logged for ${rec.childName} & guardian notified.`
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
        `Recorded written parental consent for ${newConsent.childName} (${newConsent.medicationName}).`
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
          `Logged ${entry.medicationName} (${entry.dose}) for ${entry.childName} at ${entry.timeGiven}.`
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
    const parentText = obsParentVoice.trim();
    const todayIso = new Date().toISOString().slice(0, 10);
    const newObsId = `obs-${Date.now()}`;
    setChildObservations((prev) => [
      {
        id: newObsId,
        childId: obsChildId,
        frameworkUsed: "EYFS 2026",
        developmentalArea: obsArea,
        sendArea: null,
        whatChildCanDo: whatCanDoText,
        findingDifficult: "",
        nextSteps: nextStepsText,
        parentCarerContribution: parentText,
        createdAt: todayIso,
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
          parent_carer_contribution: parentText || null,
        }),
      },
      "Observation"
    );
    setObsWhatCanDo("");
    setObsNextSteps("");
    setObsParentVoice("");
    if (!sync.error) {
      setStatusBanner(
        `Saved observation for ${child?.firstName || "child"} (${obsArea}). You can now link it to an APDR cycle.`
      );
    }
    await appendAudit(
      "EYFS Observation",
      `Logged ${obsArea} observation for ${child?.firstName} ${child?.lastName}`,
      "EYFS Assessment & SEND Early Identification"
    );
  }

  // PART 1: Connected Assess–Plan–Do–Review (APDR) Cycle Creation
  async function handleAddIlp(e) {
    e.preventDefault();
    if (!ilpAssessSummary.trim() || !ilpTargets.trim()) return;
    const child = childrenRoster.find((c) => c.id === ilpChildId);
    const existingForChild = ilpPlans.filter((p) => p.childId === ilpChildId);
    const nextCycleNum = existingForChild.length + 1;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const stage = ilpDoActions.trim() ? "Do" : "Plan";
    const prevCycleId = ilpFromCycleId || existingForChild[0]?.id || null;
    const prevCycleObj = prevCycleId
      ? ilpPlans.find((p) => p.id === prevCycleId)
      : null;

    const initialHistory = [
      {
        date: todayIso,
        stage: "Assess",
        by: practitioner,
        note: prevCycleObj
          ? `Started from Cycle #${prevCycleObj.cycleNumber} Review.`
          : "Initial assessment recorded.",
      },
      {
        date: todayIso,
        stage: "Plan",
        by: practitioner,
        note: `ILP target set (Review due ${ilpReviewDate || "2027-02-15"}).`,
      },
    ];
    if (ilpDoActions.trim()) {
      initialHistory.push({
        date: todayIso,
        stage: "Do",
        by: practitioner,
        note: "Practitioner actions & strategies recorded.",
      });
    }

    const newCycle = {
      id: `ilp-${Date.now()}`,
      childId: ilpChildId,
      cycleNumber: nextCycleNum,
      previousCycleId: prevCycleId,
      areaOfNeed: ilpAreaOfNeed,
      apdrStage: stage,
      reviewDate: ilpReviewDate || "2027-02-15",
      linkedObservationId: ilpLinkedObsId || null,
      assess: {
        date: todayIso,
        practitioner,
        summary: ilpAssessSummary.trim(),
        parentVoice: ilpParentVoice.trim() || "Awaiting parent contribution",
      },
      plan: {
        date: todayIso,
        practitioner,
        targets: ilpTargets.trim(),
      },
      doStage: {
        date: ilpDoActions.trim() ? todayIso : "",
        practitioner: ilpDoActions.trim() ? practitioner : "",
        actions: ilpDoActions.trim(),
      },
      review: {
        date: "",
        practitioner: "",
        impact: "",
        parentFeedback: "",
        nextDecision: "",
        linkedObservationId: null,
      },
      history: initialHistory,
      targets: ilpTargets.trim(),
    };

    setIlpPlans((prev) => [newCycle, ...prev]);
    const sync = await persistSupabaseRecord(
      "/rest/v1/ilp_plans",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: ilpChildId,
          area_of_need: ilpAreaOfNeed,
          apdr_stage: stage,
          targets: ilpTargets.trim(),
          review_date: newCycle.reviewDate,
        }),
      },
      "SEND APDR Cycle"
    );
    setIlpAssessSummary("");
    setIlpParentVoice("");
    setIlpTargets("");
    setIlpDoActions("");
    setIlpFromCycleId(null);
    if (!sync.error) {
      setStatusBanner(
        `Created APDR Cycle #${nextCycleNum} (${stage}) for ${
          child?.firstName || "child"
        }.`
      );
    }
    await appendAudit(
      "SEND APDR Cycle",
      `Created Cycle #${nextCycleNum} (${ilpAreaOfNeed}) for ${child?.firstName} ${child?.lastName}`,
      "SEND Code of Practice — Graduated Approach (APDR)"
    );
  }

  function openReviewModal(plan) {
    setReviewingPlanId(plan.id);
    setReviewDoActions(plan.doStage?.actions || "");
    setReviewImpact(plan.review?.impact || "");
    setReviewParentFeedback(plan.review?.parentFeedback || "");
    setReviewNextDecision(plan.review?.nextDecision || "");
    setReviewLinkedObsId(plan.review?.linkedObservationId || "");
  }

  async function handleSaveApdrReview(e) {
    e.preventDefault();
    if (!reviewingPlanId) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const isReviewed = Boolean(reviewImpact.trim());
    const nextStage = isReviewed
      ? "Review"
      : reviewDoActions.trim()
      ? "Do"
      : "Plan";

    const targetPlan = ilpPlans.find((p) => p.id === reviewingPlanId);
    setIlpPlans((prev) =>
      prev.map((p) => {
        if (p.id !== reviewingPlanId) return p;
        const nextHistory = [...(p.history || [])];
        if (reviewDoActions.trim() && reviewDoActions.trim() !== p.doStage?.actions) {
          nextHistory.push({
            date: todayIso,
            stage: "Do",
            by: practitioner,
            note: "Updated practitioner support actions & strategies.",
          });
        }
        if (isReviewed) {
          nextHistory.push({
            date: todayIso,
            stage: "Review",
            by: practitioner,
            note: reviewNextDecision.trim()
              ? `Review recorded — Next decision: ${reviewNextDecision.trim()}`
              : "Review impact & parent feedback recorded.",
          });
        }
        return {
          ...p,
          apdrStage: nextStage,
          doStage: {
            date: p.doStage?.date || (reviewDoActions.trim() ? todayIso : ""),
            practitioner: p.doStage?.practitioner || practitioner,
            actions: reviewDoActions.trim(),
          },
          review: isReviewed
            ? {
                date: todayIso,
                practitioner,
                impact: reviewImpact.trim(),
                parentFeedback:
                  reviewParentFeedback.trim() || "Parent feedback to be added",
                nextDecision:
                  reviewNextDecision.trim() ||
                  "Continue support into next cycle",
                linkedObservationId: reviewLinkedObsId || null,
              }
            : p.review,
          history: nextHistory,
        };
      })
    );

    if (targetPlan) {
      await persistSupabaseRecord(
        `/rest/v1/ilp_plans?id=eq.${encodeURIComponent(targetPlan.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            apdr_stage: nextStage,
          }),
        },
        "APDR Review update"
      );
      const child = childrenRoster.find((c) => c.id === targetPlan.childId);
      setStatusBanner(
        `Updated Cycle #${targetPlan.cycleNumber} (${nextStage}) for ${
          child?.firstName || "child"
        }.`
      );
      await appendAudit(
        "SEND APDR Review",
        `Recorded ${nextStage} evidence for Cycle #${targetPlan.cycleNumber} (${child?.firstName} ${child?.lastName})`,
        "SEND Code of Practice — Assess-Plan-Do-Review"
      );
    }
    setReviewingPlanId(null);
  }

  // Feed completed Review directly into the next Assess cycle
  function handleStartNextApdrCycleFromReview(plan) {
    setIlpChildId(plan.childId);
    setIlpAreaOfNeed(plan.areaOfNeed);
    setIlpFromCycleId(plan.id);
    setIlpLinkedObsId(plan.review?.linkedObservationId || "");
    setIlpAssessSummary(
      `Following Cycle #${plan.cycleNumber} Review (${
        plan.review?.date || "recent"
      }): ${plan.review?.impact || "Progress noted."} Next step agreed: ${
        plan.review?.nextDecision || ""
      }`
    );
    setIlpParentVoice(plan.review?.parentFeedback || "");
    setIlpTargets(plan.review?.nextDecision || "");
    setIlpDoActions("");
    setActiveTab("send");
    setProfileChildId(null);
    setStatusBanner(
      `Pre-filled Cycle #${plan.cycleNumber + 1} Assess & Plan directly from Cycle #${
        plan.cycleNumber
      } Review.`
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
        `Recorded costed SEND/EYPP provision (${currency}${cost.toFixed(2)}).`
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
    const ageAtCheckMonths = calculateAgeInMonths(targetChild?.dob);
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const combinedSummary = `C&L: ${twoYearCommSummary.trim()} | PSED: ${twoYearPsedSummary.trim()} | Physical: ${twoYearPhysSummary.trim()}`;
    const hvLink = twoYearHvReviewDate
      ? `Health Visitor Integrated Review: ${twoYearHvReviewDate}`
      : "Health Visitor Integrated Review: To be scheduled";

    const hasParentInput =
      twoYearParentStatus === "contributed" &&
      (twoYearParentName.trim() ||
        Object.values(twoYearParentAnswers).some((v) => v.trim()));

    const newCheck = {
      id: `chk-2yr-${Date.now()}`,
      childId: twoYearChildId,
      childName,
      completedDate: todayIso,
      completedBy: practitioner,
      ageAtCheckMonths,
      parentsVoice: {
        status: hasParentInput ? "contributed" : "awaiting",
        contributorName:
          twoYearParentName.trim() ||
          (hasParentInput ? "Parent / Carer" : "Awaiting parent contribution"),
        recordedMethod: twoYearParentMethod,
        dateRecorded: hasParentInput ? twoYearParentDate || todayIso : "",
        linkedAreas: twoYearParentAreas,
        answers: { ...twoYearParentAnswers },
        influenceOnAssessmentAndIlp: twoYearParentInfluence.trim(),
        followUps: [],
        amendments: [
          {
            date: todayIso,
            by: practitioner,
            note: hasParentInput
              ? `Two-Year Check completed with Parents' Voice (${
                  twoYearParentName.trim() || "Parent / Carer"
                }).`
              : "Two-Year Check saved — Parents' Voice flagged as pending.",
          },
        ],
      },
      commSummary: twoYearCommSummary.trim(),
      psedSummary: twoYearPsedSummary.trim(),
      physSummary: twoYearPhysSummary.trim(),
      areasLessThanExpected: twoYearLessThanExpected.trim(),
      delayConcerns: twoYearDelayConcerns.trim(),
      plannedStrategies: twoYearPlannedStrategies.trim(),
      hvReviewDate: twoYearHvReviewDate,
      parentShared: twoYearParentShared,
      primeSummary: combinedSummary,
      hvLink,
      createdAt: todayIso,
    };

    setTwoYearChecks((prev) => [newCheck, ...prev]);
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
          next_steps: twoYearPlannedStrategies.trim() || hvLink,
          parent_carer_contribution: hasParentInput
            ? `${newCheck.parentsVoice.contributorName} (${newCheck.parentsVoice.dateRecorded}): ${
                twoYearParentInfluence.trim() || "Parents' Voice recorded"
              }`
            : "Awaiting parent contribution",
        }),
      },
      "Progress Check at Age Two"
    );

    setTwoYearParentName("");
    setTwoYearParentAnswers({
      homeEnjoys: "",
      homeCommunicates: "",
      homeIndependence: "",
      homePlay: "",
      homeMilestones: "",
      homeConcerns: "",
      homeSupport: "",
    });
    setTwoYearParentInfluence("");
    setTwoYearCommSummary("");
    setTwoYearPsedSummary("");
    setTwoYearPhysSummary("");
    setTwoYearLessThanExpected("");
    setTwoYearDelayConcerns("");
    setTwoYearPlannedStrategies("");
    setTwoYearHvReviewDate("");

    if (!sync.error) {
      setStatusBanner(
        `Saved Progress Check at Age Two for ${childName}${
          hasParentInput ? " (with Parents' Voice embedded)" : " (Parents' Voice flagged as pending)"
        }.`
      );
    }
    await appendAudit(
      "Progress Check at Age Two",
      `Completed 2-year Prime Areas check for ${childName} (Parents' Voice: ${
        hasParentInput ? newCheck.parentsVoice.contributorName : "Pending follow-up"
      })`,
      "EYFS Statutory Framework — Progress Check at Age Two"
    );
  }

  async function handleLogParentsVoiceFollowUp(checkId) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const by = currentUser?.name || "Practitioner";
    const target = twoYearChecks.find((c) => c.id === checkId);
    if (!target) return;

    setTwoYearChecks((prev) =>
      prev.map((chk) =>
        chk.id === checkId
          ? {
              ...chk,
              parentsVoice: {
                ...chk.parentsVoice,
                followUps: [
                  ...(chk.parentsVoice?.followUps || []),
                  {
                    date: `${todayIso} ${timeStr}`,
                    by,
                    note: "Invited parent/carer to share Parents' Voice for Two-Year Progress Check.",
                  },
                ],
              },
            }
          : chk
      )
    );
    setStatusBanner(
      `Logged Parents' Voice follow-up for ${target.childName} at ${timeStr}.`
    );
    await appendAudit(
      "Parents' Voice Follow-Up",
      `Logged follow-up reminder for ${target.childName}'s Two-Year Progress Check`,
      "EYFS Statutory Framework — Partnership with Parents"
    );
  }

  function handleFeedTwoYearCheckToApdr(chk) {
    setIlpChildId(chk.childId);
    setIlpAreaOfNeed(
      chk.parentsVoice?.linkedAreas?.[0] || "Communication & Language"
    );
    setIlpAssessSummary(
      `From Two-Year Progress Check (${chk.completedDate}): ${
        chk.areasLessThanExpected || chk.commSummary
      }${chk.delayConcerns ? ` Concerns: ${chk.delayConcerns}` : ""}`
    );
    setIlpParentVoice(
      chk.parentsVoice?.status === "contributed"
        ? `${chk.parentsVoice.contributorName} (${chk.parentsVoice.dateRecorded}): ${
            chk.parentsVoice.answers?.homeSupport ||
            chk.parentsVoice.answers?.homeConcerns ||
            chk.parentsVoice.influenceOnAssessmentAndIlp ||
            "Parents' Voice recorded in 2-Year Check."
          }`
        : "Parents' Voice pending follow-up"
    );
    setIlpTargets(
      chk.plannedStrategies ||
        "Support priority prime area targets identified in Two-Year Progress Check."
    );
    setIlpDoActions(chk.plannedStrategies || "");
    setViewingTwoYearCheckId(null);
    setStatusBanner(
      `Pre-filled APDR Assess & Plan from ${chk.childName}'s Two-Year Progress Check.`
    );
  }

  function handleDownloadTwoYearCheckReport(chk) {
    const pv = chk.parentsVoice || {};
    const answersLines = PARENTS_VOICE_PROMPTS.map(
      (q) => `  - ${q.label}\n    ${pv.answers?.[q.key] || "Not recorded"}`
    ).join("\n");
    const followUpLines =
      pv.followUps && pv.followUps.length > 0
        ? pv.followUps.map((f) => `  - ${f.date} (${f.by}): ${f.note}`).join("\n")
        : "  None";

    const reportText = [
      `PROGRESS CHECK AT AGE TWO — SUMMARY REPORT`,
      `Setting: ${activeSetting.name} (URN ${activeSetting.urn})`,
      `Child: ${chk.childName} | Age at Check: ${
        chk.ageAtCheckMonths ?? "N/A"
      } months`,
      `Completed: ${chk.completedDate} by ${chk.completedBy}`,
      `Health Visitor Integrated Review: ${chk.hvReviewDate || "To be scheduled"}`,
      `Shared with Parents/Carers: ${chk.parentShared ? "Yes" : "Pending"}`,
      ``,
      `1. PARENTS' VOICE (EMBEDDED IN ASSESSMENT)`,
      `Status: ${
        pv.status === "contributed"
          ? `Contributed by ${pv.contributorName} on ${pv.dateRecorded} (${pv.recordedMethod})`
          : "Awaiting parent contribution"
      }`,
      `Linked Developmental Areas: ${
        (pv.linkedAreas || []).join(", ") || "Not specified"
      }`,
      answersLines,
      `How Parents' Views Influenced Assessment & ILP:`,
      `  ${pv.influenceOnAssessmentAndIlp || "Not recorded"}`,
      `Parent Follow-Up Log:`,
      followUpLines,
      ``,
      `2. EYFS PRIME AREAS SUMMARY`,
      `Communication & Language: ${chk.commSummary}`,
      `Personal, Social & Emotional Development: ${chk.psedSummary}`,
      `Physical Development: ${chk.physSummary}`,
      ``,
      `3. AREAS WHERE PROGRESS IS LESS THAN EXPECTED & CONCERNS`,
      `Progress Less Than Expected: ${chk.areasLessThanExpected || "None noted"}`,
      `Possible Developmental Delay Concerns: ${chk.delayConcerns || "None noted"}`,
      ``,
      `4. PLANNED STRATEGIES & AGREED NEXT ACTIONS`,
      `${chk.plannedStrategies || "Continue supportive prime-area play & review"}`,
    ].join("\n");

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `two-year-progress-check-${chk.childName
      .toLowerCase()
      .replace(/\s+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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
      setStatusBanner(`Issued itemised invoice ${invNum}.`);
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

  async function handleGuardianSubmitApdrVoice(e, child) {
    e.preventDefault();
    const text = guardianApdrVoiceText.trim();
    if (!text || !child) return;
    const childPlans = ilpPlans.filter((p) => p.childId === child.id);
    const targetPlan =
      childPlans.find((p) => p.id === guardianApdrPlanId) || childPlans[0];
    if (!targetPlan) {
      setStatusBanner("No active APDR cycle found for this child yet.");
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const actor = currentUser?.name || "Parent / Carer";
    const attributedEntry = `${actor} (${todayIso}): ${text}`;

    setIlpPlans((prev) =>
      prev.map((p) => {
        if (p.id !== targetPlan.id) return p;
        const needsAssessVoice =
          !p.assess?.parentVoice ||
          p.assess.parentVoice.toLowerCase().includes("awaiting");
        return {
          ...p,
          assess: {
            ...p.assess,
            parentVoice: needsAssessVoice
              ? attributedEntry
              : p.assess.parentVoice,
          },
          review: {
            ...p.review,
            parentFeedback: p.review?.parentFeedback
              ? `${p.review.parentFeedback} | ${attributedEntry}`
              : attributedEntry,
          },
          history: [
            ...(p.history || []),
            {
              date: `${todayIso} ${timeStr}`,
              stage: "Parents' Voice",
              by: `${actor} (Parent Portal)`,
              note: text,
            },
          ],
        };
      })
    );

    await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          framework_used: "Parent Portal — APDR Parents' Voice",
          developmental_area: targetPlan.areaOfNeed,
          what_child_can_do: `Parent update for APDR Cycle #${targetPlan.cycleNumber}`,
          parent_carer_contribution: attributedEntry,
        }),
      },
      "Parent Portal APDR contribution"
    );

    setGuardianApdrVoiceText("");
    setStatusBanner(
      `Your Parents' Voice update was added to Cycle #${targetPlan.cycleNumber} (${targetPlan.areaOfNeed}) ✓`
    );
    await appendAudit(
      "Parent Portal — Parents' Voice",
      `${actor} added Parents' Voice to APDR Cycle #${targetPlan.cycleNumber} for ${child.firstName} ${child.lastName}`,
      "EYFS Partnership with Parents & SEND APDR"
    );
  }

  async function handleGuardianSubmitTwoYearVoice(e, child) {
    e.preventDefault();
    if (!child) return;
    const hasAnyAnswer = Object.values(guardianTwoYearAnswers).some((v) =>
      v.trim()
    );
    if (!hasAnyAnswer) {
      setStatusBanner(
        "Please answer at least one Parents' Voice question before submitting."
      );
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const actor = currentUser?.name || "Parent / Carer";
    const existingCheck = twoYearChecks.find((c) => c.childId === child.id);

    if (existingCheck) {
      setTwoYearChecks((prev) =>
        prev.map((chk) => {
          if (chk.id !== existingCheck.id) return chk;
          const mergedAnswers = { ...(chk.parentsVoice?.answers || {}) };
          Object.entries(guardianTwoYearAnswers).forEach(([k, val]) => {
            if (val.trim()) mergedAnswers[k] = val.trim();
          });
          const mergedAreas = Array.from(
            new Set([
              ...(chk.parentsVoice?.linkedAreas || []),
              ...guardianTwoYearAreas,
            ])
          );
          return {
            ...chk,
            parentsVoice: {
              ...chk.parentsVoice,
              status: "contributed",
              contributorName: actor,
              recordedMethod: "Parent direct submission (Parent Portal)",
              dateRecorded: todayIso,
              linkedAreas: mergedAreas,
              answers: mergedAnswers,
              amendments: [
                ...(chk.parentsVoice?.amendments || []),
                {
                  date: `${todayIso} ${timeStr}`,
                  by: `${actor} (Parent Portal)`,
                  note: "Submitted/updated Parents' Voice responses for Two-Year Progress Check.",
                },
              ],
            },
          };
        })
      );
    } else {
      const childName = `${child.firstName} ${child.lastName}`;
      const newDraftCheck = {
        id: `chk-2yr-${Date.now()}`,
        childId: child.id,
        childName,
        completedDate: todayIso,
        completedBy: "Awaiting Practitioner Summary",
        ageAtCheckMonths: calculateAgeInMonths(child.dob),
        parentsVoice: {
          status: "contributed",
          contributorName: actor,
          recordedMethod: "Parent direct submission (Parent Portal)",
          dateRecorded: todayIso,
          linkedAreas: guardianTwoYearAreas,
          answers: { ...guardianTwoYearAnswers },
          influenceOnAssessmentAndIlp: "",
          followUps: [],
          amendments: [
            {
              date: `${todayIso} ${timeStr}`,
              by: `${actor} (Parent Portal)`,
              note: "Submitted initial Parents' Voice for Two-Year Progress Check.",
            },
          ],
        },
        commSummary: "Pending practitioner Prime Areas summary.",
        psedSummary: "Pending practitioner Prime Areas summary.",
        physSummary: "Pending practitioner Prime Areas summary.",
        areasLessThanExpected: "",
        delayConcerns: "",
        plannedStrategies: "",
        hvReviewDate: "",
        parentShared: true,
        primeSummary:
          "Parents' Voice submitted via Parent Portal — awaiting practitioner Prime Areas summary.",
        hvLink: "Health Visitor Integrated Review: To be scheduled",
        createdAt: todayIso,
      };
      setTwoYearChecks((prev) => [newDraftCheck, ...prev]);
    }

    await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          framework_used: "Parent Portal — Two-Year Check Parents' Voice",
          developmental_area: guardianTwoYearAreas.join(", "),
          what_child_can_do:
            guardianTwoYearAnswers.homeEnjoys.trim() ||
            "Parents' Voice submitted for Two-Year Progress Check",
          parent_carer_contribution: `${actor} (${todayIso}): ${
            guardianTwoYearAnswers.homeSupport.trim() ||
            guardianTwoYearAnswers.homeCommunicates.trim() ||
            "Submitted guided Parents' Voice answers"
          }`,
        }),
      },
      "Parent Portal Two-Year Check submission"
    );

    setGuardianTwoYearAnswers({
      homeEnjoys: "",
      homeCommunicates: "",
      homeIndependence: "",
      homePlay: "",
      homeMilestones: "",
      homeConcerns: "",
      homeSupport: "",
    });
    setStatusBanner(
      `Thank you! Your Parents' Voice has been saved to ${child.firstName}'s Two-Year Progress Check ✓`
    );
    await appendAudit(
      "Parent Portal — Two-Year Parents' Voice",
      `${actor} submitted Two-Year Progress Check Parents' Voice for ${child.firstName} ${child.lastName}`,
      "EYFS Progress Check at Age Two — Partnership with Parents"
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
      setStatusBanner("Saved restricted record to DSL Vault.");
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
      setStatusBanner(`Added ${entry.staffName} to Single Central Record.`);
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

  const reviewingPlan = useMemo(
    () =>
      reviewingPlanId
        ? ilpPlans.find((p) => p.id === reviewingPlanId) || null
        : null,
    [reviewingPlanId, ilpPlans]
  );

  const viewingTwoYearCheck = useMemo(
    () =>
      viewingTwoYearCheckId
        ? twoYearChecks.find((c) => c.id === viewingTwoYearCheckId) || null
        : null,
    [viewingTwoYearCheckId, twoYearChecks]
  );

  const selectedTwoYearChildAgeMonths = useMemo(() => {
    const child = childrenRoster.find((c) => c.id === twoYearChildId);
    return calculateAgeInMonths(child?.dob);
  }, [childrenRoster, twoYearChildId]);

  const observationsForIlpChild = useMemo(
    () => childObservations.filter((o) => o.childId === ilpChildId),
    [childObservations, ilpChildId]
  );

  const apdrDueCount = useMemo(
    () =>
      ilpPlans.filter((p) => {
        const rem = evaluateReviewReminder(
          p.reviewDate,
          Boolean(p.review?.date)
        );
        return rem.status === "overdue" || rem.status === "due_soon";
      }).length,
    [ilpPlans]
  );

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-100 via-stone-50 to-emerald-50/40 text-stone-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl border border-stone-200/80 bg-white/95 backdrop-blur p-8 shadow-lg shadow-stone-900/5 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="h-12 w-12 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              AP
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-stone-900">
                AP Care
              </h1>
              <p className="text-xs text-stone-500 mt-0.5">
                Early Years &amp; SEND Workspace
              </p>
            </div>
          </div>

          <form onSubmit={handleLiveSignIn} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@nursery.co.uk"
                className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition"
              />
            </div>

            {loginError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-rose-900 font-medium">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold py-2.5 text-xs shadow-sm transition"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-[11px] text-stone-400">
            Shared-device session · Clears automatically on lock
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200/80 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              AP
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="rounded-full bg-stone-100 border border-stone-200/80 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  URN {activeSetting.urn}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                {currentUser.name} · {roleLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                isOnline
                  ? "bg-emerald-50/70 border-emerald-200/80 text-emerald-800"
                  : "bg-amber-50 border-amber-300 text-amber-900"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {isOnline ? "Online" : "Offline"}
            </span>
            <button
              type="button"
              onClick={handleExportCsvPack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 transition"
            >
              <Icon name="download" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleSignOutAndWipe}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-xs font-semibold transition"
            >
              <Icon name="logout" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-5 space-y-5">
        {statusBanner && (
          <div className="rounded-2xl bg-stone-900 text-white px-4 py-2.5 text-xs flex items-center justify-between gap-3 shadow-sm">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-stone-400 hover:text-white font-semibold"
            >
              ✕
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

        <nav className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-white border border-stone-200/80 p-1.5 shadow-xs">
          {currentUser.role !== "guardian" ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("floor")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "floor"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="users" />
                Floor &amp; Ratios
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("health")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "health"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="moon" />
                Sleep, Health &amp; MAR
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "send"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="sparkles" />
                SEND &amp; APDR
                {apdrDueCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-amber-400 text-stone-950 px-1.5 py-0.2 text-[10px] font-bold">
                    {apdrDueCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("family")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "family"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="message" />
                Families &amp; Billing
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("bank_cover")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "bank_cover"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="briefcase" />
                Bank Cover
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("safeguarding")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "safeguarding"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                <Icon name="shield" />
                DSL &amp; SCR
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("guardian_portal")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 text-white px-3.5 py-2 text-xs font-semibold"
            >
              <Icon name="heart" />
              Parent Portal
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
                Collection PIN
              </h3>
              <p className="text-xs text-stone-600">
                Enter the 4-digit PIN for{" "}
                <strong>
                  {pinSignOutChild.firstName} {pinSignOutChild.lastName}
                </strong>
                .
              </p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pinVerifyInput}
                onChange={(e) => setPinVerifyInput(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-center font-mono text-base tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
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

        {/* APDR Do & Review Modal (Part 1) */}
        {reviewingPlan && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveApdrReview}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-lg w-full space-y-3 text-xs max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="text-sm font-bold text-stone-900">
                  Update Do &amp; Review — Cycle #{reviewingPlan.cycleNumber} (
                  {reviewingPlan.areaOfNeed})
                </h3>
                <button
                  type="button"
                  onClick={() => setReviewingPlanId(null)}
                  className="text-stone-500 hover:text-stone-900 font-semibold"
                >
                  ✕
                </button>
              </div>

              <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                <p className="font-bold text-stone-800">
                  Assess ({reviewingPlan.assess?.date}):
                </p>
                <p className="text-stone-600">{reviewingPlan.assess?.summary}</p>
                <p className="font-bold text-stone-800 pt-1">
                  Plan / ILP Target:
                </p>
                <p className="text-stone-600">
                  {reviewingPlan.plan?.targets || reviewingPlan.targets}
                </p>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  DO — Practitioner Actions &amp; Strategies Provided
                </label>
                <textarea
                  rows={2}
                  value={reviewDoActions}
                  onChange={(e) => setReviewDoActions(e.target.value)}
                  placeholder="Activities, interactions, strategies delivered..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  REVIEW — Impact &amp; Progress Against Target
                </label>
                <textarea
                  rows={2}
                  value={reviewImpact}
                  onChange={(e) => setReviewImpact(e.target.value)}
                  placeholder="What difference has the support made? New observations..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Link Review Observation Evidence (Optional)
                </label>
                <select
                  value={reviewLinkedObsId}
                  onChange={(e) => setReviewLinkedObsId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  <option value="">No new observation linked yet</option>
                  {childObservations
                    .filter((o) => o.childId === reviewingPlan.childId)
                    .map((obs) => (
                      <option key={obs.id} value={obs.id}>
                        [{obs.createdAt}] {obs.developmentalArea}:{" "}
                        {obs.whatChildCanDo.slice(0, 60)}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Parents&apos; Feedback at Review
                </label>
                <textarea
                  rows={2}
                  value={reviewParentFeedback}
                  onChange={(e) => setReviewParentFeedback(e.target.value)}
                  placeholder="What progress have parents noticed at home?"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Agreed Next Decision (Feeds into Next Assess Cycle)
                </label>
                <input
                  type="text"
                  value={reviewNextDecision}
                  onChange={(e) => setReviewNextDecision(e.target.value)}
                  placeholder="e.g. Continue vocabulary building & introduce two-word phrases"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>

              {Array.isArray(reviewingPlan.history) &&
                reviewingPlan.history.length > 0 && (
                  <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                    <p className="font-bold text-stone-800 text-[11px]">
                      Cycle Audit Trail ({reviewingPlan.history.length})
                    </p>
                    {reviewingPlan.history.map((h, idx) => (
                      <p key={idx} className="text-[11px] text-stone-600">
                        <strong>{h.date}</strong> · {h.stage} ({h.by}): {h.note}
                      </p>
                    ))}
                  </div>
                )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewingPlanId(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 font-semibold"
                >
                  Save Stage Progress ✓
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Two-Year Progress Check Shareable Report Modal (Batch 2) */}
        {viewingTwoYearCheck && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-2xl w-full space-y-4 text-xs max-h-[92vh] overflow-y-auto">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Progress Check at Age Two — {viewingTwoYearCheck.childName}
                  </h3>
                  <p className="text-stone-500 mt-0.5">
                    {activeSetting.name} (URN {activeSetting.urn}) · Completed{" "}
                    {viewingTwoYearCheck.completedDate} by{" "}
                    {viewingTwoYearCheck.completedBy}
                    {viewingTwoYearCheck.ageAtCheckMonths !== null
                      ? ` · Age ${viewingTwoYearCheck.ageAtCheckMonths} months`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingTwoYearCheckId(null)}
                  className="rounded-xl border border-stone-300 px-3 py-1 font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Close ✕
                </button>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-emerald-950">
                    1. Parents&apos; Voice (Home &amp; Nursery Partnership)
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      viewingTwoYearCheck.parentsVoice?.status === "contributed"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-950"
                    }`}
                  >
                    {viewingTwoYearCheck.parentsVoice?.status === "contributed"
                      ? `Contributed · ${viewingTwoYearCheck.parentsVoice.dateRecorded}`
                      : "Parents' Voice Pending"}
                  </span>
                </div>

                {viewingTwoYearCheck.parentsVoice?.status === "contributed" ? (
                  <>
                    <p className="text-stone-700">
                      <strong>Attribution:</strong>{" "}
                      {viewingTwoYearCheck.parentsVoice.contributorName} (
                      {viewingTwoYearCheck.parentsVoice.recordedMethod})
                    </p>
                    {viewingTwoYearCheck.parentsVoice.linkedAreas?.length >
                      0 && (
                      <div className="flex flex-wrap gap-1">
                        {viewingTwoYearCheck.parentsVoice.linkedAreas.map(
                          (area) => (
                            <span
                              key={area}
                              className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-900"
                            >
                              {area}
                            </span>
                          )
                        )}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {PARENTS_VOICE_PROMPTS.map((q) => {
                        const ans =
                          viewingTwoYearCheck.parentsVoice?.answers?.[q.key];
                        if (!ans) return null;
                        return (
                          <div
                            key={q.key}
                            className="rounded-xl bg-white border border-emerald-100 p-2.5"
                          >
                            <p className="font-semibold text-stone-800 text-[11px]">
                              {q.label}
                            </p>
                            <p className="text-stone-600 mt-0.5">{ans}</p>
                          </div>
                        );
                      })}
                    </div>
                    {viewingTwoYearCheck.parentsVoice
                      .influenceOnAssessmentAndIlp && (
                      <div className="rounded-xl bg-white border border-emerald-200 p-2.5">
                        <p className="font-bold text-emerald-950 text-[11px]">
                          How Parents&apos; Views Influenced Assessment &amp; ILP
                        </p>
                        <p className="text-stone-700 mt-0.5">
                          {
                            viewingTwoYearCheck.parentsVoice
                              .influenceOnAssessmentAndIlp
                          }
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-amber-950">
                      Parents have not yet contributed to this check.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleLogParentsVoiceFollowUp(viewingTwoYearCheck.id)
                      }
                      className="rounded-lg bg-amber-700 text-white px-3 py-1 font-semibold"
                    >
                      Log Parent Follow-Up ✓
                    </button>
                  </div>
                )}

                {viewingTwoYearCheck.parentsVoice?.followUps?.length > 0 && (
                  <div className="pt-1 text-[11px] text-stone-600">
                    <p className="font-semibold text-stone-800">
                      Follow-Up Log:
                    </p>
                    {viewingTwoYearCheck.parentsVoice.followUps.map((f, i) => (
                      <p key={i}>
                        {f.date} ({f.by}): {f.note}
                      </p>
                    ))}
                  </div>
                )}

                {viewingTwoYearCheck.parentsVoice?.amendments?.length > 0 && (
                  <div className="pt-2 border-t border-emerald-200/70 text-[11px] text-stone-600 space-y-0.5">
                    <p className="font-semibold text-stone-800">
                      Attribution &amp; Amendment Trail:
                    </p>
                    {viewingTwoYearCheck.parentsVoice.amendments.map((am, i) => (
                      <p key={i}>
                        <strong>{am.date}</strong> · {am.by}: {am.note}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-2">
                <p className="font-bold text-stone-900">
                  2. Prime Areas Summary (EYFS)
                </p>
                <p>
                  <strong>Communication &amp; Language:</strong>{" "}
                  {viewingTwoYearCheck.commSummary}
                </p>
                <p>
                  <strong>Personal, Social &amp; Emotional Development:</strong>{" "}
                  {viewingTwoYearCheck.psedSummary}
                </p>
                <p>
                  <strong>Physical Development:</strong>{" "}
                  {viewingTwoYearCheck.physSummary}
                </p>
                {viewingTwoYearCheck.areasLessThanExpected && (
                  <p className="pt-1">
                    <strong>Areas Less Than Expected:</strong>{" "}
                    {viewingTwoYearCheck.areasLessThanExpected}
                  </p>
                )}
                {viewingTwoYearCheck.delayConcerns && (
                  <p>
                    <strong>Possible Developmental Delay Concerns:</strong>{" "}
                    {viewingTwoYearCheck.delayConcerns}
                  </p>
                )}
                {viewingTwoYearCheck.plannedStrategies && (
                  <p>
                    <strong>Planned Strategies &amp; Agreed Actions:</strong>{" "}
                    {viewingTwoYearCheck.plannedStrategies}
                  </p>
                )}
                <p className="text-emerald-800 font-semibold pt-1">
                  {viewingTwoYearCheck.hvLink} ·{" "}
                  {viewingTwoYearCheck.parentShared
                    ? "Shared with Parents ✓"
                    : "Ready to Share"}
                </p>
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() =>
                    handleFeedTwoYearCheckToApdr(viewingTwoYearCheck)
                  }
                  className="rounded-xl border border-emerald-700 text-emerald-800 hover:bg-emerald-50 px-3.5 py-2 font-semibold"
                >
                  Create Linked APDR Cycle →
                </button>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadTwoYearCheckReport(viewingTwoYearCheck)
                    }
                    className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 font-semibold text-stone-800"
                  >
                    Download Summary (.txt)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 font-semibold"
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Consolidated Child Profile Modal with Continuous APDR Journey */}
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

              {/* Continuous Assess -> Plan -> Do -> Review Journey (Manager / Inspector View) */}
              {(() => {
                const childSend = getChildSendSummary(profChild.id);
                const childTwoYearChecks = twoYearChecks.filter(
                  (c) => c.childId === profChild.id
                );
                const latestPlan = childSend.ilpPlans[0] || null;
                const latestReviewedPlan =
                  childSend.ilpPlans.find((p) => Boolean(p.review?.date)) ||
                  null;

                const parentsVoiceTimeline = [
                  ...childTwoYearChecks.map((chk) => ({
                    id: `pv-2yr-${chk.id}`,
                    date:
                      chk.parentsVoice?.dateRecorded ||
                      chk.completedDate ||
                      "",
                    source: "Two-Year Progress Check",
                    contributor:
                      chk.parentsVoice?.status === "contributed"
                        ? chk.parentsVoice.contributorName
                        : "Pending follow-up",
                    text:
                      chk.parentsVoice?.status === "contributed"
                        ? chk.parentsVoice.influenceOnAssessmentAndIlp ||
                          chk.parentsVoice.answers?.homeSupport ||
                          chk.parentsVoice.answers?.homeEnjoys ||
                          "Parents' Voice recorded."
                        : "Awaiting parent contribution.",
                    pending: chk.parentsVoice?.status !== "contributed",
                  })),
                  ...childSend.ilpPlans.flatMap((p) => {
                    const items = [];
                    if (p.assess?.parentVoice) {
                      items.push({
                        id: `pv-ass-${p.id}`,
                        date: p.assess.date || "",
                        source: `APDR Cycle #${p.cycleNumber} (Assess)`,
                        contributor: "Parent / Carer",
                        text: p.assess.parentVoice,
                        pending: p.assess.parentVoice
                          .toLowerCase()
                          .includes("awaiting"),
                      });
                    }
                    if (p.review?.parentFeedback) {
                      items.push({
                        id: `pv-rev-${p.id}`,
                        date: p.review.date || "",
                        source: `APDR Cycle #${p.cycleNumber} (Review)`,
                        contributor: "Parent / Carer",
                        text: p.review.parentFeedback,
                        pending: false,
                      });
                    }
                    return items;
                  }),
                  ...childSend.observations
                    .filter((o) => Boolean(o.parentCarerContribution))
                    .map((o) => ({
                      id: `pv-obs-${o.id}`,
                      date: o.createdAt || "",
                      source: `Observation (${o.developmentalArea})`,
                      contributor: "Parent / Carer",
                      text: o.parentCarerContribution,
                      pending: false,
                    })),
                ];

                return (
                  <div className="space-y-4 text-xs">
                    {/* 6-Question Inspector & Manager Summary */}
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-emerald-950">
                          Manager &amp; Inspector Snapshot — One Continuous Child
                          Journey
                        </p>
                        <span className="text-[11px] font-medium text-emerald-800">
                          {childSend.ilpPlansCount} APDR cycle(s) ·{" "}
                          {childSend.observationsCount} observation(s) ·{" "}
                          {parentsVoiceTimeline.length} parent contribution(s)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            1. What did we identify?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {latestPlan?.assess?.summary ||
                              childSend.observations[0]?.whatChildCanDo ||
                              "No initial assessment recorded yet."}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            2. What did we decide to do?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {latestPlan?.plan?.targets ||
                              latestPlan?.targets ||
                              "No ILP target set yet."}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            3. What support did we provide?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {latestPlan?.doStage?.actions ||
                              "Practitioner actions pending."}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            4. What difference did it make?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {latestReviewedPlan?.review?.impact ||
                              (latestPlan
                                ? `Review scheduled for ${latestPlan.reviewDate}`
                                : "No review completed yet.")}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            5. What do we need to do next?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {latestReviewedPlan?.review?.nextDecision ||
                              childSend.observations[0]?.nextSteps ||
                              "Continue monitoring & planned review."}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-200/70 p-2.5">
                          <p className="font-bold text-stone-900">
                            6. How were parents involved?
                          </p>
                          <p className="text-stone-600 mt-0.5">
                            {parentsVoiceTimeline[0]
                              ? `${parentsVoiceTimeline[0].source}: ${parentsVoiceTimeline[0].text}`
                              : "No parent contribution logged yet."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive ILP Targets, Evidence Linking & Progress History */}
                    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-stone-900">
                          Linked ILP Targets &amp; Progress History (Click any
                          target to inspect evidence)
                        </p>
                      </div>

                      {childSend.ilpPlans.length === 0 ? (
                        <p className="text-stone-600">
                          No Assess–Plan–Do–Review cycles recorded yet for{" "}
                          {profChild.firstName}.
                        </p>
                      ) : (
                        childSend.ilpPlans.map((plan) => {
                          const rem = evaluateReviewReminder(
                            plan.reviewDate,
                            Boolean(plan.review?.date)
                          );
                          const isExpanded =
                            expandedProfilePlanId === plan.id ||
                            (expandedProfilePlanId === null &&
                              plan.id === latestPlan?.id);
                          const linkedAssessObs = childObservations.find(
                            (o) => o.id === plan.linkedObservationId
                          );
                          const linkedReviewObs = childObservations.find(
                            (o) => o.id === plan.review?.linkedObservationId
                          );
                          const prevCycle = plan.previousCycleId
                            ? ilpPlans.find(
                                (p) => p.id === plan.previousCycleId
                              )
                            : null;

                          return (
                            <div
                              key={plan.id}
                              className="rounded-xl border border-stone-200 bg-white overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProfilePlanId(
                                    isExpanded ? "" : plan.id
                                  )
                                }
                                className="w-full text-left p-3.5 hover:bg-stone-50/80 transition flex flex-wrap items-center justify-between gap-2"
                              >
                                <div>
                                  <p className="font-bold text-stone-900">
                                    Cycle #{plan.cycleNumber} ·{" "}
                                    {plan.areaOfNeed}
                                    {prevCycle && (
                                      <span className="ml-1.5 text-[10px] font-normal text-stone-500">
                                        (Linked from Cycle #
                                        {prevCycle.cycleNumber})
                                      </span>
                                    )}
                                  </p>
                                  <p className="text-[11px] text-stone-600 mt-0.5">
                                    Target:{" "}
                                    {plan.plan?.targets || plan.targets}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                                    Stage: {plan.apdrStage}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      rem.status === "overdue"
                                        ? "bg-rose-100 text-rose-900"
                                        : rem.status === "due_soon"
                                        ? "bg-amber-100 text-amber-950"
                                        : "bg-emerald-100 text-emerald-900"
                                    }`}
                                  >
                                    {rem.label}
                                  </span>
                                  <span className="text-[11px] font-bold text-stone-400">
                                    {isExpanded ? "▲" : "▼"}
                                  </span>
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-stone-100 p-3.5 space-y-3 bg-stone-50/40">
                                  {/* What Changed (Initial Assessment vs Review) */}
                                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                                    <div>
                                      <p className="font-bold text-indigo-950">
                                        Starting Point (Assess ·{" "}
                                        {plan.assess?.date || "N/A"})
                                      </p>
                                      <p className="text-stone-700 mt-0.5">
                                        {plan.assess?.summary || "Not recorded"}
                                      </p>
                                      {linkedAssessObs && (
                                        <p className="mt-1 text-[10px] text-indigo-900 bg-white/80 rounded-lg px-2 py-1 border border-indigo-100">
                                          <strong>Linked Obs:</strong> [
                                          {linkedAssessObs.createdAt}]{" "}
                                          {linkedAssessObs.whatChildCanDo}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <p className="font-bold text-emerald-950">
                                        What Changed (Review ·{" "}
                                        {plan.review?.date || "In Progress"})
                                      </p>
                                      <p className="text-stone-700 mt-0.5">
                                        {plan.review?.impact ||
                                          `Support currently underway; review due ${plan.reviewDate}.`}
                                      </p>
                                      {linkedReviewObs && (
                                        <p className="mt-1 text-[10px] text-emerald-900 bg-white/80 rounded-lg px-2 py-1 border border-emerald-100">
                                          <strong>Review Obs:</strong> [
                                          {linkedReviewObs.createdAt}]{" "}
                                          {linkedReviewObs.whatChildCanDo}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                    <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                                      <p className="font-bold text-stone-900">
                                        DO — Practitioner Actions (
                                        {plan.doStage?.practitioner ||
                                          "Pending"}
                                        )
                                      </p>
                                      <p className="text-stone-700 mt-0.5">
                                        {plan.doStage?.actions ||
                                          "Not yet recorded"}
                                      </p>
                                    </div>
                                    <div className="rounded-lg bg-white border border-stone-200 p-2.5">
                                      <p className="font-bold text-stone-900">
                                        Parents&apos; Voice &amp; Review
                                        Decision
                                      </p>
                                      <p className="text-stone-700 mt-0.5">
                                        <strong>Assess:</strong>{" "}
                                        {plan.assess?.parentVoice || "Pending"}
                                      </p>
                                      {plan.review?.parentFeedback && (
                                        <p className="text-stone-700 mt-0.5">
                                          <strong>Review:</strong>{" "}
                                          {plan.review.parentFeedback}
                                        </p>
                                      )}
                                      {plan.review?.nextDecision && (
                                        <p className="text-emerald-900 font-semibold mt-0.5">
                                          Next Decision:{" "}
                                          {plan.review.nextDecision}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {Array.isArray(plan.history) &&
                                    plan.history.length > 0 && (
                                      <div className="rounded-lg bg-white border border-stone-200 p-2.5 text-[11px] space-y-0.5">
                                        <p className="font-bold text-stone-800">
                                          Stage Audit Trail
                                        </p>
                                        {plan.history.map((h, idx) => (
                                          <p
                                            key={idx}
                                            className="text-stone-600"
                                          >
                                            <strong>{h.date}</strong> ·{" "}
                                            {h.stage} ({h.by}): {h.note}
                                          </p>
                                        ))}
                                      </div>
                                    )}

                                  <div className="flex flex-wrap justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openReviewModal(plan)}
                                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800 hover:bg-stone-50"
                                    >
                                      Update Do / Record Review
                                    </button>
                                    {plan.review?.date && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleStartNextApdrCycleFromReview(
                                            plan
                                          )
                                        }
                                        className="rounded-lg bg-emerald-800 text-white px-2.5 py-1 text-[11px] font-semibold hover:bg-emerald-900"
                                      >
                                        Feed into Next Cycle →
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Parents' Voice Chronological Timeline */}
                    <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-2">
                      <p className="font-bold text-stone-900">
                        Parents&apos; Voice Timeline (
                        {parentsVoiceTimeline.length})
                      </p>
                      {parentsVoiceTimeline.length === 0 ? (
                        <p className="text-stone-600">
                          No parent contributions logged yet for{" "}
                          {profChild.firstName}.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {parentsVoiceTimeline.map((item) => (
                            <div
                              key={item.id}
                              className={`rounded-xl border p-2.5 text-[11px] ${
                                item.pending
                                  ? "border-amber-200 bg-amber-50/60"
                                  : "border-stone-200 bg-white"
                              }`}
                            >
                              <div className="flex flex-wrap justify-between gap-1 font-semibold text-stone-900">
                                <span>
                                  {item.source} · {item.contributor}
                                </span>
                                <span className="text-stone-500">
                                  {item.date || "Pending"}
                                </span>
                              </div>
                              <p className="text-stone-700 mt-0.5">
                                {item.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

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
                    Care, MAR &amp; Retention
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

              {/* Two-Year Progress Check & Parents' Voice in Child Profile */}
              {twoYearChecks.filter((c) => c.childId === profChild.id).length >
                0 && (
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-stone-900">
                    Progress Check at Age Two &amp; Parents&apos; Voice
                  </p>
                  {twoYearChecks
                    .filter((c) => c.childId === profChild.id)
                    .map((chk) => (
                      <div
                        key={chk.id}
                        className="rounded-xl bg-white border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold text-stone-900">
                            Completed {chk.completedDate} · Parents&apos; Voice:{" "}
                            <span
                              className={
                                chk.parentsVoice?.status === "contributed"
                                  ? "text-emerald-800"
                                  : "text-amber-800"
                              }
                            >
                              {chk.parentsVoice?.status === "contributed"
                                ? `${chk.parentsVoice.contributorName} (${chk.parentsVoice.dateRecorded})`
                                : "Pending follow-up"}
                            </span>
                          </p>
                          <p className="text-[11px] text-stone-600">
                            {chk.hvLink}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileChildId(null);
                            setViewingTwoYearCheckId(chk.id);
                          }}
                          className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          View Report
                        </button>
                      </div>
                    ))}
                </div>
              )}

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

        {/* Staff Vetting & Qualification Profile Modal */}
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
                    DBS / Vetting Ref: <strong>{profStaff.vettingRef}</strong>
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

        {/* TAB 1: FLOOR REGISTER & RATIOS */}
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
              <div className="lg:col-span-2 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-stone-900">
                    Live Room &amp; Fire Register ({checkedInChildIds.length}{" "}
                    Signed In)
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Icon
                        name="search"
                        className="h-3.5 w-3.5 text-stone-400 absolute left-2.5 top-2"
                      />
                      <input
                        type="text"
                        value={rosterSearch}
                        onChange={(e) => setRosterSearch(e.target.value)}
                        placeholder="Search child or allergy..."
                        className="rounded-xl border border-stone-300 pl-8 pr-3 py-1.5 text-xs"
                      />
                    </div>
                    <label className="flex items-center gap-1 text-xs text-stone-600">
                      <input
                        type="checkbox"
                        checked={showArchivedLeavers}
                        onChange={(e) =>
                          setShowArchivedLeavers(e.target.checked)
                        }
                      />
                      Archived
                    </label>
                    {canManageCrud && (
                      <button
                        type="button"
                        onClick={() => setShowEnrolForm((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 text-xs font-semibold"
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
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5 text-xs"
                  >
                    <p className="font-bold text-emerald-950">
                      New Child Enrolment &amp; Emergency Contacts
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
                        placeholder="Allergies / Dietary"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newFundingCode}
                        onChange={(e) => setNewFundingCode(e.target.value)}
                        placeholder="Funding Code"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newContact1}
                        onChange={(e) => setNewContact1(e.target.value)}
                        placeholder="Emergency Contact 1"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                      <input
                        type="text"
                        value={newContact2}
                        onChange={(e) => setNewContact2(e.target.value)}
                        placeholder="Emergency Contact 2"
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
                      <div className="flex flex-wrap gap-1.5">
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
                          EYPP
                        </label>
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={newDafEligible}
                            onChange={(e) =>
                              setNewDafEligible(e.target.checked)
                            }
                          />
                          DAF
                        </label>
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-800 text-white font-semibold px-4 py-1.5"
                        >
                          Save &amp; Sign In Child ✓
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {visibleRoster.map((child) => {
                    const isPresent = checkedInChildIds.includes(child.id);
                    const roomName =
                      rooms.find((r) => r.id === child.roomId)?.name || "Room";
                    return (
                      <div
                        key={child.id}
                        className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 text-xs flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedProfilePlanId(null);
                                setProfileChildId(child.id);
                              }}
                              className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                            >
                              {child.firstName} {child.lastName}
                            </button>
                            <span className="text-[11px] text-stone-500">
                              {roomName}
                            </span>
                            {child.allergies && child.allergies !== "None" && (
                              <span className="rounded-full bg-rose-100 text-rose-900 px-2 py-0.5 text-[10px] font-bold">
                                Allergy: {child.allergies}
                              </span>
                            )}
                            {child.isArchived && (
                              <span className="rounded-full bg-stone-200 text-stone-700 px-2 py-0.5 text-[10px] font-bold">
                                Archived until {child.retentionUntilDate}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-500">
                            Key Person: {child.keyPerson} · Collection PIN: ••••
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {!child.isArchived && (
                            <>
                              {isPresent ? (
                                <button
                                  type="button"
                                  onClick={() => setPinSignOutChild(child)}
                                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1.5 font-semibold"
                                >
                                  Signed In ✓ (PIN Sign Out)
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleChildCheckIn(child)}
                                  className="rounded-lg bg-stone-900 hover:bg-stone-800 text-white px-2.5 py-1.5 font-semibold"
                                >
                                  Sign In
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditChildModal(child)}
                                className="rounded-lg border border-stone-300 bg-white hover:bg-stone-100 px-2 py-1.5 text-stone-700"
                                title="Edit Child"
                              >
                                <Icon name="edit" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleArchiveChildLeaver(child)}
                                className="rounded-lg border border-stone-300 bg-white hover:bg-stone-100 px-2 py-1.5 text-stone-700"
                                title="Archive Leaver"
                              >
                                <Icon name="archive" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-stone-900">
                  15-Second Floor Care Logs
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
                    <option value="Fluid / Bottle">Fluid / Bottle</option>
                    <option value="Play & Activity">Play &amp; Activity</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={newLogNote}
                    onChange={(e) => setNewLogNote(e.target.value)}
                    placeholder="Quick care note..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                  >
                    Log Floor Care Entry ✓
                  </button>
                </form>

                <div className="space-y-2 max-h-72 overflow-y-auto pt-1">
                  {dailyLogs.map((dl) => (
                    <div
                      key={dl.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-0.5"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>
                          {dl.childName} · {dl.type}
                        </span>
                        <span className="text-[10px] text-stone-500">
                          {dl.time}
                        </span>
                      </div>
                      <p className="text-stone-700">{dl.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAFER SLEEP, ACCIDENTS & CONSENT-GATED MAR */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Safer Sleep */}
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Icon name="moon" className="h-4 w-4 text-indigo-700" />
                Safer Sleep Checks
              </h2>
              <form
                onSubmit={handleStartSaferSleep}
                className="space-y-2.5 text-xs"
              >
                <select
                  value={newSleepChildId}
                  onChange={(e) => setNewSleepChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newSleepCotType}
                    onChange={(e) => setNewSleepCotType(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-2"
                  >
                    {COT_TYPES.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newSleepCotLabel}
                    onChange={(e) => setNewSleepCotLabel(e.target.value)}
                    placeholder="Cot Label"
                    className="rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newSleepPosition}
                    onChange={(e) => setNewSleepPosition(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-2"
                  >
                    <option value="Supine (On Back)">Supine (On Back)</option>
                    <option value="Rolled Independently">
                      Rolled Independently
                    </option>
                  </select>
                  <input
                    type="number"
                    value={newSleepTempC}
                    onChange={(e) => setNewSleepTempC(e.target.value)}
                    placeholder="Room °C"
                    className="rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div className="flex flex-wrap gap-3 text-[11px]">
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={newSleepBreathingOk}
                      onChange={(e) =>
                        setNewSleepBreathingOk(e.target.checked)
                      }
                    />
                    Breathing Regular
                  </label>
                  <label className="flex items-center gap-1">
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
                {selectedSleepChildAgeMonths !== null &&
                  selectedSleepChildAgeMonths < 6 && (
                    <label className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-300 p-2 text-[11px] font-semibold text-amber-950">
                      <input
                        type="checkbox"
                        checked={newSleepUnder6SameRoomConfirmed}
                        onChange={(e) =>
                          setNewSleepUnder6SameRoomConfirmed(e.target.checked)
                        }
                      />
                      Under 6m: Adult remaining in same room confirmed
                    </label>
                  )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2"
                >
                  Start / Log 10-Min Sleep Check ✓
                </button>
              </form>

              <div className="space-y-2 max-h-64 overflow-y-auto pt-1">
                {sleepLogs.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{s.childLabel}</span>
                      <span className="text-[11px] text-indigo-800">
                        {s.endedAt ? `Ended ${s.endedAt}` : `Since ${s.startedAt}`}
                      </span>
                    </div>
                    <p className="text-stone-600">{s.cotIdentifier}</p>
                    <p className="text-[11px] text-stone-700">
                      {s.sleepPosition}
                    </p>
                    {!s.endedAt && (
                      <button
                        type="button"
                        onClick={() => handleEndSaferSleep(s.id)}
                        className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        End Sleep Session
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Accidents & 14-Day Ofsted Tracker */}
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Icon name="alert" className="h-4 w-4 text-rose-700" />
                Accidents &amp; Ofsted 14-Day Duty
              </h2>
              <form
                onSubmit={handleLogAccident}
                className="space-y-2.5 text-xs"
              >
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
                    className="rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={accLocation}
                    onChange={(e) => setAccLocation(e.target.value)}
                    placeholder="Exact location"
                    className="rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={accSummary}
                  onChange={(e) => setAccSummary(e.target.value)}
                  placeholder="Exact injury & circumstances..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <input
                  type="text"
                  value={accFirstAid}
                  onChange={(e) => setAccFirstAid(e.target.value)}
                  placeholder="First aid administered"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <label className="flex items-center gap-1.5 font-semibold text-rose-900">
                  <input
                    type="checkbox"
                    checked={accIsSeriousOfsted}
                    onChange={(e) => setAccIsSeriousOfsted(e.target.checked)}
                  />
                  Serious injury (starts 14-day Ofsted notification tracker)
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2"
                >
                  Log Accident Report ✓
                </button>
              </form>

              <div className="space-y-2 max-h-60 overflow-y-auto pt-1">
                {accidentReports.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <p className="font-bold text-stone-900">
                      {a.childName} · {a.time} ({a.location})
                    </p>
                    <p className="text-stone-700">{a.summary}</p>
                    {a.isSeriousOfsted && (
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-rose-800">
                          Ofsted Due: {a.ofstedDeadlineIso}
                        </span>
                        {a.ofstedNotifiedAt ? (
                          <span className="text-[11px] font-bold text-emerald-700">
                            Notified {a.ofstedNotifiedAt} ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkOfstedNotified(a.id)}
                            className="rounded-lg bg-rose-800 text-white px-2 py-1 text-[11px] font-semibold"
                          >
                            Mark Notified
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Consent-Gated MAR */}
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Icon name="heart" className="h-4 w-4 text-emerald-700" />
                Medication Consent &amp; MAR
              </h2>

              <form
                onSubmit={handleSaveMedicationConsent}
                className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
              >
                <p className="font-bold text-stone-800">
                  1. Written Parental Consent
                </p>
                <select
                  value={consentChildId}
                  onChange={(e) => setConsentChildId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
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
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    required
                    value={consentDose}
                    onChange={(e) => setConsentDose(e.target.value)}
                    placeholder="Authorised Dose"
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={consentReason}
                  onChange={(e) => setConsentReason(e.target.value)}
                  placeholder="Clinical reason"
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <input
                  type="text"
                  required
                  value={consentParentSig}
                  onChange={(e) => setConsentParentSig(e.target.value)}
                  placeholder="Parent/Carer Signed Name"
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-stone-900 text-white font-semibold py-1.5"
                >
                  Save Written Consent ✓
                </button>
              </form>

              <form onSubmit={handleLogMarDose} className="space-y-2 text-xs">
                <p className="font-bold text-stone-800">
                  2. Administer Dose (Consent-Gated)
                </p>
                <select
                  value={marChildId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setMarChildId(nextId);
                    const first = medicationConsents.find(
                      (mc) => mc.childId === nextId
                    );
                    setMarSelectedConsentId(first ? first.id : "");
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                {validConsentsForSelectedMarChild.length === 0 ? (
                  <p className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-950">
                    No written parental consent on file for this child.
                  </p>
                ) : (
                  <>
                    <select
                      value={marSelectedConsentId}
                      onChange={(e) => setMarSelectedConsentId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {validConsentsForSelectedMarChild.map((mc) => (
                        <option key={mc.id} value={mc.id}>
                          {mc.medicationName} ({mc.authorisedDose}) — Signed:{" "}
                          {mc.parentSignature}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="time"
                        required
                        value={marTimeGiven}
                        onChange={(e) => setMarTimeGiven(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <input
                        type="text"
                        value={marWitnessName}
                        onChange={(e) => setMarWitnessName(e.target.value)}
                        placeholder="Witness (Optional)"
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingMarDose}
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2"
                    >
                      {isSavingMarDose ? "Saving..." : "Log MAR Dose ✓"}
                    </button>
                  </>
                )}
              </form>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {medicationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-stone-900">
                        {m.childName} · {m.medicationName} ({m.dose})
                      </p>
                      <p className="text-[11px] text-stone-600">
                        Given {m.timeGiven}
                      </p>
                    </div>
                    {m.parentInformedAt ? (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Parent Informed {m.parentInformedAt} ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleMarkMarParentInformed(m.id)}
                        className="rounded-lg bg-amber-700 text-white px-2 py-1 text-[11px] font-semibold"
                      >
                        Inform Parent
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SEND, CONNECTED APDR CYCLES & TWO-YEAR PROGRESS CHECK */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Connected Assess -> Plan -> Do -> Review Cycle Builder */}
              <div className="lg:col-span-2 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Connected Assess → Plan → Do → Review (APDR) Cycles
                    </h2>
                    <p className="text-[11px] text-stone-500">
                      Link observations &amp; parent views directly into ILP
                      targets, practitioner actions, and reviews.
                    </p>
                  </div>
                  {apdrDueCount > 0 && (
                    <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-950">
                      {apdrDueCount} Review Reminder(s)
                    </span>
                  )}
                </div>

                <form
                  onSubmit={handleAddIlp}
                  className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-emerald-950">
                      Start New Connected APDR Cycle
                      {ilpFromCycleId ? " (Continuing from Review)" : ""}
                    </p>
                    {ilpFromCycleId && (
                      <button
                        type="button"
                        onClick={() => setIlpFromCycleId(null)}
                        className="text-[11px] text-stone-500 underline"
                      >
                        Clear cycle link
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={ilpChildId}
                      onChange={(e) => setIlpChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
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
                      placeholder="Area of Need (e.g. Communication & Language)"
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                    <input
                      type="date"
                      value={ilpReviewDate}
                      onChange={(e) => setIlpReviewDate(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                      title="Target Review Date"
                    />
                  </div>

                  <select
                    value={ilpLinkedObsId}
                    onChange={(e) => setIlpLinkedObsId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    <option value="">
                      Link Supporting Assessment Observation (Optional)
                    </option>
                    {observationsForIlpChild.map((obs) => (
                      <option key={obs.id} value={obs.id}>
                        [{obs.createdAt}] {obs.developmentalArea}:{" "}
                        {obs.whatChildCanDo.slice(0, 65)}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <textarea
                      rows={2}
                      required
                      value={ilpAssessSummary}
                      onChange={(e) => setIlpAssessSummary(e.target.value)}
                      placeholder="1. ASSESS — Strengths, interests & emerging skills..."
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                    <textarea
                      rows={2}
                      value={ilpParentVoice}
                      onChange={(e) => setIlpParentVoice(e.target.value)}
                      placeholder="Parents' Voice at Assess — What have parents noticed at home?"
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                    <textarea
                      rows={2}
                      required
                      value={ilpTargets}
                      onChange={(e) => setIlpTargets(e.target.value)}
                      placeholder="2. PLAN — Identified priorities & ILP target..."
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                    <textarea
                      rows={2}
                      value={ilpDoActions}
                      onChange={(e) => setIlpDoActions(e.target.value)}
                      placeholder="3. DO — Daily activities, strategies & practitioner support..."
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-4 py-2"
                    >
                      Save APDR Cycle ✓
                    </button>
                  </div>
                </form>

                {/* Active APDR Cycles List */}
                <div className="space-y-3">
                  {ilpPlans.map((plan) => {
                    const child = childrenRoster.find(
                      (c) => c.id === plan.childId
                    );
                    const rem = evaluateReviewReminder(
                      plan.reviewDate,
                      Boolean(plan.review?.date)
                    );
                    return (
                      <div
                        key={plan.id}
                        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 text-xs space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedProfilePlanId(plan.id);
                                setProfileChildId(plan.childId);
                              }}
                              className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                            >
                              {child
                                ? `${child.firstName} ${child.lastName}`
                                : "Child"}{" "}
                              · Cycle #{plan.cycleNumber} ({plan.areaOfNeed})
                            </button>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                rem.status === "overdue"
                                  ? "bg-rose-100 text-rose-900"
                                  : rem.status === "due_soon"
                                  ? "bg-amber-100 text-amber-950"
                                  : "bg-emerald-100 text-emerald-900"
                              }`}
                            >
                              {rem.label}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => openReviewModal(plan)}
                              className="rounded-lg border border-stone-300 bg-white hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                            >
                              Update Do / Record Review
                            </button>
                            {plan.review?.date && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStartNextApdrCycleFromReview(plan)
                                }
                                className="rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Feed into Next Cycle →
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                            <p className="font-bold text-stone-900">
                              1. Assess
                            </p>
                            <p className="text-stone-600">
                              {plan.assess?.summary}
                            </p>
                            <p className="text-[10px] text-stone-400">
                              {plan.assess?.date || "—"} ·{" "}
                              {plan.assess?.practitioner || "Pending"}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                            <p className="font-bold text-stone-900">2. Plan</p>
                            <p className="text-stone-600">
                              {plan.plan?.targets || plan.targets}
                            </p>
                            <p className="text-[10px] text-stone-400">
                              {plan.plan?.date || "—"} ·{" "}
                              {plan.plan?.practitioner || "Pending"}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                            <p className="font-bold text-stone-900">3. Do</p>
                            <p className="text-stone-600">
                              {plan.doStage?.actions || "Pending"}
                            </p>
                            <p className="text-[10px] text-stone-400">
                              {plan.doStage?.date || "—"} ·{" "}
                              {plan.doStage?.practitioner || "Pending"}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                            <p className="font-bold text-stone-900">
                              4. Review
                            </p>
                            <p className="text-stone-600">
                              {plan.review?.impact || `Due ${plan.reviewDate}`}
                            </p>
                            <p className="text-[10px] text-stone-400">
                              {plan.review?.date || `Due ${plan.reviewDate}`}{" "}
                              {plan.review?.practitioner
                                ? `· ${plan.review.practitioner}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        {Array.isArray(plan.history) &&
                          plan.history.length > 0 && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedApdrAuditIds((prev) => ({
                                    ...prev,
                                    [plan.id]: !prev[plan.id],
                                  }))
                                }
                                className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 underline decoration-stone-300"
                              >
                                {expandedApdrAuditIds[plan.id]
                                  ? `Hide Cycle Audit & Amendment Trail (${plan.history.length})`
                                  : `Show Cycle Audit & Amendment Trail (${plan.history.length})`}
                              </button>
                              {expandedApdrAuditIds[plan.id] && (
                                <div className="mt-2 rounded-xl border border-stone-200 bg-white p-2.5 space-y-1 text-[11px]">
                                  {plan.history.map((h, idx) => (
                                    <p key={idx} className="text-stone-700">
                                      <strong>{h.date}</strong> ·{" "}
                                      <span className="font-semibold text-emerald-900">
                                        {h.stage}
                                      </span>{" "}
                                      ({h.by}): {h.note}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* EYFS Observations & Costed Provisions */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3">
                  <h2 className="text-sm font-bold text-stone-900">
                    EYFS Observations (Evidence)
                  </h2>
                  <form
                    onSubmit={handleAddObservation}
                    className="space-y-2 text-xs"
                  >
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
                      {PRIME_DEVELOPMENTAL_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                      <option value="Literacy">Literacy</option>
                      <option value="Mathematics">Mathematics</option>
                    </select>
                    <textarea
                      rows={2}
                      required
                      value={obsWhatCanDo}
                      onChange={(e) => setObsWhatCanDo(e.target.value)}
                      placeholder="What can the child do now?"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <input
                      type="text"
                      value={obsNextSteps}
                      onChange={(e) => setObsNextSteps(e.target.value)}
                      placeholder="Suggested next steps"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <input
                      type="text"
                      value={obsParentVoice}
                      onChange={(e) => setObsParentVoice(e.target.value)}
                      placeholder="Parent/carer comment (Optional)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-stone-900 text-white font-semibold py-2"
                    >
                      Save Observation ✓
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3">
                  <h2 className="text-sm font-bold text-stone-900">
                    Costed SEND / EYPP / DAF Provision
                  </h2>
                  <form
                    onSubmit={handleAddProvision}
                    className="space-y-2 text-xs"
                  >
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
                      placeholder="Intervention / resource"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <input
                      type="number"
                      step="1"
                      value={provCost}
                      onChange={(e) => setProvCost(e.target.value)}
                      placeholder={`Cost (${currency})`}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-800 text-white font-semibold py-2"
                    >
                      Record Costed Provision ✓
                    </button>
                  </form>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {provisions.map((pr) => (
                      <div
                        key={pr.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                      >
                        <p className="font-bold text-stone-900">
                          {pr.childName} · {currency}
                          {Number(pr.costAllocated || 0).toFixed(2)}
                        </p>
                        <p className="text-stone-600">{pr.intervention}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Two-Year Progress Check & Dedicated Parents' Voice */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-3 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Progress Check at Age Two &amp; Parents&apos; Voice (24–36
                      Months)
                    </h2>
                    <p className="text-[11px] text-stone-500">
                      Capture home insights first so Parents&apos; Voice informs
                      the Prime Areas summary &amp; ILP.
                    </p>
                  </div>
                </div>

                {selectedTwoYearChildAgeMonths !== null &&
                  (selectedTwoYearChildAgeMonths < 24 ||
                    selectedTwoYearChildAgeMonths > 36) && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-950">
                      Advisory: Selected child is currently{" "}
                      <strong>{selectedTwoYearChildAgeMonths} months old</strong>{" "}
                      (EYFS Two-Year Progress Check is typically completed
                      between 24 and 36 months).
                    </div>
                  )}

                <form
                  onSubmit={handleSaveTwoYearCheck}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select
                      value={twoYearChildId}
                      onChange={(e) => setTwoYearChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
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
                      className="rounded-xl border border-stone-300 px-3 py-2"
                      title="Health Visitor Integrated Review Date"
                    />
                  </div>

                  {/* Dedicated Parents' Voice Section */}
                  <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-emerald-950">
                        Section A — Parents&apos; Voice (Informing the
                        Assessment)
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTwoYearParentStatus("contributed")}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            twoYearParentStatus === "contributed"
                              ? "bg-emerald-800 text-white"
                              : "bg-white border border-stone-300 text-stone-700"
                          }`}
                        >
                          Parent Contributed
                        </button>
                        <button
                          type="button"
                          onClick={() => setTwoYearParentStatus("awaiting")}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            twoYearParentStatus === "awaiting"
                              ? "bg-amber-700 text-white"
                              : "bg-white border border-stone-300 text-stone-700"
                          }`}
                        >
                          Not Yet Contributed
                        </button>
                      </div>
                    </div>

                    {twoYearParentStatus === "awaiting" ? (
                      <p className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-950">
                        This check will be flagged as{" "}
                        <strong>Parents&apos; Voice Pending</strong> so staff
                        can track and log follow-up invitations.
                      </p>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={twoYearParentName}
                            onChange={(e) =>
                              setTwoYearParentName(e.target.value)
                            }
                            placeholder="Parent / Carer Name (Attribution)"
                            className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                          />
                          <select
                            value={twoYearParentMethod}
                            onChange={(e) =>
                              setTwoYearParentMethod(e.target.value)
                            }
                            className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                          >
                            <option value="Parent direct comment">
                              Parent direct comment
                            </option>
                            <option value="Conversation recorded by practitioner">
                              Conversation recorded by practitioner
                            </option>
                          </select>
                          <input
                            type="date"
                            value={twoYearParentDate}
                            onChange={(e) =>
                              setTwoYearParentDate(e.target.value)
                            }
                            className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-stone-700 text-[11px]">
                            Link to Prime Areas:
                          </span>
                          {PRIME_DEVELOPMENTAL_AREAS.map((area) => {
                            const active = twoYearParentAreas.includes(area);
                            return (
                              <button
                                key={area}
                                type="button"
                                onClick={() =>
                                  setTwoYearParentAreas((prev) =>
                                    active
                                      ? prev.filter((a) => a !== area)
                                      : [...prev, area]
                                  )
                                }
                                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                                  active
                                    ? "bg-emerald-800 text-white"
                                    : "bg-white border border-stone-300 text-stone-700"
                                }`}
                              >
                                {area}
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {PARENTS_VOICE_PROMPTS.map((prompt) => (
                            <div key={prompt.key} className="space-y-1">
                              <label className="block font-semibold text-stone-700 text-[11px]">
                                {prompt.label}
                              </label>
                              <input
                                type="text"
                                value={twoYearParentAnswers[prompt.key] || ""}
                                onChange={(e) =>
                                  setTwoYearParentAnswers((prev) => ({
                                    ...prev,
                                    [prompt.key]: e.target.value,
                                  }))
                                }
                                placeholder={prompt.placeholder}
                                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                              />
                            </div>
                          ))}
                        </div>

                        <div>
                          <label className="block font-semibold text-emerald-950 text-[11px] mb-1">
                            How have parents&apos; views influenced this
                            assessment &amp; ILP?
                          </label>
                          <textarea
                            rows={2}
                            value={twoYearParentInfluence}
                            onChange={(e) =>
                              setTwoYearParentInfluence(e.target.value)
                            }
                            placeholder="Record how home insights shaped identified priorities, strategies or ILP targets..."
                            className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Section B: EYFS Prime Areas & DfE Statutory Summary */}
                  <div className="space-y-2.5">
                    <p className="font-bold text-stone-900">
                      Section B — Prime Areas Summary &amp; Planned Strategies
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <textarea
                        rows={2}
                        required
                        value={twoYearCommSummary}
                        onChange={(e) => setTwoYearCommSummary(e.target.value)}
                        placeholder="Communication & Language — strengths & current development..."
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <textarea
                        rows={2}
                        required
                        value={twoYearPsedSummary}
                        onChange={(e) => setTwoYearPsedSummary(e.target.value)}
                        placeholder="Personal, Social & Emotional Development — strengths & current development..."
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <textarea
                        rows={2}
                        required
                        value={twoYearPhysSummary}
                        onChange={(e) => setTwoYearPhysSummary(e.target.value)}
                        placeholder="Physical Development — strengths & current development..."
                        className="md:col-span-2 rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <textarea
                        rows={2}
                        value={twoYearLessThanExpected}
                        onChange={(e) =>
                          setTwoYearLessThanExpected(e.target.value)
                        }
                        placeholder="Areas where progress is less than expected (if any)..."
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <textarea
                        rows={2}
                        value={twoYearDelayConcerns}
                        onChange={(e) =>
                          setTwoYearDelayConcerns(e.target.value)
                        }
                        placeholder="Any concerns about possible developmental delay / SEND..."
                        className="rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <textarea
                        rows={2}
                        value={twoYearPlannedStrategies}
                        onChange={(e) =>
                          setTwoYearPlannedStrategies(e.target.value)
                        }
                        placeholder="Planned strategies & agreed actions to support progress at nursery & home..."
                        className="md:col-span-2 rounded-xl border border-stone-300 px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-1.5 font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={twoYearParentShared}
                        onChange={(e) =>
                          setTwoYearParentShared(e.target.checked)
                        }
                      />
                      Shared written summary with parent/carer
                    </label>
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-4 py-2"
                    >
                      Save Two-Year Progress Check ✓
                    </button>
                  </div>
                </form>

                {twoYearChecks.length > 0 && (
                  <div className="space-y-2.5 pt-3 border-t border-stone-100">
                    <p className="text-xs font-bold text-stone-800">
                      Completed Two-Year Progress Checks ({twoYearChecks.length}
                      )
                    </p>
                    {twoYearChecks.map((chk) => {
                      const pvPending =
                        chk.parentsVoice?.status !== "contributed";
                      return (
                        <div
                          key={chk.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-bold text-stone-900">
                                {chk.childName} · {chk.completedDate}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  pvPending
                                    ? "bg-amber-100 text-amber-950"
                                    : "bg-emerald-100 text-emerald-900"
                                }`}
                              >
                                {pvPending
                                  ? "Parents' Voice Pending"
                                  : `Parents' Voice: ${chk.parentsVoice.contributorName}`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {pvPending && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleLogParentsVoiceFollowUp(chk.id)
                                  }
                                  className="rounded-lg bg-amber-700 hover:bg-amber-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  Log Follow-Up
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setViewingTwoYearCheckId(chk.id)}
                                className="rounded-lg border border-stone-300 bg-white hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                              >
                                View / Share Report
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleFeedTwoYearCheckToApdr(chk)
                                }
                                className="rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Link to APDR →
                              </button>
                            </div>
                          </div>
                          <p className="text-stone-700">{chk.primeSummary}</p>
                          {chk.parentsVoice?.influenceOnAssessmentAndIlp && (
                            <p className="text-[11px] text-emerald-900">
                              <strong>Parents&apos; Influence:</strong>{" "}
                              {chk.parentsVoice.influenceOnAssessmentAndIlp}
                            </p>
                          )}
                          <p className="text-[11px] text-stone-500">
                            {chk.hvLink}
                            {chk.parentsVoice?.followUps?.length > 0
                              ? ` · Follow-ups logged: ${chk.parentsVoice.followUps.length}`
                              : ""}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FAMILIES, INVOICES & DIGEST */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900">
                Family &amp; Key Person Feed
              </h2>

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

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Icon name="card" className="h-4 w-4 text-emerald-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Funded &amp; TFC Invoices
                </h2>
              </div>

              <form onSubmit={handleCreateInvoice} className="space-y-2.5">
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
                        Net Due: {currency}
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

        {/* TAB 4B: PARENT PORTAL */}
        {activeTab === "guardian_portal" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <h2 className="text-base font-bold text-stone-900">
                Welcome, {currentUser.name} · {activeSetting.name}
              </h2>
              <p className="text-xs text-stone-600 mt-1">
                Manage your child&apos;s 4-digit Collection PIN, share your{" "}
                <strong>Parents&apos; Voice</strong> on active learning plans,
                and contribute directly to the{" "}
                <strong>Two-Year Progress Check</strong>.
              </p>
            </div>

            {guardianChildren.map((gc) => {
              const childPlans = ilpPlans.filter((p) => p.childId === gc.id);
              const existingTwoYear = twoYearChecks.find(
                (c) => c.childId === gc.id
              );
              return (
                <div key={gc.id} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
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
                        Allergies: <strong>{gc.allergies}</strong> · Funding
                        Code: <strong>{gc.fundingCode}</strong>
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

                    {/* Direct Parents' Voice on Active APDR Cycle */}
                    <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm space-y-3 text-xs">
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">
                          Share Parents&apos; Voice on Learning Plan (APDR)
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          Your dated contribution feeds straight into{" "}
                          {gc.firstName}&apos;s Assess–Plan–Do–Review record.
                        </p>
                      </div>

                      {childPlans.length === 0 ? (
                        <p className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-stone-600">
                          No active APDR learning plans yet for {gc.firstName}.
                        </p>
                      ) : (
                        <form
                          onSubmit={(e) => handleGuardianSubmitApdrVoice(e, gc)}
                          className="space-y-2.5"
                        >
                          <select
                            value={guardianApdrPlanId || childPlans[0].id}
                            onChange={(e) =>
                              setGuardianApdrPlanId(e.target.value)
                            }
                            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                          >
                            {childPlans.map((p) => (
                              <option key={p.id} value={p.id}>
                                Cycle #{p.cycleNumber} · {p.areaOfNeed} (
                                {p.apdrStage})
                              </option>
                            ))}
                          </select>
                          <div className="rounded-xl bg-emerald-50/50 border border-emerald-200/70 p-2.5 text-[11px] text-stone-700">
                            <strong>Current Target:</strong>{" "}
                            {(
                              childPlans.find(
                                (p) =>
                                  p.id ===
                                  (guardianApdrPlanId || childPlans[0].id)
                              ) || childPlans[0]
                            ).plan?.targets || childPlans[0].targets}
                          </div>
                          <textarea
                            rows={2}
                            required
                            value={guardianApdrVoiceText}
                            onChange={(e) =>
                              setGuardianApdrVoiceText(e.target.value)
                            }
                            placeholder={`What have you noticed ${gc.firstName} doing at home recently?`}
                            className="w-full rounded-xl border border-stone-300 px-3 py-2"
                          />
                          <button
                            type="submit"
                            className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2"
                          >
                            Submit Parents&apos; Voice Update ✓
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* Direct Two-Year Progress Check Parents' Voice Form */}
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">
                          Two-Year Progress Check — Parents&apos; Voice
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          Share what you know about {gc.firstName} at home so
                          your views shape the assessment &amp; next steps.
                        </p>
                      </div>
                      {existingTwoYear && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            existingTwoYear.parentsVoice?.status ===
                            "contributed"
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-amber-100 text-amber-950"
                          }`}
                        >
                          {existingTwoYear.parentsVoice?.status ===
                          "contributed"
                            ? `Submitted ${existingTwoYear.parentsVoice.dateRecorded} ✓`
                            : "Your Input Requested"}
                        </span>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => handleGuardianSubmitTwoYearVoice(e, gc)}
                      className="space-y-3"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-stone-700 text-[11px]">
                          Related Areas:
                        </span>
                        {PRIME_DEVELOPMENTAL_AREAS.map((area) => {
                          const active = guardianTwoYearAreas.includes(area);
                          return (
                            <button
                              key={area}
                              type="button"
                              onClick={() =>
                                setGuardianTwoYearAreas((prev) =>
                                  active
                                    ? prev.filter((a) => a !== area)
                                    : [...prev, area]
                                )
                              }
                              className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                                active
                                  ? "bg-emerald-800 text-white"
                                  : "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {area}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {PARENTS_VOICE_PROMPTS.map((prompt) => (
                          <div key={prompt.key} className="space-y-1">
                            <label className="block font-semibold text-stone-700 text-[11px]">
                              {prompt.label}
                            </label>
                            <input
                              type="text"
                              value={guardianTwoYearAnswers[prompt.key] || ""}
                              onChange={(e) =>
                                setGuardianTwoYearAnswers((prev) => ({
                                  ...prev,
                                  [prompt.key]: e.target.value,
                                }))
                              }
                              placeholder={prompt.placeholder}
                              className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-4 py-2"
                        >
                          Submit Two-Year Check Parents&apos; Voice ✓
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4C: BANK STAFF COVER */}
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

        {/* TAB 5: DSL VAULT, SCR & AUDIT TRAIL */}
        {activeTab === "safeguarding" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Icon name="lock" className="h-4 w-4 text-rose-700" />
                DSL Vault
              </h2>

              {!canAccessSafeguardingVault ? (
                <p className="rounded-xl bg-stone-100 p-3 text-xs text-stone-700">
                  Restricted to DSL &amp; Site Owner accounts.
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
                        Child Welfare / Concern
                      </option>
                      <option value="staff_allegation_2026">
                        Staff / Volunteer Allegation of Harm
                      </option>
                    </select>

                    <input
                      type="text"
                      required
                      value={sgInitials}
                      onChange={(e) => setSgInitials(e.target.value)}
                      placeholder="Child initials"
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
                          placeholder="Person subject of allegation"
                          className="w-full rounded-xl border border-rose-300 bg-rose-50/40 px-3 py-2"
                        />
                        <input
                          type="date"
                          value={sgOfstedNotifiedDate}
                          onChange={(e) =>
                            setSgOfstedNotifiedDate(e.target.value)
                          }
                          className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                        />
                      </>
                    ) : (
                      <input
                        type="text"
                        value={sgZone}
                        onChange={(e) => setSgZone(e.target.value)}
                        placeholder="Injury / body location"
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
                            ? `Allegation of Harm: ${sr.allegationSubject}`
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

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Icon name="shield" className="h-4 w-4 text-emerald-700" />
                Single Central Record (SCR)
              </h2>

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

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <Icon name="file" className="h-4 w-4 text-stone-700" />
                Audit Trail
              </h2>

              <div className="space-y-2 max-h-[380px] overflow-y-auto">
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
        )}
      </main>
    </div>
  );
}
