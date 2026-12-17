import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  Baby,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Flame,
  Heart,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  Pill,
  Plus,
  RefreshCw,
  Search,
  Shield,
  UserCheck,
  Users,
  X,
} from "lucide-react";

// ============================================================================
// ENVIRONMENT & SUPABASE CONFIG
// ============================================================================
function readViteEnv(key) {
  try {
    if (typeof import.meta !== "undefined" && import.meta.env && key in import.meta.env) {
      return import.meta.env[key];
    }
  } catch {
    // Non-Vite preview runtime
  }
  return undefined;
}

const SUPABASE_URL = String(readViteEnv("VITE_SUPABASE_URL") || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = String(readViteEnv("VITE_SUPABASE_ANON_KEY") || "");
const HAS_LIVE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const IS_DEV = (() => {
  const viteDev = readViteEnv("DEV");
  if (typeof viteDev === "boolean") return viteDev;
  if (typeof window !== "undefined") {
    const host = window.location?.hostname || "";
    const proto = window.location?.protocol || "";
    return (
      !HAS_LIVE_SUPABASE ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "" ||
      proto === "about:" ||
      proto === "blob:"
    );
  }
  return false;
})();

const STORAGE_KEY_TOKEN = "apcare_access_token";
const STORAGE_KEY_USER = "apcare_user_id";

// Explicit column list for children: NEVER selects pickup_pin or collection_pin
const CHILDREN_SAFE_SELECT = [
  "id",
  "setting_id",
  "first_name",
  "last_name",
  "date_of_birth",
  "room_id",
  "checked_in",
  "checked_in_at",
  "allergies",
  "funding_code",
  "eypp",
  "daf",
  "expected_days",
  "guardian_name",
  "guardian_phone",
  "emergency_contact",
  "authorised_collectors",
  "archived",
  "created_at",
].join(",");

const SLEEP_POSITIONS = ["Back", "Side", "Front – repositioned"];

const DOSE_UNITS = ["ml", "mg", "drops", "puffs", "tablets"];
const PRESCRIBER_ROLES = ["Doctor", "Dentist", "Nurse", "Pharmacist"];

const AGE_BAND_LABELS = {
  under2: "Under 2s",
  age2: "2-year-olds",
  age3plus: "3–4 years",
};

function parseDoseString(raw) {
  const match = String(raw || "")
    .trim()
    .match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/);
  if (!match) return { amount: null, unit: "" };
  return { amount: Number(match[1]), unit: match[2].toLowerCase() };
}

function isConsentExpired(consent) {
  if (!consent || !consent.validTo) return false;
  return consent.validTo < getLondonDateKey(new Date());
}

// ============================================================================
// DEV-ONLY PREVIEW FIXTURES (NEVER USED IN PRODUCTION)
// ============================================================================
const DEV_PREVIEW_FIXTURES = IS_DEV
  ? {
      setting: {
        id: "00000000-0000-4000-8000-000000000001",
        name: "Meadowbrook Nursery (Dev Preview)",
        urn: "EY-DEV-001",
        sleepCheckIntervalMinutes: 10,
      },
      rooms: [
        { id: "00000000-0000-4000-8000-000000000101", name: "Buttercups", ageBand: "under2", targetRatio: 3 },
        { id: "00000000-0000-4000-8000-000000000102", name: "Acorns", ageBand: "age2", targetRatio: 5 },
        { id: "00000000-0000-4000-8000-000000000103", name: "Oaks", ageBand: "age3plus", targetRatio: 8 },
      ],
      children: [
        {
          id: "00000000-0000-4000-8000-000000000201",
          firstName: "Arthur",
          lastName: "Pendleton",
          dob: "2024-03-12",
          roomId: "00000000-0000-4000-8000-000000000102",
          allergies: "Peanuts (EpiPen)",
          guardianName: "Claire Pendleton",
          guardianPhone: "07700 900123",
          emergencyContact: "David Pendleton (07700 900456)",
          authorisedCollectors: ["Claire Pendleton (Mum)", "David Pendleton (Dad)", "Margaret Pendleton (Gran)"],
          eypp: false,
          daf: false,
        },
        {
          id: "00000000-0000-4000-8000-000000000202",
          firstName: "Maya",
          lastName: "Patel",
          dob: "2023-07-24",
          roomId: "00000000-0000-4000-8000-000000000103",
          allergies: "",
          guardianName: "Priya Patel",
          guardianPhone: "07700 900789",
          emergencyContact: "Rohan Patel (07700 900321)",
          authorisedCollectors: ["Priya Patel (Mum)", "Rohan Patel (Dad)"],
          eypp: true,
          daf: false,
        },
        {
          id: "00000000-0000-4000-8000-000000000203",
          firstName: "Noah",
          lastName: "Okafor",
          dob: "2026-08-10",
          roomId: "00000000-0000-4000-8000-000000000101",
          allergies: "",
          guardianName: "Amara Okafor",
          guardianPhone: "07700 900654",
          emergencyContact: "Tobi Okafor (07700 900987)",
          authorisedCollectors: ["Amara Okafor (Mum)"],
          eypp: false,
          daf: false,
        },
      ],
      staff: [
        {
          id: "00000000-0000-4000-8000-000000000301",
          name: "Emma Lee",
          role: "Setting Manager & DSL",
          qualificationLevel: "Level 6 / EYTS",
          dateQualified: "2018-06-15",
          startDate: "2020-01-10",
          pfaExpiry: "2028-04-01",
          sgExpiry: "2027-09-01",
          hasQtsEypsEyts: true,
          dbsRef: "001928374655",
          status: "Cleared",
        },
        {
          id: "00000000-0000-4000-8000-000000000302",
          name: "Sophie Bennett",
          role: "Room Leader (Acorns)",
          qualificationLevel: "Level 3 EYE",
          dateQualified: "2021-07-01",
          startDate: "2022-03-01",
          pfaExpiry: "2027-11-15",
          sgExpiry: "2027-06-15",
          hasQtsEypsEyts: false,
          dbsRef: "001928374999",
          status: "Cleared",
        },
      ],
    }
  : null;

// ============================================================================
// UK DATE / TIME, AGE, RATIO & ERROR HELPERS
// ============================================================================
function formatUkDate(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

function formatUkTime(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function getLondonDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value || "1970";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${day}`;
}

function isSameLondonDay(isoTimestamp) {
  if (!isoTimestamp) return false;
  return getLondonDateKey(isoTimestamp) === getLondonDateKey(new Date());
}

function calculateAgeInMonths(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) months -= 1;
  return Math.max(0, months);
}

function formatChildAge(dobStr) {
  const months = calculateAgeInMonths(dobStr);
  if (months === null) return "Age unknown";
  if (months < 24) return `${months}m`;
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  return rem > 0 ? `${yrs}y ${rem}m` : `${yrs}y`;
}

function getAgeBandFromDob(dobStr) {
  const months = calculateAgeInMonths(dobStr);
  if (months === null) return "age2";
  if (months < 24) return "under2";
  if (months < 36) return "age2";
  return "age3plus";
}

function getRoomBandLabel(ageBand) {
  if (!ageBand) return "Mixed";
  return AGE_BAND_LABELS[ageBand] || ageBand;
}

function hasRealAllergy(allergies) {
  const cleaned = String(allergies || "").trim().toLowerCase();
  if (!cleaned) return false;
  return !["none", "none recorded", "no", "n/a", "nil", "none known"].includes(cleaned);
}

function evaluateStaffPfaEligibility(staffMember) {
  const todayKey = getLondonDateKey(new Date());
  const pfaValid = Boolean(staffMember.pfaExpiry && staffMember.pfaExpiry >= todayKey);
  const qualText = String(staffMember.qualificationLevel || "").toLowerCase();
  const isLevel2Or3 = qualText.includes("level 2") || qualText.includes("level 3") || qualText.includes("eye");
  const qualifiedAfterCutoff = Boolean(staffMember.dateQualified && staffMember.dateQualified > "2016-06-30");

  let within3MonthsOfStart = false;
  if (staffMember.startDate) {
    const start = new Date(staffMember.startDate);
    if (!Number.isNaN(start.getTime())) {
      const threeMonthsLater = new Date(start);
      threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
      within3MonthsOfStart = new Date() <= threeMonthsLater;
    }
  }

  if (isLevel2Or3 && qualifiedAfterCutoff && !pfaValid && !within3MonthsOfStart) {
    return {
      countsInRatio: false,
      pfaValid: false,
      warning: "Excluded from ratio: Level 2/3 post-30 Jun 2016 requires valid PFA",
    };
  }
  if (staffMember.pfaExpiry && !pfaValid) {
    return {
      countsInRatio: true,
      pfaValid: false,
      warning: `PFA expired ${formatUkDate(staffMember.pfaExpiry)}`,
    };
  }
  return { countsInRatio: true, pfaValid, warning: "" };
}

function calculateRequiredStaffForChildren(childrenList, hasTeacherInRoom) {
  if (!childrenList.length) return 0;
  let demand = 0;
  for (const child of childrenList) {
    const band = getAgeBandFromDob(child.dob);
    if (band === "under2") demand += 1 / 3;
    else if (band === "age2") demand += 1 / 5;
    else demand += hasTeacherInRoom ? 1 / 13 : 1 / 8;
  }
  return Math.ceil(demand - 1e-9);
}

function toPlainEnglishError(err, fallback) {
  if (err && err.isNetworkError) {
    return "No connection – not saved. Check Wi-Fi and try again.";
  }
  if (err && err.userMessage) {
    return err.userMessage;
  }
  return fallback || "Couldn't save – please try again. If it keeps happening, tell your manager.";
}

function isManagerOrDslRole(role) {
  return role === "setting_manager_dsl" || role === "site_owner";
}

function pluraliseChildren(count) {
  return `${count} ${count === 1 ? "child" : "children"}`;
}

// ============================================================================
// UI SUB-COMPONENTS (INLINE ERROR + LOADING SKELETON + FIXED TOAST)
// ============================================================================
function InlineError({ message }) {
  const ref = useRef(null);
  useEffect(() => {
    if (message && ref.current) {
      try {
        ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch {
        // ignore
      }
    }
  }, [message]);

  if (!message) return null;
  return (
    <div
      ref={ref}
      role="alert"
      className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 flex items-start gap-2"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
      <span>{message}</span>
    </div>
  );
}

function FloorLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading floor register">
      <div className="h-20 rounded-xl bg-stone-200/80" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-24 rounded-xl bg-stone-200/80" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-64 rounded-xl bg-stone-200/80" />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  // Auth & Session
  const [accessToken, setAccessToken] = useState(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY_TOKEN) || "";
    } catch {
      return "";
    }
  });
  const [authUserId, setAuthUserId] = useState(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY_USER) || "";
    } catch {
      return "";
    }
  });
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Current Tenant & User (empty in production until DB hydrates)
  const [currentUser, setCurrentUser] = useState({ id: "", name: "", role: "" });
  const [activeSetting, setActiveSetting] = useState({
    id: "",
    name: "",
    urn: "",
    sleepCheckIntervalMinutes: 10,
  });

  // Navigation & Global Search
  const [activeTab, setActiveTab] = useState("floor");
  const [searchQuery, setSearchQuery] = useState("");
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Fixed-position Toast (never shifts layout)
  const [toast, setToast] = useState(null); // { tone: 'success'|'error', message: string }
  const toastTimerRef = useRef(null);

  // Contextual inline errors keyed by action/form/row ID
  const [inlineErrors, setInlineErrors] = useState({});

  // Core Data State (strictly empty until real DB load or explicit dev preview)
  const [rooms, setRooms] = useState([]);
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [scrEntries, setScrEntries] = useState([]);
  const [childAttendance, setChildAttendance] = useState([]);
  const [staffAttendance, setStaffAttendance] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [sleepChecks, setSleepChecks] = useState([]);
  const [medConsents, setMedConsents] = useState([]);
  const [medLogs, setMedLogs] = useState([]);
  const [accidentReports, setAccidentReports] = useState([]);
  const [observations, setObservations] = useState([]);
  const [ilpPlans, setIlpPlans] = useState([]);
  const [messages, setMessages] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeRollCall, setActiveRollCall] = useState(null);
  const [rollCallEntries, setRollCallEntries] = useState([]);

  // Floor UI State
  const [showEnrolForm, setShowEnrolForm] = useState(false);
  const [enrolForm, setEnrolForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    roomId: "",
    allergies: "",
    guardianName: "",
    guardianPhone: "",
    initialPin: "",
  });
  const [enrolBusy, setEnrolBusy] = useState(false);

  // Child Sign-Out Inline Panel State
  const [signOutChildId, setSignOutChildId] = useState(null);
  const [signOutCollector, setSignOutCollector] = useState("");
  const [signOutPin, setSignOutPin] = useState("");
  const [signOutWithoutPin, setSignOutWithoutPin] = useState(false);
  const [signOutReason, setSignOutReason] = useState("");
  const [signOutBusy, setSignOutBusy] = useState(false);

  // Staff Quick Sign-In State
  const [staffRoomChoice, setStaffRoomChoice] = useState({});
  const [staffBusyId, setStaffBusyId] = useState(null);
  const [ratioSignInRoomId, setRatioSignInRoomId] = useState(null);

  // Sleep Check Modal State
  const [sleepCheckTarget, setSleepCheckTarget] = useState(null); // { sleepLog, child }
  const [sleepCheckForm, setSleepCheckForm] = useState({
    position: "Back",
    breathingNormal: true,
    adultInRoomConfirmed: false,
    cotEmptyConfirmed: false,
    notes: "",
  });
  const [sleepCheckBusy, setSleepCheckBusy] = useState(false);

  // Child & Staff Profile Modals
  const [profileChildId, setProfileChildId] = useState(null);
  const [profileStaffId, setProfileStaffId] = useState(null);
  const [newCollectorName, setNewCollectorName] = useState("");
  const [showPinResetForm, setShowPinResetForm] = useState(false);
  const [pinResetFirst, setPinResetFirst] = useState("");
  const [pinResetConfirm, setPinResetConfirm] = useState("");
  const [pinResetBusy, setPinResetBusy] = useState(false);

  // Secondary Tabs Form States
  const [marConsentForm, setMarConsentForm] = useState({
    childId: "",
    medicineName: "",
    doseAmount: "",
    doseUnit: "ml",
    minIntervalHours: "",
    doseTimes: "13:00",
    isPrescribed: false,
    prescriberRole: "",
    validFrom: getLondonDateKey(new Date()),
    validTo: "",
    signedByParent: "",
  });
  const [marConsentBusy, setMarConsentBusy] = useState(false);

  const [marDoseForm, setMarDoseForm] = useState({
    childId: "",
    consentId: "",
    doseAmount: "",
    doseUnit: "ml",
    witnessedBy: "",
  });
  const [marDoseBusy, setMarDoseBusy] = useState(false);

  const [accForm, setAccForm] = useState({
    childId: "",
    date: getLondonDateKey(new Date()),
    accidentTime: formatUkTime(new Date()),
    location: "",
    injurySummary: "",
    firstAidGiven: "",
    parentInformedDate: getLondonDateKey(new Date()),
    parentInformedTime: formatUkTime(new Date()),
    parentInformedBy: "",
  });
  const [accBusy, setAccBusy] = useState(false);

  const [obsForm, setObsForm] = useState({
    childId: "",
    area: "Communication & Language",
    notice: "",
    recognise: "",
    respond: "",
    reflect: "",
  });
  const [msgForm, setMsgForm] = useState({ childId: "", text: "" });
  const [portalChildId, setPortalChildId] = useState("");
  const [portalPinNew, setPortalPinNew] = useState("");
  const [portalPinConfirm, setPortalPinConfirm] = useState("");

  // ============================================================================
  // TOAST & INLINE ERROR HELPERS
  // ============================================================================
  const showToast = (tone, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast({ tone, message });
    if (tone === "success") {
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 4000);
    }
  };

  const setFieldError = (key, message) => {
    setInlineErrors((prev) => ({ ...prev, [key]: message }));
  };

  const clearFieldError = (key) => {
    setInlineErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // ============================================================================
  // SUPABASE REST / RPC CLIENT
  // ============================================================================
  const supabaseRequest = async (path, options = {}) => {
    if (!HAS_LIVE_SUPABASE || !accessToken) {
      return { ok: true, data: null, simulated: true };
    }
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    let response;
    try {
      response = await fetch(`${SUPABASE_URL}${path}`, {
        method: options.method || "GET",
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch (networkErr) {
      console.error("[AP Care] Network error:", path, networkErr);
      const err = new Error("Network failure");
      err.isNetworkError = true;
      throw err;
    }

    let payload = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    if (!response.ok) {
      console.error("[AP Care] HTTP error:", response.status, path, payload);
      const err = new Error(`HTTP ${response.status}`);
      err.status = response.status;
      err.details = payload;
      throw err;
    }
    return { ok: true, data: payload, status: response.status };
  };

  const writeAuditLog = async (category, actionDescription, legalBasis = "EYFS Statutory Framework") => {
    const entry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      category,
      actionDescription,
      actorName: currentUser.name || "Staff",
      legalBasis,
    };
    setAuditLogs((prev) => [entry, ...prev]);

    if (!HAS_LIVE_SUPABASE || !accessToken || !activeSetting.id) return;
    try {
      await supabaseRequest("/rest/v1/audit_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          actor_name: currentUser.name || "Staff",
          category,
          action_description: actionDescription,
          legal_basis: legalBasis,
          integrity_hash: `sha256-${Date.now().toString(36)}`,
        },
      });
    } catch (err) {
      console.error("[AP Care] Audit log write failed:", err);
    }
  };

  // ============================================================================
  // LIVE DATA HYDRATION
  // ============================================================================
  const loadTenantFromSupabase = async (tokenOverride, userIdOverride, silent = false) => {
    const token = tokenOverride || accessToken;
    const uid = userIdOverride || authUserId;
    if (!HAS_LIVE_SUPABASE || !token || !uid) return;

    if (!silent) setIsSyncing(true);
    try {
      const headers = {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      };

      const fetchJson = async (url) => {
        const res = await fetch(`${SUPABASE_URL}${url}`, { headers });
        if (!res.ok) {
          console.error("[AP Care] Hydration error:", res.status, url);
          return null;
        }
        return res.json();
      };

      // 1. Load Profile
      const profileRows = await fetchJson(`/rest/v1/profiles?id=eq.${uid}&select=id,setting_id,full_name,role`);
      const profile = Array.isArray(profileRows) ? profileRows[0] : null;
      if (!profile || !profile.setting_id) {
        throw new Error("Profile or setting not found");
      }

      const settingId = profile.setting_id;
      const userRole = profile.role || "floor_practitioner";
      setCurrentUser({
        id: profile.id,
        name: profile.full_name || "Staff Member",
        role: userRole,
      });

      // 2. Load Setting + Operational Tables in parallel
      const [
        settingRows,
        roomRows,
        childRows,
        scrRows,
        childAttRows,
        staffAttRows,
        sleepLogRows,
        sleepCheckRows,
        consentRows,
        medLogRows,
        accRows,
        obsRows,
        ilpRows,
        msgRows,
        auditRows,
        rollCallRows,
      ] = await Promise.all([
        fetchJson(`/rest/v1/settings?id=eq.${settingId}&select=id,name,regulator_urn,sleep_check_interval_minutes`),
        fetchJson(`/rest/v1/rooms?setting_id=eq.${settingId}&order=created_at.asc`),
        fetchJson(`/rest/v1/children?setting_id=eq.${settingId}&archived=eq.false&select=${CHILDREN_SAFE_SELECT}&order=first_name.asc`),
        fetchJson(`/rest/v1/scr_entries?setting_id=eq.${settingId}&order=name.asc`),
        fetchJson(`/rest/v1/child_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`),
        fetchJson(`/rest/v1/staff_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`),
        fetchJson(`/rest/v1/sleep_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/sleep_checks?setting_id=eq.${settingId}&order=checked_at.desc&limit=200`),
        fetchJson(`/rest/v1/medication_consents?setting_id=eq.${settingId}&order=created_at.desc`),
        fetchJson(`/rest/v1/medication_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/accident_reports?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/child_observations?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/ilp_plans?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/messages?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/audit_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`),
        fetchJson(`/rest/v1/roll_calls?setting_id=eq.${settingId}&ended_at=is.null&order=started_at.desc&limit=1`),
      ]);

      if (Array.isArray(settingRows) && settingRows[0]) {
        setActiveSetting({
          id: settingRows[0].id,
          name: settingRows[0].name || "Setting",
          urn: settingRows[0].regulator_urn || "",
          sleepCheckIntervalMinutes: Number(settingRows[0].sleep_check_interval_minutes) || 10,
        });
      }

      if (Array.isArray(roomRows)) {
        setRooms(
          roomRows.map((r) => ({
            id: r.id,
            name: r.name,
            ageBand: r.age_band,
            targetRatio: Number(r.target_ratio) || 5,
          }))
        );
      }

      if (Array.isArray(childRows)) {
        setChildrenRoster(
          childRows.map((c) => ({
            id: c.id,
            firstName: c.first_name,
            lastName: c.last_name,
            dob: c.date_of_birth,
            roomId: c.room_id,
            allergies: c.allergies || "",
            guardianName: c.guardian_name || "",
            guardianPhone: c.guardian_phone || "",
            emergencyContact: c.emergency_contact || "",
            authorisedCollectors: Array.isArray(c.authorised_collectors) ? c.authorised_collectors : [],
            eypp: Boolean(c.eypp),
            daf: Boolean(c.daf),
          }))
        );
      }

      if (Array.isArray(scrRows)) {
        setScrEntries(
          scrRows.map((s) => ({
            id: s.id,
            name: s.name || s.staff_name || "Staff Member",
            role: s.staff_role || s.role || "Practitioner",
            qualificationLevel: s.qualification_level || s.qualification || "",
            dateQualified: s.date_qualified || "",
            startDate: s.start_date || "",
            pfaExpiry: s.pfa_expiry || "",
            sgExpiry: s.sg_expiry || "",
            hasQtsEypsEyts: Boolean(s.has_qts_eyps_eyts),
            dbsRef: s.vetting_ref || s.dbs_ref || "",
            status: s.status || "Cleared",
          }))
        );
      }

      if (Array.isArray(childAttRows)) {
        setChildAttendance(
          childAttRows.map((a) => ({
            id: a.id,
            childId: a.child_id,
            roomId: a.room_id,
            signedInAt: a.signed_in_at,
            signedOutAt: a.signed_out_at,
            collectedBy: a.collected_by || "",
          }))
        );
      }

      if (Array.isArray(staffAttRows)) {
        setStaffAttendance(
          staffAttRows.map((a) => ({
            id: a.id,
            staffId: a.staff_id,
            roomId: a.room_id,
            signedInAt: a.signed_in_at,
            signedOutAt: a.signed_out_at,
          }))
        );
      }

      if (Array.isArray(sleepLogRows)) {
        setSleepLogs(
          sleepLogRows.map((s) => ({
            id: s.id,
            childId: s.child_id,
            childLabel: s.child_label || "",
            startedAt: s.started_at || s.created_at,
            lastCheckAt: s.last_check_at || s.started_at || s.created_at,
            endedAt: s.ended_at || null,
            isActive: s.is_active !== false && !s.ended_at,
            position: s.position || s.sleep_position || "Back",
          }))
        );
      }

      if (Array.isArray(sleepCheckRows)) {
        setSleepChecks(
          sleepCheckRows.map((c) => ({
            id: c.id,
            sleepLogId: c.sleep_log_id,
            checkedAt: c.checked_at,
            position: c.position,
            breathingNormal: c.breathing_normal,
            adultInRoomConfirmed: c.adult_in_room_confirmed,
            cotEmptyConfirmed: c.cot_empty_confirmed,
            notes: c.notes || "",
          }))
        );
      }

      if (Array.isArray(consentRows)) {
        setMedConsents(
          consentRows.map((c) => {
            const parsed = parseDoseString(c.authorised_dose);
            const doseAmount = c.dose_amount != null ? Number(c.dose_amount) : parsed.amount;
            const doseUnit = (c.dose_unit || parsed.unit || "ml").toLowerCase();
            return {
              id: c.id,
              childId: c.child_id,
              medicineName: c.medicine_name,
              authorisedDose:
                c.authorised_dose || (doseAmount != null ? `${doseAmount} ${doseUnit}` : ""),
              doseAmount,
              doseUnit,
              minIntervalHours: c.min_interval_hours != null ? Number(c.min_interval_hours) : null,
              isPrescribed: Boolean(c.is_prescribed),
              prescriberRole: c.prescriber_role || "",
              validFrom: c.valid_from || "",
              validTo: c.valid_to || "",
              doseTimes: Array.isArray(c.dose_times) ? c.dose_times : [],
              signedByParent: c.signed_by_parent || "",
            };
          })
        );
      }

      if (Array.isArray(medLogRows)) {
        setMedLogs(
          medLogRows.map((m) => {
            const parsed = parseDoseString(m.dosage || m.dose_given);
            const doseAmount = m.dose_amount != null ? Number(m.dose_amount) : parsed.amount;
            const doseUnit = (m.dose_unit || parsed.unit || "").toLowerCase();
            return {
              id: m.id,
              childId: m.child_id,
              childLabel: m.child_label || "",
              consentId: m.consent_id || "",
              medicineName: m.medication_name || m.medicine_name || "",
              doseGiven: m.dosage || m.dose_given || (doseAmount != null ? `${doseAmount} ${doseUnit}` : ""),
              doseAmount,
              doseUnit,
              timeGiven: m.time_given || formatUkTime(m.created_at),
              administeredBy: m.administered_by || "",
              createdAt: m.created_at,
            };
          })
        );
      }

      if (Array.isArray(accRows)) setAccidentReports(accRows);
      if (Array.isArray(obsRows)) setObservations(obsRows);
      if (Array.isArray(ilpRows)) setIlpPlans(ilpRows);
      if (Array.isArray(msgRows)) setMessages(msgRows);
      if (Array.isArray(auditRows)) {
        setAuditLogs(
          auditRows.map((a) => ({
            id: a.id,
            timestamp: a.created_at || a.timestamp,
            category: a.category,
            actionDescription: a.action_description || a.action || "",
            actorName: a.actor_name || a.actor || "Staff",
            legalBasis: a.legal_basis || "",
          }))
        );
      }

      if (Array.isArray(rollCallRows) && rollCallRows[0]) {
        const rc = rollCallRows[0];
        setActiveRollCall(rc);
        const entryRows = await fetchJson(`/rest/v1/roll_call_entries?roll_call_id=eq.${rc.id}`);
        if (Array.isArray(entryRows)) setRollCallEntries(entryRows);
      } else {
        setActiveRollCall(null);
        setRollCallEntries([]);
      }
    } catch (err) {
      console.error("[AP Care] Initial load failed:", err);
      if (!silent) {
        showToast("error", toPlainEnglishError(err, "Couldn't load setting data – please refresh and try again."));
      }
    } finally {
      setIsInitialLoading(false);
      setIsSyncing(false);
    }
  };

  // Boot hydration when token exists
  useEffect(() => {
    if (accessToken && authUserId && HAS_LIVE_SUPABASE) {
      setIsInitialLoading(true);
      loadTenantFromSupabase(accessToken, authUserId, false);
    }
  }, [accessToken, authUserId]);

  // 60s alert countdown timer (Floor data syncs via Supabase Realtime below)
  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Supabase Realtime subscription for live Floor tables (with fallback refresh)
  useEffect(() => {
    if (!accessToken || !authUserId || !HAS_LIVE_SUPABASE || !activeSetting.id) {
      return undefined;
    }

    let socket = null;
    let reconnectTimer = null;
    let closedByCleanup = false;
    const realtimeTables = new Set([
      "child_attendance",
      "staff_attendance",
      "sleep_logs",
      "sleep_checks",
      "medication_logs",
      "roll_call_entries",
    ]);

    const connectRealtime = () => {
      if (closedByCleanup || typeof WebSocket === "undefined") return;
      try {
        const wsBase = SUPABASE_URL.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
        const wsUrl = `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(
          SUPABASE_ANON_KEY
        )}&vsn=1.0.0`;
        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          if (!socket || socket.readyState !== WebSocket.OPEN) return;
          socket.send(
            JSON.stringify({
              topic: `realtime:apcare-floor-${activeSetting.id}`,
              event: "phx_join",
              payload: {
                config: {
                  broadcast: { ack: false, self: false },
                  presence: { key: authUserId },
                  postgres_changes: Array.from(realtimeTables).map((table) => ({
                    event: "*",
                    schema: "public",
                    table,
                  })),
                },
                access_token: accessToken,
              },
              ref: "1",
            })
          );
        };

        socket.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            const tableName = msg?.payload?.data?.table || msg?.payload?.table;
            if (msg?.event === "postgres_changes" && realtimeTables.has(tableName)) {
              loadTenantFromSupabase(accessToken, authUserId, true);
            }
          } catch {
            // Ignore heartbeat or non-JSON frames
          }
        };

        socket.onclose = () => {
          if (!closedByCleanup) {
            reconnectTimer = setTimeout(connectRealtime, 5000);
          }
        };

        socket.onerror = () => {
          // Handled cleanly via onclose fallback timer
        };
      } catch (err) {
        console.error("[AP Care] Realtime connection error:", err);
      }
    };

    connectRealtime();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket) {
        try {
          socket.close();
        } catch {
          // ignore
        }
      }
    };
  }, [accessToken, authUserId, activeSetting.id]);

  // Warn before unloading with unsaved form text
  useEffect(() => {
    const hasUnsaved = Boolean(
      enrolForm.firstName.trim() ||
        enrolForm.lastName.trim() ||
        obsForm.notice.trim() ||
        accForm.injurySummary.trim() ||
        msgForm.text.trim()
    );
    if (!hasUnsaved) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enrolForm.firstName, enrolForm.lastName, obsForm.notice, accForm.injurySummary, msgForm.text]);

  // ============================================================================
  // AUTH HANDLERS (REAL LOGIN, DEV PREVIEW, REAL LOGOUT ON LOCK)
  // ============================================================================
  const handleLiveSignIn = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!HAS_LIVE_SUPABASE) {
      setLoginError("Live Supabase environment variables are not configured.");
      return;
    }
    setLoginBusy(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        setLoginError(data.error_description || data.msg || "Invalid email or password.");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY_TOKEN, data.access_token);
      window.sessionStorage.setItem(STORAGE_KEY_USER, data.user.id);
      setIsInitialLoading(true);
      setAccessToken(data.access_token);
      setAuthUserId(data.user.id);
      setLoginPassword("");
    } catch (err) {
      console.error("[AP Care] Sign-in error:", err);
      setLoginError("No connection – could not sign in. Check Wi-Fi and try again.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleEnterDevPreview = (role = "setting_manager_dsl") => {
    if (!IS_DEV || !DEV_PREVIEW_FIXTURES) return;
    setIsPreviewMode(true);
    setActiveSetting(DEV_PREVIEW_FIXTURES.setting);
    setRooms(DEV_PREVIEW_FIXTURES.rooms);
    setChildrenRoster(DEV_PREVIEW_FIXTURES.children);
    setScrEntries(DEV_PREVIEW_FIXTURES.staff);
    setCurrentUser({
      id: "dev-user-1",
      name: role === "guardian" ? "Claire Pendleton" : "Emma Lee",
      role,
    });
    setChildAttendance([
      {
        id: "dev-att-1",
        childId: DEV_PREVIEW_FIXTURES.children[0].id,
        roomId: DEV_PREVIEW_FIXTURES.children[0].roomId,
        signedInAt: new Date(Date.now() - 45 * 60000).toISOString(),
        signedOutAt: null,
        collectedBy: "",
      },
    ]);
    setStaffAttendance([]);
    setActiveTab(role === "guardian" ? "portal" : "floor");
    setPortalChildId(DEV_PREVIEW_FIXTURES.children[0].id);
  };

  const handleLockAndSignOut = async () => {
    if (HAS_LIVE_SUPABASE && accessToken) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch (err) {
        console.error("[AP Care] Logout request error:", err);
      }
    }
    try {
      window.sessionStorage.removeItem(STORAGE_KEY_TOKEN);
      window.sessionStorage.removeItem(STORAGE_KEY_USER);
    } catch {
      // ignore
    }
    setAccessToken("");
    setAuthUserId("");
    setIsPreviewMode(false);
    setCurrentUser({ id: "", name: "", role: "" });
    setActiveSetting({ id: "", name: "", urn: "", sleepCheckIntervalMinutes: 10 });
    setRooms([]);
    setChildrenRoster([]);
    setScrEntries([]);
    setChildAttendance([]);
    setStaffAttendance([]);
    setSleepLogs([]);
    setSleepChecks([]);
    setActiveRollCall(null);
    setRollCallEntries([]);
    setToast(null);
    setInlineErrors({});
  };

  // ============================================================================
  // DERIVED FLOOR STATE (TODAY IN EUROPE/LONDON)
  // ============================================================================
  const activeChildAttendanceByChild = useMemo(() => {
    const map = new Map();
    for (const row of childAttendance) {
      if (!row.signedOutAt && isSameLondonDay(row.signedInAt) && !map.has(row.childId)) {
        map.set(row.childId, row);
      }
    }
    return map;
  }, [childAttendance]);

  const activeStaffAttendanceByStaff = useMemo(() => {
    const map = new Map();
    for (const row of staffAttendance) {
      if (!row.signedOutAt && isSameLondonDay(row.signedInAt) && !map.has(row.staffId)) {
        map.set(row.staffId, row);
      }
    }
    return map;
  }, [staffAttendance]);

  const activeSleepByChild = useMemo(() => {
    const map = new Map();
    for (const s of sleepLogs) {
      if (s.isActive && !s.endedAt && !map.has(s.childId)) {
        map.set(s.childId, s);
      }
    }
    return map;
  }, [sleepLogs]);

  const filteredChildren = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return childrenRoster;
    return childrenRoster.filter((c) => `${c.firstName} ${c.lastName}`.toLowerCase().includes(q));
  }, [childrenRoster, searchQuery]);

  const signedInChildren = useMemo(
    () => childrenRoster.filter((c) => activeChildAttendanceByChild.has(c.id)),
    [childrenRoster, activeChildAttendanceByChild]
  );

  const signedInStaffCount = activeStaffAttendanceByStaff.size;
  const asleepCount = activeSleepByChild.size;
  const allergyInCount = useMemo(
    () => signedInChildren.filter((c) => hasRealAllergy(c.allergies)).length,
    [signedInChildren]
  );

  // Room ratio status + "Needs attention now" alerts
  const roomSummaries = useMemo(() => {
    return rooms.map((room) => {
      const childrenInRoom = childrenRoster.filter(
        (c) => c.roomId === room.id && activeChildAttendanceByChild.has(c.id)
      );
      const staffInRoom = scrEntries.filter((s) => activeStaffAttendanceByStaff.get(s.id)?.roomId === room.id);
      const qualifiedStaffInRoom = staffInRoom.filter((s) => evaluateStaffPfaEligibility(s).countsInRatio);
      const hasTeacher = qualifiedStaffInRoom.some((s) => s.hasQtsEypsEyts);
      const requiredStaff = calculateRequiredStaffForChildren(childrenInRoom, hasTeacher);
      const shortfall = Math.max(0, requiredStaff - qualifiedStaffInRoom.length);
      return {
        room,
        childrenInRoom,
        staffInRoom,
        qualifiedStaffInRoom,
        requiredStaff,
        shortfall,
      };
    });
  }, [rooms, childrenRoster, scrEntries, activeChildAttendanceByChild, activeStaffAttendanceByStaff]);

  const safetyAlerts = useMemo(() => {
    const alerts = [];
    const intervalMins = activeSetting.sleepCheckIntervalMinutes || 10;

    // 1. Ratio alerts (#B42318)
    for (const rs of roomSummaries) {
      if (rs.shortfall > 0) {
        alerts.push({
          id: `ratio-${rs.room.id}`,
          type: "ratio",
          roomId: rs.room.id,
          title: `${rs.room.name}: needs ${rs.shortfall} more staff`,
          detail: `${pluraliseChildren(rs.childrenInRoom.length)} in · ${rs.qualifiedStaffInRoom.length} of ${rs.requiredStaff} required`,
        });
      }
    }

    // 2. Safer sleep alerts (#B54708)
    for (const [childId, sleep] of activeSleepByChild.entries()) {
      const child = childrenRoster.find((c) => c.id === childId);
      if (!child) continue;
      const lastCheckMs = new Date(sleep.lastCheckAt || sleep.startedAt).getTime();
      const minsSince = Math.floor((nowTick - lastCheckMs) / 60000);
      const minsUntilDue = intervalMins - minsSince;
      if (minsUntilDue <= 5) {
        alerts.push({
          id: `sleep-${sleep.id}`,
          type: "sleep",
          sleep,
          child,
          title:
            minsUntilDue <= 0
              ? `Sleep check overdue: ${child.firstName} ${child.lastName}`
              : `Sleep check due in ${minsUntilDue}m: ${child.firstName} ${child.lastName}`,
          detail: `Last checked ${formatUkTime(sleep.lastCheckAt || sleep.startedAt)}`,
        });
      }
    }
    // 3. Medicine alerts (#1D4ED8) — only for active (non-expired) consents
    const nowTime = formatUkTime(new Date(nowTick));
    for (const consent of medConsents) {
      if (isConsentExpired(consent)) continue;
      if (!activeChildAttendanceByChild.has(consent.childId)) continue;
      const child = childrenRoster.find((c) => c.id === consent.childId);
      if (!child) continue;
      const givenToday = medLogs.some(
        (m) => m.childId === consent.childId && m.medicineName === consent.medicineName && isSameLondonDay(m.createdAt)
      );
      if (givenToday) continue;
      const times = Array.isArray(consent.doseTimes) ? consent.doseTimes : [];
      const dueTime = times.find((t) => typeof t === "string" && t <= nowTime) || times[0];
      if (dueTime) {
        alerts.push({
          id: `med-${consent.id}`,
          type: "medicine",
          consent,
          child,
          title: `Medicine due (${dueTime}): ${child.firstName} ${child.lastName}`,
          detail: `${consent.medicineName} · ${consent.authorisedDose}`,
        });
      }
    }

    return alerts;
  }, [
    roomSummaries,
    activeSleepByChild,
    childrenRoster,
    activeSetting.sleepCheckIntervalMinutes,
    nowTick,
    medConsents,
    medLogs,
    activeChildAttendanceByChild,
  ]);

  // ============================================================================
  // FLOOR ACTIONS (2XX-CONFIRMED, CONTEXTUAL ERRORS, NO TEMP CLIENT IDS IN PROD)
  // ============================================================================
  const handleSignInChild = async (child) => {
    const errKey = `child-${child.id}`;
    clearFieldError(errKey);
    if (!rooms.length || !child.roomId) {
      setFieldError(errKey, "Assign this child to a room before signing in.");
      return;
    }
    const nowIso = new Date().toISOString();
    try {
      const res = await supabaseRequest("/rest/v1/child_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          child_id: child.id,
          room_id: child.roomId,
          signed_in_at: nowIso,
          signed_in_by: currentUser.id || null,
        },
      });
      // Dual-write children.checked_in during soak window
      await supabaseRequest(`/rest/v1/children?id=eq.${child.id}`, {
        method: "PATCH",
        body: { checked_in: true, checked_in_at: formatUkTime(nowIso) },
      });

      const created = Array.isArray(res.data) ? res.data[0] : null;
      const rowId = created?.id || `dev-att-${Date.now()}`;
      setChildAttendance((prev) => [
        { id: rowId, childId: child.id, roomId: child.roomId, signedInAt: nowIso, signedOutAt: null, collectedBy: "" },
        ...prev,
      ]);
      await writeAuditLog("Attendance", `Signed in ${child.firstName} ${child.lastName}`);
      showToast("success", `${child.firstName} signed in at ${formatUkTime(nowIso)}.`);
    } catch (err) {
      setFieldError(errKey, toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    }
  };

  const openSignOutPanel = (child) => {
    setSignOutChildId(child.id);
    setSignOutCollector(child.authorisedCollectors?.[0] || child.guardianName || "");
    setSignOutPin("");
    setSignOutWithoutPin(false);
    setSignOutReason("");
    clearFieldError(`signout-${child.id}`);
  };

  const handleConfirmSignOut = async (child) => {
    const errKey = `signout-${child.id}`;
    clearFieldError(errKey);
    const activeRow = activeChildAttendanceByChild.get(child.id);
    if (!activeRow) return;

    if (!signOutCollector.trim()) {
      setFieldError(errKey, "Please select an authorised collector.");
      return;
    }

    const canBypass = isManagerOrDslRole(currentUser.role);
    if (signOutWithoutPin) {
      if (!canBypass) {
        setFieldError(errKey, "Only a manager or DSL can release without a PIN.");
        return;
      }
      if (signOutReason.trim().length < 10) {
        setFieldError(errKey, "Please enter a written reason (at least 10 characters).");
        return;
      }
    } else if (!/^\d{4}$/.test(signOutPin)) {
      setFieldError(errKey, "Enter a 4-digit Collection PIN.");
      return;
    }

    setSignOutBusy(true);
    try {
      if (!signOutWithoutPin && HAS_LIVE_SUPABASE && accessToken) {
        const verifyRes = await supabaseRequest("/rest/v1/rpc/verify_child_collection_pin", {
          method: "POST",
          body: { p_child_id: child.id, p_pin: signOutPin },
        });
        const result = verifyRes.data || {};
        if (!result.ok) {
          setFieldError(errKey, result.reason || "Incorrect 4-digit Collection PIN.");
          setSignOutBusy(false);
          return;
        }
      }

      const nowIso = new Date().toISOString();
      await supabaseRequest(`/rest/v1/child_attendance?id=eq.${activeRow.id}`, {
        method: "PATCH",
        body: {
          signed_out_at: nowIso,
          signed_out_by: currentUser.id || null,
          collected_by: signOutCollector.trim(),
        },
      });
      await supabaseRequest(`/rest/v1/children?id=eq.${child.id}`, {
        method: "PATCH",
        body: { checked_in: false, checked_in_at: null },
      });

      setChildAttendance((prev) =>
        prev.map((row) =>
          row.id === activeRow.id ? { ...row, signedOutAt: nowIso, collectedBy: signOutCollector.trim() } : row
        )
      );

      if (signOutWithoutPin) {
        await writeAuditLog(
          "Collection (No PIN)",
          `Manager/DSL released ${child.firstName} ${child.lastName} without PIN to ${signOutCollector.trim()}. Reason: ${signOutReason.trim()}`
        );
      } else {
        await writeAuditLog(
          "Attendance",
          `Signed out ${child.firstName} ${child.lastName} (collected by ${signOutCollector.trim()})`
        );
      }

      setSignOutChildId(null);
      setSignOutPin("");
      setSignOutReason("");
      showToast("success", `${child.firstName} signed out to ${signOutCollector.trim()}.`);
    } catch (err) {
      setFieldError(errKey, toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setSignOutBusy(false);
    }
  };

  const handleEnrolChild = async (e) => {
    e.preventDefault();
    clearFieldError("enrol-form");
    if (!rooms.length) {
      setFieldError("enrol-form", "No rooms set up yet – add rooms in Settings before enrolling a child.");
      return;
    }
    if (!enrolForm.firstName.trim() || !enrolForm.lastName.trim() || !enrolForm.dob || !enrolForm.roomId) {
      setFieldError("enrol-form", "Please enter first name, last name, date of birth, and room.");
      return;
    }
    if (!/^\d{4}$/.test(enrolForm.initialPin)) {
      setFieldError("enrol-form", "Please set a 4-digit Collection PIN.");
      return;
    }

    setEnrolBusy(true);
    try {
      const collectors = enrolForm.guardianName.trim() ? [enrolForm.guardianName.trim()] : [];
      const res = await supabaseRequest("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          first_name: enrolForm.firstName.trim(),
          last_name: enrolForm.lastName.trim(),
          date_of_birth: enrolForm.dob,
          room_id: enrolForm.roomId,
          allergies: enrolForm.allergies.trim() || null,
          guardian_name: enrolForm.guardianName.trim() || null,
          guardian_phone: enrolForm.guardianPhone.trim() || null,
          authorised_collectors: collectors,
          checked_in: false,
          archived: false,
        },
      });
      const created = Array.isArray(res.data) ? res.data[0] : null;
      const newChildId = created?.id || `dev-child-${Date.now()}`;

      if (HAS_LIVE_SUPABASE && accessToken && created?.id) {
        await supabaseRequest("/rest/v1/rpc/set_child_collection_pin", {
          method: "POST",
          body: { p_child_id: created.id, p_pin: enrolForm.initialPin },
        });
      }

      setChildrenRoster((prev) => [
        ...prev,
        {
          id: newChildId,
          firstName: enrolForm.firstName.trim(),
          lastName: enrolForm.lastName.trim(),
          dob: enrolForm.dob,
          roomId: enrolForm.roomId,
          allergies: enrolForm.allergies.trim(),
          guardianName: enrolForm.guardianName.trim(),
          guardianPhone: enrolForm.guardianPhone.trim(),
          emergencyContact: "",
          authorisedCollectors: collectors,
          eypp: false,
          daf: false,
        },
      ]);

      await writeAuditLog("Enrolment", `Enrolled ${enrolForm.firstName.trim()} ${enrolForm.lastName.trim()}`);
      setEnrolForm({
        firstName: "",
        lastName: "",
        dob: "",
        roomId: rooms[0]?.id || "",
        allergies: "",
        guardianName: "",
        guardianPhone: "",
        initialPin: "",
      });
      setShowEnrolForm(false);
      showToast("success", "Child enrolled and Collection PIN saved.");
    } catch (err) {
      setFieldError("enrol-form", toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setEnrolBusy(false);
    }
  };

  // Staff Sign-In / Move / Sign-Out
  const handleStaffSignIn = async (staff, targetRoomId) => {
    const errKey = `staff-${staff.id}`;
    clearFieldError(errKey);
    const roomId = targetRoomId || staffRoomChoice[staff.id] || rooms[0]?.id;
    if (!roomId) {
      setFieldError(errKey, "No rooms set up yet – add rooms in Settings.");
      return;
    }
    setStaffBusyId(staff.id);
    const nowIso = new Date().toISOString();
    try {
      const existing = activeStaffAttendanceByStaff.get(staff.id);
      if (existing) {
        await supabaseRequest(`/rest/v1/staff_attendance?id=eq.${existing.id}`, {
          method: "PATCH",
          body: { signed_out_at: nowIso },
        });
      }
      const res = await supabaseRequest("/rest/v1/staff_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          staff_id: staff.id,
          room_id: roomId,
          signed_in_at: nowIso,
        },
      });
      const created = Array.isArray(res.data) ? res.data[0] : null;
      const newRow = {
        id: created?.id || `dev-staff-att-${Date.now()}`,
        staffId: staff.id,
        roomId,
        signedInAt: nowIso,
        signedOutAt: null,
      };
      setStaffAttendance((prev) => [
        newRow,
        ...prev.map((r) => (existing && r.id === existing.id ? { ...r, signedOutAt: nowIso } : r)),
      ]);
      const roomName = rooms.find((r) => r.id === roomId)?.name || "room";
      await writeAuditLog("Staff Floor", `${existing ? "Moved" : "Signed in"} ${staff.name} to ${roomName}`);
      setRatioSignInRoomId(null);
      showToast("success", `${staff.name} signed in to ${roomName}.`);
    } catch (err) {
      setFieldError(errKey, toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setStaffBusyId(null);
    }
  };

  const handleStaffSignOut = async (staff) => {
    const errKey = `staff-${staff.id}`;
    clearFieldError(errKey);
    const existing = activeStaffAttendanceByStaff.get(staff.id);
    if (!existing) return;
    setStaffBusyId(staff.id);
    const nowIso = new Date().toISOString();
    try {
      await supabaseRequest(`/rest/v1/staff_attendance?id=eq.${existing.id}`, {
        method: "PATCH",
        body: { signed_out_at: nowIso },
      });
      setStaffAttendance((prev) => prev.map((r) => (r.id === existing.id ? { ...r, signedOutAt: nowIso } : r)));
      await writeAuditLog("Staff Floor", `Signed out ${staff.name} from the floor`);
      showToast("success", `${staff.name} signed out.`);
    } catch (err) {
      setFieldError(errKey, toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setStaffBusyId(null);
    }
  };

  // Safer Sleep: Start, Check (Sept 2026 rules), Wake Up
  const handleStartSleep = async (child) => {
    const errKey = `child-${child.id}`;
    clearFieldError(errKey);
    const nowIso = new Date().toISOString();
    try {
      const res = await supabaseRequest("/rest/v1/sleep_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: `${child.firstName} ${child.lastName}`,
          cot_identifier: "Assigned Cot",
          sleep_position: "Back",
          last_check_summary: `Started ${formatUkTime(nowIso)}`,
          started_at: nowIso,
          last_check_at: nowIso,
          is_active: true,
          staff_name: currentUser.name || "Staff",
        },
      });
      const created = Array.isArray(res.data) ? res.data[0] : null;
      setSleepLogs((prev) => [
        {
          id: created?.id || `dev-sleep-${Date.now()}`,
          childId: child.id,
          childLabel: `${child.firstName} ${child.lastName}`,
          startedAt: nowIso,
          lastCheckAt: nowIso,
          endedAt: null,
          isActive: true,
          position: "Back",
        },
        ...prev,
      ]);
      await writeAuditLog("Safer Sleep", `Started sleep session for ${child.firstName} ${child.lastName}`);
      showToast("success", `Sleep session started for ${child.firstName}.`);
    } catch (err) {
      setFieldError(errKey, toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    }
  };

  const openSleepCheckModal = (sleepLog, child) => {
    setSleepCheckTarget({ sleepLog, child });
    setSleepCheckForm({
      position: "Back",
      breathingNormal: true,
      adultInRoomConfirmed: false, // Always unchecked by default
      cotEmptyConfirmed: false,
      notes: "",
    });
    clearFieldError("sleep-check-modal");
  };

  const handleSubmitSleepCheck = async (e) => {
    e.preventDefault();
    if (!sleepCheckTarget) return;
    clearFieldError("sleep-check-modal");

    const { sleepLog, child } = sleepCheckTarget;
    const ageMonths = calculateAgeInMonths(child.dob);
    const isUnder6m = ageMonths !== null && ageMonths < 6;
    const isUnder12m = ageMonths !== null && ageMonths <= 12;

    if (isUnder6m && !sleepCheckForm.adultInRoomConfirmed) {
      setFieldError("sleep-check-modal", "EYFS Sept 2026: confirm an adult remained in the room (under 6 months).");
      return;
    }
    if (isUnder12m && !sleepCheckForm.cotEmptyConfirmed) {
      setFieldError("sleep-check-modal", "EYFS Sept 2026: confirm the cot is clear and empty (12 months and under).");
      return;
    }

    setSleepCheckBusy(true);
    const nowIso = new Date().toISOString();
    try {
      const res = await supabaseRequest("/rest/v1/sleep_checks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          sleep_log_id: sleepLog.id,
          checked_at: nowIso,
          checked_by: currentUser.id || null,
          position: sleepCheckForm.position,
          breathing_normal: sleepCheckForm.breathingNormal,
          adult_in_room_confirmed: isUnder6m ? sleepCheckForm.adultInRoomConfirmed : null,
          cot_empty_confirmed: isUnder12m ? sleepCheckForm.cotEmptyConfirmed : null,
          notes: sleepCheckForm.notes.trim() || null,
        },
      });
      await supabaseRequest(`/rest/v1/sleep_logs?id=eq.${sleepLog.id}`, {
        method: "PATCH",
        body: {
          last_check_at: nowIso,
          position: sleepCheckForm.position,
          last_check_summary: `${sleepCheckForm.position} · ${formatUkTime(nowIso)}`,
        },
      });

      const created = Array.isArray(res.data) ? res.data[0] : null;
      setSleepChecks((prev) => [
        {
          id: created?.id || `dev-chk-${Date.now()}`,
          sleepLogId: sleepLog.id,
          checkedAt: nowIso,
          position: sleepCheckForm.position,
          breathingNormal: sleepCheckForm.breathingNormal,
          notes: sleepCheckForm.notes.trim(),
        },
        ...prev,
      ]);
      setSleepLogs((prev) =>
        prev.map((s) => (s.id === sleepLog.id ? { ...s, lastCheckAt: nowIso, position: sleepCheckForm.position } : s))
      );

      await writeAuditLog("Safer Sleep", `Logged sleep check for ${child.firstName} ${child.lastName} (${sleepCheckForm.position})`);
      setSleepCheckTarget(null);
      showToast("success", `Sleep check saved for ${child.firstName}.`);
    } catch (err) {
      setFieldError("sleep-check-modal", toPlainEnglishError(err));
    } finally {
      setSleepCheckBusy(false);
    }
  };

  const handleEndSleep = async (sleepLog, child) => {
    const nowIso = new Date().toISOString();
    try {
      await supabaseRequest(`/rest/v1/sleep_logs?id=eq.${sleepLog.id}`, {
        method: "PATCH",
        body: { ended_at: nowIso, is_active: false },
      });
      setSleepLogs((prev) => prev.map((s) => (s.id === sleepLog.id ? { ...s, endedAt: nowIso, isActive: false } : s)));
      await writeAuditLog("Safer Sleep", `Ended sleep session for ${child.firstName} ${child.lastName}`);
      showToast("success", `${child.firstName} marked awake.`);
    } catch (err) {
      showToast("error", toPlainEnglishError(err));
    }
  };

  // Fire Roll Call
  const handleStartRollCall = async () => {
    const nowIso = new Date().toISOString();
    try {
      const res = await supabaseRequest("/rest/v1/roll_calls", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          started_at: nowIso,
          started_by: currentUser.id || null,
          is_drill: true,
        },
      });
      const rc = (Array.isArray(res.data) ? res.data[0] : null) || {
        id: `dev-rc-${Date.now()}`,
        started_at: nowIso,
        ended_at: null,
      };
      const snapshotRows = signedInChildren.map((c) => ({
        roll_call_id: rc.id,
        child_id: c.id,
        accounted_at: null,
      }));
      if (snapshotRows.length > 0 && HAS_LIVE_SUPABASE && accessToken) {
        await supabaseRequest("/rest/v1/roll_call_entries", {
          method: "POST",
          body: snapshotRows,
        });
      }
      setActiveRollCall(rc);
      setRollCallEntries(snapshotRows);
      await writeAuditLog("Fire Roll Call", `Started fire roll call (${snapshotRows.length} children signed in)`);
      showToast("success", "Fire roll call started.");
    } catch (err) {
      showToast("error", toPlainEnglishError(err));
    }
  };

  const handleToggleRollCallChild = async (childId) => {
    if (!activeRollCall) return;
    const existing = rollCallEntries.find((e) => e.child_id === childId);
    const nextAccountedAt = existing?.accounted_at ? null : new Date().toISOString();
    try {
      await supabaseRequest(
        `/rest/v1/roll_call_entries?roll_call_id=eq.${activeRollCall.id}&child_id=eq.${childId}`,
        {
          method: "PATCH",
          body: { accounted_at: nextAccountedAt },
        }
      );
      setRollCallEntries((prev) =>
        prev.map((e) => (e.child_id === childId ? { ...e, accounted_at: nextAccountedAt } : e))
      );
    } catch (err) {
      showToast("error", toPlainEnglishError(err));
    }
  };

  const handleEndRollCall = async () => {
    if (!activeRollCall) return;
    const nowIso = new Date().toISOString();
    const accountedCount = rollCallEntries.filter((e) => Boolean(e.accounted_at)).length;
    try {
      await supabaseRequest(`/rest/v1/roll_calls?id=eq.${activeRollCall.id}`, {
        method: "PATCH",
        body: { ended_at: nowIso },
      });
      await writeAuditLog(
        "Fire Roll Call",
        `Ended fire roll call (${accountedCount} of ${rollCallEntries.length} children accounted for)`
      );
      setActiveRollCall(null);
      setRollCallEntries([]);
      showToast("success", "Fire roll call completed and logged.");
    } catch (err) {
      showToast("error", toPlainEnglishError(err));
    }
  };

  // Manager / DSL PIN Reset in Child Profile
  const handleManagerResetPin = async (e, child) => {
    e.preventDefault();
    clearFieldError("pin-reset");
    if (!/^\d{4}$/.test(pinResetFirst)) {
      setFieldError("pin-reset", "PIN must be exactly 4 digits.");
      return;
    }
    if (pinResetFirst !== pinResetConfirm) {
      setFieldError("pin-reset", "The two PINs do not match.");
      return;
    }
    setPinResetBusy(true);
    try {
      await supabaseRequest("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: { p_child_id: child.id, p_pin: pinResetFirst },
      });
      await writeAuditLog("Security", `Manager/DSL set or reset Collection PIN for ${child.firstName} ${child.lastName}`);
      setPinResetFirst("");
      setPinResetConfirm("");
      setShowPinResetForm(false);
      showToast("success", `Collection PIN updated for ${child.firstName}.`);
    } catch (err) {
      setFieldError("pin-reset", toPlainEnglishError(err));
    } finally {
      setPinResetBusy(false);
    }
  };

  const handleAddAuthorisedCollector = async (child) => {
    const name = newCollectorName.trim();
    if (!name) return;
    const updated = [...(child.authorisedCollectors || []), name];
    try {
      await supabaseRequest(`/rest/v1/children?id=eq.${child.id}`, {
        method: "PATCH",
        body: { authorised_collectors: updated },
      });
      setChildrenRoster((prev) => prev.map((c) => (c.id === child.id ? { ...c, authorisedCollectors: updated } : c)));
      setNewCollectorName("");
      showToast("success", `Added ${name} as an authorised collector.`);
    } catch (err) {
      setFieldError("collector-add", toPlainEnglishError(err));
    }
  };

  const handlePortalRotatePin = async (e) => {
    e.preventDefault();
    clearFieldError("portal-pin");
    if (!portalChildId) return;
    if (!/^\d{4}$/.test(portalPinNew)) {
      setFieldError("portal-pin", "PIN must be exactly 4 digits.");
      return;
    }
    if (portalPinNew !== portalPinConfirm) {
      setFieldError("portal-pin", "The two PINs do not match.");
      return;
    }
    try {
      await supabaseRequest("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: { p_child_id: portalChildId, p_pin: portalPinNew },
      });
      setPortalPinNew("");
      setPortalPinConfirm("");
      showToast("success", "Collection PIN updated.");
    } catch (err) {
      setFieldError("portal-pin", toPlainEnglishError(err));
    }
  };

  // Secondary Tab Save Handlers
  const handleSaveMarConsent = async (e) => {
    e.preventDefault();
    clearFieldError("mar-consent");

    const parsedAmount = Number(marConsentForm.doseAmount);
    if (!marConsentForm.childId || !marConsentForm.medicineName.trim()) {
      setFieldError("mar-consent", "Select a child and enter the medicine name.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFieldError("mar-consent", "Enter a valid numeric authorised dose (greater than 0).");
      return;
    }
    if (marConsentForm.isPrescribed && !marConsentForm.prescriberRole) {
      setFieldError("mar-consent", "Select the prescriber (doctor, dentist, nurse, or pharmacist) for prescribed medicine.");
      return;
    }
    if (marConsentForm.validFrom && marConsentForm.validTo && marConsentForm.validTo < marConsentForm.validFrom) {
      setFieldError("mar-consent", "Valid-to date cannot be earlier than valid-from date.");
      return;
    }

    const parsedInterval =
      marConsentForm.minIntervalHours !== "" ? Number(marConsentForm.minIntervalHours) : null;
    if (parsedInterval !== null && (!Number.isFinite(parsedInterval) || parsedInterval <= 0)) {
      setFieldError("mar-consent", "Minimum interval must be a positive number of hours.");
      return;
    }

    const authorisedDoseText = `${parsedAmount} ${marConsentForm.doseUnit}`;
    const times = marConsentForm.doseTimes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const child = childrenRoster.find((c) => c.id === marConsentForm.childId);

    setMarConsentBusy(true);
    try {
      const res = await supabaseRequest("/rest/v1/medication_consents", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          child_id: marConsentForm.childId,
          medicine_name: marConsentForm.medicineName.trim(),
          authorised_dose: authorisedDoseText,
          dose_amount: parsedAmount,
          dose_unit: marConsentForm.doseUnit,
          min_interval_hours: parsedInterval,
          is_prescribed: marConsentForm.isPrescribed,
          prescriber_role: marConsentForm.isPrescribed ? marConsentForm.prescriberRole : null,
          valid_from: marConsentForm.validFrom || null,
          valid_to: marConsentForm.validTo || null,
          dose_times: times,
          signed_by_parent: marConsentForm.signedByParent.trim() || "Parent",
        },
      });
      const created = Array.isArray(res.data) ? res.data[0] : null;
      setMedConsents((prev) => [
        {
          id: created?.id || `dev-cons-${Date.now()}`,
          childId: marConsentForm.childId,
          medicineName: marConsentForm.medicineName.trim(),
          authorisedDose: authorisedDoseText,
          doseAmount: parsedAmount,
          doseUnit: marConsentForm.doseUnit,
          minIntervalHours: parsedInterval,
          isPrescribed: marConsentForm.isPrescribed,
          prescriberRole: marConsentForm.isPrescribed ? marConsentForm.prescriberRole : "",
          validFrom: marConsentForm.validFrom || "",
          validTo: marConsentForm.validTo || "",
          doseTimes: times,
          signedByParent: marConsentForm.signedByParent.trim() || "Parent",
        },
        ...prev,
      ]);

      await writeAuditLog(
        "Medication Consent",
        `Recorded written consent for ${child ? `${child.firstName} ${child.lastName}` : "child"}: ${marConsentForm.medicineName.trim()} (${authorisedDoseText}${
          marConsentForm.isPrescribed ? `, prescribed by ${marConsentForm.prescriberRole}` : ""
        })`
      );

      setMarConsentForm({
        childId: "",
        medicineName: "",
        doseAmount: "",
        doseUnit: "ml",
        minIntervalHours: "",
        doseTimes: "13:00",
        isPrescribed: false,
        prescriberRole: "",
        validFrom: getLondonDateKey(new Date()),
        validTo: "",
        signedByParent: "",
      });
      showToast("success", "Written medication consent saved.");
    } catch (err) {
      setFieldError("mar-consent", toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setMarConsentBusy(false);
    }
  };

  const handleSaveMarDose = async (e) => {
    e.preventDefault();
    clearFieldError("mar-dose");

    const consent = medConsents.find((c) => c.id === marDoseForm.consentId);
    const child = childrenRoster.find((c) => c.id === (consent?.childId || marDoseForm.childId));
    const givenAmount = Number(marDoseForm.doseAmount);
    const givenUnit = String(marDoseForm.doseUnit || "").toLowerCase();

    if (!consent || !child) {
      setFieldError("mar-dose", "Select an active written consent.");
      return;
    }
    if (isConsentExpired(consent)) {
      setFieldError("mar-dose", "This medication consent has expired. Obtain new written consent from the parent.");
      return;
    }
    if (!Number.isFinite(givenAmount) || givenAmount <= 0) {
      setFieldError("mar-dose", "Enter a valid numeric dose amount.");
      return;
    }

    // Validate dose ceiling & unit match against parent's authorised consent
    const authAmount = consent.doseAmount;
    const authUnit = String(consent.doseUnit || "").toLowerCase();
    if (authUnit && givenUnit !== authUnit) {
      setFieldError(
        "mar-dose",
        `Unit mismatch: parent authorised ${authAmount ?? ""} ${authUnit}. Check the consent.`
      );
      return;
    }
    if (authAmount !== null && Number.isFinite(authAmount) && givenAmount > authAmount) {
      setFieldError(
        "mar-dose",
        `Dose is more than the parent authorised (${authAmount} ${authUnit || givenUnit}). Check the consent.`
      );
      return;
    }

    // Validate minimum interval since last recorded dose for this consent/medicine
    if (consent.minIntervalHours && consent.minIntervalHours > 0) {
      const recentLogs = medLogs
        .filter(
          (m) =>
            m.childId === child.id &&
            (m.consentId === consent.id || m.medicineName === consent.medicineName) &&
            m.createdAt
        )
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const lastDose = recentLogs[0];
      if (lastDose) {
        const lastMs = new Date(lastDose.createdAt).getTime();
        const nextAllowedMs = lastMs + consent.minIntervalHours * 3600 * 1000;
        if (Date.now() < nextAllowedMs) {
          setFieldError(
            "mar-dose",
            `Too soon since the last dose at ${formatUkTime(lastDose.createdAt)}. Minimum interval is ${consent.minIntervalHours}h (next due ${formatUkTime(new Date(nextAllowedMs))}).`
          );
          return;
        }
      }
    }

    const doseText = `${givenAmount} ${givenUnit}`;
    const nowTime = formatUkTime(new Date());
    setMarDoseBusy(true);
    try {
      const res = await supabaseRequest("/rest/v1/medication_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: `${child.firstName} ${child.lastName}`,
          consent_id: consent.id,
          medication_name: consent.medicineName,
          medicine_name: consent.medicineName,
          dosage: doseText,
          dose_given: doseText,
          dose_amount: givenAmount,
          dose_unit: givenUnit,
          time_given: nowTime,
          administered_by: currentUser.name || "Staff",
          witnessed_by: marDoseForm.witnessedBy.trim() || null,
        },
      });
      const created = Array.isArray(res.data) ? res.data[0] : null;
      setMedLogs((prev) => [
        {
          id: created?.id || `dev-med-${Date.now()}`,
          childId: child.id,
          childLabel: `${child.firstName} ${child.lastName}`,
          consentId: consent.id,
          medicineName: consent.medicineName,
          doseGiven: doseText,
          doseAmount: givenAmount,
          doseUnit: givenUnit,
          timeGiven: nowTime,
          administeredBy: currentUser.name || "Staff",
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      await writeAuditLog("Medication", `Recorded ${consent.medicineName} (${doseText}) for ${child.firstName}`);
      setMarDoseForm({ childId: "", consentId: "", doseAmount: "", doseUnit: "ml", witnessedBy: "" });
      showToast("success", "Medication dose recorded.");
    } catch (err) {
      setFieldError("mar-dose", toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setMarDoseBusy(false);
    }
  };

  const handleSaveAccidentReport = async (e) => {
    e.preventDefault();
    clearFieldError("accident-form");

    const child = childrenRoster.find((c) => c.id === accForm.childId);
    if (!child) {
      setFieldError("accident-form", "Select the child involved.");
      return;
    }
    if (!accForm.injurySummary.trim() || !accForm.firstAidGiven.trim()) {
      setFieldError("accident-form", "Enter what happened and the first aid given.");
      return;
    }
    if (!accForm.accidentTime.trim()) {
      setFieldError("accident-form", "Enter the time of the accident.");
      return;
    }
    if (!accForm.parentInformedDate || !accForm.parentInformedTime.trim() || !accForm.parentInformedBy.trim()) {
      setFieldError("accident-form", "EYFS requires recording the date, time, and who informed the parent.");
      return;
    }

    const parentDetails = `${formatUkDate(accForm.parentInformedDate)} at ${accForm.parentInformedTime.trim()} by ${accForm.parentInformedBy.trim()}`;
    setAccBusy(true);
    try {
      const res = await supabaseRequest("/rest/v1/accident_reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: {
          setting_id: activeSetting.id,
          child_id: child.id,
          child_label: `${child.firstName} ${child.lastName}`,
          date: accForm.date,
          incident_date: accForm.date,
          time: accForm.accidentTime.trim(),
          accident_time: accForm.accidentTime.trim(),
          incident_type: "Accident / Injury",
          location: accForm.location.trim() || "Main Room",
          injury_summary: accForm.injurySummary.trim(),
          description: accForm.injurySummary.trim(),
          first_aid_given: accForm.firstAidGiven.trim(),
          first_aid: accForm.firstAidGiven.trim(),
          parent_informed: true,
          parent_informed_date: accForm.parentInformedDate,
          parent_informed_time: accForm.parentInformedTime.trim(),
          parent_informed_by: accForm.parentInformedBy.trim(),
          parent_notified_details: parentDetails,
          staff_name: currentUser.name || "Staff",
        },
      });
      const created = (Array.isArray(res.data) ? res.data[0] : null) || {
        id: `dev-acc-${Date.now()}`,
        child_id: child.id,
        child_label: `${child.firstName} ${child.lastName}`,
        date: accForm.date,
        accident_time: accForm.accidentTime.trim(),
        location: accForm.location.trim() || "Main Room",
        injury_summary: accForm.injurySummary.trim(),
        first_aid_given: accForm.firstAidGiven.trim(),
        parent_notified_details: parentDetails,
        created_at: new Date().toISOString(),
      };
      setAccidentReports((prev) => [created, ...prev]);
      await writeAuditLog(
        "Accident Report",
        `Logged accident for ${child.firstName} ${child.lastName} at ${accForm.accidentTime.trim()} (parent informed ${parentDetails})`
      );
      setAccForm({
        childId: "",
        date: getLondonDateKey(new Date()),
        accidentTime: formatUkTime(new Date()),
        location: "",
        injurySummary: "",
        firstAidGiven: "",
        parentInformedDate: getLondonDateKey(new Date()),
        parentInformedTime: formatUkTime(new Date()),
        parentInformedBy: currentUser.name || "",
      });
      showToast("success", "Accident report saved and logged.");
    } catch (err) {
      setFieldError("accident-form", toPlainEnglishError(err));
      showToast("error", toPlainEnglishError(err));
    } finally {
      setAccBusy(false);
    }
  };

  // ============================================================================
  // LOGIN SCREEN (WHEN NOT SIGNED IN)
  // ============================================================================
  const isAuthenticated = Boolean(accessToken || isPreviewMode);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] text-stone-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-11 w-11 rounded-xl bg-[#0B5D44] text-white flex items-center justify-center font-bold text-lg">
              AP
            </div>
            <div>
              <h1 className="text-xl font-semibold text-stone-900">AP Care</h1>
              <p className="text-sm text-stone-600">Early Years Floor & Compliance</p>
            </div>
          </div>

          <form onSubmit={handleLiveSignIn} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-stone-700 mb-1">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                placeholder="name@nursery.co.uk"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-stone-700 mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
              />
            </div>

            <InlineError message={loginError} />

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full min-h-[44px] rounded-lg bg-[#0B5D44] text-white font-medium text-sm hover:bg-[#094a36] disabled:opacity-60 transition"
            >
              {loginBusy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {IS_DEV && !HAS_LIVE_SUPABASE && (
            <div className="mt-6 pt-5 border-t border-stone-200 space-y-2">
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">
                Local preview mode (dev only)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleEnterDevPreview("setting_manager_dsl")}
                  className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
                >
                  Staff Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleEnterDevPreview("guardian")}
                  className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
                >
                  Parent Preview
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN AUTHENTICATED SHELL
  // ============================================================================
  const navTabs =
    currentUser.role === "guardian"
      ? [{ id: "portal", label: "Parent Portal", icon: Heart }]
      : [
          { id: "floor", label: "Floor", icon: Users },
          { id: "sleep_health", label: "Sleep & Health", icon: Moon },
          { id: "learning", label: "Learning & ITMP", icon: ClipboardList },
          { id: "families", label: "Families", icon: MessageSquare },
          ...(isManagerOrDslRole(currentUser.role) ? [{ id: "dsl_scr", label: "DSL & SCR", icon: Shield }] : []),
          { id: "portal", label: "Parent Portal", icon: Heart },
        ];

  const profileChild = childrenRoster.find((c) => c.id === profileChildId) || null;
  const profileStaff = scrEntries.find((s) => s.id === profileStaffId) || null;
  const accountedCount = rollCallEntries.filter((e) => Boolean(e.accounted_at)).length;

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-stone-900 font-sans">
      {/* HEADER */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 shrink-0 rounded-lg bg-[#0B5D44] text-white flex items-center justify-center font-bold">
                AP
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold text-stone-900 truncate">
                  {activeSetting.name || (isInitialLoading ? "Loading…" : "Setting")}
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 truncate">
                  {formatUkDate(new Date())}
                  {currentUser.name ? ` · ${currentUser.name}` : ""}
                  {currentUser.role ? ` · ${currentUser.role.replace(/_/g, " ")}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {currentUser.role !== "guardian" && (
                <div className="relative flex-1 sm:flex-initial sm:w-56">
                  <Search className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    aria-label="Search children"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search children"
                    className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                  />
                </div>
              )}

              {currentUser.role !== "guardian" && (
                <button
                  type="button"
                  onClick={activeRollCall ? handleEndRollCall : handleStartRollCall}
                  className={`min-h-[44px] px-3.5 rounded-lg border-2 border-[#B42318] text-sm font-semibold flex items-center gap-2 transition ${
                    activeRollCall
                      ? "bg-[#B42318] text-white hover:bg-red-800"
                      : "bg-white text-[#B42318] hover:bg-red-50"
                  }`}
                >
                  <Flame className="h-4 w-4 shrink-0" />
                  <span>{activeRollCall ? "End roll call" : "Fire roll call"}</span>
                </button>
              )}

              {HAS_LIVE_SUPABASE && accessToken && (
                <button
                  type="button"
                  onClick={() => loadTenantFromSupabase(accessToken, authUserId, false)}
                  disabled={isSyncing}
                  className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50 flex items-center gap-1.5"
                  aria-label="Refresh data"
                >
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                  <span className="hidden md:inline">Sync</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLockAndSignOut}
                className="min-h-[44px] px-3.5 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50 flex items-center gap-1.5"
              >
                <Lock className="h-4 w-4" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* NAVIGATION TABS */}
          <nav aria-label="Main navigation" className="flex items-center gap-1 overflow-x-auto -mb-px">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-3.5 py-2 text-sm font-medium whitespace-nowrap border-b-[3px] flex items-center gap-2 transition ${
                    isActive
                      ? "border-[#0B5D44] text-[#0B5D44]"
                      : "border-transparent text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {isInitialLoading ? (
          <FloorLoadingSkeleton />
        ) : (
          <>
            {/* ACTIVE FIRE ROLL CALL PANEL */}
            {activeRollCall && (
              <section
                aria-label="Active fire roll call"
                className="rounded-xl bg-white border-2 border-[#B42318] p-4 sm:p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#B42318] flex items-center gap-2">
                      <Flame className="h-5 w-5" />
                      Fire Roll Call Active
                    </h2>
                    <p className="text-sm font-medium text-stone-800 mt-0.5">
                      {accountedCount} of {rollCallEntries.length} children accounted for
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleEndRollCall}
                    className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-semibold hover:bg-red-800"
                  >
                    End roll call
                  </button>
                </div>

                {rollCallEntries.length === 0 ? (
                  <p className="text-sm text-stone-600">No children were signed in when the roll call started.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {rollCallEntries.map((entry) => {
                      const child = childrenRoster.find((c) => c.id === entry.child_id);
                      const isSafe = Boolean(entry.accounted_at);
                      return (
                        <button
                          key={entry.child_id}
                          type="button"
                          onClick={() => handleToggleRollCallChild(entry.child_id)}
                          className={`min-h-[56px] px-4 py-3 rounded-xl border-2 text-left flex items-center justify-between transition ${
                            isSafe
                              ? "border-[#0B5D44] bg-emerald-50 text-emerald-950"
                              : "border-stone-300 bg-white text-stone-900 hover:bg-stone-50"
                          }`}
                        >
                          <span className="font-semibold text-sm">
                            {child ? `${child.firstName} ${child.lastName}` : "Child"}
                          </span>
                          <span className="text-xs font-semibold">
                            {isSafe ? `✓ Safe (${formatUkTime(entry.accounted_at)})` : "Mark safe"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="pt-3 border-t border-stone-200">
                  <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1.5">
                    Staff signed in ({signedInStaffCount})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {scrEntries
                      .filter((s) => activeStaffAttendanceByStaff.has(s.id))
                      .map((s) => {
                        const att = activeStaffAttendanceByStaff.get(s.id);
                        const roomName = rooms.find((r) => r.id === att?.roomId)?.name || "Floor";
                        return (
                          <span
                            key={s.id}
                            className="inline-flex items-center px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-medium"
                          >
                            {s.name} · {roomName}
                          </span>
                        );
                      })}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 1: FLOOR DASHBOARD */}
            {activeTab === "floor" && (
              <div className="space-y-6">
                {/* NEEDS ATTENTION NOW */}
                <section aria-label="Needs attention now">
                  <h2 className="text-sm font-semibold text-stone-700 uppercase tracking-wide mb-2.5">
                    Needs attention now
                  </h2>
                  {safetyAlerts.length === 0 ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0B5D44] shrink-0" />
                      <span>All clear – no safety actions due.</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {safetyAlerts.map((alert) => {
                        const borderTop =
                          alert.type === "ratio"
                            ? "border-t-[#B42318]"
                            : alert.type === "sleep"
                            ? "border-t-[#B54708]"
                            : "border-t-[#1D4ED8]";
                        return (
                          <div
                            key={alert.id}
                            className={`flex-[1_1_300px] rounded-xl bg-white border border-stone-200 border-t-[5px] ${borderTop} p-4 flex items-center justify-between gap-3`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-stone-900">{alert.title}</p>
                              <p className="text-xs text-stone-600 mt-0.5">{alert.detail}</p>
                            </div>
                            {alert.type === "ratio" && (
                              <button
                                type="button"
                                onClick={() => setRatioSignInRoomId(alert.roomId)}
                                className="min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-semibold shrink-0 hover:bg-red-800"
                              >
                                Sign staff in
                              </button>
                            )}
                            {alert.type === "sleep" && (
                              <button
                                type="button"
                                onClick={() => openSleepCheckModal(alert.sleep, alert.child)}
                                className="min-h-[44px] px-3 rounded-lg bg-[#B54708] text-white text-xs font-semibold shrink-0 hover:bg-amber-800"
                              >
                                Log check
                              </button>
                            )}
                            {alert.type === "medicine" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMarDoseForm({
                                    childId: alert.child.id,
                                    consentId: alert.consent.id,
                                    doseAmount:
                                      alert.consent.doseAmount != null ? String(alert.consent.doseAmount) : "",
                                    doseUnit: alert.consent.doseUnit || "ml",
                                    witnessedBy: "",
                                  });
                                  setActiveTab("sleep_health");
                                }}
                                className="min-h-[44px] px-3 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold shrink-0 hover:bg-blue-800"
                              >
                                Record dose
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* TODAY AT A GLANCE */}
                <section aria-label="Today at a glance" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="rounded-xl bg-white border border-stone-200 p-4">
                    <p className="text-xs font-medium text-stone-600">Children in</p>
                    <p className="text-2xl font-bold text-stone-900 mt-1">
                      {signedInChildren.length}
                      <span className="text-sm font-normal text-stone-500"> / {childrenRoster.length}</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-stone-200 p-4">
                    <p className="text-xs font-medium text-stone-600">Staff signed in</p>
                    <p className="text-2xl font-bold text-stone-900 mt-1">{signedInStaffCount}</p>
                  </div>
                  <div className="rounded-xl bg-white border border-stone-200 p-4">
                    <p className="text-xs font-medium text-stone-600">Asleep now</p>
                    <p className="text-2xl font-bold text-stone-900 mt-1">{asleepCount}</p>
                  </div>
                  <div className="rounded-xl bg-white border border-stone-200 p-4">
                    <p className="text-xs font-medium text-stone-600">Children with allergies in</p>
                    <p className="text-2xl font-bold text-stone-900 mt-1">{allergyInCount}</p>
                  </div>
                </section>

                {/* EMPTY ROOMS GUARD */}
                {rooms.length === 0 ? (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                    <p className="font-semibold">No rooms set up yet – add rooms in Settings</p>
                    <p className="mt-1 text-amber-900">
                      Child sign-in, staff sign-in, and child enrolment are disabled until at least one room exists in
                      the database.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* ROOMS AND REGISTER */}
                    <section aria-label="Rooms and register" className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-semibold text-stone-900">Rooms and Register</h2>
                          <p className="text-xs text-stone-600">
                            Statutory EYFS ratios apply across the whole setting, not only within a single room.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEnrolForm((prev) => ({ ...prev, roomId: prev.roomId || rooms[0]?.id || "" }));
                            setShowEnrolForm((v) => !v);
                          }}
                          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] flex items-center gap-1.5"
                        >
                          <Plus className="h-4 w-4" />
                          <span>{showEnrolForm ? "Cancel" : "Enrol child"}</span>
                        </button>
                      </div>

                      {/* ENROL CHILD FORM */}
                      {showEnrolForm && (
                        <form
                          onSubmit={handleEnrolChild}
                          className="rounded-xl bg-white border border-stone-200 p-4 sm:p-5 space-y-4"
                        >
                          <h3 className="text-sm font-semibold text-stone-900">Enrol new child</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">First name *</label>
                              <input
                                type="text"
                                required
                                value={enrolForm.firstName}
                                onChange={(e) => setEnrolForm({ ...enrolForm, firstName: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Last name *</label>
                              <input
                                type="text"
                                required
                                value={enrolForm.lastName}
                                onChange={(e) => setEnrolForm({ ...enrolForm, lastName: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Date of birth *</label>
                              <input
                                type="date"
                                required
                                value={enrolForm.dob}
                                onChange={(e) => setEnrolForm({ ...enrolForm, dob: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Room *</label>
                              <select
                                required
                                value={enrolForm.roomId}
                                onChange={(e) => setEnrolForm({ ...enrolForm, roomId: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                              >
                                {rooms.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.name} ({getRoomBandLabel(r.ageBand)})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Allergies</label>
                              <input
                                type="text"
                                value={enrolForm.allergies}
                                onChange={(e) => setEnrolForm({ ...enrolForm, allergies: e.target.value })}
                                placeholder="Leave blank if none"
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Primary guardian</label>
                              <input
                                type="text"
                                value={enrolForm.guardianName}
                                onChange={(e) => setEnrolForm({ ...enrolForm, guardianName: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">Guardian phone</label>
                              <input
                                type="tel"
                                value={enrolForm.guardianPhone}
                                onChange={(e) => setEnrolForm({ ...enrolForm, guardianPhone: e.target.value })}
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-stone-700 mb-1">
                                Initial 4-digit PIN *
                              </label>
                              <input
                                type="password"
                                inputMode="numeric"
                                maxLength={4}
                                required
                                value={enrolForm.initialPin}
                                onChange={(e) =>
                                  setEnrolForm({ ...enrolForm, initialPin: e.target.value.replace(/\D/g, "") })
                                }
                                placeholder="••••"
                                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                              />
                            </div>
                          </div>

                          <InlineError message={inlineErrors["enrol-form"]} />

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setShowEnrolForm(false)}
                              className="min-h-[44px] px-4 rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-700"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={enrolBusy}
                              className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-60"
                            >
                              {enrolBusy ? "Saving…" : "Save child"}
                            </button>
                          </div>
                        </form>
                      )}

                      {/* ROOM CARDS */}
                      <div className="flex flex-wrap gap-4">
                        {roomSummaries.map((rs) => {
                          const roomChildren = filteredChildren.filter((c) => c.roomId === rs.room.id);
                          const statusBadge =
                            rs.childrenInRoom.length === 0
                              ? { label: "No children in", cls: "bg-stone-100 text-stone-700" }
                              : rs.shortfall > 0
                              ? { label: `Needs ${rs.shortfall} more staff`, cls: "bg-red-100 text-[#B42318]" }
                              : { label: "Ratio met", cls: "bg-emerald-100 text-[#0B5D44]" };

                          return (
                            <div
                              key={rs.room.id}
                              className="flex-[1_1_340px] rounded-xl bg-white border border-stone-200 p-4 flex flex-col gap-3"
                            >
                              <div className="flex items-start justify-between gap-2 pb-2 border-b border-stone-100">
                                <div>
                                  <h3 className="text-base font-semibold text-stone-900">{rs.room.name}</h3>
                                  <p className="text-xs text-stone-600">
                                    {getRoomBandLabel(rs.room.ageBand)} · {pluraliseChildren(rs.childrenInRoom.length)}{" "}
                                    in · {rs.qualifiedStaffInRoom.length} staff
                                  </p>
                                </div>
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[13px] font-semibold ${statusBadge.cls}`}
                                >
                                  {statusBadge.label}
                                </span>
                              </div>

                              {roomChildren.length === 0 ? (
                                <p className="text-sm text-stone-500 py-2">No children assigned to this room.</p>
                              ) : (
                                <ul className="divide-y divide-stone-100">
                                  {roomChildren.map((child) => {
                                    const att = activeChildAttendanceByChild.get(child.id);
                                    const isIn = Boolean(att);
                                    const sleep = activeSleepByChild.get(child.id);
                                    const showSignOut = signOutChildId === child.id;
                                    const collectors =
                                      child.authorisedCollectors?.length > 0
                                        ? child.authorisedCollectors
                                        : child.guardianName
                                        ? [child.guardianName]
                                        : [];

                                    return (
                                      <li key={child.id} className="py-3 first:pt-1 last:pb-1">
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="min-w-0">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setProfileChildId(child.id);
                                                setShowPinResetForm(false);
                                              }}
                                              className="text-sm font-semibold text-stone-900 hover:text-[#0B5D44] underline-offset-2 hover:underline text-left"
                                            >
                                              {child.firstName} {child.lastName}
                                            </button>
                                            <p className="text-xs text-stone-600">
                                              {formatChildAge(child.dob)}
                                              {isIn ? ` · In since ${formatUkTime(att.signedInAt)}` : " · Signed out"}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                                              {hasRealAllergy(child.allergies) && (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-[#B42318] text-[13px] font-medium">
                                                  Allergy: {child.allergies}
                                                </span>
                                              )}
                                              {sleep && (
                                                <button
                                                  type="button"
                                                  onClick={() => openSleepCheckModal(sleep, child)}
                                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-[#B54708] text-[13px] font-medium"
                                                >
                                                  <Moon className="h-3.5 w-3.5" />
                                                  Asleep · Check
                                                </button>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-1.5 shrink-0">
                                            {isIn && !sleep && (
                                              <button
                                                type="button"
                                                onClick={() => handleStartSleep(child)}
                                                className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-medium hover:bg-stone-50"
                                                title="Start safer sleep"
                                              >
                                                Sleep
                                              </button>
                                            )}
                                            {isIn && sleep && (
                                              <button
                                                type="button"
                                                onClick={() => handleEndSleep(sleep, child)}
                                                className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-medium hover:bg-stone-50"
                                              >
                                                Wake
                                              </button>
                                            )}
                                            {isIn ? (
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  showSignOut ? setSignOutChildId(null) : openSignOutPanel(child)
                                                }
                                                className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50"
                                              >
                                                {showSignOut ? "Close" : "Sign out"}
                                              </button>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => handleSignInChild(child)}
                                                className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#094a36]"
                                              >
                                                Sign in
                                              </button>
                                            )}
                                          </div>
                                        </div>

                                        <InlineError message={inlineErrors[`child-${child.id}`]} />

                                        {/* INLINE SIGN-OUT PANEL (PIN OR MANAGER RELEASE WITHOUT PIN) */}
                                        {showSignOut && (
                                          <div className="mt-3 rounded-lg border border-stone-200 bg-stone-50 p-3 space-y-2.5">
                                            <div>
                                              <label className="block text-xs font-medium text-stone-700 mb-1">
                                                Authorised collector *
                                              </label>
                                              {collectors.length > 0 ? (
                                                <select
                                                  value={signOutCollector}
                                                  onChange={(e) => setSignOutCollector(e.target.value)}
                                                  className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                                                >
                                                  {collectors.map((col) => (
                                                    <option key={col} value={col}>
                                                      {col}
                                                    </option>
                                                  ))}
                                                </select>
                                              ) : (
                                                <input
                                                  type="text"
                                                  value={signOutCollector}
                                                  onChange={(e) => setSignOutCollector(e.target.value)}
                                                  placeholder="Collector full name"
                                                  className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                                                />
                                              )}
                                            </div>

                                            {!signOutWithoutPin ? (
                                              <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">
                                                  4-digit Collection PIN *
                                                </label>
                                                <input
                                                  type="password"
                                                  inputMode="numeric"
                                                  maxLength={4}
                                                  value={signOutPin}
                                                  onChange={(e) => setSignOutPin(e.target.value.replace(/\D/g, ""))}
                                                  placeholder="••••"
                                                  className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                                                />
                                              </div>
                                            ) : (
                                              <div>
                                                <label className="block text-xs font-medium text-stone-700 mb-1">
                                                  Reason for releasing without PIN (min 10 chars) *
                                                </label>
                                                <textarea
                                                  rows={2}
                                                  value={signOutReason}
                                                  onChange={(e) => setSignOutReason(e.target.value)}
                                                  placeholder="e.g. Parent forgot PIN; photo ID verified by manager."
                                                  className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm"
                                                />
                                              </div>
                                            )}

                                            {isManagerOrDslRole(currentUser.role) && (
                                              <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                                                <input
                                                  type="checkbox"
                                                  checked={signOutWithoutPin}
                                                  onChange={(e) => setSignOutWithoutPin(e.target.checked)}
                                                  className="h-4 w-4 accent-[#0B5D44]"
                                                />
                                                <span>Release without PIN (Manager / DSL override)</span>
                                              </label>
                                            )}

                                            <InlineError message={inlineErrors[`signout-${child.id}`]} />

                                            <div className="flex justify-end gap-2">
                                              <button
                                                type="button"
                                                onClick={() => setSignOutChildId(null)}
                                                className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700"
                                              >
                                                Cancel
                                              </button>
                                              <button
                                                type="button"
                                                disabled={signOutBusy}
                                                onClick={() => handleConfirmSignOut(child)}
                                                className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#094a36] disabled:opacity-60"
                                              >
                                                {signOutBusy ? "Verifying…" : "Confirm sign out"}
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* STAFF ON THE FLOOR */}
                    <section aria-label="Staff on the floor" className="rounded-xl bg-white border border-stone-200 p-4 sm:p-5">
                      <h2 className="text-base font-semibold text-stone-900 mb-3">Staff on the Floor</h2>
                      {scrEntries.length === 0 ? (
                        <p className="text-sm text-stone-500">No staff records found in SCR.</p>
                      ) : (
                        <div className="divide-y divide-stone-100">
                          {scrEntries.map((staff) => {
                            const att = activeStaffAttendanceByStaff.get(staff.id);
                            const currentRoom = rooms.find((r) => r.id === att?.roomId);
                            const pfa = evaluateStaffPfaEligibility(staff);
                            const selectedRoomId = staffRoomChoice[staff.id] || rooms[0]?.id || "";
                            const isBusy = staffBusyId === staff.id;

                            return (
                              <div key={staff.id} className="py-3 first:pt-1 last:pb-1">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => setProfileStaffId(staff.id)}
                                      className="text-sm font-semibold text-stone-900 hover:text-[#0B5D44] hover:underline text-left"
                                    >
                                      {staff.name}
                                    </button>
                                    <p className="text-xs text-stone-600">
                                      {staff.role}
                                      {staff.qualificationLevel ? ` · ${staff.qualificationLevel}` : ""}
                                      {currentRoom ? ` · In ${currentRoom.name} since ${formatUkTime(att.signedInAt)}` : " · Off floor"}
                                    </p>
                                    {pfa.warning && (
                                      <p className="text-xs font-medium text-[#B42318] mt-1">{pfa.warning}</p>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <select
                                      aria-label={`Select room for ${staff.name}`}
                                      value={selectedRoomId}
                                      onChange={(e) =>
                                        setStaffRoomChoice((prev) => ({ ...prev, [staff.id]: e.target.value }))
                                      }
                                      className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                                    >
                                      {rooms.map((r) => (
                                        <option key={r.id} value={r.id}>
                                          {r.name}
                                        </option>
                                      ))}
                                    </select>

                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleStaffSignIn(staff, selectedRoomId)}
                                      className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#094a36] disabled:opacity-60 flex items-center gap-1"
                                    >
                                      {att ? <ArrowRightLeft className="h-3.5 w-3.5" /> : <LogIn className="h-3.5 w-3.5" />}
                                      <span>{att ? "Move" : "Sign in"}</span>
                                    </button>

                                    {att && (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleStaffSignOut(staff)}
                                        className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50 flex items-center gap-1"
                                      >
                                        <LogOut className="h-3.5 w-3.5" />
                                        <span>Sign out</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <InlineError message={inlineErrors[`staff-${staff.id}`]} />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  </>
                )}
              </div>
            )}

            {/* TAB 2: SLEEP & HEALTH */}
            {activeTab === "sleep_health" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* WRITTEN MEDICATION CONSENT */}
                  <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-4">
                    <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                      <Pill className="h-4 w-4 text-[#0B5D44]" />
                      Written Medication Consent
                    </h2>
                    <form onSubmit={handleSaveMarConsent} className="space-y-3">
                      <select
                        value={marConsentForm.childId}
                        onChange={(e) => setMarConsentForm({ ...marConsentForm, childId: e.target.value })}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Select child…</option>
                        {childrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Medicine name (e.g. Calpol)"
                        value={marConsentForm.medicineName}
                        onChange={(e) => setMarConsentForm({ ...marConsentForm, medicineName: e.target.value })}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />

                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="Dose (e.g. 5)"
                          value={marConsentForm.doseAmount}
                          onChange={(e) => setMarConsentForm({ ...marConsentForm, doseAmount: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                        <select
                          aria-label="Authorised dose unit"
                          value={marConsentForm.doseUnit}
                          onChange={(e) => setMarConsentForm({ ...marConsentForm, doseUnit: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                        >
                          {DOSE_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="Min hrs (opt)"
                          value={marConsentForm.minIntervalHours}
                          onChange={(e) => setMarConsentForm({ ...marConsentForm, minIntervalHours: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">Valid from</label>
                          <input
                            type="date"
                            value={marConsentForm.validFrom}
                            onChange={(e) => setMarConsentForm({ ...marConsentForm, validFrom: e.target.value })}
                            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">Valid to</label>
                          <input
                            type="date"
                            value={marConsentForm.validTo}
                            onChange={(e) => setMarConsentForm({ ...marConsentForm, validTo: e.target.value })}
                            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3">
                        <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={marConsentForm.isPrescribed}
                            onChange={(e) =>
                              setMarConsentForm({
                                ...marConsentForm,
                                isPrescribed: e.target.checked,
                                prescriberRole: e.target.checked ? marConsentForm.prescriberRole : "",
                              })
                            }
                            className="h-4 w-4 accent-[#0B5D44]"
                          />
                          <span>Prescribed medicine?</span>
                        </label>
                        {marConsentForm.isPrescribed && (
                          <select
                            required
                            aria-label="Prescriber"
                            value={marConsentForm.prescriberRole}
                            onChange={(e) => setMarConsentForm({ ...marConsentForm, prescriberRole: e.target.value })}
                            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                          >
                            <option value="">Select prescriber *</option>
                            {PRESCRIBER_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Due times (e.g. 13:00)"
                          value={marConsentForm.doseTimes}
                          onChange={(e) => setMarConsentForm({ ...marConsentForm, doseTimes: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Parent / carer signing"
                          value={marConsentForm.signedByParent}
                          onChange={(e) => setMarConsentForm({ ...marConsentForm, signedByParent: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>

                      <InlineError message={inlineErrors["mar-consent"]} />
                      <button
                        type="submit"
                        disabled={marConsentBusy}
                        className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-60"
                      >
                        {marConsentBusy ? "Saving…" : "Save written consent"}
                      </button>
                    </form>
                  </section>

                  {/* RECORD MEDICATION DOSE (MAR) */}
                  <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-4">
                    <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0B5D44]" />
                      Record Medication Dose (MAR)
                    </h2>
                    <form onSubmit={handleSaveMarDose} className="space-y-3">
                      <select
                        value={marDoseForm.consentId}
                        onChange={(e) => {
                          const c = medConsents.find((x) => x.id === e.target.value);
                          setMarDoseForm({
                            ...marDoseForm,
                            consentId: e.target.value,
                            childId: c?.childId || "",
                            doseAmount: c?.doseAmount != null ? String(c.doseAmount) : "",
                            doseUnit: c?.doseUnit || "ml",
                          });
                        }}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Select active consent…</option>
                        {medConsents
                          .filter((mc) => !isConsentExpired(mc))
                          .map((mc) => {
                            const ch = childrenRoster.find((c) => c.id === mc.childId);
                            return (
                              <option key={mc.id} value={mc.id}>
                                {ch ? `${ch.firstName} ${ch.lastName}` : "Child"} — {mc.medicineName} ({mc.authorisedDose})
                              </option>
                            );
                          })}
                      </select>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="Dose amount"
                          value={marDoseForm.doseAmount}
                          onChange={(e) => setMarDoseForm({ ...marDoseForm, doseAmount: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                        <select
                          aria-label="Dose unit"
                          value={marDoseForm.doseUnit}
                          onChange={(e) => setMarDoseForm({ ...marDoseForm, doseUnit: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                        >
                          {DOSE_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        placeholder="Witnessed by"
                        value={marDoseForm.witnessedBy}
                        onChange={(e) => setMarDoseForm({ ...marDoseForm, witnessedBy: e.target.value })}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                      <InlineError message={inlineErrors["mar-dose"]} />
                      <button
                        type="submit"
                        disabled={marDoseBusy}
                        className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-60"
                      >
                        {marDoseBusy ? "Saving…" : "Record dose"}
                      </button>
                    </form>

                    <div className="pt-3 border-t border-stone-100 space-y-2">
                      <h3 className="text-xs font-semibold text-stone-600 uppercase">Recent doses</h3>
                      {medLogs.length === 0 ? (
                        <p className="text-sm text-stone-500">No doses recorded yet.</p>
                      ) : (
                        medLogs.slice(0, 5).map((m) => (
                          <div key={m.id} className="text-sm flex justify-between border-b border-stone-100 pb-1.5">
                            <span>
                              <strong>{m.childLabel}</strong> · {m.medicineName} ({m.doseGiven})
                            </span>
                            <span className="text-stone-500">{m.timeGiven}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>

                {/* ACCIDENT & INCIDENT REPORT (EYFS) */}
                <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#0B5D44]" />
                    Accident & Incident Report (EYFS)
                  </h2>
                  <form onSubmit={handleSaveAccidentReport} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Child *</label>
                        <select
                          required
                          value={accForm.childId}
                          onChange={(e) => setAccForm({ ...accForm, childId: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                        >
                          <option value="">Select child…</option>
                          {childrenRoster.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.firstName} {c.lastName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Date of accident *</label>
                        <input
                          type="date"
                          required
                          value={accForm.date}
                          onChange={(e) => setAccForm({ ...accForm, date: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Time of accident *</label>
                        <input
                          type="time"
                          required
                          value={accForm.accidentTime}
                          onChange={(e) => setAccForm({ ...accForm, accidentTime: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Location</label>
                        <input
                          type="text"
                          placeholder="e.g. Garden, Acorns room"
                          value={accForm.location}
                          onChange={(e) => setAccForm({ ...accForm, location: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          What happened? (Injury summary) *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={accForm.injurySummary}
                          onChange={(e) => setAccForm({ ...accForm, injurySummary: e.target.value })}
                          placeholder="Describe the accident and any visible injury"
                          className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">First aid given *</label>
                        <textarea
                          rows={2}
                          required
                          value={accForm.firstAidGiven}
                          onChange={(e) => setAccForm({ ...accForm, firstAidGiven: e.target.value })}
                          placeholder="e.g. Cleaned knee with cold water, applied cold compress"
                          className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Parent informed date *</label>
                        <input
                          type="date"
                          required
                          value={accForm.parentInformedDate}
                          onChange={(e) => setAccForm({ ...accForm, parentInformedDate: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Parent informed time *</label>
                        <input
                          type="time"
                          required
                          value={accForm.parentInformedTime}
                          onChange={(e) => setAccForm({ ...accForm, parentInformedTime: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Who informed the parent? *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={currentUser.name || "Staff name"}
                          value={accForm.parentInformedBy}
                          onChange={(e) => setAccForm({ ...accForm, parentInformedBy: e.target.value })}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                    </div>

                    <InlineError message={inlineErrors["accident-form"]} />
                    <button
                      type="submit"
                      disabled={accBusy}
                      className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-60"
                    >
                      {accBusy ? "Saving…" : "Save accident report"}
                    </button>
                  </form>

                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <h3 className="text-xs font-semibold text-stone-600 uppercase">Recent accident reports</h3>
                    {accidentReports.length === 0 ? (
                      <p className="text-sm text-stone-500">No accident reports recorded yet.</p>
                    ) : (
                      accidentReports.slice(0, 5).map((acc) => (
                        <div key={acc.id} className="text-sm border-b border-stone-100 pb-2">
                          <div className="flex justify-between gap-2">
                            <strong>{acc.child_label || "Child"}</strong>
                            <span className="text-xs text-stone-500">
                              {acc.date ? formatUkDate(acc.date) : ""} {acc.accident_time || acc.time || ""}
                            </span>
                          </div>
                          <p className="text-stone-700">{acc.injury_summary || acc.description}</p>
                          {acc.parent_notified_details && (
                            <p className="text-xs text-stone-500">Parent informed: {acc.parent_notified_details}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: LEARNING & ITMP */}
            {activeTab === "learning" && (
              <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-3">
                <h2 className="text-base font-semibold text-stone-900">Learning & In-the-Moment Planning</h2>
                <p className="text-sm text-stone-600">
                  {observations.length} observations · {ilpPlans.length} active APDR / ILP cycles loaded from database.
                </p>
              </section>
            )}

            {/* TAB 4: FAMILIES */}
            {activeTab === "families" && (
              <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-3">
                <h2 className="text-base font-semibold text-stone-900">Families & Messaging</h2>
                <p className="text-sm text-stone-600">{messages.length} family messages loaded from database.</p>
              </section>
            )}

            {/* TAB 5: DSL & SCR */}
            {activeTab === "dsl_scr" && isManagerOrDslRole(currentUser.role) && (
              <section className="rounded-xl bg-white border border-stone-200 p-5 space-y-4">
                <h2 className="text-base font-semibold text-stone-900">Audit Trail & Single Central Record</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {auditLogs.length === 0 ? (
                    <p className="text-sm text-stone-500">No audit entries yet.</p>
                  ) : (
                    auditLogs.map((a) => (
                      <div key={a.id} className="text-sm border-b border-stone-100 pb-2 flex justify-between gap-3">
                        <div>
                          <span className="font-semibold text-stone-900">[{a.category}]</span>{" "}
                          <span className="text-stone-800">{a.actionDescription}</span>
                          <p className="text-xs text-stone-500">{a.actorName}</p>
                        </div>
                        <span className="text-xs text-stone-500 whitespace-nowrap">
                          {a.timestamp ? `${formatUkDate(a.timestamp)} ${formatUkTime(a.timestamp)}` : ""}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* TAB 6: PARENT PORTAL */}
            {activeTab === "portal" && (
              <section className="rounded-xl bg-white border border-stone-200 p-5 max-w-lg space-y-4">
                <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#0B5D44]" />
                  Parent Portal — Update Collection PIN
                </h2>
                <form onSubmit={handlePortalRotatePin} className="space-y-3">
                  <select
                    value={portalChildId}
                    onChange={(e) => setPortalChildId(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                  >
                    <option value="">Select child…</option>
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="New 4-digit PIN"
                    value={portalPinNew}
                    onChange={(e) => setPortalPinNew(e.target.value.replace(/\D/g, ""))}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="Confirm 4-digit PIN"
                    value={portalPinConfirm}
                    onChange={(e) => setPortalPinConfirm(e.target.value.replace(/\D/g, ""))}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                  />
                  <InlineError message={inlineErrors["portal-pin"]} />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
                  >
                    Update PIN
                  </button>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      {/* RATIO QUICK STAFF SIGN-IN MODAL */}
      {ratioSignInRoomId && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setRatioSignInRoomId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">
                Sign staff into {rooms.find((r) => r.id === ratioSignInRoomId)?.name}
              </h3>
              <button
                type="button"
                onClick={() => setRatioSignInRoomId(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-stone-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {scrEntries.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleStaffSignIn(st, ratioSignInRoomId)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 flex items-center justify-between text-left text-sm"
                >
                  <span className="font-medium text-stone-900">{st.name}</span>
                  <span className="text-xs text-[#0B5D44] font-semibold">Sign in</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STRUCTURED SLEEP CHECK MODAL (SEPT 2026 EYFS RULES) */}
      {sleepCheckTarget && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSleepCheckTarget(null)}
        >
          <form
            onSubmit={handleSubmitSleepCheck}
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">
                Log sleep check — {sleepCheckTarget.child.firstName} {sleepCheckTarget.child.lastName}
              </h3>
              <button
                type="button"
                onClick={() => setSleepCheckTarget(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-stone-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Observed position</label>
              <select
                value={sleepCheckForm.position}
                onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, position: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
              >
                {SLEEP_POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={sleepCheckForm.breathingNormal}
                onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, breathingNormal: e.target.checked })}
                className="h-4 w-4 accent-[#0B5D44]"
              />
              <span>Breathing normal and colour healthy</span>
            </label>

            {(() => {
              const months = calculateAgeInMonths(sleepCheckTarget.child.dob);
              return (
                <>
                  {months !== null && months < 6 && (
                    <label className="flex items-start gap-2 text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-lg p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sleepCheckForm.adultInRoomConfirmed}
                        onChange={(e) =>
                          setSleepCheckForm({ ...sleepCheckForm, adultInRoomConfirmed: e.target.checked })
                        }
                        className="h-4 w-4 mt-0.5 accent-[#0B5D44]"
                      />
                      <span>Under 6 months: confirm an adult remained in the room continuously.</span>
                    </label>
                  )}
                  {months !== null && months <= 12 && (
                    <label className="flex items-start gap-2 text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-lg p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sleepCheckForm.cotEmptyConfirmed}
                        onChange={(e) =>
                          setSleepCheckForm({ ...sleepCheckForm, cotEmptyConfirmed: e.target.checked })
                        }
                        className="h-4 w-4 mt-0.5 accent-[#0B5D44]"
                      />
                      <span>12 months and under: confirm cot is clear with no loose bedding or toys.</span>
                    </label>
                  )}
                </>
              );
            })()}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Notes (optional)</label>
              <input
                type="text"
                value={sleepCheckForm.notes}
                onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, notes: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <InlineError message={inlineErrors["sleep-check-modal"]} />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSleepCheckTarget(null)}
                className="min-h-[44px] px-4 rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sleepCheckBusy}
                className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-semibold hover:bg-[#094a36] disabled:opacity-60"
              >
                {sleepCheckBusy ? "Saving…" : "Save check"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CHILD PROFILE MODAL (WITH MANAGER/DSL PIN RESET & AUTHORISED COLLECTORS) */}
      {profileChild && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setProfileChildId(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-5 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-stone-900">
                  {profileChild.firstName} {profileChild.lastName}
                </h3>
                <p className="text-xs text-stone-600">
                  DOB: {formatUkDate(profileChild.dob)} ({formatChildAge(profileChild.dob)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileChildId(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-stone-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-sm space-y-1 text-stone-700">
              <p>
                <strong>Guardian:</strong> {profileChild.guardianName || "Not recorded"} ({profileChild.guardianPhone || "—"})
              </p>
              <p>
                <strong>Allergies:</strong> {hasRealAllergy(profileChild.allergies) ? profileChild.allergies : "None recorded"}
              </p>
            </div>

            {/* Authorised Collectors */}
            <div className="pt-3 border-t border-stone-200 space-y-2">
              <h4 className="text-sm font-semibold text-stone-900">Authorised collectors</h4>
              <ul className="list-disc pl-5 text-sm text-stone-700 space-y-0.5">
                {(profileChild.authorisedCollectors || []).map((col) => (
                  <li key={col}>{col}</li>
                ))}
              </ul>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCollectorName}
                  onChange={(e) => setNewCollectorName(e.target.value)}
                  placeholder="Add authorised collector"
                  className="flex-1 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => handleAddAuthorisedCollector(profileChild)}
                  className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
                >
                  Add
                </button>
              </div>
              <InlineError message={inlineErrors["collector-add"]} />
            </div>

            {/* Manager / DSL Set or Reset Collection PIN */}
            {isManagerOrDslRole(currentUser.role) && (
              <div className="pt-3 border-t border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-stone-900">Collection PIN security</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinResetForm((v) => !v);
                      setPinResetFirst("");
                      setPinResetConfirm("");
                      clearFieldError("pin-reset");
                    }}
                    className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-800 hover:bg-stone-50"
                  >
                    {showPinResetForm ? "Cancel" : "Set / reset collection PIN"}
                  </button>
                </div>

                {showPinResetForm && (
                  <form onSubmit={(e) => handleManagerResetPin(e, profileChild)} className="space-y-2.5">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      placeholder="New 4-digit PIN"
                      value={pinResetFirst}
                      onChange={(e) => setPinResetFirst(e.target.value.replace(/\D/g, ""))}
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      placeholder="Confirm 4-digit PIN"
                      value={pinResetConfirm}
                      onChange={(e) => setPinResetConfirm(e.target.value.replace(/\D/g, ""))}
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                    <InlineError message={inlineErrors["pin-reset"]} />
                    <button
                      type="submit"
                      disabled={pinResetBusy}
                      className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-semibold hover:bg-[#094a36] disabled:opacity-60"
                    >
                      {pinResetBusy ? "Saving…" : "Save new PIN"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAFF PROFILE MODAL */}
      {profileStaff && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setProfileStaffId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-stone-900">{profileStaff.name}</h3>
              <button
                type="button"
                onClick={() => setProfileStaffId(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-stone-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-sm text-stone-700 space-y-1">
              <p>
                <strong>Role:</strong> {profileStaff.role}
              </p>
              <p>
                <strong>Qualification:</strong> {profileStaff.qualificationLevel || "Not recorded"}
              </p>
              <p>
                <strong>Paediatric First Aid expiry:</strong>{" "}
                {profileStaff.pfaExpiry ? formatUkDate(profileStaff.pfaExpiry) : "Not recorded"}
              </p>
              <p>
                <strong>Safeguarding expiry:</strong>{" "}
                {profileStaff.sgExpiry ? formatUkDate(profileStaff.sgExpiry) : "Not recorded"}
              </p>
              <p>
                <strong>DBS ref:</strong> {profileStaff.dbsRef || "Not recorded"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FIXED-POSITION LAYOUT-SAFE TOAST (ZERO PAGE SHIFT) */}
      <div
        aria-live="polite"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:bottom-6 sm:right-6 z-50 w-[calc(100%-2rem)] sm:w-auto sm:max-w-md pointer-events-none"
      >
        {toast && (
          <div
            className={`pointer-events-auto rounded-xl shadow-lg px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 border ${
              toast.tone === "success"
                ? "bg-[#0B5D44] text-white border-emerald-800"
                : "bg-red-700 text-white border-red-900"
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 rounded hover:bg-white/15 shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
