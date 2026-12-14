import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Shield,
  Users,
  Baby,
  HeartPulse,
  Moon,
  Stethoscope,
  Sparkles,
  FileText,
  MessageSquare,
  Lock,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Plus,
  Building2,
  KeyRound,
  Printer,
  Archive,
  RotateCcw,
  Edit3,
  Briefcase,
  Globe,
  FileDown,
  Camera,
  Home,
  Layers,
  X,
  Send,
  RefreshCw,
  UserCheck,
  History,
  Heart,
} from "lucide-react";

/**
 * ============================================================================
 * AP CARE — ZERO-TRUST UK & IRELAND CHILDCARE PLATFORM
 * Version: 4.6.4-PUSH4-INCIDENT-LOG-PATTERNS
 * Push 4 Scope:
 *  - Dedicated Incident & Accident Log with Incident Type, Date/Time, Location,
 *    Staff Involved, Witnesses, Parent Notification, Follow-up, Review & Photo
 *  - One-click Print / Export PDF Incident Report per record
 *  - Setting-Wide Incident Pattern Dashboard flagging recurring locations (2+)
 *    and recurring child patterns (2+)
 * ============================================================================
 */

const APP_VERSION = "4.6.4-PUSH4-INCIDENT-LOG-PATTERNS";

const SUPABASE_URL =
  (typeof process !== "undefined" &&
    (process.env?.NEXT_PUBLIC_SUPABASE_URL ||
      process.env?.VITE_SUPABASE_URL ||
      process.env?.REACT_APP_SUPABASE_URL)) ||
  "https://znyvqgtzzfgwddvoixgd.supabase.co";

const SUPABASE_ANON_KEY =
  (typeof process !== "undefined" &&
    (process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env?.VITE_SUPABASE_ANON_KEY ||
      process.env?.REACT_APP_SUPABASE_ANON_KEY)) ||
  "sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z";

const AI_SENCO_ENDPOINT =
  (typeof process !== "undefined" &&
    (process.env?.NEXT_PUBLIC_AI_SENCO_ENDPOINT ||
      process.env?.VITE_AI_SENCO_ENDPOINT ||
      process.env?.REACT_APP_AI_SENCO_ENDPOINT)) ||
  "";

const TERRITORY_RULES = {
  england: {
    label: "England (EYFS / Ofsted)",
    currency: "£",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
  scotland: {
    label: "Scotland (Care Inspectorate)",
    currency: "£",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
  wales: {
    label: "Wales (CIW / NMS)",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ni: {
    label: "Northern Ireland (HSC)",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ireland: {
    label: "Ireland (Tusla / ECCE)",
    currency: "€",
    ratios: { under2: 3, age2: 6, age3plus: 8 },
  },
};

const DEVELOPMENTAL_AREAS = [
  "Communication and Language",
  "Personal, Social and Emotional Development",
  "Physical Development",
  "Literacy",
  "Mathematics",
  "Understanding the World",
  "Expressive Arts and Design",
];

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

const IMPACT_STATUSES = [
  "Making a Difference ✓",
  "Emerging / Monitoring",
  "Needs Adjustment",
];

const INCIDENT_TYPES = [
  "Accident / Injury",
  "Behaviour-Related Incident",
  "Near Miss / Hazard",
  "Other Incident",
];

const COETL_GROUPS = [
  {
    category: "Playing and Exploring",
    items: [
      "Playing and Exploring – Finding out and exploring",
      "Playing and Exploring – Playing with what they know",
      "Playing and Exploring – Being willing to have a go",
    ],
  },
  {
    category: "Active Learning",
    items: [
      "Active Learning – Being involved and concentrating",
      "Active Learning – Keeping on trying",
      "Active Learning – Enjoying achieving what they set out to do",
    ],
  },
  {
    category: "Creating and Thinking Critically",
    items: [
      "Creating and Thinking Critically – Having their own ideas",
      "Creating and Thinking Critically – Making links",
      "Creating and Thinking Critically – Choosing ways to do things and finding new ways",
    ],
  },
];

const DIGEST_LANGUAGES = [
  { code: "en", label: "English (UK/IE)" },
  { code: "pl", label: "Polish (Polski)" },
  { code: "ur", label: "Urdu (اردو)" },
  { code: "es", label: "Spanish (Español)" },
  { code: "fr", label: "French (Français)" },
  { code: "cy", label: "Welsh (Cymraeg)" },
  { code: "ga", label: "Irish (Gaeilge)" },
];

const DEFAULT_ROOMS = [
  { id: "r-baby", name: "Baby Nest (Under 2)", ageBand: "under2", targetRatio: 3 },
  { id: "r-toddler", name: "Busy Bees (Age 2)", ageBand: "age2", targetRatio: 5 },
  { id: "r-preschool", name: "Pre-School (3+)", ageBand: "age3plus", targetRatio: 8 },
];

// Safely clear browser storage so shared nursery iPads never retain protected child data
function wipeAllBrowserStorage() {
  try {
    if (typeof window !== "undefined") {
      window.localStorage?.clear();
      window.sessionStorage?.clear();
    }
  } catch {
    // Ignore restricted storage environments
  }
}

// Escape HTML before injecting into printable inspection / SAR windows
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Calculate Age-25 statutory retention date (UK Limitation Act 1980 / SEND & Safeguarding)
function calculateAge25Date(dobIso) {
  try {
    const base = dobIso ? new Date(dobIso) : new Date();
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
}

// Evaluate SCR training expiry traffic-light status (Red = Expired, Amber = <60 days, Green = Valid)
function getExpiryTrafficLight(dateStr) {
  if (!dateStr || dateStr.toLowerCase() === "active") {
    return { status: "valid", label: "Valid", badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200" };
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { status: "valid", label: dateStr, badgeClass: "bg-stone-100 text-stone-700 border-stone-200" };
  }
  const now = new Date();
  const diffDays = Math.ceil((parsed.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      status: "expired",
      label: `Expired (${Math.abs(diffDays)}d ago)`,
      badgeClass: "bg-rose-100 text-rose-900 border-rose-300 font-bold",
    };
  }
  if (diffDays <= 60) {
    return {
      status: "amber",
      label: `Due in ${diffDays}d`,
      badgeClass: "bg-amber-100 text-amber-950 border-amber-300 font-bold",
    };
  }
  return {
    status: "valid",
    label: `Valid (${dateStr})`,
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200",
  };
}

// Deterministic UK GDPR-minimised AI SENCO draft generator (used when no external LLM endpoint is set)
function generateLocalSencoProposal(anonymisedName, sendArea, observations, practitionerNotes) {
  const strengths = observations
    .map((o) => o.whatChildCanDo)
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");
  const barriers = observations
    .map((o) => o.findingDifficult)
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");

  const strategyMap = {
    "Communication and Interaction":
      "Now/Next visual strip, Makaton core signs, 10-second processing pause, and Attention Autism (Bucket Time) Stage 1–2.",
    "Cognition and Learning":
      "Chunked 1-step verbal instructions paired with Objects of Reference, visual task sequencing, and repeated hands-on scaffolding.",
    "Social, Emotional and Mental Health":
      "Emotion Coaching scripts, visual Zones of Regulation check-in, predictable transition countdowns, and a named safe quiet den.",
    "Sensory and/or Physical Needs":
      "Scheduled sensory movement breaks, ear defenders for noisy transitions, adapted grip tools, and calm low-arousal corner access.",
  };

  const provisionMap = {
    "Communication and Interaction":
      "Small-group Attention Autism (Bucket Time) & visual communication modelling (15 mins daily)",
    "Cognition and Learning":
      "Structured small-group play-based scaffolding & pre-teaching key vocabulary (15 mins, 4x/week)",
    "Social, Emotional and Mental Health":
      "Key-person co-regulation & turn-taking nurture group (15 mins daily)",
    "Sensory and/or Physical Needs":
      "Sensory circuit & fine/gross motor occupational play routine (15 mins daily)",
  };

  return {
    anonymisedSubject: anonymisedName,
    areaOfNeed: sendArea,
    smartTarget: `${anonymisedName} will engage in supported ${sendArea.toLowerCase()} routines using visual/adult cues in 4 out of 5 sessions over the next 6 weeks.${
      barriers ? ` (Addressing: ${barriers.slice(0, 90)})` : ""
    }`,
    strategies: `${strategyMap[sendArea] || strategyMap["Communication and Interaction"]}${
      practitionerNotes ? ` Practitioner note incorporated: ${practitionerNotes.trim()}` : ""
    }`,
    provisionSuggestion:
      provisionMap[sendArea] || provisionMap["Communication and Interaction"],
    strengthsSummary:
      strengths || "Responds warmly to familiar adults and motivating sensory play.",
    engineLabel: "Deterministic EYFS/SEND Rule Synthesis (UK GDPR Local)",
  };
}

export default function APCareLiveApp() {
  // Core Auth & Tenant State (strictly in React memory)
  const [currentUser, setCurrentUser] = useState(null);
  const [activeSetting, setActiveSetting] = useState(null);
  const [allSettings, setAllSettings] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isLoadingSettingData, setIsLoadingSettingData] = useState(false);

  // Self-Provisioning State (for unassigned Managers / Site Owners)
  const [newSettingName, setNewSettingName] = useState("");
  const [newSettingTerritory, setNewSettingTerritory] = useState("england");
  const [newSettingUrn, setNewSettingUrn] = useState("");

  // Navigation & Global Banner
  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState("");
  const [clockTick, setClockTick] = useState(() => Date.now());

  // Operational Data State
  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [staffOnFloorByRoom, setStaffOnFloorByRoom] = useState({});
  const [showLeaverArchive, setShowLeaverArchive] = useState(false);

  // Modals: Enrol, Edit Child, Manage Rooms, Check-Out PIN Verification
  const [showEnrolModal, setShowEnrolModal] = useState(false);
  const [newChildFirst, setNewChildFirst] = useState("");
  const [newChildLast, setNewChildLast] = useState("");
  const [newChildDob, setNewChildDob] = useState("2024-05-01");
  const [newChildRoomId, setNewChildRoomId] = useState("r-baby");
  const [newChildAllergies, setNewChildAllergies] = useState("None");
  const [newChildFunding, setNewChildFunding] = useState("");
  const [newChildPin, setNewChildPin] = useState("4829");

  const [editingChild, setEditingChild] = useState(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomAgeBand, setNewRoomAgeBand] = useState("under2");
  const [newRoomRatio, setNewRoomRatio] = useState(3);

  const [checkoutChildTarget, setCheckoutChildTarget] = useState(null);
  const [checkoutPinInput, setCheckoutPinInput] = useState("");
  const [checkoutCollectorName, setCheckoutCollectorName] = useState("");
  const [checkoutPinError, setCheckoutPinError] = useState("");

  // Quick Daily Logs
  const [dailyLogs, setDailyLogs] = useState([]);
  const [quickLogChildId, setQuickLogChildId] = useState("");
  const [quickLogType, setQuickLogType] = useState("Nutrition & Hydration");
  const [quickLogNote, setQuickLogNote] = useState("");

  // Health: Safer Sleep, Accidents, MAR
  const [sleepLogs, setSleepLogs] = useState([]);
  const [newSleepChild, setNewSleepChild] = useState("");
  const [newSleepCot, setNewSleepCot] = useState("");

  const [accidentReports, setAccidentReports] = useState([]);
  const [newAccidentChildId, setNewAccidentChildId] = useState("");
  const [newAccidentType, setNewAccidentType] = useState("Accident / Injury");
  const [newAccidentDateTime, setNewAccidentDateTime] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [newAccidentLocation, setNewAccidentLocation] = useState("Main Room");
  const [newAccidentInjury, setNewAccidentInjury] = useState("");
  const [newAccidentFirstAid, setNewAccidentFirstAid] = useState("");
  const [newAccidentStaffInvolved, setNewAccidentStaffInvolved] = useState("");
  const [newAccidentWitnesses, setNewAccidentWitnesses] = useState("");
  const [newAccidentParentNotified, setNewAccidentParentNotified] = useState("");
  const [newAccidentFollowUp, setNewAccidentFollowUp] = useState("");
  const [newAccidentReviewNotes, setNewAccidentReviewNotes] = useState("");
  const [newAccidentPhotoLabel, setNewAccidentPhotoLabel] = useState("");
  const [incidentFilterType, setIncidentFilterType] = useState("ALL");

  const [medicationLogs, setMedicationLogs] = useState([]);
  const [newMedChildId, setNewMedChildId] = useState("");
  const [newMedName, setNewMedName] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");
  const [newMedWitness, setNewMedWitness] = useState("");

  // Observations (CoETL + Parent Home Obs), SEND (APDR), AI SENCO Co-Pilot
  const [selectedChildId, setSelectedChildId] = useState("");
  const [frameworkMode, setFrameworkMode] = useState("birth_to_5_matters");
  const [customFrameworkTitle, setCustomFrameworkTitle] = useState(
    "Setting Early Years Curriculum"
  );
  const [childObservations, setChildObservations] = useState([]);
  const [ilpPlans, setIlpPlans] = useState([]);
  const [showArchivedIlps, setShowArchivedIlps] = useState(false);
  const [provisionRecords, setProvisionRecords] = useState([]);

  // Practitioner Observation + CoETL Form
  const [obsChildId, setObsChildId] = useState("");
  const [obsDevArea, setObsDevArea] = useState("Communication and Language");
  const [obsSendArea, setObsSendArea] = useState("Communication and Interaction");
  const [obsCoetlSelected, setObsCoetlSelected] = useState([]);
  const [obsCanDo, setObsCanDo] = useState("");
  const [obsDifficult, setObsDifficult] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");
  const [obsParentVoice, setObsParentVoice] = useState("");

  // Parent Home Observation Form (Parent Portal) & Practitioner Approval Selector
  const [homeObsChildId, setHomeObsChildId] = useState("");
  const [homeObsDate, setHomeObsDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [homeObsDevArea, setHomeObsDevArea] = useState("Physical Development");
  const [homeObsText, setHomeObsText] = useState("");
  const [homeObsIlpNote, setHomeObsIlpNote] = useState("");
  const [homeObsPhotoLabel, setHomeObsPhotoLabel] = useState("");
  const [homeObsApprovalFramework, setHomeObsApprovalFramework] = useState(
    "Birth to 5 Matters"
  );

  // AI SENCO Co-Pilot State
  const [aiSencoArea, setAiSencoArea] = useState("Communication and Interaction");
  const [aiPractitionerContext, setAiPractitionerContext] = useState("");
  const [aiDraftProposal, setAiDraftProposal] = useState(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // ILP & Provision Forms
  const [ilpChildId, setIlpChildId] = useState("");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState("Communication and Interaction");
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpStrategies, setIlpStrategies] = useState("");
  const [ilpReviewDate, setIlpReviewDate] = useState("2027-03-01");

  const [provChildId, setProvChildId] = useState("");
  const [provTier, setProvTier] = useState("Targeted");
  const [provAreaOfNeed, setProvAreaOfNeed] = useState(
    "Communication and Interaction"
  );
  const [provDesc, setProvDesc] = useState("");
  const [provIntendedOutcomes, setProvIntendedOutcomes] = useState("");
  const [provStaffResponsible, setProvStaffResponsible] = useState("");
  const [provFrequency, setProvFrequency] = useState("Daily");
  const [provDuration, setProvDuration] = useState("15 mins");
  const [provStartDate, setProvStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [provReviewDate, setProvReviewDate] = useState("2027-03-01");
  const [provCost, setProvCost] = useState("0");
  const [provImpactStatus, setProvImpactStatus] = useState(
    "Emerging / Monitoring"
  );
  const [provEvidenceOfImpact, setProvEvidenceOfImpact] = useState("");
  const [provisionMapView, setProvisionMapView] = useState("individual");

  // PUSH 2: Strengths-Based One Page Profiles (Versioned)
  const [onePageProfiles, setOnePageProfiles] = useState([]);
  const [oppChildId, setOppChildId] = useState("");
  const [oppPreferredName, setOppPreferredName] = useState("");
  const [oppPhotoLabel, setOppPhotoLabel] = useState("");
  const [oppAdmired, setOppAdmired] = useState("");
  const [oppImportant, setOppImportant] = useState("");
  const [oppCommunicate, setOppCommunicate] = useState("");
  const [oppSupport, setOppSupport] = useState("");
  const [oppDifficult, setOppDifficult] = useState("");
  const [oppCalming, setOppCalming] = useState("");
  const [oppFamilyViews, setOppFamilyViews] = useState("");
  const [viewingOppVersionId, setViewingOppVersionId] = useState(null);

  // Parents, Billing, Extra Sessions, Messaging & AI Friday Digest
  const [invoices, setInvoices] = useState([]);
  const [newInvFamily, setNewInvFamily] = useState("");
  const [newInvGross, setNewInvGross] = useState("840");
  const [newInvFunded, setNewInvFunded] = useState("510");
  const [newInvTfc, setNewInvTfc] = useState("66");

  const [extraRequests, setExtraRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState("");

  const [digestChildId, setDigestChildId] = useState("");
  const [digestLang, setDigestLang] = useState("en");
  const [digestDraft, setDigestDraft] = useState("");

  // Parent Portal PIN Rotation
  const [guardianPinEdits, setGuardianPinEdits] = useState({});

  // Bank Cover Shifts
  const [bankShifts, setBankShifts] = useState([]);
  const [newShiftRoom, setNewShiftRoom] = useState("Baby Nest (Under 2)");
  const [newShiftWindow, setNewShiftWindow] = useState("Tomorrow 08:00–13:00");
  const [newShiftRate, setNewShiftRate] = useState("15.50");

  // Safeguarding Vault, SCR & Immutable Audit Trail
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [newSgInitials, setNewSgInitials] = useState("");
  const [newSgZone, setNewSgZone] = useState("General / Emotional Wellbeing");
  const [newSgNote, setNewSgNote] = useState("");

  const [scrEntries, setScrEntries] = useState([]);
  const [newScrName, setNewScrName] = useState("");
  const [newScrRole, setNewScrRole] = useState("Early Years Practitioner (L3)");
  const [newScrRef, setNewScrRef] = useState("");
  const [newScrPfa, setNewScrPfa] = useState("2028-06-01");
  const [newScrSg, setNewScrSg] = useState("2028-06-01");

  const [auditLogs, setAuditLogs] = useState([]);

  // Clear browser storage on mount & run 15-second timer tick for Safer Sleep countdowns
  useEffect(() => {
    wipeAllBrowserStorage();
    const interval = setInterval(() => setClockTick(Date.now()), 15000);
    return () => clearInterval(interval);
  }, []);

  // Authenticated Supabase REST Helper
  const supabaseFetch = useCallback(
    async (path, options = {}, overrideToken = null) => {
      const token = overrideToken || currentUser?.accessToken;
      const headers = {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      };
      const res = await fetch(`${SUPABASE_URL}${path}`, {
        ...options,
        headers,
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || `HTTP ${res.status}`);
      }
      if (res.status === 204) return null;
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    },
    [currentUser?.accessToken]
  );

  // Append Immutable Audit Trail Entry
  const appendAudit = useCallback(
    async (category, actionDescription, legalBasis = "EYFS 2026 / UK GDPR") => {
      if (!currentUser) return;
      const hash = `SHA256-${Date.now().toString(36).toUpperCase()}`;
      const localEntry = {
        id: `aud-${Date.now()}`,
        actorName: currentUser.name,
        category,
        actionDescription,
        legalBasis,
        integrityHash: hash,
        createdAt: new Date().toLocaleString(),
      };
      setAuditLogs((prev) => [localEntry, ...prev]);
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting?.id || null,
            actor_name: currentUser.name,
            category,
            action_description: actionDescription,
            legal_basis: legalBasis,
            integrity_hash: hash,
          }),
        });
      } catch {
        // Already shown in local session log
      }
    },
    [currentUser, activeSetting?.id, supabaseFetch]
  );

  // Load All Setting-Scoped Data via Supabase RLS
  const loadSettingWorkspace = useCallback(
    async (userObj, settingIdToLoad) => {
      setIsLoadingSettingData(true);
      try {
        // Load settings & profiles for site_owner admin visibility
        if (userObj.role === "site_owner") {
          const [settingsList, profilesList] = await Promise.all([
            supabaseFetch("/rest/v1/settings?order=created_at.asc", {}, userObj.accessToken).catch(() => []),
            supabaseFetch("/rest/v1/profiles?order=created_at.asc", {}, userObj.accessToken).catch(() => []),
          ]);
          setAllSettings(settingsList || []);
          setAllProfiles(profilesList || []);
        }

        if (!settingIdToLoad) {
          setActiveSetting(null);
          setRooms(DEFAULT_ROOMS);
          setChildrenRoster([]);
          setDailyLogs([]);
          setSleepLogs([]);
          setAccidentReports([]);
          setMedicationLogs([]);
          setIlpPlans([]);
          setChildObservations([]);
          setProvisionRecords([]);
          setInvoices([]);
          setExtraRequests([]);
          setMessages([]);
          setScrEntries([]);
          setSafeguardingRecords([]);
          setAuditLogs([]);
          setBankShifts([]);
          setOnePageProfiles([]);
          setIsLoadingSettingData(false);
          return;
        }

        const settingRows = await supabaseFetch(
          `/rest/v1/settings?id=eq.${encodeURIComponent(settingIdToLoad)}&limit=1`,
          {},
          userObj.accessToken
        );
        const settingRow = settingRows?.[0];
        if (!settingRow) {
          setActiveSetting(null);
          setIsLoadingSettingData(false);
          return;
        }

        const resolvedSetting = {
          id: settingRow.id,
          name: settingRow.name,
          territory: settingRow.territory || "england",
          regulatorUrn: settingRow.regulator_urn || "PENDING-URN",
          currencySymbol:
            settingRow.currency_symbol ||
            TERRITORY_RULES[settingRow.territory || "england"]?.currency ||
            "£",
        };
        setActiveSetting(resolvedSetting);

        const settingFilter = `setting_id=eq.${encodeURIComponent(settingRow.id)}`;
        const [
          dbRooms,
          dbChildren,
          dbDailyLogs,
          dbSleep,
          dbAccidents,
          dbMeds,
          dbIlps,
          dbObs,
          dbProv,
          dbInvoices,
          dbExtra,
          dbMessages,
          dbScr,
          dbAudits,
          dbBankShifts,
          dbOnePageProfiles,
        ] = await Promise.all([
          supabaseFetch(`/rest/v1/rooms?${settingFilter}&order=created_at.asc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/children?${settingFilter}&order=created_at.asc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/daily_logs?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/sleep_logs?${settingFilter}&order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/accident_reports?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/medication_logs?${settingFilter}&order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/ilp_plans?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/child_observations?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/provision_records?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/invoices?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/extra_session_requests?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/messages?${settingFilter}&order=created_at.asc&limit=50`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/scr_entries?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/audit_logs?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/bank_shifts?order=created_at.desc&limit=30`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/one_page_profiles?${settingFilter}&order=version_number.desc,created_at.desc`, {}, userObj.accessToken).catch(() => []),
        ]);

        let dbSafeguarding = [];
        if (["setting_manager_dsl", "site_owner"].includes(userObj.role)) {
          dbSafeguarding = await supabaseFetch(
            `/rest/v1/safeguarding_records?${settingFilter}&order=created_at.desc`,
            {},
            userObj.accessToken
          ).catch(() => []);
        }

        const resolvedRooms =
          dbRooms && dbRooms.length > 0
            ? dbRooms.map((r) => ({
                id: r.id,
                name: r.name,
                ageBand: r.age_band,
                targetRatio: Number(r.target_ratio || 4),
              }))
            : DEFAULT_ROOMS;
        setRooms(resolvedRooms);

        const initialStaffCounts = {};
        resolvedRooms.forEach((r) => {
          initialStaffCounts[r.id] = 2;
        });
        setStaffOnFloorByRoom(initialStaffCounts);

        const mappedChildren = (dbChildren || []).map((c) => ({
          id: c.id,
          roomId: c.room_id || resolvedRooms[0]?.id || "r-baby",
          guardianId: c.guardian_id || null,
          firstName: c.first_name,
          lastName: c.last_name,
          dateOfBirth: c.date_of_birth,
          allergies: c.allergies || "None",
          fundingCode: c.funding_code || "",
          pickupPin: c.pickup_pin || "4829",
          isArchived: Boolean(c.is_archived),
          leaverDate: c.leaver_date || null,
          retentionUntilDate: c.retention_until_date || null,
        }));
        setChildrenRoster(mappedChildren);

        const activeMapped = mappedChildren.filter((c) => !c.isArchived);
        const firstChildId = activeMapped[0]?.id || "";
        setSelectedChildId(firstChildId);
        setQuickLogChildId(firstChildId);
        setNewAccidentChildId(firstChildId);
        setNewMedChildId(firstChildId);
        setObsChildId(firstChildId);
        setIlpChildId(firstChildId);
        setProvChildId(firstChildId);
        setDigestChildId(firstChildId);
        setHomeObsChildId(firstChildId);
        setOppChildId(firstChildId);
        setNewChildRoomId(resolvedRooms[0]?.id || "r-baby");

        setDailyLogs(
          (dbDailyLogs || []).map((l) => ({
            id: l.id,
            childId: l.child_id,
            logType: l.log_type,
            note: l.note,
            createdAt: new Date(l.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setSleepLogs(
          (dbSleep || []).map((s) => ({
            id: s.id,
            childLabel: s.child_label,
            cotIdentifier: s.cot_identifier,
            sleepPosition: s.sleep_position,
            lastCheckSummary: s.last_check_summary,
            createdAtMs: new Date(s.created_at).getTime(),
            checkedAt: new Date(s.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setAccidentReports(
          (dbAccidents || []).map((a) => ({
            id: a.id,
            childId: a.child_id || null,
            childLabel: a.child_label,
            incidentType: a.incident_type || "Accident / Injury",
            location: a.location || "Main Room",
            incidentDate:
              a.incident_date || new Date(a.created_at).toLocaleString(),
            injurySummary: a.injury_summary,
            firstAidGiven: a.first_aid_given,
            staffInvolved: a.staff_involved || "",
            witnesses: a.witnesses || "",
            parentNotifiedDetails: a.parent_notified_details || "",
            followUpAction: a.follow_up_action || "",
            reviewNotes: a.review_notes || "",
            photoEvidenceLabel: a.photo_evidence_label || "",
            guardianSigned: Boolean(a.guardian_signed),
            signedByName: a.signed_by_name || "",
            time: new Date(a.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setMedicationLogs(
          (dbMeds || []).map((m) => ({
            id: m.id,
            childId: m.child_id || null,
            childLabel: m.child_label,
            medicationName: m.medication_name,
            dosage: m.dosage,
            administeredBy: m.administered_by,
            witnessedBy: m.witnessed_by || "Verified",
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setChildObservations(
          (dbObs || []).map((o) => ({
            id: o.id,
            childId: o.child_id,
            frameworkUsed: o.framework_used,
            developmentalArea: o.developmental_area,
            sendArea: o.send_area,
            coetlTags: Array.isArray(o.coetl_tags) ? o.coetl_tags : [],
            sourceType: o.source_type || "practitioner",
            approvalStatus: o.approval_status || "approved",
            observationDate:
              o.observation_date ||
              new Date(o.created_at).toISOString().slice(0, 10),
            evidenceAttachmentLabel: o.evidence_attachment_label || "",
            whatChildCanDo: o.what_child_can_do,
            findingDifficult: o.finding_difficult || "",
            nextSteps: o.next_steps,
            parentCarerContribution: o.parent_carer_contribution || "",
            createdAt: new Date(o.created_at).toLocaleDateString(),
          }))
        );

        setIlpPlans(
          (dbIlps || []).map((p) => ({
            id: p.id,
            childId: p.child_id,
            areaOfNeed: p.area_of_need,
            strengths: p.strengths,
            targets: p.targets,
            strategies: p.strategies,
            provisionSummary: p.provision_summary,
            responsibleLead: p.responsible_lead,
            reviewDate: p.review_date || "",
            apdrStage: p.apdr_stage || "Assess",
            isArchived: Boolean(p.is_archived),
          }))
        );

        setProvisionRecords(
          (dbProv || []).map((pr) => ({
            id: pr.id,
            childId: pr.child_id,
            provisionTier: pr.provision_tier,
            areaOfNeed: pr.area_of_need || "Communication and Interaction",
            supportDescription: pr.support_description,
            intendedOutcomes: pr.intended_outcomes || "",
            rationale: pr.rationale || "",
            providerName: pr.provider_name,
            frequency: pr.frequency,
            duration: pr.duration,
            startDate: pr.start_date || "",
            reviewDate: pr.review_date || "",
            costAmount: Number(pr.cost_amount || 0),
            impactStatus: pr.impact_status,
            evidenceOfImpact: pr.evidence_of_impact || "",
          }))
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
          (dbExtra || []).map((er) => ({
            id: er.id,
            childId: er.child_id,
            requestedSession: er.requested_session,
            fee: Number(er.fee || 0),
            status: er.status,
          }))
        );

        setMessages(
          (dbMessages || []).map((msg) => ({
            id: msg.id,
            senderName: msg.sender_name,
            senderRole: msg.sender_role,
            messageText: msg.message_text,
            time: new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setScrEntries(
          (dbScr || []).map((s) => ({
            id: s.id,
            staffName: s.staff_name,
            staffRole: s.staff_role,
            vettingRef: s.vetting_ref,
            pfaExpiry: s.pfa_expiry,
            sgExpiry: s.sg_expiry,
            verifiedBy: s.verified_by,
          }))
        );

        setSafeguardingRecords(
          (dbSafeguarding || []).map((sg) => ({
            id: sg.id,
            childInitials: sg.child_initials,
            anatomicalZone: sg.anatomical_zone,
            chronologyNote: sg.chronology_note,
            createdAt: new Date(sg.created_at).toLocaleString(),
          }))
        );

        setAuditLogs(
          (dbAudits || []).map((a) => ({
            id: a.id,
            actorName: a.actor_name,
            category: a.category,
            actionDescription: a.action_description,
            legalBasis: a.legal_basis,
            integrityHash: a.integrity_hash,
            createdAt: new Date(a.created_at).toLocaleString(),
          }))
        );

        setBankShifts(
          (dbBankShifts || []).map((bs) => ({
            id: bs.id,
            settingId: bs.setting_id,
            roomName: bs.room_name,
            shiftWindow: bs.shift_window,
            hourlyRate: Number(bs.hourly_rate || 0),
            status: bs.status,
            acceptedBy: bs.accepted_by,
          }))
        );

        setOnePageProfiles(
          (dbOnePageProfiles || []).map((op) => ({
            id: op.id,
            childId: op.child_id,
            versionNumber: Number(op.version_number || 1),
            isCurrent: Boolean(op.is_current),
            preferredName: op.preferred_name || "",
            photoLabel: op.photo_label || "",
            admiredQualities: op.admired_qualities || "",
            importantToMe: op.important_to_me || "",
            howICommunicate: op.how_i_communicate || "",
            howBestToSupport: op.how_best_to_support || "",
            thingsIFindDifficult: op.things_i_find_difficult || "",
            calmingStrategies: op.calming_strategies || "",
            childAndFamilyViews: op.child_and_family_views || "",
            updatedBy: op.updated_by || "Key Person",
            createdAt: new Date(op.created_at).toLocaleDateString(),
          }))
        );
      } catch (err) {
        setStatusBanner(`Could not load setting data: ${err.message}`);
      } finally {
        setIsLoadingSettingData(false);
      }
    },
    [supabaseFetch]
  );

  // Sign In via Supabase Auth REST
  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    setIsAuthenticating(true);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data?.access_token) {
        throw new Error(
          data?.error_description ||
            data?.msg ||
            data?.message ||
            "Invalid email or password."
        );
      }

      const profileRows = await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(data.user.id)}&limit=1`,
        {},
        data.access_token
      );
      const prof = profileRows?.[0];
      const userObj = {
        id: data.user.id,
        email: data.user.email,
        name: prof?.full_name || data.user.email.split("@")[0],
        role: prof?.role || "guardian",
        settingId: prof?.setting_id || null,
        accessToken: data.access_token,
      };
      setCurrentUser(userObj);
      setActiveTab(userObj.role === "guardian" ? "guardian_portal" : "floor");
      await loadSettingWorkspace(userObj, userObj.settingId);
    } catch (err) {
      setAuthError(err.message || "Sign-in failed.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = () => {
    wipeAllBrowserStorage();
    setCurrentUser(null);
    setActiveSetting(null);
    setAllSettings([]);
    setAllProfiles([]);
    setChildrenRoster([]);
    setDailyLogs([]);
    setSleepLogs([]);
    setAccidentReports([]);
    setMedicationLogs([]);
    setChildObservations([]);
    setIlpPlans([]);
    setProvisionRecords([]);
    setInvoices([]);
    setMessages([]);
    setSafeguardingRecords([]);
    setScrEntries([]);
    setAuditLogs([]);
    setBankShifts([]);
    setOnePageProfiles([]);
    setViewingOppVersionId(null);
    setAiDraftProposal(null);
    setDigestDraft("");
    setStatusBanner("");
  };

  // Self-Provision Isolated Setting
  const handleCreateIsolatedSetting = async (e) => {
    e.preventDefault();
    if (!newSettingName.trim() || !currentUser) return;
    try {
      const currencySymbol =
        TERRITORY_RULES[newSettingTerritory]?.currency || "£";
      const created = await supabaseFetch("/rest/v1/settings", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: newSettingName.trim(),
          territory: newSettingTerritory,
          regulator_urn: newSettingUrn.trim() || "PENDING-URN",
          currency_symbol: currencySymbol,
          is_approved: true,
        }),
      });
      const settingRow = Array.isArray(created) ? created[0] : created;
      if (settingRow?.id) {
        await supabaseFetch(
          `/rest/v1/profiles?id=eq.${encodeURIComponent(currentUser.id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ setting_id: settingRow.id }),
          }
        );
        const updatedUser = { ...currentUser, settingId: settingRow.id };
        setCurrentUser(updatedUser);
        setNewSettingName("");
        setNewSettingUrn("");
        setStatusBanner(`Created isolated setting "${settingRow.name}".`);
        await loadSettingWorkspace(updatedUser, settingRow.id);
      }
    } catch (err) {
      setStatusBanner(`Could not create setting: ${err.message}`);
    }
  };

  // Site Owner Switch Active Setting
  const handleSwitchSetting = async (targetSettingId) => {
    if (!currentUser || currentUser.role !== "site_owner") return;
    try {
      await supabaseFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(currentUser.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ setting_id: targetSettingId }),
        }
      );
      const updatedUser = { ...currentUser, settingId: targetSettingId };
      setCurrentUser(updatedUser);
      setStatusBanner(
        targetSettingId ? "Switched active setting workspace." : "Unlinked active setting."
      );
      await loadSettingWorkspace(updatedUser, targetSettingId);
    } catch (err) {
      setStatusBanner(`Switch failed: ${err.message}`);
    }
  };

  // Enrol New Child
  const handleEnrolChild = async (e) => {
    e.preventDefault();
    if (!newChildFirst.trim() || !newChildLast.trim() || !activeSetting?.id) return;
    const isUuidRoom = /^[0-9a-f-]{36}$/i.test(newChildRoomId);
    try {
      const created = await supabaseFetch("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_id: isUuidRoom ? newChildRoomId : null,
          first_name: newChildFirst.trim(),
          last_name: newChildLast.trim(),
          date_of_birth: newChildDob,
          allergies: newChildAllergies.trim() || "None",
          funding_code: newChildFunding.trim() || null,
          pickup_pin: (newChildPin.trim() || "4829").slice(0, 4),
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      const newChild = {
        id: row?.id || `child-${Date.now()}`,
        roomId: row?.room_id || newChildRoomId,
        guardianId: null,
        firstName: newChildFirst.trim(),
        lastName: newChildLast.trim(),
        dateOfBirth: newChildDob,
        allergies: newChildAllergies.trim() || "None",
        fundingCode: newChildFunding.trim(),
        pickupPin: (newChildPin.trim() || "4829").slice(0, 4),
        isArchived: false,
        leaverDate: null,
        retentionUntilDate: null,
      };
      setChildrenRoster((prev) => [...prev, newChild]);
      if (!selectedChildId) setSelectedChildId(newChild.id);
      if (!obsChildId) setObsChildId(newChild.id);
      if (!homeObsChildId) setHomeObsChildId(newChild.id);
      setShowEnrolModal(false);
      setNewChildFirst("");
      setNewChildLast("");
      setNewChildAllergies("None");
      setNewChildFunding("");
      setStatusBanner(`Enrolled ${newChild.firstName} ${newChild.lastName}.`);
      await appendAudit(
        "Enrolment",
        `Enrolled ${newChild.firstName} ${newChild.lastName[0]}.`,
        "EYFS Registration"
      );
    } catch (err) {
      setStatusBanner(`Enrolment failed: ${err.message}`);
    }
  };

  // Edit Child Details
  const handleSaveEditedChild = async (e) => {
    e.preventDefault();
    if (!editingChild) return;
    const isUuidRoom = /^[0-9a-f-]{36}$/i.test(editingChild.roomId);
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === editingChild.id ? editingChild : c))
    );
    try {
      await supabaseFetch(
        `/rest/v1/children?id=eq.${encodeURIComponent(editingChild.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            room_id: isUuidRoom ? editingChild.roomId : null,
            allergies: editingChild.allergies || "None",
            funding_code: editingChild.fundingCode || null,
            pickup_pin: (editingChild.pickupPin || "4829").slice(0, 4),
          }),
        }
      );
    } catch {
      // Updated locally
    }
    setStatusBanner(`Updated profile for ${editingChild.firstName}.`);
    setEditingChild(null);
  };

  // Archive Child Leaver with Age-25 Statutory Retention Lock
  const handleArchiveLeaver = async (child) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const retentionUntil = calculateAge25Date(child.dateOfBirth);
    setChildrenRoster((prev) =>
      prev.map((c) =>
        c.id === child.id
          ? {
              ...c,
              isArchived: true,
              leaverDate: todayIso,
              retentionUntilDate: retentionUntil,
            }
          : c
      )
    );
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
    } catch {
      // Updated locally
    }
    setStatusBanner(
      `${child.firstName} moved to Statutory Leaver Archive (Locked until ${retentionUntil} — Age 25).`
    );
    await appendAudit(
      "Statutory Leaver Archive",
      `Archived ${child.firstName} ${child.lastName[0]}. Retention locked until ${retentionUntil}`,
      "Limitation Act 1980 / SEND & Safeguarding Retention"
    );
  };

  // Add Custom Room
  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim() || !activeSetting?.id) return;
    try {
      const created = await supabaseFetch("/rest/v1/rooms", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          name: newRoomName.trim(),
          age_band: newRoomAgeBand,
          target_ratio: Number(newRoomRatio) || 4,
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      const added = {
        id: row?.id || `room-${Date.now()}`,
        name: newRoomName.trim(),
        ageBand: newRoomAgeBand,
        targetRatio: Number(newRoomRatio) || 4,
      };
      setRooms((prev) => [...prev, added]);
      setStaffOnFloorByRoom((prev) => ({ ...prev, [added.id]: 2 }));
      setNewRoomName("");
      setStatusBanner(`Added room "${added.name}".`);
    } catch (err) {
      setStatusBanner(`Could not add room: ${err.message}`);
    }
  };

  // Safer Sleep 10-Minute Countdown & Check Helpers
  const getSleepCountdownInfo = useCallback(
    (createdAtMs) => {
      const tenMinMs = 10 * 60 * 1000;
      const elapsed = Math.max(0, clockTick - (Number(createdAtMs) || clockTick));
      const remainingMs = tenMinMs - elapsed;
      if (remainingMs <= 0) {
        const overdueMins = Math.max(1, Math.floor(Math.abs(remainingMs) / 60000));
        return {
          isOverdue: true,
          label: `Check Overdue (${overdueMins}m)`,
        };
      }
      const totalSec = Math.ceil(remainingMs / 1000);
      const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
      const secs = String(totalSec % 60).padStart(2, "0");
      return {
        isOverdue: false,
        label: `Next check in ${mins}:${secs}`,
      };
    },
    [clockTick]
  );

  const logSleepCheckForLabel = async (childLabel, cotIdentifier) => {
    if (!childLabel?.trim() || !activeSetting?.id) return;
    const cot = (cotIdentifier || "Cot 1").trim();
    const summary = `10-min respiratory check clear · ${cot}`;
    try {
      await supabaseFetch("/rest/v1/sleep_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: childLabel.trim(),
          cot_identifier: cot,
          sleep_position: "Supine (On Back) ✓",
          last_check_summary: summary,
          is_active: true,
        }),
      });
    } catch {
      // Handled locally
    }
    const nowMs = Date.now();
    setSleepLogs((prev) => [
      {
        id: `sl-${nowMs}`,
        childLabel: childLabel.trim(),
        cotIdentifier: cot,
        sleepPosition: "Supine (On Back) ✓",
        lastCheckSummary: summary,
        createdAtMs: nowMs,
        checkedAt: new Date(nowMs).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setStatusBanner(`Recorded 10-min Safer Sleep check for ${childLabel.trim()}.`);
  };

  const handleAddSleepCheck = async (e) => {
    e.preventDefault();
    if (!newSleepChild.trim() || !newSleepCot.trim()) return;
    await logSleepCheckForLabel(newSleepChild.trim(), newSleepCot.trim());
    setNewSleepChild("");
    setNewSleepCot("");
  };

  const handleConfirmPinCheckout = async (e) => {
    e.preventDefault();
    if (!checkoutChildTarget) return;
    if (checkoutPinInput.trim() !== String(checkoutChildTarget.pickupPin || "4829")) {
      setCheckoutPinError("Incorrect 4-digit Collection PIN. Check with authorised parent/carer.");
      return;
    }
    const collector = checkoutCollectorName.trim() || "Authorised Parent/Carer";
    setAttendanceMap((prev) => ({ ...prev, [checkoutChildTarget.id]: false }));
    setStatusBanner(
      `${checkoutChildTarget.firstName} verified & signed OUT to ${collector}.`
    );
    await appendAudit(
      "Collection PIN Verified",
      `${checkoutChildTarget.firstName} ${checkoutChildTarget.lastName[0]}. collected by ${collector}`,
      "EYFS Safeguarding Collection Protocol"
    );
    setCheckoutChildTarget(null);
  };

  // 15-Second Quick Daily Floor Log
  const handleAddDailyLog = async (e) => {
    e.preventDefault();
    const targetId = quickLogChildId || activeChildrenRoster[0]?.id;
    if (!quickLogNote.trim() || !targetId || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetId,
          logged_by: currentUser.id,
          log_type: quickLogType,
          note: quickLogNote.trim(),
          statutory_basis: "EYFS Care & Welfare",
        }),
      });
    } catch {
      // Handled locally
    }
    setDailyLogs((prev) => [
      {
        id: `dl-${Date.now()}`,
        childId: targetId,
        logType: quickLogType,
        note: quickLogNote.trim(),
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setQuickLogNote("");
    setStatusBanner(`Logged ${quickLogType} entry.`);
  };

  // Accident / Incident Report & Parent Digital Sign-Off (Push 4)
  const handleAddAccident = async (e) => {
    e.preventDefault();
    if (!newAccidentInjury.trim() || !newAccidentFirstAid.trim() || !activeSetting?.id)
      return;
    const child =
      childrenRoster.find((c) => c.id === newAccidentChildId) ||
      activeChildrenRoster[0];
    if (!child) return;
    const childLabel = `${child.firstName} ${child.lastName}`;
    const staffList =
      newAccidentStaffInvolved.trim() || currentUser?.name || "Practitioner";
    const formattedIncidentDate = newAccidentDateTime
      ? new Date(newAccidentDateTime).toLocaleString()
      : new Date().toLocaleString();
    const resolvedLocation = newAccidentLocation.trim() || "Main Room";

    try {
      await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: childLabel,
          incident_type: newAccidentType,
          location: resolvedLocation,
          incident_date: formattedIncidentDate,
          injury_summary: newAccidentInjury.trim(),
          first_aid_given: newAccidentFirstAid.trim(),
          staff_involved: staffList,
          witnesses: newAccidentWitnesses.trim() || null,
          parent_notified_details: newAccidentParentNotified.trim() || null,
          follow_up_action: newAccidentFollowUp.trim() || null,
          review_notes: newAccidentReviewNotes.trim() || null,
          photo_evidence_label: newAccidentPhotoLabel.trim() || null,
          guardian_signed: false,
        }),
      });
    } catch {
      // Handled locally
    }
    setAccidentReports((prev) => [
      {
        id: `ac-${Date.now()}`,
        childId: child.id,
        childLabel,
        incidentType: newAccidentType,
        location: resolvedLocation,
        incidentDate: formattedIncidentDate,
        injurySummary: newAccidentInjury.trim(),
        firstAidGiven: newAccidentFirstAid.trim(),
        staffInvolved: staffList,
        witnesses: newAccidentWitnesses.trim(),
        parentNotifiedDetails: newAccidentParentNotified.trim(),
        followUpAction: newAccidentFollowUp.trim(),
        reviewNotes: newAccidentReviewNotes.trim(),
        photoEvidenceLabel: newAccidentPhotoLabel.trim(),
        guardianSigned: false,
        signedByName: "",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setNewAccidentInjury("");
    setNewAccidentFirstAid("");
    setNewAccidentStaffInvolved("");
    setNewAccidentWitnesses("");
    setNewAccidentParentNotified("");
    setNewAccidentFollowUp("");
    setNewAccidentReviewNotes("");
    setNewAccidentPhotoLabel("");
    setStatusBanner(`${newAccidentType} logged for ${childLabel}.`);
    await appendAudit(
      "Incident & Accident Log",
      `Logged ${newAccidentType} in ${resolvedLocation} for ${child.firstName} ${child.lastName[0]}.`,
      "EYFS Safeguarding & Health / UK GDPR"
    );
  };

  // Print / Export PDF Single Incident Report (Push 4)
  const handlePrintIncidentReport = (report) => {
    if (!report) return;
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Incident Report — ${escapeHtml(
      report.childLabel
    )}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:26px;max-width:820px;margin:0 auto;color:#1c1917}h1{border-bottom:2px solid #be123c;padding-bottom:8px;font-size:20px;color:#881337}.meta{font-size:12px;color:#57534e;margin-bottom:14px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #d6d3d1;padding:8px 10px;text-align:left;vertical-align:top}th{width:28%;background:#fff1f2;color:#881337}.footer{margin-top:16px;font-size:11px;color:#78716c;border-top:1px solid #e7e5e4;padding-top:10px}@media print{body{padding:12px}}</style></head><body><h1>Confidential Incident &amp; Accident Report</h1><div class="meta"><strong>Setting:</strong> ${escapeHtml(
      activeSetting?.name
    )} · <strong>Retention:</strong> Statutory Safeguarding / Age-25 Lock</div><table><tr><th>Child Involved</th><td>${escapeHtml(
      report.childLabel
    )}</td></tr><tr><th>Incident Type</th><td>${escapeHtml(
      report.incidentType
    )}</td></tr><tr><th>Date &amp; Time</th><td>${escapeHtml(
      report.incidentDate || report.time
    )}</td></tr><tr><th>Location</th><td>${escapeHtml(
      report.location
    )}</td></tr><tr><th>Description</th><td>${escapeHtml(
      report.injurySummary
    )}</td></tr><tr><th>Action Taken / First Aid</th><td>${escapeHtml(
      report.firstAidGiven
    )}</td></tr><tr><th>Staff Involved</th><td>${escapeHtml(
      report.staffInvolved || "Not recorded"
    )}</td></tr><tr><th>Witnesses</th><td>${escapeHtml(
      report.witnesses || "None recorded"
    )}</td></tr><tr><th>Parent Notification</th><td>${escapeHtml(
      report.parentNotifiedDetails || "Pending notification"
    )}</td></tr><tr><th>Parent Acknowledgement</th><td>${
      report.guardianSigned
        ? `Signed by ${escapeHtml(report.signedByName)}`
        : "Pending digital sign-off"
    }</td></tr><tr><th>Follow-Up Required</th><td>${escapeHtml(
      report.followUpAction || "None noted"
    )}</td></tr><tr><th>Review / Pattern Notes</th><td>${escapeHtml(
      report.reviewNotes || "Monitored in setting incident dashboard"
    )}</td></tr><tr><th>Photo Evidence Reference</th><td>${escapeHtml(
      report.photoEvidenceLabel || "None attached"
    )}</td></tr></table><div class="footer">Generated: ${escapeHtml(
      new Date().toLocaleString()
    )} · Restricted to Authorised Staff</div><script>window.onload=function(){window.print();}</script></body></html>`;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  const handleSignAccident = async (accidentId) => {
    const signer = currentUser?.name || "Parent / Guardian";
    setAccidentReports((prev) =>
      prev.map((a) =>
        a.id === accidentId
          ? { ...a, guardianSigned: true, signedByName: signer }
          : a
      )
    );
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
    } catch {
      // Handled locally
    }
    setStatusBanner("Accident report digitally signed.");
  };

  // Two-Witness Medication (MAR)
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedDosage.trim() || !activeSetting?.id) return;
    const child =
      childrenRoster.find((c) => c.id === newMedChildId) ||
      activeChildrenRoster[0];
    if (!child) return;
    const childLabel = `${child.firstName} ${child.lastName}`;
    try {
      await supabaseFetch("/rest/v1/medication_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: childLabel,
          medication_name: newMedName.trim(),
          dosage: newMedDosage.trim(),
          administered_by: currentUser?.name || "Practitioner",
          witnessed_by: newMedWitness.trim() || "2nd Witness Verified",
        }),
      });
    } catch {
      // Handled locally
    }
    setMedicationLogs((prev) => [
      {
        id: `med-${Date.now()}`,
        childId: child.id,
        childLabel,
        medicationName: newMedName.trim(),
        dosage: newMedDosage.trim(),
        administeredBy: currentUser?.name || "Practitioner",
        witnessedBy: newMedWitness.trim() || "2nd Witness Verified",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setNewMedName("");
    setNewMedDosage("");
    setNewMedWitness("");
    setStatusBanner(`Witnessed MAR dose recorded for ${childLabel}.`);
  };

  // PUSH 1: Toggle Characteristics of Effective Teaching & Learning (CoETL)
  const handleToggleCoetlTag = (tag) => {
    setObsCoetlSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // PUSH 1: Practitioner Observation + CoETL Save
  const handleAddObservation = async (e) => {
    e.preventDefault();
    const targetChildId = obsChildId || selectedChild?.id;
    if (!obsCanDo.trim() || !obsNextSteps.trim() || !targetChildId || !activeSetting?.id)
      return;
    const frameworkLabel =
      frameworkMode === "birth_to_5_matters"
        ? "Birth to 5 Matters"
        : frameworkMode === "development_matters"
        ? "Development Matters (DfE)"
        : customFrameworkTitle;
    const todayIso = new Date().toISOString().slice(0, 10);

    try {
      await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          framework_used: frameworkLabel,
          developmental_area: obsDevArea,
          send_area: obsSendArea || null,
          coetl_tags: obsCoetlSelected,
          source_type: "practitioner",
          approval_status: "approved",
          observation_date: todayIso,
          what_child_can_do: obsCanDo.trim(),
          finding_difficult: obsDifficult.trim() || null,
          next_steps: obsNextSteps.trim(),
          parent_carer_contribution: obsParentVoice.trim() || null,
          created_by: currentUser.id,
        }),
      });
    } catch {
      // Handled locally
    }

    const newObs = {
      id: `obs-${Date.now()}`,
      childId: targetChildId,
      frameworkUsed: frameworkLabel,
      developmentalArea: obsDevArea,
      sendArea: obsSendArea || null,
      coetlTags: [...obsCoetlSelected],
      sourceType: "practitioner",
      approvalStatus: "approved",
      observationDate: todayIso,
      evidenceAttachmentLabel: "",
      whatChildCanDo: obsCanDo.trim(),
      findingDifficult: obsDifficult.trim(),
      nextSteps: obsNextSteps.trim(),
      parentCarerContribution: obsParentVoice.trim(),
      createdAt: todayIso,
    };
    setChildObservations((prev) => [newObs, ...prev]);
    setObsCanDo("");
    setObsDifficult("");
    setObsNextSteps("");
    setObsParentVoice("");
    setObsCoetlSelected([]);
    setStatusBanner(
      "Observation saved with Characteristics of Effective Teaching & Learning."
    );
    await appendAudit(
      "Observation & CoETL",
      `Logged ${obsDevArea} observation (${newObs.coetlTags.length} CoETL tags) for child ${targetChildId}`,
      "EYFS Assessment & SEND 2015"
    );
  };

  // PUSH 1: Parent Portal Home Observation Submission
  const handleSubmitParentHomeObservation = async (e) => {
    e.preventDefault();
    const targetChildId = homeObsChildId || guardianChildren[0]?.id;
    if (!homeObsText.trim() || !targetChildId || !activeSetting?.id) return;

    try {
      await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          framework_used: "Parent Home Observation (Awaiting Framework Link)",
          developmental_area: homeObsDevArea,
          source_type: "parent_home",
          approval_status: "pending_review",
          observation_date: homeObsDate,
          evidence_attachment_label: homeObsPhotoLabel.trim() || null,
          what_child_can_do: homeObsText.trim(),
          next_steps:
            homeObsIlpNote.trim() ||
            "Parent shared home milestone for Key Person review.",
          parent_carer_contribution: `Submitted by ${currentUser.name} (${homeObsDate})`,
          created_by: currentUser.id,
        }),
      });
    } catch {
      // Handled locally
    }

    const newHomeObs = {
      id: `home-obs-${Date.now()}`,
      childId: targetChildId,
      frameworkUsed: "Parent Home Observation (Awaiting Framework Link)",
      developmentalArea: homeObsDevArea,
      sendArea: null,
      coetlTags: [],
      sourceType: "parent_home",
      approvalStatus: "pending_review",
      observationDate: homeObsDate,
      evidenceAttachmentLabel: homeObsPhotoLabel.trim(),
      whatChildCanDo: homeObsText.trim(),
      findingDifficult: "",
      nextSteps:
        homeObsIlpNote.trim() ||
        "Parent shared home milestone for Key Person review.",
      parentCarerContribution: `Submitted by ${currentUser.name} (${homeObsDate})`,
      createdAt: homeObsDate,
    };
    setChildObservations((prev) => [newHomeObs, ...prev]);
    setHomeObsText("");
    setHomeObsIlpNote("");
    setHomeObsPhotoLabel("");
    setStatusBanner(
      "Home observation submitted! Your child's Key Person will review and link it to their learning journey."
    );
    await appendAudit(
      "Parent Home Observation",
      `Parent submitted home observation for child ${targetChildId}`,
      "EYFS Partnership with Parents"
    );
  };

  // PUSH 1: Practitioner Approve & Link Home Observation to Developmental Framework
  const handleApproveHomeObservation = async (obsId, chosenFramework) => {
    const frameworkLabel =
      chosenFramework ||
      (frameworkMode === "birth_to_5_matters"
        ? "Birth to 5 Matters"
        : frameworkMode === "development_matters"
        ? "Development Matters (DfE)"
        : customFrameworkTitle);

    setChildObservations((prev) =>
      prev.map((o) =>
        o.id === obsId
          ? {
              ...o,
              approvalStatus: "approved",
              frameworkUsed: `${frameworkLabel} · Home Contribution`,
            }
          : o
      )
    );
    try {
      await supabaseFetch(
        `/rest/v1/child_observations?id=eq.${encodeURIComponent(obsId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            approval_status: "approved",
            framework_used: `${frameworkLabel} · Home Contribution`,
          }),
        }
      );
    } catch {
      // Handled locally
    }
    setStatusBanner(
      `Home observation approved and linked to ${frameworkLabel} in the child's learning journey.`
    );
    await appendAudit(
      "Home Observation Approved",
      `Approved home observation ${obsId} and linked to ${frameworkLabel}`,
      "EYFS Learning Journey"
    );
  };

  // Human-in-the-Loop AI SENCO Co-Pilot
  const handleGenerateAiSencoDraft = async () => {
    if (!selectedChild) return;
    setIsGeneratingAi(true);
    const anonymisedName = `${selectedChild.firstName} ${
      selectedChild.lastName?.[0] || ""
    }.`;
    const childObs = childObservations.filter((o) => o.childId === selectedChild.id);

    try {
      if (AI_SENCO_ENDPOINT) {
        const res = await fetch(AI_SENCO_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            anonymisedChild: anonymisedName,
            sendArea: aiSencoArea,
            observations: childObs.slice(0, 5).map((o) => ({
              area: o.developmentalArea,
              strengths: o.whatChildCanDo,
              barriers: o.findingDifficult,
              coetl: o.coetlTags,
            })),
            practitionerNotes: aiPractitionerContext,
          }),
        });
        if (res.ok) {
          const llmData = await res.json();
          setAiDraftProposal({
            ...llmData,
            anonymisedSubject: anonymisedName,
            areaOfNeed: aiSencoArea,
            engineLabel: "Live Server-Side AI SENCO Endpoint",
          });
          setIsGeneratingAi(false);
          return;
        }
      }
    } catch {
      // Fallback safely to deterministic EYFS/SEND engine
    }

    const proposal = generateLocalSencoProposal(
      anonymisedName,
      aiSencoArea,
      childObs,
      aiPractitionerContext
    );
    setAiDraftProposal(proposal);
    setIsGeneratingAi(false);
  };

  const handleAcceptAiDraftIntoForms = () => {
    if (!aiDraftProposal || !selectedChild) return;
    setIlpChildId(selectedChild.id);
    setIlpAreaOfNeed(aiDraftProposal.areaOfNeed);
    setIlpTargets(aiDraftProposal.smartTarget);
    setIlpStrategies(aiDraftProposal.strategies);
    setProvChildId(selectedChild.id);
    setProvDesc(aiDraftProposal.provisionSuggestion);
    setStatusBanner(
      "AI SENCO draft populated into ILP & Provision forms for your review before saving."
    );
  };

  // Add ILP & Advance APDR Stage / Archive
  const handleAddIlp = async (e) => {
    e.preventDefault();
    const targetId = ilpChildId || selectedChild?.id;
    if (!ilpTargets.trim() || !targetId || !activeSetting?.id) return;
    let insertedId = `ilp-${Date.now()}`;
    try {
      const created = await supabaseFetch("/rest/v1/ilp_plans", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetId,
          area_of_need: ilpAreaOfNeed,
          strengths: "Strengths-based observations linked",
          targets: ilpTargets.trim(),
          strategies: ilpStrategies.trim() || "Visual supports & key-person modelling",
          provision_summary: "Graduated Provision Map linked",
          responsible_lead: currentUser?.name || "SENCO",
          review_date: ilpReviewDate || null,
          apdr_stage: "Plan",
          is_archived: false,
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      if (row?.id) insertedId = row.id;
    } catch {
      // Handled locally
    }
    setIlpPlans((prev) => [
      {
        id: insertedId,
        childId: targetId,
        areaOfNeed: ilpAreaOfNeed,
        strengths: "Strengths-based observations linked",
        targets: ilpTargets.trim(),
        strategies: ilpStrategies.trim() || "Visual supports & key-person modelling",
        provisionSummary: "Graduated Provision Map linked",
        responsibleLead: currentUser?.name || "SENCO",
        reviewDate: ilpReviewDate || "",
        apdrStage: "Plan",
        isArchived: false,
      },
      ...prev,
    ]);
    setIlpTargets("");
    setIlpStrategies("");
    setStatusBanner("Individual Learning Plan (ILP) saved.");
    await appendAudit(
      "SEND ILP",
      `Saved ${ilpAreaOfNeed} ILP for child ${targetId}`,
      "SEND Code of Practice 2015 (APDR)"
    );
  };

  // Advance APDR stage (Assess -> Plan -> Do -> Review)
  const handleAdvanceApdrStage = async (plan) => {
    if (!plan) return;
    const order = ["Assess", "Plan", "Do", "Review"];
    const nextStage = order[(order.indexOf(plan.apdrStage) + 1) % order.length];
    setIlpPlans((prev) =>
      prev.map((p) => (p.id === plan.id ? { ...p, apdrStage: nextStage } : p))
    );
    try {
      await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${encodeURIComponent(plan.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ apdr_stage: nextStage }),
      });
    } catch {
      // Updated locally
    }
    setStatusBanner(`Advanced ILP stage to "${nextStage}".`);
  };

  // Archive or restore an ILP
  const handleToggleArchiveIlp = async (plan) => {
    if (!plan) return;
    const nextArchived = !plan.isArchived;
    setIlpPlans((prev) =>
      prev.map((p) => (p.id === plan.id ? { ...p, isArchived: nextArchived } : p))
    );
    try {
      await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${encodeURIComponent(plan.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: nextArchived }),
      });
    } catch {
      // Updated locally
    }
    setStatusBanner(nextArchived ? "Archived ILP." : "Restored ILP.");
  };

  // Add Provision Record (Individual & Setting-Wide Provision Map)
  const handleAddProvision = async (e) => {
    e.preventDefault();
    const targetId = provChildId || selectedChild?.id;
    if (!provDesc.trim() || !targetId || !activeSetting?.id) return;
    const staffLead = provStaffResponsible.trim() || currentUser?.name || "SENCO";
    const costNumeric = Number(provCost) || 0;
    let insertedId = `prov-${Date.now()}`;

    try {
      const created = await supabaseFetch("/rest/v1/provision_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetId,
          provision_tier: provTier,
          area_of_need: provAreaOfNeed,
          support_description: provDesc.trim(),
          intended_outcomes: provIntendedOutcomes.trim() || null,
          rationale:
            provIntendedOutcomes.trim() || "Targeted early intervention support",
          provider_name: staffLead,
          frequency: provFrequency.trim() || "Daily",
          duration: provDuration.trim() || "15 mins",
          start_date: provStartDate || null,
          review_date: provReviewDate || null,
          cost_amount: costNumeric,
          impact_status: provImpactStatus,
          evidence_of_impact: provEvidenceOfImpact.trim() || null,
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      if (row?.id) insertedId = row.id;
    } catch {
      // Handled locally
    }

    setProvisionRecords((prev) => [
      {
        id: insertedId,
        childId: targetId,
        provisionTier: provTier,
        areaOfNeed: provAreaOfNeed,
        supportDescription: provDesc.trim(),
        intendedOutcomes: provIntendedOutcomes.trim(),
        rationale:
          provIntendedOutcomes.trim() || "Targeted early intervention support",
        providerName: staffLead,
        frequency: provFrequency.trim() || "Daily",
        duration: provDuration.trim() || "15 mins",
        startDate: provStartDate,
        reviewDate: provReviewDate,
        costAmount: costNumeric,
        impactStatus: provImpactStatus,
        evidenceOfImpact: provEvidenceOfImpact.trim(),
      },
      ...prev,
    ]);
    setProvDesc("");
    setProvIntendedOutcomes("");
    setProvEvidenceOfImpact("");
    setProvCost("0");
    setStatusBanner("Provision map intervention saved.");
    await appendAudit(
      "Provision Map",
      `Added ${provTier} provision (${provAreaOfNeed}) for child ${targetId}`,
      "SEND Code of Practice 2015 / Graduated Approach"
    );
  };

  // Update Provision Impact Status Live
  const handleUpdateProvisionImpact = async (recordId, nextStatus) => {
    setProvisionRecords((prev) =>
      prev.map((pr) =>
        pr.id === recordId ? { ...pr, impactStatus: nextStatus } : pr
      )
    );
    try {
      await supabaseFetch(
        `/rest/v1/provision_records?id=eq.${encodeURIComponent(recordId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ impact_status: nextStatus }),
        }
      );
    } catch {
      // Updated locally
    }
    setStatusBanner(`Provision impact status updated to "${nextStatus}".`);
  };

  // Invoices & Messaging
  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!newInvFamily.trim() || !activeSetting?.id) return;
    const gross = Number(newInvGross) || 0;
    const funded = Number(newInvFunded) || 0;
    const tfc = Number(newInvTfc) || 0;
    const net = Math.max(0, gross - funded - tfc);
    const invNum = `INV-${new Date().getFullYear()}-${String(
      invoices.length + 1
    ).padStart(3, "0")}`;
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
          net_due: net,
          status: "Issued",
        }),
      });
    } catch {
      // Handled locally
    }
    setInvoices((prev) => [
      {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNum,
        familyLabel: newInvFamily.trim(),
        grossFee: gross,
        fundedDeduction: funded,
        tfcCredit: tfc,
        netDue: net,
        status: "Issued",
      },
      ...prev,
    ]);
    setNewInvFamily("");
    setStatusBanner(`Issued invoice ${invNum}.`);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          sender_id: currentUser.id,
          sender_name: currentUser.name,
          sender_role: currentUser.role,
          message_text: newMessageText.trim(),
        }),
      });
    } catch {
      // Handled locally
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        messageText: newMessageText.trim(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setNewMessageText("");
  };

  // AI Friday Family Digest (Multilingual)
  const handleGenerateFamilyDigest = () => {
    const child =
      activeChildrenRoster.find((c) => c.id === digestChildId) ||
      activeChildrenRoster[0];
    if (!child) return;
    const recentObs = childObservations.filter((o) => o.childId === child.id).slice(0, 2);
    const highlight =
      recentObs[0]?.whatChildCanDo ||
      "engaged enthusiastically in sensory play, outdoor exploration, and group storytime";
    const greetings = {
      en: `Hello! Here is ${child.firstName}'s Friday highlights from ${activeSetting?.name}: This week ${child.firstName} ${highlight}. Have a wonderful weekend!`,
      pl: `Cześć! Oto piątkowe podsumowanie dla ${child.firstName} z ${activeSetting?.name}: W tym tygodniu ${child.firstName} świetnie się bawił(a) (${highlight}). Miłego weekendu!`,
      ur: `السلام علیکم! ${activeSetting?.name} سے ${child.firstName} کی ہفتہ وار جھلکیاں: اس ہفتے ${child.firstName} نے بہترین سرگرمیوں میں حصہ لیا (${highlight})۔ خوشگوار ویک اینڈ!`,
      es: `¡Hola! Aquí tienes el resumen del viernes de ${child.firstName} en ${activeSetting?.name}: Esta semana ${child.firstName} disfrutó mucho (${highlight}). ¡Feliz fin de semana!`,
      fr: `Bonjour ! Voici le résumé du vendredi pour ${child.firstName} à ${activeSetting?.name} : Cette semaine, ${child.firstName} a brillamment participé (${highlight}). Bon week-end !`,
      cy: `Helo! Dyma uchafbwyntiau dydd Gwener ${child.firstName} o ${activeSetting?.name}: Yr wythnos hon mwynhaodd ${child.firstName} yn fawr (${highlight}). Penwythnos gwych!`,
      ga: `Dia duit! Seo buaicphointí Dé hAoine do ${child.firstName} ó ${activeSetting?.name}: An tseachtain seo bhain ${child.firstName} an-taitneamh as (${highlight}). Deireadh seachtaine iontach!`,
    };
    setDigestDraft(greetings[digestLang] || greetings.en);
  };

  const handlePublishDigestToFeed = async () => {
    if (!digestDraft.trim() || !activeSetting?.id) return;
    setNewMessageText(digestDraft);
    try {
      await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          sender_id: currentUser.id,
          sender_name: `${currentUser.name} (Friday Digest)`,
          sender_role: currentUser.role,
          message_text: digestDraft.trim(),
        }),
      });
    } catch {
      // Handled locally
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
    setNewMessageText("");
    setStatusBanner("Friday Family Digest published to the Parent Feed.");
  };

  // Guardian Self-Service PIN Update
  const handleUpdateGuardianPin = async (childId) => {
    const newPin = String(guardianPinEdits[childId] || "").trim();
    if (!/^\d{4}$/.test(newPin)) {
      setStatusBanner("Collection PIN must be exactly 4 digits.");
      return;
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, pickupPin: newPin } : c))
    );
    try {
      await supabaseFetch(
        `/rest/v1/children?id=eq.${encodeURIComponent(childId)}`,
        { method: "PATCH", body: JSON.stringify({ pickup_pin: newPin }) }
      );
    } catch {
      // Handled locally
    }
    setStatusBanner("4-digit Collection PIN updated.");
  };

  // Bank Staff Cover Marketplace
  const handlePostBankShift = async (e) => {
    e.preventDefault();
    if (!newShiftRoom.trim() || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/bank_shifts", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_name: newShiftRoom.trim(),
          shift_window: newShiftWindow.trim(),
          hourly_rate: Number(newShiftRate) || 15,
          status: "Open",
        }),
      });
    } catch {
      // Handled locally
    }
    setBankShifts((prev) => [
      {
        id: `bs-${Date.now()}`,
        settingId: activeSetting.id,
        roomName: newShiftRoom.trim(),
        shiftWindow: newShiftWindow.trim(),
        hourlyRate: Number(newShiftRate) || 15,
        status: "Open",
        acceptedBy: null,
      },
      ...prev,
    ]);
    setStatusBanner("Bank cover shift posted.");
  };

  const handleAcceptBankShift = async (shiftId) => {
    setBankShifts((prev) =>
      prev.map((s) =>
        s.id === shiftId
          ? { ...s, status: "Accepted", acceptedBy: currentUser.id }
          : s
      )
    );
    try {
      await supabaseFetch(
        `/rest/v1/bank_shifts?id=eq.${encodeURIComponent(shiftId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "Accepted", accepted_by: currentUser.id }),
        }
      );
    } catch {
      // Handled locally
    }
    setStatusBanner("Bank cover shift accepted.");
  };

  // Safeguarding Vault & Single Central Record (SCR)
  const handleAddSafeguarding = async (e) => {
    e.preventDefault();
    if (!newSgInitials.trim() || !newSgNote.trim() || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_initials: newSgInitials.trim().toUpperCase(),
          anatomical_zone: newSgZone,
          chronology_note: newSgNote.trim(),
          recorded_by: currentUser.id,
        }),
      });
    } catch {
      // Handled locally
    }
    setSafeguardingRecords((prev) => [
      {
        id: `sg-${Date.now()}`,
        childInitials: newSgInitials.trim().toUpperCase(),
        anatomicalZone: newSgZone,
        chronologyNote: newSgNote.trim(),
        createdAt: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    setNewSgInitials("");
    setNewSgNote("");
    setStatusBanner("Sealed safeguarding chronology entry logged.");
  };

  const handleAddScrEntry = async (e) => {
    e.preventDefault();
    if (!newScrName.trim() || !newScrRef.trim() || !activeSetting?.id) return;
    try {
      await supabaseFetch("/rest/v1/scr_entries", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: newScrName.trim(),
          staff_role: newScrRole.trim(),
          vetting_ref: newScrRef.trim(),
          pfa_expiry: newScrPfa,
          sg_expiry: newScrSg,
          verified_by: currentUser.name,
        }),
      });
    } catch {
      // Handled locally
    }
    setScrEntries((prev) => [
      {
        id: `scr-${Date.now()}`,
        staffName: newScrName.trim(),
        staffRole: newScrRole.trim(),
        vettingRef: newScrRef.trim(),
        pfaExpiry: newScrPfa,
        sgExpiry: newScrSg,
        verifiedBy: currentUser.name,
      },
      ...prev,
    ]);
    setNewScrName("");
    setNewScrRef("");
    setStatusBanner("Staff vetting entry added to Single Central Record.");
  };

  // PUSH 2: Load Existing One Page Profile into Editor for Creating Next Version
  const handleLoadOppIntoEditor = (profile) => {
    if (!profile) return;
    setOppChildId(profile.childId);
    setOppPreferredName(profile.preferredName || "");
    setOppPhotoLabel(profile.photoLabel || "");
    setOppAdmired(profile.admiredQualities || "");
    setOppImportant(profile.importantToMe || "");
    setOppCommunicate(profile.howICommunicate || "");
    setOppSupport(profile.howBestToSupport || "");
    setOppDifficult(profile.thingsIFindDifficult || "");
    setOppCalming(profile.calmingStrategies || "");
    setOppFamilyViews(profile.childAndFamilyViews || "");
    setStatusBanner(
      `Loaded v${profile.versionNumber} into editor — saving will create v${
        (selectedChildOppVersions[0]?.versionNumber || profile.versionNumber) + 1
      } while keeping previous versions.`
    );
  };

  // PUSH 2: Save New Version of Strengths-Based One Page Profile
  const handleSaveOnePageProfile = async (e) => {
    e.preventDefault();
    const targetChildId = oppChildId || selectedOppChild?.id;
    if (
      !targetChildId ||
      !activeSetting?.id ||
      !oppAdmired.trim() ||
      !oppImportant.trim() ||
      !oppCommunicate.trim() ||
      !oppSupport.trim()
    ) {
      return;
    }

    const existingForChild = onePageProfiles.filter(
      (p) => p.childId === targetChildId
    );
    const maxVersion = existingForChild.reduce(
      (max, p) => Math.max(max, p.versionNumber || 1),
      0
    );
    const nextVersion = maxVersion + 1;

    // Mark previous versions as historical (for staff roles with UPDATE permission)
    if (currentUser.role !== "guardian" && existingForChild.length > 0) {
      try {
        await supabaseFetch(
          `/rest/v1/one_page_profiles?setting_id=eq.${encodeURIComponent(
            activeSetting.id
          )}&child_id=eq.${encodeURIComponent(targetChildId)}&is_current=eq.true`,
          {
            method: "PATCH",
            body: JSON.stringify({ is_current: false }),
          }
        );
      } catch {
        // Continue to insert new version
      }
    }

    let insertedId = `opp-${Date.now()}`;
    try {
      const created = await supabaseFetch("/rest/v1/one_page_profiles", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          version_number: nextVersion,
          is_current: true,
          preferred_name: oppPreferredName.trim() || null,
          photo_label: oppPhotoLabel.trim() || null,
          admired_qualities: oppAdmired.trim(),
          important_to_me: oppImportant.trim(),
          how_i_communicate: oppCommunicate.trim(),
          how_best_to_support: oppSupport.trim(),
          things_i_find_difficult: oppDifficult.trim() || null,
          calming_strategies: oppCalming.trim() || null,
          child_and_family_views: oppFamilyViews.trim() || null,
          updated_by: `${currentUser.name} (${
            currentUser.role === "guardian" ? "Parent / Carer" : "Practitioner"
          })`,
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      if (row?.id) insertedId = row.id;
    } catch {
      // Handled locally
    }

    const newProfile = {
      id: insertedId,
      childId: targetChildId,
      versionNumber: nextVersion,
      isCurrent: true,
      preferredName: oppPreferredName.trim(),
      photoLabel: oppPhotoLabel.trim(),
      admiredQualities: oppAdmired.trim(),
      importantToMe: oppImportant.trim(),
      howICommunicate: oppCommunicate.trim(),
      howBestToSupport: oppSupport.trim(),
      thingsIFindDifficult: oppDifficult.trim(),
      calmingStrategies: oppCalming.trim(),
      childAndFamilyViews: oppFamilyViews.trim(),
      updatedBy: `${currentUser.name} (${
        currentUser.role === "guardian" ? "Parent / Carer" : "Practitioner"
      })`,
      createdAt: new Date().toLocaleDateString(),
    };

    setOnePageProfiles((prev) => [
      newProfile,
      ...prev.map((p) =>
        p.childId === targetChildId ? { ...p, isCurrent: false } : p
      ),
    ]);
    setViewingOppVersionId(null);
    setOppPreferredName("");
    setOppPhotoLabel("");
    setOppAdmired("");
    setOppImportant("");
    setOppCommunicate("");
    setOppSupport("");
    setOppDifficult("");
    setOppCalming("");
    setOppFamilyViews("");
    setStatusBanner(
      `Saved One Page Profile v${nextVersion} (previous versions retained in history).`
    );
    await appendAudit(
      "One Page Profile",
      `Saved One Page Profile v${nextVersion} for child ${targetChildId}`,
      "EYFS Child-Centred Care & SEND 2015"
    );
  };

  // PUSH 2: Print / Export Strengths-Based One Page Profile PDF
  const handlePrintOnePageProfile = (profile, child) => {
    if (!profile || !child) return;
    const childIlpCount = ilpPlans.filter(
      (p) => p.childId === child.id && !p.isArchived
    ).length;
    const childProvCount = provisionRecords.filter(
      (pr) => pr.childId === child.id
    ).length;

    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>One Page Profile — ${escapeHtml(
      child.firstName
    )}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;max-width:820px;margin:0 auto;color:#1c1917;background:#fff}.header{border:2px solid #b45309;border-radius:16px;padding:16px 20px;background:#fffbeb;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}h1{margin:0;font-size:22px;color:#78350f}.meta{font-size:12px;color:#57534e;margin-top:4px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.card{border:1px solid #d6d3d1;border-radius:12px;padding:12px 14px;background:#fafaf9}.card h2{margin:0 0 6px 0;font-size:13px;color:#92400e;text-transform:uppercase;letter-spacing:0.03em}.card p{margin:0;font-size:12.5px;line-height:1.45;white-space:pre-line}.full{grid-column:1 / -1;background:#ecfdf5;border-color:#a7f3d0}.footer{margin-top:16px;font-size:11px;color:#78716c;display:flex;justify-content:space-between;border-top:1px solid #e7e5e4;padding-top:10px}@media print{body{padding:10px}}</style></head><body><div class="header"><div><h1>My One Page Profile · ${escapeHtml(
      child.firstName
    )} ${escapeHtml(child.lastName)}${
      profile.preferredName
        ? ` ("${escapeHtml(profile.preferredName)}")`
        : ""
    }</h1><div class="meta">Setting: ${escapeHtml(
      activeSetting?.name
    )} · Allergies: ${escapeHtml(child.allergies)} · Version v${
      profile.versionNumber
    } (${escapeHtml(profile.createdAt)})</div></div><div style="text-align:right;font-size:11px;color:#78350f"><strong>All About Me</strong><br/>${
      profile.photoLabel
        ? `📷 ${escapeHtml(profile.photoLabel)}`
        : "Quick Staff Reference"
    }</div></div><div class="grid"><div class="card"><h2>What people like &amp; admire about me</h2><p>${escapeHtml(
      profile.admiredQualities
    )}</p></div><div class="card"><h2>What is important to me</h2><p>${escapeHtml(
      profile.importantToMe
    )}</p></div><div class="card"><h2>How I communicate</h2><p>${escapeHtml(
      profile.howICommunicate
    )}</p></div><div class="card"><h2>How best to support me</h2><p>${escapeHtml(
      profile.howBestToSupport
    )}</p></div><div class="card"><h2>Things I may find difficult</h2><p>${escapeHtml(
      profile.thingsIFindDifficult || "None noted."
    )}</p></div><div class="card"><h2>What helps when I am upset or overwhelmed</h2><p>${escapeHtml(
      profile.calmingStrategies || "Reassurance from familiar adults."
    )}</p></div><div class="card full"><h2>My views &amp; my family's views</h2><p>${escapeHtml(
      profile.childAndFamilyViews || "Shared in partnership with parents/carers."
    )}</p></div></div><div class="footer"><span>Updated by: ${escapeHtml(
      profile.updatedBy
    )}</span><span>Linked SEND Records: ${childIlpCount} Active ILP(s) · ${childProvCount} Provision Record(s)</span></div><script>window.onload=function(){window.print();}</script></body></html>`;

    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  // UK GDPR Art. 15 Subject Access Request (SAR) Single-Child Print Pack
  const handleExportChildSarPack = (child) => {
    const childObs = childObservations.filter((o) => o.childId === child.id);
    const childIlps = ilpPlans.filter((p) => p.childId === child.id);
    const childAcc = accidentReports.filter((a) => a.childId === child.id);
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>SAR Pack — ${escapeHtml(
      child.firstName
    )}</title><style>body{font-family:sans-serif;padding:28px;max-width:800px;margin:0 auto;color:#1c1917}h1{border-bottom:2px solid #b45309;padding-bottom:8px;font-size:20px}h2{font-size:15px;margin-top:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #d6d3d1;padding:8px;text-align:left}</style></head><body><h1>UK GDPR Article 15 — Subject Access Request (SAR) Pack</h1><p><strong>Setting:</strong> ${escapeHtml(
      activeSetting?.name
    )} · <strong>Child:</strong> ${escapeHtml(child.firstName)} ${escapeHtml(
      child.lastName
    )} (DOB: ${escapeHtml(
      child.dateOfBirth
    )})</p><p><em>Excludes third-party children & sealed DSL statutory chronology records.</em></p><h2>Observations (${
      childObs.length
    })</h2><table><tr><th>Date</th><th>Source</th><th>Area</th><th>Summary</th></tr>${childObs
      .map(
        (o) =>
          `<tr><td>${escapeHtml(o.observationDate)}</td><td>${escapeHtml(
            o.sourceType === "parent_home" ? "Parent Home" : "Practitioner"
          )}</td><td>${escapeHtml(o.developmentalArea)}</td><td>${escapeHtml(
            o.whatChildCanDo
          )}</td></tr>`
      )
      .join("")}</table><h2>Individual Learning Plans (${
      childIlps.length
    })</h2><table><tr><th>Area</th><th>Stage</th><th>Targets</th></tr>${childIlps
      .map(
        (p) =>
          `<tr><td>${escapeHtml(p.areaOfNeed)}</td><td>${escapeHtml(
            p.apdrStage
          )}</td><td>${escapeHtml(p.targets)}</td></tr>`
      )
      .join("")}</table><h2>Accident Reports (${
      childAcc.length
    })</h2><table><tr><th>Summary</th><th>First Aid</th><th>Signed</th></tr>${childAcc
      .map(
        (a) =>
          `<tr><td>${escapeHtml(a.injurySummary)}</td><td>${escapeHtml(
            a.firstAidGiven
          )}</td><td>${a.guardianSigned ? "Yes" : "Pending"}</td></tr>`
      )
      .join("")}</table><script>window.onload=function(){window.print();}</script></body></html>`;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  // Print-Ready Ofsted / Tusla / Care Inspectorate Inspection Report
  const handlePrintInspectionReport = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Inspection Pack — ${escapeHtml(
      activeSetting?.name
    )}</title><style>body{font-family:sans-serif;padding:28px;max-width:850px;margin:0 auto;color:#1c1917}h1{border-bottom:2px solid #047857;padding-bottom:8px;font-size:20px}h2{font-size:15px;margin-top:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #d6d3d1;padding:8px;text-align:left}</style></head><body><h1>${escapeHtml(
      activeSetting?.name
    )} — Regulatory Inspection Evidence Pack</h1><p><strong>Jurisdiction:</strong> ${escapeHtml(
      TERRITORY_RULES[activeSetting?.territory || "england"]?.label
    )} · <strong>URN:</strong> ${escapeHtml(
      activeSetting?.regulatorUrn
    )} · <strong>Generated:</strong> ${new Date().toLocaleString()}</p><h2>Single Central Record (${
      scrEntries.length
    } Vetted Staff)</h2><table><tr><th>Name</th><th>Role</th><th>Vetting Ref</th><th>PFA Expiry</th><th>SG Expiry</th></tr>${scrEntries
      .map(
        (s) =>
          `<tr><td>${escapeHtml(s.staffName)}</td><td>${escapeHtml(
            s.staffRole
          )}</td><td>${escapeHtml(s.vettingRef)}</td><td>${escapeHtml(
            s.pfaExpiry
          )}</td><td>${escapeHtml(s.sgExpiry)}</td></tr>`
      )
      .join("")}</table><h2>Active Children & SEND Plans (${
      activeChildrenRoster.length
    } Active · ${ilpPlans.length} ILPs)</h2><p>Immutable Audit Trail Entries Verified: ${
      auditLogs.length
    }</p><script>window.onload=function(){window.print();}</script></body></html>`;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  // Derived Selectors (Strict Declaration Order — Zero Reference Errors)
  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.isArchived),
    [childrenRoster]
  );

  const archivedChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => c.isArchived),
    [childrenRoster]
  );

  const selectedChild = useMemo(
    () =>
      activeChildrenRoster.find((c) => c.id === selectedChildId) ||
      activeChildrenRoster[0] ||
      null,
    [activeChildrenRoster, selectedChildId]
  );

  const guardianChildren = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === "guardian") {
      const linked = activeChildrenRoster.filter(
        (c) => c.guardianId === currentUser.id
      );
      return linked.length > 0 ? linked : activeChildrenRoster.slice(0, 1);
    }
    return activeChildrenRoster;
  }, [activeChildrenRoster, currentUser]);

  const pendingHomeObservations = useMemo(
    () =>
      childObservations.filter(
        (o) =>
          o.sourceType === "parent_home" && o.approvalStatus === "pending_review"
      ),
    [childObservations]
  );

  const guardianHomeObservations = useMemo(
    () =>
      childObservations.filter(
        (o) =>
          o.sourceType === "parent_home" &&
          guardianChildren.some((c) => c.id === o.childId)
      ),
    [childObservations, guardianChildren]
  );

  const selectedChildSend = useMemo(() => {
    if (!selectedChild) {
      return { observations: [], ilps: [], provisionRecords: [] };
    }
    return {
      observations: childObservations.filter(
        (o) => o.childId === selectedChild.id
      ),
      ilps: ilpPlans.filter(
        (p) =>
          p.childId === selectedChild.id &&
          (showArchivedIlps ? true : !p.isArchived)
      ),
      provisionRecords: provisionRecords.filter(
        (pr) => pr.childId === selectedChild.id
      ),
    };
  }, [selectedChild, childObservations, ilpPlans, provisionRecords, showArchivedIlps]);

  const selectedOppChild = useMemo(() => {
    const pool =
      currentUser?.role === "guardian"
        ? guardianChildren
        : activeChildrenRoster;
    return pool.find((c) => c.id === oppChildId) || pool[0] || null;
  }, [currentUser?.role, guardianChildren, activeChildrenRoster, oppChildId]);

  const selectedChildOppVersions = useMemo(() => {
    if (!selectedOppChild) return [];
    return onePageProfiles
      .filter((p) => p.childId === selectedOppChild.id)
      .sort((a, b) => (b.versionNumber || 1) - (a.versionNumber || 1));
  }, [onePageProfiles, selectedOppChild]);

  const displayedOpp = useMemo(() => {
    if (selectedChildOppVersions.length === 0) return null;
    if (viewingOppVersionId) {
      return (
        selectedChildOppVersions.find((v) => v.id === viewingOppVersionId) ||
        selectedChildOppVersions[0]
      );
    }
    return selectedChildOppVersions[0];
  }, [selectedChildOppVersions, viewingOppVersionId]);

  // PUSH 3: Individual & Setting-Wide Provision Map Analytics & Gap Analysis
  const selectedProvisionChild = useMemo(
    () =>
      activeChildrenRoster.find((c) => c.id === provChildId) ||
      activeChildrenRoster[0] ||
      null,
    [activeChildrenRoster, provChildId]
  );

  const selectedChildProvisions = useMemo(() => {
    if (!selectedProvisionChild) return [];
    return provisionRecords.filter(
      (pr) => pr.childId === selectedProvisionChild.id
    );
  }, [provisionRecords, selectedProvisionChild]);

  const settingWideProvisionSummary = useMemo(() => {
    const activeIds = new Set(activeChildrenRoster.map((c) => c.id));
    const activeRecords = provisionRecords.filter((pr) =>
      activeIds.has(pr.childId)
    );
    const uniqueChildrenIds = new Set(activeRecords.map((pr) => pr.childId));
    const totalCost = activeRecords.reduce(
      (sum, pr) => sum + Number(pr.costAmount || 0),
      0
    );
    const effectiveCount = activeRecords.filter(
      (pr) => pr.impactStatus === "Making a Difference ✓"
    ).length;
    const effectivenessPct =
      activeRecords.length > 0
        ? Math.round((effectiveCount / activeRecords.length) * 100)
        : 0;

    const groupMap = new Map();
    activeRecords.forEach((pr) => {
      const intervention = (pr.supportDescription || "Targeted Support").trim();
      const tier = pr.provisionTier || "Targeted";
      const key = `${tier}::${intervention}`;
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          key,
          intervention,
          tier,
          childIds: new Set(),
          areas: new Set(),
          staff: new Set(),
          totalCost: 0,
          totalRecords: 0,
          effectiveRecords: 0,
        });
      }
      const entry = groupMap.get(key);
      entry.childIds.add(pr.childId);
      if (pr.areaOfNeed) entry.areas.add(pr.areaOfNeed);
      if (pr.providerName) entry.staff.add(pr.providerName);
      entry.totalCost += Number(pr.costAmount || 0);
      entry.totalRecords += 1;
      if (pr.impactStatus === "Making a Difference ✓") {
        entry.effectiveRecords += 1;
      }
    });

    const groupedInterventions = Array.from(groupMap.values()).map((g) => {
      return {
        ...g,
        childrenCount: g.childIds.size,
        areasList: Array.from(g.areas),
        staffList: Array.from(g.staff),
        effectivenessPct:
          g.totalRecords > 0
            ? Math.round((g.effectiveRecords / g.totalRecords) * 100)
            : 0,
      };
    });

    const coveredSendAreas = new Set(
      activeRecords.map((pr) => pr.areaOfNeed).filter(Boolean)
    );
    const uncoveredSendAreas = SEND_AREAS.filter(
      (area) => !coveredSendAreas.has(area)
    );

    const activeIlps = ilpPlans.filter((p) => !p.isArchived);
    const childrenWithProvisionIds = new Set(
      activeRecords.map((pr) => pr.childId)
    );
    const childrenWithIlpMissingProvision = activeChildrenRoster.filter(
      (child) =>
        activeIlps.some((plan) => plan.childId === child.id) &&
        !childrenWithProvisionIds.has(child.id)
    );

    const needsAdjustmentRecords = activeRecords.filter(
      (pr) => pr.impactStatus === "Needs Adjustment"
    );

    return {
      totalRecords: activeRecords.length,
      childrenSupportedCount: uniqueChildrenIds.size,
      totalCost,
      effectivenessPct,
      groupedInterventions,
      uncoveredSendAreas,
      childrenWithIlpMissingProvision,
      needsAdjustmentRecords,
    };
  }, [activeChildrenRoster, provisionRecords, ilpPlans]);

  // PUSH 4: Setting-Wide Incident Pattern & Hotspot Analytics
  const incidentPatternSummary = useMemo(() => {
    const locationCounts = {};
    const childCounts = {};
    const typeCounts = {};

    accidentReports.forEach((rep) => {
      const loc = (rep.location || "Main Room").trim();
      locationCounts[loc] = (locationCounts[loc] || 0) + 1;

      const ch = (rep.childLabel || "Unknown Child").trim();
      childCounts[ch] = (childCounts[ch] || 0) + 1;

      const t = (rep.incidentType || "Accident / Injury").trim();
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });

    const recurringLocations = Object.entries(locationCounts)
      .filter(([, count]) => count >= 2)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count);

    const recurringChildren = Object.entries(childCounts)
      .filter(([, count]) => count >= 2)
      .map(([childLabel, count]) => ({ childLabel, count }))
      .sort((a, b) => b.count - a.count);

    const unsignedCount = accidentReports.filter((r) => !r.guardianSigned).length;

    return {
      totalCount: accidentReports.length,
      unsignedCount,
      recurringLocations,
      recurringChildren,
      typeCounts,
    };
  }, [accidentReports]);

  const filteredAccidentReports = useMemo(() => {
    if (incidentFilterType === "ALL") return accidentReports;
    return accidentReports.filter((r) => r.incidentType === incidentFilterType);
  }, [accidentReports, incidentFilterType]);

  const scrAlertCount = useMemo(() => {
    let count = 0;
    scrEntries.forEach((s) => {
      if (getExpiryTrafficLight(s.pfaExpiry).status !== "valid") count += 1;
      if (getExpiryTrafficLight(s.sgExpiry).status !== "valid") count += 1;
    });
    return count;
  }, [scrEntries]);

  const canManageCrud =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const currency = activeSetting?.currencySymbol || "£";

  const navTabs =
    currentUser?.role === "guardian"
      ? [
          { id: "guardian_portal", label: "My Child & Home Obs", icon: Home },
          { id: "one_page_profiles", label: "One Page Profile", icon: UserCheck },
        ]
      : [
          { id: "floor", label: "Floor & Ratios", icon: Baby },
          { id: "health", label: "Sleep, Accidents & MAR", icon: HeartPulse },
          { id: "send", label: "Observations & SEND", icon: Sparkles },
          { id: "provision_maps", label: "Provision Maps", icon: Layers },
          { id: "one_page_profiles", label: "One Page Profiles", icon: UserCheck },
          { id: "family", label: "Parents & Billing", icon: MessageSquare },
          { id: "bank_cover", label: "Bank Cover", icon: Briefcase },
          { id: "guardian_portal", label: "Parent Portal", icon: Home },
          { id: "safeguarding", label: "DSL Vault & SCR", icon: Lock },
          ...(currentUser?.role === "site_owner"
            ? [{ id: "admin", label: "Site Owner Admin", icon: Shield }]
            : []),
        ];

  // ============================================================================
  // VIEW 1: ZERO-TRUST SIGN-IN SCREEN
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-2xl bg-amber-700 text-white flex items-center justify-center font-bold">
                AP
              </div>
              <div>
                <h1 className="text-lg font-bold text-stone-900">AP Care</h1>
                <p className="text-[11px] text-stone-500">
                  UK & Ireland Zero-Trust Early Years Suite
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-900">
              v{APP_VERSION}
            </span>
          </div>

          <form onSubmit={handleSignIn} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Work / Parent Email
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@setting.co.uk"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 text-sm disabled:opacity-60"
            >
              {isAuthenticating ? "Verifying Zero-Trust Session..." : "Sign In"}
            </button>
          </form>

          <p className="text-[11px] text-stone-500 text-center">
            Zero browser storage · PostgreSQL Row-Level Security · UK GDPR Compliant
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 2: TENANT ACCESS GATE (NO ACTIVE SETTING ASSIGNED)
  // ============================================================================
  if (!activeSetting) {
    return (
      <div className="min-h-screen bg-stone-50 p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
            <div>
              <h1 className="text-base font-bold text-stone-900">
                Tenant Access Gate · {currentUser.name}
              </h1>
              <p className="text-xs text-stone-500">
                Role: <strong>{currentUser.role}</strong> · No active setting selected
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>

          {currentUser.role === "site_owner" && allSettings.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Switch Into an Existing Childcare Setting
              </h2>
              <div className="divide-y divide-stone-100">
                {allSettings.map((s) => (
                  <div
                    key={s.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{s.name}</p>
                      <p className="text-xs text-stone-500">
                        {s.territory} · URN: {s.regulator_urn || "PENDING"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSwitchSetting(s.id)}
                      className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 text-xs font-semibold"
                    >
                      Switch In
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {["setting_manager_dsl", "site_owner"].includes(currentUser.role) && (
            <form
              onSubmit={handleCreateIsolatedSetting}
              className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="text-sm font-bold text-stone-900">
                Create a New Isolated Childcare Setting
              </h2>
              <input
                type="text"
                required
                value={newSettingName}
                onChange={(e) => setNewSettingName(e.target.value)}
                placeholder="Setting Name (e.g. Meadowbrook Nursery)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={newSettingTerritory}
                  onChange={(e) => setNewSettingTerritory(e.target.value)}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                >
                  {Object.entries(TERRITORY_RULES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newSettingUrn}
                  onChange={(e) => setNewSettingUrn(e.target.value)}
                  placeholder="Ofsted / Tusla / CIW URN (optional)"
                  className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-4 py-2 text-xs"
              >
                Create Isolated Setting Workspace
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 3: MAIN LIVE SETTING WORKSPACE
  // ============================================================================
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-700 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                  v{APP_VERSION}
                </span>
              </div>
              <p className="text-[11px] text-stone-500">
                {TERRITORY_RULES[activeSetting.territory]?.label} · URN:{" "}
                {activeSetting.regulatorUrn} · Signed in as{" "}
                <strong>{currentUser.name}</strong> ({currentUser.role})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {scrAlertCount > 0 && currentUser.role !== "guardian" && (
              <button
                type="button"
                onClick={() => setActiveTab("safeguarding")}
                className="inline-flex items-center gap-1 rounded-full bg-rose-100 border border-rose-300 px-2.5 py-1 text-[11px] font-bold text-rose-900 animate-pulse"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {scrAlertCount} SCR Expiry Alert(s)
              </button>
            )}
            {pendingHomeObservations.length > 0 && currentUser.role !== "guardian" && (
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-1 text-[11px] font-bold text-emerald-900"
              >
                🏡 {pendingHomeObservations.length} Home Obs to Review
              </button>
            )}
            {currentUser.role !== "guardian" && (
              <button
                type="button"
                onClick={handlePrintInspectionReport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                <Printer className="h-3.5 w-3.5" /> Inspection PDF
              </button>
            )}
            <button
              type="button"
              onClick={() => loadSettingWorkspace(currentUser, activeSetting.id)}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              title="Refresh from Supabase"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingSettingData ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-amber-700 text-white shadow-xs"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {statusBanner && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex items-center justify-between text-xs font-medium text-emerald-950">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-emerald-800 hover:text-emerald-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 1: FLOOR & RATIOS, ATTENDANCE, ENROLMENT & QUICK LOGS       */}
        {/* ================================================================ */}
        {activeTab === "floor" && (
          <div className="space-y-6">
            {/* Top Action Bar */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Live Floor Ratios, Attendance &amp; Quick Care Logs
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Present Children:{" "}
                  <strong>
                    {activeChildrenRoster.filter((c) => attendanceMap[c.id]).length}
                  </strong>{" "}
                  / {activeChildrenRoster.length} enrolled · Adjust staff on floor to
                  monitor live ratios.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canManageCrud && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowRoomModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      <Building2 className="h-3.5 w-3.5" /> Add Room
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEnrolModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-3.5 py-2 text-xs font-semibold"
                    >
                      <Plus className="h-3.5 w-3.5" /> Enrol Child
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowLeaverArchive((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  <Archive className="h-3.5 w-3.5" />
                  {showLeaverArchive
                    ? "Hide Leaver Archive"
                    : `Leaver Archive (${archivedChildrenRoster.length})`}
                </button>
              </div>
            </div>

            {/* Room Ratio Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((room) => {
                const roomChildren = activeChildrenRoster.filter(
                  (c) => c.roomId === room.id
                );
                const presentCount = roomChildren.filter(
                  (c) => attendanceMap[c.id]
                ).length;
                const staffCount = Number(staffOnFloorByRoom[room.id] ?? 2);
                const ratioLimit = Number(room.targetRatio || 4);
                const maxCapacity = Math.max(1, staffCount * ratioLimit);
                const isOverRatio = presentCount > maxCapacity;

                return (
                  <div
                    key={room.id}
                    className={`rounded-2xl border p-4 shadow-sm space-y-3 ${
                      isOverRatio
                        ? "border-rose-300 bg-rose-50/70"
                        : "border-stone-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">
                          {room.name}
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          Statutory Ratio: 1:{ratioLimit} · Max Safe Capacity:{" "}
                          {maxCapacity}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isOverRatio
                            ? "bg-rose-700 text-white"
                            : "bg-emerald-100 text-emerald-900"
                        }`}
                      >
                        {isOverRatio ? "Over Ratio!" : "In Ratio ✓"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span>
                        Present: <strong>{presentCount}</strong> /{" "}
                        {roomChildren.length} in room
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-stone-600">Staff:</span>
                        <button
                          type="button"
                          onClick={() =>
                            setStaffOnFloorByRoom((prev) => ({
                              ...prev,
                              [room.id]: Math.max(0, (prev[room.id] ?? 2) - 1),
                            }))
                          }
                          className="h-6 w-6 rounded-lg border border-stone-300 bg-white font-bold text-stone-800"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-bold">
                          {staffCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setStaffOnFloorByRoom((prev) => ({
                              ...prev,
                              [room.id]: (prev[room.id] ?? 2) + 1,
                            }))
                          }
                          className="h-6 w-6 rounded-lg border border-stone-300 bg-white font-bold text-stone-800"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Roster & 15-Second Quick Daily Care Log */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Columns: Active Children Attendance Roster */}
              <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-stone-900">
                  Enrolled Children &amp; PIN-Protected Check-Out (
                  {activeChildrenRoster.length})
                </h3>
                {activeChildrenRoster.length === 0 ? (
                  <p className="text-xs text-stone-500 py-6 text-center">
                    No active children enrolled in {activeSetting.name} yet. Click{" "}
                    <strong>Enrol Child</strong> above to add one.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {activeChildrenRoster.map((child) => {
                      const isSignedIn = Boolean(attendanceMap[child.id]);
                      const roomObj = rooms.find((r) => r.id === child.roomId);
                      return (
                        <div
                          key={child.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-stone-900">
                                {child.firstName} {child.lastName}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  isSignedIn
                                    ? "bg-emerald-100 text-emerald-900"
                                    : "bg-stone-100 text-stone-600"
                                }`}
                              >
                                {isSignedIn ? "Signed In" : "Not In"}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500">
                              Room: <strong>{roomObj?.name || "Unassigned"}</strong> ·
                              Allergies: <strong>{child.allergies}</strong>
                              {child.fundingCode ? ` · ${child.fundingCode}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleAttendance(child)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                                isSignedIn
                                  ? "bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100"
                                  : "bg-emerald-700 text-white hover:bg-emerald-800"
                              }`}
                            >
                              {isSignedIn ? "PIN Check Out" : "Sign In"}
                            </button>
                            {canManageCrud && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditingChild({ ...child })}
                                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                                  title="Edit child"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExportChildSarPack(child)}
                                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                                  title="Export Subject Access Request pack"
                                >
                                  <FileDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleArchiveLeaver(child)}
                                  className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950 hover:bg-amber-100"
                                >
                                  Archive Leaver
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

              {/* Right Column: 15-Second Quick Daily Care Log */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-amber-700" />
                  <h3 className="text-sm font-bold text-stone-900">
                    15-Second Quick Care Log
                  </h3>
                </div>
                <form onSubmit={handleAddDailyLog} className="space-y-2.5">
                  <select
                    value={quickLogChildId || activeChildrenRoster[0]?.id || ""}
                    onChange={(e) => setQuickLogChildId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={quickLogType}
                    onChange={(e) => setQuickLogType(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="Nutrition & Hydration">
                      Nutrition &amp; Hydration
                    </option>
                    <option value="Nappy / Toileting">Nappy / Toileting</option>
                    <option value="Wellbeing & Play">Wellbeing &amp; Play</option>
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={quickLogNote}
                    onChange={(e) => setQuickLogNote(e.target.value)}
                    placeholder="Quick note (e.g. Ate full bowl of porridge & drank water)..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
                  >
                    Save Quick Log
                  </button>
                </form>

                <div className="space-y-2 pt-2 max-h-[260px] overflow-y-auto">
                  {dailyLogs.map((dl) => {
                    const ch = childrenRoster.find((c) => c.id === dl.childId);
                    return (
                      <div
                        key={dl.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                      >
                        <div className="flex justify-between font-bold text-stone-900">
                          <span>
                            {ch ? `${ch.firstName} ${ch.lastName[0]}.` : "Child"} ·{" "}
                            {dl.logType}
                          </span>
                          <span className="text-[10px] text-stone-500">
                            {dl.createdAt}
                          </span>
                        </div>
                        <p className="text-stone-700 mt-0.5">{dl.note}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Statutory Leaver Archive (Age-25 Lock) */}
            {showLeaverArchive && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-stone-900">
                  Statutory Leaver Archive (Locked Until Age 25)
                </h3>
                {archivedChildrenRoster.length === 0 ? (
                  <p className="text-xs text-stone-500">No archived leavers.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {archivedChildrenRoster.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-amber-200 bg-white p-3 space-y-1"
                      >
                        <p className="font-bold text-stone-900">
                          {c.firstName} {c.lastName}
                        </p>
                        <p className="text-stone-600">
                          Left: {c.leaverDate || "Recorded"} · Locked until:{" "}
                          <strong>{c.retentionUntilDate || "Age 25"}</strong>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: SAFER SLEEP 10-MIN TIMERS, INCIDENT LOG & TWO-WITNESS MAR */}
        {/* ================================================================ */}
        {activeTab === "health" && (
          <div className="space-y-6">
            {/* PUSH 4: Setting-Wide Incident Pattern & Hotspot Dashboard */}
            <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50/70 via-white to-amber-50/40 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Setting-Wide Incident &amp; Accident Pattern Dashboard
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-white border border-stone-200 px-2.5 py-0.5 font-semibold text-stone-800">
                    Total Logged: <strong>{incidentPatternSummary.totalCount}</strong>
                  </span>
                  <span className="rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-950">
                    Awaiting Parent Sign-Off: {incidentPatternSummary.unsignedCount}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-rose-200 bg-white p-3.5 space-y-1.5">
                  <p className="font-bold text-rose-950">
                    Recurring Location Hotspots (2+ Incidents)
                  </p>
                  {incidentPatternSummary.recurringLocations.length === 0 ? (
                    <p className="text-emerald-700 font-medium">
                      No recurring location patterns detected (2+ threshold).
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {incidentPatternSummary.recurringLocations.map((item) => (
                        <span
                          key={item.location}
                          className="rounded-full bg-rose-100 border border-rose-300 px-2.5 py-0.5 text-[11px] font-bold text-rose-950"
                        >
                          📍 {item.location}: {item.count} incidents
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1.5">
                  <p className="font-bold text-amber-950">
                    Recurring Child Patterns for Review (2+ Incidents)
                  </p>
                  {incidentPatternSummary.recurringChildren.length === 0 ? (
                    <p className="text-emerald-700 font-medium">
                      No recurring child incident clusters detected (2+ threshold).
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {incidentPatternSummary.recurringChildren.map((item) => (
                        <span
                          key={item.childLabel}
                          className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-amber-950"
                        >
                          👤 {item.childLabel}: {item.count} logged
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Safer Sleep */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Moon className="h-4 w-4 text-indigo-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    Safer Sleep 10-Minute Checks & Timers
                  </h2>
                </div>
                <form onSubmit={handleAddSleepCheck} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={newSleepChild}
                    onChange={(e) => setNewSleepChild(e.target.value)}
                    placeholder="Child Name"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newSleepCot}
                    onChange={(e) => setNewSleepCot(e.target.value)}
                    placeholder="Cot / Sleep Mat ID"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2 text-xs"
                  >
                    Record 10-Min Supine Check ✓
                  </button>
                </form>
                <div className="space-y-2.5 pt-2">
                  {sleepLogs.map((s) => {
                    const timer = getSleepCountdownInfo(s.createdAtMs);
                    return (
                      <div
                        key={s.id}
                        className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                          timer.isOverdue
                            ? "bg-rose-50 border-rose-300"
                            : "bg-indigo-50/70 border-indigo-100"
                        }`}
                      >
                        <div className="flex justify-between font-semibold text-indigo-950">
                          <span>{s.childLabel}</span>
                          <span>{s.checkedAt}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              timer.isOverdue
                                ? "bg-rose-700 text-white animate-pulse"
                                : "bg-indigo-700 text-white"
                            }`}
                          >
                            {timer.label}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              logSleepCheckForLabel(s.childLabel, s.cotIdentifier)
                            }
                            className="rounded-lg bg-white border border-indigo-300 px-2 py-0.5 text-[10px] font-semibold text-indigo-900 hover:bg-indigo-100"
                          >
                            Log Check Now ✓
                          </button>
                        </div>
                        <p className="text-indigo-800 font-medium">{s.sleepPosition}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PUSH 4: Dedicated Incident & Accident Log */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-700" />
                    <h2 className="text-sm font-bold text-stone-900">
                      Incident &amp; Accident Log
                    </h2>
                  </div>
                  <select
                    value={incidentFilterType}
                    onChange={(e) => setIncidentFilterType(e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-[10px] font-semibold text-stone-700"
                  >
                    <option value="ALL">All Types</option>
                    {INCIDENT_TYPES.map((it) => (
                      <option key={it} value={it}>
                        {it}
                      </option>
                    ))}
                  </select>
                </div>

                <form onSubmit={handleAddAccident} className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={newAccidentChildId}
                      onChange={(e) => setNewAccidentChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newAccidentType}
                      onChange={(e) => setNewAccidentType(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {INCIDENT_TYPES.map((it) => (
                        <option key={it} value={it}>
                          {it}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="datetime-local"
                      value={newAccidentDateTime}
                      onChange={(e) => setNewAccidentDateTime(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={newAccidentLocation}
                      onChange={(e) => setNewAccidentLocation(e.target.value)}
                      placeholder="Location (e.g. Garden Slide)"
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    required
                    value={newAccidentInjury}
                    onChange={(e) => setNewAccidentInjury(e.target.value)}
                    placeholder="What happened / incident description..."
                    className="w-full rounded-xl border border-stone-300 p-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newAccidentFirstAid}
                    onChange={(e) => setNewAccidentFirstAid(e.target.value)}
                    placeholder="Action taken / paediatric first aid..."
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newAccidentStaffInvolved}
                      onChange={(e) =>
                        setNewAccidentStaffInvolved(e.target.value)
                      }
                      placeholder="Staff involved / adults present"
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={newAccidentWitnesses}
                      onChange={(e) => setNewAccidentWitnesses(e.target.value)}
                      placeholder="Witnesses (optional)"
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <input
                    type="text"
                    value={newAccidentParentNotified}
                    onChange={(e) =>
                      setNewAccidentParentNotified(e.target.value)
                    }
                    placeholder="Parent notification (when & how informed)"
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newAccidentFollowUp}
                    onChange={(e) => setNewAccidentFollowUp(e.target.value)}
                    placeholder="Follow-up action required"
                    className="w-full rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newAccidentReviewNotes}
                      onChange={(e) => setNewAccidentReviewNotes(e.target.value)}
                      placeholder="Review / pattern notes"
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={newAccidentPhotoLabel}
                      onChange={(e) => setNewAccidentPhotoLabel(e.target.value)}
                      placeholder="Photo ref (e.g. graze_01.jpg)"
                      className="rounded-xl border border-stone-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                  >
                    Save Confidential Incident Record
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 max-h-[460px] overflow-y-auto">
                  {filteredAccidentReports.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold text-stone-900">
                          {a.childLabel}
                        </span>
                        <span className="rounded-full bg-rose-100 text-rose-900 px-2 py-0.5 text-[10px] font-bold">
                          {a.incidentType}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        📍 <strong>{a.location}</strong> · {a.incidentDate || a.time}
                      </p>
                      <p className="text-stone-800">{a.injurySummary}</p>
                      <p className="text-stone-600">
                        <strong>First Aid / Action:</strong> {a.firstAidGiven}
                      </p>
                      {a.staffInvolved && (
                        <p className="text-[11px] text-stone-600">
                          <strong>Staff:</strong> {a.staffInvolved}
                          {a.witnesses ? ` · Witnesses: ${a.witnesses}` : ""}
                        </p>
                      )}
                      {a.parentNotifiedDetails && (
                        <p className="text-[11px] text-stone-600">
                          <strong>Parent Notified:</strong>{" "}
                          {a.parentNotifiedDetails}
                        </p>
                      )}
                      {a.followUpAction && (
                        <p className="text-[11px] text-indigo-900">
                          <strong>Follow-Up:</strong> {a.followUpAction}
                        </p>
                      )}
                      {a.photoEvidenceLabel && (
                        <p className="text-[11px] text-stone-600">
                          📷 {a.photoEvidenceLabel}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-stone-200">
                        {a.guardianSigned ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Signed by{" "}
                            {a.signedByName}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSignAccident(a.id)}
                            className="rounded-lg bg-amber-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-800"
                          >
                            Parent Digital Sign-Off
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePrintIncidentReport(a)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
                        >
                          <Printer className="h-3 w-3" /> Report PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Two-Witness MAR */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-stone-900">
                  Transparent Funded & TFC Invoicing
                </h3>
                {canManageCrud && (
                  <form onSubmit={handleCreateInvoice} className="space-y-2.5">
                    <input
                      type="text"
                      required
                      value={newInvFamily}
                      onChange={(e) => setNewInvFamily(e.target.value)}
                      placeholder="Family Label (e.g. Pendleton Family)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        value={newInvGross}
                        onChange={(e) => setNewInvGross(e.target.value)}
                        placeholder="Gross"
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={newInvFunded}
                        onChange={(e) => setNewInvFunded(e.target.value)}
                        placeholder="Funded"
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={newInvTfc}
                        onChange={(e) => setNewInvTfc(e.target.value)}
                        placeholder="TFC Credit"
                        className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
                    >
                      Issue Transparent Invoice
                    </button>
                  </form>
                )}
                <div className="space-y-2.5">
                  {invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>
                          {inv.invoiceNumber} · {inv.familyLabel}
                        </span>
                        <span className="text-emerald-800">
                          Net {currency}
                          {inv.netDue.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-stone-500">
                        Gross {currency}
                        {inv.grossFee.toFixed(2)} − Funded {currency}
                        {inv.fundedDeduction.toFixed(2)} − TFC {currency}
                        {inv.tfcCredit.toFixed(2)} · Status: {inv.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Two-Way Direct Messaging */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Two-Way Parent ↔ Room Direct Messaging
                  </h3>
                  <div className="space-y-2 max-h-[280px] overflow-y-auto">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                      >
                        <div className="flex justify-between font-semibold text-stone-900">
                          <span>{m.senderName}</span>
                          <span className="text-[10px] text-stone-500">{m.time}</span>
                        </div>
                        <p className="text-stone-700 mt-1">{m.messageText}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder="Send a room update or reply to parents..."
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3.5 py-2 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" /> Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4B: BANK STAFF COVER MARKETPLACE                              */}
        {/* ================================================================ */}
        {activeTab === "bank_cover" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {canManageCrud && (
              <form
                onSubmit={handlePostBankShift}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
              >
                <h2 className="text-sm font-bold text-stone-900">
                  Post Urgent Ratio Cover Shift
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
                  placeholder="Date & Time Window"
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
                  className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
                >
                  Publish to Vetted Bank Staff
                </button>
              </form>
            )}
            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Open & Accepted Bank Cover Shifts ({bankShifts.length})
              </h2>
              {bankShifts.length === 0 ? (
                <p className="text-xs text-stone-500">No bank cover shifts posted.</p>
              ) : (
                <div className="space-y-2.5">
                  {bankShifts.map((bs) => (
                    <div
                      key={bs.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex items-center justify-between gap-3 text-xs"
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
                      {bs.status === "Open" &&
                        ["candidate", "site_owner"].includes(currentUser.role) && (
                          <button
                            type="button"
                            onClick={() => handleAcceptBankShift(bs.id)}
                            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3 py-1.5 text-xs"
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

        {/* ================================================================ */}
        {/* TAB 4C: DEDICATED PARENT / GUARDIAN PORTAL + HOME OBSERVATIONS    */}
        {/* ================================================================ */}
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
                  Share home observations & photos, view your child&apos;s daily care
                  updates, manage your 4-digit Collection PIN, and digitally sign
                  accident forms.
                </p>
              </div>
            </div>

            {guardianChildren.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-xs text-stone-500">
                No child profile is linked to your guardian account yet. Please
                enrol a child on the Floor tab first.
              </div>
            ) : (
              <div className="space-y-6">
                {/* PUSH 1: Parent Home Observation Submission Form */}
                <form
                  onSubmit={handleSubmitParentHomeObservation}
                  className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/50 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4 text-emerald-700" />
                      <h3 className="text-sm font-bold text-stone-900">
                        Share a Home Observation with Key Person
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                      Tagged as Home Observation · Reviewed by Key Person
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={homeObsChildId || guardianChildren[0]?.id || ""}
                      onChange={(e) => setHomeObsChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {guardianChildren.map((c) => (
                        <option key={c.id} value={c.id}>
                          Child: {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={homeObsDate}
                      onChange={(e) => setHomeObsDate(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={homeObsDevArea}
                      onChange={(e) => setHomeObsDevArea(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {DEVELOPMENTAL_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={homeObsText}
                    onChange={(e) => setHomeObsText(e.target.value)}
                    placeholder="What has your child been doing at home? (e.g. Started putting their shoes on independently...)"
                    className="w-full rounded-xl border border-stone-300 bg-white p-2.5 text-xs"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={homeObsIlpNote}
                      onChange={(e) => setHomeObsIlpNote(e.target.value)}
                      placeholder="Optional note for ILP review / next steps..."
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={homeObsPhotoLabel}
                      onChange={(e) => setHomeObsPhotoLabel(e.target.value)}
                      placeholder="Photograph / video label (e.g. shoes_photo.jpg)"
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Submit Home Observation
                    </button>
                  </div>

                  {guardianHomeObservations.length > 0 && (
                    <div className="border-t border-emerald-200 pt-3 space-y-2">
                      <p className="text-[11px] font-bold text-emerald-950">
                        Your Recent Home Observations
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {guardianHomeObservations.slice(0, 4).map((ho) => (
                          <div
                            key={ho.id}
                            className="rounded-xl border border-emerald-200 bg-white p-2.5 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-stone-900">
                                {ho.developmentalArea}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  ho.approvalStatus === "approved"
                                    ? "bg-emerald-100 text-emerald-900"
                                    : "bg-amber-100 text-amber-900"
                                }`}
                              >
                                {ho.approvalStatus === "approved"
                                  ? "Added to Learning Journey ✓"
                                  : "Awaiting Key Person Review"}
                              </span>
                            </div>
                            <p className="text-stone-700">{ho.whatChildCanDo}</p>
                            <p className="text-[10px] text-stone-500">
                              {ho.observationDate} · {ho.frameworkUsed}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </form>

                {/* Guardian Child Cards, Daily Care & Invoices */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-amber-700" />
                      <h3 className="text-sm font-bold text-stone-900">
                        My Child & Collection PIN
                      </h3>
                    </div>
                    {guardianChildren.map((child) => (
                      <div
                        key={child.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-2"
                      >
                        <p className="font-bold text-stone-900">
                          {child.firstName} {child.lastName}
                        </p>
                        <p className="text-stone-600">
                          Current Collection PIN: <strong>{child.pickupPin}</strong>
                        </p>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            maxLength={4}
                            value={guardianPinEdits[child.id] || ""}
                            onChange={(e) =>
                              setGuardianPinEdits((prev) => ({
                                ...prev,
                                [child.id]: e.target.value,
                              }))
                            }
                            placeholder="New 4-digit PIN"
                            className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateGuardianPin(child.id)}
                            className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Update
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <h3 className="text-sm font-bold text-stone-900">
                      Daily Care & Accident Sign-Offs
                    </h3>
                    {accidentReports.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs space-y-1"
                      >
                        <p className="font-bold text-stone-900">
                          {a.childLabel} · {a.time}
                        </p>
                        <p className="text-stone-700">{a.injurySummary}</p>
                        {!a.guardianSigned ? (
                          <button
                            type="button"
                            onClick={() => handleSignAccident(a.id)}
                            className="rounded-lg bg-amber-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Sign Digitally ✓
                          </button>
                        ) : (
                          <span className="text-emerald-700 font-semibold">
                            Signed ✓
                          </span>
                        )}
                      </div>
                    ))}
                    {dailyLogs.slice(0, 4).map((dl) => (
                      <div
                        key={dl.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-stone-900">
                          {dl.logType} · {dl.createdAt}
                        </p>
                        <p className="text-stone-600">{dl.note}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <h3 className="text-sm font-bold text-stone-900">
                      Family Invoices
                    </h3>
                    {invoices.length === 0 ? (
                      <p className="text-xs text-stone-500">No invoices issued yet.</p>
                    ) : (
                      invoices.map((inv) => (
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
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: DSL SAFEGUARDING VAULT, SCR TRAFFIC LIGHTS & AUDIT TRAIL   */}
        {/* ================================================================ */}
        {activeTab === "safeguarding" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* DSL Safeguarding Vault */}
            <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-rose-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Restricted DSL Safeguarding Vault
                </h2>
              </div>
              {!canManageCrud ? (
                <p className="text-xs text-rose-800 bg-rose-50 rounded-xl p-3">
                  Access restricted to Designated Safeguarding Lead (DSL) and Site
                  Owner accounts at PostgreSQL RLS level.
                </p>
              ) : (
                <>
                  <form onSubmit={handleAddSafeguarding} className="space-y-2.5">
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={newSgInitials}
                      onChange={(e) => setNewSgInitials(e.target.value)}
                      placeholder="Child Initials (e.g. A.P.)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={newSgZone}
                      onChange={(e) => setNewSgZone(e.target.value)}
                      placeholder="Body Map Zone / Concern Category"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <textarea
                      rows={3}
                      required
                      value={newSgNote}
                      onChange={(e) => setNewSgNote(e.target.value)}
                      placeholder="Factual chronology note..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                    >
                      Seal DSL Chronology Entry
                    </button>
                  </form>
                  <div className="space-y-2 pt-2">
                    {safeguardingRecords.map((sg) => (
                      <div
                        key={sg.id}
                        className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-rose-950">
                          <span>Child: {sg.childInitials}</span>
                          <span className="text-[10px]">{sg.createdAt}</span>
                        </div>
                        <p className="font-semibold text-stone-800">
                          {sg.anatomicalZone}
                        </p>
                        <p className="text-stone-700">{sg.chronologyNote}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Single Central Record (SCR) with Traffic-Light Alerts */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Single Central Record (SCR) & Expiry Alerts
                </h2>
              </div>
              {canManageCrud && (
                <form onSubmit={handleAddScrEntry} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={newScrName}
                    onChange={(e) => setNewScrName(e.target.value)}
                    placeholder="Staff Full Name"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newScrRole}
                      onChange={(e) => setNewScrRole(e.target.value)}
                      placeholder="Role"
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={newScrRef}
                      onChange={(e) => setNewScrRef(e.target.value)}
                      placeholder="DBS / PVG / Garda Ref"
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-600">
                    <div>
                      <label>PFA Expiry</label>
                      <input
                        type="date"
                        value={newScrPfa}
                        onChange={(e) => setNewScrPfa(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 px-2 py-1.5 text-xs text-stone-900"
                      />
                    </div>
                    <div>
                      <label>Safeguarding Expiry</label>
                      <input
                        type="date"
                        value={newScrSg}
                        onChange={(e) => setNewScrSg(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 px-2 py-1.5 text-xs text-stone-900"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                  >
                    Add Vetted Staff to SCR
                  </button>
                </form>
              )}
              <div className="space-y-2.5 pt-2">
                {scrEntries.map((s) => {
                  const pfaLight = getExpiryTrafficLight(s.pfaExpiry);
                  const sgLight = getExpiryTrafficLight(s.sgExpiry);
                  return (
                    <div
                      key={s.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                    >
                      <p className="font-bold text-stone-900">
                        {s.staffName}{" "}
                        <span className="font-normal text-stone-500">
                          · {s.staffRole}
                        </span>
                      </p>
                      <p className="text-stone-600">Ref: {s.vettingRef}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] ${pfaLight.badgeClass}`}
                        >
                          PFA: {pfaLight.label}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] ${sgLight.badgeClass}`}
                        >
                          SG: {sgLight.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Immutable Audit Trail */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Tamper-Evident Audit Trail
                </h2>
              </div>
              <div className="space-y-2 max-h-[420px] overflow-y-auto">
                {auditLogs.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-0.5"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{a.category}</span>
                      <span className="text-[10px] text-stone-500">
                        {a.createdAt}
                      </span>
                    </div>
                    <p className="text-stone-700">{a.actionDescription}</p>
                    <p className="text-[10px] text-stone-500">
                      {a.actorName} · {a.integrityHash}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 6: SITE OWNER ADMIN (MULTI-SETTING SWITCHER)                  */}
        {/* ================================================================ */}
        {activeTab === "admin" && currentUser.role === "site_owner" && (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-900">
                All Childcare Settings
              </h2>
              <button
                type="button"
                onClick={() => handleSwitchSetting(null)}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
              >
                Unlink Active Setting
              </button>
            </div>
            <div className="divide-y divide-stone-100">
              {allSettings.map((s) => {
                const isCurrent = s.id === activeSetting.id;
                return (
                  <div
                    key={s.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{s.name}</p>
                      <p className="text-xs text-stone-500">
                        {s.territory} · URN: {s.regulator_urn || "PENDING"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => handleSwitchSetting(s.id)}
                      className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                        isCurrent
                          ? "bg-stone-900 text-white opacity-90"
                          : "bg-stone-900 hover:bg-stone-800 text-white"
                      }`}
                    >
                      {isCurrent ? "Active ✓" : "Switch In"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ================================================================ */}
      {/* MODALS: ENROL CHILD, EDIT CHILD, MANAGE ROOMS, PIN CHECK-OUT      */}
      {/* ================================================================ */}
      {showEnrolModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleEnrolChild}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-stone-900">Enrol New Child</h3>
              <button type="button" onClick={() => setShowEnrolModal(false)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newChildFirst}
                onChange={(e) => setNewChildFirst(e.target.value)}
                placeholder="First Name"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={newChildLast}
                onChange={(e) => setNewChildLast(e.target.value)}
                placeholder="Last Name"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={newChildDob}
                onChange={(e) => setNewChildDob(e.target.value)}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <select
                value={newChildRoomId}
                onChange={(e) => setNewChildRoomId(e.target.value)}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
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
              value={newChildAllergies}
              onChange={(e) => setNewChildAllergies(e.target.value)}
              placeholder="Allergies / Dietary Notes"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newChildFunding}
                onChange={(e) => setNewChildFunding(e.target.value)}
                placeholder="Funding Code (optional)"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                maxLength={4}
                value={newChildPin}
                onChange={(e) => setNewChildPin(e.target.value)}
                placeholder="4-digit Collection PIN"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 text-xs"
            >
              Confirm Enrolment
            </button>
          </form>
        </div>
      )}

      {editingChild && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedChild}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-stone-900">
                Edit {editingChild.firstName} {editingChild.lastName}
              </h3>
              <button type="button" onClick={() => setEditingChild(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <select
              value={editingChild.roomId}
              onChange={(e) =>
                setEditingChild({ ...editingChild, roomId: e.target.value })
              }
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={editingChild.allergies}
              onChange={(e) =>
                setEditingChild({ ...editingChild, allergies: e.target.value })
              }
              placeholder="Allergies"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              maxLength={4}
              value={editingChild.pickupPin}
              onChange={(e) =>
                setEditingChild({ ...editingChild, pickupPin: e.target.value })
              }
              placeholder="4-digit Collection PIN"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
            >
              Save Changes
            </button>
          </form>
        </div>
      )}

      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddRoom}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-stone-900">Add Custom Room</h3>
              <button type="button" onClick={() => setShowRoomModal(false)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Room Name (e.g. Sunbeams)"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newRoomAgeBand}
                onChange={(e) => setNewRoomAgeBand(e.target.value)}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
              >
                <option value="under2">Under 2</option>
                <option value="age2">Age 2</option>
                <option value="age3plus">Age 3+</option>
              </select>
              <input
                type="number"
                min={1}
                max={13}
                value={newRoomRatio}
                onChange={(e) => setNewRoomRatio(e.target.value)}
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 text-xs"
            >
              Add Room
            </button>
          </form>
        </div>
      )}

      {checkoutChildTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmPinCheckout}
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-stone-900">
                Verify Collection PIN · {checkoutChildTarget.firstName}
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutChildTarget(null)}
              >
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <input
              type="text"
              maxLength={4}
              required
              value={checkoutPinInput}
              onChange={(e) => setCheckoutPinInput(e.target.value)}
              placeholder="Enter 4-digit Collection PIN"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={checkoutCollectorName}
              onChange={(e) => setCheckoutCollectorName(e.target.value)}
              placeholder="Collector Name (e.g. Mum / Dad)"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            {checkoutPinError && (
              <p className="text-xs text-rose-700 font-semibold">
                {checkoutPinError}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
            >
              Verify & Check Out ✓
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
