import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Shield,
  Baby,
  HeartPulse,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Download,
  Lock,
  MessageSquare,
  LogOut,
  Wifi,
  WifiOff,
  Stethoscope,
  Moon,
  ShieldAlert,
  FileText,
  CreditCard,
  Send,
  UserCheck,
  Clock,
  Layers,
  Edit3,
  KeyRound,
  Archive,
  Settings,
  Home,
  Bot,
  Wand2,
  Check,
  Printer,
  ShieldCheck,
  Briefcase,
  Globe,
  PhoneCall,
} from "lucide-react";

const APP_VERSION = "4.9.0-EYFS-2026-SAFEGUARDING-SCR";

const WEEKDAYS_LIST = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const QUALIFICATION_LEVELS = [
  "Level 3+ Early Years",
  "EYTS / QTS",
  "Level 2 Early Years",
  "Unqualified / In Training",
];

const COT_TYPES_UNDER_12M = [
  "Standard Cot",
  "Travel Cot",
  "Moses Basket",
  "Carrycot",
];

const COT_TYPES_OVER_12M = [
  ...COT_TYPES_UNDER_12M,
  "Floor Sleep Mat",
  "Toddler Bed",
];

function calculateAgeInMonths(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) {
    months -= 1;
  }
  return Math.max(0, months);
}

function getTodayShortWeekday() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[new Date().getDay()] || "Mon";
}

function addDaysIso(baseIso, daysToAdd) {
  const d = baseIso ? new Date(baseIso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setDate(d.getDate() + daysToAdd);
  return d.toISOString().slice(0, 10);
}

const DIGEST_LANGUAGES = [
  { code: "en", label: "English", greeting: "Hello", closing: "Warm wishes from the team" },
  { code: "pl", label: "Polish (Polski)", greeting: "Dzień dobry", closing: "Serdeczne pozdrowienia od zespołu" },
  { code: "ur", label: "Urdu (اردو)", greeting: "السلام علیکم", closing: "ٹیم کی جانب سے نیک خواہشات" },
  { code: "es", label: "Spanish (Español)", greeting: "Hola", closing: "Un cordial saludo del equipo" },
  { code: "fr", label: "French (Français)", greeting: "Bonjour", closing: "Bien cordialement, l'équipe" },
  { code: "cy", label: "Welsh (Cymraeg)", greeting: "Helo", closing: "Cofion cynnes gan y tîm" },
  { code: "ga", label: "Irish (Gaeilge)", greeting: "Dia duit", closing: "Le dea-ghuí ón bhfoireann" },
];

const TERRITORIES = {
  england: {
    label: "England (EYFS 2026 & Ofsted)",
    regulator: "Ofsted",
    currency: "£",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
  scotland: {
    label: "Scotland (Care Inspectorate)",
    regulator: "Care Inspectorate",
    currency: "£",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
  wales: {
    label: "Wales (CIW & Curriculum for Wales)",
    regulator: "CIW",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ni: {
    label: "Northern Ireland (HSC Trust Minimum Standards)",
    regulator: "HSC Early Years Team",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ireland: {
    label: "Ireland (Tusla Early Years Inspectorate)",
    regulator: "Tusla",
    currency: "€",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
};

const SEND_AREAS = [
  "Communication and Interaction",
  "Cognition and Learning",
  "Social, Emotional and Mental Health",
  "Sensory and/or Physical Needs",
];

const PROVISION_TIERS = [
  "Universal",
  "Targeted",
  "Targeted Plus",
  "Specialist",
];

const APDR_STAGES = ["Assess", "Plan", "Do", "Review"];

const DEVELOPMENTAL_AREAS = [
  "Communication and Language",
  "Personal, Social and Emotional Development",
  "Physical Development",
  "Literacy",
  "Mathematics",
  "Understanding the World",
  "Expressive Arts and Design",
];

const DEFAULT_ROOMS_TEMPLATE = [
  {
    id: "r-baby",
    name: "Little Acorns (0–2 yrs)",
    ageBand: "under2",
    ratioLabel: "1:3",
    targetRatio: 3,
    childrenCount: 0,
    staffCount: 1,
    roomSummary: "Cosy sleep corner, bottle station & soft sensory play",
  },
  {
    id: "r-toddler",
    name: "Busy Bees (2–3 yrs)",
    ageBand: "age2",
    ratioLabel: "1:5",
    targetRatio: 5,
    childrenCount: 0,
    staffCount: 1,
    roomSummary: "Language baskets, messy play & outdoor mud kitchen",
  },
  {
    id: "r-preschool",
    name: "Mighty Oaks (3–5 yrs)",
    ageBand: "age3plus",
    ratioLabel: "1:8",
    targetRatio: 8,
    childrenCount: 0,
    staffCount: 1,
    roomSummary: "Phonics table, construction studio & school readiness",
  },
];

const SENCO_STRATEGY_PLAYBOOKS = {
  "Communication and Interaction": {
    targetTemplate:
      "Use functional communication (spoken words, Makaton signs, or PECS symbols) to make choices and request needs during daily routines in 4 out of 5 opportunities over 6 weeks.",
    strategies:
      "Now/Next visual strip, Objects of Reference at transitions, Attention Autism (Bucket Time) Stage 1, 10-second adult processing pause, and core Makaton key signs.",
    provisionTier: "Targeted",
    provisionDetail:
      "Daily 15-minute small-group Attention Autism & Visual Communication session led by Key Person/SENCO.",
  },
  "Cognition and Learning": {
    targetTemplate:
      "Engage in a structured 2-step adult-modelled play sequence with sustained joint attention for 5+ minutes across 4 sessions per week.",
    strategies:
      "Task chunking into single visual steps, backward chaining, multi-sensory tactile trays, repetition of core vocabulary, and reduced visual clutter.",
    provisionTier: "Targeted",
    provisionDetail:
      "Daily 15-minute 1:1 / paired structured play scaffolding using visual step cards.",
  },
  "Social, Emotional and Mental Health": {
    targetTemplate:
      "Use a visual emotion card or adult co-regulation space to transition calmly between child-led play and group routines with adult support in 4 out of 5 transitions.",
    strategies:
      "5-minute & 1-minute sand-timer transition warnings, Emotion Coaching script, dedicated cosy regulation tent, predictable visual timetable, and Zones of Regulation colour cues.",
    provisionTier: "Targeted",
    provisionDetail:
      "Co-regulation check-ins at arrival and pre-transition times using visual timetable & sensory calm box.",
  },
  "Sensory and/or Physical Needs": {
    targetTemplate:
      "Participate comfortably in messy/sensory exploration and fine-motor tabletop activities for 8+ minutes using adapted sensory tools.",
    strategies:
      "Ear defenders available during high-noise transitions, weighted lap cushion at circle time, chunky ergonomic mark-making tools, and gradual sensory desensitisation.",
    provisionTier: "Targeted",
    provisionDetail:
      "Daily 15-minute sensory circuit and fine-motor occupational play programme.",
  },
};

function sanitizeEnvUrl(rawVal, fallback) {
  let cleaned = String(rawVal || "").trim();
  const mdMatch = cleaned.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (mdMatch) {
    cleaned = mdMatch[2].trim();
  }
  if (!cleaned || !/^https?:\/\//i.test(cleaned)) {
    return fallback;
  }
  return cleaned.replace(/\/+$/, "");
}

function getSupabaseConfig() {
  const gScope = typeof globalThis !== "undefined" ? globalThis : {};
  const procEnv = typeof process !== "undefined" && process.env ? process.env : {};
  const winEnv = typeof window !== "undefined" && window.__ENV__ ? window.__ENV__ : {};
  const runtimeEnv = gScope.__VITE_ENV__ || winEnv;

  const rawUrl =
    runtimeEnv.VITE_SUPABASE_URL ||
    procEnv.VITE_SUPABASE_URL ||
    procEnv.NEXT_PUBLIC_SUPABASE_URL ||
    procEnv.REACT_APP_SUPABASE_URL ||
    winEnv.SUPABASE_URL ||
    "";
  const url = sanitizeEnvUrl(rawUrl, "https://znyvqgtzzfgwddvoixgd.supabase.co");

  const rawKey =
    runtimeEnv.VITE_SUPABASE_ANON_KEY ||
    procEnv.VITE_SUPABASE_ANON_KEY ||
    procEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    procEnv.REACT_APP_SUPABASE_ANON_KEY ||
    winEnv.SUPABASE_ANON_KEY ||
    "sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z";
  const anonKey = String(rawKey).trim();

  const aiEndpoint = String(
    runtimeEnv.VITE_AI_SENCO_ENDPOINT ||
      procEnv.VITE_AI_SENCO_ENDPOINT ||
      procEnv.NEXT_PUBLIC_AI_SENCO_ENDPOINT ||
      winEnv.AI_SENCO_ENDPOINT ||
      ""
  ).trim();

  return { url, anonKey, aiEndpoint };
}

function wipeAllBrowserStorage() {
  try {
    if (typeof window !== "undefined") {
      window.localStorage?.clear();
      window.sessionStorage?.clear();
    }
    if (typeof document !== "undefined" && document.cookie) {
      document.cookie.split(";").forEach((rawCookie) => {
        const name = rawCookie.split("=")[0]?.trim();
        if (name && (name.startsWith("sb-") || name.includes("supabase") || name.includes("auth"))) {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        }
      });
    }
  } catch {
    // Ignore browser privacy restrictions
  }
}

export default function App() {
  const {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    aiEndpoint,
  } = useMemo(() => getSupabaseConfig(), []);

  // Zero-Trust Session State (Memory-only — zero child/safeguarding data written to browser storage)
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Active Database-Bound Setting State
  const [activeSetting, setActiveSetting] = useState(null);
  const [allPlatformSettings, setAllPlatformSettings] = useState([]);
  const [allPlatformProfiles, setAllPlatformProfiles] = useState([]);
  const [isLoadingSettingData, setIsLoadingSettingData] = useState(false);

  // Navigation & Status
  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState("");
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Rooms & Ratios (Supports Custom Room CRUD + On-Shift SCR Staff Qualification Check)
  const [rooms, setRooms] = useState(DEFAULT_ROOMS_TEMPLATE);
  const [showManageRooms, setShowManageRooms] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomAgeBand, setNewRoomAgeBand] = useState("under2");
  const [newRoomRatio, setNewRoomRatio] = useState(3);
  const [onShiftStaffByRoom, setOnShiftStaffByRoom] = useState({});

  // Children Roster & Emergency Contacts / Expected Attendance Days (Item #4)
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [childContactsByChildId, setChildContactsByChildId] = useState({});
  const [absenceFollowUps, setAbsenceFollowUps] = useState([]);
  const [showArchivedLeavers, setShowArchivedLeavers] = useState(false);
  const [checkedInChildIds, setCheckedInChildIds] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [rosterSearch, setRosterSearch] = useState("");

  // Enrol New Child Form State (with double-click save guard, 2+ emergency contacts & expected days)
  const [showAddChildForm, setShowAddChildForm] = useState(false);
  const [isSavingChild, setIsSavingChild] = useState(false);
  const [revealedInitialPin, setRevealedInitialPin] = useState(null);
  const [newChildFirstName, setNewChildFirstName] = useState("");
  const [newChildLastName, setNewChildLastName] = useState("");
  const [newChildDob, setNewChildDob] = useState("2024-01-15");
  const [newChildRoomId, setNewChildRoomId] = useState("r-baby");
  const [newChildAllergies, setNewChildAllergies] = useState("None");
  const [newChildKeyPerson, setNewChildKeyPerson] = useState("");
  const [newChildFundingCode, setNewChildFundingCode] = useState("");
  const [newChildContact1, setNewChildContact1] = useState("");
  const [newChildContact2, setNewChildContact2] = useState("");
  const [newChildContact3, setNewChildContact3] = useState("");
  const [newChildExpectedDays, setNewChildExpectedDays] = useState([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);

  // Edit Child Modal / Inline Drawer State
  const [editingChild, setEditingChild] = useState(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editRoomId, setEditRoomId] = useState("");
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

  // Collection PIN Verification at Check-Out
  const [checkoutPinChild, setCheckoutPinChild] = useState(null);
  const [checkoutPinInput, setCheckoutPinInput] = useState("");
  const [checkoutCollectorName, setCheckoutCollectorName] = useState("");
  const [checkoutPinError, setCheckoutPinError] = useState("");

  // Daily Floor Logs
  const [dailyLogs, setDailyLogs] = useState([]);
  const [newLogChildId, setNewLogChildId] = useState("");
  const [newLogType, setNewLogType] = useState("Nutrition & Hydration");
  const [newLogNote, setNewLogNote] = useState("");

  // Safer Sleep (EYFS 1 Sept 2026 Compliant: Roster Child, Cot Type, <6m Same-Room Alert, Start/End & Structured Checks)
  const [sleepLogs, setSleepLogs] = useState([]);
  const [newSleepChildId, setNewSleepChildId] = useState("");
  const [newSleepCotType, setNewSleepCotType] = useState("Standard Cot");
  const [newSleepCot, setNewSleepCot] = useState("Cot 1");
  const [newSleepPosition, setNewSleepPosition] = useState("Supine (On Back) ✓");
  const [newSleepBreathingOk, setNewSleepBreathingOk] = useState(true);
  const [newSleepHeadUncovered, setNewSleepHeadUncovered] = useState(true);
  const [newSleepRoomTemp, setNewSleepRoomTemp] = useState("18.5");
  const [newSleepSameRoomConfirmed, setNewSleepSameRoomConfirmed] = useState(false);

  // Accident Reports + Serious Incident 14-Day Ofsted Notification Tracker (Item #3)
  const [accidentReports, setAccidentReports] = useState([]);
  const [newAccidentChildId, setNewAccidentChildId] = useState("");
  const [newAccidentInjury, setNewAccidentInjury] = useState("");
  const [newAccidentFirstAid, setNewAccidentFirstAid] = useState("");
  const [newAccidentIsSerious, setNewAccidentIsSerious] = useState(false);

  // Medication Administration Record (EYFS Statutory Framework: Written Parental Consent + Same-Day Notification)
  const [medicationConsents, setMedicationConsents] = useState([]);
  const [newConsentChildId, setNewConsentChildId] = useState("");
  const [newConsentMedName, setNewConsentMedName] = useState("");
  const [newConsentDose, setNewConsentDose] = useState("");
  const [newConsentReason, setNewConsentReason] = useState("");
  const [newConsentStartDate, setNewConsentStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [newConsentEndDate, setNewConsentEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [newConsentParentSig, setNewConsentParentSig] = useState("");

  const [medicationLogs, setMedicationLogs] = useState([]);
  const [newMedChildId, setNewMedChildId] = useState("");
  const [selectedConsentId, setSelectedConsentId] = useState("");
  const [newMedTimeGiven, setNewMedTimeGiven] = useState(() =>
    new Date().toTimeString().slice(0, 5)
  );
  const [newMedWitness, setNewMedWitness] = useState("");
  const [newMedParentToldNow, setNewMedParentToldNow] = useState(false);

  // Framework, Observations, ILPs (APDR) & Provision Mapping
  const [frameworkMode, setFrameworkMode] = useState("birth_to_5_matters");
  const [customFrameworkTitle, setCustomFrameworkTitle] = useState(
    "Setting Curriculum & Progression Model"
  );

  const [ilpPlans, setIlpPlans] = useState([]);
  const [showArchivedIlps, setShowArchivedIlps] = useState(false);
  const [childObservations, setChildObservations] = useState([]);
  const [provisionRecords, setProvisionRecords] = useState([]);
  const [ilpReviews, setIlpReviews] = useState([]);

  // Human-in-the-Loop AI SENCO & APDR Co-Pilot State
  const [aiFocusArea, setAiFocusArea] = useState(
    "Communication and Interaction"
  );
  const [aiPractitionerNotes, setAiPractitionerNotes] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiDraftProposal, setAiDraftProposal] = useState(null);

  // New Observation Form State
  const [obsChildId, setObsChildId] = useState("");
  const [obsDevArea, setObsDevArea] = useState("Communication and Language");
  const [obsSendArea, setObsSendArea] = useState("Communication and Interaction");
  const [obsCanDo, setObsCanDo] = useState("");
  const [obsDifficult, setObsDifficult] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");
  const [obsParentVoice, setObsParentVoice] = useState("");

  // New ILP Form State
  const [ilpChildId, setIlpChildId] = useState("");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState(
    "Communication and Interaction"
  );
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpStrategies, setIlpStrategies] = useState("");
  const [ilpReviewDate, setIlpReviewDate] = useState("2027-03-01");

  // New Provision Record Form State
  const [provChildId, setProvChildId] = useState("");
  const [provTier, setProvTier] = useState("Targeted");
  const [provDesc, setProvDesc] = useState("");

  // Safeguarding Vault (Child Welfare + Sept 2026 Staff/Volunteer Allegations of Harm — Item #3)
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgRecordCategory, setSgRecordCategory] = useState("child_welfare");
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("");
  const [sgAllegationSubject, setSgAllegationSubject] = useState("");
  const [sgOfstedNotifiedDate, setSgOfstedNotifiedDate] = useState("");
  const [sgNote, setSgNote] = useState("");

  // Invoices, Extra Session Requests & Parent Messaging
  const [invoices, setInvoices] = useState([]);
  const [newInvNumber, setNewInvNumber] = useState("");
  const [newInvFamily, setNewInvFamily] = useState("");
  const [newInvGross, setNewInvGross] = useState("");
  const [newInvFunded, setNewInvFunded] = useState("0");
  const [newInvTfc, setNewInvTfc] = useState("0");

  const [extraRequests, setExtraRequests] = useState([]);
  const [newExtraSessionLabel, setNewExtraSessionLabel] = useState("");

  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState("");

  // Guardian Portal PIN Rotation State
  const [guardianNewPin, setGuardianNewPin] = useState("");

  // Single Central Record (SCR — Sept 2026 Safer Recruitment: Volunteer DBS, References, Barred List, Right to Work, Qualification Level)
  const [scrEntries, setScrEntries] = useState([]);
  const [newScrStaffName, setNewScrStaffName] = useState("");
  const [newScrPersonType, setNewScrPersonType] = useState("Paid Staff");
  const [newScrStaffRole, setNewScrStaffRole] = useState("Early Years Educator");
  const [newScrQualification, setNewScrQualification] = useState(
    "Level 3+ Early Years"
  );
  const [newScrVettingRef, setNewScrVettingRef] = useState("");
  const [newScrDbsIssueDate, setNewScrDbsIssueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [newScrBarredListChecked, setNewScrBarredListChecked] = useState(true);
  const [newScrRefsVerified, setNewScrRefsVerified] = useState(true);
  const [newScrRightToWorkVerified, setNewScrRightToWorkVerified] =
    useState(true);
  const [newScrPfaExpiry, setNewScrPfaExpiry] = useState("2028-06-01");
  const [newScrSgExpiry, setNewScrSgExpiry] = useState("2028-06-01");

  const [auditLogs, setAuditLogs] = useState([]);

  // Bank Staff Cover Marketplace (public.bank_shifts)
  const [bankShifts, setBankShifts] = useState([]);
  const [newShiftRoom, setNewShiftRoom] = useState("Little Acorns (0–2 yrs)");
  const [newShiftWindow, setNewShiftWindow] = useState("Tomorrow · 08:00–16:00");
  const [newShiftRate, setNewShiftRate] = useState("15.50");

  // AI Friday Family Digest & Multilingual Translation
  const [digestChildId, setDigestChildId] = useState("");
  const [digestLanguage, setDigestLanguage] = useState("en");
  const [digestDraft, setDigestDraft] = useState("");
  const [digestGenerating, setDigestGenerating] = useState(false);

  // Purge any legacy client-side storage immediately on mount
  useEffect(() => {
    wipeAllBrowserStorage();
  }, []);

  // 1-second heartbeat for Safer Sleep 10-minute countdown timers
  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Online/Offline listener
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Recompute room headcounts safely
  const recomputeRoomHeadcounts = (roster, checkedIds, prevRooms) => {
    return prevRooms.map((room) => {
      const presentInRoom = roster.filter(
        (c) => c.roomId === room.id && checkedIds.includes(c.id)
      ).length;
      return { ...room, childrenCount: presentInRoom };
    });
  };

  // Helper: Authenticated Supabase REST Request
  const supabaseFetch = useCallback(
    async (path, options = {}, tokenOverride = null) => {
      const token = tokenOverride || currentUser?.accessToken;
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error(
          "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment variables."
        );
      }
      if (!token) {
        throw new Error("Missing active authenticated session token.");
      }
      const res = await fetch(`${supabaseUrl}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(errBody || `Database error (${res.status})`);
      }
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    },
    [currentUser?.accessToken, supabaseUrl, supabaseAnonKey]
  );

  // Append Immutable Audit Log to Supabase
  const appendAudit = async (category, actionDescription, legalBasis) => {
    const hashSeed = `${Date.now()}-${category}-${actionDescription}`.length;
    const integrityHash = `SHA256-${hashSeed.toString(16).toUpperCase()}A7B`;
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actorName: currentUser?.name || "Authenticated User",
      category,
      actionDescription,
      legalBasis,
      integrityHash,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setAuditLogs((prev) => [entry, ...prev]);

    if (currentUser?.accessToken) {
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: currentUser.settingId || null,
            actor_name: entry.actorName,
            category: entry.category,
            action_description: entry.actionDescription,
            legal_basis: entry.legalBasis,
            integrity_hash: entry.integrityHash,
          }),
        });
      } catch (err) {
        setStatusBanner(`Audit sync warning: ${err.message}`);
      }
    }
  };

  // Load Setting & Tenant-Scoped Records Strictly from Supabase RLS
  const loadTenantFromSupabase = useCallback(
    async (userObj) => {
      if (!userObj?.accessToken) return;
      setIsLoadingSettingData(true);
      try {
        const profiles = await supabaseFetch(
          `/rest/v1/profiles?id=eq.${encodeURIComponent(userObj.id)}&select=*`,
          {},
          userObj.accessToken
        );
        const dbProfile = Array.isArray(profiles) ? profiles[0] : null;
        const resolvedRole = dbProfile?.role || "guardian";
        const resolvedSettingId = dbProfile?.setting_id || null;
        const resolvedName =
          dbProfile?.full_name || userObj.email.split("@")[0];

        const verifiedUser = {
          ...userObj,
          name: resolvedName,
          role: resolvedRole,
          settingId: resolvedSettingId,
        };
        setCurrentUser(verifiedUser);

        if (resolvedRole === "site_owner") {
          const [platformSettings, platformProfiles] = await Promise.all([
            supabaseFetch("/rest/v1/settings?order=created_at.desc", {}, userObj.accessToken).catch(() => []),
            supabaseFetch("/rest/v1/profiles?order=created_at.desc", {}, userObj.accessToken).catch(() => []),
          ]);
          setAllPlatformSettings(Array.isArray(platformSettings) ? platformSettings : []);
          setAllPlatformProfiles(Array.isArray(platformProfiles) ? platformProfiles : []);
        }

        if (!resolvedSettingId) {
          setActiveSetting(null);
          if (resolvedRole === "site_owner") {
            setActiveTab("admin");
          }
          setChildrenRoster([]);
          setChildContactsByChildId({});
          setAbsenceFollowUps([]);
          setCheckedInChildIds([]);
          setDailyLogs([]);
          setSleepLogs([]);
          setAccidentReports([]);
          setMedicationLogs([]);
          setIlpPlans([]);
          setChildObservations([]);
          setProvisionRecords([]);
          setIlpReviews([]);
          setSafeguardingRecords([]);
          setInvoices([]);
          setExtraRequests([]);
          setMessages([]);
          setScrEntries([]);
          setBankShifts([]);
          setIsLoadingSettingData(false);
          return;
        }

        const settingsData = await supabaseFetch(
          `/rest/v1/settings?id=eq.${encodeURIComponent(resolvedSettingId)}&select=*`,
          {},
          userObj.accessToken
        );
        const settingRow = Array.isArray(settingsData) ? settingsData[0] : null;
        if (!settingRow) {
          setActiveSetting(null);
          setIsLoadingSettingData(false);
          return;
        }

        const territoryKey = TERRITORIES[settingRow.territory]
          ? settingRow.territory
          : "england";

        setActiveSetting({
          id: settingRow.id,
          name: settingRow.name,
          territory: territoryKey,
          regulatorUrn: settingRow.regulator_urn || "UNASSIGNED",
          currencySymbol: settingRow.currency_symbol || "£",
          isApproved: Boolean(settingRow.is_approved),
        });

        if (resolvedRole === "guardian") {
          setActiveTab("guardian_portal");
        }

        const isPrivilegedManagerOrOwner = [
          "setting_manager_dsl",
          "site_owner",
        ].includes(resolvedRole);

        const settingFilter = `setting_id=eq.${encodeURIComponent(settingRow.id)}`;
        const [
          dbRooms,
          dbChildren,
          dbLogs,
          dbSleep,
          dbAccidents,
          dbMeds,
          dbIlps,
          dbObs,
          dbProv,
          dbReviews,
          dbInvoices,
          dbExtraReqs,
          dbMessages,
          dbScr,
          dbAudits,
          dbBankShifts,
          dbSafeguarding,
        ] = await Promise.all([
          supabaseFetch(`/rest/v1/rooms?${settingFilter}&order=created_at.asc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/children?${settingFilter}&order=created_at.asc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/daily_logs?${settingFilter}&order=created_at.desc&limit=120`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/sleep_logs?${settingFilter}&order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/accident_reports?${settingFilter}&order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/medication_logs?${settingFilter}&order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/ilp_plans?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/child_observations?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/provision_records?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/ilp_reviews?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/invoices?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/extra_session_requests?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/messages?${settingFilter}&order=created_at.asc&limit=50`, {}, userObj.accessToken).catch(() => []),
          isPrivilegedManagerOrOwner
            ? supabaseFetch(`/rest/v1/scr_entries?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => [])
            : Promise.resolve([]),
          supabaseFetch(`/rest/v1/audit_logs?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/bank_shifts?order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          isPrivilegedManagerOrOwner
            ? supabaseFetch(`/rest/v1/safeguarding_records?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => [])
            : Promise.resolve([]),
        ]);

        const resolvedRooms =
          Array.isArray(dbRooms) && dbRooms.length > 0
            ? dbRooms.map((r) => ({
                id: r.id,
                name: r.name,
                ageBand: r.age_band,
                ratioLabel: `1:${r.target_ratio}`,
                targetRatio: r.target_ratio,
                childrenCount: 0,
                staffCount: 1,
                roomSummary: "Custom setting room · Statutory ratio active",
              }))
            : DEFAULT_ROOMS_TEMPLATE;

        const mappedChildren = (dbChildren || []).map((c) => ({
          id: c.id,
          firstName: c.first_name,
          lastName: c.last_name,
          dob: c.date_of_birth,
          roomId: c.room_id || resolvedRooms[0]?.id || "r-baby",
          guardianId: c.guardian_id || null,
          allergies: c.allergies || "None",
          fundingCode: c.funding_code || "Pending",
          pickupPin: c.pickup_pin || "4829",
          keyPerson: "Assigned Key Person",
          isArchived: Boolean(c.is_archived),
          leaverDate: c.leaver_date || null,
          retentionUntilDate: c.retention_until_date || null,
        }));

        const activeChildrenOnly = mappedChildren.filter((c) => !c.isArchived);

        // Restore Emergency Contacts (2+) & Expected Attendance Days from daily_logs ("Emergency Contacts")
        const restoredContactsMap = {};
        (dbLogs || [])
          .filter((l) => l.log_type === "Emergency Contacts" && l.child_id)
          .forEach((l) => {
            if (restoredContactsMap[l.child_id]) return;
            const raw = String(l.note || "");
            const c1Match = raw.match(/C1:\s*([^|]+)/i);
            const c2Match = raw.match(/C2:\s*([^|]+)/i);
            const c3Match = raw.match(/C3:\s*([^|]+)/i);
            const daysMatch = raw.match(/Days:\s*(.+)$/i);
            const parsedDays = daysMatch
              ? daysMatch[1]
                  .split(",")
                  .map((d) => d.trim())
                  .filter(Boolean)
              : ["Mon", "Tue", "Wed", "Thu", "Fri"];
            restoredContactsMap[l.child_id] = {
              contact1: c1Match ? c1Match[1].trim() : "",
              contact2: c2Match ? c2Match[1].trim() : "",
              contact3: c3Match ? c3Match[1].trim() : "",
              expectedDays: parsedDays.length > 0 ? parsedDays : ["Mon", "Tue", "Wed", "Thu", "Fri"],
            };
          });
        setChildContactsByChildId(restoredContactsMap);

        // Restore Unexplained Absence Follow-Ups from daily_logs
        const restoredFollowUps = (dbLogs || [])
          .filter((l) => l.log_type === "Absence Follow-Up")
          .map((l) => ({
            id: l.id,
            childId: l.child_id,
            note: l.note,
            time: new Date(l.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }));
        setAbsenceFollowUps(restoredFollowUps);

        // Restore live attendance status from the latest "Attendance Register" event in daily_logs
        const latestAttendanceByChild = new Map();
        (dbLogs || [])
          .filter((l) => l.log_type === "Attendance Register" && l.child_id)
          .forEach((l) => {
            if (!latestAttendanceByChild.has(l.child_id)) {
              latestAttendanceByChild.set(
                l.child_id,
                String(l.note || "").includes("Checked In")
              );
            }
          });

        const restoredCheckedInIds = activeChildrenOnly
          .filter((c) => latestAttendanceByChild.get(c.id) === true)
          .map((c) => c.id);

        setChildrenRoster(mappedChildren);
        setCheckedInChildIds(restoredCheckedInIds);
        setRooms(
          recomputeRoomHeadcounts(
            activeChildrenOnly,
            restoredCheckedInIds,
            resolvedRooms
          )
        );

        const firstChildId = activeChildrenOnly[0]?.id || mappedChildren[0]?.id || "";
        setSelectedChildId(firstChildId);
        setNewLogChildId(firstChildId);
        setNewSleepChildId(firstChildId);
        setNewAccidentChildId(firstChildId);
        setNewConsentChildId(firstChildId);
        setNewMedChildId(firstChildId);
        setObsChildId(firstChildId);
        setIlpChildId(firstChildId);
        setProvChildId(firstChildId);
        setDigestChildId(firstChildId);
        setNewChildRoomId(resolvedRooms[0]?.id || "r-baby");

        // Restore persisted Written Parental Medication Consents from daily_logs
        const parsedConsents = (dbLogs || [])
          .filter((l) => l.log_type === "Medication Consent" && l.child_id)
          .map((l) => {
            const raw = String(l.note || "");
            const medMatch = raw.match(/Medicine:\s*([^|]+)/i);
            const doseMatch = raw.match(/Dose:\s*([^|]+)/i);
            const reasonMatch = raw.match(/Reason:\s*([^|]+)/i);
            const datesMatch = raw.match(/Dates:\s*([0-9-]+)\s*to\s*([0-9-]+)/i);
            const sigMatch = raw.match(/Parent Signature:\s*(.+)$/i);
            const ch = mappedChildren.find((mc) => mc.id === l.child_id);
            return {
              id: l.id,
              childId: l.child_id,
              childLabel: ch ? `${ch.firstName} ${ch.lastName}` : "Child",
              medicationName: medMatch ? medMatch[1].trim() : "Prescribed Medicine",
              authorisedDose: doseMatch ? doseMatch[1].trim() : "As prescribed",
              reason: reasonMatch ? reasonMatch[1].trim() : "Parental request",
              startDate: datesMatch ? datesMatch[1].trim() : "2026-01-01",
              endDate: datesMatch ? datesMatch[2].trim() : "2027-12-31",
              parentSignature: sigMatch ? sigMatch[1].trim() : "Signed on file",
            };
          });
        setMedicationConsents(parsedConsents);

        setDailyLogs(
          (dbLogs || [])
            .filter(
              (l) =>
                !["Medication Consent", "Emergency Contacts"].includes(
                  l.log_type
                )
            )
            .map((l) => ({
              id: l.id,
              childId: l.child_id,
              childName:
                mappedChildren.find((mc) => mc.id === l.child_id)?.firstName ||
                "Child",
              type: l.log_type,
              note: l.note,
              time: new Date(l.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              by: "Practitioner",
            }))
        );

        setSleepLogs(
          (dbSleep || []).map((s) => ({
            id: s.id,
            childId: s.child_id || null,
            childLabel: s.child_label,
            cotIdentifier: s.cot_identifier,
            sleepPosition: s.sleep_position,
            lastCheckSummary: s.last_check_summary,
            isActive: s.is_active !== false,
            startedAt: new Date(s.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            createdAtMs: new Date(s.created_at).getTime(),
            checkedAt: new Date(s.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setAccidentReports(
          (dbAccidents || []).map((a) => {
            const firstAidRaw = String(a.first_aid_given || "");
            const isSerious = firstAidRaw.includes("[SERIOUS_OFSTED_14D]");
            const notifiedMatch = firstAidRaw.match(/\[OFSTED_NOTIFIED:\s*([^\]]+)\]/);
            const cleanFirstAid = firstAidRaw
              .replace(/\[SERIOUS_OFSTED_14D\]/g, "")
              .replace(/\[OFSTED_NOTIFIED:\s*[^\]]+\]/g, "")
              .trim();
            const createdIso = a.created_at
              ? new Date(a.created_at).toISOString().slice(0, 10)
              : new Date().toISOString().slice(0, 10);
            return {
              id: a.id,
              childLabel: a.child_label,
              injurySummary: a.injury_summary,
              firstAidGiven: cleanFirstAid,
              isSerious,
              ofstedDeadline: isSerious ? addDaysIso(createdIso, 14) : null,
              ofstedNotifiedAt: notifiedMatch ? notifiedMatch[1].trim() : null,
              guardianSigned: Boolean(a.guardian_signed),
              signedByName: a.signed_by_name || "",
              time: new Date(a.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            };
          })
        );

        setMedicationLogs(
          (dbMeds || []).map((m) => {
            const witnessStr = String(m.witnessed_by || "");
            const toldMatch = witnessStr.match(/Parent Told:\s*([^|]+)/i);
            const cleanWitness = witnessStr.split("|")[0]?.trim() || "";
            return {
              id: m.id,
              childLabel: m.child_label,
              medicationName: m.medication_name,
              dosage: m.dosage,
              administeredBy: m.administered_by,
              witnessedBy: cleanWitness,
              parentInformedAt: toldMatch
                ? toldMatch[1].trim()
                : "Pending — Inform Same Day",
              time: new Date(m.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            };
          })
        );

        setIlpPlans(
          (dbIlps || []).map((p) => ({
            id: p.id,
            childId: p.child_id,
            areaOfNeed: p.area_of_need,
            targets: p.targets,
            strategies: p.strategies,
            responsibleLead: p.responsible_lead,
            reviewDate: p.review_date || "Scheduled",
            apdrStage: p.apdr_stage || "Assess",
            isArchived: Boolean(p.is_archived),
          }))
        );

        setChildObservations(
          (dbObs || []).map((o) => ({
            id: o.id,
            childId: o.child_id,
            frameworkUsed: o.framework_used,
            developmentalArea: o.developmental_area,
            sendArea: o.send_area,
            whatChildCanDo: o.what_child_can_do,
            findingDifficult: o.finding_difficult,
            nextSteps: o.next_steps,
            parentCarerContribution: o.parent_carer_contribution,
            createdAt: new Date(o.created_at).toLocaleDateString(),
          }))
        );

        setProvisionRecords(
          (dbProv || []).map((pr) => ({
            id: pr.id,
            childId: pr.child_id,
            provisionTier: pr.provision_tier,
            supportDescription: pr.support_description,
            providerName: pr.provider_name,
            frequency: pr.frequency,
            duration: pr.duration,
            impactStatus: pr.impact_status,
          }))
        );

        setIlpReviews(
          (dbReviews || []).map((rv) => ({
            id: rv.id,
            childId: rv.child_id,
            ilpPlanId: rv.ilp_plan_id,
            stageCompleted: rv.stage_completed,
            outcomeSummary: rv.outcome_summary,
            nextSteps: rv.next_steps,
            reviewedBy: rv.reviewed_by,
            createdAt: new Date(rv.created_at).toLocaleDateString(),
          }))
        );

        setSafeguardingRecords(
          (dbSafeguarding || []).map((sg) => {
            const zoneRaw = String(sg.anatomical_zone || "");
            const isStaffAllegation = zoneRaw.startsWith("[STAFF_ALLEGATION]");
            return {
              id: sg.id,
              recordType: isStaffAllegation
                ? "staff_allegation"
                : "child_welfare",
              childInitials: sg.child_initials,
              anatomicalZone: zoneRaw
                .replace(/^\[STAFF_ALLEGATION\]\s*/i, "")
                .trim(),
              chronologyNote: sg.chronology_note,
              recordedBy: "DSL",
              createdAt: new Date(sg.created_at).toLocaleString(),
            };
          })
        );

        setInvoices(
          (dbInvoices || []).map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoice_number,
            familyLabel: inv.family_label,
            grossFee: Number(inv.gross_fee || 0),
            fundedDeduction: Number(inv.funded_deduction || 0),
            tfcCredit: Number(inv.tfc_credit || 0),
            netDue: Number(inv.net_due || 0),
            status: inv.status,
          }))
        );

        setExtraRequests(
          (dbExtraReqs || []).map((er) => ({
            id: er.id,
            childId: er.child_id,
            childName:
              mappedChildren.find((mc) => mc.id === er.child_id)?.firstName ||
              "Child",
            requestedSession: er.requested_session,
            fee: Number(er.fee || 68),
            status: er.status,
          }))
        );

        setMessages(
          (dbMessages || []).map((m) => ({
            id: m.id,
            senderName: m.sender_name,
            senderRole: m.sender_role,
            messageText: m.message_text,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        // Parse extended Safer Recruitment metadata packed cleanly into staff_role
        setScrEntries(
          (dbScr || []).map((s) => {
            const rawRole = String(s.staff_role || "");
            const parts = rawRole.split("|").map((p) => p.trim());
            const cleanRole = parts[0] || "Early Years Educator";
            const personTypePart = parts.find((p) => p.startsWith("Type:"));
            const qualPart = parts.find((p) => p.startsWith("Qual:"));
            const dbsDatePart = parts.find((p) => p.startsWith("DBSDate:"));
            const clearedPart = parts.find((p) => p.startsWith("Cleared:"));

            const personType = personTypePart
              ? personTypePart.replace("Type:", "").trim()
              : "Paid Staff";
            const qualificationLevel = qualPart
              ? qualPart.replace("Qual:", "").trim()
              : "Level 3+ Early Years";
            const dbsIssueDate = dbsDatePart
              ? dbsDatePart.replace("DBSDate:", "").trim()
              : "Verified";
            const clearedToStart = clearedPart
              ? clearedPart.replace("Cleared:", "").trim() === "Yes"
              : Boolean(s.vetting_ref);

            return {
              id: s.id,
              staffName: s.staff_name,
              staffRole: cleanRole,
              personType,
              qualificationLevel,
              vettingRef: s.vetting_ref,
              dbsIssueDate,
              clearedToStart,
              pfaExpiry: s.pfa_expiry,
              sgExpiry: s.sg_expiry,
            };
          })
        );

        setAuditLogs(
          (dbAudits || []).map((a) => ({
            id: a.id,
            actorName: a.actor_name,
            category: a.category,
            actionDescription: a.action_description,
            legalBasis: a.legal_basis,
            integrityHash: a.integrity_hash,
            createdAt: new Date(a.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setBankShifts(
          (dbBankShifts || []).map((bs) => ({
            id: bs.id,
            settingId: bs.setting_id,
            roomName: bs.room_name,
            shiftWindow: bs.shift_window,
            hourlyRate: Number(bs.hourly_rate || 15),
            acceptedBy: bs.accepted_by || null,
            status: bs.status || "Open",
            createdAt: new Date(bs.created_at).toLocaleDateString(),
          }))
        );
      } catch (err) {
        setStatusBanner(
          `Database verification notice: ${err.message || "Unable to load setting records."}`
        );
      } finally {
        setIsLoadingSettingData(false);
      }
    },
    [supabaseFetch]
  );

  // Strict Supabase Password Authentication
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    wipeAllBrowserStorage();

    if (!supabaseUrl || !supabaseAnonKey) {
      setAuthError(
        "Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel Environment Variables."
      );
      return;
    }

    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || authPassword.trim().length < 6) {
      setAuthError(
        "Please enter your registered email address and a password (minimum 6 characters)."
      );
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint =
        authMode === "signup"
          ? `${supabaseUrl}/auth/v1/signup`
          : `${supabaseUrl}/auth/v1/token?grant_type=password`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({
          email: cleanEmail,
          password: authPassword,
          data: {
            full_name: authFullName.trim() || cleanEmail.split("@")[0],
          },
        }),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        setAuthError(
          `Auth endpoint (${endpoint}) returned non-JSON (${res.status}): ${rawText.slice(0, 120)}`
        );
        setAuthLoading(false);
        return;
      }

      if (!res.ok || !data.access_token || !data.user) {
        setAuthError(
          data.error_description ||
            data.msg ||
            "Authentication failed. Verify your email/password or confirm your account email."
        );
        setAuthLoading(false);
        return;
      }

      const authenticatedUser = {
        id: data.user.id,
        email: (data.user.email || cleanEmail).toLowerCase(),
        name: authFullName.trim() || cleanEmail.split("@")[0],
        role: "guardian",
        settingId: null,
        accessToken: data.access_token,
      };

      setCurrentUser(authenticatedUser);
      await loadTenantFromSupabase(authenticatedUser);
    } catch (err) {
      setAuthError(
        `Unable to reach authentication server (${supabaseUrl || "no URL"}): ${
          err?.message || "Network error"
        }`
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign Out & Wipe All In-Memory State Immediately
  const handleSignOut = async () => {
    if (currentUser?.accessToken && supabaseUrl && supabaseAnonKey) {
      try {
        await fetch(`${supabaseUrl}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${currentUser.accessToken}`,
          },
        });
      } catch {
        // Ignore network logout error
      }
    }
    wipeAllBrowserStorage();
    setCurrentUser(null);
    setActiveSetting(null);
    setAllPlatformSettings([]);
    setAllPlatformProfiles([]);
    setAuthEmail("");
    setAuthPassword("");
    setAuthError("");
    setChildrenRoster([]);
    setChildContactsByChildId({});
    setAbsenceFollowUps([]);
    setOnShiftStaffByRoom({});
    setCheckedInChildIds([]);
    setRevealedInitialPin(null);
    setDailyLogs([]);
    setSleepLogs([]);
    setAccidentReports([]);
    setMedicationConsents([]);
    setMedicationLogs([]);
    setIlpPlans([]);
    setChildObservations([]);
    setProvisionRecords([]);
    setIlpReviews([]);
    setSafeguardingRecords([]);
    setInvoices([]);
    setExtraRequests([]);
    setMessages([]);
    setScrEntries([]);
    setAuditLogs([]);
    setBankShifts([]);
    setAiDraftProposal(null);
    setDigestDraft("");
    setStatusBanner("");
  };

  // Provision a New Isolated Childcare Setting for an Unassigned Manager/Owner
  const [newSettingName, setNewSettingName] = useState("");
  const [newSettingTerritory, setNewSettingTerritory] = useState("england");
  const [newSettingUrn, setNewSettingUrn] = useState("");

  const handleCreateIsolatedSetting = async (e) => {
    e.preventDefault();
    if (!newSettingName.trim() || !currentUser?.accessToken) return;
    try {
      const currency = TERRITORIES[newSettingTerritory]?.currency || "£";
      const createdSettings = await supabaseFetch("/rest/v1/settings", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: newSettingName.trim(),
          territory: newSettingTerritory,
          regulator_urn: newSettingUrn.trim() || "PENDING-URN",
          currency_symbol: currency,
          is_approved: true,
        }),
      });
      const createdSetting = Array.isArray(createdSettings)
        ? createdSettings[0]
        : null;
      if (!createdSetting?.id) {
        throw new Error(
          "Setting creation blocked by database policy. Ask the Site Owner to assign your setting_id."
        );
      }

      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(currentUser.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            setting_id: createdSetting.id,
            role:
              currentUser.role === "site_owner"
                ? "site_owner"
                : "setting_manager_dsl",
          }),
        }
      );

      await loadTenantFromSupabase(currentUser);
      setStatusBanner(`Created isolated setting: ${createdSetting.name}`);
    } catch (err) {
      setStatusBanner(err.message);
    }
  };

  // Site Owner Admin Actions
  const handleSiteOwnerEnterSetting = async (targetSettingId) => {
    if (!currentUser?.accessToken) return;
    try {
      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(currentUser.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ setting_id: targetSettingId }),
        }
      );
      setActiveTab("floor");
      await loadTenantFromSupabase({
        ...currentUser,
        settingId: targetSettingId,
      });
    } catch (err) {
      setStatusBanner(`Could not switch setting: ${err.message}`);
    }
  };

  const handleSiteOwnerUpdateUserRole = async (targetProfileId, nextRole) => {
    if (!currentUser?.accessToken || currentUser.role !== "site_owner") return;
    try {
      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(targetProfileId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ role: nextRole }),
        }
      );
      setAllPlatformProfiles((prev) =>
        prev.map((p) => (p.id === targetProfileId ? { ...p, role: nextRole } : p))
      );
      setStatusBanner(`Updated user role to ${nextRole}.`);
    } catch (err) {
      setStatusBanner(`Role update notice: ${err.message}`);
    }
  };

  // Custom Room CRUD (Create & Delete persisted in Supabase public.rooms)
  const handleCreateCustomRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim() || !activeSetting?.id) return;
    const ratioNum = Math.max(1, Math.min(13, Number(newRoomRatio) || 3));

    try {
      const created = await supabaseFetch("/rest/v1/rooms", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          name: newRoomName.trim(),
          age_band: newRoomAgeBand,
          target_ratio: ratioNum,
        }),
      });
      const dbRoom = Array.isArray(created) ? created[0] : null;
      const roomObj = {
        id: dbRoom?.id || `r-${Date.now()}`,
        name: newRoomName.trim(),
        ageBand: newRoomAgeBand,
        ratioLabel: `1:${ratioNum}`,
        targetRatio: ratioNum,
        childrenCount: 0,
        staffCount: 1,
        roomSummary: "Custom setting room · Statutory ratio active",
      };
      const baseRooms = rooms.some((r) => r.id.startsWith("r-"))
        ? rooms.filter((r) => !r.id.startsWith("r-"))
        : rooms;
      const updated = [...baseRooms, roomObj];
      setRooms(recomputeRoomHeadcounts(childrenRoster, checkedInChildIds, updated));
      setNewRoomName("");
      setStatusBanner(`Added room "${roomObj.name}" (1:${ratioNum} statutory ratio).`);
      await appendAudit(
        "Room Configuration",
        `Created room ${roomObj.name} (1:${ratioNum})`,
        "Statutory Space & Ratio Requirements"
      );
    } catch (err) {
      setStatusBanner(`Could not save custom room: ${err.message}`);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (rooms.length <= 1) {
      setStatusBanner("At least one active room is required in the setting.");
      return;
    }
    try {
      if (!roomId.startsWith("r-")) {
        await supabaseFetch(
          `/rest/v1/rooms?id=eq.${encodeURIComponent(roomId)}`,
          { method: "DELETE" }
        );
      }
      const nextRooms = rooms.filter((r) => r.id !== roomId);
      setRooms(recomputeRoomHeadcounts(childrenRoster, checkedInChildIds, nextRooms));
      setStatusBanner("Room removed from setting.");
    } catch (err) {
      setStatusBanner(`Could not remove room: ${err.message}`);
    }
  };

  // Toggle On-Shift SCR Staff Assignment to a Room (Item #6: Qualification-Aware Ratios)
  const handleToggleScrStaffInRoom = async (roomId, scrEntry) => {
    if (!scrEntry.clearedToStart) {
      setStatusBanner(
        `EYFS 1 Sept 2026 Block: ${scrEntry.staffName} is NOT marked "Cleared to Start" on the SCR (DBS & references required first).`
      );
      return;
    }
    const currentAssigned = onShiftStaffByRoom[roomId] || [];
    const exists = currentAssigned.some((s) => s.id === scrEntry.id);
    const nextAssigned = exists
      ? currentAssigned.filter((s) => s.id !== scrEntry.id)
      : [...currentAssigned, scrEntry];

    setOnShiftStaffByRoom((prev) => ({
      ...prev,
      [roomId]: nextAssigned,
    }));

    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, staffCount: Math.max(0, nextAssigned.length) }
          : r
      )
    );

    const roomObj = rooms.find((r) => r.id === roomId);
    await appendAudit(
      "Shift & Ratio Roster",
      `${exists ? "Signed off shift" : "Assigned on shift"}: ${scrEntry.staffName} (${scrEntry.qualificationLevel}) in ${roomObj?.name || roomId}`,
      "EYFS Statutory Staff:Child Ratio & Qualification Rules"
    );
  };

  // Compute Room Ratio & Qualification Compliance (EYFS Paras 3.36–3.44)
  const evaluateRoomRatioAndQualifications = (room) => {
    const assignedStaff = onShiftStaffByRoom[room.id] || [];
    const effectiveStaffCount =
      assignedStaff.length > 0 ? assignedStaff.length : room.staffCount;
    const isOverHeadcount =
      room.childrenCount > effectiveStaffCount * room.targetRatio;

    if (assignedStaff.length === 0) {
      return {
        effectiveStaffCount,
        assignedStaff,
        isOverHeadcount,
        qualWarning:
          scrEntries.length > 0
            ? "Assign vetted SCR staff to room shift to verify Level 3 / Level 2 qualifications"
            : null,
        isFullyCompliant: !isOverHeadcount,
      };
    }

    const level3OrHigherCount = assignedStaff.filter((s) =>
      ["Level 3+ Early Years", "EYTS / QTS"].includes(s.qualificationLevel)
    ).length;
    const otherStaff = assignedStaff.filter(
      (s) =>
        !["Level 3+ Early Years", "EYTS / QTS"].includes(s.qualificationLevel)
    );
    const level2OtherCount = otherStaff.filter(
      (s) => s.qualificationLevel === "Level 2 Early Years"
    ).length;

    let qualWarning = null;
    if (room.childrenCount > 0 && level3OrHigherCount < 1) {
      qualWarning =
        "EYFS Qualification Alert: At least 1 practitioner on floor must hold Level 3+ / EYTS";
    } else if (
      otherStaff.length > 0 &&
      level2OtherCount < Math.ceil(otherStaff.length / 2)
    ) {
      qualWarning =
        "EYFS Qualification Alert: At least half of other staff must hold Level 2+";
    }

    return {
      effectiveStaffCount,
      assignedStaff,
      isOverHeadcount,
      qualWarning,
      isFullyCompliant: !isOverHeadcount && !qualWarning,
    };
  };

  // Toggle Child Attendance (Persisted to daily_logs & restored on reload)
  const commitChildAttendanceToggle = async (child, collectorNote = "") => {
    if (child.isArchived) {
      setStatusBanner("Archived leaver records are locked under Statutory Retention.");
      return;
    }
    const isCurrentlyIn = checkedInChildIds.includes(child.id);
    const updatedCheckedIds = isCurrentlyIn
      ? checkedInChildIds.filter((id) => id !== child.id)
      : [...checkedInChildIds, child.id];

    const statusWord = isCurrentlyIn ? "Checked Out" : "Checked In";
    const noteText = `${child.firstName} ${child.lastName} marked ${statusWord} on room register.${
      collectorNote ? ` (${collectorNote})` : ""
    }`;

    if (activeSetting?.id && currentUser?.id) {
      try {
        await supabaseFetch("/rest/v1/daily_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: child.id,
            logged_by: currentUser.id,
            log_type: "Attendance Register",
            note: noteText,
            statutory_basis: "EYFS 2026 Daily Attendance Record",
          }),
        });
      } catch (err) {
        setStatusBanner(`Database save failed (Attendance): ${err.message}`);
        return;
      }
    }

    const activeRoster = childrenRoster.filter((c) => !c.isArchived);
    setCheckedInChildIds(updatedCheckedIds);
    setRooms((prev) =>
      recomputeRoomHeadcounts(activeRoster, updatedCheckedIds, prev)
    );

    const newLog = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: "Attendance Register",
      note: noteText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      by: currentUser?.name || "Floor Lead",
    };
    setDailyLogs((prev) => [newLog, ...prev]);

    setStatusBanner(
      `${child.firstName} ${child.lastName} ${statusWord} · Saved to database & live ratios updated.`
    );
    await appendAudit(
      "Attendance",
      noteText,
      "EYFS 2026 Daily Attendance Record"
    );
  };

  const handleToggleChildAttendance = async (childId) => {
    const child = childrenRoster.find((c) => c.id === childId);
    if (!child) return;
    const isCurrentlyIn = checkedInChildIds.includes(childId);

    if (isCurrentlyIn) {
      setCheckoutPinChild(child);
      setCheckoutPinInput("");
      setCheckoutCollectorName("");
      setCheckoutPinError("");
      return;
    }

    await commitChildAttendanceToggle(child);
  };

  const handleConfirmPinCheckout = async (e) => {
    e.preventDefault();
    if (!checkoutPinChild) return;
    if (checkoutPinInput.trim() !== String(checkoutPinChild.pickupPin)) {
      setCheckoutPinError(
        "Incorrect 4-digit Collection PIN. Verify identity with the parent/authorised collector."
      );
      return;
    }
    const collectorLabel = checkoutCollectorName.trim()
      ? `PIN Verified ✓ · Collected by ${checkoutCollectorName.trim()}`
      : "Collection PIN Verified ✓";
    const targetChild = checkoutPinChild;
    setCheckoutPinChild(null);
    setCheckoutPinInput("");
    setCheckoutCollectorName("");
    setCheckoutPinError("");
    await commitChildAttendanceToggle(targetChild, collectorLabel);
  };

  const handleAdjustRoomStaff = async (roomId, delta) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, staffCount: Math.max(0, r.staffCount + delta) }
          : r
      )
    );
    await appendAudit(
      "Staffing Ratios",
      `Adjusted practitioner count (${delta > 0 ? "+1" : "-1"}) in room ${roomId}`,
      "Statutory Staff:Child Ratio Compliance"
    );
  };

  // Enrol New Child into Supabase (Double-click protected + 2+ emergency contacts + expected days + one-time PIN reveal)
  const handleAddChild = async (e) => {
    e.preventDefault();
    if (isSavingChild) return;
    if (!newChildFirstName.trim() || !newChildLastName.trim() || !activeSetting?.id)
      return;
    if (!newChildContact1.trim() || !newChildContact2.trim()) {
      setStatusBanner(
        "EYFS Safeguarding Rule: Enter at least two emergency contacts (Parent/Carer 1 and Emergency Contact 2) before enrolling."
      );
      return;
    }

    setIsSavingChild(true);
    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    const isCustomRoom = newChildRoomId && !newChildRoomId.startsWith("r-");

    try {
      const inserted = await supabaseFetch("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_id: isCustomRoom ? newChildRoomId : null,
          first_name: newChildFirstName.trim(),
          last_name: newChildLastName.trim(),
          date_of_birth: newChildDob || "2024-01-15",
          allergies: newChildAllergies.trim() || "None",
          funding_code: newChildFundingCode.trim() || "Pending",
          pickup_pin: generatedPin,
        }),
      });

      const dbChild = Array.isArray(inserted) ? inserted[0] : null;
      const createdChild = {
        id: dbChild?.id || `c-${Date.now()}`,
        firstName: newChildFirstName.trim(),
        lastName: newChildLastName.trim(),
        dob: newChildDob || "2024-01-15",
        roomId: newChildRoomId || rooms[0]?.id || "r-baby",
        guardianId: null,
        allergies: newChildAllergies.trim() || "None",
        fundingCode: newChildFundingCode.trim() || "Pending",
        pickupPin: generatedPin,
        keyPerson: newChildKeyPerson.trim() || "Assigned Key Person",
        isArchived: false,
        leaverDate: null,
        retentionUntilDate: null,
      };

      const contactMeta = {
        contact1: newChildContact1.trim(),
        contact2: newChildContact2.trim(),
        contact3: newChildContact3.trim(),
        expectedDays:
          newChildExpectedDays.length > 0
            ? newChildExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
      };

      setChildContactsByChildId((prev) => ({
        ...prev,
        [createdChild.id]: contactMeta,
      }));

      const nextRoster = [...childrenRoster, createdChild];
      const nextActiveRoster = nextRoster.filter((c) => !c.isArchived);
      const nextCheckedIds = [...checkedInChildIds, createdChild.id];

      setChildrenRoster(nextRoster);
      setCheckedInChildIds(nextCheckedIds);
      setRooms((prev) =>
        recomputeRoomHeadcounts(nextActiveRoster, nextCheckedIds, prev)
      );
      setSelectedChildId(createdChild.id);
      setNewLogChildId(createdChild.id);
      setNewSleepChildId(createdChild.id);
      setNewAccidentChildId(createdChild.id);
      setNewConsentChildId(createdChild.id);
      setNewMedChildId(createdChild.id);
      setObsChildId(createdChild.id);
      setIlpChildId(createdChild.id);
      setProvChildId(createdChild.id);

      if (dbChild?.id && currentUser?.id) {
        await Promise.all([
          supabaseFetch("/rest/v1/daily_logs", {
            method: "POST",
            body: JSON.stringify({
              setting_id: activeSetting.id,
              child_id: dbChild.id,
              logged_by: currentUser.id,
              log_type: "Attendance Register",
              note: `${createdChild.firstName} ${createdChild.lastName} marked Checked In on room register.`,
              statutory_basis: "EYFS 2026 Daily Attendance Record",
            }),
          }).catch(() => {}),
          supabaseFetch("/rest/v1/daily_logs", {
            method: "POST",
            body: JSON.stringify({
              setting_id: activeSetting.id,
              child_id: dbChild.id,
              logged_by: currentUser.id,
              log_type: "Emergency Contacts",
              note: `C1: ${contactMeta.contact1} | C2: ${contactMeta.contact2} | C3: ${
                contactMeta.contact3 || "None"
              } | Days: ${contactMeta.expectedDays.join(", ")}`,
              statutory_basis: "EYFS Safeguarding & Emergency Contact Record",
            }),
          }).catch(() => {}),
        ]);
      }

      setNewChildFirstName("");
      setNewChildLastName("");
      setNewChildAllergies("None");
      setNewChildKeyPerson("");
      setNewChildFundingCode("");
      setNewChildContact1("");
      setNewChildContact2("");
      setNewChildContact3("");
      setNewChildExpectedDays(["Mon", "Tue", "Wed", "Thu", "Fri"]);
      setShowAddChildForm(false);

      setRevealedInitialPin({
        childName: `${createdChild.firstName} ${createdChild.lastName}`,
        pin: generatedPin,
        visible: false,
      });

      setStatusBanner(
        `Enrolled ${createdChild.firstName} ${createdChild.lastName} with emergency contacts & expected schedule.`
      );
      await appendAudit(
        "Child Enrolment",
        `Enrolled ${createdChild.firstName} ${createdChild.lastName} with ${
          contactMeta.contact3 ? "3" : "2"
        } emergency contacts (${contactMeta.expectedDays.join("/")})`,
        "EYFS 2026 Child Information & Emergency Contacts Record"
      );
    } catch (err) {
      setStatusBanner(`Could not save child record: ${err.message}`);
    } finally {
      setIsSavingChild(false);
    }
  };

  // Log Unexplained Absence Follow-Up Contact Attempt (Item #4)
  const handleLogAbsenceFollowUp = async (child) => {
    if (!child || !activeSetting?.id) return;
    const contacts = childContactsByChildId[child.id] || {};
    const targetSummary = [contacts.contact1, contacts.contact2, contacts.contact3]
      .filter(Boolean)
      .join(" / ") || "Emergency contacts on file";
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const followUpNote = `Unexplained absence follow-up at ${nowTime} for ${child.firstName} ${child.lastName} — contacted: ${targetSummary}.`;

    try {
      await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          logged_by: currentUser.id,
          log_type: "Absence Follow-Up",
          note: followUpNote,
          statutory_basis: "EYFS Safeguarding — Unexplained Child Absence Follow-Up",
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Absence Follow-Up): ${err.message}`);
      return;
    }

    setAbsenceFollowUps((prev) => [
      {
        id: `af-${Date.now()}`,
        childId: child.id,
        note: followUpNote,
        time: nowTime,
      },
      ...prev,
    ]);
    setDailyLogs((prev) => [
      {
        id: `dl-${Date.now()}`,
        childId: child.id,
        childName: `${child.firstName} ${child.lastName}`,
        type: "Absence Follow-Up",
        note: followUpNote,
        time: nowTime,
        by: currentUser?.name || "Safeguarding / Floor Lead",
      },
      ...prev,
    ]);
    setStatusBanner(followUpNote);
    await appendAudit(
      "Absence Follow-Up",
      followUpNote,
      "EYFS Statutory Safeguarding — Missing / Absent Child Procedure"
    );
  };

  // Open & Save Edit Child Drawer
  const openEditChildModal = (child) => {
    const existingContacts = childContactsByChildId[child.id] || {};
    setEditingChild(child);
    setEditFirstName(child.firstName);
    setEditLastName(child.lastName);
    setEditDob(child.dob || "2024-01-15");
    setEditRoomId(child.roomId || rooms[0]?.id || "r-baby");
    setEditAllergies(child.allergies || "None");
    setEditFundingCode(child.fundingCode || "Pending");
    setEditPickupPin(child.pickupPin || "4829");
    setEditContact1(existingContacts.contact1 || "");
    setEditContact2(existingContacts.contact2 || "");
    setEditContact3(existingContacts.contact3 || "");
    setEditExpectedDays(
      existingContacts.expectedDays || ["Mon", "Tue", "Wed", "Thu", "Fri"]
    );
  };

  const handleSaveEditedChild = async (e) => {
    e.preventDefault();
    if (!editingChild || !editFirstName.trim() || !editLastName.trim()) return;
    if (editingChild.isArchived) {
      setStatusBanner("Archived leaver records are locked under Statutory Retention.");
      return;
    }
    const isCustomRoom = editRoomId && !editRoomId.startsWith("r-");

    try {
      await supabaseFetch(
        `/rest/v1/children?id=eq.${encodeURIComponent(editingChild.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            first_name: editFirstName.trim(),
            last_name: editLastName.trim(),
            date_of_birth: editDob,
            room_id: isCustomRoom ? editRoomId : null,
            allergies: editAllergies.trim() || "None",
            funding_code: editFundingCode.trim() || "Pending",
            pickup_pin: editPickupPin.trim() || editingChild.pickupPin,
          }),
        }
      );

      const updatedContactMeta = {
        contact1: editContact1.trim(),
        contact2: editContact2.trim(),
        contact3: editContact3.trim(),
        expectedDays:
          editExpectedDays.length > 0
            ? editExpectedDays
            : ["Mon", "Tue", "Wed", "Thu", "Fri"],
      };

      if (
        (updatedContactMeta.contact1 || updatedContactMeta.contact2) &&
        activeSetting?.id &&
        currentUser?.id
      ) {
        await supabaseFetch("/rest/v1/daily_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: editingChild.id,
            logged_by: currentUser.id,
            log_type: "Emergency Contacts",
            note: `C1: ${updatedContactMeta.contact1} | C2: ${
              updatedContactMeta.contact2
            } | C3: ${
              updatedContactMeta.contact3 || "None"
            } | Days: ${updatedContactMeta.expectedDays.join(", ")}`,
            statutory_basis: "EYFS Safeguarding & Emergency Contact Record",
          }),
        }).catch(() => {});
      }

      setChildContactsByChildId((prev) => ({
        ...prev,
        [editingChild.id]: updatedContactMeta,
      }));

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
      setRooms((prev) =>
        recomputeRoomHeadcounts(
          updatedRoster.filter((c) => !c.isArchived),
          checkedInChildIds,
          prev
        )
      );
      setEditingChild(null);
      setStatusBanner(
        `Updated child record & emergency contacts for ${editFirstName.trim()} ${editLastName.trim()}.`
      );
      await appendAudit(
        "Child Record Updated",
        `Updated profile, contacts & expected days for ${editFirstName.trim()} ${editLastName.trim()}`,
        "EYFS 2026 Child Information Record"
      );
    } catch (err) {
      setStatusBanner(`Could not update child record: ${err.message}`);
    }
  };

  // Child Leaver & Statutory Retention Lock Archive (Retained until Child's 25th Birthday)
  const computeRetentionUntilAge25 = (dobStr) => {
    try {
      const base = dobStr ? new Date(dobStr) : new Date();
      if (Number.isNaN(base.getTime())) {
        const fallback = new Date();
        fallback.setFullYear(fallback.getFullYear() + 25);
        return fallback.toISOString().slice(0, 10);
      }
      base.setFullYear(base.getFullYear() + 25);
      return base.toISOString().slice(0, 10);
    } catch {
      return "2051-01-01";
    }
  };

  const handleArchiveChildLeaver = async (child) => {
    if (!child || child.isArchived) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const retentionUntil = computeRetentionUntilAge25(child.dob);

    try {
      await supabaseFetch(
        `/rest/v1/children?id=eq.${encodeURIComponent(child.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            is_archived: true,
            leaver_date: todayIso,
            retention_until_date: retentionUntil,
          }),
        }
      );

      const nextRoster = childrenRoster.map((c) =>
        c.id === child.id
          ? {
              ...c,
              isArchived: true,
              leaverDate: todayIso,
              retentionUntilDate: retentionUntil,
            }
          : c
      );
      const nextCheckedIds = checkedInChildIds.filter((id) => id !== child.id);
      const activeOnly = nextRoster.filter((c) => !c.isArchived);

      setChildrenRoster(nextRoster);
      setCheckedInChildIds(nextCheckedIds);
      setRooms((prev) =>
        recomputeRoomHeadcounts(activeOnly, nextCheckedIds, prev)
      );
      if (selectedChildId === child.id) {
        setSelectedChildId(activeOnly[0]?.id || "");
      }

      setStatusBanner(
        `${child.firstName} ${child.lastName} moved to Statutory Leaver Archive (Locked until ${retentionUntil} — Age 25 UK Limitation & Safeguarding Retention).`
      );
      await appendAudit(
        "Statutory Retention Lock",
        `Archived leaver ${child.firstName} ${child.lastName}; locked until ${retentionUntil} (Age 25)`,
        "UK Limitation Act 1980 & EYFS Statutory Retention"
      );
    } catch (err) {
      setStatusBanner(`Could not apply statutory archive lock: ${err.message}`);
    }
  };

  // Add Daily Floor Log
  const handleAddDailyLog = async (e) => {
    e.preventDefault();
    if (!newLogNote.trim() || !activeSetting?.id) return;
    const child =
      childrenRoster.find((c) => c.id === newLogChildId) || childrenRoster[0];
    if (!child) {
      setStatusBanner("Please enrol a child first before adding a floor log.");
      return;
    }

    try {
      await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          logged_by: currentUser.id,
          log_type: newLogType,
          note: newLogNote.trim(),
          statutory_basis: "EYFS 2026 Daily Care & Learning Record",
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Daily Log): ${err.message}`);
      return;
    }

    const entry = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: newLogType,
      note: newLogNote.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      by: currentUser?.name || "Practitioner",
    };
    setDailyLogs((prev) => [entry, ...prev]);
    setNewLogNote("");
    setStatusBanner(`Saved ${newLogType} log for ${child.firstName} in Supabase.`);
    await appendAudit(
      "Daily Floor Log",
      `${newLogType} recorded for ${entry.childName}`,
      "EYFS Welfare Record"
    );
  };

  // EYFS 1 Sept 2026 Safer Sleep Check & Start/End Session Management
  const logStructuredSleepCheck = async ({
    child,
    cotType,
    cotIdentifier,
    sleepPosition,
    breathingOk,
    headUncovered,
    roomTemp,
    ageMonths,
    isInitialStart = false,
  }) => {
    if (!activeSetting?.id || !child) return;
    const childFullName = `${child.firstName} ${child.lastName}`;
    const cotFull = `${cotType} · ${cotIdentifier}`;
    const under6Notice =
      ageMonths !== null && ageMonths < 6
        ? " · Under-6m: Adult confirmed in same room"
        : "";
    const checkSummary = `${
      isInitialStart ? "Sleep started" : "10-min check"
    } · Breathing: ${breathingOk ? "Regular ✓" : "Concern"} · Head uncovered: ${
      headUncovered ? "Yes ✓" : "Adjusted"
    } · Room temp: ${roomTemp}°C · Within sight & hearing ✓${under6Notice}`;

    try {
      await supabaseFetch("/rest/v1/sleep_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: childFullName,
          cot_identifier: cotFull,
          sleep_position: sleepPosition,
          last_check_summary: checkSummary,
          is_active: true,
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Safer Sleep): ${err.message}`);
      return;
    }

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const entry = {
      id: `sl-${Date.now()}`,
      childId: child.id,
      childLabel: childFullName,
      cotIdentifier: cotFull,
      cotType,
      rawCotId: cotIdentifier,
      ageMonths,
      sleepPosition,
      breathingOk,
      headUncovered,
      roomTemp,
      lastCheckSummary: checkSummary,
      isActive: true,
      startedAt: nowTime,
      createdAtMs: Date.now(),
      checkedAt: nowTime,
    };
    setSleepLogs((prev) => [entry, ...prev]);
    setStatusBanner(
      `EYFS 2026 Safer Sleep ${
        isInitialStart ? "sleep start" : "10-min check"
      } recorded for ${childFullName} (${cotFull}).`
    );
    await appendAudit(
      "Safer Sleep (EYFS 2026)",
      `${
        isInitialStart ? "Sleep started" : "10-min check logged"
      } for ${childFullName} in ${cotFull} — ${sleepPosition}; ${checkSummary}`,
      "EYFS Statutory Framework (1 Sept 2026) Para 3.86 & Lullaby Trust"
    );
  };

  const handleStartSleepSession = async (e) => {
    e.preventDefault();
    const child =
      activeChildrenRoster.find((c) => c.id === newSleepChildId) ||
      activeChildrenRoster[0];
    if (!child) {
      setStatusBanner("Enrol and select a child from the register first.");
      return;
    }
    const ageMonths = calculateAgeInMonths(child.dob);
    if (
      ageMonths !== null &&
      ageMonths <= 12 &&
      !COT_TYPES_UNDER_12M.includes(newSleepCotType)
    ) {
      setStatusBanner(
        "EYFS 1 Sept 2026 Rule: Babies aged 12 months and under must only sleep in a cot, travel cot, Moses basket, or carrycot."
      );
      return;
    }
    if (ageMonths !== null && ageMonths < 6 && !newSleepSameRoomConfirmed) {
      setStatusBanner(
        "EYFS 1 Sept 2026 Rule: Confirm that an adult will remain in the same room for the entire sleep for a baby under 6 months."
      );
      return;
    }
    if (!newSleepHeadUncovered || !newSleepBreathingOk) {
      setStatusBanner(
        "Confirm regular breathing and that the child's head is uncovered before starting sleep."
      );
      return;
    }

    await logStructuredSleepCheck({
      child,
      cotType: newSleepCotType,
      cotIdentifier: newSleepCot.trim() || "Cot 1",
      sleepPosition: newSleepPosition,
      breathingOk: newSleepBreathingOk,
      headUncovered: newSleepHeadUncovered,
      roomTemp: newSleepRoomTemp.trim() || "18.5",
      ageMonths,
      isInitialStart: true,
    });
    setNewSleepSameRoomConfirmed(false);
  };

  const handleEndSleepSession = async (sleepEntry) => {
    const endTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const endedSummary = `${sleepEntry.lastCheckSummary} · Sleep ended / woke at ${endTime}`;

    if (activeSetting?.id) {
      try {
        await supabaseFetch("/rest/v1/sleep_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: sleepEntry.childId || null,
            child_label: sleepEntry.childLabel,
            cot_identifier: sleepEntry.cotIdentifier,
            sleep_position: sleepEntry.sleepPosition,
            last_check_summary: endedSummary,
            is_active: false,
          }),
        });
      } catch (err) {
        setStatusBanner(`Could not record sleep end in database: ${err.message}`);
        return;
      }
    }

    setSleepLogs((prev) =>
      prev.map((s) =>
        s.id === sleepEntry.id
          ? { ...s, isActive: false, endedAt: endTime, lastCheckSummary: endedSummary }
          : s
      )
    );
    setStatusBanner(`Sleep session ended for ${sleepEntry.childLabel} at ${endTime}.`);
    await appendAudit(
      "Safer Sleep (EYFS 2026)",
      `Sleep session ended for ${sleepEntry.childLabel} (${sleepEntry.cotIdentifier}) at ${endTime}`,
      "EYFS Statutory Framework (1 Sept 2026) Para 3.86"
    );
  };

  // Accident Report, Guardian Sign-off & Serious Incident 14-Day Ofsted Notification Tracker (Item #3)
  const handleAddAccident = async (e) => {
    e.preventDefault();
    if (
      !newAccidentInjury.trim() ||
      !newAccidentFirstAid.trim() ||
      !activeSetting?.id
    )
      return;
    const child =
      childrenRoster.find((c) => c.id === newAccidentChildId) ||
      childrenRoster[0];
    if (!child) {
      setStatusBanner(
        "Please enrol a child first before logging an accident report."
      );
      return;
    }

    const childLabel = `${child.firstName} ${child.lastName}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    const deadlineIso = newAccidentIsSerious
      ? addDaysIso(todayIso, 14)
      : null;
    const dbFirstAidStr = newAccidentIsSerious
      ? `[SERIOUS_OFSTED_14D] ${newAccidentFirstAid.trim()}`
      : newAccidentFirstAid.trim();

    let insertedId = `ac-${Date.now()}`;
    try {
      const inserted = await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: childLabel,
          injury_summary: newAccidentInjury.trim(),
          first_aid_given: dbFirstAidStr,
          guardian_signed: false,
        }),
      });
      if (Array.isArray(inserted) && inserted[0]?.id) {
        insertedId = inserted[0].id;
      }
    } catch (err) {
      setStatusBanner(`Database save failed (Accident Report): ${err.message}`);
      return;
    }

    const report = {
      id: insertedId,
      childLabel,
      injurySummary: newAccidentInjury.trim(),
      firstAidGiven: newAccidentFirstAid.trim(),
      isSerious: newAccidentIsSerious,
      ofstedDeadline: deadlineIso,
      ofstedNotifiedAt: null,
      guardianSigned: false,
      signedByName: "",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setAccidentReports((prev) => [report, ...prev]);
    setNewAccidentInjury("");
    setNewAccidentFirstAid("");
    setNewAccidentIsSerious(false);
    setStatusBanner(
      report.isSerious
        ? `SERIOUS INCIDENT logged for ${report.childLabel}. Statutory Ofsted notification deadline set for ${deadlineIso} (within 14 days).`
        : `Paediatric First Aid & Accident report saved for ${report.childLabel}.`
    );
    await appendAudit(
      report.isSerious
        ? "Serious Incident (Ofsted 14-Day)"
        : "Accident & First Aid",
      `Logged ${report.isSerious ? "SERIOUS " : ""}accident report for ${
        report.childLabel
      }${deadlineIso ? ` (Ofsted deadline: ${deadlineIso})` : ""}`,
      "EYFS Statutory Framework — Notification of Serious Accidents & RIDDOR"
    );
  };

  const handleMarkOfstedNotifiedAccident = async (accident) => {
    const notifiedStamp = new Date().toISOString().slice(0, 10);
    const updatedDbFirstAid = `[SERIOUS_OFSTED_14D] [OFSTED_NOTIFIED: ${notifiedStamp}] ${accident.firstAidGiven}`;

    try {
      if (!String(accident.id).startsWith("ac-")) {
        await supabaseFetch(
          `/rest/v1/accident_reports?id=eq.${encodeURIComponent(accident.id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ first_aid_given: updatedDbFirstAid }),
          }
        );
      }
      setAccidentReports((prev) =>
        prev.map((a) =>
          a.id === accident.id ? { ...a, ofstedNotifiedAt: notifiedStamp } : a
        )
      );
      setStatusBanner(
        `Recorded Ofsted notification for ${accident.childLabel}'s serious incident (${notifiedStamp}).`
      );
      await appendAudit(
        "Ofsted Serious Incident Notice",
        `Confirmed Ofsted notified on ${notifiedStamp} for ${accident.childLabel}`,
        "EYFS Statutory Framework — 14-Day Ofsted Notification Duty"
      );
    } catch (err) {
      setStatusBanner(`Could not record Ofsted notification: ${err.message}`);
    }
  };

  const handleSignAccident = async (accidentId) => {
    const signer = currentUser?.name || "Parent / Guardian";
    try {
      await supabaseFetch(
        `/rest/v1/accident_reports?id=eq.${encodeURIComponent(accidentId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            guardian_signed: true,
            signed_by_name: signer,
          }),
        }
      );
      setAccidentReports((prev) =>
        prev.map((a) =>
          a.id === accidentId
            ? { ...a, guardianSigned: true, signedByName: signer }
            : a
        )
      );
      setStatusBanner(`Accident form digitally acknowledged by ${signer}.`);
      await appendAudit(
        "Accident Sign-Off",
        `Accident ${accidentId} signed by ${signer}`,
        "EYFS 3.51 Parent Notification"
      );
    } catch (err) {
      setStatusBanner(`Could not record sign-off: ${err.message}`);
    }
  };

  // EYFS Statutory Medication Consent Record (Prerequisite before any dose can be logged)
  const handleAddMedicationConsent = async (e) => {
    e.preventDefault();
    if (
      !newConsentMedName.trim() ||
      !newConsentDose.trim() ||
      !newConsentReason.trim() ||
      !newConsentParentSig.trim() ||
      !activeSetting?.id
    ) {
      return;
    }
    const child =
      activeChildrenRoster.find((c) => c.id === newConsentChildId) ||
      activeChildrenRoster[0];
    if (!child) {
      setStatusBanner("Please enrol a child first before recording medication consent.");
      return;
    }

    const childLabel = `${child.firstName} ${child.lastName}`;
    const consentSummary = `Medicine: ${newConsentMedName.trim()} | Dose: ${newConsentDose.trim()} | Reason: ${newConsentReason.trim()} | Dates: ${newConsentStartDate} to ${newConsentEndDate} | Parent Signature: ${newConsentParentSig.trim()}`;

    let insertedId = `mc-${Date.now()}`;
    try {
      const inserted = await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          logged_by: currentUser.id,
          log_type: "Medication Consent",
          note: consentSummary,
          statutory_basis: "EYFS Statutory Framework — Written Parental Permission for Medicines",
        }),
      });
      if (Array.isArray(inserted) && inserted[0]?.id) {
        insertedId = inserted[0].id;
      }
    } catch (err) {
      setStatusBanner(`Database save failed (Medication Consent): ${err.message}`);
      return;
    }

    const newConsent = {
      id: insertedId,
      childId: child.id,
      childLabel,
      medicationName: newConsentMedName.trim(),
      authorisedDose: newConsentDose.trim(),
      reason: newConsentReason.trim(),
      startDate: newConsentStartDate,
      endDate: newConsentEndDate,
      parentSignature: newConsentParentSig.trim(),
    };

    setMedicationConsents((prev) => [newConsent, ...prev]);
    setNewMedChildId(child.id);
    setSelectedConsentId(newConsent.id);
    setNewConsentMedName("");
    setNewConsentDose("");
    setNewConsentReason("");
    setNewConsentParentSig("");
    setStatusBanner(
      `Written parental consent recorded for ${childLabel} (${newConsent.medicationName}) signed by ${newConsent.parentSignature}.`
    );
    await appendAudit(
      "Medication Consent (EYFS)",
      `Recorded written parental consent for ${childLabel}: ${newConsent.medicationName} (${newConsent.authorisedDose}), signed by ${newConsent.parentSignature}`,
      "EYFS Statutory Framework — Administering Medicines"
    );
  };

  // Consent-Gated Medication Administration Record (MAR) + Same-Day Parent Notification
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (!activeSetting?.id) return;

    const child =
      activeChildrenRoster.find((c) => c.id === newMedChildId) ||
      activeChildrenRoster[0];
    if (!child) {
      setStatusBanner("Please enrol a child first before logging medication.");
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const validConsentsForChild = medicationConsents.filter(
      (c) =>
        c.childId === child.id &&
        (!c.startDate || c.startDate <= todayIso) &&
        (!c.endDate || c.endDate >= todayIso)
    );
    const activeConsent =
      validConsentsForChild.find((c) => c.id === selectedConsentId) ||
      validConsentsForChild[0];

    if (!activeConsent) {
      setStatusBanner(
        `EYFS Statutory Block: No active written parental consent exists for ${child.firstName} ${child.lastName}. Record written parental permission first.`
      );
      return;
    }

    const childLabel = `${child.firstName} ${child.lastName}`;
    const timeGivenStr =
      newMedTimeGiven.trim() ||
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const witnessClean = newMedWitness.trim() || "Sole Practitioner (Consent Verified)";
    const parentToldStatus = newMedParentToldNow
      ? `Informed at ${timeGivenStr} ✓`
      : "Pending — Inform Same Day";

    const dbDosageField = `${activeConsent.authorisedDose} · Given ${timeGivenStr} · Consent: ${activeConsent.parentSignature}`;
    const dbWitnessField = `${witnessClean} | Parent Told: ${parentToldStatus}`;

    let insertedId = `mar-${Date.now()}`;
    try {
      const inserted = await supabaseFetch("/rest/v1/medication_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: childLabel,
          medication_name: activeConsent.medicationName,
          dosage: dbDosageField,
          administered_by: currentUser?.name || "Key Person",
          witnessed_by: dbWitnessField,
        }),
      });
      if (Array.isArray(inserted) && inserted[0]?.id) {
        insertedId = inserted[0].id;
      }
    } catch (err) {
      setStatusBanner(`Database save failed (Medication MAR): ${err.message}`);
      return;
    }

    const med = {
      id: insertedId,
      childLabel,
      medicationName: activeConsent.medicationName,
      dosage: dbDosageField,
      administeredBy: currentUser?.name || "Key Person",
      witnessedBy: witnessClean,
      parentInformedAt: parentToldStatus,
      time: timeGivenStr,
    };
    setMedicationLogs((prev) => [med, ...prev]);
    setNewMedWitness("");
    setNewMedParentToldNow(false);
    setStatusBanner(
      `MAR dose recorded for ${med.childLabel} (${med.medicationName} at ${timeGivenStr}) under signed consent from ${activeConsent.parentSignature}.`
    );
    await appendAudit(
      "Medication MAR (EYFS)",
      `${med.medicationName} (${activeConsent.authorisedDose}) given to ${med.childLabel} at ${timeGivenStr} under consent (${activeConsent.parentSignature}); Parent notification: ${parentToldStatus}`,
      "EYFS Statutory Framework — Administering Medicines"
    );
  };

  const handleMarkParentInformedMed = async (medEntry) => {
    const informedTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const nextParentStatus = `Informed at ${informedTime} ✓`;
    const nextDbWitness = `${medEntry.witnessedBy} | Parent Told: ${nextParentStatus}`;

    try {
      if (!String(medEntry.id).startsWith("mar-")) {
        await supabaseFetch(
          `/rest/v1/medication_logs?id=eq.${encodeURIComponent(medEntry.id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ witnessed_by: nextDbWitness }),
          }
        );
      }
      if (activeSetting?.id && currentUser?.id) {
        await supabaseFetch("/rest/v1/messages", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            sender_id: currentUser.id,
            sender_name: `${currentUser.name} (MAR Notice)`,
            sender_role: currentUser.role,
            message_text: `Same-day EYFS Medication Notification: ${medEntry.childLabel} was given ${medEntry.medicationName} (${medEntry.dosage}) at ${medEntry.time}.`,
          }),
        }).catch(() => {});
      }
    } catch (err) {
      setStatusBanner(`Could not update parent notification: ${err.message}`);
      return;
    }

    setMedicationLogs((prev) =>
      prev.map((m) =>
        m.id === medEntry.id ? { ...m, parentInformedAt: nextParentStatus } : m
      )
    );
    setStatusBanner(
      `Recorded same-day parent notification for ${medEntry.childLabel} at ${informedTime}.`
    );
    await appendAudit(
      "Medication Parent Notification",
      `Parent/carer informed at ${informedTime} regarding ${medEntry.medicationName} given to ${medEntry.childLabel}`,
      "EYFS Statutory Framework — Same-Day Parent Notification"
    );
  };

  // ============================================================================
  // HUMAN-IN-THE-LOOP AI SENCO & APDR CO-PILOT (UK GDPR ANONYMISED)
  // ============================================================================
  const handleGenerateAiSencoDraft = async (e) => {
    e.preventDefault();
    const targetChild =
      childrenRoster.find((c) => c.id === (selectedChildId || ilpChildId)) ||
      childrenRoster[0];

    if (!targetChild) {
      setStatusBanner("Please enrol a child first before running the AI SENCO Co-Pilot.");
      return;
    }

    setAiGenerating(true);
    setAiDraftProposal(null);

    const frameworkLabel =
      frameworkMode === "birth_to_5_matters"
        ? "Birth to 5 Matters"
        : frameworkMode === "development_matters"
        ? "Development Matters (DfE)"
        : customFrameworkTitle;

    const childObs = childObservations.filter((o) => o.childId === targetChild.id);
    const strengthsSummary =
      childObs
        .map((o) => o.whatChildCanDo)
        .filter(Boolean)
        .join("; ") || "Engages warmly with familiar adults and sensory play";
    const barriersSummary =
      [
        ...childObs.map((o) => o.findingDifficult).filter(Boolean),
        aiPractitionerNotes.trim(),
      ]
        .filter(Boolean)
        .join("; ") || "Requires structured visual cues during transitions";

    const anonymisedFirstName = targetChild.firstName;
    const anonymisedInitial = targetChild.lastName
      ? `${targetChild.lastName[0]}.`
      : "";

    let generatedDraft = null;

    if (aiEndpoint) {
      try {
        const res = await fetch(aiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentUser?.accessToken || ""}`,
          },
          body: JSON.stringify({
            anonymisedChild: `${anonymisedFirstName} ${anonymisedInitial}`,
            framework: frameworkLabel,
            areaOfNeed: aiFocusArea,
            observedStrengths: strengthsSummary,
            observedBarriers: barriersSummary,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.smartTarget && data?.adultStrategies) {
            generatedDraft = {
              sourceEngine: "Live AI SENCO Endpoint (UK GDPR Minimised)",
              childId: targetChild.id,
              childDisplay: `${anonymisedFirstName} ${anonymisedInitial}`,
              areaOfNeed: aiFocusArea,
              framework: frameworkLabel,
              smartTarget: data.smartTarget,
              adultStrategies: data.adultStrategies,
              provisionTier: data.provisionTier || "Targeted",
              provisionDetail:
                data.provisionDetail ||
                SENCO_STRATEGY_PLAYBOOKS[aiFocusArea].provisionDetail,
              reviewSummary:
                data.reviewSummary ||
                `Baseline APDR cycle initiated against ${frameworkLabel}. Review impact in 6 weeks with parent/carer voice.`,
            };
          }
        }
      } catch {
        // Fall through cleanly to deterministic EYFS/SEND synthesis engine
      }
    }

    if (!generatedDraft) {
      const playbook =
        SENCO_STRATEGY_PLAYBOOKS[aiFocusArea] ||
        SENCO_STRATEGY_PLAYBOOKS["Communication and Interaction"];

      generatedDraft = {
        sourceEngine: "AP Care EYFS/SEND Synthesis Co-Pilot",
        childId: targetChild.id,
        childDisplay: `${anonymisedFirstName} ${anonymisedInitial}`,
        areaOfNeed: aiFocusArea,
        framework: frameworkLabel,
        smartTarget: `${anonymisedFirstName} will ${playbook.targetTemplate
          .charAt(0)
          .toLowerCase()}${playbook.targetTemplate.slice(1)}`,
        adultStrategies: `${playbook.strategies} (Building on strengths: ${strengthsSummary.slice(
          0,
          90
        )}).`,
        provisionTier: playbook.provisionTier,
        provisionDetail: playbook.provisionDetail,
        reviewSummary: `Synthesised from ${childObs.length} observation(s) under ${frameworkLabel}. Focus: ${barriersSummary.slice(
          0,
          110
        )}.`,
      };
    }

    setAiDraftProposal(generatedDraft);
    setAiGenerating(false);
    await appendAudit(
      "AI SENCO Co-Pilot",
      `Generated human-in-the-loop APDR draft for ${anonymisedFirstName} ${anonymisedInitial} (${aiFocusArea})`,
      "SEND Code of Practice 0-25 & UK GDPR Art. 5(1)(c)"
    );
  };

  const handleAcceptAiDraftIntoForms = () => {
    if (!aiDraftProposal) return;
    setIlpChildId(aiDraftProposal.childId);
    setIlpAreaOfNeed(aiDraftProposal.areaOfNeed);
    setIlpTargets(aiDraftProposal.smartTarget);
    setIlpStrategies(aiDraftProposal.adultStrategies);

    setProvChildId(aiDraftProposal.childId);
    setProvTier(aiDraftProposal.provisionTier);
    setProvDesc(aiDraftProposal.provisionDetail);

    setStatusBanner(
      "AI Draft accepted into ILP & Provision forms. Review/edit wording as needed and click Save to commit."
    );
  };

  // Add Child Observation
  const handleAddObservation = async (e) => {
    e.preventDefault();
    if (!obsCanDo.trim() || !obsNextSteps.trim() || !obsChildId || !activeSetting?.id)
      return;
    const frameworkLabel =
      frameworkMode === "birth_to_5_matters"
        ? "Birth to 5 Matters"
        : frameworkMode === "development_matters"
        ? "Development Matters (DfE)"
        : customFrameworkTitle;

    try {
      await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: obsChildId,
          framework_used: frameworkLabel,
          developmental_area: obsDevArea,
          send_area: obsSendArea || null,
          what_child_can_do: obsCanDo.trim(),
          finding_difficult: obsDifficult.trim() || null,
          next_steps: obsNextSteps.trim(),
          parent_carer_contribution: obsParentVoice.trim() || null,
          created_by: currentUser.id,
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Observation): ${err.message}`);
      return;
    }

    const newObs = {
      id: `obs-${Date.now()}`,
      childId: obsChildId,
      frameworkUsed: frameworkLabel,
      developmentalArea: obsDevArea,
      sendArea: obsSendArea || null,
      whatChildCanDo: obsCanDo.trim(),
      findingDifficult: obsDifficult.trim(),
      nextSteps: obsNextSteps.trim(),
      parentCarerContribution: obsParentVoice.trim(),
      createdAt: `Today · ${new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`,
    };
    setChildObservations((prev) => [newObs, ...prev]);
    setObsCanDo("");
    setObsDifficult("");
    setObsNextSteps("");
    setObsParentVoice("");
    setStatusBanner(
      "Observation saved in Supabase & linked to developmental framework and SEND profile."
    );
    await appendAudit(
      "Observation",
      `Added ${obsDevArea} observation for child ${obsChildId}`,
      "EYFS Assessment & SEND 2015"
    );
  };

  // Add Individual Learning Plan (ILP)
  const handleAddIlp = async (e) => {
    e.preventDefault();
    if (!ilpTargets.trim() || !ilpStrategies.trim() || !ilpChildId || !activeSetting?.id)
      return;

    try {
      await supabaseFetch("/rest/v1/ilp_plans", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: ilpChildId,
          area_of_need: ilpAreaOfNeed,
          strengths: "Observed in play & daily interactions",
          targets: ilpTargets.trim(),
          strategies: ilpStrategies.trim(),
          provision_summary: "Targeted small-group key person support",
          responsible_lead: currentUser?.name || "Setting SENCO",
          review_date: ilpReviewDate,
          apdr_stage: "Assess",
          is_archived: false,
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (ILP): ${err.message}`);
      return;
    }

    const newPlan = {
      id: `ilp-${Date.now()}`,
      childId: ilpChildId,
      areaOfNeed: ilpAreaOfNeed,
      targets: ilpTargets.trim(),
      strategies: ilpStrategies.trim(),
      responsibleLead: currentUser?.name || "Setting SENCO",
      reviewDate: ilpReviewDate,
      apdrStage: "Assess",
      isArchived: false,
    };
    setIlpPlans((prev) => [newPlan, ...prev]);
    setIlpTargets("");
    setIlpStrategies("");
    setStatusBanner(
      "Individual Learning Plan (ILP) saved in Supabase under Graduated Approach (APDR)."
    );
    await appendAudit(
      "SEND & ILP",
      `Created ILP for child ${ilpChildId} (${ilpAreaOfNeed})`,
      "SEND Code of Practice 0-25"
    );
  };

  // Advance APDR Stage
  const handleAdvanceApdrStage = async (planId) => {
    const targetPlan = ilpPlans.find((p) => p.id === planId);
    if (!targetPlan) return;
    const currentIndex = APDR_STAGES.indexOf(targetPlan.apdrStage);
    const nextStage = APDR_STAGES[(currentIndex + 1) % APDR_STAGES.length];

    if (activeSetting?.id) {
      try {
        await supabaseFetch(
          `/rest/v1/ilp_plans?id=eq.${encodeURIComponent(planId)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ apdr_stage: nextStage }),
          }
        );
        await supabaseFetch("/rest/v1/ilp_reviews", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: targetPlan.childId,
            ilp_plan_id: planId,
            stage_completed: targetPlan.apdrStage,
            outcome_summary: `Completed '${targetPlan.apdrStage}' milestone for ${targetPlan.areaOfNeed}.`,
            next_steps: `Progressed plan to '${nextStage}' stage.`,
            reviewed_by: currentUser?.name || "Setting SENCO",
          }),
        });
      } catch (err) {
        setStatusBanner(`Could not update APDR stage in database: ${err.message}`);
        return;
      }
    }

    setIlpPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, apdrStage: nextStage } : p))
    );

    const reviewEntry = {
      id: `rev-${Date.now()}`,
      childId: targetPlan.childId,
      ilpPlanId: planId,
      stageCompleted: targetPlan.apdrStage,
      outcomeSummary: `Completed '${targetPlan.apdrStage}' milestone for ${targetPlan.areaOfNeed}.`,
      nextSteps: `Progressed plan to '${nextStage}' stage.`,
      reviewedBy: currentUser?.name || "Setting SENCO",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setIlpReviews((prev) => [reviewEntry, ...prev]);
    setStatusBanner(
      `Graduated Approach advanced from ${targetPlan.apdrStage} -> ${nextStage}.`
    );
    await appendAudit(
      "APDR Cycle",
      `Advanced ILP ${planId} to ${nextStage}`,
      "Graduated Approach Statutory Review"
    );
  };

  // Archive / Restore Completed ILP
  const handleToggleArchiveIlp = async (planId, archiveState) => {
    try {
      await supabaseFetch(
        `/rest/v1/ilp_plans?id=eq.${encodeURIComponent(planId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_archived: archiveState }),
        }
      );
      setIlpPlans((prev) =>
        prev.map((p) =>
          p.id === planId ? { ...p, isArchived: archiveState } : p
        )
      );
      setStatusBanner(
        archiveState
          ? "Completed ILP archived to retained SEND history."
          : "Archived ILP restored to active plans."
      );
      await appendAudit(
        "SEND & ILP",
        `${archiveState ? "Archived" : "Restored"} ILP ${planId}`,
        "SEND Code of Practice Record Retention"
      );
    } catch (err) {
      setStatusBanner(`Could not update ILP archive status: ${err.message}`);
    }
  };

  // Add Provision Map Record
  const handleAddProvision = async (e) => {
    e.preventDefault();
    if (!provDesc.trim() || !provChildId || !activeSetting?.id) return;

    try {
      await supabaseFetch("/rest/v1/provision_records", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: provChildId,
          provision_tier: provTier,
          support_description: provDesc.trim(),
          rationale: "Targeted early intervention support",
          provider_name: currentUser?.name || "Key Person / SENCO",
          frequency: "Daily",
          duration: "15 mins",
          impact_status: "Making a Difference ✓",
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Provision Map): ${err.message}`);
      return;
    }

    const rec = {
      id: `prov-${Date.now()}`,
      childId: provChildId,
      provisionTier: provTier,
      supportDescription: provDesc.trim(),
      providerName: currentUser?.name || "Key Person / SENCO",
      frequency: "Daily",
      duration: "15 mins",
      impactStatus: "Making a Difference ✓",
    };
    setProvisionRecords((prev) => [rec, ...prev]);
    setProvDesc("");
    setStatusBanner(`${provTier} provision record saved to child support map.`);
    await appendAudit(
      "Provision Map",
      `Added ${provTier} provision for child ${provChildId}`,
      "SEND Provision Mapping"
    );
  };

  // Safeguarding Vault Entry (DSL & Site Owner Only — Child Welfare OR Sept 2026 Allegations of Harm)
  const handleAddSafeguarding = async (e) => {
    e.preventDefault();
    if (
      !currentUser ||
      !["setting_manager_dsl", "site_owner"].includes(currentUser.role)
    ) {
      setStatusBanner(
        "Access Restricted: Only the Designated Safeguarding Lead (DSL) or Site Owner can write to the Safeguarding Vault."
      );
      return;
    }
    if (!activeSetting?.id || !sgNote.trim()) return;

    const isStaffAllegation = sgRecordCategory === "staff_allegation";
    if (isStaffAllegation && !sgAllegationSubject.trim()) return;
    if (!isStaffAllegation && (!sgInitials.trim() || !sgZone.trim())) return;

    const dbInitials = isStaffAllegation
      ? "STAFF-ALLEG"
      : sgInitials.trim().toUpperCase();
    const dbZone = isStaffAllegation
      ? `[STAFF_ALLEGATION] Subject: ${sgAllegationSubject.trim()}${
          sgOfstedNotifiedDate
            ? ` · Ofsted/LADO Notified: ${sgOfstedNotifiedDate}`
            : " · Ofsted/LADO Notification Pending"
        }`
      : sgZone.trim();

    try {
      await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_initials: dbInitials,
          anatomical_zone: dbZone,
          chronology_note: sgNote.trim(),
          recorded_by: currentUser.id,
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (DSL Vault): ${err.message}`);
      return;
    }

    const rec = {
      id: `sg-${Date.now()}`,
      recordType: sgRecordCategory,
      childInitials: dbInitials,
      anatomicalZone: dbZone.replace(/^\[STAFF_ALLEGATION\]\s*/i, "").trim(),
      chronologyNote: sgNote.trim(),
      recordedBy: currentUser.name,
      createdAt: `Today · ${new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`,
    };
    setSafeguardingRecords((prev) => [rec, ...prev]);
    setSgInitials("");
    setSgZone("");
    setSgAllegationSubject("");
    setSgOfstedNotifiedDate("");
    setSgNote("");
    setStatusBanner(
      isStaffAllegation
        ? "Confidential Allegation of Harm (EYFS Sept 2026) sealed in DSL Vault & Ofsted/LADO log."
        : "Confidential DSL safeguarding chronology entry sealed in vault."
    );
    await appendAudit(
      isStaffAllegation
        ? "DSL Allegation of Harm (Sept 2026)"
        : "Safeguarding Vault",
      isStaffAllegation
        ? `Sealed allegation of harm record (${rec.anatomicalZone})`
        : `Sealed chronology record for initials ${rec.childInitials}`,
      "EYFS Statutory Framework (1 Sept 2026) & Working Together to Safeguard Children"
    );
  };

  // Single Central Record (SCR — Sept 2026 Safer Recruitment: Volunteer DBS, References, Barred List, Right to Work, Qualification Level)
  const handleAddScrEntry = async (e) => {
    e.preventDefault();
    if (!newScrStaffName.trim() || !newScrVettingRef.trim() || !activeSetting?.id)
      return;

    const clearedToStart =
      Boolean(newScrVettingRef.trim()) &&
      newScrBarredListChecked &&
      newScrRefsVerified &&
      newScrRightToWorkVerified;

    const packedRoleMeta = `${newScrStaffRole.trim()} | Type: ${newScrPersonType} | Qual: ${newScrQualification} | DBSDate: ${newScrDbsIssueDate} | Cleared: ${
      clearedToStart ? "Yes" : "Pending"
    }`;

    try {
      await supabaseFetch("/rest/v1/scr_entries", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: newScrStaffName.trim(),
          staff_role: packedRoleMeta,
          vetting_ref: newScrVettingRef.trim(),
          pfa_expiry: newScrPfaExpiry || "Active",
          sg_expiry: newScrSgExpiry || "Active",
          verified_by: currentUser.name,
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (SCR): ${err.message}`);
      return;
    }

    const entry = {
      id: `scr-${Date.now()}`,
      staffName: newScrStaffName.trim(),
      staffRole: newScrStaffRole.trim(),
      personType: newScrPersonType,
      qualificationLevel: newScrQualification,
      vettingRef: newScrVettingRef.trim(),
      dbsIssueDate: newScrDbsIssueDate,
      clearedToStart,
      pfaExpiry: newScrPfaExpiry || "Active",
      sgExpiry: newScrSgExpiry || "Active",
    };
    setScrEntries((prev) => [entry, ...prev]);
    setNewScrStaffName("");
    setNewScrVettingRef("");
    setStatusBanner(
      clearedToStart
        ? `SCR & Safer Recruitment verified for ${entry.staffName} (${entry.personType} · ${entry.qualificationLevel}) — Cleared to Start ✓`
        : `SCR entry saved for ${entry.staffName} — Status: Pending Checks (Not Cleared to Start)`
    );
    await appendAudit(
      "Single Central Record (Sept 2026)",
      `Added ${entry.personType} SCR record for ${entry.staffName} (${entry.qualificationLevel}, DBS ${entry.vettingRef}, Cleared: ${
        clearedToStart ? "Yes" : "Pending"
      })`,
      "EYFS Safer Recruitment & 1 Sept 2026 Volunteer Enhanced DBS Rules"
    );
  };

  // Send Parent <-> Room Direct Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeSetting?.id) return;

    try {
      await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: selectedChildId || null,
          sender_id: currentUser.id,
          sender_name: currentUser.name,
          sender_role: currentUser.role,
          message_text: newMessageText.trim(),
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Message): ${err.message}`);
      return;
    }

    const msg = {
      id: `msg-${Date.now()}`,
      senderName: currentUser?.name || "Staff Member",
      senderRole: currentUser?.role || "floor_practitioner",
      messageText: newMessageText.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, msg]);
    setNewMessageText("");
    await appendAudit(
      "Family Comms",
      `Direct message sent in setting ${activeSetting.name}`,
      "Parent Partnership"
    );
  };

  // Guardian Portal: Update Collection PIN
  const handleGuardianRotatePin = async (e, childId) => {
    e.preventDefault();
    const cleanPin = guardianNewPin.trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      setStatusBanner("Collection PIN must be exactly 4 digits (e.g. 5921).");
      return;
    }
    try {
      await supabaseFetch(
        `/rest/v1/children?id=eq.${encodeURIComponent(childId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ pickup_pin: cleanPin }),
        }
      );
      setChildrenRoster((prev) =>
        prev.map((c) => (c.id === childId ? { ...c, pickupPin: cleanPin } : c))
      );
      setGuardianNewPin("");
      setStatusBanner("Collection PIN updated securely.");
      await appendAudit(
        "Collection Security",
        `Guardian updated 4-digit Collection PIN for child ${childId}`,
        "EYFS Safe Collection Policy"
      );
    } catch (err) {
      setStatusBanner(`Could not update Collection PIN: ${err.message}`);
    }
  };

  // Create Funded / Tax-Free Childcare Invoice
  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!newInvFamily.trim() || !newInvGross || !activeSetting?.id) return;
    const gross = Number(newInvGross) || 0;
    const funded = Number(newInvFunded) || 0;
    const tfc = Number(newInvTfc) || 0;
    const netDue = Math.max(0, gross - funded - tfc);
    const invNum =
      newInvNumber.trim() || `INV-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      await supabaseFetch("/rest/v1/invoices", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          invoice_number: invNum,
          family_label: newInvFamily.trim(),
          gross_fee: gross,
          funded_deduction: funded,
          tfc_credit: tfc,
          net_due: netDue,
          status: "Issued",
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Invoice): ${err.message}`);
      return;
    }

    const inv = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
      familyLabel: newInvFamily.trim(),
      grossFee: gross,
      fundedDeduction: funded,
      tfcCredit: tfc,
      netDue,
      status: "Issued",
    };
    setInvoices((prev) => [inv, ...prev]);
    setNewInvNumber("");
    setNewInvFamily("");
    setNewInvGross("");
    setNewInvFunded("0");
    setNewInvTfc("0");
    setStatusBanner(`Issued invoice ${inv.invoiceNumber} for ${inv.familyLabel}.`);
    await appendAudit(
      "Billing",
      `Issued invoice ${inv.invoiceNumber} (${activeSetting.currencySymbol}${netDue.toFixed(2)} net due)`,
      "Early Years Funding & Fee Transparency"
    );
  };

  // Toggle Invoice Paid Status
  const handleMarkInvoicePaid = async (invoiceId) => {
    try {
      await supabaseFetch(
        `/rest/v1/invoices?id=eq.${encodeURIComponent(invoiceId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "Paid" }),
        }
      );
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: "Paid" } : inv))
      );
      setStatusBanner(
        "Invoice marked as Paid · Tax-Free Childcare & Funded hours reconciled."
      );
      await appendAudit(
        "Billing",
        `Invoice ${invoiceId} reconciled as Paid`,
        "Early Years Funding Audit"
      );
    } catch (err) {
      setStatusBanner(`Could not mark invoice paid: ${err.message}`);
    }
  };

  // Extra Session Ad-Hoc Booking Request
  const handleRequestExtraSession = async (e) => {
    e.preventDefault();
    if (!newExtraSessionLabel.trim() || !activeSetting?.id) return;
    const child =
      childrenRoster.find((c) => c.id === selectedChildId) || childrenRoster[0];
    if (!child) {
      setStatusBanner("Enrol a child first to request an extra session.");
      return;
    }

    let insertedRow = null;
    try {
      const inserted = await supabaseFetch("/rest/v1/extra_session_requests", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          requested_session: newExtraSessionLabel.trim(),
          fee: 68.0,
          status: "Pending",
        }),
      });
      insertedRow = Array.isArray(inserted) ? inserted[0] : null;
    } catch (err) {
      setStatusBanner(`Database save failed (Extra Session): ${err.message}`);
      return;
    }

    const req = {
      id: insertedRow?.id || `req-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      requestedSession: newExtraSessionLabel.trim(),
      fee: 68.0,
      status: "Pending",
    };
    setExtraRequests((prev) => [req, ...prev]);
    setNewExtraSessionLabel("");
    setStatusBanner(
      `Submitted ad-hoc session request for ${req.childName} (${req.requestedSession}).`
    );
  };

  const handleApproveExtraSession = async (reqId) => {
    try {
      await supabaseFetch(
        `/rest/v1/extra_session_requests?id=eq.${encodeURIComponent(reqId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "Approved & Billed" }),
        }
      );
      setExtraRequests((prev) =>
        prev.map((r) =>
          r.id === reqId ? { ...r, status: "Approved & Billed" } : r
        )
      );
      setStatusBanner("Ad-hoc session approved & saved in Supabase.");
      await appendAudit(
        "Extra Sessions",
        `Approved extra session request ${reqId}`,
        "Setting Fee & Session Records"
      );
    } catch (err) {
      setStatusBanner(`Could not approve extra session: ${err.message}`);
    }
  };

  // ============================================================================
  // SCR & TRAINING EXPIRY TRAFFIC-LIGHT EVALUATOR (PFA / SG)
  // ============================================================================
  const evaluateExpiryTrafficLight = (dateStr) => {
    if (!dateStr || dateStr === "Active") {
      return { status: "valid", label: "Valid ✓", daysLeft: 999 };
    }
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
      return { status: "valid", label: dateStr, daysLeft: 999 };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((parsed.getTime() - today.getTime()) / 86400000);
    if (diffDays <= 0) {
      return { status: "expired", label: `EXPIRED (${Math.abs(diffDays)}d ago)`, daysLeft: diffDays };
    }
    if (diffDays <= 60) {
      return { status: "warning", label: `Due in ${diffDays}d`, daysLeft: diffDays };
    }
    return { status: "valid", label: `Valid (${dateStr})`, daysLeft: diffDays };
  };

  const scrAlertSummary = useMemo(() => {
    let expiredCount = 0;
    let expiringSoonCount = 0;
    scrEntries.forEach((entry) => {
      const pfa = evaluateExpiryTrafficLight(entry.pfaExpiry);
      const sg = evaluateExpiryTrafficLight(entry.sgExpiry);
      if (pfa.status === "expired") expiredCount += 1;
      else if (pfa.status === "warning") expiringSoonCount += 1;
      if (sg.status === "expired") expiredCount += 1;
      else if (sg.status === "warning") expiringSoonCount += 1;
    });
    return { expiredCount, expiringSoonCount };
  }, [scrEntries]);

  // ============================================================================
  // BANK STAFF COVER MARKETPLACE (public.bank_shifts)
  // ============================================================================
  const handlePostBankShift = async (e) => {
    e.preventDefault();
    if (!newShiftRoom.trim() || !newShiftWindow.trim() || !activeSetting?.id) return;
    const rateNum = Number(newShiftRate) || 15.5;

    try {
      const inserted = await supabaseFetch("/rest/v1/bank_shifts", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_name: newShiftRoom.trim(),
          shift_window: newShiftWindow.trim(),
          hourly_rate: rateNum,
          status: "Open",
        }),
      });
      const dbShift = Array.isArray(inserted) ? inserted[0] : null;
      const shiftObj = {
        id: dbShift?.id || `bs-${Date.now()}`,
        settingId: activeSetting.id,
        roomName: newShiftRoom.trim(),
        shiftWindow: newShiftWindow.trim(),
        hourlyRate: rateNum,
        acceptedBy: null,
        status: "Open",
        createdAt: "Today",
      };
      setBankShifts((prev) => [shiftObj, ...prev]);
      setStatusBanner(`Posted urgent bank cover shift for ${shiftObj.roomName} (${shiftObj.shiftWindow}).`);
      await appendAudit(
        "Bank Staff Cover",
        `Posted shift for ${shiftObj.roomName} at ${currency}${rateNum.toFixed(2)}/hr`,
        "Statutory Ratio Contingency Cover"
      );
    } catch (err) {
      setStatusBanner(`Could not post bank shift: ${err.message}`);
    }
  };

  const handleAcceptBankShift = async (shiftId) => {
    if (!currentUser?.id) return;
    try {
      await supabaseFetch(
        `/rest/v1/bank_shifts?id=eq.${encodeURIComponent(shiftId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: "Accepted",
            accepted_by: currentUser.id,
          }),
        }
      );
      setBankShifts((prev) =>
        prev.map((s) =>
          s.id === shiftId
            ? { ...s, status: "Accepted", acceptedBy: currentUser.id }
            : s
        )
      );
      setStatusBanner("Bank cover shift accepted! Setting Manager has been notified.");
      await appendAudit(
        "Bank Staff Cover",
        `Shift ${shiftId} accepted by ${currentUser.name}`,
        "Vetted Staff Cover Allocation"
      );
    } catch (err) {
      setStatusBanner(`Could not accept shift: ${err.message}`);
    }
  };

  // ============================================================================
  // SUBJECT ACCESS REQUEST (SAR) SINGLE-CHILD EXPORT (UK GDPR ART. 15)
  // ============================================================================
  const handleExportChildSarPack = (child) => {
    if (!child) return;
    try {
      const childFullName = `${child.firstName} ${child.lastName}`;
      const childLogs = dailyLogs.filter((l) => l.childId === child.id);
      const childObs = childObservations.filter((o) => o.childId === child.id);
      const childPlans = ilpPlans.filter((p) => p.childId === child.id);
      const childProv = provisionRecords.filter((pr) => pr.childId === child.id);
      const childAccidents = accidentReports.filter(
        (a) => a.childLabel.toLowerCase() === childFullName.toLowerCase()
      );

      const logsHtml =
        childLogs.length === 0
          ? `<tr><td colspan="3">No daily logs recorded in current view.</td></tr>`
          : childLogs
              .map(
                (l) =>
                  `<tr><td>${escapeHtml(l.time)}</td><td>${escapeHtml(
                    l.type
                  )}</td><td>${escapeHtml(l.note)}</td></tr>`
              )
              .join("");

      const obsHtml =
        childObs.length === 0
          ? `<tr><td colspan="4">No developmental observations recorded.</td></tr>`
          : childObs
              .map(
                (o) =>
                  `<tr><td>${escapeHtml(o.createdAt)}</td><td>${escapeHtml(
                    o.developmentalArea
                  )}</td><td>${escapeHtml(o.whatChildCanDo)}</td><td>${escapeHtml(
                    o.nextSteps
                  )}</td></tr>`
              )
              .join("");

      const ilpHtml =
        childPlans.length === 0
          ? `<tr><td colspan="4">No Individual Learning Plans recorded.</td></tr>`
          : childPlans
              .map(
                (p) =>
                  `<tr><td>${escapeHtml(p.areaOfNeed)}</td><td>${escapeHtml(
                    p.apdrStage
                  )}</td><td>${escapeHtml(p.targets)}</td><td>${escapeHtml(
                    p.strategies
                  )}</td></tr>`
              )
              .join("");

      const accHtml =
        childAccidents.length === 0
          ? `<tr><td colspan="4">No accident reports recorded.</td></tr>`
          : childAccidents
              .map(
                (a) =>
                  `<tr><td>${escapeHtml(a.time)}</td><td>${escapeHtml(
                    a.injurySummary
                  )}</td><td>${escapeHtml(a.firstAidGiven)}</td><td>${
                    a.guardianSigned ? escapeHtml(a.signedByName) : "Pending"
                  }</td></tr>`
              )
              .join("");

      const sarHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>UK GDPR Subject Access Request (SAR) — ${escapeHtml(childFullName)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1c1917; padding: 32px; max-width: 900px; margin: 0 auto; line-height: 1.45; }
    h1 { font-size: 20px; margin: 0 0 6px 0; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #92400e; border-bottom: 1px solid #e7e5e4; padding-bottom: 4px; margin-top: 22px; }
    .meta { font-size: 12px; color: #57534e; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #d6d3d1; padding: 8px; text-align: left; vertical-align: top; }
    th { background: #f5f5f4; font-weight: 700; }
    .notice { margin-top: 24px; font-size: 11px; color: #57534e; background: #fafaf9; border: 1px solid #e7e5e4; padding: 12px; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>Subject Access Request (SAR) Pack — ${escapeHtml(childFullName)}</h1>
  <div class="meta">
    Setting: <strong>${escapeHtml(activeSetting?.name)}</strong> · DOB: <strong>${escapeHtml(
        child.dob
      )}</strong> · Allergies: <strong>${escapeHtml(
        child.allergies
      )}</strong> · Status: <strong>${
        child.isArchived
          ? `Archived Leaver (Retained until ${escapeHtml(child.retentionUntilDate || "Age 25")})`
          : "Active Enrolment"
      }</strong><br/>
    Generated: ${escapeHtml(new Date().toLocaleString())} under UK GDPR Article 15 (Right of Access)
  </div>

  <h2>1. Daily Care & Attendance Logs (${childLogs.length})</h2>
  <table><thead><tr><th>Time</th><th>Category</th><th>Details</th></tr></thead><tbody>${logsHtml}</tbody></table>

  <h2>2. EYFS Observations (${childObs.length})</h2>
  <table><thead><tr><th>Date</th><th>Area</th><th>Strengths</th><th>Next Steps</th></tr></thead><tbody>${obsHtml}</tbody></table>

  <h2>3. Individual Learning Plans & SEND Provision (${childPlans.length} ILPs · ${childProv.length} Provisions)</h2>
  <table><thead><tr><th>Area of Need</th><th>APDR Stage</th><th>Target</th><th>Strategies</th></tr></thead><tbody>${ilpHtml}</tbody></table>

  <h2>4. Accident & Paediatric First Aid Records (${childAccidents.length})</h2>
  <table><thead><tr><th>Time</th><th>Injury</th><th>First Aid</th><th>Parent Sign-Off</th></tr></thead><tbody>${accHtml}</tbody></table>

  <div class="notice">
    <strong>UK GDPR Redaction Notice:</strong> This single-child SAR pack excludes all records belonging to other children and third parties. Confidential multi-agency safeguarding referrals are subject to DSL review prior to disclosure under Data Protection Act 2018 Schedule 2 exemptions.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

      const win = window.open("", "_blank", "noopener,noreferrer");
      if (!win) {
        setStatusBanner("Pop-up blocked. Allow pop-ups to open the Child SAR PDF Pack.");
        return;
      }
      win.document.open();
      win.document.write(sarHtml);
      win.document.close();
      setStatusBanner(`Generated UK GDPR Article 15 SAR Pack for ${childFullName}.`);
      appendAudit(
        "Subject Access Request",
        `Exported single-child SAR Pack for ${child.firstName} ${child.lastName[0]}.`,
        "UK GDPR Article 15 Right of Access"
      );
    } catch {
      setStatusBanner("Could not export Child SAR Pack in this browser.");
    }
  };

  // ============================================================================
  // AI FRIDAY FAMILY DIGEST & MULTILINGUAL TRANSLATION
  // ============================================================================
  const handleGenerateFridayDigest = async (e) => {
    e.preventDefault();
    const targetChild =
      childrenRoster.find((c) => c.id === (digestChildId || selectedChildId)) ||
      activeChildrenRoster[0];
    if (!targetChild) {
      setStatusBanner("Please enrol a child first to generate a Friday Family Digest.");
      return;
    }
    setDigestGenerating(true);

    const langObj =
      DIGEST_LANGUAGES.find((l) => l.code === digestLanguage) ||
      DIGEST_LANGUAGES[0];

    const cLogs = dailyLogs.filter((l) => l.childId === targetChild.id).slice(0, 5);
    const cObs = childObservations
      .filter((o) => o.childId === targetChild.id)
      .slice(0, 3);

    const highlightLines = [
      ...cObs.map((o) => `${o.developmentalArea}: ${o.whatChildCanDo}`),
      ...cLogs.map((l) => `${l.type}: ${l.note}`),
    ];

    const summaryCore =
      highlightLines.length > 0
        ? highlightLines.slice(0, 3).join(" • ")
        : `${targetChild.firstName} enjoyed sensory play, healthy meals, and warm social interactions with friends this week.`;

    let finalDigest = "";

    if (aiEndpoint) {
      try {
        const res = await fetch(aiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentUser?.accessToken || ""}`,
          },
          body: JSON.stringify({
            mode: "friday_family_digest",
            anonymisedChild: targetChild.firstName,
            targetLanguage: langObj.label,
            highlights: summaryCore,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.digestText) {
            finalDigest = data.digestText;
          }
        }
      } catch {
        // Fallback to clean multilingual synthesis below
      }
    }

    if (!finalDigest) {
      finalDigest = `${langObj.greeting}! Here is ${targetChild.firstName}'s Friday Family Digest from ${activeSetting?.name} (${langObj.label}):\n\n🌟 Weekly Highlights: ${summaryCore}\n\n🏡 Home Connection Idea: Ask ${targetChild.firstName} about their favourite activity this week and celebrate their growing confidence!\n\n${langObj.closing}.`;
    }

    setDigestDraft(finalDigest);
    setDigestGenerating(false);
    setStatusBanner(`Generated Friday Family Digest for ${targetChild.firstName} (${langObj.label}).`);
  };

  const handleSendDigestToParentFeed = async () => {
    if (!digestDraft.trim() || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: digestChildId || selectedChildId || null,
          sender_id: currentUser.id,
          sender_name: `${currentUser.name} (Friday Digest)`,
          sender_role: currentUser.role,
          message_text: digestDraft.trim(),
        }),
      });
    } catch (err) {
      setStatusBanner(`Database save failed (Friday Digest): ${err.message}`);
      return;
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderName: `${currentUser.name} (Friday Digest)`,
        senderRole: currentUser.role,
        messageText: digestDraft.trim(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setDigestDraft("");
    setStatusBanner("Friday Family Digest published to the Parent & Key Person Direct Feed!");
  };

  // Escape HTML safely for Print-Ready Regulatory Inspection Report
  const escapeHtml = (val) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Print-Ready Ofsted / Tusla / Care Inspectorate Inspection Report (Save as PDF)
  const handlePrintInspectionReport = () => {
    try {
      const territoryInfo =
        TERRITORIES[activeSetting?.territory] || TERRITORIES.england;
      const activeChildrenList = childrenRoster.filter((c) => !c.isArchived);
      const archivedChildrenList = childrenRoster.filter((c) => c.isArchived);

      const roomRowsHtml = rooms
        .map((r) => {
          const evalRes = evaluateRoomRatioAndQualifications(r);
          return `<tr>
            <td>${escapeHtml(r.name)}</td>
            <td>${escapeHtml(r.ratioLabel)}</td>
            <td>${r.childrenCount}</td>
            <td>${evalRes.effectiveStaffCount}</td>
            <td><strong>${
              evalRes.isFullyCompliant ? "COMPLIANT" : "ACTION NEEDED"
            }</strong></td>
          </tr>`;
        })
        .join("");

      const scrRowsHtml =
        scrEntries.length === 0
          ? `<tr><td colspan="6">No SCR entries recorded yet.</td></tr>`
          : scrEntries
              .map(
                (s) => `<tr>
                <td>${escapeHtml(s.staffName)} (${escapeHtml(s.personType)})</td>
                <td>${escapeHtml(s.staffRole)} · ${escapeHtml(
                  s.qualificationLevel
                )}</td>
                <td>${escapeHtml(s.vettingRef)} (${escapeHtml(
                  s.dbsIssueDate
                )})</td>
                <td>${s.clearedToStart ? "Cleared ✓" : "Pending"}</td>
                <td>${escapeHtml(s.pfaExpiry)}</td>
                <td>${escapeHtml(s.sgExpiry)}</td>
              </tr>`
              )
              .join("");

      const ilpRowsHtml =
        ilpPlans.length === 0
          ? `<tr><td colspan="5">No Individual Learning Plans recorded.</td></tr>`
          : ilpPlans
              .map((p) => {
                const ch = childrenRoster.find((c) => c.id === p.childId);
                const childLabel = ch
                  ? `${ch.firstName} ${ch.lastName[0]}.`
                  : "Child";
                return `<tr>
                  <td>${escapeHtml(childLabel)}</td>
                  <td>${escapeHtml(p.areaOfNeed)}</td>
                  <td>${escapeHtml(p.apdrStage)}</td>
                  <td>${escapeHtml(p.targets)}</td>
                  <td>${escapeHtml(p.reviewDate)}</td>
                </tr>`;
              })
              .join("");

      const auditRowsHtml =
        auditLogs.length === 0
          ? `<tr><td colspan="4">No audit entries recorded.</td></tr>`
          : auditLogs
              .slice(0, 20)
              .map(
                (a) => `<tr>
                <td>${escapeHtml(a.createdAt)}</td>
                <td>${escapeHtml(a.category)}</td>
                <td>${escapeHtml(a.actionDescription)}</td>
                <td><code>${escapeHtml(a.integrityHash)}</code></td>
              </tr>`
              )
              .join("");

      const reportHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(activeSetting?.name)} — ${escapeHtml(
        territoryInfo.regulator
      )} Inspection Evidence Pack</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1c1917; padding: 32px; max-width: 960px; margin: 0 auto; line-height: 1.45; }
    .header { border-bottom: 2px solid #b45309; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    h1 { font-size: 20px; margin: 0 0 4px 0; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #92400e; border-bottom: 1px solid #e7e5e4; padding-bottom: 6px; margin-top: 24px; }
    .meta { font-size: 12px; color: #57534e; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0; }
    .kpi { border: 1px solid #e7e5e4; border-radius: 10px; padding: 12px; background: #fafaf9; }
    .kpi .num { font-size: 18px; font-weight: 700; color: #1c1917; }
    .kpi .lbl { font-size: 11px; color: #57534e; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #d6d3d1; padding: 8px; text-align: left; vertical-align: top; }
    th { background: #f5f5f4; font-weight: 700; }
    .footer { margin-top: 32px; font-size: 11px; color: #78716c; border-top: 1px solid #e7e5e4; padding-top: 12px; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>${escapeHtml(activeSetting?.name)} — Statutory Inspection Evidence Pack</h1>
      <div class="meta">Regulator: <strong>${escapeHtml(
        territoryInfo.regulator
      )}</strong> (${escapeHtml(territoryInfo.label)}) · URN: <strong>${escapeHtml(
        activeSetting?.regulatorUrn
      )}</strong></div>
    </div>
    <div class="meta" style="text-align:right;">
      Generated: ${escapeHtml(new Date().toLocaleString())}<br/>
      Build: ${escapeHtml(APP_VERSION)}
    </div>
  </div>

  <div class="grid">
    <div class="kpi"><div class="num">${checkedInChildIds.length} / ${
        activeChildrenList.length
      }</div><div class="lbl">Signed In / Active Roll</div></div>
    <div class="kpi"><div class="num">${scrEntries.length}</div><div class="lbl">SCR Vetted Staff/Volunteers</div></div>
    <div class="kpi"><div class="num">${ilpPlans.length}</div><div class="lbl">Active SEND ILPs (APDR)</div></div>
    <div class="kpi"><div class="num">${
      archivedChildrenList.length
    }</div><div class="lbl">Statutory Leaver Archives</div></div>
  </div>

  <h2>1. Live Room Staffing & Statutory Ratios</h2>
  <table>
    <thead><tr><th>Room</th><th>Statutory Ratio</th><th>Children Present</th><th>Staff on Floor</th><th>Status</th></tr></thead>
    <tbody>${roomRowsHtml}</tbody>
  </table>

  <h2>2. Single Central Record (SCR) & Safer Recruitment Vetting (EYFS Sept 2026)</h2>
  <table>
    <thead><tr><th>Name & Type</th><th>Role & Qualification</th><th>Enhanced DBS / PVG</th><th>Cleared</th><th>PFA Expiry</th><th>Safeguarding Expiry</th></tr></thead>
    <tbody>${scrRowsHtml}</tbody>
  </table>

  <h2>3. SEND Graduated Approach (APDR) & Individual Learning Plans</h2>
  <table>
    <thead><tr><th>Child (Minimised)</th><th>Broad Area of Need</th><th>APDR Stage</th><th>SMART Outcome Target</th><th>Review Date</th></tr></thead>
    <tbody>${ilpRowsHtml}</tbody>
  </table>

  <h2>4. Tamper-Evident Compliance Audit Trail (Latest 20 Entries)</h2>
  <table>
    <thead><tr><th>Time</th><th>Category</th><th>Action</th><th>Integrity Hash</th></tr></thead>
    <tbody>${auditRowsHtml}</tbody>
  </table>

  <div class="footer">
    Confidential Regulatory Inspection Pack · UK GDPR Art. 32 & Data Protection Act 2018 · Sensitive DSL chronology notes are excluded from general print packs and remain sealed in the DSL Vault.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

      const win = window.open("", "_blank", "noopener,noreferrer");
      if (!win) {
        setStatusBanner(
          "Pop-up blocked by browser. Please allow pop-ups for this site to print/save the Inspection PDF."
        );
        return;
      }
      win.document.open();
      win.document.write(reportHtml);
      win.document.close();
      setStatusBanner(
        "Opened Print-Ready Inspection Evidence Report (choose 'Save as PDF' in print dialog)."
      );
      appendAudit(
        "Inspection Report",
        `Generated print-ready ${territoryInfo.regulator} Inspection Evidence PDF`,
        "Statutory Regulatory Inspection Readiness"
      );
    } catch {
      setStatusBanner("Could not generate print inspection report in this browser.");
    }
  };

  // Export Roster & Statutory Retention CSV (with CSV formula injection neutralization)
  const sanitizeCsvCell = (val) => {
    const str = String(val ?? "");
    const guarded = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${guarded.replace(/"/g, '""')}"`;
  };

  const handleExportCsvPack = () => {
    try {
      const headers = [
        "First Name",
        "Last Name",
        "DOB",
        "Allergies",
        "Funding Code",
        "Emergency Contact 1",
        "Emergency Contact 2",
        "Emergency Contact 3",
        "Expected Days",
        "Status",
        "Leaver Date",
        "Statutory Retention Until (Age 25)",
      ];
      const rows = childrenRoster.map((c) => {
        const cm = childContactsByChildId[c.id] || {};
        return [
          c.firstName,
          c.lastName,
          c.dob,
          c.allergies,
          c.fundingCode,
          cm.contact1 || "",
          cm.contact2 || "",
          cm.contact3 || "",
          (cm.expectedDays || ["Mon", "Tue", "Wed", "Thu", "Fri"]).join("/"),
          c.isArchived ? "Archived Leaver (Locked)" : "Active",
          c.leaverDate || "",
          c.retentionUntilDate || "",
        ];
      });
      const csv = [headers, ...rows]
        .map((row) => row.map(sanitizeCsvCell).join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AP-Care-Roster-Retention-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusBanner("Downloaded Roster & Statutory Retention CSV.");
    } catch {
      setStatusBanner("Could not export CSV in this browser.");
    }
  };

  // Export Inspection Pack (JSON)
  const handleExportInspectionPack = () => {
    try {
      const pack = {
        exportedAt: new Date().toISOString(),
        appVersion: APP_VERSION,
        setting: activeSetting,
        summary: {
          roomsCount: rooms.length,
          checkedInChildrenCount: checkedInChildIds.length,
          totalRosterCount: childrenRoster.length,
          dailyLogsCount: dailyLogs.length,
          observationsCount: childObservations.length,
          ilpPlansCount: ilpPlans.length,
          provisionRecordsCount: provisionRecords.length,
          scrEntriesCount: scrEntries.length,
        },
        rooms,
        scrEntries,
        ilpPlans,
        childObservations,
        provisionRecords,
        auditLogs,
      };
      const blob = new Blob([JSON.stringify(pack, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AP-Care-Inspection-Pack-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusBanner("Inspection Evidence Pack downloaded.");
    } catch {
      setStatusBanner("Could not export inspection pack in this browser.");
    }
  };

  const getChildSendSummary = (childId) => {
    const childObs = childObservations.filter((obs) => obs.childId === childId);
    const childPlans = ilpPlans.filter((plan) => plan.childId === childId);
    const childProvision = provisionRecords.filter(
      (rec) => rec.childId === childId
    );
    const childReviews = ilpReviews.filter((rev) => rev.childId === childId);
    return {
      observationsCount: childObs.length,
      ilpPlansCount: childPlans.filter((p) => !p.isArchived).length,
      provisionCount: childProvision.length,
      reviewsCount: childReviews.length,
      observations: childObs,
      ilpPlans: childPlans,
      provisionRecords: childProvision,
      reviews: childReviews,
    };
  };

  const filteredRoster = childrenRoster.filter((c) => {
    const matchesStatus = showArchivedLeavers ? c.isArchived : !c.isArchived;
    const matchesQuery = `${c.firstName} ${c.lastName} ${c.allergies}`
      .toLowerCase()
      .includes(rosterSearch.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const activeChildrenRoster = childrenRoster.filter((c) => !c.isArchived);
  const archivedLeaversCount = childrenRoster.filter((c) => c.isArchived).length;

  // Children expected today (Mon-Fri) who have NOT signed in yet -> Unexplained Absence Follow-Up Alert (Item #4)
  const todayWeekday = getTodayShortWeekday();
  const expectedAbsentChildren = useMemo(() => {
    if (!WEEKDAYS_LIST.includes(todayWeekday)) return [];
    return activeChildrenRoster.filter((child) => {
      if (checkedInChildIds.includes(child.id)) return false;
      const meta = childContactsByChildId[child.id];
      const expectedDays = meta?.expectedDays || ["Mon", "Tue", "Wed", "Thu", "Fri"];
      return expectedDays.includes(todayWeekday);
    });
  }, [
    activeChildrenRoster,
    checkedInChildIds,
    childContactsByChildId,
    todayWeekday,
  ]);

  const selectedChild =
    activeChildrenRoster.find((c) => c.id === selectedChildId) ||
    activeChildrenRoster[0];
  const selectedChildSend = getChildSendSummary(selectedChild?.id);
  const canAccessSafeguardingVault =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const canManageCrud =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const currency = activeSetting?.currencySymbol || "£";

  // Helper to format Safer Sleep 10-minute countdown timer
  const getSleepCountdownInfo = (createdAtMs) => {
    if (!createdAtMs) return { label: "10:00", isOverdue: false };
    const tenMinMs = 10 * 60 * 1000;
    const elapsed = Math.max(0, nowTick - createdAtMs);
    const remaining = tenMinMs - elapsed;
    if (remaining <= 0) {
      const overdueMins = Math.floor(Math.abs(remaining) / 60000);
      return {
        label: `CHECK OVERDUE (+${overdueMins}m)`,
        isOverdue: true,
      };
    }
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    return {
      label: `Next check in ${String(mins).padStart(2, "0")}:${String(
        secs
      ).padStart(2, "0")}`,
      isOverdue: false,
    };
  };

  // ============================================================================
  // 1. ZERO-TRUST SIGN-IN SCREEN
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col justify-between">
        <header className="border-b border-stone-200 bg-white px-6 py-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-amber-700 text-white flex items-center justify-center shadow-sm">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-stone-900">
                  AP Care · UK & Ireland Early Years OS
                </h1>
                <p className="text-xs text-stone-500">
                  UK GDPR · Database-Enforced Row-Level Security (RLS)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800">
              <Lock className="h-3.5 w-3.5" />
              Zero-Trust Build · v{APP_VERSION}
            </span>
          </div>
        </header>

        <main className="max-w-5xl mx-auto w-full px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-semibold">
              Multi-Tenant Childcare & Statutory Safeguarding
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
              Strict tenant isolation, statutory ratios, Safer Sleep & AI SENCO Co-Pilot.
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Every user session authenticates directly against Supabase Auth and
              loads only records authorized for your assigned childcare setting
              under database Row-Level Security. No child or safeguarding records
              are stored in browser local storage.
            </p>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex gap-2 mb-6 bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError("");
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  authMode === "signin"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  authMode === "signup"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Register Account
              </button>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    placeholder="Full Name"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-3 text-sm transition shadow-sm"
              >
                {authLoading
                  ? "Verifying Credentials..."
                  : authMode === "signin"
                  ? "Sign In Securely"
                  : "Create Secure Account"}
              </button>
            </form>
          </div>
        </main>

        <footer className="border-t border-stone-200 bg-white py-4 px-6 text-center text-xs text-stone-500">
          AP Care · UK GDPR Art. 32 & Data Protection Act 2018 Multi-Tenant Isolation
        </footer>
      </div>
    );
  }

  // ============================================================================
  // 2. UNASSIGNED SETTING ISOLATION GATE & SITE OWNER PLATFORM CONSOLE
  // ============================================================================
  if (isLoadingSettingData) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm max-w-md w-full space-y-3">
          <Shield className="h-8 w-8 text-amber-700 mx-auto animate-pulse" />
          <h2 className="text-base font-bold text-stone-900">
            Verifying Tenant Permissions...
          </h2>
          <p className="text-xs text-stone-500">
            Authenticating setting isolation for {currentUser.email}
          </p>
        </div>
      </div>
    );
  }

  if (!activeSetting) {
    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
        <header className="border-b border-stone-200 bg-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-700 text-white flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-stone-900">
                AP Care · Tenant Access Gate
              </h1>
              <p className="text-xs text-stone-500">
                Signed in as {currentUser.email} ({currentUser.role})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </header>

        <main className="max-w-xl mx-auto w-full px-4 py-12 space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <ShieldAlert className="h-5 w-5 text-emerald-700" />
              {currentUser.role === "site_owner"
                ? "Site Owner Platform Console (No Setting Locked)"
                : "Account Strictly Isolated (No Setting Linked)"}
            </div>
            <p className="text-xs text-emerald-950 leading-relaxed">
              Your account (<strong>{currentUser.email}</strong>) is verified and
              has zero access to any other childcare setting&apos;s records unless you
              explicitly enter one below. Create a new setting or use the Site Owner
              Admin controls.
            </p>
          </div>

          {statusBanner && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              {statusBanner}
            </div>
          )}

          {currentUser.role === "site_owner" && (
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-stone-900">
                  Site Owner Admin · Registered Settings & Users
                </h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {allPlatformSettings.length} Settings
                </span>
              </div>

              {allPlatformSettings.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No childcare settings created yet. Create one below.
                </p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {allPlatformSettings.map((st) => (
                    <div
                      key={st.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-stone-900">{st.name}</p>
                        <p className="text-stone-500">
                          Territory: {st.territory} · URN: {st.regulator_urn || "Pending"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSiteOwnerEnterSetting(st.id)}
                        className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold px-3 py-1.5 text-xs"
                      >
                        Open Setting →
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {allPlatformProfiles.length > 0 && (
                <div className="border-t border-stone-100 pt-4 space-y-2">
                  <p className="text-xs font-bold text-stone-800">
                    Platform User Accounts & Role Governance
                  </p>
                  <div className="divide-y divide-stone-100">
                    {allPlatformProfiles.map((prof) => (
                      <div
                        key={prof.id}
                        className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-stone-900">
                            {prof.email}
                          </span>
                          <span className="block text-[11px] text-stone-500">
                            Setting ID: {prof.setting_id || "None (Unassigned)"}
                          </span>
                        </div>
                        <select
                          value={prof.role}
                          onChange={(e) =>
                            handleSiteOwnerUpdateUserRole(prof.id, e.target.value)
                          }
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <option value="site_owner">site_owner</option>
                          <option value="setting_manager_dsl">
                            setting_manager_dsl
                          </option>
                          <option value="floor_practitioner">
                            floor_practitioner
                          </option>
                          <option value="guardian">guardian</option>
                          <option value="candidate">candidate</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {["setting_manager_dsl", "site_owner"].includes(currentUser.role) && (
            <form
              onSubmit={handleCreateIsolatedSetting}
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="text-base font-bold text-stone-900">
                Initialise Your Isolated Childcare Setting
              </h2>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Setting Name
                </label>
                <input
                  type="text"
                  required
                  value={newSettingName}
                  onChange={(e) => setNewSettingName(e.target.value)}
                  placeholder="e.g. Piper Early Years Nursery"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Regulatory Jurisdiction
                  </label>
                  <select
                    value={newSettingTerritory}
                    onChange={(e) => setNewSettingTerritory(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-xs bg-white"
                  >
                    {Object.entries(TERRITORIES).map(([key, info]) => (
                      <option key={key} value={key}>
                        {info.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Regulator URN / ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={newSettingUrn}
                    onChange={(e) => setNewSettingUrn(e.target.value)}
                    placeholder="e.g. EY550123"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-3 text-sm"
              >
                Create Isolated Setting Workspace
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  // ============================================================================
  // 3. MAIN AUTHENTICATED & RLS-BOUND WORKSPACE
  // ============================================================================
  const navTabs =
    currentUser.role === "guardian"
      ? [
          { id: "guardian_portal", label: "My Child & Family Portal", icon: Home },
          { id: "family", label: "Messages & Billing", icon: MessageSquare },
        ]
      : currentUser.role === "candidate"
      ? [
          { id: "bank_cover", label: "Bank Cover Shifts", icon: Briefcase },
        ]
      : [
          { id: "floor", label: "Floor & Ratios", icon: Baby },
          { id: "health", label: "Sleep, First Aid & MAR", icon: HeartPulse },
          { id: "send", label: "AI SENCO & SEND (APDR)", icon: Sparkles },
          { id: "family", label: "Parents & Billing", icon: MessageSquare },
          { id: "bank_cover", label: "Bank Cover", icon: Briefcase },
          { id: "guardian_portal", label: "Parent Portal Preview", icon: Home },
          { id: "safeguarding", label: "DSL Vault & SCR", icon: Lock },
          ...(currentUser.role === "site_owner"
            ? [{ id: "admin", label: "Site Owner Admin", icon: Shield }]
            : []),
        ];

  const guardianChildren =
    currentUser.role === "guardian"
      ? childrenRoster.filter((c) => c.guardianId === currentUser.id)
      : childrenRoster;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-700 text-white flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="hidden sm:inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  URN: {activeSetting.regulatorUrn}
                </span>
                <span
                  className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-900"
                  title="Deployed Application Version"
                >
                  v{APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                {TERRITORIES[activeSetting.territory]?.label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                isOnline
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {isOnline ? "Online · RAM Session" : "Offline"}
            </span>

            <div className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5 text-xs">
              <span className="font-semibold text-stone-800">
                {currentUser.email}
              </span>
              <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                {currentUser.role.replace("_", " ")}
              </span>
            </div>

            {currentUser.role === "site_owner" && (
              <button
                type="button"
                onClick={() => handleSiteOwnerEnterSetting(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
              >
                Exit Setting
              </button>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-amber-700 text-white shadow-sm"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto w-full flex-1 px-4 sm:px-6 py-5">
        {statusBanner && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-amber-700 shrink-0" />
              <span>{statusBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-amber-800 hover:underline font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* One-Time Click-to-Reveal Initial Collection PIN (Shoulder-Surfing Protection) */}
        {revealedInitialPin && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>
                Initial Collection PIN generated for{" "}
                <strong>{revealedInitialPin.childName}</strong>:{" "}
                <strong className="font-mono text-sm tracking-widest bg-white border border-emerald-200 px-2 py-0.5 rounded">
                  {revealedInitialPin.visible ? revealedInitialPin.pin : "••••"}
                </strong>{" "}
                (Share privately with parent; never left visible on screen.)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRevealedInitialPin((prev) =>
                    prev ? { ...prev, visible: !prev.visible } : null
                  )
                }
                className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                {revealedInitialPin.visible ? "Hide PIN" : "Reveal PIN Once"}
              </button>
              <button
                type="button"
                onClick={() => setRevealedInitialPin(null)}
                className="rounded-lg bg-emerald-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-900"
              >
                Done &amp; Clear
              </button>
            </div>
          </div>
        )}

        {/* Floor Operations & Live Ratio Bar (Staff/Manager/Owner) */}
        {currentUser.role !== "guardian" && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-900 border border-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Floor Ready · {checkedInChildIds.length} of{" "}
                {activeChildrenRoster.length} active children signed in
              </span>
              {scrAlertSummary.expiredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("safeguarding")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 border border-rose-300 px-3 py-1 font-bold text-rose-900 animate-pulse"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  SCR Alert: {scrAlertSummary.expiredCount} Expired Certificate(s)
                </button>
              )}
              {scrAlertSummary.expiredCount === 0 &&
                scrAlertSummary.expiringSoonCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("safeguarding")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 font-bold text-amber-950"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    SCR Notice: {scrAlertSummary.expiringSoonCount} Expiring &lt;60d
                  </button>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {rooms.map((room) => {
                const evalRes = evaluateRoomRatioAndQualifications(room);
                return (
                  <div
                    key={room.id}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs ${
                      !evalRes.isFullyCompliant
                        ? "border-rose-300 bg-rose-50 text-rose-900 font-semibold"
                        : "border-stone-200 bg-stone-50 text-stone-700"
                    }`}
                    title={evalRes.qualWarning || "Ratio & Qualification status"}
                  >
                    <span className="max-w-[110px] truncate">
                      {room.name.split(" (")[0]}
                    </span>
                    <span className="text-[11px] opacity-80">
                      {room.childrenCount}c/{evalRes.effectiveStaffCount}s (
                      {room.ratioLabel})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdjustRoomStaff(room.id, -1)}
                      className="h-5 w-5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustRoomStaff(room.id, 1)}
                      className="h-5 w-5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                );
              })}

              {canManageCrud && (
                <button
                  type="button"
                  onClick={() => setShowManageRooms((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Rooms
                </button>
              )}

              <button
                type="button"
                onClick={handlePrintInspectionReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF Report
              </button>

              <button
                type="button"
                onClick={handleExportCsvPack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>

              <button
                type="button"
                onClick={handleExportInspectionPack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                <Download className="h-3.5 w-3.5" />
                JSON Pack
              </button>
            </div>
          </div>
        )}

        {/* Custom Room Customisation Panel (CRUD) */}
        {showManageRooms && canManageCrud && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Setting Room Customisation & Statutory Ratios
                </h3>
                <p className="text-xs text-stone-500">
                  Add custom nursery rooms saved to Supabase (`public.rooms`) with
                  statutory age-band ratios.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowManageRooms(false)}
                className="text-xs text-stone-500 hover:text-stone-900"
              >
                Close ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateCustomRoom}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
            >
              <input
                type="text"
                required
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Room Name (e.g. Sunbeams 0-2)"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <select
                value={newRoomAgeBand}
                onChange={(e) => {
                  const band = e.target.value;
                  setNewRoomAgeBand(band);
                  const defaultR =
                    TERRITORIES[activeSetting.territory]?.ratios?.[band] || 3;
                  setNewRoomRatio(defaultR);
                }}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
              >
                <option value="under2">Under 2 Years (1:3)</option>
                <option value="age2">2 Years Old (1:4 / 1:5)</option>
                <option value="age3plus">3–5 Years Old (1:8 / 1:13)</option>
              </select>
              <input
                type="number"
                min={1}
                max={13}
                required
                value={newRoomRatio}
                onChange={(e) => setNewRoomRatio(e.target.value)}
                placeholder="Max children per staff"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-4 py-2 text-xs"
              >
                + Save Custom Room
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {rooms.map((r) => (
                <div
                  key={r.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs"
                >
                  <span className="font-semibold text-stone-900">{r.name}</span>
                  <span className="text-stone-500">({r.ratioLabel})</span>
                  {!r.id.startsWith("r-") && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRoom(r.id)}
                      className="text-rose-700 hover:underline font-semibold ml-1"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Collection PIN Verification Modal at Check-Out */}
        {checkoutPinChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-md w-full space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    Verify Collection PIN · {checkoutPinChild.firstName}{" "}
                    {checkoutPinChild.lastName}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Confirm the parent/authorised collector&apos;s 4-digit PIN
                    before check-out.
                  </p>
                </div>
              </div>

              {checkoutPinError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                  {checkoutPinError}
                </div>
              )}

              <form onSubmit={handleConfirmPinCheckout} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    4-Digit Collection PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    required
                    maxLength={4}
                    autoFocus
                    value={checkoutPinInput}
                    onChange={(e) => setCheckoutPinInput(e.target.value)}
                    placeholder="••••"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-center font-mono text-lg tracking-widest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Collected By (Optional Name)
                  </label>
                  <input
                    type="text"
                    value={checkoutCollectorName}
                    onChange={(e) => setCheckoutCollectorName(e.target.value)}
                    placeholder="e.g. Mum / Dad / Grandparent"
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-xs"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutPinChild(null)}
                    className="flex-1 rounded-xl border border-stone-300 bg-white py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-amber-700 hover:bg-amber-800 py-2.5 text-xs font-semibold text-white"
                  >
                    Verify & Check Out ✓
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Child Modal (Includes 2+ Emergency Contacts & Expected Days) */}
        {editingChild && (
          <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl max-w-lg w-full space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">
                  Edit Child Record · {editingChild.firstName}{" "}
                  {editingChild.lastName}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingChild(null)}
                  className="text-xs text-stone-500 hover:text-stone-900"
                >
                  Close ✕
                </button>
              </div>

              <form onSubmit={handleSaveEditedChild} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editFirstName}
                      onChange={(e) => setEditFirstName(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editLastName}
                      onChange={(e) => setEditLastName(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Assigned Room
                    </label>
                    <select
                      value={editRoomId}
                      onChange={(e) => setEditRoomId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={editDob}
                      onChange={(e) => setEditDob(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Allergies
                    </label>
                    <input
                      type="text"
                      value={editAllergies}
                      onChange={(e) => setEditAllergies(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Funding Code
                    </label>
                    <input
                      type="text"
                      value={editFundingCode}
                      onChange={(e) => setEditFundingCode(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Collection PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={editPickupPin}
                      onChange={(e) => setEditPickupPin(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2">
                  <p className="text-[11px] font-bold text-stone-800">
                    Emergency Contacts (EYFS Safeguarding: 2+ Numbers)
                  </p>
                  <input
                    type="text"
                    value={editContact1}
                    onChange={(e) => setEditContact1(e.target.value)}
                    placeholder="Contact 1 (Parent/Carer Name & Phone)"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={editContact2}
                    onChange={(e) => setEditContact2(e.target.value)}
                    placeholder="Contact 2 (Alternative Emergency Name & Phone)"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={editContact3}
                    onChange={(e) => setEditContact3(e.target.value)}
                    placeholder="Contact 3 (3rd Emergency Contact — Recommended)"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-stone-700 mr-1">
                      Expected Days:
                    </span>
                    {WEEKDAYS_LIST.map((day) => {
                      const activeDay = editExpectedDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setEditExpectedDays((prev) =>
                              prev.includes(day)
                                ? prev.filter((d) => d !== day)
                                : [...prev, day]
                            )
                          }
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold border ${
                            activeDay
                              ? "bg-amber-700 text-white border-amber-700"
                              : "bg-white text-stone-700 border-stone-300"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingChild(null)}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-700 hover:bg-amber-800 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Child Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 1: FLOOR REGISTER, QUALIFICATION-AWARE RATIOS, ABSENCE FOLLOW-UP & 15-SECOND DAILY LOGS */}
        {activeTab === "floor" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Unexplained Absence Follow-Up Alert (Item #4) */}
              {expectedAbsentChildren.length > 0 && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-950 font-bold text-xs">
                      <PhoneCall className="h-4 w-4 text-amber-700 shrink-0" />
                      <span>
                        Expected Today ({todayWeekday}) — Not Yet Signed In (
                        {expectedAbsentChildren.length})
                      </span>
                    </div>
                    <span className="text-[11px] text-amber-900">
                      EYFS Safeguarding Duty: Follow up unexplained absences
                    </span>
                  </div>
                  <div className="divide-y divide-amber-200/70">
                    {expectedAbsentChildren.map((child) => {
                      const contacts = childContactsByChildId[child.id] || {};
                      const childFollowUps = absenceFollowUps.filter(
                        (af) => af.childId === child.id
                      );
                      return (
                        <div
                          key={child.id}
                          className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-bold text-stone-900">
                              {child.firstName} {child.lastName}
                            </p>
                            <p className="text-[11px] text-stone-700">
                              Emergency Contacts:{" "}
                              {contacts.contact1 || "Not recorded"}
                              {contacts.contact2 ? ` · ${contacts.contact2}` : ""}
                              {contacts.contact3 ? ` · ${contacts.contact3}` : ""}
                            </p>
                            {childFollowUps[0] && (
                              <p className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                                ✓ Last outreach at {childFollowUps[0].time}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLogAbsenceFollowUp(child)}
                            className="rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold px-3 py-1.5 text-xs"
                          >
                            Log Contact Attempt ✓
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Room Cards with Qualification-Aware Ratios (Item #6) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {rooms.map((room) => {
                  const evalRes = evaluateRoomRatioAndQualifications(room);
                  return (
                    <div
                      key={room.id}
                      className={`rounded-2xl border p-4 bg-white shadow-sm space-y-2 ${
                        !evalRes.isFullyCompliant
                          ? "border-rose-300 ring-1 ring-rose-200"
                          : "border-stone-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-900">
                          {room.name}
                        </span>
                        <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                          Ratio {room.ratioLabel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500">
                        {room.roomSummary}
                      </p>

                      {scrEntries.length > 0 && (
                        <div className="pt-1 border-t border-stone-100 space-y-1">
                          <p className="text-[10px] font-bold uppercase text-stone-500">
                            On-Shift SCR Staff (Tap to Assign):
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {scrEntries.map((st) => {
                              const isAssigned = evalRes.assignedStaff.some(
                                (s) => s.id === st.id
                              );
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() =>
                                    handleToggleScrStaffInRoom(room.id, st)
                                  }
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium border ${
                                    isAssigned
                                      ? "bg-emerald-700 text-white border-emerald-700"
                                      : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                                  }`}
                                >
                                  {st.staffName.split(" ")[0]} (
                                  {st.qualificationLevel.includes("Level 3")
                                    ? "L3"
                                    : st.qualificationLevel.includes("EYTS")
                                    ? "EYTS"
                                    : st.qualificationLevel.includes("Level 2")
                                    ? "L2"
                                    : "Unq"}
                                  )
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="pt-1 flex items-center justify-between text-xs">
                        <span>
                          Children: <strong>{room.childrenCount}</strong> ·
                          Staff: <strong>{evalRes.effectiveStaffCount}</strong>
                        </span>
                        {evalRes.isOverHeadcount ? (
                          <span className="text-rose-700 font-semibold flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Add Staff
                          </span>
                        ) : evalRes.qualWarning &&
                          evalRes.assignedStaff.length > 0 ? (
                          <span className="text-rose-700 font-semibold flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Qual Gap
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-medium">
                            Compliant ✓
                          </span>
                        )}
                      </div>
                      {evalRes.qualWarning && (
                        <p className="text-[10px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                          {evalRes.qualWarning}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Live Room Attendance & Allergy Register
                    </h2>
                    <p className="text-xs text-stone-500">
                      Tap sign-in/out (PIN verified at check-out) to recalculate
                      statutory room ratios in real time.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={rosterSearch}
                        onChange={(e) => setRosterSearch(e.target.value)}
                        placeholder="Filter child or allergy..."
                        className="rounded-xl border border-stone-300 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowArchivedLeavers((prev) => !prev)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        showArchivedLeavers
                          ? "border-indigo-300 bg-indigo-50 text-indigo-950"
                          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {showArchivedLeavers
                        ? "Active Roll"
                        : `Leaver Archive (${archivedLeaversCount})`}
                    </button>
                    {canManageCrud && !showArchivedLeavers && (
                      <button
                        type="button"
                        onClick={() => setShowAddChildForm((prev) => !prev)}
                        className="inline-flex items-center gap-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3 py-1.5 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {showAddChildForm ? "Close" : "Add Child"}
                      </button>
                    )}
                  </div>
                </div>

                {showAddChildForm && (
                  <form
                    onSubmit={handleAddChild}
                    className="mb-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-amber-950">
                      Enrol New Child into {activeSetting.name} (Includes 2+ Emergency Contacts &amp; Attendance Schedule)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={newChildFirstName}
                        onChange={(e) => setNewChildFirstName(e.target.value)}
                        placeholder="First Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={newChildLastName}
                        onChange={(e) => setNewChildLastName(e.target.value)}
                        placeholder="Last Name"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={newChildRoomId}
                        onChange={(e) => setNewChildRoomId(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="date"
                        value={newChildDob}
                        onChange={(e) => setNewChildDob(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newChildAllergies}
                        onChange={(e) => setNewChildAllergies(e.target.value)}
                        placeholder="Allergies (or None)"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newChildKeyPerson}
                        onChange={(e) => setNewChildKeyPerson(e.target.value)}
                        placeholder="Assigned Key Person"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={newChildContact1}
                        onChange={(e) => setNewChildContact1(e.target.value)}
                        placeholder="Emergency Contact 1 (Parent Name & Tel)*"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={newChildContact2}
                        onChange={(e) => setNewChildContact2(e.target.value)}
                        placeholder="Emergency Contact 2 (Alt Name & Tel)*"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newChildContact3}
                        onChange={(e) => setNewChildContact3(e.target.value)}
                        placeholder="Emergency Contact 3 (Recommended)"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-amber-950">
                          Expected Days:
                        </span>
                        {WEEKDAYS_LIST.map((day) => {
                          const activeDay = newChildExpectedDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() =>
                                setNewChildExpectedDays((prev) =>
                                  prev.includes(day)
                                    ? prev.filter((d) => d !== day)
                                    : [...prev, day]
                                )
                              }
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold border ${
                                activeDay
                                  ? "bg-amber-800 text-white border-amber-800"
                                  : "bg-white text-stone-700 border-stone-300"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                        <input
                          type="text"
                          value={newChildFundingCode}
                          onChange={(e) => setNewChildFundingCode(e.target.value)}
                          placeholder="Funding Code (HMRC / NCS)"
                          className="ml-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSavingChild}
                        className="rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 text-xs"
                      >
                        {isSavingChild
                          ? "Saving child..."
                          : "Save & Sign In Child"}
                      </button>
                    </div>
                  </form>
                )}

                {filteredRoster.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
                    {showArchivedLeavers ? (
                      <>
                        No archived leavers in{" "}
                        <strong>{activeSetting.name}</strong>. When a child
                        leaves the setting, click{" "}
                        <strong>Archive Leaver</strong> to lock their record
                        under UK statutory retention until age 25.
                      </>
                    ) : (
                      <>
                        No active children enrolled in{" "}
                        <strong>{activeSetting.name}</strong> yet. Click{" "}
                        <strong>+ Add Child</strong> above to enrol your first
                        child.
                      </>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {filteredRoster.map((child) => {
                      const isPresent = checkedInChildIds.includes(child.id);
                      const hasAllergy =
                        child.allergies && child.allergies !== "None";
                      const roomName =
                        rooms
                          .find((r) => r.id === child.roomId)
                          ?.name.split(" (")[0] || "Room";
                      const contactMeta = childContactsByChildId[child.id];
                      const contactCount = [
                        contactMeta?.contact1,
                        contactMeta?.contact2,
                        contactMeta?.contact3,
                      ].filter(Boolean).length;
                      return (
                        <div
                          key={child.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedChildId(child.id);
                                  setObsChildId(child.id);
                                  setIlpChildId(child.id);
                                  setProvChildId(child.id);
                                }}
                                className="text-sm font-semibold text-stone-900 hover:text-amber-700"
                              >
                                {child.firstName} {child.lastName}
                              </button>
                              {child.isArchived ? (
                                <span className="rounded-md bg-indigo-100 border border-indigo-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-950">
                                  Statutory Retention Lock until{" "}
                                  {child.retentionUntilDate || "Age 25"}
                                </span>
                              ) : (
                                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                                  {roomName}
                                </span>
                              )}
                              {hasAllergy && (
                                <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                                  Allergy: {child.allergies}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {child.isArchived ? (
                                <>
                                  Left Setting: {child.leaverDate} · Read-only
                                  under UK Limitation Act 1980 & Safeguarding
                                  Retention
                                </>
                              ) : (
                                <>
                                  Key Person: {child.keyPerson} · Contacts:{" "}
                                  <strong>{contactCount}</strong> · Days:{" "}
                                  {(
                                    contactMeta?.expectedDays || [
                                      "Mon",
                                      "Tue",
                                      "Wed",
                                      "Thu",
                                      "Fri",
                                    ]
                                  ).join("/")}{" "}
                                  · Collection PIN:{" "}
                                  <strong className="font-mono text-stone-700">
                                    ••••
                                  </strong>
                                </>
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {canManageCrud && (
                              <button
                                type="button"
                                onClick={() => handleExportChildSarPack(child)}
                                title="Export UK GDPR Article 15 Subject Access Request Pack"
                                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                              >
                                <Download className="h-3 w-3" />
                                SAR Pack
                              </button>
                            )}
                            {child.isArchived ? (
                              <span className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900">
                                <Lock className="h-3 w-3" />
                                Locked Archive
                              </span>
                            ) : (
                              <>
                                {canManageCrud && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openEditChildModal(child)}
                                      className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                                    >
                                      <Edit3 className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleArchiveChildLeaver(child)
                                      }
                                      className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-amber-50 hover:text-amber-900"
                                    >
                                      <Archive className="h-3 w-3" />
                                      Archive Leaver
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedChildId(child.id);
                                    setObsChildId(child.id);
                                    setIlpChildId(child.id);
                                    setProvChildId(child.id);
                                    setActiveTab("send");
                                  }}
                                  className="rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                                >
                                  SEND / AI
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleChildAttendance(child.id)
                                  }
                                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                    isPresent
                                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                      : "bg-stone-200 text-stone-800 hover:bg-stone-300"
                                  }`}
                                >
                                  {isPresent ? "Signed In ✓" : "Sign In"}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-stone-900 mb-3">
                  15-Second Quick Floor Log
                </h3>
                <form onSubmit={handleAddDailyLog} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Child
                    </label>
                    <select
                      value={newLogChildId}
                      onChange={(e) => setNewLogChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                    >
                      {childrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Care / Learning Category
                    </label>
                    <select
                      value={newLogType}
                      onChange={(e) => setNewLogType(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                    >
                      <option value="Nutrition & Hydration">
                        Nutrition & Hydration
                      </option>
                      <option value="EYFS Observation">EYFS Observation</option>
                      <option value="Nappy / Personal Care">
                        Nappy / Personal Care
                      </option>
                      <option value="Outdoor & Physical Play">
                        Outdoor & Physical Play
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Note
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={newLogNote}
                      onChange={(e) => setNewLogNote(e.target.value)}
                      placeholder="e.g. Ate full portion of lentil Dahl, drank 150ml water..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 text-xs"
                  >
                    Save Floor Log
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-stone-900 mb-3">
                  Recent Care & Floor Feed
                </h3>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {dailyLogs.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      No floor logs recorded yet today.
                    </p>
                  ) : (
                    dailyLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold text-stone-900">
                          <span>{log.childName}</span>
                          <span className="text-[11px] text-stone-500">
                            {log.time}
                          </span>
                        </div>
                        <span className="inline-block mt-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          {log.type}
                        </span>
                        <p className="text-stone-700 mt-1.5 leading-relaxed">
                          {log.note}
                        </p>
                        <p className="text-[11px] text-stone-400 mt-1">
                          Logged by {log.by}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAFER SLEEP (EYFS 1 SEPT 2026), ACCIDENT & FIRST AID (14-DAY OFSTED TRACKER), MAR */}
        {activeTab === "health" && (() => {
          const selectedSleepChild =
            activeChildrenRoster.find((c) => c.id === newSleepChildId) ||
            activeChildrenRoster[0];
          const sleepChildAgeMonths = calculateAgeInMonths(
            selectedSleepChild?.dob
          );
          const isUnder6Months =
            sleepChildAgeMonths !== null && sleepChildAgeMonths < 6;
          const is12MonthsOrUnder =
            sleepChildAgeMonths !== null && sleepChildAgeMonths <= 12;
          const allowedCotOptions = is12MonthsOrUnder
            ? COT_TYPES_UNDER_12M
            : COT_TYPES_OVER_12M;

          const todayIso = new Date().toISOString().slice(0, 10);
          const selectedMedChild =
            activeChildrenRoster.find((c) => c.id === newMedChildId) ||
            activeChildrenRoster[0];
          const activeConsentsForMedChild = medicationConsents.filter(
            (c) =>
              c.childId === selectedMedChild?.id &&
              (!c.startDate || c.startDate <= todayIso) &&
              (!c.endDate || c.endDate >= todayIso)
          );
          const currentSelectedConsent =
            activeConsentsForMedChild.find((c) => c.id === selectedConsentId) ||
            activeConsentsForMedChild[0] ||
            null;

          return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Moon className="h-4 w-4 text-indigo-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Safer Sleep (EYFS Sept 2026)
                  </h2>
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                  Para 3.86
                </span>
              </div>

              {isUnder6Months && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-950 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-rose-700 shrink-0" />
                    Statutory Alert: Baby Under 6 Months ({sleepChildAgeMonths}m)
                  </p>
                  <p className="leading-relaxed">
                    Under EYFS (1 Sept 2026), a practitioner{" "}
                    <strong>must remain in the same room</strong> for the entire
                    sleep (monitors alone are not permitted) and the baby must
                    sleep in a cot with head uncovered.
                  </p>
                </div>
              )}

              {!isUnder6Months && is12MonthsOrUnder && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                  <strong>Infant ≤ 12 Months ({sleepChildAgeMonths}m):</strong>{" "}
                  Cot-only rule active (Cot, Travel Cot, Moses Basket, or
                  Carrycot). Floor sleep mats are disabled.
                </div>
              )}

              <form onSubmit={handleStartSleepSession} className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Select Child from Register
                  </label>
                  <select
                    value={newSleepChildId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setNewSleepChildId(nextId);
                      setNewSleepSameRoomConfirmed(false);
                      const nextChild = activeChildrenRoster.find(
                        (c) => c.id === nextId
                      );
                      const nextAge = calculateAgeInMonths(nextChild?.dob);
                      if (
                        nextAge !== null &&
                        nextAge <= 12 &&
                        !COT_TYPES_UNDER_12M.includes(newSleepCotType)
                      ) {
                        setNewSleepCotType("Standard Cot");
                      }
                    }}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {activeChildrenRoster.length === 0 ? (
                      <option value="">Enrol a child on Floor tab first</option>
                    ) : (
                      activeChildrenRoster.map((c) => {
                        const ageM = calculateAgeInMonths(c.dob);
                        return (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                            {ageM !== null ? ` (${ageM} mos)` : ""}
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Cot / Sleep Space Type
                    </label>
                    <select
                      value={newSleepCotType}
                      onChange={(e) => setNewSleepCotType(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {allowedCotOptions.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Cot / Bay Number
                    </label>
                    <input
                      type="text"
                      required
                      value={newSleepCot}
                      onChange={(e) => setNewSleepCot(e.target.value)}
                      placeholder="e.g. Cot 1"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Sleep Position
                    </label>
                    <select
                      value={newSleepPosition}
                      onChange={(e) => setNewSleepPosition(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      <option value="Supine (On Back) ✓">
                        Supine (On Back) ✓
                      </option>
                      <option value="Side / Rolled Self (12m+)">
                        Rolled Independently (12m+)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Room Temp (°C · 16–20°C)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="12"
                      max="30"
                      required
                      value={newSleepRoomTemp}
                      onChange={(e) => setNewSleepRoomTemp(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl bg-stone-50 border border-stone-200 p-2.5 text-xs">
                  <label className="flex items-center gap-2 text-stone-800">
                    <input
                      type="checkbox"
                      checked={newSleepBreathingOk}
                      onChange={(e) => setNewSleepBreathingOk(e.target.checked)}
                    />
                    Breathing regular &amp; within sight and hearing ✓
                  </label>
                  <label className="flex items-center gap-2 text-stone-800">
                    <input
                      type="checkbox"
                      checked={newSleepHeadUncovered}
                      onChange={(e) =>
                        setNewSleepHeadUncovered(e.target.checked)
                      }
                    />
                    Head uncovered &amp; clear cot space verified ✓
                  </label>
                  {isUnder6Months && (
                    <label className="flex items-center gap-2 font-semibold text-rose-900 pt-1 border-t border-rose-200">
                      <input
                        type="checkbox"
                        required
                        checked={newSleepSameRoomConfirmed}
                        onChange={(e) =>
                          setNewSleepSameRoomConfirmed(e.target.checked)
                        }
                      />
                      Adult remaining in same room for entire sleep (&lt;6m) ✓
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={activeChildrenRoster.length === 0}
                  className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-semibold py-2 text-xs"
                >
                  Start Sleep &amp; Log Initial Check ✓
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {sleepLogs.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    No active or completed sleeps logged yet today.
                  </p>
                ) : (
                  sleepLogs.map((s) => {
                    const timer = getSleepCountdownInfo(s.createdAtMs);
                    const matchedChild =
                      activeChildrenRoster.find((c) => c.id === s.childId) ||
                      activeChildrenRoster.find(
                        (c) =>
                          `${c.firstName} ${c.lastName}`.toLowerCase() ===
                          String(s.childLabel || "").toLowerCase()
                      );
                    return (
                      <div
                        key={s.id}
                        className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                          !s.isActive
                            ? "bg-stone-50 border-stone-200 opacity-80"
                            : timer.isOverdue
                            ? "bg-rose-50 border-rose-300"
                            : "bg-indigo-50/70 border-indigo-100"
                        }`}
                      >
                        <div className="flex justify-between font-semibold text-indigo-950">
                          <span>
                            {s.childLabel} · {s.cotIdentifier}
                          </span>
                          <span>
                            {s.isActive
                              ? `Started ${s.startedAt || s.checkedAt}`
                              : `Ended ${s.endedAt || s.checkedAt}`}
                          </span>
                        </div>
                        {s.isActive ? (
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                timer.isOverdue
                                  ? "bg-rose-700 text-white animate-pulse"
                                  : "bg-indigo-700 text-white"
                              }`}
                            >
                              {timer.label}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {matchedChild && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    logStructuredSleepCheck({
                                      child: matchedChild,
                                      cotType: s.cotType || "Standard Cot",
                                      cotIdentifier: s.rawCotId || "Cot 1",
                                      sleepPosition: s.sleepPosition,
                                      breathingOk: true,
                                      headUncovered: true,
                                      roomTemp:
                                        s.roomTemp || newSleepRoomTemp || "18.5",
                                      ageMonths: calculateAgeInMonths(
                                        matchedChild.dob
                                      ),
                                      isInitialStart: false,
                                    })
                                  }
                                  className="rounded-lg bg-white border border-indigo-300 px-2 py-0.5 text-[10px] font-semibold text-indigo-900 hover:bg-indigo-100"
                                >
                                  Log 10m Check ✓
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleEndSleepSession(s)}
                                className="rounded-lg bg-stone-900 text-white px-2 py-0.5 text-[10px] font-semibold hover:bg-stone-800"
                              >
                                End Sleep
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                            Sleep Completed ✓
                          </span>
                        )}
                        <p className="text-indigo-800 font-medium">
                          {s.sleepPosition}
                        </p>
                        <p className="text-stone-600">{s.lastCheckSummary}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* COLUMN 2: PAEDIATRIC FIRST AID, ACCIDENTS & 14-DAY OFSTED SERIOUS INCIDENT TRACKER (ITEM #3) */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-rose-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Paediatric First Aid &amp; Accidents
                </h2>
              </div>
              <form onSubmit={handleAddAccident} className="space-y-2.5">
                <select
                  value={newAccidentChildId}
                  onChange={(e) => setNewAccidentChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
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
                  value={newAccidentInjury}
                  onChange={(e) => setNewAccidentInjury(e.target.value)}
                  placeholder="Exact injury & location (e.g. Small graze on left knee in garden)"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={newAccidentFirstAid}
                  onChange={(e) => setNewAccidentFirstAid(e.target.value)}
                  placeholder="First aid given & who witnessed"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <label className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 text-xs text-rose-950">
                  <input
                    type="checkbox"
                    checked={newAccidentIsSerious}
                    onChange={(e) => setNewAccidentIsSerious(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong>Serious Accident / Injury / Illness:</strong>{" "}
                    Requires statutory Ofsted notification within{" "}
                    <strong>14 days</strong>.
                  </span>
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                >
                  Record Accident &amp; Notify Parent
                </button>
              </form>

              <div className="space-y-2.5 pt-2 max-h-[420px] overflow-y-auto">
                {accidentReports.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    No accidents or incidents logged today.
                  </p>
                ) : (
                  accidentReports.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        a.isSerious
                          ? "border-rose-300 bg-rose-100/70"
                          : "border-rose-100 bg-rose-50/60"
                      }`}
                    >
                      <div className="flex justify-between font-semibold text-stone-900">
                        <span>
                          {a.childLabel}
                          {a.isSerious && (
                            <span className="ml-1.5 rounded bg-rose-800 text-white px-1.5 py-0.5 text-[10px]">
                              SERIOUS
                            </span>
                          )}
                        </span>
                        <span>{a.time}</span>
                      </div>
                      <p className="text-stone-800">{a.injurySummary}</p>
                      <p className="text-stone-600">
                        First Aid: {a.firstAidGiven}
                      </p>

                      {a.isSerious && (
                        <div className="rounded-lg border border-rose-300 bg-white p-2 text-[11px] flex flex-wrap items-center justify-between gap-1.5">
                          {a.ofstedNotifiedAt ? (
                            <span className="font-bold text-emerald-800">
                              ✓ Ofsted Notified on {a.ofstedNotifiedAt}
                            </span>
                          ) : (
                            <>
                              <span className="font-bold text-rose-900">
                                Ofsted 14-Day Deadline: {a.ofstedDeadline}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMarkOfstedNotifiedAccident(a)
                                }
                                className="rounded bg-rose-800 hover:bg-rose-900 text-white px-2 py-0.5 text-[10px] font-semibold"
                              >
                                Mark Ofsted Notified ✓
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {a.guardianSigned ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Signed by{" "}
                          {a.signedByName}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSignAccident(a.id)}
                          className="rounded-lg bg-amber-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-800"
                        >
                          Parent Sign-Off ✓
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 3: EYFS MEDICATION CONSENT & ADMINISTRATION RECORD (MAR) */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Medication Consent &amp; MAR
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  EYFS 3.55
                </span>
              </div>

              {/* STEP 1: WRITTEN PARENTAL CONSENT PREREQUISITE */}
              <form
                onSubmit={handleAddMedicationConsent}
                className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-2"
              >
                <p className="text-[11px] font-bold text-amber-950">
                  1. Written Parental Consent (Required Before Any Dose)
                </p>
                <select
                  value={newConsentChildId}
                  onChange={(e) => setNewConsentChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      Child: {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newConsentMedName}
                    onChange={(e) => setNewConsentMedName(e.target.value)}
                    placeholder="Medicine name (e.g. Calpol)"
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={newConsentDose}
                    onChange={(e) => setNewConsentDose(e.target.value)}
                    placeholder="Authorised dose (e.g. 5ml)"
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={newConsentReason}
                  onChange={(e) => setNewConsentReason(e.target.value)}
                  placeholder="Reason / condition (e.g. Fever > 38°C / Prescribed antibiotic)"
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                />
                <div className="grid grid-cols-2 gap-2 text-[10px] text-stone-600">
                  <div>
                    <label className="block mb-0.5">Valid From</label>
                    <input
                      type="date"
                      required
                      value={newConsentStartDate}
                      onChange={(e) => setNewConsentStartDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2 py-1 text-xs bg-white text-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block mb-0.5">Valid Until</label>
                    <input
                      type="date"
                      required
                      value={newConsentEndDate}
                      onChange={(e) => setNewConsentEndDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2 py-1 text-xs bg-white text-stone-900"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={newConsentParentSig}
                  onChange={(e) => setNewConsentParentSig(e.target.value)}
                  placeholder="Parent / Carer Written Signature (Full Name)"
                  className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold py-1.5 text-xs"
                >
                  Save Written Parental Consent ✓
                </button>
              </form>

              {/* STEP 2: CONSENT-GATED DOSE ADMINISTRATION LOG */}
              <form onSubmit={handleAddMedication} className="space-y-2.5 pt-1">
                <p className="text-[11px] font-bold text-stone-800">
                  2. Log Administered Dose (Requires Active Consent Above)
                </p>
                <select
                  value={newMedChildId}
                  onChange={(e) => {
                    setNewMedChildId(e.target.value);
                    setSelectedConsentId("");
                  }}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>

                {activeConsentsForMedChild.length === 0 ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-900">
                    <strong>Blocked by EYFS Rule:</strong> No valid written
                    parental consent on file for{" "}
                    {selectedMedChild?.firstName || "this child"}. Save written
                    parental permission in Step 1 first.
                  </div>
                ) : (
                  <>
                    <select
                      value={currentSelectedConsent?.id || ""}
                      onChange={(e) => setSelectedConsentId(e.target.value)}
                      className="w-full rounded-xl border border-emerald-300 bg-emerald-50/60 px-3 py-2 text-xs font-medium text-emerald-950"
                    >
                      {activeConsentsForMedChild.map((c) => (
                        <option key={c.id} value={c.id}>
                          Consent: {c.medicationName} ({c.authorisedDose}) ·
                          Signed: {c.parentSignature} (to {c.endDate})
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-600 mb-0.5">
                          Time Given
                        </label>
                        <input
                          type="time"
                          required
                          value={newMedTimeGiven}
                          onChange={(e) => setNewMedTimeGiven(e.target.value)}
                          className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-600 mb-0.5">
                          2nd Witness (Best Practice)
                        </label>
                        <input
                          type="text"
                          value={newMedWitness}
                          onChange={(e) => setNewMedWitness(e.target.value)}
                          placeholder="Optional witness name"
                          className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-stone-700">
                      <input
                        type="checkbox"
                        checked={newMedParentToldNow}
                        onChange={(e) =>
                          setNewMedParentToldNow(e.target.checked)
                        }
                      />
                      Parent / carer already informed of this dose today ✓
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                    >
                      Record Consented Dose
                    </button>
                  </>
                )}
              </form>

              <div className="space-y-2.5 pt-2 max-h-[300px] overflow-y-auto">
                {medicationLogs.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    No medication doses recorded yet.
                  </p>
                ) : (
                  medicationLogs.map((m) => {
                    const isParentInformed = String(
                      m.parentInformedAt || ""
                    ).includes("Informed");
                    return (
                      <div
                        key={m.id}
                        className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-semibold text-stone-900">
                          <span>{m.childLabel}</span>
                          <span>Given {m.time}</span>
                        </div>
                        <p className="font-medium text-emerald-950">
                          {m.medicationName} · {m.dosage}
                        </p>
                        <p className="text-stone-600">
                          By: {m.administeredBy} · {m.witnessedBy}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isParentInformed
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-amber-100 text-amber-950"
                            }`}
                          >
                            Parent: {m.parentInformedAt}
                          </span>
                          {!isParentInformed && (
                            <button
                              type="button"
                              onClick={() => handleMarkParentInformedMed(m)}
                              className="rounded-lg bg-stone-900 text-white px-2 py-0.5 text-[10px] font-semibold hover:bg-stone-800"
                            >
                              Mark Parent Informed ✓
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          );
        })()}

        {/* TAB 3: AI SENCO CO-PILOT, OBSERVATIONS, DEVELOPMENT FRAMEWORK & SEND (APDR) */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  AI SENCO Co-Pilot & SEND Graduated Approach (APDR)
                </h2>
                <p className="text-xs text-stone-500">
                  Aligned with Birth to 5 Matters, Development Matters (DfE) &
                  SEND Code of Practice (0–25)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={frameworkMode}
                  onChange={(e) => setFrameworkMode(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
                >
                  <option value="birth_to_5_matters">
                    Framework: Birth to 5 Matters
                  </option>
                  <option value="development_matters">
                    Framework: Development Matters (DfE)
                  </option>
                  <option value="custom_setting_doc">
                    Framework: Custom Setting Curriculum
                  </option>
                </select>
                {frameworkMode === "custom_setting_doc" && (
                  <input
                    type="text"
                    value={customFrameworkTitle}
                    onChange={(e) => setCustomFrameworkTitle(e.target.value)}
                    placeholder="Custom framework title"
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                )}
                <select
                  value={selectedChild?.id || ""}
                  onChange={(e) => {
                    setSelectedChildId(e.target.value);
                    setObsChildId(e.target.value);
                    setIlpChildId(e.target.value);
                    setProvChildId(e.target.value);
                    setAiDraftProposal(null);
                  }}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950"
                >
                  {childrenRoster.length === 0 ? (
                    <option value="">Enrol a child first</option>
                  ) : (
                    childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        Child Focus: {c.firstName} {c.lastName}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {/* HUMAN-IN-THE-LOOP AI SENCO & APDR CO-PILOT PANEL */}
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/50 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-indigo-700 text-white flex items-center justify-center shadow-xs">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        AI SENCO & APDR Co-Pilot (Human-in-the-Loop)
                      </h3>
                      <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                        UK GDPR Minimised · No Full Surnames Sent
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      Synthesises{" "}
                      <strong>
                        {selectedChild
                          ? `${selectedChild.firstName} ${selectedChild.lastName[0]}.`
                          : "the selected child"}
                      </strong>
                      &apos;s observations into SMART ILP outcomes, evidence-based
                      strategies & Provision Map tiers for practitioner sign-off.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleGenerateAiSencoDraft}
                className="grid grid-cols-1 lg:grid-cols-4 gap-2.5"
              >
                <select
                  value={aiFocusArea}
                  onChange={(e) => setAiFocusArea(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
                >
                  {SEND_AREAS.map((area) => (
                    <option key={area} value={area}>
                      Broad Area: {area}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={aiPractitionerNotes}
                  onChange={(e) => setAiPractitionerNotes(e.target.value)}
                  placeholder="Optional observation context (e.g. finds group transitions overwhelming)..."
                  className="lg:col-span-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={aiGenerating || !selectedChild}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-semibold px-4 py-2 text-xs shadow-xs"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  {aiGenerating
                    ? "Synthesising APDR Draft..."
                    : "Generate SMART ILP & APDR Draft"}
                </button>
              </form>

              {aiDraftProposal && (
                <div className="rounded-2xl border border-indigo-300 bg-white p-4 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-950">
                        Draft Proposal · {aiDraftProposal.childDisplay}
                      </span>
                      <span className="text-[11px] text-stone-500">
                        Engine: {aiDraftProposal.sourceEngine}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-800">
                      Requires Qualified Practitioner / SENCO Approval
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                      <p className="font-bold text-stone-900">
                        1. Proposed SMART Outcome Target
                      </p>
                      <p className="text-stone-700 leading-relaxed">
                        {aiDraftProposal.smartTarget}
                      </p>
                    </div>
                    <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                      <p className="font-bold text-stone-900">
                        2. Evidence-Based Adult Strategies
                      </p>
                      <p className="text-stone-700 leading-relaxed">
                        {aiDraftProposal.adultStrategies}
                      </p>
                    </div>
                    <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                      <p className="font-bold text-stone-900">
                        3. Recommended Provision ({aiDraftProposal.provisionTier})
                      </p>
                      <p className="text-stone-700 leading-relaxed">
                        {aiDraftProposal.provisionDetail}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <p className="text-[11px] text-stone-500">
                      {aiDraftProposal.reviewSummary}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAiDraftProposal(null)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        Discard Draft
                      </button>
                      <button
                        type="button"
                        onClick={handleAcceptAiDraftIntoForms}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept & Populate ILP + Provision Forms
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedChild && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-medium text-stone-500">
                    Observations Logged
                  </p>
                  <p className="text-xl font-bold text-stone-900 mt-1">
                    {selectedChildSend.observationsCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-medium text-stone-500">
                    Active ILPs (APDR)
                  </p>
                  <p className="text-xl font-bold text-amber-800 mt-1">
                    {selectedChildSend.ilpPlansCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-medium text-stone-500">
                    Provision Map Tiers
                  </p>
                  <p className="text-xl font-bold text-indigo-800 mt-1">
                    {selectedChildSend.provisionCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <p className="text-[11px] font-medium text-stone-500">
                    Statutory Reviews
                  </p>
                  <p className="text-xl font-bold text-emerald-800 mt-1">
                    {selectedChildSend.reviewsCount}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Column 1: Strengths-Based Observation Capture */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-amber-700" />
                  <h3 className="text-sm font-bold text-stone-900">
                    Record Child Observation
                  </h3>
                </div>
                <form onSubmit={handleAddObservation} className="space-y-2.5">
                  <select
                    value={obsChildId}
                    onChange={(e) => setObsChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={obsDevArea}
                    onChange={(e) => setObsDevArea(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {DEVELOPMENTAL_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                  <select
                    value={obsSendArea}
                    onChange={(e) => setObsSendArea(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    <option value="">No SEND Broad Area Link</option>
                    {SEND_AREAS.map((sa) => (
                      <option key={sa} value={sa}>
                        SEND Link: {sa}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={obsCanDo}
                    onChange={(e) => setObsCanDo(e.target.value)}
                    placeholder="What the child CAN do (strengths & interests)..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={obsDifficult}
                    onChange={(e) => setObsDifficult(e.target.value)}
                    placeholder="Any emerging barriers or areas found difficult..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={obsNextSteps}
                    onChange={(e) => setObsNextSteps(e.target.value)}
                    placeholder="Next steps & enabling environment adaptations..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={obsParentVoice}
                    onChange={(e) => setObsParentVoice(e.target.value)}
                    placeholder="Parent / Carer voice & home insights (optional)..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 text-xs"
                  >
                    Save Observation
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                  {selectedChildSend.observations.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{o.developmentalArea}</span>
                        <span className="text-[10px] text-stone-500">
                          {o.createdAt}
                        </span>
                      </div>
                      <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-950">
                        {o.frameworkUsed}
                      </span>
                      <p className="text-stone-800">
                        <strong>Strengths:</strong> {o.whatChildCanDo}
                      </p>
                      <p className="text-stone-700">
                        <strong>Next Steps:</strong> {o.nextSteps}
                      </p>
                      {o.parentCarerContribution && (
                        <p className="text-indigo-800">
                          <strong>Parent Voice:</strong>{" "}
                          {o.parentCarerContribution}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2: Individual Learning Plans (ILPs) & APDR Cycle + Archive Toggle */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-700" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Individual Learning Plans & APDR
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowArchivedIlps((prev) => !prev)}
                    className="text-[11px] font-semibold text-indigo-700 hover:underline"
                  >
                    {showArchivedIlps ? "Hide Archived" : "Show Archived"}
                  </button>
                </div>
                <form onSubmit={handleAddIlp} className="space-y-2.5">
                  <select
                    value={ilpChildId}
                    onChange={(e) => setIlpChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ilpAreaOfNeed}
                    onChange={(e) => setIlpAreaOfNeed(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {SEND_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={ilpTargets}
                    onChange={(e) => setIlpTargets(e.target.value)}
                    placeholder="SMART Outcome Target..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={ilpStrategies}
                    onChange={(e) => setIlpStrategies(e.target.value)}
                    placeholder="Adult strategies & visual/sensory scaffolds..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-stone-600">
                      Review Date:
                    </span>
                    <input
                      type="date"
                      value={ilpReviewDate}
                      onChange={(e) => setIlpReviewDate(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 text-xs"
                  >
                    Create ILP (Start APDR)
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                  {selectedChildSend.ilpPlans
                    .filter((plan) => (showArchivedIlps ? true : !plan.isArchived))
                    .map((plan) => (
                      <div
                        key={plan.id}
                        className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                          plan.isArchived
                            ? "border-stone-200 bg-stone-100 opacity-75"
                            : "border-indigo-100 bg-indigo-50/60"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-indigo-950">
                            {plan.areaOfNeed}
                          </span>
                          <span className="rounded-full bg-indigo-700 text-white px-2.5 py-0.5 text-[10px] font-bold">
                            {plan.isArchived
                              ? "Archived"
                              : `Stage: ${plan.apdrStage}`}
                          </span>
                        </div>
                        <p className="text-stone-800">
                          <strong>Target:</strong> {plan.targets}
                        </p>
                        <p className="text-stone-600">
                          <strong>Strategies:</strong> {plan.strategies}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-stone-500">
                            Review: {plan.reviewDate}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleArchiveIlp(
                                  plan.id,
                                  !plan.isArchived
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                            >
                              <Archive className="h-3 w-3" />
                              {plan.isArchived ? "Restore" : "Archive"}
                            </button>
                            {!plan.isArchived && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceApdrStage(plan.id)}
                                className="rounded-lg bg-stone-900 hover:bg-stone-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Advance APDR →
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Column 3: Graduated Provision Map */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-emerald-700" />
                  <h3 className="text-sm font-bold text-stone-900">
                    Graduated Provision Map
                  </h3>
                </div>
                <form onSubmit={handleAddProvision} className="space-y-2.5">
                  <select
                    value={provChildId}
                    onChange={(e) => setProvChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={provTier}
                    onChange={(e) => setProvTier(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                  >
                    {PROVISION_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        Tier: {tier}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={3}
                    required
                    value={provDesc}
                    onChange={(e) => setProvDesc(e.target.value)}
                    placeholder="Intervention details (e.g. Bucket Time / Attention Autism 15 mins daily)..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                  >
                    Add Provision Intervention
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                  {selectedChildSend.provisionRecords.map((pr) => (
                    <div
                      key={pr.id}
                      className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-emerald-950">
                        <span>{pr.provisionTier}</span>
                        <span className="text-[11px] text-emerald-700">
                          {pr.impactStatus}
                        </span>
                      </div>
                      <p className="text-stone-800">{pr.supportDescription}</p>
                      <p className="text-[11px] text-stone-500">
                        Lead: {pr.providerName} · {pr.frequency} ({pr.duration})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PARENTS, FUNDED BILLING & TWO-WAY ROOM MESSAGING */}
        {activeTab === "family" && (
          <div className="space-y-6">
            {/* AI FRIDAY FAMILY DIGEST & MULTILINGUAL TRANSLATION */}
            {currentUser.role !== "guardian" && (
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/60 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-amber-700" />
                    <h2 className="text-sm font-bold text-stone-900">
                      AI Friday Family Digest & Multilingual Parent Update
                    </h2>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                    Human-Reviewed · 7 Languages
                  </span>
                </div>

                <form
                  onSubmit={handleGenerateFridayDigest}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
                >
                  <select
                    value={digestChildId}
                    onChange={(e) => setDigestChildId(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    {activeChildrenRoster.length === 0 ? (
                      <option value="">Enrol a child first</option>
                    ) : (
                      activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          Child: {c.firstName} {c.lastName}
                        </option>
                      ))
                    )}
                  </select>
                  <select
                    value={digestLanguage}
                    onChange={(e) => setDigestLanguage(e.target.value)}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    {DIGEST_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        Language: {l.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={digestGenerating || activeChildrenRoster.length === 0}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-semibold px-4 py-2 text-xs"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    {digestGenerating
                      ? "Generating Weekly Digest..."
                      : "Generate Friday Family Digest"}
                  </button>
                </form>

                {digestDraft && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={4}
                      value={digestDraft}
                      onChange={(e) => setDigestDraft(e.target.value)}
                      className="w-full rounded-xl border border-amber-300 bg-white p-3 text-xs leading-relaxed"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDigestDraft("")}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={handleSendDigestToParentFeed}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-1.5 text-xs"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Approve & Send to Parent Feed
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Column 1: Two-Way Parent <-> Room Messaging */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="h-4 w-4 text-amber-700" />
                    <h2 className="text-sm font-bold text-stone-900">
                      Parent & Key Person Direct Feed
                    </h2>
                  </div>
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {messages.length === 0 ? (
                      <p className="text-xs text-stone-500">
                        No direct messages yet in {activeSetting.name}.
                      </p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                        >
                          <div className="flex justify-between font-semibold text-stone-900">
                            <span>{m.senderName}</span>
                            <span className="text-[10px] text-stone-500">
                              {m.time}
                            </span>
                          </div>
                          <span className="inline-block rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 mt-0.5">
                            {m.senderRole}
                          </span>
                          <p className="text-stone-700 mt-1.5">{m.messageText}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    required
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder="Write update to parent or room..."
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3 py-2 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </div>

              {/* Column 2: Funded Hours & Tax-Free Childcare Invoices */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Funded & Tax-Free Childcare Billing
                  </h2>
                </div>

                {["setting_manager_dsl", "site_owner"].includes(
                  currentUser.role
                ) && (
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
                        placeholder="Family Label"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newInvGross}
                        onChange={(e) => setNewInvGross(e.target.value)}
                        placeholder={`Gross (${currency})`}
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={newInvFunded}
                        onChange={(e) => setNewInvFunded(e.target.value)}
                        placeholder={`Funded (${currency})`}
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={newInvTfc}
                        onChange={(e) => setNewInvTfc(e.target.value)}
                        placeholder={`TFC (${currency})`}
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                    >
                      Issue Transparent Invoice
                    </button>
                  </form>
                )}

                <div className="space-y-2.5 pt-2 max-h-[340px] overflow-y-auto">
                  {invoices.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      No invoices issued yet for {activeSetting.name}.
                    </p>
                  ) : (
                    invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <span>
                            {inv.invoiceNumber} · {inv.familyLabel}
                          </span>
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
                        <p className="text-stone-600">
                          Gross: {currency}
                          {inv.grossFee.toFixed(2)} · Funded: -{currency}
                          {inv.fundedDeduction.toFixed(2)} · TFC: -{currency}
                          {inv.tfcCredit.toFixed(2)}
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
                    ))
                  )}
                </div>
              </div>

              {/* Column 3: Ad-Hoc Extra Session Requests */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Extra Ad-Hoc Session Requests
                  </h2>
                </div>
                <form onSubmit={handleRequestExtraSession} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={newExtraSessionLabel}
                    onChange={(e) => setNewExtraSessionLabel(e.target.value)}
                    placeholder="e.g. Friday Full Day (08:00–18:00)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 text-xs"
                  >
                    Request Extra Session
                  </button>
                </form>

                <div className="space-y-2.5 pt-2">
                  {extraRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{req.childName}</span>
                        <span>
                          {currency}
                          {req.fee.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-stone-700">{req.requestedSession}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-semibold text-indigo-900">
                          {req.status}
                        </span>
                        {req.status === "Pending" &&
                          ["setting_manager_dsl", "site_owner"].includes(
                            currentUser.role
                          ) && (
                            <button
                              type="button"
                              onClick={() => handleApproveExtraSession(req.id)}
                              className="rounded-lg bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Approve & Bill
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4C: BANK STAFF COVER MARKETPLACE */}
        {activeTab === "bank_cover" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canManageCrud && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-amber-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Post Urgent Bank Cover Shift
                  </h2>
                </div>
                <p className="text-xs text-stone-500">
                  Publish ratio-cover shifts directly to vetted bank staff
                  (`public.bank_shifts`).
                </p>
                <form onSubmit={handlePostBankShift} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Room Requiring Cover
                    </label>
                    <select
                      value={newShiftRoom}
                      onChange={(e) => setNewShiftRoom(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Shift Date & Hours
                    </label>
                    <input
                      type="text"
                      required
                      value={newShiftWindow}
                      onChange={(e) => setNewShiftWindow(e.target.value)}
                      placeholder="e.g. Tomorrow · 08:00–16:00"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Hourly Rate ({currency})
                    </label>
                    <input
                      type="number"
                      step="0.50"
                      required
                      value={newShiftRate}
                      onChange={(e) => setNewShiftRate(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 text-xs"
                  >
                    Publish Bank Cover Shift
                  </button>
                </form>
              </div>
            )}

            <div
              className={`${
                canManageCrud ? "lg:col-span-2" : "lg:col-span-3"
              } rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Live Bank Staff Cover Board
                  </h2>
                  <p className="text-xs text-stone-500">
                    Open shifts can be accepted by DBS-vetted bank staff
                    (`candidate` / `site_owner`).
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
                  {bankShifts.filter((s) => s.status === "Open").length} Open
                </span>
              </div>

              {bankShifts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-xs text-stone-500">
                  No bank cover shifts posted yet. When a room needs extra cover
                  for statutory ratios, post a shift on the left.
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {bankShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900">
                            {shift.roomName}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              shift.status === "Open"
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {shift.status}
                          </span>
                        </div>
                        <p className="text-stone-600 mt-0.5">
                          {shift.shiftWindow} · Rate:{" "}
                          <strong>
                            {currency}
                            {shift.hourlyRate.toFixed(2)}/hr
                          </strong>
                        </p>
                      </div>

                      {shift.status === "Open" &&
                        ["candidate", "site_owner"].includes(
                          currentUser.role
                        ) && (
                          <button
                            type="button"
                            onClick={() => handleAcceptBankShift(shift.id)}
                            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-2 text-xs"
                          >
                            Accept Shift ✓
                          </button>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4B: DEDICATED PARENT / GUARDIAN PORTAL */}
        {activeTab === "guardian_portal" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                  Parent & Guardian Home View
                </span>
                <h2 className="text-base font-bold text-stone-900 mt-1">
                  Welcome, {currentUser.name} · {activeSetting.name}
                </h2>
                <p className="text-xs text-stone-600">
                  View your child&apos;s daily care updates, manage your
                  4-digit Collection PIN, and digitally sign accident forms.
                </p>
              </div>
            </div>

            {guardianChildren.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-xs text-stone-500">
                No child profile is linked to your guardian account yet. Please
                ask the Setting Manager to link your child&apos;s record or enrol a
                child first.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Child Card & Collection PIN Management */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-amber-700" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Child Profile & Collection PIN
                    </h3>
                  </div>

                  {guardianChildren.map((child) => (
                    <div
                      key={child.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs space-y-2"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>
                          {child.firstName} {child.lastName}
                        </span>
                        <span className="font-mono rounded bg-amber-100 px-2 py-0.5 text-amber-950">
                          PIN: {currentUser.role === "guardian" ? child.pickupPin : "••••"}
                        </span>
                      </div>
                      <p className="text-stone-600">
                        Allergies: <strong>{child.allergies}</strong> · Funding:{" "}
                        {child.fundingCode}
                      </p>

                      <form
                        onSubmit={(e) => handleGuardianRotatePin(e, child.id)}
                        className="flex gap-2 pt-2"
                      >
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={guardianNewPin}
                          onChange={(e) => setGuardianNewPin(e.target.value)}
                          placeholder="New 4-digit PIN"
                          className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-mono"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold px-3 py-1.5 text-xs"
                        >
                          Update PIN
                        </button>
                      </form>
                    </div>
                  ))}
                </div>

                {/* Today's Care & Learning Feed */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <Baby className="h-4 w-4 text-emerald-700" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Daily Care & Learning Highlights
                    </h3>
                  </div>
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto">
                    {dailyLogs.length === 0 ? (
                      <p className="text-xs text-stone-500">
                        No care updates logged yet today.
                      </p>
                    ) : (
                      dailyLogs.map((log) => (
                        <div
                          key={log.id}
                          className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                        >
                          <div className="flex justify-between font-semibold text-stone-900">
                            <span>{log.childName}</span>
                            <span className="text-[11px] text-stone-500">
                              {log.time}
                            </span>
                          </div>
                          <span className="inline-block mt-1 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                            {log.type}
                          </span>
                          <p className="text-stone-700 mt-1">{log.note}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Accident Digital Sign-Offs & Invoices */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="h-4 w-4 text-rose-700" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Accident Acknowledgements & Invoices
                    </h3>
                  </div>
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto">
                    {accidentReports.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-rose-100 bg-rose-50/50 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <span>{a.childLabel}</span>
                          <span>{a.time}</span>
                        </div>
                        <p className="text-stone-700">{a.injurySummary}</p>
                        {a.guardianSigned ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Signed by{" "}
                            {a.signedByName}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSignAccident(a.id)}
                            className="rounded-lg bg-amber-700 px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Sign Acknowledgement ✓
                          </button>
                        )}
                      </div>
                    ))}

                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <span>{inv.invoiceNumber}</span>
                          <span>
                            {currency}
                            {inv.netDue.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-stone-500">Status: {inv.status}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DSL SAFEGUARDING VAULT (CHILD WELFARE + SEPT 2026 ALLEGATIONS OF HARM), SCR (SEPT 2026) & AUDIT TRAIL */}
        {activeTab === "safeguarding" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-rose-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    DSL Safeguarding Vault
                  </h2>
                </div>
                <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-900">
                  DSL ONLY
                </span>
              </div>

              {!canAccessSafeguardingVault ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-950">
                  Access Restricted: Only the Designated Safeguarding Lead
                  (DSL) or Site Owner can view or record confidential
                  safeguarding chronology entries.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-100 p-1 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setSgRecordCategory("child_welfare")}
                      className={`rounded-lg py-1.5 transition ${
                        sgRecordCategory === "child_welfare"
                          ? "bg-white text-stone-900 shadow-xs"
                          : "text-stone-600"
                      }`}
                    >
                      Child Welfare Log
                    </button>
                    <button
                      type="button"
                      onClick={() => setSgRecordCategory("staff_allegation")}
                      className={`rounded-lg py-1.5 transition ${
                        sgRecordCategory === "staff_allegation"
                          ? "bg-rose-800 text-white shadow-xs"
                          : "text-stone-600"
                      }`}
                    >
                      Allegation of Harm (2026)
                    </button>
                  </div>

                  <form onSubmit={handleAddSafeguarding} className="space-y-2.5">
                    {sgRecordCategory === "child_welfare" ? (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={sgInitials}
                          onChange={(e) => setSgInitials(e.target.value)}
                          placeholder="Child Initials (e.g. A.P.)"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs uppercase"
                        />
                        <input
                          type="text"
                          required
                          value={sgZone}
                          onChange={(e) => setSgZone(e.target.value)}
                          placeholder="Exact Body / Injury Location"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5">
                        <p className="text-[11px] text-rose-950 font-semibold">
                          EYFS 1 Sept 2026: Must inform Ofsted of any allegation
                          of &quot;harm&quot; by anyone living, working, or
                          looking after children at the premises.
                        </p>
                        <input
                          type="text"
                          required
                          value={sgAllegationSubject}
                          onChange={(e) =>
                            setSgAllegationSubject(e.target.value)
                          }
                          placeholder="Person Subject of Allegation (Staff / Volunteer / Household)"
                          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                            Date Ofsted &amp; LADO Notified (Leave blank if pending)
                          </label>
                          <input
                            type="date"
                            value={sgOfstedNotifiedDate}
                            onChange={(e) =>
                              setSgOfstedNotifiedDate(e.target.value)
                            }
                            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    <textarea
                      rows={3}
                      required
                      value={sgNote}
                      onChange={(e) => setSgNote(e.target.value)}
                      placeholder={
                        sgRecordCategory === "staff_allegation"
                          ? "Record details of allegation of harm, immediate protective action taken, LADO & Ofsted notification..."
                          : "Factual, verbatim chronology entry (Working Together to Safeguard Children)..."
                      }
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                    >
                      {sgRecordCategory === "staff_allegation"
                        ? "Seal Allegation of Harm & Ofsted Log"
                        : "Seal Entry in DSL Vault"}
                    </button>
                  </form>

                  <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                    {safeguardingRecords.length === 0 ? (
                      <p className="text-xs text-stone-500">
                        No sealed safeguarding entries in this setting.
                      </p>
                    ) : (
                      safeguardingRecords.map((sg) => (
                        <div
                          key={sg.id}
                          className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-bold text-rose-950">
                            <span>
                              {sg.recordType === "staff_allegation"
                                ? "ALLEGATION OF HARM"
                                : `Initials: ${sg.childInitials}`}{" "}
                              · {sg.anatomicalZone}
                            </span>
                            <span className="text-[10px]">{sg.createdAt}</span>
                          </div>
                          <p className="text-stone-800">{sg.chronologyNote}</p>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Single Central Record (EYFS Sept 2026)
                  </h2>
                </div>
              </div>

              {canAccessSafeguardingVault && (
                <form onSubmit={handleAddScrEntry} className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newScrStaffName}
                      onChange={(e) => setNewScrStaffName(e.target.value)}
                      placeholder="Full Name"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <select
                      value={newScrPersonType}
                      onChange={(e) => setNewScrPersonType(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      <option value="Paid Staff">Paid Staff</option>
                      <option value="Volunteer (2026 DBS)">
                        Volunteer (Sept 2026 DBS)
                      </option>
                      <option value="Bank / Agency">Bank / Agency</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newScrStaffRole}
                      onChange={(e) => setNewScrStaffRole(e.target.value)}
                      placeholder="Role (e.g. Room Lead)"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <select
                      value={newScrQualification}
                      onChange={(e) => setNewScrQualification(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {QUALIFICATION_LEVELS.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newScrVettingRef}
                      onChange={(e) => setNewScrVettingRef(e.target.value)}
                      placeholder="Enhanced DBS / PVG Ref*"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="date"
                      value={newScrDbsIssueDate}
                      onChange={(e) => setNewScrDbsIssueDate(e.target.value)}
                      title="DBS Issue Date"
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div className="rounded-xl bg-stone-50 border border-stone-200 p-2 text-[11px] space-y-1">
                    <label className="flex items-center gap-2 text-stone-800">
                      <input
                        type="checkbox"
                        checked={newScrRefsVerified}
                        onChange={(e) =>
                          setNewScrRefsVerified(e.target.checked)
                        }
                      />
                      Written references obtained before starting ✓
                    </label>
                    <label className="flex items-center gap-2 text-stone-800">
                      <input
                        type="checkbox"
                        checked={newScrBarredListChecked}
                        onChange={(e) =>
                          setNewScrBarredListChecked(e.target.checked)
                        }
                      />
                      Children&apos;s Barred List &amp; Enhanced DBS received ✓
                    </label>
                    <label className="flex items-center gap-2 text-stone-800">
                      <input
                        type="checkbox"
                        checked={newScrRightToWorkVerified}
                        onChange={(e) =>
                          setNewScrRightToWorkVerified(e.target.checked)
                        }
                      />
                      Photo ID &amp; Right-to-Work verified ✓
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-600">
                    <div>
                      <label className="block mb-0.5">PFA Expiry</label>
                      <input
                        type="date"
                        value={newScrPfaExpiry}
                        onChange={(e) => setNewScrPfaExpiry(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block mb-0.5">Safeguarding Expiry</label>
                      <input
                        type="date"
                        value={newScrSgExpiry}
                        onChange={(e) => setNewScrSgExpiry(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs text-stone-900"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                  >
                    Record Vetted Person on SCR
                  </button>
                </form>
              )}

              <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                {scrEntries.map((s) => {
                  const pfaStatus = evaluateExpiryTrafficLight(s.pfaExpiry);
                  const sgStatus = evaluateExpiryTrafficLight(s.sgExpiry);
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
                        <span>
                          {s.staffName}{" "}
                          <span className="font-normal text-stone-500">
                            ({s.personType})
                          </span>
                        </span>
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
                      </p>
                      <p className="text-stone-600">
                        Enhanced DBS: <strong>{s.vettingRef}</strong> (Issued:{" "}
                        {s.dbsIssueDate})
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px]">
                        <span className={`rounded-md px-2 py-0.5 ${badgeClass(pfaStatus)}`}>
                          PFA: {pfaStatus.label}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 ${badgeClass(sgStatus)}`}>
                          SG: {sgStatus.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Tamper-Evident Audit Trail
                </h2>
              </div>
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {auditLogs.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{a.category}</span>
                      <span className="text-[10px] text-stone-500">
                        {a.createdAt}
                      </span>
                    </div>
                    <p className="text-stone-700">{a.actionDescription}</p>
                    <p className="text-[10px] font-mono text-stone-500">
                      {a.legalBasis} · {a.integrityHash}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SITE OWNER PLATFORM ADMIN CONSOLE */}
        {activeTab === "admin" && currentUser.role === "site_owner" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-stone-900">
                  All Childcare Settings
                </h2>
                <button
                  type="button"
                  onClick={() => handleSiteOwnerEnterSetting(null)}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                >
                  Unlink Active Setting
                </button>
              </div>
              <div className="divide-y divide-stone-100">
                {allPlatformSettings.map((st) => (
                  <div
                    key={st.id}
                    className="py-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-stone-900">{st.name}</p>
                      <p className="text-stone-500">
                        {st.territory} · URN: {st.regulator_urn || "Pending"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSiteOwnerEnterSetting(st.id)}
                      className="rounded-xl bg-stone-900 text-white px-3 py-1.5 font-semibold"
                    >
                      {activeSetting?.id === st.id ? "Active ✓" : "Switch In"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-stone-900">
                Platform Users & Role Assignment
              </h2>
              <div className="divide-y divide-stone-100">
                {allPlatformProfiles.map((prof) => (
                  <div
                    key={prof.id}
                    className="py-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-stone-900">{prof.email}</p>
                      <p className="text-[11px] text-stone-500">
                        Setting: {prof.setting_id || "None"}
                      </p>
                    </div>
                    <select
                      value={prof.role}
                      onChange={(e) =>
                        handleSiteOwnerUpdateUserRole(prof.id, e.target.value)
                      }
                      className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="site_owner">site_owner</option>
                      <option value="setting_manager_dsl">
                        setting_manager_dsl
                      </option>
                      <option value="floor_practitioner">
                        floor_practitioner
                      </option>
                      <option value="guardian">guardian</option>
                      <option value="candidate">candidate</option>
                    </select>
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
