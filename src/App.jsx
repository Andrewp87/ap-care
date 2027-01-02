import React, { useEffect, useMemo, useRef, useState } from "react";
import useLocalDraft, { makeDraftKey } from "./lib/useLocalDraft";
import DraftBanner from "./components/DraftBanner";
import StaffPinLock from "./components/StaffPinLock";
import ErrorBoundary from "./components/ErrorBoundary";
import ENGLAND_EYFS_2026 from "./config/compliance/englandEyfs2026";
import BRAND from "./config/brand";
import { schemaHeadersForRestPath } from "./lib/dbSchema";
import { checkRoomQualifications } from "./lib/qualifications";
import {
  REFERRAL_OPTIONS,
  SAFEGUARDING_STATUSES,
  describeReferrals,
  getSafeguardingEntries,
  needsReferralCheck,
} from "./lib/referrals";
import {
  buildSyncPayload,
  getUnaccountedSummary,
  isTransientOfflineError,
  loadRollCallStore,
  makeRollCallId,
  saveRollCallStore,
} from "./lib/rollCallStorage";
import {
  normalizeStructuredAllergies,
  summarizeAllergyEntries,
  validateStructuredAllergies,
} from "./lib/allergies";
import AllergyEntriesEditor from "./components/AllergyEntriesEditor";
import useFloorRealtime, { applyRealtimeRow } from "./hooks/useFloorRealtime";
import GroupedNav from "./components/GroupedNav";
import ChildProfileModal from "./components/ChildProfileModal";
import FloorRiskBadges from "./components/FloorRiskBadges";
import SettingsTab from "./components/SettingsTab";
import ParentPortalShell from "./components/ParentPortalShell";
import SuggestedActivities from "./components/SuggestedActivities";
import AbsenceFollowUpPanel from "./components/AbsenceFollowUpPanel";
import SendProvisionsPanel from "./components/SendProvisionsPanel";
import TwoStepAuthPanel from "./components/TwoStepAuthPanel";
import PrivacyNoticeModal from "./components/PrivacyNoticeModal";
import PlatformAdminPanel from "./components/PlatformAdminPanel";
import {
  fetchAuthUserFactors,
  getTokenAal,
  requestPasswordReset,
  updatePasswordWithToken,
} from "./lib/mfaAuth";
import SaferSleepPanel from "./components/SaferSleepPanel";
import MedicationRecordsPanel from "./components/MedicationRecordsPanel";
import { fetchAllActiveRows, mergeUniqueById } from "./lib/pagedFetch";
import PagedHistoryPanel from "./components/PagedHistoryPanel";
import VisitorSignInPanel from "./components/VisitorSignInPanel";
import KitchenAllergyMatrix from "./components/KitchenAllergyMatrix";
import ScrManagerSection from "./components/ScrManagerSection";
import CreateInvoiceForm from "./components/CreateInvoiceForm";
import AmendmentTrail from "./components/AmendmentTrail";
import ArchivedChildrenPanel from "./components/ArchivedChildrenPanel";
import MealtimePfaPanel from "./components/MealtimePfaPanel";
import OutingsPanel from "./components/OutingsPanel";
import SettingTeamPanel from "./components/SettingTeamPanel";
import ExportsPanel from "./components/ExportsPanel";
import SupportAccessPanel from "./components/SupportAccessPanel";
import ChokingIncidentsPanel from "./components/ChokingIncidentsPanel";
import PhysicalInterventionsPanel from "./components/PhysicalInterventionsPanel";
import BodyMapEditor from "./components/BodyMapEditor";
import PrivateMediaPreview from "./components/PrivateMediaPreview";
import AlertsCentreModal, { computeLiveSettingAlerts } from "./components/AlertsCentreModal";
import OfflineSyncBanner from "./components/OfflineSyncBanner";
import BookingPatternsPanel from "./components/BookingPatternsPanel";
import {
  buildChildMediaPath,
  uploadPrivateFile,
  validateUploadFile,
} from "./lib/storageMedia";
import {
  enqueueOfflineAction,
  flushOfflineQueue,
  isOfflineNetworkError,
  loadOfflineQueue,
  removeOfflineAction,
} from "./lib/offlineQueue";
import ChildContactsFields, {
  buildContactsPayload,
  createEmptyContactsState,
} from "./components/ChildContactsFields";

const SESSION_STORAGE_KEY = "apcare_session_v1";
const LOCKED_STORAGE_KEY = "apcare_locked_v1";
const LAST_ACTIVE_STORAGE_KEY = "apcare_last_active_v1";
const LOGOUT_REASON_KEY = "apcare_logout_reason";
const INVITE_TOKEN_STORAGE_KEY = "apcare_pending_invite_v1";
const DRAFT_KEY_PREFIX = "apcare_draft:";
const IDLE_LOCK_MS = 5 * 60 * 1000; // 5 minutes
const STAFF_ROLES = ["site_owner", "setting_manager_dsl", "manager", "floor_practitioner"];
const LEADER_MFA_ROLES = new Set(["site_owner", "setting_manager_dsl", "manager"]);
// Brief Q3: Set VITE_ENFORCE_LEADER_MFA=true (and core.apcare_enforce_leader_mfa() -> true) to re-enable mandatory leader 2FA.
const ENFORCE_LEADER_MFA =
  String(import.meta.env.VITE_ENFORCE_LEADER_MFA || "").toLowerCase() === "true";
const PRESCRIBERS = ["Doctor", "Dentist", "Nurse", "Pharmacist"]; // EYFS 2026 para 3.61

// Locked state must survive a refresh, otherwise reloading the page bypasses the lock.
function readInitialLock() {
  if (typeof window === "undefined") return false;
  try {
    if (!window.localStorage.getItem(SESSION_STORAGE_KEY)) return false;
    if (window.localStorage.getItem(LOCKED_STORAGE_KEY) === "1") return true;
    const last = Number(window.localStorage.getItem(LAST_ACTIVE_STORAGE_KEY) || 0);
    return !last || Date.now() - last > IDLE_LOCK_MS;
  } catch {
    return true;
  }
}

function getSupabaseUrl() {
  return (
    (typeof window !== "undefined" &&
      (window.__VITE_ENV__?.VITE_SUPABASE_URL || window.__VITE_SUPABASE_URL__)) ||
    (typeof process !== "undefined" && process.env?.VITE_SUPABASE_URL) ||
    ""
  );
}

function getSupabaseAnonKey() {
  return (
    (typeof window !== "undefined" &&
      (window.__VITE_ENV__?.VITE_SUPABASE_ANON_KEY || window.__VITE_SUPABASE_ANON_KEY__)) ||
    (typeof process !== "undefined" && process.env?.VITE_SUPABASE_ANON_KEY) ||
    ""
  );
}

const CHILDREN_SAFE_SELECT = [
  "id",
  "setting_id",
  "first_name",
  "last_name",
  "date_of_birth",
  "room_id",
  "key_person_id",
  "key_person_name",
  "allergies",
  "allergies_structured",
  "authorised_collectors",
  "guardian_name",
  "guardian_phone",
  "parents_details",
  "lives_with",
  "emergency_contacts",
  "expected_days",
  "weaning_stage",
  "other_pr_contacts",
  "authorised_collectors_structured",
  "photo_consent",
  "photo_consent_updated_at",
  "photo_consent_updated_by",
  "archived",
  "created_at",
].join(",");

const AGE_BAND_LABELS = {
  under2: "Under 2s",
  age2: "2-year-olds",
  age3plus: "3–4 years",
};

const EYFS_AREAS = [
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
  "Sensory and Physical",
];

const APDR_STAGES = ["Assess", "Plan", "Do", "Review"];

const SAFEGUARDING_CATEGORIES = [
  "Observation / Concern",
  "Disclosure",
  "Physical / Injury",
  "Neglect",
  "Emotional / Behavioural",
  "Allegation Against Staff (LADO)",
  "Domestic / Family Context",
  "Other",
];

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

function formatMoneyGBP(value) {
  const num = Number(value || 0);
  return `£${num.toFixed(2)}`;
}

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

function calculateAgeInMonths(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return months;
}

function getChildAgeBand(dob) {
  const m = calculateAgeInMonths(dob);
  if (m === null) return null;
  if (m < 24) return "under2";
  if (m < 36) return "age2";
  return "age3plus";
}

function isPfaValid(pfaExpiry) {
  const val = String(pfaExpiry || "").trim();
  if (!val) return false;
  if (/^active$/i.test(val)) return true;
  if (/^(expired|none|n\/a)$/i.test(val)) return false;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return false;
  return d >= new Date(ukTodayISO());
}

function requiredStaffForChildren(childrenInRoom, staffInRoom) {
  if (!childrenInRoom || childrenInRoom.length === 0) return 0;
  const hasQts = (staffInRoom || []).some((st) => Boolean(st?.has_qts_eyps_eyts));
  let ratioSum = 0;
  for (const child of childrenInRoom) {
    const band = getChildAgeBand(child.date_of_birth);
    if (band === "under2") ratioSum += 1 / 3;
    else if (band === "age2") ratioSum += 1 / 5;
    else ratioSum += 1 / (hasQts ? 13 : 8);
  }
  return Math.ceil(ratioSum - 1e-9);
}

function isPreviousUkDay(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  try {
    const dayStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
    return dayStr < ukTodayISO();
  } catch {
    return false;
  }
}

function plural(count, singular, pluralWord) {
  return `${count} ${count === 1 ? singular : pluralWord}`;
}

function friendlyErrorMessage(err, userRole = "") {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "No connection – not saved. Check Wi-Fi and try again.";
  }
  const msg = String(err?.message || "");
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return "No connection – not saved. Check Wi-Fi and try again.";
  }
  if (err?.status === 401) {
    return "Your sign-in has ended, so this was not saved. Copy anything you need, then sign out and sign in again.";
  }

  if (err?.body) {
    try {
      const parsed = JSON.parse(err.body);
      if (parsed.code === "P0001" && parsed.message) {
        return parsed.message;
      }
    } catch {
      // fall through
    }
  }

  const role = String(userRole || "").toLowerCase();
  if (role === "site_owner" || role === "setting_manager_dsl" || role === "manager") {
    if (err?.body) {
      try {
        const parsed = JSON.parse(err.body);
        const code = parsed.code ? `${parsed.code}: ` : "";
        const detail = parsed.message || parsed.error_description || parsed.details || err.body;
        return `${code}${detail}`;
      } catch {
        return err.body;
      }
    }
    if (msg) return msg;
  }
  return "Couldn't save – please try again. If it keeps happening, tell your manager.";
}

const INITIAL_ITMP_FORM = {
  childId: "",
  developmentalArea: EYFS_AREAS[0],
  notice: "",
  recognise: "",
  respond: "",
  reflect: "",
  flagForDiscussion: false,
  barrierNote: "",
  linkedIlpId: "",
};

const INITIAL_APDR_FORM = {
  childId: "",
  areaOfNeed: SEND_AREAS[0],
  apdrStage: "Assess",
  strengths: "",
  targets: "",
  strategies: "",
  provisionSummary: "",
  responsibleLead: "",
  reviewDate: "",
  assessSummary: "",
  reviewOutcome: "",
};

// "get" works the date out each time, so an app left open overnight does not offer yesterday.
const INITIAL_TYC_FORM = {
  childId: "",
  get completedDate() {
    return ukTodayISO();
  },
  clSummary: "",
  pdSummary: "",
  psedSummary: "",
  parentVoice: "",
  areasLessThanExpected: "",
  delayConcerns: "",
  plannedStrategies: "",
  healthVisitorDate: "",
  linkedApdrId: "",
};

const INITIAL_SG_FORM = {
  childId: "",
  get incidentDate() {
    return ukTodayISO();
  },
  category: SAFEGUARDING_CATEGORIES[0],
  anatomicalZone: "None / Not applicable",
  summary: "",
  actionTaken: "",
  refSocialCare: false,
  refPolice: false,
  refLado: false,
  refOfsted: false,
  referralNotes: "",
  outcome: "",
};

const INITIAL_MSG_FORM = { childId: "", recipientUserId: "", text: "" };

const INITIAL_ENROL_FORM = {
  firstName: "",
  lastName: "",
  dob: "",
  roomId: "",
  keyPersonId: "",
  keyPersonName: "",
  noKnownAllergies: false,
  allergies: "",
  allergiesStructured: [],
  weaningStage: "",
  photoConsent: false,
  guardianName: "",
  guardianPhone: "",
  initialPin: "", // Excluded from drafts
};

const INITIAL_MAR_CONSENT_FORM = {
  childId: "",
  medicineName: "",
  doseAmount: "",
  doseUnit: "ml",
  minIntervalHours: "",
  maxDosesPer24h: "",
  reason: "",
  doseTimes: "",
  isPrescribed: false,
  prescriberRole: "",
  get validFrom() {
    return ukTodayISO();
  },
  validTo: "",
  signedByParent: "",
};

const INITIAL_MAR_DOSE_FORM = {
  consentId: "",
  doseAmount: "",
  doseUnit: "ml",
  witnessedBy: "",
  parentInformedNow: false,
};

function makeInitialAccForm() {
  return {
    childId: "",
    date: ukTodayISO(),
    accidentTime: ukTimeNow(),
    isExistingInjury: false,
    bodyMapMarks: [],
    ofstedNotifiable: false,
    location: "",
    injurySummary: "",
    firstAidGiven: "",
    staffInvolved: "",
    witnesses: "",
    parentInformedStatus: "not_yet",
    parentInformedDate: "",
    parentInformedTime: "",
    parentInformedBy: "",
    guardianSigned: false,
    signedByName: "",
  };
}

const APDR_EDIT_FIELDS = [
  ["areaOfNeed", "Area of need", SEND_AREAS],
  ["assessSummary", "Assessment summary", "area"],
  ["strengths", "Child's strengths & interests *", "area", true],
  ["targets", "Targets / desired outcomes *", "area", true],
  ["strategies", "Strategies & adjustments *", "area", true],
  ["provisionSummary", "Provision summary", "area"],
  ["responsibleLead", "Responsible lead", "text"],
  ["reviewDate", "Review date", "date"],
  ["reviewOutcome", "Review outcome", "area"],
  ["stageNote", "Note for the history (optional)", "text"],
];

const TYC_EDIT_FIELDS = [
  ["completedDate", "Completed date *", "date", true],
  ["parentVoice", "Parents' Voice", "area"],
  ["clSummary", "Communication and Language *", "area", true],
  ["pdSummary", "Physical Development *", "area", true],
  ["psedSummary", "Personal, Social and Emotional Development *", "area", true],
  ["areasLessThanExpected", "Areas where progress is less than expected", "area"],
  ["delayConcerns", "Any possible developmental delay or SEN concerns", "area"],
  ["plannedStrategies", "Planned activities & strategies", "area"],
  ["healthVisitorDate", "Health Visitor review date", "date"],
  ["editNote", "Note for the history (optional)", "text"],
];

// Labelled box for the SEND and two-year edit windows. kind: "area", "text", "date" or a list.
function EditField({ id, label, kind, required = false, value, onChange }) {
  const box = {
    id,
    required,
    value: value || "",
    onChange: (e) => onChange(e.target.value),
    className: "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm",
  };
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium mb-1">{label}</label>
      {Array.isArray(kind) ? (
        <select {...box}>
          {(value && !kind.includes(value) ? [value, ...kind] : kind).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : kind === "area" ? (
        <textarea rows={2} {...box} />
      ) : (
        <input type={kind} {...box} />
      )}
    </div>
  );
}

function HistoryList({ items }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <div className="border-t border-stone-200 pt-3 space-y-1 text-xs text-stone-700">
      <h3 className="text-sm font-semibold text-stone-900">History ({items.length})</h3>
      {[...items].reverse().map((h, i) => (
        <p key={i}>
          {formatDateTimeUK(h.at)} · {h.stage ? `${h.stage} · ` : ""}{h.by}: {h.note}
        </p>
      ))}
    </div>
  );
}

export default function App() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();
  const hasLiveEnv = Boolean(supabaseUrl && supabaseAnonKey);

  // Auth & Session (NEVER auto-saved to drafts)
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState(() => {
    try {
      const msg = window.sessionStorage.getItem(LOGOUT_REASON_KEY) || "";
      window.sessionStorage.removeItem(LOGOUT_REASON_KEY);
      return msg;
    } catch {
      return "";
    }
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(false);
  const [resetMode, setResetMode] = useState("login"); // "login" | "forgot" | "recovery"
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [recoveryToken, setRecoveryToken] = useState("");
  const [newPassword1, setNewPassword1] = useState("");
  const [newPassword2, setNewPassword2] = useState("");
  const [pendingMfa, setPendingMfa] = useState(null); // { session, profile, factorId, required, isPlatformAdmin, roleLabel }
  const [pendingInviteToken, setPendingInviteToken] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      const params = new window.URLSearchParams(window.location.search || "");
      const fromUrl = (params.get("invite") || "").trim();
      if (fromUrl) {
        window.sessionStorage.setItem(INVITE_TOKEN_STORAGE_KEY, fromUrl);
        return fromUrl;
      }
      return (window.sessionStorage.getItem(INVITE_TOKEN_STORAGE_KEY) || "").trim();
    } catch {
      return "";
    }
  });
  const clearPendingInviteToken = () => {
    setPendingInviteToken("");
    try {
      window.sessionStorage.removeItem(INVITE_TOKEN_STORAGE_KEY);
      if (typeof window !== "undefined" && window.location.search.includes("invite=")) {
        const params = new window.URLSearchParams(window.location.search);
        params.delete("invite");
        const nextSearch = params.toString();
        window.history.replaceState(
          null,
          "",
          window.location.pathname + (nextSearch ? `?${nextSearch}` : "") + (window.location.hash || "")
        );
      }
    } catch {
      // ignore storage/history errors
    }
  };
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const [isLocked, setIsLockedState] = useState(readInitialLock);
  const isLockedRef = useRef(isLocked);
  const setIsLocked = (next) => {
    isLockedRef.current = Boolean(next);
    try {
      if (next) window.localStorage.setItem(LOCKED_STORAGE_KEY, "1");
      else {
        window.localStorage.removeItem(LOCKED_STORAGE_KEY);
        window.localStorage.setItem(LAST_ACTIVE_STORAGE_KEY, String(Date.now()));
      }
    } catch {
      // storage unavailable: the in-memory lock still applies
    }
    setIsLockedState(next);
  };

  // Navigation & Global UI
  const [activeTab, setActiveTab] = useState("floor");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [loadFailures, setLoadFailures] = useState([]);

  // Core Tenant State
  const [settingInfo, setSettingInfo] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [floorPfaList, setFloorPfaList] = useState([]);
  const [staffLoadError, setStaffLoadError] = useState("");
  const [childAttendance, setChildAttendance] = useState([]);
  const [staffAttendance, setStaffAttendance] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [sleepChecks, setSleepChecks] = useState([]);
  const [medConsents, setMedConsents] = useState([]);
  const [medLogs, setMedLogs] = useState([]);
  const [accidentReports, setAccidentReports] = useState([]);

  // Multi-Tab Data
  const [observations, setObservations] = useState([]);
  const [ilpPlans, setIlpPlans] = useState([]);
  const [twoYearChecks, setTwoYearChecks] = useState([]);
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [visitorLogs, setVisitorLogs] = useState([]);
  const [absenceFollowUps, setAbsenceFollowUps] = useState([]);
  const [provisionRecords, setProvisionRecords] = useState([]);
  const [parentLinks, setParentLinks] = useState([]);
  const [emailOutbox, setEmailOutbox] = useState([]);
  const [alertAcks, setAlertAcks] = useState([]);
  const [showAlertsCentre, setShowAlertsCentre] = useState(false);
  const [bookingPatterns, setBookingPatterns] = useState([]);
  const [dailyLogs, setDailyLogs] = useState([]);
  const [openChokingAlerts, setOpenChokingAlerts] = useState([]);
  const [openPhysAlerts, setOpenPhysAlerts] = useState([]);

  // Offline / Poor Wi-Fi Floor Queue State
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine !== false
  );
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [offlineSyncing, setOfflineSyncing] = useState(false);
  const offlineSyncInFlightRef = useRef(false);

  // Observation photo upload & Quick Daily Care Log state
  const [itmpPhotoFile, setItmpPhotoFile] = useState(null);
  const [itmpPhotoError, setItmpPhotoError] = useState("");
  const [dailyLogForm, setDailyLogForm] = useState({
    childId: "",
    logType: "Meal / Snack",
    note: "",
  });
  const [dailyLogBusy, setDailyLogBusy] = useState(false);

  // Fire Roll Call & Staff Sign-Out Confirm (offline-first, persisted on device)
  const [activeRollCall, setActiveRollCall] = useState(null);
  const [rollCallEntries, setRollCallEntries] = useState([]);
  const [rollCallStartModal, setRollCallStartModal] = useState(false);
  const [rollCallEndConfirm, setRollCallEndConfirm] = useState(false);
  const [rollCallEarlyEndReason, setRollCallEarlyEndReason] = useState("");
  const [rollCallEarlyEndError, setRollCallEarlyEndError] = useState("");
  const [rollCallStaff, setRollCallStaff] = useState([]);
  const [rollCallVisitors, setRollCallVisitors] = useState([]);
  const [rollCallVisitorInput, setRollCallVisitorInput] = useState("");
  const [pendingRollCallCount, setPendingRollCallCount] = useState(0);
  const [rollCallOfflineNotice, setRollCallOfflineNotice] = useState(false);
  const [staffSignOutConfirm, setStaffSignOutConfirm] = useState(null);
  const endedRollCallsRef = useRef(new Set());
  const rollCallSyncInFlightRef = useRef(false);
  const activeRollCallRef = useRef(null);
  activeRollCallRef.current = activeRollCall;

  // Detail / Edit Modals
  const [selectedApdr, setSelectedApdr] = useState(null);
  const [apdrEditForm, setApdrEditForm] = useState(null);
  const [apdrEditBusy, setApdrEditBusy] = useState(false);
  const [selectedTyc, setSelectedTyc] = useState(null);
  const [tycEditForm, setTycEditForm] = useState(null);
  const [tycEditBusy, setTycEditBusy] = useState(false);

  // Staff Room Assignment Picker
  const [staffRoomChoice, setStaffRoomChoice] = useState({});

  const draftEnabled = Boolean(profile?.id);

  // Layer 1 ITMP Form (Drafted)
  const itmpDraft = useLocalDraft(
    makeDraftKey("itmp_obs", profile),
    INITIAL_ITMP_FORM,
    { enabled: draftEnabled }
  );
  const itmpForm = itmpDraft.value;
  const setItmpForm = itmpDraft.setValue;
  const [itmpBusy, setItmpBusy] = useState(false);

  // Layer 2 APDR Form (Drafted)
  const apdrDraft = useLocalDraft(
    makeDraftKey("send_apdr", profile),
    INITIAL_APDR_FORM,
    { enabled: draftEnabled }
  );
  const apdrForm = apdrDraft.value;
  const setApdrForm = apdrDraft.setValue;
  const [apdrBusy, setApdrBusy] = useState(false);

  // Layer 3 Two-Year Check Form (Drafted)
  const tycDraft = useLocalDraft(
    makeDraftKey("two_year_check", profile),
    INITIAL_TYC_FORM,
    { enabled: draftEnabled }
  );
  const tycForm = tycDraft.value;
  const setTycForm = tycDraft.setValue;
  const [tycBusy, setTycBusy] = useState(false);

  // Safeguarding Vault Form (Drafted)
  const sgDraft = useLocalDraft(
    makeDraftKey("safeguarding", profile),
    INITIAL_SG_FORM,
    { enabled: false } // never write safeguarding text to the device
  );
  const sgForm = sgDraft.value;
  const setSgForm = sgDraft.setValue;
  const [sgBusy, setSgBusy] = useState(false);
  // Safeguarding follow-up form stays strictly in memory (never written to device drafts)
  const [sgFollowUpRecordId, setSgFollowUpRecordId] = useState("");
  const [sgFollowUpForm, setSgFollowUpForm] = useState(null);
  const [sgFollowUpBusy, setSgFollowUpBusy] = useState(false);

  // Family Messaging Form (Drafted)
  const msgDraft = useLocalDraft(
    makeDraftKey("family_message", profile),
    INITIAL_MSG_FORM,
    { enabled: draftEnabled }
  );
  const msgForm = msgDraft.value;
  const setMsgForm = msgDraft.setValue;
  const [msgBusy, setMsgBusy] = useState(false);

  // Parent Portal State (Home Voice drafted; PINs NEVER drafted)
  const [portalChildId, setPortalChildId] = useState("");
  const [portalPin1, setPortalPin1] = useState("");
  const [portalPin2, setPortalPin2] = useState("");
  const portalVoiceDraft = useLocalDraft(
    makeDraftKey("home_voice", profile),
    { text: "" },
    { enabled: draftEnabled }
  );
  const portalVoice = portalVoiceDraft.value.text;
  const setPortalVoice = (nextText) =>
    portalVoiceDraft.setValue((prev) => ({ ...prev, text: nextText }));
  const [portalVoiceBusy, setPortalVoiceBusy] = useState(false);

  // Fixed-position Layout-Safe Toast
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (tone, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ tone, message });
    if (tone === "success") {
      toastTimerRef.current = setTimeout(() => setToast(null), 4000);
    }
  };

  // Sign-out Modal State (PIN NEVER drafted)
  const [signOutChild, setSignOutChild] = useState(null);
  const [signOutCollector, setSignOutCollector] = useState("");
  const [signOutCustomCollector, setSignOutCustomCollector] = useState("");
  const [signOutPhotoIdChecked, setSignOutPhotoIdChecked] = useState(false);
  const [signOutPin, setSignOutPin] = useState("");
  const [signOutNoPinMode, setSignOutNoPinMode] = useState(false);
  const [signOutReason, setSignOutReason] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [signOutBusy, setSignOutBusy] = useState(false);

  // Child Profile, Edit/Archive & PIN Reset Modal (PIN NEVER drafted)
  const [profileChild, setProfileChild] = useState(null);
  const [editChildForm, setEditChildForm] = useState(null);
  const [editChildBusy, setEditChildBusy] = useState(false);
  const [newPin1, setNewPin1] = useState("");
  const [newPin2, setNewPin2] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);

  // Enrol Child Form (Drafted; initialPin stripped on save/restore)
  const enrolDraft = useLocalDraft(
    makeDraftKey("enrol_child", profile),
    INITIAL_ENROL_FORM,
    { enabled: draftEnabled }
  );
  const [enrolPin, setEnrolPin] = useState(""); // held in memory only, never drafted
  const enrolForm = { ...INITIAL_ENROL_FORM, ...enrolDraft.value, initialPin: enrolPin };
  const setEnrolForm = (updater) =>
    enrolDraft.setValue((prev) => {
      const base = { ...INITIAL_ENROL_FORM, ...prev, initialPin: "" };
      const next = typeof updater === "function" ? updater(base) : updater;
      return { ...next, initialPin: "" };
    });
  const [enrolError, setEnrolError] = useState("");
  const [enrolBusy, setEnrolBusy] = useState(false);

  const enrolContactsDraft = useLocalDraft(
    makeDraftKey("enrol_contacts", profile),
    createEmptyContactsState(true),
    { enabled: draftEnabled }
  );
  const enrolContacts = enrolContactsDraft.value;
  const setEnrolContacts = enrolContactsDraft.setValue;

  // Medication Consent Form (Drafted)
  const marConsentDraft = useLocalDraft(
    makeDraftKey("med_consent", profile),
    INITIAL_MAR_CONSENT_FORM,
    { enabled: draftEnabled }
  );
  const marConsentForm = marConsentDraft.value;
  const setMarConsentForm = marConsentDraft.setValue;
  const [marConsentError, setMarConsentError] = useState("");
  const [marConsentBusy, setMarConsentBusy] = useState(false);

  // Record Dose Form (Drafted)
  const marDoseDraft = useLocalDraft(
    makeDraftKey("med_dose", profile),
    INITIAL_MAR_DOSE_FORM,
    { enabled: draftEnabled }
  );
  const marDoseForm = marDoseDraft.value;
  const setMarDoseForm = marDoseDraft.setValue;
  const [marDoseError, setMarDoseError] = useState("");
  const [marDoseBusy, setMarDoseBusy] = useState(false);
  const [marOverrideOpen, setMarOverrideOpen] = useState(false);
  const [marOverrideReason, setMarOverrideReason] = useState("");

  // Accident Report Form (Drafted)
  const accDraft = useLocalDraft(
    makeDraftKey("accident_report", profile),
    makeInitialAccForm(),
    { enabled: draftEnabled }
  );
  const accForm = accDraft.value;
  const setAccForm = accDraft.setValue;
  const [accError, setAccError] = useState("");
  const [accBusy, setAccBusy] = useState(false);
  const [accNotifyId, setAccNotifyId] = useState("");
  const [accNotifySigned, setAccNotifySigned] = useState(false);
  const [accNotifyName, setAccNotifyName] = useState("");
  const [accNotifyBusy, setAccNotifyBusy] = useState(false);
  const [ofstedNotifyId, setOfstedNotifyId] = useState("");
  const [ofstedRefInput, setOfstedRefInput] = useState("");
  const [ofstedBusy, setOfstedBusy] = useState(false);

  // Role helpers
  const roleLower = String(profile?.role || "").toLowerCase();
  const isManagerOrDsl =
    roleLower === "site_owner" ||
    roleLower === "setting_manager_dsl" ||
    roleLower === "manager";
  const isSiteOwnerOrDsl =
    roleLower === "site_owner" || roleLower === "setting_manager_dsl";
  const isStaff = STAFF_ROLES.includes(roleLower);

  const formatError = (err) => friendlyErrorMessage(err, profile?.role);

  // Restore & refresh persisted Supabase session on page reload
  useEffect(() => {
    if (!hasLiveEnv || typeof window === "undefined") return;
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return;

    let cancelled = false;
    (async () => {
      let saved = null;
      try {
        saved = JSON.parse(raw);
        if (!saved?.accessToken || !saved?.userId) return;
        sessionRef.current = saved;

        const nowSec = Math.floor(Date.now() / 1000);
        if (saved.refreshToken && (!saved.expiresAt || saved.expiresAt - nowSec < 300)) {
          saved = await refreshSession();
          if (!saved) {
            sessionRef.current = null;
            window.localStorage.removeItem(SESSION_STORAGE_KEY);
            return;
          }
        }

        const profileRows = await supabaseFetch(
          `/rest/v1/profiles?id=eq.${saved.userId}&select=id,setting_id,full_name,role`,
          {},
          saved.accessToken
        );
        const nextProfile = Array.isArray(profileRows) ? profileRows[0] : null;
        if (!cancelled && nextProfile?.setting_id) {
          saved = sessionRef.current || saved; // may have been renewed by the request above
          const restoredRole = String(nextProfile.role || "").toLowerCase();
          if (ENFORCE_LEADER_MFA && LEADER_MFA_ROLES.has(restoredRole) && getTokenAal(saved.accessToken) !== "aal2") {
            let leaderFactorId = null;
            try {
              const { factors } = await fetchAuthUserFactors(
                supabaseUrl,
                supabaseAnonKey,
                saved.accessToken
              );
              leaderFactorId =
                (factors || []).find(
                  (f) => f.factor_type === "totp" && f.status === "verified"
                )?.id || null;
            } catch {
              // allow enrolment if factors check failed
            }
            if (!cancelled) {
              setPendingMfa({
                session: saved,
                profile: nextProfile,
                factorId: leaderFactorId,
                required: true,
                roleLabel: restoredRole.replace(/_/g, " "),
              });
            }
            return;
          }
          const updatedSession = { ...saved, profile: nextProfile };
          sessionRef.current = updatedSession;
          try {
            window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
          } catch {
            // ignore storage errors
          }
          setIsPlatformAdmin(false);
          setSession(updatedSession);
          setProfile(nextProfile);
          if (!isLockedRef.current) {
            setInitialLoading(true);
            await loadTenantData(updatedSession, nextProfile);
          } else {
            setInitialLoading(false);
          }
        } else if (!cancelled && !nextProfile?.setting_id) {
          saved = sessionRef.current || saved;
          const status = await supabaseFetch(
            "/rest/v1/rpc/platform_status",
            { method: "POST", body: "{}" },
            saved.accessToken
          ).catch(() => null);
          if (!cancelled && status?.admin) {
            if (status.two_step) {
              setIsPlatformAdmin(true);
              setSession(saved);
              setProfile(null);
            } else {
              let factorId = null;
              try {
                const { factors } = await fetchAuthUserFactors(
                  supabaseUrl,
                  supabaseAnonKey,
                  saved.accessToken
                );
                factorId =
                  (factors || []).find(
                    (f) => f.factor_type === "totp" && f.status === "verified"
                  )?.id || null;
              } catch {
                // fallback to enrolment
              }
              setPendingMfa({
                session: saved,
                profile: null,
                factorId,
                required: true,
                isPlatformAdmin: true,
              });
            }
          }
        }
      } catch (err) {
        if (err?.status === 401 || err instanceof SyntaxError) {
          sessionRef.current = null;
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
        } else if (
          !cancelled &&
          saved?.profile?.setting_id &&
          STAFF_ROLES.includes(String(saved.profile.role || "").toLowerCase())
        ) {
          const localStore = loadRollCallStore(saved.profile.setting_id);
          if (localStore.active || localStore.pendingSync.length > 0) {
            // Allow offline refresh to keep running or finish an active fire roll call on this device.
            sessionRef.current = saved;
            setSession(saved);
            setProfile(saved.profile);
            setRollCallOfflineNotice(true);
            setInitialLoading(false);
            return;
          }
          // A lost connection must not sign anyone out.
          setAuthError("No connection. You are still signed in. Check Wi-Fi, then refresh this page.");
        } else {
          // A lost connection must not sign anyone out.
          setAuthError("No connection. You are still signed in. Check Wi-Fi, then refresh this page.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hasLiveEnv]);

  // Auto-lock shared tablet after 5 minutes of inactivity. Parents use their own devices.
  const signedIn = Boolean(session);
  useEffect(() => {
    if (!signedIn || !isStaff || isLocked) return;
    let timer = null;
    let lastWrite = 0;
    let seen = Date.now();
    // Shared between tabs, so a tab left open in the background does not lock the one in use.
    const lastSeen = () => {
      try {
        return Math.max(seen, Number(window.localStorage.getItem(LAST_ACTIVE_STORAGE_KEY)) || 0);
      } catch {
        return seen;
      }
    };
    const saveSeen = () => {
      if (seen - lastWrite < 10000) return;
      lastWrite = seen;
      try {
        window.localStorage.setItem(LAST_ACTIVE_STORAGE_KEY, String(seen));
      } catch {
        // ignore storage errors
      }
    };
    const check = () => {
      clearTimeout(timer);
      const left = IDLE_LOCK_MS - (Date.now() - lastSeen());
      if (left <= 0) setIsLocked(true);
      else timer = setTimeout(check, left);
    };
    const onActivity = () => {
      const now = Date.now();
      if (now - seen < 1000) return;
      if (now - lastSeen() >= IDLE_LOCK_MS) {
        setIsLocked(true); // the tablet was asleep past the limit
        return;
      }
      seen = now;
      saveSeen();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    saveSeen();
    check();
    const events = ["pointerdown", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [signedIn, isStaff, isLocked]);

  // Locking or signing out in one tab applies to every open tab.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LOCKED_STORAGE_KEY && e.newValue === "1") {
        isLockedRef.current = true;
        setIsLockedState(true);
      }
      if (e.key === SESSION_STORAGE_KEY && !e.newValue && sessionRef.current) window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Earlier versions saved safeguarding text on the device. Remove any that is left.
  useEffect(() => {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(DRAFT_KEY_PREFIX) && k.endsWith(":safeguarding"))
        .forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // storage unavailable
    }
  }, []);

  // Redraw every minute, so a medicine becomes due and a new day starts without a refresh.
  const [, setMinute] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setMinute((n) => n + 1), 60 * 1000);
    return () => clearInterval(id);
  }, []);
  const ukToday = ukTodayISO();
  const loadedDayRef = useRef(ukToday);
  useEffect(() => {
    if (loadedDayRef.current === ukToday) return;
    loadedDayRef.current = ukToday;
    loadTenantData();
  }, [ukToday]);

  const sessionRef = useRef(null);
  useEffect(() => {
    // Not when empty: that would wipe the saved sign-in while a page refresh is still restoring it.
    if (session) sessionRef.current = session;
  }, [session]);
  const refreshPromiseRef = useRef(null);
  const renewedAtRef = useRef(0);

  // One renewal at a time, shared by every open tab, because a renewal token is meant to be used
  // once. Returns null if the sign-in has ended. Throws if the connection failed.
  const refreshSession = () => {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;
    const renew = async () => {
      const current = sessionRef.current;
      if (!current?.refreshToken) return null;
      let next = null;
      try {
        const stored = JSON.parse(window.localStorage.getItem(SESSION_STORAGE_KEY) || "null");
        const renewedByAnotherTab =
          stored?.userId === current.userId &&
          stored.refreshToken !== current.refreshToken &&
          stored.expiresAt - Date.now() / 1000 > 60;
        if (renewedByAnotherTab) next = stored;
      } catch {
        // storage unavailable
      }
      if (!next) {
        const r = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
          method: "POST",
          headers: { apikey: supabaseAnonKey, "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: current.refreshToken }),
        });
        if (r.status >= 500 || r.status === 429) throw new Error(`HTTP ${r.status}`);
        if (!r.ok) return null;
        const data = await r.json();
        next = {
          ...current,
          accessToken: data.access_token,
          refreshToken: data.refresh_token || current.refreshToken,
          expiresAt: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
        };
        try {
          window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // storage unavailable: the renewed sign-in still works in this tab
        }
      }
      sessionRef.current = next;
      renewedAtRef.current = Date.now();
      setSession((prev) => (prev ? next : prev));
      return next;
    };
    const locks = window.navigator?.locks;
    refreshPromiseRef.current = (
      locks ? locks.request("apcare_session_refresh", renew) : renew()
    ).finally(() => {
      refreshPromiseRef.current = null;
    });
    return refreshPromiseRef.current;
  };

  // Renew the sign-in 5 minutes before it expires while the app stays open.
  useEffect(() => {
    if (!session?.refreshToken || !session?.expiresAt) return;
    const ms = Math.max(5000, session.expiresAt * 1000 - Date.now() - 5 * 60 * 1000);
    const timer = setTimeout(() => refreshSession().catch(() => {}), ms);
    return () => clearTimeout(timer);
  }, [session?.expiresAt, session?.refreshToken]);

  // Like fetch, but an expired sign-in is renewed once and the request sent again.
  const fetchWithRenewal = async (url, options = {}) => {
    const send = (accessToken) =>
      fetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${accessToken}` } });
    const res = await fetch(url, options);
    if (res.status !== 401 || !sessionRef.current?.refreshToken) return res;
    // Another request may have renewed it already. Then this one only needs the new token.
    const { accessToken } = sessionRef.current;
    if (options.headers?.Authorization !== `Bearer ${accessToken}`) {
      const retry = await send(accessToken);
      if (retry.status !== 401) return retry;
    }
    // A token renewed seconds ago is being refused for another reason, so renewing again cannot help.
    if (Date.now() - renewedAtRef.current < 10000) return res;
    const renewed = await refreshSession().catch(() => null);
    return renewed ? send(renewed.accessToken) : res;
  };

  const loadingRef = useRef(false);
  const loadAgainRef = useRef(false);
  const changedRef = useRef(false); // something was saved, or arrived live, while a load was running
  const rereadRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const supabaseFetch = async (path, options = {}, tokenOverride = null) => {
    const isReadOnlyRpc = /\/rpc\/(get_|list_|platform_status|platform_nurseries|platform_accounts|platform_activity|platform_active_support_grants|platform_support_snapshot)/.test(
      String(path || "")
    );
    const isSave = Boolean(
      options.method && options.method !== "GET" && options.method !== "HEAD" && !isReadOnlyRpc
    );
    if (isSave && loadingRef.current) changedRef.current = true;
    const token = tokenOverride || sessionRef.current?.accessToken || session?.accessToken;
    const res = await fetchWithRenewal(`${supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: token ? `Bearer ${token}` : undefined,
        "Content-Type": "application/json",
        ...schemaHeadersForRestPath(path, options.method || "GET"),
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    if (isSave && loadingRef.current) changedRef.current = true;
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      err.body = text;
      throw err;
    }
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const appendAudit = async (category, actionDescription) => {
    if (!session || !profile?.setting_id) return;
    try {
      await supabaseFetch("/rest/v1/audit_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: profile.setting_id,
          actor_name: profile.full_name || session.email || "Staff",
          category,
          action_description: actionDescription,
          legal_basis: "EYFS 2026",
          integrity_hash: `h-${Date.now().toString(36)}`,
        }),
      });
    } catch (e) {
      console.error("Audit log failed:", e);
    }
  };

  const realtimeStatus = useFloorRealtime({
    enabled: Boolean(hasLiveEnv && isStaff && session?.accessToken && profile?.setting_id && !isLocked),
    supabaseUrl,
    supabaseAnonKey,
    accessToken: session?.accessToken,
    settingId: profile?.setting_id,
    onTableChange: (table, eventType, record, oldRecord) => {
      if (loadingRef.current) changedRef.current = true;
      if (table === "child_attendance") {
        setChildAttendance((prev) => applyRealtimeRow(prev, eventType, record, oldRecord));
      } else if (table === "staff_attendance") {
        setStaffAttendance((prev) => applyRealtimeRow(prev, eventType, record, oldRecord));
      } else if (table === "sleep_logs") {
        setSleepLogs((prev) => applyRealtimeRow(prev, eventType, record, oldRecord));
      } else if (table === "sleep_checks") {
        setSleepChecks((prev) => applyRealtimeRow(prev, eventType, record, oldRecord));
      } else if (table === "medication_logs") {
        setMedLogs((prev) => applyRealtimeRow(prev, eventType, record, oldRecord));
      } else if (table === "roll_calls") {
        if (record && !record.ended_at && !endedRollCallsRef.current.has(record.id)) {
          setActiveRollCall((curr) => (curr && curr.id === record.id ? { ...curr, ...record } : record));
          if (Array.isArray(record.staff_entries) && record.staff_entries.length > 0) {
            setRollCallStaff(record.staff_entries);
          }
          if (Array.isArray(record.visitor_entries) && record.visitor_entries.length > 0) {
            setRollCallVisitors(record.visitor_entries);
          }
        } else if (record && record.ended_at) {
          endedRollCallsRef.current.add(record.id);
          setActiveRollCall((curr) => (curr && curr.id === record.id ? null : curr));
        }
      } else if (table === "roll_call_entries") {
        setRollCallEntries((prev) => {
          const active = activeRollCallRef.current;
          if (!record || (active && record.roll_call_id !== active.id)) {
            return prev;
          }
          const exists = prev.some((e) => e.child_id === record.child_id);
          if (exists) {
            return prev.map((e) => (e.child_id === record.child_id ? { ...e, ...record } : e));
          }
          return [...prev, record];
        });
      }
    },
    onFallbackPoll: () => loadTenantData(session, profile, { background: true }),
  });

  useEffect(() => {
    if (activeTab === "health") {
      setAccForm((prev) =>
        prev.injurySummary
          ? prev
          : {
              ...prev,
              date: ukTodayISO(),
              accidentTime: ukTimeNow(),
            }
      );
    }
  }, [activeTab, ukToday]);

  const loadTenantData = async (activeSession = session, activeProfile = profile, options = {}) => {
    if (!hasLiveEnv || !activeSession?.accessToken || !activeProfile?.setting_id) {
      setInitialLoading(false);
      return;
    }
    if (isLockedRef.current && !options.forceUnlock) {
      setInitialLoading(false);
      return;
    }
    // Parents load their own page. Without this, a parent's browser was also sent the whole nursery's records.
    if (!STAFF_ROLES.includes(String(activeProfile.role || "").toLowerCase())) {
      const rows = await supabaseFetch(
        `/rest/v1/settings?id=eq.${activeProfile.setting_id}&select=id,name`,
        {},
        activeSession.accessToken
      ).catch(() => null);
      if (Array.isArray(rows) && rows[0]) setSettingInfo(rows[0]);
      setInitialLoading(false);
      return;
    }
    // One load at a time, so an older, slower load can never replace newer data.
    if (loadingRef.current) {
      loadAgainRef.current = true;
      return;
    }
    loadingRef.current = true;
    changedRef.current = false;
    const isBackgroundRefresh = Boolean(options.background);
    const settingId = activeProfile.setting_id;
    const tok = sessionRef.current?.accessToken || activeSession.accessToken;
    const failedSections = [];
    // Returns null on failure so the previous data stays on screen instead of an empty list.
    // 403 means this role is not allowed the table, which is expected, so it stays empty.
    const failed = (label, emptyValue = []) => (err) => {
      if (err?.status === 403) return emptyValue;
      console.error(`Load failed (${label}):`, err);
      failedSections.push(label);
      return null;
    };
    if (!isBackgroundRefresh) setSyncing(true);
    try {
      const activeRoleLower = String(activeProfile.role || "").toLowerCase();
      const canReadScr =
        activeRoleLower === "site_owner" ||
        activeRoleLower === "setting_manager_dsl" ||
        activeRoleLower === "manager";
      const [
        settingsRows,
        roomRows,
        childRows,
        cAttRows,
        sAttRows,
        sleepRows,
        consentRows,
        medLogRows,
        accRows,
        obsRows,
        ilpRows,
        tycRows,
        sgRows,
        invRows,
        msgRows,
      ] = await Promise.all([
        supabaseFetch(`/rest/v1/settings?id=eq.${settingId}&select=id,name,regulator_urn,sleep_check_interval_minutes,email_notifications_enabled,email_notify_accidents,email_notify_medications,email_notify_invoices,email_notify_messages,email_notify_expiries,email_sender_status`, {}, tok).catch(failed("setting")),
        supabaseFetch(`/rest/v1/rooms?setting_id=eq.${settingId}&order=created_at.asc`, {}, tok).catch(failed("rooms")),
        supabaseFetch(
          `/rest/v1/children?setting_id=eq.${settingId}&archived=eq.false&select=${CHILDREN_SAFE_SELECT}&order=first_name.asc`,
          {},
          tok
        ).catch(failed("children")),
        supabaseFetch(`/rest/v1/child_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`, {}, tok).catch(failed("child attendance")),
        supabaseFetch(`/rest/v1/staff_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`, {}, tok).catch(failed("staff attendance")),
        supabaseFetch(`/rest/v1/sleep_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("sleep sessions")),
        supabaseFetch(`/rest/v1/medication_consents?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("medicine consents")),
        supabaseFetch(`/rest/v1/medication_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("medicine doses")),
        supabaseFetch(`/rest/v1/accident_reports?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("accidents")),
        supabaseFetch(`/rest/v1/child_observations?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("observations")),
        supabaseFetch(`/rest/v1/ilp_plans?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("SEND plans")),
        supabaseFetch(`/rest/v1/two_year_checks?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("two-year checks")),
        supabaseFetch(`/rest/v1/safeguarding_records?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("safeguarding")),
        canReadScr
          ? supabaseFetch(`/rest/v1/invoices?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("invoices"))
          : Promise.resolve([]),
        supabaseFetch(`/rest/v1/messages?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(failed("messages")),
      ]);

      const fetchOpts = {
        supabaseUrl,
        supabaseAnonKey,
        accessToken: sessionRef.current?.accessToken || tok,
        fetchImpl: fetchWithRenewal,
      };
      const [openChildRes, openStaffRes, activeSleepRes, activeConsentRes, openSgRes] =
        await Promise.all([
          fetchAllActiveRows({
            ...fetchOpts,
            basePath: `/rest/v1/child_attendance?setting_id=eq.${settingId}&signed_out_at=is.null&order=signed_in_at.desc`,
          }).catch(failed("open child sign-ins", { rows: [] })),
          fetchAllActiveRows({
            ...fetchOpts,
            basePath: `/rest/v1/staff_attendance?setting_id=eq.${settingId}&signed_out_at=is.null&order=signed_in_at.desc`,
          }).catch(failed("open staff sign-ins", { rows: [] })),
          fetchAllActiveRows({
            ...fetchOpts,
            basePath: `/rest/v1/sleep_logs?setting_id=eq.${settingId}&ended_at=is.null&order=created_at.desc`,
          }).catch(failed("active sleeps", { rows: [] })),
          fetchAllActiveRows({
            ...fetchOpts,
            basePath: `/rest/v1/medication_consents?setting_id=eq.${settingId}&voided_at=is.null&order=created_at.desc`,
          }).catch(failed("active consents", { rows: [] })),
          fetchAllActiveRows({
            ...fetchOpts,
            basePath: `/rest/v1/safeguarding_records?setting_id=eq.${settingId}&or=(status.is.null,status.neq.Closed)&order=created_at.desc`,
          }).catch(failed("open safeguarding", { rows: [] })),
        ]);

      // Every check for the sleeps loaded above. With a fixed limit, older sleeps looked unchecked.
      const firstSleep = Math.min(
        ...(sleepRows || []).map((s) => new Date(s.started_at || s.created_at).getTime()).filter(Number.isFinite)
      );
      const [sleepCheckRes, openVisitors, openRollCalls, scrRows, pfaRows, absenceRows, provisionRows, parentLinkRows] = await Promise.all([
        Number.isFinite(firstSleep)
          ? fetchAllActiveRows({
              ...fetchOpts,
              basePath: `/rest/v1/sleep_checks?setting_id=eq.${settingId}&checked_at=gte.${new Date(firstSleep).toISOString()}&order=checked_at.desc`,
            }).catch(failed("sleep checks", { rows: [] }))
          : { rows: [] },
        supabaseFetch(
          `/rest/v1/visitor_logs?setting_id=eq.${settingId}&signed_out_at=is.null&order=signed_in_at.desc`,
          {},
          tok
        ).catch(failed("visitors")),
        supabaseFetch(`/rest/v1/roll_calls?setting_id=eq.${settingId}&ended_at=is.null`, {}, tok).catch(
          failed("roll call")
        ),
        canReadScr
          ? supabaseFetch(
              `/rest/v1/scr_entries?setting_id=eq.${settingId}&order=archived.asc,staff_name.asc`,
              {},
              tok
            ).catch(failed("staff records"))
          : [],
        supabaseFetch("/rest/v1/rpc/get_floor_pfa_status", { method: "POST" }, tok).catch(
          failed("staff list and first aid cover")
        ),
        supabaseFetch(
          `/rest/v1/absence_follow_ups?setting_id=eq.${settingId}&order=created_at.desc&limit=50`,
          {},
          tok
        ).catch(() => []),
        supabaseFetch(
          `/rest/v1/provision_records?setting_id=eq.${settingId}&order=created_at.desc&limit=50`,
          {},
          tok
        ).catch(() => []),
        supabaseFetch("/rest/v1/rpc/list_setting_parent_links", { method: "POST" }, tok).catch(() => []),
      ]);
      // Resume today's roll call if one is still open, e.g. after a refresh or on another tablet.
      const startedAt = (rc) => String(rc.started_at || rc.created_at || "");
      const openRc = (Array.isArray(openRollCalls) ? openRollCalls : [])
        .filter((rc) => !isPreviousUkDay(startedAt(rc)) && !endedRollCallsRef.current.has(rc.id))
        .sort((x, y) => startedAt(y).localeCompare(startedAt(x)))[0];
      const rollCallRows = openRc
        ? await supabaseFetch(`/rest/v1/roll_call_entries?roll_call_id=eq.${openRc.id}`, {}, tok).catch(
            failed("roll call entries")
          )
        : null;

      // Rows read before a change would put old data back on screen, so read them again instead.
      const hadFirstLoad = hasLoadedRef.current;
      if (changedRef.current && hadFirstLoad && rereadRef.current < 3) {
        rereadRef.current += 1;
        loadAgainRef.current = true;
        return;
      }
      const hitCap = changedRef.current && hadFirstLoad && rereadRef.current >= 3;
      rereadRef.current = 0;
      hasLoadedRef.current = true;
      if (changedRef.current && !hitCap && !hadFirstLoad) loadAgainRef.current = true;

      // With no children listed, resume only if no child was in when it started (a staff-only drill).
      // Otherwise the list failed to save, and "0 of 0 children" would look as if everyone is safe.
      const startedMs = openRc ? new Date(startedAt(openRc)).getTime() : 0;
      const childrenWereIn =
        !(startedMs > 0) ||
        !openChildRes ||
        !Array.isArray(cAttRows) ||
        [...openChildRes.rows, ...cAttRows].some(
          (r) =>
            new Date(r.signed_in_at).getTime() <= startedMs &&
            (!r.signed_out_at || new Date(r.signed_out_at).getTime() > startedMs)
        );

      if (Array.isArray(openVisitors)) setVisitorLogs(openVisitors);
      const localStore = loadRollCallStore(settingId);
      const pendingOrSyncedIds = new Set([
        ...localStore.pendingSync.map((p) => p?.rollCall?.id).filter(Boolean),
        ...localStore.syncedIds,
      ]);
      const localActive =
        localStore.active?.rollCall?.id &&
        !isPreviousUkDay(startedAt(localStore.active.rollCall)) &&
        !endedRollCallsRef.current.has(localStore.active.rollCall.id)
          ? localStore.active
          : null;

      if (localActive) {
        setActiveRollCall(localActive.rollCall);
        setRollCallEntries(Array.isArray(localActive.childEntries) ? localActive.childEntries : []);
        setRollCallStaff(Array.isArray(localActive.staffEntries) ? localActive.staffEntries : []);
        setRollCallVisitors(Array.isArray(localActive.visitorEntries) ? localActive.visitorEntries : []);
      } else if (
        openRc &&
        Array.isArray(rollCallRows) &&
        (rollCallRows.length > 0 || !childrenWereIn) &&
        !endedRollCallsRef.current.has(openRc.id) &&
        !pendingOrSyncedIds.has(openRc.id)
      ) {
        const staffLookup = new Map((Array.isArray(scrRows) ? scrRows : []).map((s) => [s.id, s]));
        const pfaLookup = new Map((Array.isArray(pfaRows) ? pfaRows : []).map((s) => [s.id, s]));
        const accountedStaffSet = new Set(Array.isArray(openRc.staff_accounted) ? openRc.staff_accounted : []);
        const restoredStaff =
          Array.isArray(openRc.staff_entries) && openRc.staff_entries.length > 0
            ? openRc.staff_entries
            : (openStaffRes?.rows || [])
                .filter((sa) => !sa.signed_out_at && !isPreviousUkDay(sa.signed_in_at))
                .map((sa) => {
                  const st = staffLookup.get(sa.staff_id) || pfaLookup.get(sa.staff_id);
                  return {
                    staff_id: sa.staff_id,
                    name: st?.staff_name || "Unknown staff member",
                    accounted: accountedStaffSet.has(sa.staff_id),
                  };
                });
        const accountedVisSet = new Set(Array.isArray(openRc.visitors_accounted) ? openRc.visitors_accounted : []);
        const restoredVisitors =
          Array.isArray(openRc.visitor_entries) && openRc.visitor_entries.length > 0
            ? openRc.visitor_entries
            : (Array.isArray(openVisitors) ? openVisitors : [])
                .filter((v) => !v.signed_out_at)
                .map((v) => {
                  const name = v.organisation ? `${v.visitor_name} (${v.organisation})` : v.visitor_name;
                  return { name, accounted: accountedVisSet.has(name) };
                });
        const childLookup = new Map((Array.isArray(childRows) ? childRows : []).map((c) => [c.id, c]));
        const enrichedEntries = rollCallRows.map((e) => {
          const c = childLookup.get(e.child_id);
          return c ? { ...e, name: `${c.first_name} ${c.last_name}`.trim() } : e;
        });
        setActiveRollCall(openRc);
        setRollCallEntries(enrichedEntries);
        setRollCallStaff(restoredStaff);
        setRollCallVisitors(restoredVisitors);
        saveRollCallStore(settingId, {
          ...localStore,
          active: {
            rollCall: openRc,
            childEntries: enrichedEntries,
            staffEntries: restoredStaff,
            visitorEntries: restoredVisitors,
            updatedAt: new Date().toISOString(),
          },
        });
      }
      if (sleepRows && sleepCheckRes) setSleepChecks(sleepCheckRes.rows);
      if (Array.isArray(scrRows)) setStaffList(scrRows);
      if (Array.isArray(pfaRows)) setFloorPfaList(pfaRows);
      setStaffLoadError(scrRows && pfaRows ? "" : "Staff details could not be loaded");
      if (Array.isArray(settingsRows) && settingsRows[0]) setSettingInfo(settingsRows[0]);
      if (Array.isArray(roomRows)) setRooms(roomRows);
      if (Array.isArray(childRows)) setChildrenRoster(childRows);
      if (openChildRes && Array.isArray(cAttRows)) setChildAttendance(mergeUniqueById(openChildRes.rows, cAttRows));
      if (openStaffRes && Array.isArray(sAttRows)) setStaffAttendance(mergeUniqueById(openStaffRes.rows, sAttRows));
      if (activeSleepRes && Array.isArray(sleepRows)) setSleepLogs(mergeUniqueById(activeSleepRes.rows, sleepRows));
      if (activeConsentRes && Array.isArray(consentRows)) setMedConsents(mergeUniqueById(activeConsentRes.rows, consentRows));
      if (Array.isArray(medLogRows)) setMedLogs(medLogRows);
      if (Array.isArray(accRows)) setAccidentReports(accRows);
      if (Array.isArray(obsRows)) setObservations(obsRows);
      if (Array.isArray(ilpRows)) setIlpPlans(ilpRows);
      if (Array.isArray(tycRows)) setTwoYearChecks(tycRows);
      if (openSgRes && Array.isArray(sgRows)) setSafeguardingRecords(mergeUniqueById(openSgRes.rows, sgRows));
      if (Array.isArray(invRows)) setInvoices(invRows);
      if (Array.isArray(msgRows)) setMessages(msgRows);
      if (Array.isArray(absenceRows)) setAbsenceFollowUps(absenceRows);
      if (Array.isArray(provisionRows)) setProvisionRecords(provisionRows);
      if (Array.isArray(parentLinkRows)) setParentLinks(parentLinkRows);

      // Load Tier 1 operational data (non-fatal so partial/mock environments still load cleanly)
      const [outboxRows, ackRows, bookingRows, dailyLogRows, chokingOpenRows, physOpenRows] = await Promise.all([
        supabaseFetch(`/rest/v1/email_outbox?setting_id=eq.${settingId}&order=created_at.desc&limit=50`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/alert_acknowledgements?setting_id=eq.${settingId}&order=acknowledged_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/child_booking_patterns?setting_id=eq.${settingId}&is_active=eq.true&order=day_of_week.asc`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/daily_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=40`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/choking_incidents?setting_id=eq.${settingId}&parent_informed=eq.false&limit=30`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/physical_interventions?setting_id=eq.${settingId}&parent_informed=eq.false&limit=30`, {}, tok).catch(() => []),
      ]);
      if (Array.isArray(outboxRows)) setEmailOutbox(outboxRows);
      if (Array.isArray(ackRows)) setAlertAcks(ackRows);
      if (Array.isArray(bookingRows)) setBookingPatterns(bookingRows);
      if (Array.isArray(dailyLogRows)) setDailyLogs(dailyLogRows);
      if (Array.isArray(chokingOpenRows)) setOpenChokingAlerts(chokingOpenRows);
      if (Array.isArray(physOpenRows)) setOpenPhysAlerts(physOpenRows);

      if (activeRoleLower === "site_owner" || activeRoleLower === "setting_manager_dsl") {
        try {
          const auditRows = await supabaseFetch(
            `/rest/v1/audit_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`,
            {},
            tok
          );
          setAuditLogs(Array.isArray(auditRows) ? auditRows : []);
        } catch (e) {
          console.error("Failed to load audit_logs:", e);
          setAuditLogs([]);
        }
      } else {
        setAuditLogs([]);
      }
      setLoadFailures(failedSections);
    } catch (e) {
      console.error("Tenant hydration failed:", e);
      showToast("error", formatError(e));
    } finally {
      setSyncing(false);
      setInitialLoading(false);
      loadingRef.current = false;
      if (loadAgainRef.current) {
        loadAgainRef.current = false;
        setTimeout(() => loadTenantData(activeSession, activeProfile, { background: true }), 250);
      }
    }
  };

  const refreshFloorPfaStatus = async () => {
    try {
      const pfaRows = await supabaseFetch("/rest/v1/rpc/get_floor_pfa_status", {
        method: "POST",
      });
      setFloorPfaList(Array.isArray(pfaRows) ? pfaRows : []);
    } catch (e) {
      console.error("Failed to refresh floor PFA status:", e);
    }
  };

  const refreshAlertsAndOutbox = async () => {
    if (!profile?.setting_id) return;
    const sid = profile.setting_id;
    const [outboxRows, ackRows] = await Promise.all([
      supabaseFetch(`/rest/v1/email_outbox?setting_id=eq.${sid}&order=created_at.desc&limit=50`).catch(() => null),
      supabaseFetch(`/rest/v1/alert_acknowledgements?setting_id=eq.${sid}&order=acknowledged_at.desc&limit=100`).catch(() => null),
    ]);
    if (Array.isArray(outboxRows)) setEmailOutbox(outboxRows);
    if (Array.isArray(ackRows)) setAlertAcks(ackRows);
  };

  const queueEmailAlert = async ({
    eventType,
    recipientEmail,
    recipientName = "",
    recipientRole = "parent",
    subject,
    bodyText,
    payload = {},
    relatedTable = null,
    relatedId = null,
    dedupeKey = null,
  }) => {
    if (!recipientEmail || !subject || !bodyText) return;
    try {
      const res = await supabaseFetch("/rest/v1/rpc/queue_email_notification", {
        method: "POST",
        body: JSON.stringify({
          p_event_type: eventType,
          p_recipient_email: recipientEmail,
          p_recipient_name: recipientName || null,
          p_recipient_role: recipientRole || null,
          p_subject: subject,
          p_body_text: bodyText,
          p_payload: payload,
          p_related_table: relatedTable,
          p_related_id: relatedId ? String(relatedId) : null,
          p_dedupe_key: dedupeKey,
        }),
      });
      if (res?.row?.id) {
        setEmailOutbox((prev) => [res.row, ...prev.filter((r) => r.id !== res.row.id)]);
      }
    } catch {
      // Non-blocking: never prevent core clinical/safety saves if email outbox fails
    }
  };

  const queueChildLinkedParentEmails = (childId, { eventType, subject, bodyText, relatedTable, relatedId }) => {
    if (!childId) return;
    const links = parentLinks.filter((pl) => String(pl.child_id) === String(childId));
    for (const link of links) {
      const email = link.parent_email || link.email || "";
      if (!email) continue;
      queueEmailAlert({
        eventType,
        recipientEmail: email,
        recipientName: link.parent_name || link.full_name || "Parent / Carer",
        recipientRole: "parent",
        subject,
        bodyText,
        relatedTable,
        relatedId,
        dedupeKey: relatedId ? `${eventType}:${relatedId}:${email}` : null,
      });
    }
  };

  const handleQueueOfflineFloorAction = (action) => {
    if (!profile?.setting_id) return;
    const { queue } = enqueueOfflineAction(profile.setting_id, action);
    setOfflineQueue(queue);
  };

  const handleDiscardOfflineAction = (actionId) => {
    if (!profile?.setting_id) return;
    const next = removeOfflineAction(profile.setting_id, actionId);
    setOfflineQueue(next);
    showToast("success", "Removed item from offline queue.");
  };

  const handleFlushOfflineQueue = async ({ silent = false } = {}) => {
    const sid = profile?.setting_id;
    if (!sid || !session?.accessToken || offlineSyncInFlightRef.current) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const current = loadOfflineQueue(sid);
    if (current.length === 0) {
      setOfflineQueue([]);
      return;
    }
    offlineSyncInFlightRef.current = true;
    setOfflineSyncing(true);
    try {
      const { synced, failed, remaining } = await flushOfflineQueue({
        settingId: sid,
        supabaseFetch,
      });
      setOfflineQueue(remaining);
      if (synced > 0) {
        await loadTenantData();
        if (!silent) {
          showToast(
            "success",
            `Synced ${synced} offline floor update${synced === 1 ? "" : "s"}${failed > 0 ? ` (${failed} need review)` : ""}.`
          );
        }
      } else if (failed > 0 && !silent) {
        showToast("error", `${failed} offline update${failed === 1 ? "" : "s"} could not sync — review the banner above.`);
      }
    } finally {
      offlineSyncInFlightRef.current = false;
      setOfflineSyncing(false);
    }
  };

  useEffect(() => {
    const sid = profile?.setting_id;
    if (sid) {
      setOfflineQueue(loadOfflineQueue(sid));
    } else {
      setOfflineQueue([]);
    }
  }, [profile?.setting_id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => {
      setIsOnline(true);
      handleFlushOfflineQueue({ silent: false });
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [profile?.setting_id, session?.accessToken]);

  const handleLogDailyCare = async (e) => {
    e.preventDefault();
    if (!dailyLogForm.childId || !dailyLogForm.note.trim()) {
      showToast("error", "Please select a child and enter a short care note.");
      return;
    }
    const child = childrenRoster.find((c) => c.id === dailyLogForm.childId);
    const childName = child ? `${child.first_name} ${child.last_name}`.trim() : "Child";
    const payload = {
      setting_id: profile.setting_id,
      child_id: dailyLogForm.childId,
      logged_by: profile.id,
      log_type: dailyLogForm.logType,
      note: dailyLogForm.note.trim(),
      statutory_basis: "EYFS 2026 daily care routine",
    };
    setDailyLogBusy(true);
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw new TypeError("Offline");
      }
      const created = await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      if (Array.isArray(created) && created[0]) {
        setDailyLogs((prev) => [created[0], ...prev]);
      }
      setDailyLogForm((prev) => ({ ...prev, note: "" }));
      showToast("success", `Care log saved for ${childName}.`);
    } catch (err) {
      if (isOfflineNetworkError(err)) {
        handleQueueOfflineFloorAction({
          kind: "daily_log",
          label: `Care log (${dailyLogForm.logType}): ${childName}`,
          path: "/rest/v1/daily_logs",
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: payload,
        });
        setDailyLogs((prev) => [
          { id: `offline-dl-${Date.now().toString(36)}`, created_at: new Date().toISOString(), ...payload },
          ...prev,
        ]);
        setDailyLogForm((prev) => ({ ...prev, note: "" }));
        showToast("success", `Care log for ${childName} saved offline. Will sync when Wi-Fi returns.`);
      } else {
        showToast("error", formatError(err));
      }
    } finally {
      setDailyLogBusy(false);
    }
  };

  const liveSettingAlerts = useMemo(
    () =>
      computeLiveSettingAlerts({
        isManagerOrDsl,
        staffList,
        childrenRoster,
        medConsents,
        accidentReports,
        chokingIncidents: openChokingAlerts,
        physicalInterventions: openPhysAlerts,
        alertAcks,
      }),
    [
      isManagerOrDsl,
      staffList,
      childrenRoster,
      medConsents,
      accidentReports,
      openChokingAlerts,
      openPhysAlerts,
      alertAcks,
    ]
  );

  const activeAlertCount = useMemo(
    () => liveSettingAlerts.filter((a) => !a.acknowledged).length,
    [liveSettingAlerts]
  );

  // Detect Supabase password recovery redirect (#access_token=...&type=recovery)
  useEffect(() => {
    const checkHash = () => {
      try {
        const hash = String(window.location.hash || "").replace(/^#/, "");
        if (!hash) return;
        const params = new window.URLSearchParams(hash);
        if (params.get("type") === "recovery" && params.get("access_token")) {
          setRecoveryToken(params.get("access_token"));
          setResetMode("recovery");
          setAuthError("");
          setResetMessage("");
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      } catch {
        // ignore hash parse errors
      }
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, []);

  const handleRequestPasswordReset = async (e) => {
    e.preventDefault();
    setAuthError("");
    setResetMessage("");
    if (!hasLiveEnv) {
      setAuthError("Live Supabase environment variables are not configured.");
      return;
    }
    if (!resetEmail.trim()) {
      setAuthError("Enter your email address.");
      return;
    }
    setResetBusy(true);
    try {
      await requestPasswordReset(
        supabaseUrl,
        supabaseAnonKey,
        resetEmail.trim(),
        window.location.origin
      );
      setResetMessage(
        "If an account exists for that email address, a password reset link has been sent."
      );
    } catch (err) {
      setAuthError(friendlyErrorMessage(err));
    } finally {
      setResetBusy(false);
    }
  };

  const handleCompletePasswordRecovery = async (e) => {
    e.preventDefault();
    setAuthError("");
    setResetMessage("");
    if (newPassword1.length < 10) {
      setAuthError("Choose a new password of at least 10 characters.");
      return;
    }
    if (newPassword1 !== newPassword2) {
      setAuthError("Passwords do not match. Please try again.");
      return;
    }
    setResetBusy(true);
    try {
      await updatePasswordWithToken(supabaseUrl, supabaseAnonKey, recoveryToken, newPassword1);
      setRecoveryToken("");
      setNewPassword1("");
      setNewPassword2("");
      setResetMode("login");
      setResetMessage("Password updated. You can now sign in with your new password.");
    } catch (err) {
      setAuthError(err?.message || "Could not update password. Request a new reset link.");
    } finally {
      setResetBusy(false);
    }
  };

  const handleSessionTokenUpgraded = (verified) => {
    if (!verified?.access_token) return;
    const base = sessionRef.current || session || {};
    const upgraded = {
      ...base,
      accessToken: verified.access_token,
      refreshToken: verified.refresh_token || base.refreshToken || null,
      expiresAt: Math.floor(Date.now() / 1000) + Number(verified.expires_in || 3600),
    };
    sessionRef.current = upgraded;
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(upgraded));
    } catch {
      // ignore storage errors
    }
    setSession(upgraded);
  };

  const finalizeTenantSignIn = async (activeSession, activeProfile) => {
    const sessionWithProfile = { ...activeSession, profile: activeProfile };
    sessionRef.current = sessionWithProfile;
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionWithProfile));
    } catch {
      // ignore storage errors
    }
    setPendingMfa(null);
    setIsPlatformAdmin(false);
    setIsLocked(false);
    setSession(sessionWithProfile);
    setProfile(activeProfile);
    setInitialLoading(true);
    await loadTenantData(sessionWithProfile, activeProfile, { forceUnlock: true });
  };

  const finalizePlatformAdminSignIn = (activeSession) => {
    const adminSession = { ...activeSession, isPlatformAdmin: true };
    sessionRef.current = adminSession;
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(adminSession));
    } catch {
      // ignore storage errors
    }
    setPendingMfa(null);
    setIsLocked(false);
    setProfile(null);
    setIsPlatformAdmin(true);
    setSession(adminSession);
    setInitialLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setResetMessage("");
    if (!hasLiveEnv) {
      setAuthError("Live Supabase environment variables are not configured.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: supabaseAnonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail.trim(), password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error_description || data.msg || "Invalid email or password.");
        return;
      }
      const nextSession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || null,
        expiresAt: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
        userId: data.user?.id,
        email: data.user?.email,
      };
      sessionRef.current = nextSession;
      let acceptedInviteInfo = null;
      if (pendingInviteToken) {
        try {
          acceptedInviteInfo = await supabaseFetch(
            "/rest/v1/rpc/accept_setting_invitation",
            {
              method: "POST",
              body: JSON.stringify({ p_token: pendingInviteToken }),
            },
            nextSession.accessToken
          );
          clearPendingInviteToken();
        } catch (invErr) {
          sessionRef.current = null;
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
          setAuthError(friendlyErrorMessage(invErr, "manager"));
          return;
        }
      }
      const profileRows = await supabaseFetch(
        `/rest/v1/profiles?id=eq.${nextSession.userId}&select=id,setting_id,full_name,role`,
        {},
        nextSession.accessToken
      );
      const nextProfile = Array.isArray(profileRows) ? profileRows[0] : null;
      if (!nextProfile?.setting_id) {
        // Check whether this no-nursery login is an AP Care platform administrator (Part 3.14)
        const status = await supabaseFetch(
          "/rest/v1/rpc/platform_status",
          { method: "POST", body: "{}" },
          nextSession.accessToken
        ).catch(() => null);
        if (!status?.admin) {
          sessionRef.current = null;
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
          setAuthError("No setting is assigned to this account.");
          return;
        }
        if (status.two_step) {
          finalizePlatformAdminSignIn(nextSession);
          return;
        }
        // Admin signed in with password only: require two-step sign-in (aal2) before opening panel
        let adminFactorId = null;
        try {
          const { factors } = await fetchAuthUserFactors(
            supabaseUrl,
            supabaseAnonKey,
            nextSession.accessToken
          );
          adminFactorId =
            (factors || []).find(
              (f) => f.factor_type === "totp" && f.status === "verified"
            )?.id || null;
        } catch {
          // allow enrolment if factors check failed
        }
        setPendingMfa({
          session: nextSession,
          profile: null,
          factorId: adminFactorId,
          required: true,
          isPlatformAdmin: true,
          roleLabel: "Platform Administrators",
        });
        return;
      }
      // Check whether this account requires mandatory 2FA (Q3: Site Owner, DSL, Manager)
      // or voluntarily enrolled two-step sign-in and still needs aal2 verification.
      const nextRoleLower = String(nextProfile.role || "").toLowerCase();
      const requiresLeaderMfa = ENFORCE_LEADER_MFA && LEADER_MFA_ROLES.has(nextRoleLower);
      let verifiedFactor = null;
      try {
        const { factors } = await fetchAuthUserFactors(
          supabaseUrl,
          supabaseAnonKey,
          nextSession.accessToken
        );
        verifiedFactor = (factors || []).find(
          (f) => f.factor_type === "totp" && f.status === "verified"
        );
      } catch {
        // non-fatal if factor endpoint unavailable
      }
      if ((requiresLeaderMfa || verifiedFactor) && getTokenAal(nextSession.accessToken) !== "aal2") {
        setPendingMfa({
          session: nextSession,
          profile: nextProfile,
          factorId: verifiedFactor?.id || null,
          required: true,
          roleLabel: nextRoleLower.replace(/_/g, " "),
        });
        return;
      }
      await finalizeTenantSignIn(nextSession, nextProfile);
      if (acceptedInviteInfo?.ok) {
        showToast(
          "success",
          `Invitation accepted! Joined ${acceptedInviteInfo.setting_name || "nursery"} as ${String(acceptedInviteInfo.role || "").replace(/_/g, " ")}.`
        );
      }
    } catch (err) {
      console.error("Login error:", err);
      setAuthError(friendlyErrorMessage(err));
    } finally {
      setAuthLoading(false);
    }
  };

  // Used by the lock screen before a PIN can be created or replaced.
  const verifyCurrentPassword = async (password) => {
    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: supabaseAnonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email: session?.email, password }),
    });
    if (res.status >= 500 || res.status === 429) throw new Error(`HTTP ${res.status}`);
    return res.ok;
  };

  const handleQuickLock = () => setIsLocked(true);

  const handleFullLogout = async (reasonMsg = "") => {
    try {
      if (session?.accessToken && hasLiveEnv) {
        await fetch(`${supabaseUrl}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${session.accessToken}`,
          },
        });
      }
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      try {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        window.localStorage.removeItem(LOCKED_STORAGE_KEY);
        window.localStorage.removeItem(LAST_ACTIVE_STORAGE_KEY);
        Object.keys(window.localStorage)
          .filter((k) => k.startsWith(DRAFT_KEY_PREFIX))
          .forEach((k) => window.localStorage.removeItem(k));
        if (reasonMsg) window.sessionStorage.setItem(LOGOUT_REASON_KEY, reasonMsg);
      } catch {
        // ignore storage errors
      }
      // A full reload guarantees no form text or records stay in memory for the next user.
      window.location.reload();
    }
  };

  // Today only. Earlier open sign-ins are listed separately and never count as present.
  const openChildAttMap = useMemo(() => {
    const map = {};
    for (const row of childAttendance) {
      if (!row.signed_out_at && !isPreviousUkDay(row.signed_in_at) && !map[row.child_id]) {
        map[row.child_id] = row;
      }
    }
    return map;
  }, [childAttendance, ukToday]);

  // One entry per person, so an accidental second sign-in never counts as a second adult.
  const openStaffAttList = useMemo(() => {
    const seen = new Set();
    return staffAttendance.filter((r) => {
      if (r.signed_out_at || isPreviousUkDay(r.signed_in_at) || seen.has(r.staff_id)) return false;
      seen.add(r.staff_id);
      return true;
    });
  }, [staffAttendance, ukToday]);

  const staleChildAtt = useMemo(
    () => childAttendance.filter((r) => !r.signed_out_at && isPreviousUkDay(r.signed_in_at)),
    [childAttendance, ukToday]
  );

  const staleStaffAtt = useMemo(
    () => staffAttendance.filter((r) => !r.signed_out_at && isPreviousUkDay(r.signed_in_at)),
    [staffAttendance, ukToday]
  );

  // Practitioners cannot read the SCR, so their staff details come from the first aid list.
  const staffById = useMemo(() => {
    const map = new Map();
    for (const st of [...floorPfaList, ...staffList]) map.set(st.id, { ...map.get(st.id), ...st });
    return map;
  }, [staffList, floorPfaList]);
  const countsInRatio = (staffId) => {
    const st = staffById.get(staffId);
    return Boolean(st) && !st.archived && !st.supervised_only;
  };

  const hasSignedInPfaHolder = useMemo(() => {
    const signedInIds = new Set(openStaffAttList.map((r) => r.staff_id));
    if (floorPfaList.length > 0) {
      return floorPfaList.some(
        (st) =>
          signedInIds.has(st.id) &&
          (st.pfa_status === "valid" || st.pfa_status === "expiring_soon")
      );
    }
    return staffList.some(
      (st) => !st.archived && signedInIds.has(st.id) && isPfaValid(st.pfa_expiry)
    );
  }, [openStaffAttList, staffList, floorPfaList]);

  const sleepCheckIntervalMin = Number(settingInfo?.sleep_check_interval_minutes || 10);

  const tycChild = childrenRoster.find((c) => c.id === tycForm.childId);
  const tycAgeMonths = tycChild ? calculateAgeInMonths(tycChild.date_of_birth) : null;
  const enrolAgeBand = getChildAgeBand(enrolForm.dob);
  const enrolRoom = rooms.find((r) => r.id === enrolForm.roomId);

  const filteredChildren = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return childrenRoster;
    return childrenRoster.filter((c) =>
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(q)
    );
  }, [childrenRoster, searchQuery]);

  const signedInChildCount = Object.keys(openChildAttMap).length;
  const allergyInCount = useMemo(
    () =>
      childrenRoster.filter((c) => {
        if (!openChildAttMap[c.id]) return false;
        const a = String(c.allergies || "").trim().toLowerCase();
        return a && a !== "none" && a !== "none recorded" && a !== "no known allergies";
      }).length,
    [childrenRoster, openChildAttMap]
  );

  const handleCloseStaleAttendance = async () => {
    const fallbackIso = new Date().toISOString();
    try {
      const closedChildMap = new Map();
      for (const row of staleChildAtt) {
        const updated = await supabaseFetch(`/rest/v1/child_attendance?id=eq.${row.id}`, {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            signed_out_at: fallbackIso,
            signed_out_by: profile.id,
            signed_out_time_unknown: true,
            collected_by: "Closed from earlier day (time unknown)",
          }),
        });
        const srv = Array.isArray(updated) && updated[0] ? updated[0] : null;
        closedChildMap.set(row.id, {
          signed_out_at: srv?.signed_out_at || fallbackIso,
          signed_out_time_unknown: true,
          collected_by: srv?.collected_by || "Closed from earlier day (time unknown)",
        });
      }
      const closedStaffMap = new Map();
      for (const row of staleStaffAtt) {
        const updated = await supabaseFetch(`/rest/v1/staff_attendance?id=eq.${row.id}`, {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            signed_out_at: fallbackIso,
            signed_out_time_unknown: true,
          }),
        });
        const srv = Array.isArray(updated) && updated[0] ? updated[0] : null;
        closedStaffMap.set(row.id, {
          signed_out_at: srv?.signed_out_at || fallbackIso,
          signed_out_time_unknown: true,
        });
      }
      setChildAttendance((prev) =>
        prev.map((r) => (closedChildMap.has(r.id) ? { ...r, ...closedChildMap.get(r.id) } : r))
      );
      setStaffAttendance((prev) =>
        prev.map((r) => (closedStaffMap.has(r.id) ? { ...r, ...closedStaffMap.get(r.id) } : r))
      );
      await appendAudit(
        "Attendance",
        `Closed ${staleChildAtt.length} stale child and ${staleStaffAtt.length} stale staff sign-ins from previous day(s) as time unknown`
      );
      showToast("success", "Previous-day open sign-ins closed as time unknown.");
    } catch (err) {
      console.error("Close stale attendance failed:", err);
      showToast("error", formatError(err));
    }
  };

  // Ignores a second tap while the first is still being saved.
  const savingRef = useRef(new Set());
  const once = async (key, save) => {
    if (savingRef.current.has(key)) return;
    savingRef.current.add(key);
    try {
      await save();
    } finally {
      savingRef.current.delete(key);
    }
  };

  const handleChildSignIn = async (child) => {
    const nowIso = new Date().toISOString();
    const payload = {
      setting_id: profile.setting_id,
      child_id: child.id,
      room_id: child.room_id,
      signed_in_at: nowIso,
      signed_in_by: profile.id,
    };
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw new TypeError("Offline");
      }
      const created = await supabaseFetch("/rest/v1/child_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      if (Array.isArray(created) && created[0]) {
        setChildAttendance((prev) => [created[0], ...prev]);
      }
      await appendAudit("Attendance", `Signed in ${child.first_name} ${child.last_name}`);
      showToast("success", `${child.first_name} signed in.`);
    } catch (err) {
      if (isOfflineNetworkError(err)) {
        handleQueueOfflineFloorAction({
          kind: "child_sign_in",
          label: `Sign in: ${child.first_name} ${child.last_name}`,
          path: "/rest/v1/child_attendance",
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: payload,
        });
        setChildAttendance((prev) => [
          { id: `offline-att-${Date.now().toString(36)}`, ...payload, signed_out_at: null },
          ...prev,
        ]);
        showToast("success", `${child.first_name} signed in offline. Will sync when Wi-Fi returns.`);
      } else {
        console.error("Child sign in failed:", err);
        showToast("error", formatError(err));
      }
    }
  };

  const handleConfirmSignOut = async (e) => {
    e.preventDefault();
    if (!signOutChild) return;
    setSignOutError("");
    const openRow = openChildAttMap[signOutChild.id];
    if (!openRow) {
      setSignOutError("No open sign-in record found for this child.");
      return;
    }
    const isUnauthorisedCollector = signOutCollector === "__other__";
    const finalCollector = isUnauthorisedCollector
      ? signOutCustomCollector.trim()
      : signOutCollector.trim();

    if (!finalCollector) {
      setSignOutError("Please select an authorised collector or enter the collector's name.");
      return;
    }

    const requiresOverride = signOutNoPinMode || isUnauthorisedCollector;
    if (requiresOverride) {
      if (!isManagerOrDsl) {
        setSignOutError("Only a Manager or DSL can release without PIN or to an unauthorised collector.");
        return;
      }
      if (isUnauthorisedCollector && !signOutPhotoIdChecked) {
        setSignOutError("Confirm photo ID has been checked before releasing to an unauthorised collector.");
        return;
      }
      if (signOutReason.trim().length < 10) {
        setSignOutError("Please enter an override reason of at least 10 characters.");
        return;
      }
    } else if (!/^\d{4}$/.test(signOutPin)) {
      setSignOutError("Collection PIN must be exactly 4 digits.");
      return;
    }

    const signOutPayload = {
      p_attendance_id: openRow.id,
      p_child_id: signOutChild.id,
      p_collector_name: finalCollector,
      p_pin: requiresOverride ? null : signOutPin,
      p_override: requiresOverride,
      p_override_reason: requiresOverride ? signOutReason.trim() : null,
      p_photo_id_checked: isUnauthorisedCollector ? signOutPhotoIdChecked : false,
    };

    setSignOutBusy(true);
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw new TypeError("Offline");
      }
      const updatedRow = await supabaseFetch("/rest/v1/rpc/sign_out_child_safe", {
        method: "POST",
        body: JSON.stringify(signOutPayload),
      });
      if (!updatedRow?.signed_out_at) {
        throw new Error(updatedRow?.message || "Sign-out was not confirmed. The child is still signed in.");
      }

      setChildAttendance((prev) =>
        prev.map((r) =>
          r.id === openRow.id
            ? {
                ...r,
                signed_out_at: updatedRow.signed_out_at,
                collected_by: finalCollector,
                override_used: requiresOverride,
                override_reason: requiresOverride ? signOutReason.trim() : null,
              }
            : r
        )
      );

      showToast(
        "success",
        isUnauthorisedCollector
          ? `${signOutChild.first_name} signed out with manager override (DSL alerted).`
          : `${signOutChild.first_name} signed out.`
      );
      setSignOutChild(null);
      setSignOutPin("");
      setSignOutReason("");
      setSignOutCollector("");
      setSignOutCustomCollector("");
      setSignOutPhotoIdChecked(false);
      setSignOutNoPinMode(false);
    } catch (err) {
      if (isOfflineNetworkError(err) && !String(openRow.id).startsWith("offline-att-")) {
        const nowIso = new Date().toISOString();
        handleQueueOfflineFloorAction({
          kind: "child_sign_out",
          label: `Sign out: ${signOutChild.first_name} ${signOutChild.last_name} (${finalCollector})`,
          path: "/rest/v1/rpc/sign_out_child_safe",
          method: "POST",
          body: signOutPayload,
        });
        setChildAttendance((prev) =>
          prev.map((r) =>
            r.id === openRow.id
              ? { ...r, signed_out_at: nowIso, collected_by: `${finalCollector} (pending sync)` }
              : r
          )
        );
        showToast("success", `${signOutChild.first_name} signed out offline. PIN & record will verify when Wi-Fi returns.`);
        setSignOutChild(null);
        setSignOutPin("");
        setSignOutReason("");
        setSignOutCollector("");
        setSignOutCustomCollector("");
        setSignOutPhotoIdChecked(false);
        setSignOutNoPinMode(false);
      } else {
        console.error("Sign out error:", err);
        setSignOutError(formatError(err));
      }
    } finally {
      setSignOutBusy(false);
    }
  };

  const handleEnrolChild = async (e) => {
    e.preventDefault();
    setEnrolError("");
    if (!enrolForm.firstName.trim() || !enrolForm.lastName.trim() || !enrolForm.dob || !enrolForm.roomId) {
      setEnrolError("Please complete first name, last name, date of birth, and room.");
      return;
    }
    const todayStr = ukTodayISO();
    if (enrolForm.dob > todayStr) {
      setEnrolError("Date of birth cannot be in the future.");
      return;
    }
    const ageMonths = calculateAgeInMonths(enrolForm.dob);
    if (ageMonths !== null && ageMonths > 60) {
      setEnrolError("Child age exceeds 5 years (60 months). Check the date of birth.");
      return;
    }
    const structuredAllergyErr = enrolForm.noKnownAllergies
      ? ""
      : validateStructuredAllergies(enrolForm.allergiesStructured);
    if (structuredAllergyErr) {
      setEnrolError(structuredAllergyErr);
      return;
    }
    const cleanStructuredAllergies = enrolForm.noKnownAllergies
      ? []
      : normalizeStructuredAllergies(enrolForm.allergiesStructured);
    if (!enrolForm.noKnownAllergies && !enrolForm.allergies.trim() && cleanStructuredAllergies.length === 0) {
      setEnrolError("Please either tick 'No known allergies', add a structured allergy entry, or enter allergy notes.");
      return;
    }
    const contactsPayload = buildContactsPayload(enrolContacts);
    const primaryParent = contactsPayload.parents_details[0];
    if (!primaryParent || !primaryParent.name || !primaryParent.phone || !primaryParent.address) {
      setEnrolError("EYFS 2026 para 3.99 requires at least one parent/carer with name, phone, and address.");
      return;
    }
    if (!contactsPayload.lives_with) {
      setEnrolError("EYFS 2026 para 3.99 requires who the child normally lives with.");
      return;
    }
    const validEmergencyCount = contactsPayload.emergency_contacts.filter((ec) => ec.name && ec.phone).length;
    if (validEmergencyCount < 2) {
      setEnrolError("EYFS 2026 para 3.99 requires at least two emergency contacts (name and phone for each).");
      return;
    }
    if (enrolForm.initialPin && !/^\d{4}$/.test(enrolForm.initialPin)) {
      setEnrolError("Initial PIN must be exactly 4 digits.");
      return;
    }
    const allergyValue = enrolForm.noKnownAllergies
      ? "No known allergies"
      : summarizeAllergyEntries(cleanStructuredAllergies) || enrolForm.allergies.trim();
    setEnrolBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          first_name: enrolForm.firstName.trim(),
          last_name: enrolForm.lastName.trim(),
          date_of_birth: enrolForm.dob,
          room_id: enrolForm.roomId,
          key_person_id: enrolForm.keyPersonId || null,
          key_person_name: (enrolForm.keyPersonName || "").trim() || null,
          allergies: allergyValue,
          allergies_structured: cleanStructuredAllergies,
          photo_consent: Boolean(enrolForm.photoConsent),
          photo_consent_updated_at: new Date().toISOString(),
          photo_consent_updated_by: profile.full_name || session?.email || "Staff",
          ...(enrolForm.weaningStage ? { weaning_stage: enrolForm.weaningStage } : {}),
          ...contactsPayload,
        }),
      });
      const childRow = Array.isArray(created) ? created[0] : null;
      // The child is saved by now. If the PIN fails, say so, but do not leave the form filled in:
      // pressing Enrol again would add the child twice.
      let pinProblem = "";
      if (childRow && enrolForm.initialPin) {
        try {
          await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
            method: "POST",
            body: JSON.stringify({ p_child_id: childRow.id, p_pin: enrolForm.initialPin }),
          });
        } catch (err) {
          console.error("Initial PIN failed:", err);
          pinProblem = formatError(err);
        }
      }
      if (childRow) {
        setChildrenRoster((prev) => [...prev, childRow]);
      }
      await appendAudit(
        "Enrolment",
        `Enrolled ${enrolForm.firstName.trim()} ${enrolForm.lastName.trim()} (DOB ${enrolForm.dob}, ${contactsPayload.emergency_contacts.length} emergency contacts)`
      );
      enrolDraft.clearDraft(INITIAL_ENROL_FORM);
      enrolContactsDraft.clearDraft(createEmptyContactsState(true));
      setEnrolPin("");
      if (pinProblem) {
        showToast(
          "error",
          `${enrolForm.firstName.trim()} is enrolled, but the collection PIN was not saved. A manager can set it from the child's profile. (${pinProblem})`
        );
      } else {
        showToast("success", "Child enrolled (EYFS 2026 para 3.99 compliant).");
      }
    } catch (err) {
      console.error("Enrol failed:", err);
      setEnrolError(formatError(err));
    } finally {
      setEnrolBusy(false);
    }
  };

  const openChildProfile = (child) => {
    setProfileChild(child);
    setEditChildForm({
      firstName: child.first_name || "",
      lastName: child.last_name || "",
      dob: child.date_of_birth || "",
      roomId: child.room_id || "",
      keyPersonId: child.key_person_id || "",
      keyPersonName: child.key_person_name || "",
      allergies: child.allergies || "",
      allergiesStructured: normalizeStructuredAllergies(child.allergies_structured),
      weaningStage: child.weaning_stage || "",
      photoConsent: Boolean(child.photo_consent),
      guardianName: child.guardian_name || "",
      guardianPhone: child.guardian_phone || "",
      authorisedCollectorsText: Array.isArray(child.authorised_collectors)
        ? child.authorised_collectors.join(", ")
        : "",
    });
    setNewPin1("");
    setNewPin2("");
    setPinError("");
  };

  const handleUpdateChild = async (e, contactPayload = null) => {
    e.preventDefault();
    if (!profileChild || !editChildForm) return;
    const structuredErr = validateStructuredAllergies(editChildForm.allergiesStructured);
    if (structuredErr) {
      showToast("error", structuredErr);
      return;
    }
    const cleanStructured = normalizeStructuredAllergies(editChildForm.allergiesStructured);
    const summaryAllergies = summarizeAllergyEntries(cleanStructured) || editChildForm.allergies.trim();
    if (!summaryAllergies) {
      showToast("error", "Allergies cannot be blank. Add a structured allergy entry, or type \"No known allergies\" to confirm there are none.");
      return;
    }
    setEditChildBusy(true);
    try {
      const nextConsent = Boolean(editChildForm.photoConsent);
      const consentChanged = nextConsent !== Boolean(profileChild.photo_consent);
      const payload = {
        first_name: editChildForm.firstName.trim(),
        last_name: editChildForm.lastName.trim(),
        date_of_birth: editChildForm.dob,
        room_id: editChildForm.roomId || null,
        key_person_id: editChildForm.keyPersonId || null,
        key_person_name: (editChildForm.keyPersonName || "").trim() || null,
        allergies: summaryAllergies,
        allergies_structured: cleanStructured,
        weaning_stage: editChildForm.weaningStage || null,
        photo_consent: nextConsent,
        ...(consentChanged
          ? {
              photo_consent_updated_at: new Date().toISOString(),
              photo_consent_updated_by: profile.full_name || session?.email || "Staff",
            }
          : {}),
        ...(contactPayload || {}),
      };
      await supabaseFetch(`/rest/v1/children?id=eq.${profileChild.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const updated = { ...profileChild, ...payload };
      setChildrenRoster((prev) => prev.map((c) => (c.id === profileChild.id ? updated : c)));
      setProfileChild(updated);
      await appendAudit("Enrolment", `Updated child record for ${payload.first_name} ${payload.last_name}`);
      showToast("success", "Child details updated.");
    } catch (err) {
      console.error("Update child failed:", err);
      showToast("error", formatError(err));
    } finally {
      setEditChildBusy(false);
    }
  };

  const handleArchiveChild = async () => {
    if (!profileChild) return;
    setEditChildBusy(true);
    try {
      await supabaseFetch(`/rest/v1/children?id=eq.${profileChild.id}`, {
        method: "PATCH",
        body: JSON.stringify({ archived: true }),
      });
      setChildrenRoster((prev) => prev.filter((c) => c.id !== profileChild.id));
      await appendAudit("Enrolment", `Archived child ${profileChild.first_name} ${profileChild.last_name}`);
      showToast("success", `${profileChild.first_name} archived.`);
      setProfileChild(null);
    } catch (err) {
      console.error("Archive child failed:", err);
      showToast("error", formatError(err));
    } finally {
      setEditChildBusy(false);
    }
  };

  const handleResetPin = async (e) => {
    e.preventDefault();
    if (!profileChild) return;
    setPinError("");
    if (!/^\d{4}$/.test(newPin1) || newPin1 !== newPin2) {
      setPinError("Enter matching 4-digit PINs.");
      return;
    }
    setPinBusy(true);
    try {
      await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: JSON.stringify({ p_child_id: profileChild.id, p_pin: newPin1 }),
      });
      setNewPin1("");
      setNewPin2("");
      showToast("success", "Collection PIN updated.");
    } catch (err) {
      console.error("Reset PIN failed:", err);
      setPinError(formatError(err));
    } finally {
      setPinBusy(false);
    }
  };

  const handleSaveConsent = async (e) => {
    e.preventDefault();
    setMarConsentError("");
    const amt = Number(marConsentForm.doseAmount);
    if (!marConsentForm.childId || !marConsentForm.medicineName.trim() || !amt || amt <= 0 || !marConsentForm.signedByParent.trim()) {
      setMarConsentError("Please complete child, medicine name, numeric dose, and parent signature.");
      return;
    }
    if (marConsentForm.validTo && marConsentForm.validFrom && marConsentForm.validTo < marConsentForm.validFrom) {
      setMarConsentError("Consent end date cannot be before the start date.");
      return;
    }
    setMarConsentBusy(true);
    try {
      const times = marConsentForm.doseTimes
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const created = await supabaseFetch("/rest/v1/medication_consents", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: marConsentForm.childId,
          medicine_name: marConsentForm.medicineName.trim(),
          authorised_dose: `${amt} ${marConsentForm.doseUnit}`,
          dose_amount: amt,
          dose_unit: marConsentForm.doseUnit,
          min_interval_hours: marConsentForm.minIntervalHours ? Number(marConsentForm.minIntervalHours) : null,
          max_doses_per_24h: marConsentForm.maxDosesPer24h ? Number(marConsentForm.maxDosesPer24h) : null,
          reason: marConsentForm.reason.trim() || null,
          dose_times: times,
          is_prescribed: marConsentForm.isPrescribed,
          prescriber_type: marConsentForm.isPrescribed ? marConsentForm.prescriberRole : null,
          valid_from: marConsentForm.validFrom || null,
          valid_to: marConsentForm.validTo || null,
          signed_by_parent: marConsentForm.signedByParent.trim(),
        }),
      });
      if (Array.isArray(created) && created[0]) setMedConsents((prev) => [created[0], ...prev]);
      await appendAudit("Medication", `Added consent for ${marConsentForm.medicineName.trim()} (${amt} ${marConsentForm.doseUnit})`);
      marConsentDraft.clearDraft(INITIAL_MAR_CONSENT_FORM);
      showToast("success", "Medication consent saved.");
    } catch (err) {
      console.error("Consent save failed:", err);
      setMarConsentError(formatError(err));
    } finally {
      setMarConsentBusy(false);
    }
  };

  const handleRecordDose = async (e) => {
    e.preventDefault();
    setMarDoseError("");
    const consent = medConsents.find((c) => c.id === marDoseForm.consentId);
    const amt = Number(marDoseForm.doseAmount);
    if (!consent || !amt || amt <= 0) {
      setMarDoseError("Please select a valid consent and enter a numeric dose.");
      return;
    }
    if (consent.dose_unit && consent.dose_unit !== marDoseForm.doseUnit) {
      setMarDoseError(`Dose unit must match parent consent (${consent.dose_unit}).`);
      return;
    }
    if (consent.dose_amount != null && amt > Number(consent.dose_amount)) {
      setMarDoseError(
        `Dose is more than the parent authorised (${consent.dose_amount} ${consent.dose_unit || ""}). Check the consent.`
      );
      return;
    }
    setMarDoseBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/rpc/record_medication_dose_safe", {
        method: "POST",
        body: JSON.stringify({
          p_consent_id: consent.id,
          p_dose_amount: amt,
          p_dose_unit: marDoseForm.doseUnit,
          p_witnessed_by: marDoseForm.witnessedBy.trim() || null,
          p_parent_informed_at: marDoseForm.parentInformedNow ? new Date().toISOString() : null,
        }),
      });
      if (created && created.id) {
        setMedLogs((prev) => [created, ...prev]);
        queueChildLinkedParentEmails(consent.child_id, {
          eventType: "medication_alert",
          subject: `Medication given: ${consent.medicine_name}`,
          bodyText: `${amt} ${marDoseForm.doseUnit} of ${consent.medicine_name} was recorded for ${created.child_label || "your child"} at ${settingInfo?.name || "the nursery"}.`,
          relatedTable: "medication_logs",
          relatedId: created.id,
        });
      }
      showToast("success", "Medication dose recorded.");
      marDoseDraft.clearDraft(INITIAL_MAR_DOSE_FORM);
    } catch (err) {
      console.error("Dose save failed:", err);
      setMarDoseError(formatError(err));
    } finally {
      setMarDoseBusy(false);
    }
  };

  const handleRecordDoseOverride = async () => {
    setMarDoseError("");
    if (!isManagerOrDsl) {
      setMarDoseError("Only a manager, DSL or site owner can record a dose given outside limits.");
      return;
    }
    const consent = medConsents.find((c) => c.id === marDoseForm.consentId);
    const amt = Number(marDoseForm.doseAmount);
    const reason = marOverrideReason.trim();
    if (!consent || !amt || amt <= 0) {
      setMarDoseError("Please select the consent and enter the numeric dose that was given.");
      return;
    }
    if (reason.length < 5) {
      setMarDoseError("Please enter a clear reason (at least 5 characters) explaining why this dose was given outside limits.");
      return;
    }
    setMarDoseBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/rpc/record_medication_dose_override_safe", {
        method: "POST",
        body: JSON.stringify({
          p_consent_id: consent.id,
          p_dose_amount: amt,
          p_dose_unit: marDoseForm.doseUnit,
          p_witnessed_by: marDoseForm.witnessedBy.trim() || null,
          p_parent_informed_at: marDoseForm.parentInformedNow ? new Date().toISOString() : null,
          p_override_reason: reason,
        }),
      });
      if (created && created.id) setMedLogs((prev) => [created, ...prev]);
      showToast("success", "Dose recorded truthfully as a manager override.");
      marDoseDraft.clearDraft(INITIAL_MAR_DOSE_FORM);
      setMarOverrideReason("");
      setMarOverrideOpen(false);
    } catch (err) {
      console.error("Dose override save failed:", err);
      setMarDoseError(formatError(err));
    } finally {
      setMarDoseBusy(false);
    }
  };

  const handleMarkDoseParentInformed = async (log) => {
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_dose_parent_informed", {
        method: "POST",
        body: JSON.stringify({ p_log_id: log.id }),
      });
      setMedLogs((prev) => prev.map((l) => (l.id === log.id ? { ...l, ...updated } : l)));
      showToast("success", "Recorded that the parent has been informed.");
    } catch (err) {
      console.error("Mark parent informed failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handleSaveAccident = async (e) => {
    e.preventDefault();
    setAccError("");
    const informedNow = accForm.parentInformedStatus === "informed";
    if (
      !accForm.childId ||
      !accForm.location.trim() ||
      !accForm.injurySummary.trim() ||
      !accForm.firstAidGiven.trim()
    ) {
      setAccError("Please complete child, location, what happened, and first aid given.");
      return;
    }
    let piIso = null;
    let parentDetails = null;
    if (informedNow) {
      if (
        !accForm.parentInformedDate ||
        !accForm.parentInformedTime.trim() ||
        !accForm.parentInformedBy.trim()
      ) {
        setAccError("Please enter parent informed date, time, and who informed them — or choose Not yet informed.");
        return;
      }
      const accTs = new Date(`${accForm.date}T${accForm.accidentTime.trim()}`);
      const piTs = new Date(`${accForm.parentInformedDate}T${accForm.parentInformedTime.trim()}`);
      if (!Number.isNaN(accTs.getTime()) && !Number.isNaN(piTs.getTime()) && piTs < accTs) {
        setAccError("Parent informed date/time cannot be earlier than the accident date/time.");
        return;
      }
      piIso = !Number.isNaN(piTs.getTime()) ? piTs.toISOString() : new Date().toISOString();
      parentDetails = `${accForm.parentInformedDate} ${accForm.parentInformedTime} by ${accForm.parentInformedBy.trim()}`;
    }
    const child = childrenRoster.find((c) => c.id === accForm.childId);
    const bodyMapMarks = Array.isArray(accForm.bodyMapMarks) ? accForm.bodyMapMarks : [];
    const isExisting = Boolean(accForm.isExistingInjury);
    setAccBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: accForm.childId,
          child_label: child ? `${child.first_name} ${child.last_name}` : "Child",
          accident_date: accForm.date,
          accident_time: accForm.accidentTime.trim(),
          incident_type: isExisting ? "Existing Injury (from home)" : "Accident / Injury",
          is_existing_injury: isExisting,
          body_map_marks: bodyMapMarks,
          location: accForm.location.trim(),
          injury_summary: accForm.injurySummary.trim(),
          first_aid_given: accForm.firstAidGiven.trim(),
          staff_involved: accForm.staffInvolved.trim() || profile.full_name || "Staff",
          witnesses: accForm.witnesses.trim() || null,
          parent_informed: informedNow,
          parent_informed_at: informedNow ? piIso : null,
          parent_informed_by: informedNow ? accForm.parentInformedBy.trim() : null,
          parent_notified_details: informedNow ? parentDetails : null,
          guardian_signed: informedNow ? Boolean(accForm.guardianSigned) : false,
          signed_by_name: informedNow ? accForm.signedByName.trim() || null : null,
          ofsted_notifiable: Boolean(accForm.ofstedNotifiable),
          staff_name: profile.full_name || "Staff",
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setAccidentReports((prev) => [created[0], ...prev]);
        queueChildLinkedParentEmails(accForm.childId, {
          eventType: "accident_alert",
          subject: isExisting
            ? `Existing injury recorded: ${child ? child.first_name : "Your child"}`
            : `Accident / injury report: ${child ? child.first_name : "Your child"}`,
          bodyText: `A ${isExisting ? "existing injury" : "accident/injury"} report was recorded for ${child ? `${child.first_name} ${child.last_name}` : "your child"} on ${accForm.date} at ${accForm.accidentTime.trim()} (${accForm.location.trim()}).\n\nSummary: ${accForm.injurySummary.trim()}\nFirst aid: ${accForm.firstAidGiven.trim()}`,
          relatedTable: "accident_reports",
          relatedId: created[0].id,
        });
      }
      await appendAudit(
        "Accident",
        `Logged ${isExisting ? "existing injury" : "accident"} report for ${child ? `${child.first_name} ${child.last_name}` : "Child"} at ${accForm.location.trim()}${bodyMapMarks.length > 0 ? ` (${bodyMapMarks.length} body map mark${bodyMapMarks.length === 1 ? "" : "s"})` : ""}${informedNow ? "" : " (parent not yet informed)"}${accForm.ofstedNotifiable ? " [Ofsted notifiable]" : ""}`
      );
      showToast(
        "success",
        informedNow
          ? "Accident report saved."
          : "Accident report saved. Reminder added until the parent is informed."
      );
      accDraft.clearDraft(makeInitialAccForm());
    } catch (err) {
      console.error("Accident save failed:", err);
      setAccError(formatError(err));
    } finally {
      setAccBusy(false);
    }
  };

  const handleMarkAccidentParentInformed = async (e, acc) => {
    e.preventDefault();
    if (!acc?.id) return;
    setAccNotifyBusy(true);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_accident_parent_informed", {
        method: "POST",
        body: JSON.stringify({
          p_accident_id: acc.id,
          p_guardian_signed: Boolean(accNotifySigned),
          p_signed_by_name: accNotifyName.trim() || null,
        }),
      });
      if (updated && updated.id) {
        setAccidentReports((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
      setAccNotifyId("");
      setAccNotifySigned(false);
      setAccNotifyName("");
      showToast("success", `Parent marked as informed for ${acc.child_label || "child"}.`);
    } catch (err) {
      console.error("Mark accident parent informed failed:", err);
      showToast("error", formatError(err));
    } finally {
      setAccNotifyBusy(false);
    }
  };

  const handleMarkOfstedNotified = async (e, acc) => {
    e.preventDefault();
    if (!acc?.id) return;
    setOfstedBusy(true);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/mark_accident_ofsted_notified", {
        method: "POST",
        body: JSON.stringify({
          p_accident_id: acc.id,
          p_reference: ofstedRefInput.trim() || null,
        }),
      });
      if (updated && updated.id) {
        setAccidentReports((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
      setOfstedNotifyId("");
      setOfstedRefInput("");
      showToast("success", "Ofsted notification recorded.");
    } catch (err) {
      console.error("Record Ofsted notification failed:", err);
      showToast("error", formatError(err));
    } finally {
      setOfstedBusy(false);
    }
  };

  const handleAmendAccident = async (accidentId, reason, note) => {
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/amend_accident_report", {
        method: "POST",
        body: JSON.stringify({
          p_accident_id: accidentId,
          p_reason: reason,
          p_note: note,
        }),
      });
      if (updated && updated.id) {
        setAccidentReports((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
      showToast("success", "Accident amendment saved (original record preserved).");
      return true;
    } catch (err) {
      console.error("Amend accident failed:", err);
      showToast("error", formatError(err));
      return false;
    }
  };

  const handleAmendObservation = async (observationId, reason, note) => {
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/amend_child_observation", {
        method: "POST",
        body: JSON.stringify({
          p_observation_id: observationId,
          p_reason: reason,
          p_note: note,
        }),
      });
      if (updated && updated.id) {
        setObservations((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
      showToast("success", "Observation amendment saved (original record preserved).");
      return true;
    } catch (err) {
      console.error("Amend observation failed:", err);
      showToast("error", formatError(err));
      return false;
    }
  };

  const handleStaffSignIn = async (staff, roomId) => {
    const targetRoomId = roomId || staff.room_id || rooms[0]?.id;
    if (!targetRoomId) {
      showToast("error", "Please select a room first.");
      return;
    }
    try {
      const nowIso = new Date().toISOString();
      const created = await supabaseFetch("/rest/v1/staff_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          staff_id: staff.id,
          room_id: targetRoomId,
          signed_in_at: nowIso,
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setStaffAttendance((prev) => [created[0], ...prev]);
      }
      const rm = rooms.find((r) => r.id === targetRoomId);
      await appendAudit("Staff Attendance", `Signed in ${staff.staff_name} to ${rm?.name || "room"}`);
      showToast("success", `${staff.staff_name} signed in.`);
    } catch (err) {
      console.error("Staff sign in failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handleStaffSignOut = async (attRow, staffName, confirmed = false) => {
    const roomId = attRow.room_id;
    if (!confirmed && roomId) {
      const roomChildrenIn = childrenRoster.filter(
        (c) => c.room_id === roomId && Boolean(openChildAttMap[c.id])
      ).length;
      const othersCounting = openStaffAttList.filter(
        (r) => r.room_id === roomId && r.id !== attRow.id && countsInRatio(r.staff_id)
      ).length;
      if (roomChildrenIn > 0 && othersCounting === 0) {
        const rm = rooms.find((r) => r.id === roomId);
        setStaffSignOutConfirm({
          attRow,
          staffName,
          roomName: rm?.name || "this room",
          childrenCount: roomChildrenIn,
        });
        return;
      }
    }
    try {
      const nowIso = new Date().toISOString();
      await supabaseFetch(`/rest/v1/staff_attendance?id=eq.${attRow.id}`, {
        method: "PATCH",
        body: JSON.stringify({ signed_out_at: nowIso }),
      });
      setStaffAttendance((prev) =>
        prev.map((r) => (r.id === attRow.id ? { ...r, signed_out_at: nowIso } : r))
      );
      await appendAudit("Staff Attendance", `Signed out ${staffName}`);
      setStaffSignOutConfirm(null);
      showToast("success", `${staffName} signed out.`);
    } catch (e) {
      console.error("Staff sign out failed:", e);
      showToast("error", formatError(e));
    }
  };

  const syncRollCallSnapshot = async (snapshot, tokOverride = null) => {
    if (!snapshot?.rollCall?.id || !hasLiveEnv) return { synced: false, offline: true };
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setRollCallOfflineNotice(true);
      return { synced: false, offline: true };
    }
    try {
      await supabaseFetch(
        "/rest/v1/rpc/sync_roll_call_safe",
        {
          method: "POST",
          body: JSON.stringify(buildSyncPayload(snapshot)),
        },
        tokOverride
      );
      setRollCallOfflineNotice(false);
      return { synced: true, offline: false };
    } catch (err) {
      if (isTransientOfflineError(err)) {
        setRollCallOfflineNotice(true);
        return { synced: false, offline: true };
      }
      throw err;
    }
  };

  const flushPendingRollCalls = async ({ silent = true } = {}) => {
    const settingId = profile?.setting_id;
    if (!settingId || !sessionRef.current?.accessToken || !hasLiveEnv) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (rollCallSyncInFlightRef.current) return;

    const currentStore = loadRollCallStore(settingId);
    const hasPending = currentStore.pendingSync.length > 0;
    const hasActive = Boolean(currentStore.active?.rollCall?.id);
    if (!hasPending && !hasActive) return;

    rollCallSyncInFlightRef.current = true;
    try {
      let store = loadRollCallStore(settingId);
      let syncedCount = 0;

      // Sync completed offline roll calls once each, removing from queue immediately on success
      const remaining = [];
      const nextSyncedIds = [...store.syncedIds];
      for (const item of store.pendingSync) {
        const rcId = item?.rollCall?.id;
        if (!rcId || nextSyncedIds.includes(rcId)) continue;
        try {
          const res = await syncRollCallSnapshot(item);
          if (res.synced) {
            nextSyncedIds.push(rcId);
            syncedCount += 1;
          } else {
            remaining.push(item);
          }
        } catch (err) {
          console.error("Pending roll call sync failed:", err);
          remaining.push(item);
        }
      }

      // Also sync active roll call if still running on this device
      store = {
        active: loadRollCallStore(settingId).active,
        pendingSync: remaining,
        syncedIds: nextSyncedIds.slice(-50),
      };
      saveRollCallStore(settingId, store);
      setPendingRollCallCount(remaining.length);

      if (store.active?.rollCall?.id) {
        try {
          await syncRollCallSnapshot(store.active);
        } catch (err) {
          console.error("Active roll call sync failed:", err);
        }
      }

      if (syncedCount > 0 && !silent) {
        showToast(
          "success",
          syncedCount === 1
            ? "Offline fire roll call synced."
            : `${syncedCount} offline fire roll calls synced.`
        );
      }
    } finally {
      rollCallSyncInFlightRef.current = false;
    }
  };

  // Hydrate any device-saved roll call immediately when profile is ready (works offline too)
  useEffect(() => {
    const settingId = profile?.setting_id;
    if (!settingId || !isStaff) return;
    const store = loadRollCallStore(settingId);
    setPendingRollCallCount(store.pendingSync.length);
    for (const id of store.syncedIds) endedRollCallsRef.current.add(id);
    for (const p of store.pendingSync) {
      if (p?.rollCall?.id) endedRollCallsRef.current.add(p.rollCall.id);
    }
    const startedAt = (rc) => String(rc?.started_at || rc?.created_at || "");
    if (
      store.active?.rollCall?.id &&
      !isPreviousUkDay(startedAt(store.active.rollCall)) &&
      !endedRollCallsRef.current.has(store.active.rollCall.id)
    ) {
      setActiveRollCall(store.active.rollCall);
      setRollCallEntries(Array.isArray(store.active.childEntries) ? store.active.childEntries : []);
      setRollCallStaff(Array.isArray(store.active.staffEntries) ? store.active.staffEntries : []);
      setRollCallVisitors(Array.isArray(store.active.visitorEntries) ? store.active.visitorEntries : []);
    }
    if (typeof navigator === "undefined" || navigator.onLine !== false) {
      flushPendingRollCalls({ silent: true });
    }
  }, [profile?.setting_id, isStaff]);

  // Automatically sync once when network returns
  useEffect(() => {
    if (typeof window === "undefined" || !profile?.setting_id || !isStaff) return;
    const onOnline = () => {
      setRollCallOfflineNotice(false);
      flushPendingRollCalls({ silent: false }).then(() => {
        loadTenantData();
      });
    };
    const onOffline = () => {
      setRollCallOfflineNotice(true);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [profile?.setting_id, isStaff]);

  const persistActiveRollCall = (rc, nextChildren, nextStaff, nextVisitors) => {
    const settingId = profile?.setting_id;
    if (!settingId || !rc?.id) return null;
    const snapshot = {
      rollCall: rc,
      childEntries: nextChildren,
      staffEntries: nextStaff,
      visitorEntries: nextVisitors,
      updatedAt: new Date().toISOString(),
    };
    const store = loadRollCallStore(settingId);
    saveRollCallStore(settingId, { ...store, active: snapshot });
    return snapshot;
  };

  const handleStartRollCall = async (isDrill) => {
    setRollCallStartModal(false);
    if (!profile?.setting_id) return;
    const nowIso = new Date().toISOString();
    const rc = {
      id: makeRollCallId(),
      setting_id: profile.setting_id,
      started_by: profile.id,
      is_drill: Boolean(isDrill),
      started_at: nowIso,
      ended_at: null,
    };
    const signedInIds = [
      ...new Set([...Object.keys(openChildAttMap), ...staleChildAtt.map((r) => r.child_id)]),
    ];
    const nextChildren = signedInIds.map((cid) => {
      const c = childrenRoster.find((x) => x.id === cid);
      return {
        roll_call_id: rc.id,
        child_id: cid,
        name: c ? `${c.first_name} ${c.last_name}`.trim() : "Child",
        accounted_at: null,
      };
    });
    const nextStaff = openStaffAttList.map((sa) => {
      const st = staffById.get(sa.staff_id);
      return {
        staff_id: sa.staff_id,
        name: st?.staff_name || "Unknown staff member",
        accounted: false,
      };
    });
    const nextVisitors = visitorLogs
      .filter((v) => !v.signed_out_at)
      .map((v) => ({
        name: v.organisation ? `${v.visitor_name} (${v.organisation})` : v.visitor_name,
        accounted: false,
      }));

    // Save on device FIRST so roll call starts immediately even with network off
    setActiveRollCall(rc);
    setRollCallEntries(nextChildren);
    setRollCallStaff(nextStaff);
    setRollCallVisitors(nextVisitors);
    setRollCallEarlyEndReason("");
    setRollCallEarlyEndError("");
    const snapshot = persistActiveRollCall(rc, nextChildren, nextStaff, nextVisitors);

    try {
      const res = await syncRollCallSnapshot(snapshot);
      if (res.offline) {
        showToast(
          "success",
          isDrill
            ? "Fire drill started offline (saved on device — will sync when online)."
            : "REAL emergency roll call started offline (saved on device)."
        );
      } else {
        showToast("success", isDrill ? "Fire drill roll call started." : "REAL emergency fire roll call started.");
      }
    } catch (e) {
      console.error("Start roll call sync failed:", e);
      showToast("error", formatError(e));
    }
  };

  const handleToggleRollCallChild = async (childId) => {
    if (!activeRollCall) return;
    const existing = rollCallEntries.find((e) => e.child_id === childId);
    const nextAccountedAt = existing?.accounted_at ? null : new Date().toISOString();
    const nextChildren = rollCallEntries.map((e) =>
      e.child_id === childId ? { ...e, accounted_at: nextAccountedAt } : e
    );
    setRollCallEntries(nextChildren);
    const snapshot = persistActiveRollCall(activeRollCall, nextChildren, rollCallStaff, rollCallVisitors);
    syncRollCallSnapshot(snapshot).catch((e) => {
      console.error("Roll call child sync failed:", e);
    });
  };

  const handleToggleRollCallStaff = (staffId) => {
    if (!activeRollCall) return;
    const nextStaff = rollCallStaff.map((s) =>
      s.staff_id === staffId ? { ...s, accounted: !s.accounted } : s
    );
    setRollCallStaff(nextStaff);
    const snapshot = persistActiveRollCall(activeRollCall, rollCallEntries, nextStaff, rollCallVisitors);
    syncRollCallSnapshot(snapshot).catch((e) => {
      console.error("Roll call staff sync failed:", e);
    });
  };

  const handleToggleRollCallVisitor = (index) => {
    if (!activeRollCall) return;
    const nextVisitors = rollCallVisitors.map((item, idx) =>
      idx === index ? { ...item, accounted: !item.accounted } : item
    );
    setRollCallVisitors(nextVisitors);
    const snapshot = persistActiveRollCall(activeRollCall, rollCallEntries, rollCallStaff, nextVisitors);
    syncRollCallSnapshot(snapshot).catch((e) => {
      console.error("Roll call visitor sync failed:", e);
    });
  };

  const handleAddRollCallVisitor = () => {
    const trimmed = rollCallVisitorInput.trim();
    if (!activeRollCall || !trimmed) return;
    const nextVisitors = [...rollCallVisitors, { name: trimmed, accounted: true }];
    setRollCallVisitors(nextVisitors);
    setRollCallVisitorInput("");
    const snapshot = persistActiveRollCall(activeRollCall, rollCallEntries, rollCallStaff, nextVisitors);
    syncRollCallSnapshot(snapshot).catch((e) => {
      console.error("Roll call add visitor sync failed:", e);
    });
  };

  const handleEndRollCall = async (forceEnd = false) => {
    if (!activeRollCall) return;
    const unaccounted = getUnaccountedSummary(
      rollCallEntries,
      rollCallStaff,
      rollCallVisitors,
      childrenRoster
    );
    if (!forceEnd && unaccounted.total > 0) {
      setRollCallEarlyEndError("");
      setRollCallEndConfirm(true);
      return;
    }
    const reason = rollCallEarlyEndReason.trim();
    if (unaccounted.total > 0 && !reason) {
      setRollCallEarlyEndError("Please enter a reason for ending the roll call with people unaccounted for.");
      return;
    }

    const endedAtIso = new Date().toISOString();
    const completedSnapshot = {
      rollCall: {
        ...activeRollCall,
        ended_at: endedAtIso,
        early_end_reason: unaccounted.total > 0 ? reason : null,
      },
      childEntries: rollCallEntries,
      staffEntries: rollCallStaff,
      visitorEntries: rollCallVisitors,
      earlyEndReason: unaccounted.total > 0 ? reason : null,
      updatedAt: endedAtIso,
    };

    // Save completed roll call to device queue FIRST so ending works offline
    const settingId = profile?.setting_id;
    endedRollCallsRef.current.add(activeRollCall.id);
    if (settingId) {
      const store = loadRollCallStore(settingId);
      const withoutDup = store.pendingSync.filter((p) => p?.rollCall?.id !== activeRollCall.id);
      const nextPending = [...withoutDup, completedSnapshot];
      saveRollCallStore(settingId, {
        ...store,
        active: null,
        pendingSync: nextPending,
      });
      setPendingRollCallCount(nextPending.length);
    }

    setActiveRollCall(null);
    setRollCallEntries([]);
    setRollCallStaff([]);
    setRollCallVisitors([]);
    setRollCallEndConfirm(false);
    setRollCallEarlyEndReason("");
    setRollCallEarlyEndError("");

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setRollCallOfflineNotice(true);
      showToast("success", "Fire roll call ended on device. It will sync once when Wi-Fi returns.");
      return;
    }

    try {
      await flushPendingRollCalls({ silent: true });
      const afterStore = settingId ? loadRollCallStore(settingId) : { pendingSync: [] };
      if (afterStore.pendingSync.some((p) => p?.rollCall?.id === completedSnapshot.rollCall.id)) {
        showToast("success", "Fire roll call ended on device. It will sync once when Wi-Fi returns.");
      } else {
        showToast("success", "Fire roll call ended.");
      }
    } catch (e) {
      console.error("End roll call sync failed:", e);
      showToast("error", formatError(e));
    }
  };

  const handleSaveItmp = async (e) => {
    e.preventDefault();
    setItmpPhotoError("");
    if (!itmpForm.childId || !itmpForm.notice.trim()) {
      showToast("error", "Please select a child and enter what you noticed.");
      return;
    }
    const targetChild = childrenRoster.find((c) => c.id === itmpForm.childId);
    if (itmpPhotoFile) {
      if (!targetChild?.photo_consent) {
        setItmpPhotoError(
          "Photo upload blocked: this child does not have parent photo consent recorded on their profile (UK GDPR)."
        );
        return;
      }
      const fileErr = validateUploadFile(itmpPhotoFile, "photo");
      if (fileErr) {
        setItmpPhotoError(fileErr);
        return;
      }
    }
    setItmpBusy(true);
    try {
      let mediaPath = null;
      let mediaMime = null;
      let attachmentLabel = null;
      if (itmpPhotoFile && targetChild?.photo_consent) {
        const objPath = buildChildMediaPath(profile.setting_id, itmpForm.childId, itmpPhotoFile);
        const uploaded = await uploadPrivateFile({
          supabaseUrl,
          anonKey: supabaseAnonKey,
          accessToken: sessionRef.current?.accessToken || session?.accessToken,
          bucket: "child-media",
          objectPath: objPath,
          file: itmpPhotoFile,
        });
        mediaPath = uploaded.path;
        mediaMime = uploaded.mime;
        attachmentLabel = uploaded.fileName;
      }

      const noticeText = itmpForm.notice.trim();
      const recogniseText = itmpForm.recognise.trim();
      const respondText = itmpForm.respond.trim();
      const reflectText = itmpForm.reflect.trim();
      const created = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: itmpForm.childId,
          framework_used: "EYFS 2026",
          developmental_area: itmpForm.developmentalArea,
          what_child_can_do: recogniseText || noticeText,
          next_steps: respondText || reflectText || "Continue supporting in play",
          notice: noticeText,
          recognise: recogniseText || null,
          respond: respondText || null,
          reflect: reflectText || null,
          flag_for_discussion: itmpForm.flagForDiscussion,
          barrier_note: itmpForm.barrierNote.trim() || null,
          ilp_plan_id: itmpForm.linkedIlpId || null,
          linked_ilp_id: itmpForm.linkedIlpId || null,
          observation_date: ukTodayISO(),
          created_by: profile.id,
          practitioner: profile.full_name || "Staff",
          source_type: "practitioner",
          approval_status: "approved",
          ...(mediaPath
            ? {
                media_path: mediaPath,
                media_mime: mediaMime,
                evidence_attachment_label: attachmentLabel,
              }
            : {}),
        }),
      });
      if (Array.isArray(created) && created[0]) setObservations((prev) => [created[0], ...prev]);
      itmpDraft.clearDraft(INITIAL_ITMP_FORM);
      setItmpPhotoFile(null);
      setItmpPhotoError("");
      showToast("success", mediaPath ? "ITMP observation saved with private photo." : "ITMP observation saved.");
    } catch (err) {
      console.error("ITMP save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setItmpBusy(false);
    }
  };

  const handleSaveApdr = async (e) => {
    e.preventDefault();
    if (
      !apdrForm.childId ||
      !apdrForm.strengths.trim() ||
      !apdrForm.targets.trim() ||
      !apdrForm.strategies.trim()
    ) {
      showToast("error", "Please complete child, strengths, targets, and strategies.");
      return;
    }
    const lead = apdrForm.responsibleLead.trim() || profile.full_name || "SENCO";
    const provision = apdrForm.provisionSummary.trim() || apdrForm.strategies.trim();
    const nowIso = new Date().toISOString();
    setApdrBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/ilp_plans", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: apdrForm.childId,
          template_source: "Built-In SEND Template",
          area_of_need: apdrForm.areaOfNeed,
          apdr_stage: apdrForm.apdrStage,
          strengths: apdrForm.strengths.trim(),
          targets: apdrForm.targets.trim(),
          strategies: apdrForm.strategies.trim(),
          provision_summary: provision,
          responsible_lead: lead,
          review_date: apdrForm.reviewDate || null,
          review_outcome: apdrForm.reviewOutcome.trim() || null,
          desired_outcomes: apdrForm.targets.trim(),
          assess: { summary: apdrForm.assessSummary.trim() || apdrForm.strengths.trim() },
          plan: { goal: apdrForm.targets.trim() },
          do_stage: { strategy: apdrForm.strategies.trim(), provision },
          review: { outcome: apdrForm.reviewOutcome.trim() },
          history: [
            {
              at: nowIso,
              stage: apdrForm.apdrStage,
              by: profile.full_name || "Staff",
              note: "APDR cycle created",
            },
          ],
        }),
      });
      if (Array.isArray(created) && created[0]) setIlpPlans((prev) => [created[0], ...prev]);
      apdrDraft.clearDraft(INITIAL_APDR_FORM);
      showToast("success", "APDR cycle saved.");
    } catch (err) {
      console.error("APDR save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setApdrBusy(false);
    }
  };

  const openApdrDetail = (plan) => {
    setSelectedApdr(plan);
    setApdrEditForm({
      apdrStage: plan.apdr_stage || "Assess",
      areaOfNeed: plan.area_of_need || SEND_AREAS[0],
      assessSummary: plan.assess?.summary || "",
      strengths: plan.strengths || "",
      targets: plan.targets || "",
      strategies: plan.strategies || "",
      provisionSummary: plan.provision_summary || "",
      responsibleLead: plan.responsible_lead || "",
      reviewDate: plan.review_date || "",
      reviewOutcome: plan.review_outcome || "",
      stageNote: "",
    });
  };

  const handleUpdateApdr = async (e, nextStageOverride = null) => {
    if (e) e.preventDefault();
    if (!selectedApdr || !apdrEditForm) return;
    if (!apdrEditForm.strengths.trim() || !apdrEditForm.targets.trim() || !apdrEditForm.strategies.trim()) {
      showToast("error", "Strengths, targets, and strategies cannot be empty.");
      return;
    }
    const targetStage = nextStageOverride || apdrEditForm.apdrStage;
    const nowIso = new Date().toISOString();
    const existingHistory = Array.isArray(selectedApdr.history) ? selectedApdr.history : [];
    const nextHistory = [
      ...existingHistory,
      {
        at: nowIso,
        stage: targetStage,
        by: profile.full_name || session?.email || "Staff",
        note:
          apdrEditForm.stageNote.trim() ||
          (targetStage !== selectedApdr.apdr_stage
            ? `Moved stage from ${selectedApdr.apdr_stage} to ${targetStage}`
            : "Updated APDR cycle"),
      },
    ];
    const payload = {
      apdr_stage: targetStage,
      area_of_need: apdrEditForm.areaOfNeed,
      assess: {
        ...(selectedApdr.assess && typeof selectedApdr.assess === "object" ? selectedApdr.assess : {}),
        summary: apdrEditForm.assessSummary.trim() || apdrEditForm.strengths.trim(),
      },
      strengths: apdrEditForm.strengths.trim(),
      targets: apdrEditForm.targets.trim(),
      strategies: apdrEditForm.strategies.trim(),
      provision_summary: apdrEditForm.provisionSummary.trim() || apdrEditForm.strategies.trim(),
      responsible_lead: apdrEditForm.responsibleLead.trim() || profile.full_name || "SENCO",
      review_date: apdrEditForm.reviewDate || null,
      review_outcome: apdrEditForm.reviewOutcome.trim() || null,
      desired_outcomes: apdrEditForm.targets.trim(),
      history: nextHistory,
    };
    setApdrEditBusy(true);
    try {
      await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${selectedApdr.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const updated = { ...selectedApdr, ...payload };
      setIlpPlans((prev) => prev.map((p) => (p.id === selectedApdr.id ? updated : p)));
      setSelectedApdr(updated);
      setApdrEditForm((prev) => ({ ...prev, apdrStage: targetStage, stageNote: "" }));
      await appendAudit("SEND / APDR", `Updated APDR cycle (${targetStage}) for plan ${selectedApdr.id.slice(0, 8)}`);
      showToast("success", nextStageOverride ? `APDR moved to ${targetStage}.` : "APDR cycle updated.");
    } catch (err) {
      console.error("APDR update failed:", err);
      showToast("error", formatError(err));
    } finally {
      setApdrEditBusy(false);
    }
  };

  const handleSaveTwoYearCheck = async (e) => {
    e.preventDefault();
    if (!tycForm.childId) {
      showToast("error", "Please select a child.");
      return;
    }
    if (!tycForm.clSummary.trim() || !tycForm.pdSummary.trim() || !tycForm.psedSummary.trim()) {
      showToast(
        "error",
        "Please complete all three statutory prime area summaries (Communication and Language, Physical Development, and PSED)."
      );
      return;
    }
    const nowIso = new Date().toISOString();
    setTycBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/two_year_checks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: tycForm.childId,
          completed_date: tycForm.completedDate,
          practitioner: profile.full_name || "Staff",
          parents_voice: { summary: tycForm.parentVoice.trim() },
          prime_areas: {
            communication_language: tycForm.clSummary.trim(),
            physical_development: tycForm.pdSummary.trim(),
            psed: tycForm.psedSummary.trim(),
          },
          areas_less_than_expected: tycForm.areasLessThanExpected.trim() || null,
          delay_concerns: tycForm.delayConcerns.trim() || null,
          planned_strategies: tycForm.plannedStrategies.trim() || null,
          health_visitor_date: tycForm.healthVisitorDate || null,
          linked_apdr_id: tycForm.linkedApdrId || null,
          history: [
            {
              at: nowIso,
              by: profile.full_name || "Staff",
              note: "Two-year progress check created",
            },
          ],
        }),
      });
      if (Array.isArray(created) && created[0]) setTwoYearChecks((prev) => [created[0], ...prev]);
      tycDraft.clearDraft(INITIAL_TYC_FORM);
      showToast("success", "Two-year progress check saved.");
    } catch (err) {
      console.error("Two-year check save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setTycBusy(false);
    }
  };

  const openTycDetail = (check) => {
    const pa = check.prime_areas || {};
    const pv = check.parents_voice || {};
    setSelectedTyc(check);
    setTycEditForm({
      completedDate: check.completed_date || ukTodayISO(),
      parentVoice: typeof pv === "string" ? pv : pv.summary || "",
      clSummary: pa.communication_language || pa.communication || "",
      pdSummary: pa.physical_development || pa.physical || "",
      psedSummary: pa.psed || pa.personal_social || "",
      areasLessThanExpected: check.areas_less_than_expected || "",
      delayConcerns: check.delay_concerns || "",
      plannedStrategies: check.planned_strategies || "",
      healthVisitorDate: check.health_visitor_date || "",
      linkedApdrId: check.linked_apdr_id || "",
      editNote: "",
    });
  };

  const handleUpdateTwoYearCheck = async (e) => {
    e.preventDefault();
    if (!selectedTyc || !tycEditForm) return;
    const nowIso = new Date().toISOString();
    const existingHistory = Array.isArray(selectedTyc.history) ? selectedTyc.history : [];
    const nextHistory = [
      ...existingHistory,
      {
        at: nowIso,
        by: profile.full_name || "Staff",
        note: tycEditForm.editNote.trim() || "Updated two-year progress check",
      },
    ];
    const payload = {
      completed_date: tycEditForm.completedDate,
      parents_voice: { summary: tycEditForm.parentVoice.trim() },
      prime_areas: {
        communication_language: tycEditForm.clSummary.trim(),
        physical_development: tycEditForm.pdSummary.trim(),
        psed: tycEditForm.psedSummary.trim(),
      },
      areas_less_than_expected: tycEditForm.areasLessThanExpected.trim() || null,
      delay_concerns: tycEditForm.delayConcerns.trim() || null,
      planned_strategies: tycEditForm.plannedStrategies.trim() || null,
      health_visitor_date: tycEditForm.healthVisitorDate || null,
      linked_apdr_id: tycEditForm.linkedApdrId || null,
      history: nextHistory,
    };
    setTycEditBusy(true);
    try {
      await supabaseFetch(`/rest/v1/two_year_checks?id=eq.${selectedTyc.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const updated = { ...selectedTyc, ...payload };
      setTwoYearChecks((prev) => prev.map((t) => (t.id === selectedTyc.id ? updated : t)));
      setSelectedTyc(updated);
      setTycEditForm((prev) => ({ ...prev, editNote: "" }));
      showToast("success", "Two-year progress check updated.");
    } catch (err) {
      console.error("Two-year check update failed:", err);
      showToast("error", formatError(err));
    } finally {
      setTycEditBusy(false);
    }
  };

  const handleSaveSafeguarding = async (e) => {
    e.preventDefault();
    if (!sgForm.childId || !sgForm.summary.trim()) {
      showToast("error", "Please select a child and enter a summary of the concern.");
      return;
    }
    const child = childrenRoster.find((c) => c.id === sgForm.childId);
    const initials = child
      ? `${(child.first_name || "")[0] || ""}.${(child.last_name || "")[0] || ""}.`.toUpperCase()
      : "N/A";
    const nowIso = new Date().toISOString();
    const referralsPayload = {
      children_social_care: sgForm.refSocialCare,
      police: sgForm.refPolice,
      lado: sgForm.refLado,
      ofsted: sgForm.refOfsted,
      notes: sgForm.referralNotes.trim() || null,
    };
    const initialChronology = [
      {
        at: nowIso,
        date: sgForm.incidentDate || ukTodayISO(),
        by: profile.full_name || session?.email || "DSL",
        note: sgForm.summary.trim(),
        action_taken: sgForm.actionTaken.trim() || null,
        status: "Open",
      },
    ];
    setSgBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: sgForm.childId,
          child_initials: initials,
          anatomical_zone: sgForm.anatomicalZone.trim() || "None / Not applicable",
          chronology_note: sgForm.summary.trim(),
          recorded_by: profile.id,
          incident_date: sgForm.incidentDate || ukTodayISO(),
          category: sgForm.category,
          action_taken: sgForm.actionTaken.trim() || null,
          referrals: referralsPayload,
          outcome: sgForm.outcome.trim() || null,
          status: "Open",
          chronology: initialChronology,
        }),
      });
      if (Array.isArray(created) && created[0]) setSafeguardingRecords((prev) => [created[0], ...prev]);
      await appendAudit("Safeguarding", `Logged ${sgForm.category} concern for ${initials}`);
      sgDraft.clearDraft(INITIAL_SG_FORM);
      showToast("success", "Safeguarding concern logged in DSL vault.");
    } catch (err) {
      console.error("Safeguarding save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setSgBusy(false);
    }
  };

  const openSafeguardingFollowUp = (rec) => {
    if (!rec) return;
    if (sgFollowUpRecordId === rec.id) {
      setSgFollowUpRecordId("");
      setSgFollowUpForm(null);
      return;
    }
    const existingRefs = rec.referrals && typeof rec.referrals === "object" ? rec.referrals : {};
    setSgFollowUpRecordId(rec.id);
    setSgFollowUpForm({
      date: ukTodayISO(),
      status: SAFEGUARDING_STATUSES.includes(rec.status) ? rec.status : "Open",
      note: "",
      actionTaken: "",
      outcome: rec.outcome || "",
      refSocialCare: Boolean(existingRefs.children_social_care),
      refPolice: Boolean(existingRefs.police),
      refLado: Boolean(existingRefs.lado),
      refOfsted: Boolean(existingRefs.ofsted),
      referralNotes: existingRefs.notes || "",
      markReferralsChecked: needsReferralCheck(rec),
    });
  };

  const handleSaveSafeguardingFollowUp = async (e, rec) => {
    e.preventDefault();
    if (!rec || !sgFollowUpForm) return;
    const note = sgFollowUpForm.note.trim();
    const outcome = sgFollowUpForm.outcome.trim();
    if (!note) {
      showToast("error", "Please enter a dated follow-up note.");
      return;
    }
    if (!SAFEGUARDING_STATUSES.includes(sgFollowUpForm.status)) {
      showToast("error", "Status must be Open, Monitoring, Referred or Closed.");
      return;
    }
    if (sgFollowUpForm.status === "Closed" && !outcome) {
      showToast("error", "Closing a safeguarding concern requires an outcome.");
      return;
    }
    const referralsPayload = {
      children_social_care: Boolean(sgFollowUpForm.refSocialCare),
      police: Boolean(sgFollowUpForm.refPolice),
      lado: Boolean(sgFollowUpForm.refLado),
      ofsted: Boolean(sgFollowUpForm.refOfsted),
      notes: sgFollowUpForm.referralNotes.trim() || null,
    };
    setSgFollowUpBusy(true);
    try {
      const updated = await supabaseFetch("/rest/v1/rpc/add_safeguarding_follow_up", {
        method: "POST",
        body: JSON.stringify({
          p_record_id: rec.id,
          p_follow_up_date: sgFollowUpForm.date || ukTodayISO(),
          p_note: note,
          p_action_taken: sgFollowUpForm.actionTaken.trim() || null,
          p_status: sgFollowUpForm.status,
          p_outcome: outcome || null,
          p_referrals: referralsPayload,
          p_mark_referrals_checked: true,
        }),
      });
      if (updated && updated.id) {
        setSafeguardingRecords((prev) =>
          prev.map((row) => (row.id === updated.id ? updated : row))
        );
      }
      setSgFollowUpRecordId("");
      setSgFollowUpForm(null);
      showToast(
        "success",
        sgFollowUpForm.status === "Closed"
          ? "Safeguarding concern closed with outcome."
          : `Safeguarding follow-up saved (${sgFollowUpForm.status}).`
      );
    } catch (err) {
      console.error("Safeguarding follow-up save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setSgFollowUpBusy(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgForm.childId || !msgForm.text.trim()) {
      showToast("error", "Please select a child and enter a message.");
      return;
    }
    const linkedParents = parentLinks.filter((pl) => String(pl.child_id) === String(msgForm.childId));
    const isInternalOnly = linkedParents.length === 0 && Boolean(msgForm.isInternalNote);
    if (linkedParents.length > 0 && !msgForm.recipientUserId) {
      showToast("error", "Please choose which parent or carer should receive this reply.");
      return;
    }
    if (linkedParents.length === 0 && !isInternalOnly) {
      showToast(
        "error",
        "No parent account is linked to this child yet. Link a parent under Staff > Parent–Child Portal Links, or tick Save as internal nursery log note only."
      );
      return;
    }
    setMsgBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: msgForm.childId,
          sender_id: profile.id,
          sender_name: profile.full_name || session?.email || "Setting Staff",
          sender_role: profile.role || "staff",
          recipient_user_id: isInternalOnly ? null : msgForm.recipientUserId || null,
          is_internal_note: isInternalOnly,
          message_text: msgForm.text.trim(),
          created_at: new Date().toISOString(),
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setMessages((prev) => [created[0], ...prev]);
        if (!isInternalOnly && msgForm.recipientUserId) {
          const targetParent = linkedParents.find(
            (pl) => String(pl.parent_user_id) === String(msgForm.recipientUserId)
          );
          const recipientEmail = targetParent?.parent_email || targetParent?.email || "";
          if (recipientEmail) {
            queueEmailAlert({
              eventType: "message_alert",
              recipientEmail,
              recipientName: targetParent?.parent_name || targetParent?.full_name || "Parent / Carer",
              recipientRole: "parent",
              subject: `New message from ${settingInfo?.name || "your nursery"}`,
              bodyText: `You have a new private message in the Sapling Parent Portal from ${profile.full_name || "the nursery team"}.\n\nSign in to view and reply.`,
              relatedTable: "messages",
              relatedId: created[0].id,
              dedupeKey: `msg:${created[0].id}`,
            });
          }
        }
      }
      msgDraft.clearDraft(INITIAL_MSG_FORM);
      showToast("success", isInternalOnly ? "Internal nursery note saved." : "Message sent.");
    } catch (err) {
      console.error("Message failed:", err);
      showToast("error", formatError(err));
    } finally {
      setMsgBusy(false);
    }
  };

  const handleMarkInvoicePaid = async (inv) => {
    if (!isManagerOrDsl || !inv?.id) return;
    try {
      await supabaseFetch(`/rest/v1/invoices?id=eq.${inv.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Paid" }),
      });
      setInvoices((prev) => prev.map((row) => (row.id === inv.id ? { ...row, status: "Paid" } : row)));
      await appendAudit("Billing", `Marked invoice ${inv.invoice_number} (${inv.family_label}) as Paid`);
      showToast("success", `Invoice ${inv.invoice_number} marked as Paid.`);
    } catch (err) {
      console.error("Mark invoice paid failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handlePortalRotatePin = async (e) => {
    e.preventDefault();
    if (!portalChildId) return;
    if (!/^\d{4}$/.test(portalPin1) || portalPin1 !== portalPin2) {
      showToast("error", "Enter matching 4-digit PINs.");
      return;
    }
    try {
      await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: JSON.stringify({ p_child_id: portalChildId, p_pin: portalPin1 }),
      });
      setPortalPin1("");
      setPortalPin2("");
      showToast("success", "Collection PIN updated.");
    } catch (err) {
      console.error("Portal PIN update failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handleShareHomeVoice = async (e) => {
    e.preventDefault();
    if (!portalChildId) {
      showToast("error", "Please select a child first.");
      return;
    }
    if (!portalVoice.trim()) {
      showToast("error", "Please enter a Home Voice note before sharing.");
      return;
    }
    setPortalVoiceBusy(true);
    try {
      const noteText = portalVoice.trim();
      const created = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: portalChildId,
          framework_used: "EYFS 2026",
          developmental_area: EYFS_AREAS[0],
          what_child_can_do: noteText,
          next_steps: "Acknowledge parent Home Voice note with key person",
          notice: noteText,
          parent_carer_contribution: noteText,
          parent_voice_category: "Home Voice",
          source_type: "parent",
          approval_status: "approved",
          observation_date: ukTodayISO(),
          created_by: profile.id,
          practitioner: profile.full_name || "Parent / Carer",
        }),
      });
      if (Array.isArray(created) && created[0]) setObservations((prev) => [created[0], ...prev]);
      portalVoiceDraft.clearDraft({ text: "" });
      showToast("success", "Home Voice note shared and linked to child observations.");
    } catch (err) {
      console.error("Home Voice save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setPortalVoiceBusy(false);
    }
  };

  // Pending Two-Step Sign-In Gate (aal1 -> aal2)
  if (!session && pendingMfa) {
    return (
      <>
        <TwoStepAuthPanel
          mode="gate"
          supabaseUrl={supabaseUrl}
          supabaseAnonKey={supabaseAnonKey}
          accessToken={pendingMfa.session?.accessToken}
          email={pendingMfa.session?.email}
          roleLabel={pendingMfa.roleLabel || ""}
          required={Boolean(pendingMfa.required)}
          initialFactorId={pendingMfa.factorId || null}
          onVerified={async (verified) => {
            const upgradedSession = {
              ...pendingMfa.session,
              accessToken: verified.access_token || pendingMfa.session.accessToken,
              refreshToken: verified.refresh_token || pendingMfa.session.refreshToken || null,
              expiresAt:
                Math.floor(Date.now() / 1000) + Number(verified.expires_in || 3600),
            };
            if (pendingMfa.isPlatformAdmin) {
              const st = await supabaseFetch(
                "/rest/v1/rpc/platform_status",
                { method: "POST", body: "{}" },
                upgradedSession.accessToken
              ).catch(() => null);
              if (!st?.admin || !st?.two_step) {
                throw new Error("Two-step verification was not confirmed by the server.");
              }
              finalizePlatformAdminSignIn(upgradedSession);
              return;
            }
            const verifiedRole = String(pendingMfa.profile?.role || "").toLowerCase();
            if (ENFORCE_LEADER_MFA && LEADER_MFA_ROLES.has(verifiedRole) && getTokenAal(upgradedSession.accessToken) !== "aal2") {
              throw new Error("Two-step verification was not confirmed by the server.");
            }
            await finalizeTenantSignIn(upgradedSession, pendingMfa.profile);
          }}
          onCancelSignOut={() => {
            setPendingMfa(null);
            sessionRef.current = null;
            try {
              window.localStorage.removeItem(SESSION_STORAGE_KEY);
            } catch {
              // ignore storage errors
            }
          }}
        />
        {showPrivacyNotice && <PrivacyNoticeModal onClose={() => setShowPrivacyNotice(false)} />}
      </>
    );
  }

  // Platform Administrator View (AP Care employees only — never opens nursery screens)
  if (session && isPlatformAdmin) {
    return (
      <>
        <PlatformAdminPanel
          session={session}
          supabaseFetch={supabaseFetch}
          onSignOut={handleFullLogout}
          onOpenPrivacyNotice={() => setShowPrivacyNotice(true)}
        />
        {showPrivacyNotice && <PrivacyNoticeModal onClose={() => setShowPrivacyNotice(false)} />}
      </>
    );
  }

  // Unauthenticated View (NO draft auto-save)
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm">
              {BRAND.mark}
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">{BRAND.name}</h1>
              <p className="text-xs text-stone-500">{BRAND.tagline}</p>
            </div>
          </div>

          {!hasLiveEnv && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Preview mode: <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are not injected in this sandbox.
            </div>
          )}

          {pendingInviteToken && resetMode === "login" && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="font-semibold">Nursery Invitation Ready</strong>
                <button
                  type="button"
                  onClick={clearPendingInviteToken}
                  className="underline text-emerald-900 hover:text-emerald-700"
                >
                  Dismiss
                </button>
              </div>
              <p>
                Sign in below with your invited email address to join the nursery automatically. Need to set a password first? Use <strong>Forgot password?</strong> below.
              </p>
            </div>
          )}

          {resetMode === "recovery" ? (
            <form onSubmit={handleCompletePasswordRecovery} className="space-y-4">
              <h2 className="text-base font-semibold">Set a new password</h2>
              <p className="text-xs text-stone-600">
                Choose a strong password of at least 10 characters.
              </p>
              <div>
                <label htmlFor="recovery-pw1" className="block text-sm font-medium text-stone-700 mb-1">
                  New password
                </label>
                <input
                  id="recovery-pw1"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  required
                  value={newPassword1}
                  onChange={(e) => setNewPassword1(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>
              <div>
                <label htmlFor="recovery-pw2" className="block text-sm font-medium text-stone-700 mb-1">
                  Confirm new password
                </label>
                <input
                  id="recovery-pw2"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  required
                  value={newPassword2}
                  onChange={(e) => setNewPassword2(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>
              {authError && (
                <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-sm text-red-800">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={resetBusy}
                className="w-full min-h-[44px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-60"
              >
                {resetBusy ? "Saving..." : "Update password"}
              </button>
            </form>
          ) : resetMode === "forgot" ? (
            <form onSubmit={handleRequestPasswordReset} className="space-y-4">
              <h2 className="text-base font-semibold">Reset your password</h2>
              <p className="text-xs text-stone-600">
                Enter your account email address and we will send a password reset link.
              </p>
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-stone-700 mb-1">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>
              {resetMessage && (
                <p className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-sm text-emerald-900">
                  {resetMessage}
                </p>
              )}
              {authError && (
                <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-sm text-red-800">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={resetBusy}
                className="w-full min-h-[44px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-60"
              >
                {resetBusy ? "Sending..." : "Send reset link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetMode("login");
                  setAuthError("");
                  setResetMessage("");
                }}
                className="w-full text-xs text-stone-600 hover:text-stone-900 underline"
              >
                Back to sign in
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-stone-700 mb-1">
                  Email address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-stone-700 mb-1">
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>

              {resetMessage && (
                <p className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-sm text-emerald-900">
                  {resetMessage}
                </p>
              )}

              {authError && (
                <p className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-sm text-red-800">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[44px] rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-60"
              >
                {authLoading ? "Signing in..." : "Sign in"}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(authEmail);
                    setResetMode("forgot");
                    setAuthError("");
                    setResetMessage("");
                  }}
                  className="text-stone-600 hover:text-stone-900 underline"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrivacyNotice(true)}
                  className="text-stone-600 hover:text-stone-900 underline"
                >
                  Privacy Notice
                </button>
              </div>
            </form>
          )}

          {resetMode !== "login" && (
            <div className="border-t border-stone-200 mt-4 pt-3 text-center">
              <button
                type="button"
                onClick={() => setShowPrivacyNotice(true)}
                className="text-xs text-stone-600 hover:text-stone-900 underline"
              >
                Privacy Notice
              </button>
            </div>
          )}
        </div>
        {showPrivacyNotice && <PrivacyNoticeModal onClose={() => setShowPrivacyNotice(false)} />}
      </div>
    );
  }

  // Drawn for parents as well as staff: without it, a parent saw no message when a save worked or failed.
  const toastView = toast && (
    <div
      aria-live="polite"
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 sm:bottom-6 z-50 max-w-sm w-[calc(100%-2rem)] rounded-xl px-4 py-3 shadow-lg border text-sm flex items-center justify-between gap-3 ${
        toast.tone === "success" ? "bg-emerald-900 text-white border-emerald-800" : "bg-red-900 text-white border-red-800"
      }`}
    >
      <span>{toast.message}</span>
      <button type="button" onClick={() => setToast(null)} className="text-xs font-semibold underline shrink-0">Dismiss</button>
    </div>
  );

  if (isStaff && isLocked) {
    return (
      <StaffPinLock
        userId={session.userId}
        staffName={profile?.full_name || session.email}
        settingName={settingInfo?.name}
        supabaseFetch={supabaseFetch}
        onUnlock={() => {
          setIsLocked(false);
          setInitialLoading(true);
          loadTenantData(session, profile, { forceUnlock: true });
        }}
        onVerifyPassword={verifyCurrentPassword}
        onFullLogout={handleFullLogout}
      />
    );
  }

  if (roleLower === "parent") {
    return (
      <>
        <ParentPortalShell
          session={session}
          profile={profile}
          settingInfo={settingInfo}
          supabaseFetch={supabaseFetch}
          supabaseUrl={supabaseUrl}
          supabaseAnonKey={supabaseAnonKey}
          onSignOut={() => handleFullLogout()}
          showToast={showToast}
          formatError={formatError}
        />
        {toastView}
      </>
    );
  }

  // No staff or parent role: say so, instead of showing the staff screens with no records in them.
  if (!isStaff) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-3">
          <h1 className="text-lg font-semibold">This account is not set up yet</h1>
          <p className="text-sm text-stone-600">
            You are signed in as {profile?.full_name || session.email}, but the account has no staff or
            parent role, so no records can be shown. Ask the nursery manager to set your role.
          </p>
          <button
            type="button"
            onClick={() => handleFullLogout()}
            className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-stone-900 font-sans pb-16">
      <style>{`
        .pin-masked { -webkit-text-security: disc; }
      `}</style>

      <header className="bg-white border-b border-stone-200">
        <div className="max-w-[1360px] mx-auto px-3 py-1.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
          <div className="flex items-center justify-between gap-2 w-full sm:w-auto min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="h-7 w-7 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-xs sm:text-sm shrink-0">
                {BRAND.mark}
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-semibold leading-tight truncate">
                  {settingInfo?.name || "Loading setting..."}
                </h1>
                <p className="hidden sm:block text-xs text-stone-500">
                  {BRAND.name} · {ukTodayISO()} · {profile?.full_name || session.email} · {profile?.role || "staff"}
                </p>
              </div>
            </div>
            <span
              className={
                "sm:hidden shrink-0 inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[11px] font-medium " +
                (realtimeStatus === "live"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : realtimeStatus === "connecting"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-stone-200 bg-stone-100 text-stone-600")
              }
            >
              <span
                className={
                  "h-1.5 w-1.5 rounded-full " +
                  (realtimeStatus === "live"
                    ? "bg-emerald-600"
                    : realtimeStatus === "connecting"
                    ? "bg-amber-500 animate-pulse"
                    : "bg-stone-400")
                }
              />
              {realtimeStatus === "live"
                ? "Live"
                : realtimeStatus === "connecting"
                ? "Connecting"
                : "Offline"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto overflow-x-auto sm:overflow-visible sm:flex-wrap">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-expanded={mobileSearchOpen || Boolean(searchQuery)}
              aria-controls="child-search"
              className="sm:hidden min-h-[34px] px-2 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-medium whitespace-nowrap shrink-0 hover:bg-stone-50"
            >
              {mobileSearchOpen || searchQuery ? "Hide search" : "Search"}
            </button>
            <input
              id="child-search"
              name="child-search"
              type="search"
              autoComplete="off"
              placeholder="Search children..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="hidden sm:block sm:w-52 min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => (activeRollCall ? handleEndRollCall(false) : setRollCallStartModal(true))}
              className="min-h-[34px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg border-2 border-[#B42318] bg-white text-[#B42318] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-red-50"
            >
              {activeRollCall ? "End roll call" : "Fire roll call"}
            </button>
            <span
              className={
                "hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border text-xs font-medium " +
                (realtimeStatus === "live"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : realtimeStatus === "connecting"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-stone-200 bg-stone-100 text-stone-600")
              }
            >
              <span
                className={
                  "h-2 w-2 rounded-full " +
                  (realtimeStatus === "live"
                    ? "bg-emerald-600"
                    : realtimeStatus === "connecting"
                    ? "bg-amber-500 animate-pulse"
                    : "bg-stone-400")
                }
              />
              {realtimeStatus === "live"
                ? "Live"
                : realtimeStatus === "connecting"
                ? "Connecting..."
                : "Offline"}
            </span>
            <button
              type="button"
              onClick={() => setShowAlertsCentre(true)}
              className={
                "min-h-[34px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 " +
                (activeAlertCount > 0
                  ? "border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50")
              }
            >
              Alerts{activeAlertCount > 0 ? ` (${activeAlertCount})` : ""}
            </button>
            <button
              type="button"
              onClick={async () => {
                await handleFlushOfflineQueue({ silent: false });
                await flushPendingRollCalls({ silent: true });
                await loadTenantData();
              }}
              disabled={syncing || offlineSyncing}
              className="min-h-[34px] sm:min-h-[44px] sm:min-w-[78px] px-2 sm:px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:bg-stone-50"
            >
              {syncing || offlineSyncing ? "Syncing..." : "Sync"}
            </button>
            <button
              type="button"
              onClick={handleQuickLock}
              className="min-h-[34px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:bg-stone-50"
            >
              Lock
            </button>
            <button
              type="button"
              onClick={() => handleFullLogout()}
              className="min-h-[34px] sm:min-h-[44px] px-2 sm:px-3 rounded-lg border border-stone-300 bg-white text-stone-600 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:bg-stone-50"
            >
              Sign out
            </button>
          </div>

          {(mobileSearchOpen || searchQuery) && (
            <div className="sm:hidden w-full pt-0.5">
              <input
                type="search"
                autoComplete="off"
                aria-label="Search children"
                placeholder="Search children..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
              />
            </div>
          )}
        </div>

        <GroupedNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </header>

      <main className="max-w-[1360px] mx-auto px-4 py-6 space-y-6">
        <OfflineSyncBanner
          isOnline={isOnline}
          queue={offlineQueue}
          pendingRollCallCount={pendingRollCallCount}
          syncing={offlineSyncing || syncing}
          onSyncNow={async () => {
            await handleFlushOfflineQueue({ silent: false });
            await flushPendingRollCalls({ silent: false });
          }}
          onDiscardItem={handleDiscardOfflineAction}
        />
        {loadFailures.length > 0 && (
          <section role="alert" className="rounded-2xl border-2 border-[#B42318] bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-red-900">
              <strong>Some records could not be loaded.</strong> This screen may be missing or out-of-date information. Do not rely on it for allergies, medicines, ratios or headcounts. Affected: {loadFailures.join(", ")}.
            </div>
            <button type="button" onClick={() => loadTenantData()} disabled={syncing} className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium">
              {syncing ? "Retrying..." : "Retry"}
            </button>
          </section>
        )}
        {(staleChildAtt.length > 0 || staleStaffAtt.length > 0) && (
          <section className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-amber-950">
              <strong>Open sign-ins from a previous day detected:</strong>{" "}
              {plural(staleChildAtt.length, "child", "children")} and{" "}
              {plural(staleStaffAtt.length, "staff member", "staff members")} were never signed out on a previous day.
            </div>
            <button
              type="button"
              onClick={handleCloseStaleAttendance}
              className="min-h-[44px] px-4 rounded-lg bg-amber-700 text-white text-sm font-medium hover:bg-amber-800"
            >
              Close previous-day sign-ins
            </button>
          </section>
        )}

        {!activeRollCall && pendingRollCallCount > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Offline roll call saved on device:</strong>{" "}
              {pendingRollCallCount === 1
                ? "1 completed fire roll call is waiting to sync when Wi-Fi returns."
                : `${pendingRollCallCount} completed fire roll calls are waiting to sync when Wi-Fi returns.`}
            </span>
            <button
              type="button"
              onClick={() => flushPendingRollCalls({ silent: false })}
              className="min-h-[36px] px-3 rounded-lg bg-amber-800 text-white text-xs font-medium"
            >
              Sync roll call now
            </button>
          </div>
        )}

        {activeRollCall && (
          <section className="rounded-2xl border-2 border-[#B42318] bg-red-50/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-base font-semibold text-[#B42318]">
                  {activeRollCall.is_drill ? "Fire Drill Roll Call" : "REAL EMERGENCY Fire Roll Call"} —{" "}
                  {rollCallEntries.filter((e) => e.accounted_at).length} of{" "}
                  {plural(rollCallEntries.length, "child", "children")} accounted for
                </h2>
                {rollCallOfflineNotice && (
                  <p className="text-xs font-medium text-amber-900">
                    Offline — saved on this device and will sync automatically when Wi-Fi returns.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleEndRollCall(false)}
                className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium"
              >
                End roll call
              </button>
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-700 mb-2">Signed-in Children</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {rollCallEntries.map((entry) => {
                  const c = childrenRoster.find((x) => x.id === entry.child_id);
                  const accounted = Boolean(entry.accounted_at);
                  return (
                    <button
                      key={entry.child_id}
                      type="button"
                      onClick={() => handleToggleRollCallChild(entry.child_id)}
                      className={`min-h-[48px] px-3 rounded-xl border text-left text-sm font-medium flex items-center justify-between ${
                        accounted
                          ? "bg-emerald-700 text-white border-emerald-800"
                          : "bg-white text-stone-900 border-red-300"
                      }`}
                    >
                      <span>{c ? `${c.first_name} ${c.last_name}` : entry.name || "Child"}</span>
                      <span className="text-xs">{accounted ? "Safe" : "Tap"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-red-200 pt-3">
              <p className="text-xs font-semibold text-stone-700 mb-2">
                Signed-in Staff ({rollCallStaff.filter((s) => s.accounted).length} of {rollCallStaff.length} accounted for)
              </p>
              <div className="flex flex-wrap gap-2">
                {rollCallStaff.map((s) => (
                  <button
                    key={s.staff_id}
                    type="button"
                    onClick={() => handleToggleRollCallStaff(s.staff_id)}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium ${
                      s.accounted ? "bg-emerald-700 text-white border-emerald-800" : "bg-white text-stone-900 border-red-300"
                    }`}
                  >
                    {s.name || "Unknown staff member"} {s.accounted ? "✓ Safe" : "· Tap"}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-red-200 pt-3 space-y-2">
              <p className="text-xs font-semibold text-stone-700">
                Visitors Accounted For ({rollCallVisitors.filter((v) => v.accounted).length} of {rollCallVisitors.length})
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={rollCallVisitorInput}
                  onChange={(e) => setRollCallVisitorInput(e.target.value)}
                  placeholder="Visitor name..."
                  className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddRollCallVisitor}
                  className="min-h-[44px] px-3 rounded-lg bg-stone-800 text-white text-xs font-medium"
                >
                  Add visitor safe
                </button>
              </div>
              {rollCallVisitors.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {rollCallVisitors.map((v, i) => (
                    <button
                      key={`${v.name}-${i}`}
                      type="button"
                      onClick={() => handleToggleRollCallVisitor(i)}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium ${
                        v.accounted
                          ? "bg-emerald-700 text-white border-emerald-800"
                          : "bg-white text-stone-900 border-red-300"
                      }`}
                    >
                      {v.name} {v.accounted ? "✓ Safe" : "· Tap"}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {initialLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Loading dashboard">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-stone-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <ErrorBoundary key={activeTab} sectionName="this screen">
            {activeTab === "floor" && (
              <div className="space-y-6">
                {signedInChildCount > 0 && staffLoadError && staffById.size === 0 && (
                  <div className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950 font-medium">
                    First aid cover and ratios could not be checked, because staff details did not load. Check in person.
                  </div>
                )}
                {signedInChildCount > 0 && !hasSignedInPfaHolder && !(staffLoadError && staffById.size === 0) && (
                  <div className="rounded-2xl border-2 border-[#B42318] bg-red-50 p-4 text-sm text-red-900 font-medium">
                    CRITICAL SAFETY ALERT (EYFS 2026 para 3.37): Children are signed in, but no currently signed-in staff member has a valid Paediatric First Aid (PFA) certificate in the SCR.
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-white border border-stone-200 p-4">
                    <p className="text-xs text-stone-500">Children in</p>
                    <p className="text-2xl font-semibold mt-1">{plural(signedInChildCount, "child in", "children in")}</p>
                  </div>
                  <div className="rounded-2xl bg-white border border-stone-200 p-4">
                    <p className="text-xs text-stone-500">Staff signed in</p>
                    <p className="text-2xl font-semibold mt-1">
                      {staffLoadError ? "Unavailable" : openStaffAttList.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-stone-200 p-4">
                    <p className="text-xs text-stone-500">Allergies in</p>
                    <p className="text-2xl font-semibold mt-1">{allergyInCount}</p>
                  </div>
                  <div className="rounded-2xl bg-white border border-stone-200 p-4">
                    <p className="text-xs text-stone-500">Active consents</p>
                    <p className="text-2xl font-semibold mt-1">{medConsents.filter((c) => !c.voided_at).length}</p>
                  </div>
                </div>

                {rooms.length === 0 ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
                    No rooms set up yet – contact your site owner to add rooms before signing children or staff in.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rooms.map((room) => {
                      const allRoomChildren = childrenRoster.filter((c) => c.room_id === room.id);
                      const roomChildrenInUnfiltered = allRoomChildren.filter((c) => Boolean(openChildAttMap[c.id]));
                      const roomChildrenDisplayed = filteredChildren.filter((c) => c.room_id === room.id);
                      const roomInCount = roomChildrenInUnfiltered.length;
                      const roomStaffAtt = openStaffAttList.filter((s) => s.room_id === room.id);
                      // Supervised-only staff are shown but never count towards the ratio. Nor does
                      // anyone whose details are missing: the card asks for a check instead.
                      const countingStaff = roomStaffAtt
                        .filter((sa) => countsInRatio(sa.staff_id))
                        .map((sa) => staffById.get(sa.staff_id));
                      const roomStaffCount = countingStaff.length;
                      const roomSupervisedCount = roomStaffAtt.filter(
                        (sa) => staffById.get(sa.staff_id)?.supervised_only
                      ).length;
                      const unknownStaffCount = roomStaffAtt.length - roomStaffCount - roomSupervisedCount;
                      const requiredStaff = requiredStaffForChildren(roomChildrenInUnfiltered, countingStaff);
                      const needsStaff = Math.max(0, requiredStaff - roomStaffCount);
                      const checkRatio = needsStaff > 0 && unknownStaffCount > 0;
                      const isZeroStaffCritical = roomInCount > 0 && roomStaffCount === 0 && !checkRatio;
                      const qualCheck = checkRoomQualifications(countingStaff, roomInCount);

                      return (
                        <section
                          key={room.id}
                          className={`rounded-2xl bg-white border p-4 flex flex-col gap-3 ${
                            isZeroStaffCritical ? "border-2 border-[#B42318]" : "border-stone-200"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h2 className="text-base font-semibold">{room.name}</h2>
                              <p className="text-xs text-stone-500">
                                {AGE_BAND_LABELS[room.age_band] || room.age_band} · {roomInCount} in · {roomStaffCount} staff{roomSupervisedCount > 0 ? ` + ${roomSupervisedCount} supervised` : ""}{unknownStaffCount > 0 ? ` + ${unknownStaffCount} unknown` : ""}
                              </p>
                            </div>
                            <div className="flex flex-wrap justify-end gap-1.5">
                              <span
                                className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                  roomInCount === 0
                                    ? "bg-stone-100 text-stone-600"
                                    : checkRatio
                                    ? "bg-amber-100 text-amber-950 font-semibold"
                                    : isZeroStaffCritical
                                    ? "bg-[#B42318] text-white font-semibold"
                                    : needsStaff > 0
                                    ? "bg-red-100 text-red-800"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {roomInCount === 0
                                  ? "No children in"
                                  : checkRatio
                                  ? "Check ratio: staff details missing"
                                  : isZeroStaffCritical
                                  ? `CRITICAL: 0 staff (${requiredStaff} needed)`
                                  : needsStaff > 0
                                  ? `Needs ${needsStaff} more staff`
                                  : "Ratio met"}
                              </span>
                              {!qualCheck.ok && (
                                <span
                                  title={qualCheck.reason}
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300"
                                >
                                  {qualCheck.warning}
                                </span>
                              )}
                            </div>
                          </div>
                          {!qualCheck.ok && (
                            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs text-amber-950">
                              <strong>{qualCheck.warning}:</strong> {qualCheck.reason}
                            </p>
                          )}

                          <div className="divide-y divide-stone-100">
                            {roomChildrenDisplayed.length === 0 ? (
                              <p className="py-3 text-sm text-stone-400">
                                {searchQuery.trim() ? "No matching children in this room." : "No children in this room."}
                              </p>
                            ) : (
                              roomChildrenDisplayed.map((child) => {
                                const isIn = Boolean(openChildAttMap[child.id]);
                                const childBand = getChildAgeBand(child.date_of_birth);
                                const bandMismatch = childBand && room.age_band && childBand !== room.age_band;
                                return (
                                  <div key={child.id} className="py-3 flex items-center justify-between gap-2">
                                    <div>
                                      <button
                                        type="button"
                                        onClick={() => openChildProfile(child)}
                                        className="text-sm font-medium text-left hover:underline"
                                      >
                                        {child.first_name} {child.last_name}
                                      </button>
                                      <div className="flex flex-wrap gap-1.5 mt-1">
                                        {child.key_person_name && (
                                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
                                            Key person: {child.key_person_name}
                                          </span>
                                        )}
                                        <span className="text-xs text-stone-500">
                                          {isIn ? "Signed in" : "Out"}
                                        </span>
                                        {bandMismatch && (
                                          <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                                            {AGE_BAND_LABELS[childBand]} ratio
                                          </span>
                                        )}
                                        <FloorRiskBadges
                                          child={child}
                                          medConsents={medConsents}
                                          medLogs={medLogs}
                                          safeguardingRecords={safeguardingRecords}
                                          sleepLogs={sleepLogs}
                                          isSiteOwnerOrDsl={isSiteOwnerOrDsl}
                                          onOpenHealth={() => setActiveTab("health")}
                                          onOpenProfile={openChildProfile}
                                        />
                                      </div>
                                    </div>
                                    {isIn ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const authList = [
                                            ...(Array.isArray(child.authorised_collectors) ? child.authorised_collectors : []),
                                            ...(child.guardian_name ? [child.guardian_name] : []),
                                          ].filter((v, i, a) => v && a.indexOf(v) === i);
                                          setSignOutChild(child);
                                          setSignOutCollector(authList[0] || "__other__");
                                          setSignOutCustomCollector("");
                                          setSignOutPhotoIdChecked(false);
                                          setSignOutPin("");
                                          setSignOutReason("");
                                          setSignOutNoPinMode(false);
                                          setSignOutError("");
                                        }}
                                        className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-sm font-medium hover:bg-stone-50"
                                      >
                                        Sign out
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => once(`in:${child.id}`, () => handleChildSignIn(child))}
                                        className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36]"
                                      >
                                        Sign in
                                      </button>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}

                <SaferSleepPanel
                  childrenRoster={childrenRoster}
                  openChildAttMap={openChildAttMap}
                  sleepLogs={sleepLogs}
                  setSleepLogs={setSleepLogs}
                  sleepChecks={sleepChecks}
                  setSleepChecks={setSleepChecks}
                  sleepCheckIntervalMin={sleepCheckIntervalMin}
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                  onQueueOffline={handleQueueOfflineFloorAction}
                />

                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      Daily Care Logs (Meals, Nappies, Drinks &amp; Mood)
                    </h2>
                    <p className="text-xs text-stone-600">
                      Quick floor care updates — works offline in baby rooms or gardens and syncs automatically when Wi-Fi returns.
                    </p>
                  </div>
                  <form onSubmit={handleLogDailyCare} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                    <div>
                      <label htmlFor="dl-child" className="block text-xs font-medium text-stone-700 mb-1">
                        Child *
                      </label>
                      <select
                        id="dl-child"
                        required
                        value={dailyLogForm.childId}
                        onChange={(e) => setDailyLogForm({ ...dailyLogForm, childId: e.target.value })}
                        className="w-full min-h-[42px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                      >
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.first_name} {c.last_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="dl-type" className="block text-xs font-medium text-stone-700 mb-1">
                        Care type
                      </label>
                      <select
                        id="dl-type"
                        value={dailyLogForm.logType}
                        onChange={(e) => setDailyLogForm({ ...dailyLogForm, logType: e.target.value })}
                        className="w-full min-h-[42px] rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                      >
                        <option>Meal / Snack</option>
                        <option>Nappy / Toileting</option>
                        <option>Bottle / Drink</option>
                        <option>Mood / Settling</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="dl-note" className="block text-xs font-medium text-stone-700 mb-1">
                        Note *
                      </label>
                      <input
                        id="dl-note"
                        required
                        placeholder="e.g. Ate all lunch, wet nappy changed"
                        value={dailyLogForm.note}
                        onChange={(e) => setDailyLogForm({ ...dailyLogForm, note: e.target.value })}
                        className="w-full min-h-[42px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={dailyLogBusy}
                      className="min-h-[42px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#084431] disabled:opacity-60"
                    >
                      {dailyLogBusy ? "Saving..." : "Log care note"}
                    </button>
                  </form>
                  {dailyLogs.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                      {dailyLogs.slice(0, 6).map((dl) => {
                        const c = childrenRoster.find((x) => x.id === dl.child_id);
                        return (
                          <div key={dl.id} className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 text-xs">
                            <div className="flex justify-between gap-2 font-semibold text-stone-900">
                              <span>{c ? `${c.first_name} ${c.last_name}` : "Child"} · {dl.log_type}</span>
                              <span className="text-[11px] font-normal text-stone-500">
                                {formatDateTimeUK(dl.created_at)}
                              </span>
                            </div>
                            <p className="text-stone-700 mt-0.5">{dl.note}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <VisitorSignInPanel
                  visitorLogs={visitorLogs}
                  setVisitorLogs={setVisitorLogs}
                  rooms={rooms}
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />

                <KitchenAllergyMatrix
                  childrenRoster={childrenRoster}
                  openChildAttMap={openChildAttMap}
                  rooms={rooms}
                  settingName={settingInfo?.name || "AP Care Setting"}
                  embedded={true}
                />

                <AbsenceFollowUpPanel
                  childrenRoster={childrenRoster}
                  openChildAttMap={openChildAttMap}
                  absenceFollowUps={absenceFollowUps}
                  setAbsenceFollowUps={setAbsenceFollowUps}
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />

                <MealtimePfaPanel
                  rooms={rooms}
                  floorPfaList={floorPfaList}
                  openStaffIds={
                    new Set(
                      staffAttendance
                        .filter((sa) => !sa.signed_out_at && !isPreviousUkDay(sa.signed_in_at))
                        .map((sa) => String(sa.staff_id))
                    )
                  }
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />

                <PagedHistoryPanel
                  title="Child Attendance Register"
                  table="child_attendance"
                  settingId={profile?.setting_id}
                  orderColumn="signed_in_at"
                  dateColumn="signed_in_at"
                  pageSize={25}
                  refreshKey={childAttendance.length}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  emptyMessage="No child attendance records yet."
                  renderContent={(pageRows) => (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-stone-200 text-stone-500">
                            <th className="py-2 pr-3 font-medium">Child</th>
                            <th className="py-2 pr-3 font-medium">Room</th>
                            <th className="py-2 pr-3 font-medium">Signed in</th>
                            <th className="py-2 pr-3 font-medium">Signed out</th>
                            <th className="py-2 font-medium">Collected by</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {pageRows.map((row) => {
                            const c = childrenRoster.find((x) => x.id === row.child_id);
                            const rm = rooms.find((r) => r.id === row.room_id);
                            return (
                              <tr key={row.id}>
                                <td className="py-2 pr-3 font-medium text-stone-900">
                                  {c ? `${c.first_name} ${c.last_name}` : "Child"}
                                </td>
                                <td className="py-2 pr-3 text-stone-600">{rm?.name || "—"}</td>
                                <td className="py-2 pr-3 text-stone-700">{formatDateTimeUK(row.signed_in_at)}</td>
                                <td className="py-2 pr-3 text-stone-700">
                                  {row.signed_out_at ? (
                                    row.signed_out_time_unknown ? (
                                      <span className="text-amber-800 font-medium">Time unknown</span>
                                    ) : (
                                      formatDateTimeUK(row.signed_out_at)
                                    )
                                  ) : (
                                    <span className="text-emerald-700 font-medium">In setting</span>
                                  )}
                                </td>
                                <td className="py-2 text-stone-700">{row.collected_by || "—"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                />
              </div>
            )}

            {activeTab === "bookings" && (
              <BookingPatternsPanel
                rooms={rooms}
                childrenRoster={childrenRoster}
                bookingPatterns={bookingPatterns}
                isManagerOrDsl={isManagerOrDsl}
                supabaseFetch={supabaseFetch}
                onPatternsSaved={async (childId, res) => {
                  const newPats = Array.isArray(res?.patterns) ? res.patterns : [];
                  setBookingPatterns((prev) => [
                    ...prev.filter((p) => p.child_id !== childId),
                    ...newPats,
                  ]);
                  if (Array.isArray(res?.expected_days)) {
                    setChildrenRoster((prev) =>
                      prev.map((c) =>
                        c.id === childId ? { ...c, expected_days: res.expected_days } : c
                      )
                    );
                  }
                }}
                onRoomUpdated={(updatedRoom) => {
                  if (updatedRoom?.id) {
                    setRooms((prev) =>
                      prev.map((r) => (r.id === updatedRoom.id ? { ...r, ...updatedRoom } : r))
                    );
                  }
                }}
                showToast={showToast}
                formatError={formatError}
              />
            )}

            {activeTab === "outings" && (
              <OutingsPanel
                childrenRoster={childrenRoster}
                floorPfaList={floorPfaList}
                profile={profile}
                supabaseFetch={supabaseFetch}
                supabaseUrl={supabaseUrl}
                supabaseAnonKey={supabaseAnonKey}
                accessToken={session?.accessToken}
                fetchImpl={fetchWithRenewal}
                appendAudit={appendAudit}
                showToast={showToast}
                formatError={formatError}
              />
            )}

            {activeTab === "itmp" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">New ITMP Observation (Notice → Recognise → Respond → Reflect)</h2>
                  <form onSubmit={handleSaveItmp} className="space-y-3">
                    <DraftBanner
                      hasDraft={itmpDraft.hasDraft}
                      restoredFromDraft={itmpDraft.restoredFromDraft}
                      lastSavedAt={itmpDraft.lastSavedAt}
                      onClear={() => itmpDraft.clearDraft(INITIAL_ITMP_FORM)}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="itmp-child" className="block text-xs font-medium mb-1">Child *</label>
                        <select id="itmp-child" required value={itmpForm.childId} onChange={(e) => { setItmpForm({ ...itmpForm, childId: e.target.value, linkedIlpId: "" }); setItmpPhotoFile(null); setItmpPhotoError(""); }} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select child...</option>
                          {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="itmp-area" className="block text-xs font-medium mb-1">EYFS Area</label>
                        <select id="itmp-area" value={itmpForm.developmentalArea} onChange={(e) => setItmpForm({ ...itmpForm, developmentalArea: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {EYFS_AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="itmp-notice" className="block text-xs font-medium mb-1">Notice *</label>
                      <textarea id="itmp-notice" rows={2} required value={itmpForm.notice} onChange={(e) => setItmpForm({ ...itmpForm, notice: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="itmp-rec" className="block text-xs font-medium mb-1">Recognise</label>
                      <textarea id="itmp-rec" rows={2} value={itmpForm.recognise} onChange={(e) => setItmpForm({ ...itmpForm, recognise: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="itmp-res" className="block text-xs font-medium mb-1">Respond</label>
                      <textarea id="itmp-res" rows={2} value={itmpForm.respond} onChange={(e) => setItmpForm({ ...itmpForm, respond: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="itmp-ref" className="block text-xs font-medium mb-1">Reflect</label>
                      <textarea id="itmp-ref" rows={2} value={itmpForm.reflect} onChange={(e) => setItmpForm({ ...itmpForm, reflect: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="flex items-center gap-2">
                      <input id="itmp-flag" type="checkbox" checked={itmpForm.flagForDiscussion} onChange={(e) => setItmpForm({ ...itmpForm, flagForDiscussion: e.target.checked })} />
                      <label htmlFor="itmp-flag" className="text-sm">Flag for discussion (SENCO / Parents)</label>
                    </div>
                    <div>
                      <label htmlFor="itmp-barrier" className="block text-xs font-medium mb-1">Barrier to learning, if any</label>
                      <input id="itmp-barrier" value={itmpForm.barrierNote} onChange={(e) => setItmpForm({ ...itmpForm, barrierNote: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    {(() => {
                      const obsChild = childrenRoster.find((c) => c.id === itmpForm.childId);
                      const hasConsent = Boolean(obsChild?.photo_consent);
                      return (
                        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-1.5">
                          <label htmlFor="itmp-photo" className="block text-xs font-semibold text-stone-800">
                            Attach private photo (optional — respects UK GDPR photo consent)
                          </label>
                          {!obsChild ? (
                            <p className="text-xs text-stone-500">Select a child first to check photo consent.</p>
                          ) : !hasConsent ? (
                            <p role="status" className="text-xs text-amber-950 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5">
                              Photo uploads locked for {obsChild.first_name} — no parent photo consent recorded on their profile.
                            </p>
                          ) : (
                            <div className="space-y-1.5">
                              <input
                                id="itmp-photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] || null;
                                  setItmpPhotoError(f ? validateUploadFile(f, "photo") : "");
                                  setItmpPhotoFile(f);
                                }}
                                className="block w-full text-xs text-stone-700"
                              />
                              {itmpPhotoFile && (
                                <p className="text-[11px] text-emerald-800">
                                  Ready to upload privately: <strong>{itmpPhotoFile.name}</strong>
                                </p>
                              )}
                            </div>
                          )}
                          {itmpPhotoError && <p className="text-xs text-red-700">{itmpPhotoError}</p>}
                        </div>
                      );
                    })()}
                    {itmpForm.childId && ilpPlans.filter((p) => p.child_id === itmpForm.childId).length > 0 && (
                      <div>
                        <label htmlFor="itmp-ilp" className="block text-xs font-medium mb-1">One-click link to this child's active ILP target</label>
                        <select id="itmp-ilp" value={itmpForm.linkedIlpId} onChange={(e) => setItmpForm({ ...itmpForm, linkedIlpId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">None</option>
                          {ilpPlans
                            .filter((p) => p.child_id === itmpForm.childId)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.area_of_need} ({p.apdr_stage})
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                    <button type="submit" disabled={itmpBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {itmpBusy ? "Saving..." : "Save ITMP observation"}
                    </button>
                  </form>
                </section>

                <PagedHistoryPanel
                  title="Recent Observations"
                  table="child_observations"
                  settingId={profile?.setting_id}
                  orderColumn="created_at"
                  dateColumn="created_at"
                  pageSize={25}
                  refreshKey={`${observations.length}:${observations.reduce((s, o) => s + (Array.isArray(o.amendments) ? o.amendments.length : 0), 0)}:${observations[0]?.id || ""}`}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  emptyMessage="No ITMP observations recorded yet."
                  renderContent={(pageRows) => (
                    <div className="space-y-3">
                      {pageRows.map((o) => {
                        const c = childrenRoster.find((x) => x.id === o.child_id);
                        return (
                          <div key={o.id} className="rounded-xl border border-stone-200 p-3 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"} · {o.developmental_area}</p>
                              <div className="flex items-center gap-1.5">
                                {o.source_type === "parent" && <span className="text-xs bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full">Home Voice</span>}
                                {o.flag_for_discussion && <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">Flagged</span>}
                              </div>
                            </div>
                            <p className="text-xs text-stone-700"><strong>Notice:</strong> {o.notice || o.what_child_can_do}</p>
                            {o.recognise && <p className="text-xs text-stone-700"><strong>Recognise:</strong> {o.recognise}</p>}
                            {(o.respond || o.next_steps) && <p className="text-xs text-stone-700"><strong>Respond / Next steps:</strong> {o.respond || o.next_steps}</p>}
                            {o.reflect && <p className="text-xs text-stone-700"><strong>Reflect:</strong> {o.reflect}</p>}
                            {o.barrier_note && <p className="text-xs text-stone-700"><strong>Barrier:</strong> {o.barrier_note}</p>}
                            {o.media_path && (
                              <PrivateMediaPreview
                                supabaseUrl={supabaseUrl}
                                anonKey={supabaseAnonKey}
                                accessToken={session?.accessToken}
                                bucket="child-media"
                                objectPath={o.media_path}
                                label={o.evidence_attachment_label || "Observation photo"}
                              />
                            )}
                            <p className="text-xs text-stone-500">{o.practitioner ? `${o.practitioner} · ` : ""}{formatDateTimeUK(o.created_at)}</p>
                            <AmendmentTrail
                              recordLabel="observation"
                              amendments={o.amendments}
                              onAmend={(reason, note) => handleAmendObservation(o.id, reason, note)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                />
              </div>
            )}

            {activeTab === "send" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">New APDR Cycle (Assess → Plan → Do → Review)</h2>
                  <form onSubmit={handleSaveApdr} className="space-y-3">
                    <DraftBanner
                      hasDraft={apdrDraft.hasDraft}
                      restoredFromDraft={apdrDraft.restoredFromDraft}
                      lastSavedAt={apdrDraft.lastSavedAt}
                      onClear={() => apdrDraft.clearDraft(INITIAL_APDR_FORM)}
                    />
                    <div>
                      <label htmlFor="apdr-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="apdr-child" required value={apdrForm.childId} onChange={(e) => setApdrForm({ ...apdrForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="apdr-area" className="block text-xs font-medium mb-1">Area of need</label>
                        <select id="apdr-area" value={apdrForm.areaOfNeed} onChange={(e) => setApdrForm({ ...apdrForm, areaOfNeed: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {SEND_AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="apdr-stage" className="block text-xs font-medium mb-1">Stage</label>
                        <select id="apdr-stage" value={apdrForm.apdrStage} onChange={(e) => setApdrForm({ ...apdrForm, apdrStage: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {APDR_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="apdr-assess" className="block text-xs font-medium mb-1">Assessment summary</label>
                      <textarea id="apdr-assess" rows={2} value={apdrForm.assessSummary} onChange={(e) => setApdrForm({ ...apdrForm, assessSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-strengths" className="block text-xs font-medium mb-1">Child's strengths &amp; interests *</label>
                      <textarea id="apdr-strengths" rows={2} required value={apdrForm.strengths} onChange={(e) => setApdrForm({ ...apdrForm, strengths: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-targets" className="block text-xs font-medium mb-1">Targets / desired outcomes *</label>
                      <textarea id="apdr-targets" rows={2} required value={apdrForm.targets} onChange={(e) => setApdrForm({ ...apdrForm, targets: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-strategies" className="block text-xs font-medium mb-1">Strategies &amp; adjustments *</label>
                      <textarea id="apdr-strategies" rows={2} required value={apdrForm.strategies} onChange={(e) => setApdrForm({ ...apdrForm, strategies: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-provision" className="block text-xs font-medium mb-1">Provision summary</label>
                      <textarea id="apdr-provision" rows={2} value={apdrForm.provisionSummary} onChange={(e) => setApdrForm({ ...apdrForm, provisionSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="apdr-lead" className="block text-xs font-medium mb-1">Responsible lead</label>
                        <input id="apdr-lead" value={apdrForm.responsibleLead} onChange={(e) => setApdrForm({ ...apdrForm, responsibleLead: e.target.value })} placeholder={profile?.full_name || "SENCO"} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="apdr-review-date" className="block text-xs font-medium mb-1">Review date</label>
                        <input id="apdr-review-date" type="date" value={apdrForm.reviewDate} onChange={(e) => setApdrForm({ ...apdrForm, reviewDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="apdr-outcome" className="block text-xs font-medium mb-1">Review outcome</label>
                      <textarea id="apdr-outcome" rows={2} value={apdrForm.reviewOutcome} onChange={(e) => setApdrForm({ ...apdrForm, reviewOutcome: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <button type="submit" disabled={apdrBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {apdrBusy ? "Saving..." : "Save APDR cycle"}
                    </button>
                  </form>
                </section>

                <PagedHistoryPanel
                  title="Active APDR Cycles"
                  table="ilp_plans"
                  settingId={profile?.setting_id}
                  orderColumn="created_at"
                  dateColumn="created_at"
                  pageSize={25}
                  refreshKey={`${ilpPlans.length}:${ilpPlans.map((p) => `${p.id}:${p.apdr_stage || ""}:${p.updated_at || ""}`).slice(0, 5).join(",")}`}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  emptyMessage="No APDR cycles recorded yet."
                  renderContent={(pageRows) => (
                    <div className="space-y-3">
                      {pageRows.map((p) => {
                        const c = childrenRoster.find((x) => x.id === p.child_id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => openApdrDetail(p)}
                            className="w-full text-left rounded-xl border border-stone-200 p-3 space-y-1 hover:border-[#0B5D44] hover:bg-stone-50 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"} · {p.area_of_need}</p>
                              <span className="text-xs bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full">{p.apdr_stage}</span>
                            </div>
                            {p.assess?.summary && <p className="text-xs text-stone-700"><strong>Assessment summary:</strong> {p.assess.summary}</p>}
                            {p.strengths && <p className="text-xs text-stone-700"><strong>Strengths:</strong> {p.strengths}</p>}
                            {p.targets && <p className="text-xs text-stone-700"><strong>Targets:</strong> {p.targets}</p>}
                            <p className="text-xs text-stone-500">Lead: {p.responsible_lead || "not set"} · Review: {p.review_date || "no date set"}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />

                <SendProvisionsPanel
                  childrenRoster={childrenRoster}
                  sendAreas={SEND_AREAS}
                  provisionRecords={provisionRecords}
                  setProvisionRecords={setProvisionRecords}
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />
              </div>
            )}

            {activeTab === "twoyear" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Two-Year Progress Check (EYFS 2026 para 2.6–2.10)</h2>
                  <form onSubmit={handleSaveTwoYearCheck} className="space-y-3">
                    <DraftBanner
                      hasDraft={tycDraft.hasDraft}
                      restoredFromDraft={tycDraft.restoredFromDraft}
                      lastSavedAt={tycDraft.lastSavedAt}
                      onClear={() => tycDraft.clearDraft(INITIAL_TYC_FORM)}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="tyc-child" className="block text-xs font-medium mb-1">Child *</label>
                        <select id="tyc-child" required value={tycForm.childId} onChange={(e) => setTycForm({ ...tycForm, childId: e.target.value, linkedApdrId: "" })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select child...</option>
                          {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tyc-date" className="block text-xs font-medium mb-1">Completed date</label>
                        <input id="tyc-date" type="date" value={tycForm.completedDate} onChange={(e) => setTycForm({ ...tycForm, completedDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                    </div>
                    {tycAgeMonths !== null &&
                      (tycAgeMonths < ENGLAND_EYFS_2026.thresholds.twoYearCheckMinMonths ||
                        tycAgeMonths > ENGLAND_EYFS_2026.thresholds.twoYearCheckMaxMonths) && (
                        <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
                          {tycChild.first_name} is {tycAgeMonths} months old. This check is for children aged 24 to 36 months.
                        </p>
                      )}
                    {ilpPlans.some((p) => p.child_id === tycForm.childId) && (
                      <div>
                        <label htmlFor="tyc-apdr" className="block text-xs font-medium mb-1">Link to a SEND plan (optional)</label>
                        <select id="tyc-apdr" value={tycForm.linkedApdrId} onChange={(e) => setTycForm({ ...tycForm, linkedApdrId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">None</option>
                          {ilpPlans
                            .filter((p) => p.child_id === tycForm.childId)
                            .map((p) => <option key={p.id} value={p.id}>{p.area_of_need} ({p.apdr_stage})</option>)}
                        </select>
                      </div>
                    )}
                    <div>
                      <label htmlFor="tyc-pv" className="block text-xs font-medium mb-1">Parents' Voice</label>
                      <textarea id="tyc-pv" rows={2} value={tycForm.parentVoice} onChange={(e) => setTycForm({ ...tycForm, parentVoice: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-cl" className="block text-xs font-medium mb-1">Communication and Language *</label>
                      <textarea id="tyc-cl" rows={2} required value={tycForm.clSummary} onChange={(e) => setTycForm({ ...tycForm, clSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-pd" className="block text-xs font-medium mb-1">Physical Development *</label>
                      <textarea id="tyc-pd" rows={2} required value={tycForm.pdSummary} onChange={(e) => setTycForm({ ...tycForm, pdSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-psed" className="block text-xs font-medium mb-1">Personal, Social and Emotional Development *</label>
                      <textarea id="tyc-psed" rows={2} required value={tycForm.psedSummary} onChange={(e) => setTycForm({ ...tycForm, psedSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-less" className="block text-xs font-medium mb-1">Areas where progress is less than expected</label>
                      <textarea id="tyc-less" rows={2} value={tycForm.areasLessThanExpected} onChange={(e) => setTycForm({ ...tycForm, areasLessThanExpected: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-delay" className="block text-xs font-medium mb-1">Any possible developmental delay or SEN concerns</label>
                      <textarea id="tyc-delay" rows={2} value={tycForm.delayConcerns} onChange={(e) => setTycForm({ ...tycForm, delayConcerns: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-strat" className="block text-xs font-medium mb-1">Planned activities &amp; strategies</label>
                      <textarea id="tyc-strat" rows={2} value={tycForm.plannedStrategies} onChange={(e) => setTycForm({ ...tycForm, plannedStrategies: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="tyc-hv" className="block text-xs font-medium mb-1">Health Visitor review date</label>
                        <input id="tyc-hv" type="date" value={tycForm.healthVisitorDate} onChange={(e) => setTycForm({ ...tycForm, healthVisitorDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                    </div>
                    <button type="submit" disabled={tycBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {tycBusy ? "Saving..." : "Save two-year check"}
                    </button>
                  </form>
                </section>

                <PagedHistoryPanel
                  title="Saved Two-Year Checks"
                  table="two_year_checks"
                  settingId={profile?.setting_id}
                  orderColumn="created_at"
                  dateColumn="created_at"
                  pageSize={25}
                  refreshKey={`${twoYearChecks.length}:${twoYearChecks.map((t) => `${t.id}:${t.completed_date || ""}:${t.updated_at || ""}`).slice(0, 5).join(",")}`}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  emptyMessage="No two-year progress checks recorded yet."
                  renderContent={(pageRows) => (
                    <div className="space-y-3">
                      {pageRows.map((check) => {
                        const c = childrenRoster.find((x) => x.id === check.child_id);
                        const pa = check.prime_areas || {};
                        return (
                          <button
                            key={check.id}
                            type="button"
                            onClick={() => openTycDetail(check)}
                            className="w-full text-left rounded-xl border border-stone-200 p-3 space-y-1 hover:border-[#0B5D44] hover:bg-stone-50 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"}</p>
                              <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                                {check.completed_date || formatDateTimeUK(check.created_at)}
                              </span>
                            </div>
                            {(pa.communication_language || pa.communication) && (
                              <p className="text-xs text-stone-700"><strong>C&amp;L:</strong> {pa.communication_language || pa.communication}</p>
                            )}
                            {check.parents_voice?.summary && <p className="text-xs text-stone-700"><strong>Parents' Voice:</strong> {check.parents_voice.summary}</p>}
                            {check.delay_concerns && <p className="text-xs text-amber-900"><strong>Delay or SEN concerns:</strong> {check.delay_concerns}</p>}
                            <p className="text-xs text-stone-500">
                              By {check.practitioner || "not recorded"}
                              {check.health_visitor_date ? ` · Health Visitor: ${check.health_visitor_date}` : ""}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              </div>
            )}

            {activeTab === "health" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Add medication consent (EYFS 2026 para 3.61)</h2>
                  <form onSubmit={handleSaveConsent} className="space-y-3">
                    <DraftBanner
                      hasDraft={marConsentDraft.hasDraft}
                      restoredFromDraft={marConsentDraft.restoredFromDraft}
                      lastSavedAt={marConsentDraft.lastSavedAt}
                      onClear={() => marConsentDraft.clearDraft(INITIAL_MAR_CONSENT_FORM)}
                    />
                    <div>
                      <label htmlFor="mc-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="mc-child" required value={marConsentForm.childId} onChange={(e) => setMarConsentForm({ ...marConsentForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="mc-name" className="block text-xs font-medium mb-1">Medicine name *</label>
                      <input id="mc-name" required value={marConsentForm.medicineName} onChange={(e) => setMarConsentForm({ ...marConsentForm, medicineName: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="mc-amt" className="block text-xs font-medium mb-1">Authorised dose *</label>
                        <input id="mc-amt" type="number" step="0.1" min="0.1" required value={marConsentForm.doseAmount} onChange={(e) => setMarConsentForm({ ...marConsentForm, doseAmount: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="mc-unit" className="block text-xs font-medium mb-1">Unit</label>
                        <select id="mc-unit" value={marConsentForm.doseUnit} onChange={(e) => setMarConsentForm({ ...marConsentForm, doseUnit: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="ml">ml</option>
                          <option value="mg">mg</option>
                          <option value="drops">drops</option>
                          <option value="puffs">puffs</option>
                          <option value="tablets">tablets</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="mc-interval" className="block text-xs font-medium mb-1">Min interval (hours)</label>
                        <input id="mc-interval" type="number" step="0.5" min="0.5" value={marConsentForm.minIntervalHours} onChange={(e) => setMarConsentForm({ ...marConsentForm, minIntervalHours: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="mc-max24" className="block text-xs font-medium mb-1">Max doses per 24h</label>
                        <input id="mc-max24" type="number" min="1" value={marConsentForm.maxDosesPer24h} onChange={(e) => setMarConsentForm({ ...marConsentForm, maxDosesPer24h: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="mc-from" className="block text-xs font-medium mb-1">Valid from</label>
                        <input id="mc-from" type="date" value={marConsentForm.validFrom} onChange={(e) => setMarConsentForm({ ...marConsentForm, validFrom: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="mc-to" className="block text-xs font-medium mb-1">Valid to (end date)</label>
                        <input id="mc-to" type="date" value={marConsentForm.validTo} onChange={(e) => setMarConsentForm({ ...marConsentForm, validTo: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="mc-reason" className="block text-xs font-medium mb-1">Reason for medicine</label>
                      <input id="mc-reason" value={marConsentForm.reason} onChange={(e) => setMarConsentForm({ ...marConsentForm, reason: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="mc-times" className="block text-xs font-medium mb-1">Due times (comma separated, 24-hour, e.g. 09:00, 13:00)</label>
                      <input id="mc-times" value={marConsentForm.doseTimes} onChange={(e) => setMarConsentForm({ ...marConsentForm, doseTimes: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={marConsentForm.isPrescribed} onChange={(e) => setMarConsentForm({ ...marConsentForm, isPrescribed: e.target.checked })} />
                      Prescribed medicine?
                    </label>
                    {marConsentForm.isPrescribed && (
                      <div>
                        <label htmlFor="mc-prescriber" className="block text-xs font-medium mb-1">Prescribed by *</label>
                        <select id="mc-prescriber" required value={marConsentForm.prescriberRole} onChange={(e) => setMarConsentForm({ ...marConsentForm, prescriberRole: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select...</option>
                          {PRESCRIBERS.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                    )}
                    <div>
                      <label htmlFor="mc-parent" className="block text-xs font-medium mb-1">Signed by parent / carer *</label>
                      <input id="mc-parent" required value={marConsentForm.signedByParent} onChange={(e) => setMarConsentForm({ ...marConsentForm, signedByParent: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    {marConsentError && <p className="text-sm text-red-700">{marConsentError}</p>}
                    <button type="submit" disabled={marConsentBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {marConsentBusy ? "Saving..." : "Save medication consent"}
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Record medication dose (EYFS 2026 para 3.61–3.62)</h2>
                  <form onSubmit={handleRecordDose} className="space-y-3">
                    <DraftBanner
                      hasDraft={marDoseDraft.hasDraft}
                      restoredFromDraft={marDoseDraft.restoredFromDraft}
                      lastSavedAt={marDoseDraft.lastSavedAt}
                      onClear={() => marDoseDraft.clearDraft(INITIAL_MAR_DOSE_FORM)}
                    />
                    <div>
                      <label htmlFor="md-consent" className="block text-xs font-medium mb-1">Active consent *</label>
                      <select
                        id="md-consent"
                        required
                        value={marDoseForm.consentId}
                        onChange={(e) => {
                          const cid = e.target.value;
                          const matched = medConsents.find((x) => x.id === cid);
                          setMarDoseForm({
                            ...marDoseForm,
                            consentId: cid,
                            doseUnit: matched?.dose_unit || marDoseForm.doseUnit,
                          });
                        }}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Select consent...</option>
                        {medConsents
                          .filter((c) => !c.voided_at && (!c.valid_to || c.valid_to >= ukTodayISO()))
                          .map((c) => {
                            const ch = childrenRoster.find((x) => x.id === c.child_id);
                            const last = medLogs.find((l) => !l.voided_at && String(l.consent_id) === String(c.id));
                            return (
                              <option key={c.id} value={c.id}>
                                {ch ? `${ch.first_name} ${ch.last_name}` : "Child"} — {c.medicine_name} ({c.authorised_dose})
                                {last ? ` · last dose ${formatDateTimeUK(last.created_at)}` : " · no recent dose"}
                                {c.valid_to ? ` · until ${c.valid_to}` : ""}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="md-amt" className="block text-xs font-medium mb-1">Dose given *</label>
                        <input id="md-amt" type="number" step="0.1" min="0.1" required value={marDoseForm.doseAmount} onChange={(e) => setMarDoseForm({ ...marDoseForm, doseAmount: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="md-unit" className="block text-xs font-medium mb-1">Unit</label>
                        <select id="md-unit" value={marDoseForm.doseUnit} onChange={(e) => setMarDoseForm({ ...marDoseForm, doseUnit: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="ml">ml</option>
                          <option value="mg">mg</option>
                          <option value="drops">drops</option>
                          <option value="puffs">puffs</option>
                          <option value="tablets">tablets</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="md-witness" className="block text-xs font-medium mb-1">Witnessed by (staff name)</label>
                      <input id="md-witness" value={marDoseForm.witnessedBy} onChange={(e) => setMarDoseForm({ ...marDoseForm, witnessedBy: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={marDoseForm.parentInformedNow} onChange={(e) => setMarDoseForm({ ...marDoseForm, parentInformedNow: e.target.checked })} />
                      Parent informed today (timestamped on save)
                    </label>
                    {marDoseError && <p className="text-sm text-red-700">{marDoseError}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="submit" disabled={marDoseBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                        {marDoseBusy ? "Saving..." : "Record dose"}
                      </button>
                      {isManagerOrDsl && (
                        <button
                          type="button"
                          onClick={() => setMarOverrideOpen((v) => !v)}
                          className="min-h-[44px] px-3 rounded-lg border border-amber-400 bg-amber-50 text-amber-950 text-xs font-medium hover:bg-amber-100"
                        >
                          {marOverrideOpen ? "Hide manager override" : "Dose already given outside limits? (Manager only)"}
                        </button>
                      )}
                    </div>
                    {isManagerOrDsl && marOverrideOpen && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3 space-y-2.5">
                        <p className="text-xs font-semibold text-amber-950">
                          Manager override — truthfully record a dose already given outside consent limits
                        </p>
                        <p className="text-xs text-amber-900">
                          Only use this when a dose has already been given (for example, too early or above the interval limit) and must be recorded honestly for child safety and audit. It will be clearly marked in the log and audit trail.
                        </p>
                        <div>
                          <label htmlFor="md-override-reason" className="block text-xs font-medium text-amber-950 mb-1">
                            Reason for override * (min 5 characters)
                          </label>
                          <textarea
                            id="md-override-reason"
                            rows={2}
                            value={marOverrideReason}
                            onChange={(e) => setMarOverrideReason(e.target.value)}
                            placeholder="e.g. Dose already given 25 minutes early by mistake; parent informed and medical advice checked."
                            className="w-full rounded-lg border border-amber-300 bg-white p-2.5 text-sm"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={marDoseBusy}
                          onClick={handleRecordDoseOverride}
                          className="min-h-[44px] px-4 rounded-lg bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-50"
                        >
                          {marDoseBusy ? "Saving..." : "Record dose given outside limits"}
                        </button>
                      </div>
                    )}
                  </form>
                </section>

                <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Record accident / injury report (EYFS 2026 para 3.78)</h2>
                  <form onSubmit={handleSaveAccident} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 lg:col-span-3">
                      <DraftBanner
                        hasDraft={accDraft.hasDraft}
                        restoredFromDraft={accDraft.restoredFromDraft}
                        lastSavedAt={accDraft.lastSavedAt}
                        onClear={() => accDraft.clearDraft(makeInitialAccForm())}
                      />
                    </div>
                    <div>
                      <label htmlFor="acc-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="acc-child" required value={accForm.childId} onChange={(e) => setAccForm({ ...accForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="acc-date" className="block text-xs font-medium mb-1">Date *</label>
                      <input id="acc-date" type="date" max={ukTodayISO()} required value={accForm.date} onChange={(e) => setAccForm({ ...accForm, date: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="acc-time" className="block text-xs font-medium mb-1">Time of accident *</label>
                      <input id="acc-time" type="time" required value={accForm.accidentTime} onChange={(e) => setAccForm({ ...accForm, accidentTime: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="acc-loc" className="block text-xs font-medium mb-1">Location *</label>
                      <input id="acc-loc" required value={accForm.location} onChange={(e) => setAccForm({ ...accForm, location: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="acc-staff" className="block text-xs font-medium mb-1">Staff involved</label>
                      <input id="acc-staff" value={accForm.staffInvolved} onChange={(e) => setAccForm({ ...accForm, staffInvolved: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="acc-witness" className="block text-xs font-medium mb-1">Witnesses</label>
                      <input id="acc-witness" value={accForm.witnesses} onChange={(e) => setAccForm({ ...accForm, witnesses: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label htmlFor="acc-summary" className="block text-xs font-medium mb-1">What happened? *</label>
                      <textarea id="acc-summary" rows={2} required value={accForm.injurySummary} onChange={(e) => setAccForm({ ...accForm, injurySummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2.5 text-sm" />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label htmlFor="acc-fa" className="block text-xs font-medium mb-1">First aid given *</label>
                      <textarea id="acc-fa" rows={2} required value={accForm.firstAidGiven} onChange={(e) => setAccForm({ ...accForm, firstAidGiven: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2.5 text-sm" />
                    </div>
                    <fieldset className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-4 text-sm">
                      <legend className="text-xs font-medium mb-1">Parent notification *</legend>
                      <label className="flex items-center gap-2 min-h-[44px]">
                        <input
                          type="radio"
                          name="acc-parent-informed-status"
                          checked={accForm.parentInformedStatus !== "informed"}
                          onChange={() =>
                            setAccForm({
                              ...accForm,
                              parentInformedStatus: "not_yet",
                              parentInformedDate: "",
                              parentInformedTime: "",
                              parentInformedBy: "",
                              guardianSigned: false,
                              signedByName: "",
                            })
                          }
                        />
                        Not yet informed (add reminder)
                      </label>
                      <label className="flex items-center gap-2 min-h-[44px]">
                        <input
                          type="radio"
                          name="acc-parent-informed-status"
                          checked={accForm.parentInformedStatus === "informed"}
                          onChange={() =>
                            setAccForm({
                              ...accForm,
                              parentInformedStatus: "informed",
                            })
                          }
                        />
                        Parent / carer already informed
                      </label>
                    </fieldset>
                    {accForm.parentInformedStatus === "informed" && (
                      <>
                        <div>
                          <label htmlFor="acc-pi-date" className="block text-xs font-medium mb-1">Parent informed date *</label>
                          <input id="acc-pi-date" type="date" required value={accForm.parentInformedDate} onChange={(e) => setAccForm({ ...accForm, parentInformedDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                        </div>
                        <div>
                          <label htmlFor="acc-pi-time" className="block text-xs font-medium mb-1">Parent informed time *</label>
                          <input id="acc-pi-time" type="time" required value={accForm.parentInformedTime} onChange={(e) => setAccForm({ ...accForm, parentInformedTime: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                        </div>
                        <div>
                          <label htmlFor="acc-pi-by" className="block text-xs font-medium mb-1">Informed by *</label>
                          <input id="acc-pi-by" required value={accForm.parentInformedBy} onChange={(e) => setAccForm({ ...accForm, parentInformedBy: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-4">
                          <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={accForm.guardianSigned} onChange={(e) => setAccForm({ ...accForm, guardianSigned: e.target.checked })} />
                            Parent / guardian acknowledged
                          </label>
                          <input
                            placeholder="Parent / guardian name (signature)"
                            value={accForm.signedByName}
                            onChange={(e) => setAccForm({ ...accForm, signedByName: e.target.value })}
                            className="min-h-[44px] flex-1 min-w-[200px] rounded-lg border border-stone-300 px-3 text-sm"
                          />
                        </div>
                      </>
                    )}
                    <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-1.5">
                      <label className="flex items-start gap-2 text-xs font-medium text-stone-800">
                        <input
                          id="acc-ofsted-flag"
                          type="checkbox"
                          className="mt-0.5"
                          checked={Boolean(accForm.ofstedNotifiable)}
                          onChange={(e) => setAccForm({ ...accForm, ofstedNotifiable: e.target.checked })}
                        />
                        <span>
                          Serious accident, injury, or hospital treatment — flag for Ofsted notification (within 14 days, EYFS 2026 para 3.79)
                        </span>
                      </label>
                      {!accForm.ofstedNotifiable &&
                        /\b(hospital|a&e|ambulance|999|fracture|broken|concussion|unconscious|burn|scald|choking|stitches)\b/i.test(
                          `${accForm.injurySummary || ""} ${accForm.firstAidGiven || ""}`
                        ) && (
                          <p role="status" className="text-xs font-medium text-[#B42318] bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                            Ofsted prompt: this report mentions a potentially serious injury or hospital treatment. Tick the box above if Ofsted needs to be notified.
                          </p>
                        )}
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3 space-y-2.5">
                      <label className="flex items-start gap-2 text-xs text-stone-800 cursor-pointer">
                        <input
                          id="acc-existing-injury"
                          type="checkbox"
                          className="mt-0.5"
                          checked={Boolean(accForm.isExistingInjury)}
                          onChange={(e) => setAccForm({ ...accForm, isExistingInjury: e.target.checked })}
                        />
                        <span>
                          <strong>Existing injury observed on arrival (from home)</strong> — log with body map and agree with parent/carer
                        </span>
                      </label>
                      <BodyMapEditor
                        marks={accForm.bodyMapMarks || []}
                        onChange={(nextMarks) => setAccForm({ ...accForm, bodyMapMarks: nextMarks })}
                      />
                    </div>
                    {accError && <p className="sm:col-span-2 lg:col-span-3 text-sm text-red-700">{accError}</p>}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <button type="submit" disabled={accBusy} className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                        {accBusy ? "Saving..." : "Save accident report"}
                      </button>
                    </div>
                  </form>
                </section>

                <MedicationRecordsPanel
                  childrenRoster={childrenRoster}
                  medConsents={medConsents}
                  setMedConsents={setMedConsents}
                  medLogs={medLogs}
                  setMedLogs={setMedLogs}
                  isManagerOrDsl={isManagerOrDsl}
                  onMarkDoseParentInformed={(log) => once(`informed:${log.id}`, () => handleMarkDoseParentInformed(log))}
                  profile={profile}
                  supabaseFetch={supabaseFetch}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  fetchImpl={fetchWithRenewal}
                  showToast={showToast}
                  formatError={formatError}
                />

                {(() => {
                  const uninformedAccidents = accidentReports.filter((a) => !a.parent_informed_at);
                  const pendingOfsted = accidentReports.filter((a) => a.ofsted_notifiable && !a.ofsted_notified_at);
                  const topAlerts = (uninformedAccidents.length > 0 || pendingOfsted.length > 0) ? (
                    <div className="space-y-3">
                      {pendingOfsted.length > 0 && (
                        <div className="rounded-xl border-2 border-[#B42318] bg-red-50 p-3.5 space-y-2 text-xs">
                          <div>
                            <h3 className="text-sm font-semibold text-[#B42318]">
                              Ofsted notification required ({pendingOfsted.length}) — EYFS 2026 para 3.79
                            </h3>
                            <p className="text-red-900">
                              Serious accidents, injuries, or hospital treatment must be reported to Ofsted as soon as reasonably practicable and always within 14 days.
                            </p>
                          </div>
                          <ul className="space-y-1.5">
                            {pendingOfsted.map((a) => (
                              <li
                                key={`ofsted-rem-${a.id}`}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-red-200 px-3 py-2"
                              >
                                <span className="text-stone-800">
                                  <strong>{a.child_label}</strong> · {a.accident_date || formatDateTimeUK(a.created_at)} — {a.injury_summary || a.description}
                                </span>
                                {isManagerOrDsl && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOfstedNotifyId(a.id);
                                      setOfstedRefInput("");
                                    }}
                                    className="min-h-[36px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium"
                                  >
                                    Record Ofsted notification
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {uninformedAccidents.length > 0 && (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2 text-xs">
                          <div>
                            <h3 className="text-sm font-semibold text-amber-950">
                              Parent not yet informed ({uninformedAccidents.length})
                            </h3>
                            <p className="text-amber-900">
                              Reminder: tell the parent or carer about each accident below and mark it as informed.
                            </p>
                          </div>
                          <ul className="space-y-1.5">
                            {uninformedAccidents.map((a) => (
                              <li
                                key={`acc-rem-${a.id}`}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-3 py-2"
                              >
                                <span className="text-stone-800">
                                  <strong>{a.child_label}</strong> · {a.accident_date || a.date || formatDateTimeUK(a.created_at)}{" "}
                                  {a.accident_time || ""} ({a.location || "Setting"})
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAccNotifyId(a.id);
                                    setAccNotifySigned(false);
                                    setAccNotifyName("");
                                  }}
                                  className="min-h-[36px] px-3 rounded-lg bg-amber-800 text-white text-xs font-medium"
                                >
                                  Mark parent informed
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : null;

                  const accAmendCount = accidentReports.reduce(
                    (sum, a) => sum + (Array.isArray(a.amendments) ? a.amendments.length : 0),
                    0
                  );

                  return (
                    <PagedHistoryPanel
                      className="lg:col-span-2"
                      topBanner={topAlerts}
                      title="Recorded Accident & Injury Reports"
                      table="accident_reports"
                      settingId={profile?.setting_id}
                      orderColumn="created_at"
                      dateColumn="created_at"
                      pageSize={25}
                      refreshKey={`${accidentReports.length}:${accidentReports.filter((a) => a.parent_informed_at).length}:${accidentReports.filter((a) => a.ofsted_notified_at).length}:${accAmendCount}:${accidentReports[0]?.id || ""}`}
                      supabaseUrl={supabaseUrl}
                      supabaseAnonKey={supabaseAnonKey}
                      accessToken={session?.accessToken}
                      fetchImpl={fetchWithRenewal}
                      emptyMessage="No accident reports recorded yet."
                      renderContent={(pageRows) => (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {pageRows.map((a) => {
                            const isUninformed = !a.parent_informed_at;
                            const isMarking = accNotifyId === a.id;
                            const isMarkingOfsted = ofstedNotifyId === a.id;
                            return (
                              <div
                                key={a.id}
                                className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                                  a.ofsted_notifiable && !a.ofsted_notified_at
                                    ? "border-red-300 bg-red-50/40"
                                    : isUninformed
                                    ? "border-amber-300 bg-amber-50/40"
                                    : "border-stone-200"
                                }`}
                              >
                                <div className="flex justify-between gap-2">
                                  <p className="font-semibold text-stone-900">{a.child_label}</p>
                                  <span className="text-stone-500">{a.accident_date || a.date || formatDateTimeUK(a.created_at)} {a.accident_time || ""}</span>
                                </div>
                                {a.ofsted_notifiable && (
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                      className={
                                        "inline-block px-2 py-0.5 rounded-full font-semibold text-[11px] " +
                                        (a.ofsted_notified_at
                                          ? "bg-emerald-100 text-emerald-900"
                                          : "bg-[#B42318] text-white")
                                      }
                                    >
                                      {a.ofsted_notified_at
                                        ? `Ofsted notified ${formatDateTimeUK(a.ofsted_notified_at)}${a.ofsted_reference ? ` · Ref ${a.ofsted_reference}` : ""}`
                                        : "Ofsted notification pending (within 14 days)"}
                                    </span>
                                    {!a.ofsted_notified_at && isManagerOrDsl && !isMarkingOfsted && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOfstedNotifyId(a.id);
                                          setOfstedRefInput("");
                                        }}
                                        className="min-h-[34px] px-2.5 rounded-lg bg-[#B42318] text-white text-[11px] font-medium"
                                      >
                                        Record Ofsted notification
                                      </button>
                                    )}
                                  </div>
                                )}
                                {isMarkingOfsted && (
                                  <form
                                    onSubmit={(e) => handleMarkOfstedNotified(e, a)}
                                    className="rounded-lg border border-red-200 bg-white p-2.5 space-y-2"
                                  >
                                    <input
                                      placeholder="Ofsted reference number (optional)"
                                      value={ofstedRefInput}
                                      onChange={(e) => setOfstedRefInput(e.target.value)}
                                      className="w-full min-h-[38px] rounded-lg border border-stone-300 px-2.5 text-xs"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        type="submit"
                                        disabled={ofstedBusy}
                                        className="min-h-[34px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium disabled:opacity-50"
                                      >
                                        {ofstedBusy ? "Saving..." : "Confirm Ofsted notified"}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={ofstedBusy}
                                        onClick={() => setOfstedNotifyId("")}
                                        className="min-h-[34px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                )}
                                <p className="text-stone-700"><strong>Location:</strong> {a.location || "—"}</p>
                                <p className="text-stone-700"><strong>Summary:</strong> {a.injury_summary || a.description}</p>
                                <p className="text-stone-700"><strong>First aid:</strong> {a.first_aid_given || a.first_aid}</p>
                                {(a.staff_involved || a.witnesses) && (
                                  <p className="text-stone-600">
                                    {a.staff_involved && <><strong>Staff involved:</strong> {a.staff_involved}</>}
                                    {a.staff_involved && a.witnesses ? " · " : ""}
                                    {a.witnesses && <><strong>Witnesses:</strong> {a.witnesses}</>}
                                  </p>
                                )}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className={isUninformed ? "text-amber-950 font-medium" : "text-stone-700"}>
                                    <strong>Parent informed:</strong>{" "}
                                    {a.parent_informed_at
                                      ? `${formatDateTimeUK(a.parent_informed_at)} by ${a.parent_informed_by || "not recorded"}`
                                      : "Not yet informed"}
                                    {a.guardian_signed ? ` · Acknowledged${a.signed_by_name ? ` (${a.signed_by_name})` : ""}` : ""}
                                  </p>
                                  {isUninformed && !isMarking && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAccNotifyId(a.id);
                                        setAccNotifySigned(false);
                                        setAccNotifyName("");
                                      }}
                                      className="min-h-[36px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium"
                                    >
                                      Mark parent informed
                                    </button>
                                  )}
                                </div>
                                {isUninformed && isMarking && (
                                  <form
                                    onSubmit={(e) => handleMarkAccidentParentInformed(e, a)}
                                    className="mt-2 pt-2 border-t border-amber-200 bg-white rounded-lg p-2.5 space-y-2"
                                  >
                                    <label className="flex items-center gap-2 text-xs text-stone-800">
                                      <input
                                        type="checkbox"
                                        checked={accNotifySigned}
                                        onChange={(e) => setAccNotifySigned(e.target.checked)}
                                      />
                                      Parent / guardian acknowledged
                                    </label>
                                    <input
                                      placeholder="Parent / guardian name (optional)"
                                      value={accNotifyName}
                                      onChange={(e) => setAccNotifyName(e.target.value)}
                                      className="w-full min-h-[40px] rounded-lg border border-stone-300 px-3 text-xs"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        type="submit"
                                        disabled={accNotifyBusy}
                                        className="min-h-[36px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium"
                                      >
                                        {accNotifyBusy ? "Saving..." : "Confirm parent informed"}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={accNotifyBusy}
                                        onClick={() => setAccNotifyId("")}
                                        className="min-h-[36px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-medium"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                )}
                                {a.is_existing_injury && (
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 font-semibold text-[11px]">
                                    Existing injury (from home)
                                  </span>
                                )}
                                {Array.isArray(a.body_map_marks) && a.body_map_marks.length > 0 && (
                                  <BodyMapEditor marks={a.body_map_marks} readOnly compact />
                                )}
                                <AmendmentTrail
                                  recordLabel="accident"
                                  amendments={a.amendments}
                                  onAmend={(reason, note) => handleAmendAccident(a.id, reason, note)}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    />
                  );
                })()}

                <ChokingIncidentsPanel
                  profile={profile}
                  childrenRoster={childrenRoster}
                  isManagerOrDsl={isManagerOrDsl}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />

                <PhysicalInterventionsPanel
                  profile={profile}
                  childrenRoster={childrenRoster}
                  isManagerOrDsl={isManagerOrDsl}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />
              </div>
            )}

            {activeTab === "enrol" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <section className="rounded-2xl bg-white border border-stone-200 p-6">
                <h2 className="text-lg font-semibold mb-4">Enrol a child</h2>
                <form onSubmit={handleEnrolChild} className="space-y-4">
                  <DraftBanner
                    hasDraft={enrolDraft.hasDraft || enrolContactsDraft.hasDraft}
                    restoredFromDraft={enrolDraft.restoredFromDraft || enrolContactsDraft.restoredFromDraft}
                    lastSavedAt={enrolDraft.lastSavedAt || enrolContactsDraft.lastSavedAt}
                    onClear={() => {
                      enrolDraft.clearDraft(INITIAL_ENROL_FORM);
                      enrolContactsDraft.clearDraft(createEmptyContactsState(true));
                      setEnrolPin("");
                    }}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enrol-first" className="block text-sm font-medium mb-1">First name *</label>
                      <input id="enrol-first" required value={enrolForm.firstName} onChange={(e) => setEnrolForm({ ...enrolForm, firstName: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="enrol-last" className="block text-sm font-medium mb-1">Last name *</label>
                      <input id="enrol-last" required value={enrolForm.lastName} onChange={(e) => setEnrolForm({ ...enrolForm, lastName: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enrol-dob" className="block text-sm font-medium mb-1">Date of birth *</label>
                      <input id="enrol-dob" type="date" max={ukTodayISO()} required value={enrolForm.dob} onChange={(e) => setEnrolForm({ ...enrolForm, dob: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="enrol-room" className="block text-sm font-medium mb-1">Room *</label>
                      <select id="enrol-room" required value={enrolForm.roomId} onChange={(e) => setEnrolForm({ ...enrolForm, roomId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select room...</option>
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>{r.name} ({AGE_BAND_LABELS[r.age_band] || r.age_band})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="enrol-key-person" className="block text-sm font-medium mb-1">
                      Key person (EYFS 2026 para 3.35)
                    </label>
                    {(floorPfaList.length > 0 || staffList.some((s) => !s.archived)) ? (
                      <select
                        id="enrol-key-person"
                        value={enrolForm.keyPersonId || ""}
                        onChange={(e) => {
                          const staffOptions = floorPfaList.length > 0 ? floorPfaList : staffList.filter((s) => !s.archived);
                          const id = e.target.value;
                          const found = staffOptions.find((s) => String(s.id) === String(id));
                          setEnrolForm({
                            ...enrolForm,
                            keyPersonId: id,
                            keyPersonName: found ? found.staff_name : "",
                          });
                        }}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Assign later...</option>
                        {(floorPfaList.length > 0 ? floorPfaList : staffList.filter((s) => !s.archived)).map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.staff_name}{st.staff_role ? ` (${st.staff_role})` : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="enrol-key-person"
                        placeholder="e.g. Pat Sample"
                        value={enrolForm.keyPersonName || ""}
                        onChange={(e) => setEnrolForm({ ...enrolForm, keyPersonId: "", keyPersonName: e.target.value })}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    )}
                  </div>
                  {enrolAgeBand && enrolRoom?.age_band && enrolAgeBand !== enrolRoom.age_band && (
                    <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
                      Check the room: this child is in the {AGE_BAND_LABELS[enrolAgeBand]} age group, but {enrolRoom.name} is for{" "}
                      {AGE_BAND_LABELS[enrolRoom.age_band] || enrolRoom.age_band}.
                    </p>
                  )}
                  <div className="space-y-2 rounded-xl border border-stone-200 p-3">
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={enrolForm.noKnownAllergies}
                        onChange={(e) =>
                          setEnrolForm({
                            ...enrolForm,
                            noKnownAllergies: e.target.checked,
                            allergies: e.target.checked ? "" : enrolForm.allergies,
                          })
                        }
                      />
                      No known allergies (explicit confirmation)
                    </label>
                    {!enrolForm.noKnownAllergies && (
                      <div className="space-y-3">
                        <AllergyEntriesEditor
                          entries={enrolForm.allergiesStructured || []}
                          onChange={(nextEntries) => setEnrolForm({ ...enrolForm, allergiesStructured: nextEntries })}
                          idPrefix="enrol-allergy"
                        />
                        <div>
                          <label htmlFor="enrol-allergies" className="block text-xs font-medium mb-1">Allergies / medical notes *</label>
                          <input
                            id="enrol-allergies"
                            required={normalizeStructuredAllergies(enrolForm.allergiesStructured).length === 0}
                            value={enrolForm.allergies}
                            onChange={(e) => setEnrolForm({ ...enrolForm, allergies: e.target.value })}
                            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor="enrol-weaning" className="block text-sm font-medium mb-1">
                      Weaning / eating stage, agreed with the parent (EYFS 3.67) *
                    </label>
                    <select
                      id="enrol-weaning"
                      required
                      value={enrolForm.weaningStage}
                      onChange={(e) => setEnrolForm({ ...enrolForm, weaningStage: e.target.value })}
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                    >
                      <option value="">Select stage...</option>
                      <option value="Milk only (under 6m)">Milk only (under 6m)</option>
                      <option value="First tastes / smooth purees">First tastes / smooth purees</option>
                      <option value="Mashed & soft finger foods">Mashed &amp; soft finger foods</option>
                      <option value="Family foods (choking-safe prep)">Family foods (choking-safe prep)</option>
                    </select>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                    <label className="flex items-start gap-2.5 text-sm text-stone-800 cursor-pointer">
                      <input
                        id="enrol-photo-consent"
                        type="checkbox"
                        checked={Boolean(enrolForm.photoConsent)}
                        onChange={(e) => setEnrolForm({ ...enrolForm, photoConsent: e.target.checked })}
                        className="mt-1"
                      />
                      <span>
                        <strong>Parent / carer photo consent agreed (UK GDPR)</strong>
                        <span className="block text-xs text-stone-600 mt-0.5">
                          Leave unticked if not yet agreed. Staff cannot upload observation photos until consent is recorded.
                        </span>
                      </span>
                    </label>
                  </div>
                  <ChildContactsFields
                    value={enrolContacts}
                    onChange={setEnrolContacts}
                    requireMinimums={true}
                    idPrefix="enrol"
                  />
                  {isManagerOrDsl ? (
                    <div>
                      <label htmlFor="enrol-pin" className="block text-sm font-medium mb-1">
                        Initial 4-digit Collection PIN (optional — never saved in drafts)
                      </label>
                      <input
                        id="enrol-pin"
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        value={enrolForm.initialPin}
                        onChange={(e) => setEnrolPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        className="pin-masked w-36 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500">
                      A manager or DSL sets the collection PIN from the child's profile.
                    </p>
                  )}
                  {enrolError && <p className="text-sm text-red-700">{enrolError}</p>}
                  <button type="submit" disabled={enrolBusy} className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                    {enrolBusy ? "Enrolling..." : "Enrol child"}
                  </button>
                </form>
              </section>
              <ArchivedChildrenPanel
                profile={profile}
                rooms={rooms}
                isManagerOrDsl={isManagerOrDsl}
                supabaseFetch={supabaseFetch}
                refreshKey={childrenRoster.length}
                onRestored={(childRow) => {
                  if (childRow?.id) {
                    setChildrenRoster((prev) =>
                      prev.some((c) => c.id === childRow.id)
                        ? prev
                        : [...prev, childRow].sort((a, b) =>
                            String(a.first_name || "").localeCompare(String(b.first_name || ""))
                          )
                    );
                  }
                }}
                showToast={showToast}
                formatError={formatError}
              />
              </div>
            )}

            {activeTab === "staff" && (
              <div className="space-y-6">
                <ScrManagerSection
                  staffList={staffList}
                  setStaffList={setStaffList}
                  floorPfaList={floorPfaList}
                  onRefreshFloorPfa={refreshFloorPfaStatus}
                  rooms={rooms}
                  openStaffAttList={openStaffAttList}
                  staffRoomChoice={staffRoomChoice}
                  setStaffRoomChoice={setStaffRoomChoice}
                  onStaffSignIn={(st, roomId) => once(`in:${st.id}`, () => handleStaffSignIn(st, roomId))}
                  onStaffSignOut={handleStaffSignOut}
                  profile={profile}
                  isManagerOrDsl={isManagerOrDsl}
                  supabaseFetch={supabaseFetch}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  accessToken={session?.accessToken}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />

                <SettingTeamPanel
                  profile={profile}
                  childrenRoster={childrenRoster}
                  isManagerOrDsl={isManagerOrDsl}
                  isSiteOwnerOrDsl={isSiteOwnerOrDsl}
                  supabaseFetch={supabaseFetch}
                  onParentLinksChanged={async () => {
                    const refreshed = await supabaseFetch("/rest/v1/rpc/list_setting_parent_links", {
                      method: "POST",
                    }).catch(() => null);
                    if (Array.isArray(refreshed)) setParentLinks(refreshed);
                  }}
                  showToast={showToast}
                  formatError={formatError}
                />

                {isManagerOrDsl && (
                  <PagedHistoryPanel
                    title="Staff Attendance Register"
                    table="staff_attendance"
                    settingId={profile?.setting_id}
                    orderColumn="signed_in_at"
                    dateColumn="signed_in_at"
                    pageSize={25}
                    refreshKey={staffAttendance.length}
                    supabaseUrl={supabaseUrl}
                    supabaseAnonKey={supabaseAnonKey}
                    accessToken={session?.accessToken}
                    fetchImpl={fetchWithRenewal}
                    emptyMessage="No staff attendance records yet."
                    renderContent={(pageRows) => (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-stone-200 text-stone-500">
                              <th className="py-2 pr-3 font-medium">Staff member</th>
                              <th className="py-2 pr-3 font-medium">Room</th>
                              <th className="py-2 pr-3 font-medium">Signed in</th>
                              <th className="py-2 font-medium">Signed out</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {pageRows.map((row) => (
                              <tr key={row.id}>
                                <td className="py-2 pr-3 font-medium text-stone-900">{staffById.get(row.staff_id)?.staff_name || "Unknown"}</td>
                                <td className="py-2 pr-3 text-stone-600">{rooms.find((r) => r.id === row.room_id)?.name || "—"}</td>
                                <td className="py-2 pr-3 text-stone-700">{formatDateTimeUK(row.signed_in_at)}</td>
                                <td className="py-2 text-stone-700">
                                  {row.signed_out_at
                                    ? row.signed_out_time_unknown
                                      ? <span className="text-amber-800 font-medium">Time unknown</span>
                                      : formatDateTimeUK(row.signed_out_at)
                                    : "Not signed out"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  />
                )}

                {isSiteOwnerOrDsl && (
                  <section className="rounded-2xl bg-white border-2 border-red-200 p-5 space-y-4">
                    <div>
                      <h2 className="text-base font-semibold text-[#B42318]">DSL Safeguarding Vault (Restricted)</h2>
                      <p className="text-xs text-stone-500">Visible only to Designated Safeguarding Lead and Site Owner.</p>
                    </div>
                    <form onSubmit={handleSaveSafeguarding} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <DraftBanner
                          hasDraft={sgDraft.hasDraft}
                          restoredFromDraft={sgDraft.restoredFromDraft}
                          lastSavedAt={sgDraft.lastSavedAt}
                          onClear={() => sgDraft.clearDraft(INITIAL_SG_FORM)}
                        />
                      </div>
                      <div>
                        <label htmlFor="sg-child" className="block text-xs font-medium mb-1">Child *</label>
                        <select id="sg-child" required value={sgForm.childId} onChange={(e) => setSgForm({ ...sgForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select child...</option>
                          {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="sg-date" className="block text-xs font-medium mb-1">Incident date</label>
                        <input id="sg-date" type="date" value={sgForm.incidentDate} onChange={(e) => setSgForm({ ...sgForm, incidentDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="sg-cat" className="block text-xs font-medium mb-1">Category</label>
                        <select id="sg-cat" value={sgForm.category} onChange={(e) => setSgForm({ ...sgForm, category: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {SAFEGUARDING_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="sg-zone" className="block text-xs font-medium mb-1">Body map / anatomical zone</label>
                        <input id="sg-zone" value={sgForm.anatomicalZone} onChange={(e) => setSgForm({ ...sgForm, anatomicalZone: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="sg-summary" className="block text-xs font-medium mb-1">Concern / chronology note *</label>
                        <textarea id="sg-summary" rows={3} required value={sgForm.summary} onChange={(e) => setSgForm({ ...sgForm, summary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="sg-action" className="block text-xs font-medium mb-1">Action taken</label>
                        <textarea id="sg-action" rows={2} value={sgForm.actionTaken} onChange={(e) => setSgForm({ ...sgForm, actionTaken: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                      </div>
                      <fieldset className="sm:col-span-2 flex flex-wrap gap-4 text-sm">
                        <legend className="text-xs font-medium mb-1">Referred to</legend>
                        {REFERRAL_OPTIONS.map(([key, , label]) => (
                          <label key={key} className="flex items-center gap-2 min-h-[44px]">
                            <input type="checkbox" checked={sgForm[key]} onChange={(e) => setSgForm({ ...sgForm, [key]: e.target.checked })} />
                            {label}
                          </label>
                        ))}
                      </fieldset>
                      <div>
                        <label htmlFor="sg-ref-notes" className="block text-xs font-medium mb-1">Referral reference / notes</label>
                        <input id="sg-ref-notes" value={sgForm.referralNotes} onChange={(e) => setSgForm({ ...sgForm, referralNotes: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div>
                        <label htmlFor="sg-outcome" className="block text-xs font-medium mb-1">Outcome / next steps</label>
                        <input id="sg-outcome" value={sgForm.outcome} onChange={(e) => setSgForm({ ...sgForm, outcome: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      <div className="sm:col-span-2">
                        <button type="submit" disabled={sgBusy} className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium">
                          {sgBusy ? "Saving..." : "Log safeguarding concern"}
                        </button>
                      </div>
                    </form>

                    {(() => {
                      const referralCheckRecords = safeguardingRecords.filter((rec) => needsReferralCheck(rec));
                      return (
                        <div className="border-t border-stone-200 pt-4 space-y-3">
                          {referralCheckRecords.length > 0 && (
                            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2 text-xs">
                              <div>
                                <h3 className="text-sm font-semibold text-amber-950">
                                  Referrals to check ({referralCheckRecords.length})
                                </h3>
                                <p className="text-amber-900">
                                  These concerns were saved while the referral boxes were missing from the form. Please check each record and add a follow-up to confirm or record any referrals.
                                </p>
                              </div>
                              <ul className="space-y-1.5">
                                {referralCheckRecords.map((rec) => (
                                  <li
                                    key={`refcheck-${rec.id}`}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-3 py-2"
                                  >
                                    <span className="text-stone-800">
                                      <strong>{rec.child_initials}</strong> · {rec.category || "Concern"} ·{" "}
                                      {rec.incident_date || formatDateTimeUK(rec.created_at)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => openSafeguardingFollowUp(rec)}
                                      className="min-h-[36px] px-3 rounded-lg bg-amber-700 text-white text-xs font-medium"
                                    >
                                      Check referrals
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <h3 className="text-sm font-semibold">Vault Records ({safeguardingRecords.length})</h3>
                          {safeguardingRecords.map((rec) => {
                            const entries = getSafeguardingEntries(rec);
                            const isEditingFollowUp = sgFollowUpRecordId === rec.id && sgFollowUpForm;
                            const needsCheck = needsReferralCheck(rec);
                            return (
                              <div key={rec.id} className="rounded-xl border border-red-200 bg-red-50/40 p-3 text-xs space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-red-950">
                                    {rec.child_initials} · {rec.category || "Concern"} ({rec.status || "Open"})
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-stone-500">{rec.incident_date || formatDateTimeUK(rec.created_at)}</span>
                                    <button
                                      type="button"
                                      onClick={() => openSafeguardingFollowUp(rec)}
                                      className="min-h-[36px] px-3 rounded-lg border border-red-300 bg-white text-[#B42318] text-xs font-medium"
                                    >
                                      {isEditingFollowUp ? "Cancel" : "Add follow-up"}
                                    </button>
                                  </div>
                                </div>
                                {needsCheck && (
                                  <p className="text-amber-900 bg-amber-50 border border-amber-300 rounded px-2 py-1 font-medium">
                                    Saved while referral boxes were missing — DSL check needed.
                                  </p>
                                )}
                                <p className="text-stone-800">{rec.chronology_note}</p>
                                {rec.action_taken && <p className="text-stone-700"><strong>Action taken:</strong> {rec.action_taken}</p>}
                                <p className="text-stone-700"><strong>Referred to:</strong> {describeReferrals(rec.referrals)}</p>
                                {rec.outcome && <p className="text-stone-700"><strong>Outcome:</strong> {rec.outcome}</p>}

                                {entries.length > 1 && (
                                  <div className="pt-2 border-t border-red-200/80 space-y-1.5">
                                    <p className="font-semibold text-red-950">Dated chronology ({entries.length} entries)</p>
                                    <ol className="space-y-1.5">
                                      {entries.map((entry, idx) => (
                                        <li
                                          key={entry.id || `${rec.id}-entry-${idx}`}
                                          className="rounded-lg border border-stone-200 bg-white p-2 space-y-0.5"
                                        >
                                          <div className="flex flex-wrap justify-between gap-2 text-[11px] text-stone-500">
                                            <span className="font-medium text-stone-800">
                                              {entry.date || formatDateTimeUK(entry.at)}
                                              {entry.by ? ` · ${entry.by}` : ""}
                                            </span>
                                            {entry.status && (
                                              <span className="font-semibold text-red-900">{entry.status}</span>
                                            )}
                                          </div>
                                          <p className="text-stone-800">{entry.note}</p>
                                          {entry.action_taken && (
                                            <p className="text-stone-700">Action: {entry.action_taken}</p>
                                          )}
                                          {entry.outcome && (
                                            <p className="text-stone-700">Closure outcome: {entry.outcome}</p>
                                          )}
                                        </li>
                                      ))}
                                    </ol>
                                  </div>
                                )}

                                {isEditingFollowUp && (
                                  <form
                                    onSubmit={(e) => handleSaveSafeguardingFollowUp(e, rec)}
                                    className="mt-2 pt-3 border-t border-red-200 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-lg p-3"
                                  >
                                    <div>
                                      <label htmlFor={`sg-fu-date-${rec.id}`} className="block text-xs font-medium mb-1">
                                        Follow-up date *
                                      </label>
                                      <input
                                        id={`sg-fu-date-${rec.id}`}
                                        type="date"
                                        required
                                        value={sgFollowUpForm.date}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, date: e.target.value })}
                                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                                      />
                                    </div>
                                    <div>
                                      <label htmlFor={`sg-fu-status-${rec.id}`} className="block text-xs font-medium mb-1">
                                        Status *
                                      </label>
                                      <select
                                        id={`sg-fu-status-${rec.id}`}
                                        value={sgFollowUpForm.status}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, status: e.target.value })}
                                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                                      >
                                        {SAFEGUARDING_STATUSES.map((st) => (
                                          <option key={st} value={st}>{st}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="sm:col-span-2">
                                      <label htmlFor={`sg-fu-note-${rec.id}`} className="block text-xs font-medium mb-1">
                                        Follow-up note *
                                      </label>
                                      <textarea
                                        id={`sg-fu-note-${rec.id}`}
                                        rows={2}
                                        required
                                        value={sgFollowUpForm.note}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, note: e.target.value })}
                                        className="w-full rounded-lg border border-stone-300 p-2 text-sm"
                                      />
                                    </div>
                                    <div className="sm:col-span-2">
                                      <label htmlFor={`sg-fu-action-${rec.id}`} className="block text-xs font-medium mb-1">
                                        Action taken
                                      </label>
                                      <textarea
                                        id={`sg-fu-action-${rec.id}`}
                                        rows={2}
                                        value={sgFollowUpForm.actionTaken}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, actionTaken: e.target.value })}
                                        className="w-full rounded-lg border border-stone-300 p-2 text-sm"
                                      />
                                    </div>
                                    <fieldset className="sm:col-span-2 flex flex-wrap gap-4 text-sm">
                                      <legend className="text-xs font-medium mb-1">Update referrals</legend>
                                      {REFERRAL_OPTIONS.map(([key, , label]) => (
                                        <label key={`fu-${key}`} className="flex items-center gap-2 min-h-[44px]">
                                          <input
                                            type="checkbox"
                                            checked={Boolean(sgFollowUpForm[key])}
                                            onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, [key]: e.target.checked })}
                                          />
                                          {label}
                                        </label>
                                      ))}
                                    </fieldset>
                                    <div>
                                      <label htmlFor={`sg-fu-refnotes-${rec.id}`} className="block text-xs font-medium mb-1">
                                        Referral reference / notes
                                      </label>
                                      <input
                                        id={`sg-fu-refnotes-${rec.id}`}
                                        value={sgFollowUpForm.referralNotes}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, referralNotes: e.target.value })}
                                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                                      />
                                    </div>
                                    <div>
                                      <label htmlFor={`sg-fu-outcome-${rec.id}`} className="block text-xs font-medium mb-1">
                                        {sgFollowUpForm.status === "Closed" ? "Closure outcome *" : "Outcome / next steps"}
                                      </label>
                                      <input
                                        id={`sg-fu-outcome-${rec.id}`}
                                        required={sgFollowUpForm.status === "Closed"}
                                        value={sgFollowUpForm.outcome}
                                        onChange={(e) => setSgFollowUpForm({ ...sgFollowUpForm, outcome: e.target.value })}
                                        placeholder={sgFollowUpForm.status === "Closed" ? "Required to close this concern" : ""}
                                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                                      />
                                    </div>
                                    <div className="sm:col-span-2 flex flex-wrap gap-2">
                                      <button
                                        type="submit"
                                        disabled={sgFollowUpBusy}
                                        className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium"
                                      >
                                        {sgFollowUpBusy ? "Saving..." : "Save follow-up"}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sgFollowUpBusy}
                                        onClick={() => {
                                          setSgFollowUpRecordId("");
                                          setSgFollowUpForm(null);
                                        }}
                                        className="min-h-[44px] px-4 rounded-lg border border-stone-300 bg-white text-stone-700 text-sm font-medium"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </section>
                )}

                {isSiteOwnerOrDsl && (
                  <PagedHistoryPanel
                    title="Audit Log — Site Owner & DSL Only"
                    table="audit_logs"
                    settingId={profile?.setting_id}
                    orderColumn="created_at"
                    dateColumn="created_at"
                    pageSize={25}
                    refreshKey={auditLogs.length}
                    supabaseUrl={supabaseUrl}
                    supabaseAnonKey={supabaseAnonKey}
                    accessToken={session?.accessToken}
                    fetchImpl={fetchWithRenewal}
                    emptyMessage="No audit entries recorded yet."
                    renderContent={(pageRows) => (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-stone-200 text-stone-500">
                              <th className="py-2 pr-3 font-medium">Timestamp</th>
                              <th className="py-2 pr-3 font-medium">Actor</th>
                              <th className="py-2 pr-3 font-medium">Category</th>
                              <th className="py-2 font-medium">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {pageRows.map((row) => (
                              <tr key={row.id}>
                                <td className="py-2 pr-3 whitespace-nowrap text-stone-600">{formatDateTimeUK(row.created_at)}</td>
                                <td className="py-2 pr-3 font-medium text-stone-900">{row.actor_name}</td>
                                <td className="py-2 pr-3 text-stone-700">{row.category}</td>
                                <td className="py-2 text-stone-800">{row.action_description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  />
                )}
              </div>
            )}

            {activeTab === "families" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold">Family Messaging</h2>
                  <form onSubmit={handleSendMessage} className="space-y-3">
                    <DraftBanner
                      hasDraft={msgDraft.hasDraft}
                      restoredFromDraft={msgDraft.restoredFromDraft}
                      lastSavedAt={msgDraft.lastSavedAt}
                      onClear={() => msgDraft.clearDraft(INITIAL_MSG_FORM)}
                    />
                    <div>
                      <label htmlFor="msg-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select
                        id="msg-child"
                        required
                        value={msgForm.childId}
                        onChange={(e) => {
                          const nextChildId = e.target.value;
                          const linked = parentLinks.filter((pl) => String(pl.child_id) === String(nextChildId));
                          setMsgForm({
                            ...msgForm,
                            childId: nextChildId,
                            recipientUserId: linked.length === 1 ? linked[0].parent_user_id : "",
                            isInternalNote: false,
                          });
                        }}
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    {msgForm.childId && (() => {
                      const linkedParents = parentLinks.filter((pl) => String(pl.child_id) === String(msgForm.childId));
                      if (linkedParents.length === 0) {
                        return (
                          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 space-y-2">
                            <p className="font-semibold">
                              No parent portal account is linked to this child yet.
                            </p>
                            <p>
                              Messages cannot be delivered to a parent until a Manager or DSL links a parent account under <strong>Staff &rarr; Parent–Child Portal Links</strong>.
                            </p>
                            <label className="flex items-center gap-2 font-medium cursor-pointer">
                              <input
                                id="msg-internal-only"
                                type="checkbox"
                                checked={Boolean(msgForm.isInternalNote)}
                                onChange={(e) =>
                                  setMsgForm({ ...msgForm, isInternalNote: e.target.checked })
                                }
                              />
                              Save as internal nursery log note only (no parent will receive this)
                            </label>
                          </div>
                        );
                      }
                      return (
                        <div>
                          <label htmlFor="msg-recipient" className="block text-xs font-medium mb-1">
                            Send to parent / carer * (only this parent sees the reply)
                          </label>
                          <select
                            id="msg-recipient"
                            required
                            value={msgForm.recipientUserId || ""}
                            onChange={(e) => setMsgForm({ ...msgForm, recipientUserId: e.target.value })}
                            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                          >
                            <option value="">Select parent / carer...</option>
                            {linkedParents.map((lp) => (
                              <option key={lp.parent_user_id} value={lp.parent_user_id}>
                                {lp.full_name}{lp.email ? ` (${lp.email})` : ""}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })()}
                    <div>
                      <label htmlFor="msg-text" className="block text-xs font-medium mb-1">Message *</label>
                      <textarea id="msg-text" rows={3} required value={msgForm.text} onChange={(e) => setMsgForm({ ...msgForm, text: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    {(() => {
                      const hasLinked = msgForm.childId
                        ? parentLinks.some((pl) => String(pl.child_id) === String(msgForm.childId))
                        : true;
                      const blockedNoParent = Boolean(msgForm.childId && !hasLinked && !msgForm.isInternalNote);
                      return (
                        <button
                          type="submit"
                          disabled={msgBusy || blockedNoParent}
                          className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                        >
                          {msgBusy
                            ? "Sending..."
                            : !hasLinked && msgForm.isInternalNote
                            ? "Save internal note"
                            : "Send message"}
                        </button>
                      );
                    })()}
                  </form>

                  <PagedHistoryPanel
                    embedded={true}
                    title="Message History"
                    table="messages"
                    settingId={profile?.setting_id}
                    orderColumn="created_at"
                    dateColumn="created_at"
                    pageSize={25}
                    refreshKey={`${messages.length}:${messages[0]?.id || ""}`}
                    supabaseUrl={supabaseUrl}
                    supabaseAnonKey={supabaseAnonKey}
                    accessToken={session?.accessToken}
                    fetchImpl={fetchWithRenewal}
                    emptyMessage="No messages sent yet."
                    renderContent={(pageRows) => (
                      <div className="space-y-2">
                        {pageRows.map((m) => {
                          const ch = childrenRoster.find((x) => x.id === m.child_id);
                          return (
                            <div key={m.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
                              <div className="flex flex-wrap justify-between gap-2">
                                <span className="font-semibold text-stone-900">
                                  {m.sender_name} {ch ? `→ ${ch.first_name} ${ch.last_name}` : ""}
                                  {m.is_internal_note ? (
                                    <span className="ml-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-medium text-[11px]">
                                      Internal note (nursery only)
                                    </span>
                                  ) : m.recipient_name ? (
                                    <span className="ml-1.5 px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-medium text-[11px]">
                                      Private to {m.recipient_name}
                                    </span>
                                  ) : null}
                                </span>
                                <span className="text-stone-500">{formatDateTimeUK(m.created_at)}</span>
                              </div>
                              <p className="text-stone-700">{m.message_text}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  />
                </section>

                {isManagerOrDsl ? (
                  <PagedHistoryPanel
                    title="Invoices"
                    table="invoices"
                    settingId={profile?.setting_id}
                    orderColumn="created_at"
                    dateColumn="created_at"
                    pageSize={25}
                    refreshKey={`${invoices.length}:${invoices.filter((i) => i.status === "Paid").length}:${invoices[0]?.id || ""}`}
                    supabaseUrl={supabaseUrl}
                    supabaseAnonKey={supabaseAnonKey}
                    accessToken={session?.accessToken}
                    fetchImpl={fetchWithRenewal}
                    emptyMessage="No invoices issued yet."
                    topBanner={
                      <CreateInvoiceForm
                        childrenRoster={childrenRoster}
                        profile={profile}
                        supabaseFetch={supabaseFetch}
                        onCreated={(row) => {
                          setInvoices((prev) => [row, ...prev]);
                          if (row?.child_id) {
                            queueChildLinkedParentEmails(row.child_id, {
                              eventType: "invoice_issued",
                              subject: `New nursery invoice ${row.invoice_number || ""}`.trim(),
                              bodyText: `A new invoice (${row.invoice_number || "Invoice"}) for ${row.family_label || "your family"} (${row.billing_period || "current period"}) — total £${Number(row.total_amount ?? row.amount ?? 0).toFixed(2)} — has been issued by ${settingInfo?.name || "your nursery"}.`,
                              relatedTable: "invoices",
                              relatedId: row.id,
                            });
                          }
                        }}
                        appendAudit={appendAudit}
                        showToast={showToast}
                        formatError={formatError}
                      />
                    }
                    renderContent={(pageRows) => (
                      <div className="space-y-3">
                        {pageRows.map((inv) => (
                          <div key={inv.id} className="rounded-xl border border-stone-200 p-4 text-xs space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-stone-900">
                                {inv.invoice_number} · {inv.family_label}
                                {inv.billing_period ? ` (${inv.billing_period})` : ""}
                              </p>
                              <div className="flex items-center gap-2">
                                <span
                                  className={
                                    "px-2 py-0.5 rounded-full font-medium " +
                                    (inv.status === "Paid"
                                      ? "bg-emerald-100 text-emerald-900"
                                      : inv.status === "Overdue"
                                      ? "bg-red-100 text-red-900"
                                      : "bg-stone-100 text-stone-800")
                                  }
                                >
                                  {inv.status}
                                </span>
                                {inv.status !== "Paid" && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkInvoicePaid(inv)}
                                    className="min-h-[34px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 font-medium hover:bg-stone-50"
                                  >
                                    Mark paid
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-stone-600">
                              <span>Gross fee: {formatMoneyGBP(inv.gross_fee)}</span>
                              <span>Funded deduction: {formatMoneyGBP(inv.funded_deduction)}</span>
                              <span>Tax-Free Childcare: {formatMoneyGBP(inv.tfc_credit)}</span>
                              <span className="font-semibold text-stone-900">Net due: {formatMoneyGBP(inv.net_due)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  />
                ) : (
                  <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-2">
                    <h2 className="text-base font-semibold text-stone-900">Invoices</h2>
                    <p className="text-sm text-stone-600">
                      Invoices and family billing are restricted to Managers, DSLs, and Site Owners.
                    </p>
                  </section>
                )}
              </div>
            )}

            {activeTab === "portal" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold">Parent Portal — Collection PIN &amp; Home Voice</h2>
                  <div>
                    <label htmlFor="pp-child" className="block text-xs font-medium mb-1">Select child</label>
                    <select id="pp-child" value={portalChildId} onChange={(e) => setPortalChildId(e.target.value)} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                      <option value="">Select child...</option>
                      {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                    </select>
                  </div>

                  {/* Collection PIN form: NEVER drafted. Managers only, as on the child profile. */}
                  {isManagerOrDsl && (
                    <form onSubmit={handlePortalRotatePin} className="border-t border-stone-200 pt-4 space-y-3">
                      <h3 className="text-sm font-semibold">Update 4-digit Collection PIN (no draft saving)</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          name="collection-pin"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]{4}"
                          maxLength={4}
                          autoComplete="one-time-code"
                          placeholder="New PIN"
                          value={portalPin1}
                          onChange={(e) => setPortalPin1(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                        <input
                          name="collection-pin"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]{4}"
                          maxLength={4}
                          autoComplete="one-time-code"
                          placeholder="Confirm PIN"
                          value={portalPin2}
                          onChange={(e) => setPortalPin2(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <button type="submit" disabled={!portalChildId} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50">
                        Update Collection PIN
                      </button>
                    </form>
                  )}

                  <form onSubmit={handleShareHomeVoice} className="border-t border-stone-200 pt-4 space-y-3">
                    <h3 className="text-sm font-semibold">Share Home Voice Note</h3>
                    <DraftBanner
                      hasDraft={portalVoiceDraft.hasDraft}
                      restoredFromDraft={portalVoiceDraft.restoredFromDraft}
                      lastSavedAt={portalVoiceDraft.lastSavedAt}
                      onClear={() => portalVoiceDraft.clearDraft({ text: "" })}
                    />
                    <textarea
                      rows={3}
                      placeholder="Share something your child enjoyed, tried, or said at home..."
                      value={portalVoice}
                      onChange={(e) => setPortalVoice(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                    />
                    <button type="submit" disabled={!portalChildId || portalVoiceBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50">
                      {portalVoiceBusy ? "Sharing..." : "Share Home Voice note"}
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Shared Home Voice Notes</h2>
                  {observations
                    .filter((o) => o.source_type === "parent")
                    .map((o) => {
                      const c = childrenRoster.find((x) => x.id === o.child_id);
                      return (
                        <div key={o.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"}</span>
                            <span className="text-stone-500">{formatDateTimeUK(o.created_at)}</span>
                          </div>
                          <p className="text-stone-700">{o.parent_carer_contribution || o.notice}</p>
                        </div>
                      );
                    })}
                </section>
              </div>
            )}

            {activeTab === "activities" && (
              <SuggestedActivities
                embedded={true}
                defaultContext="all"
                onStartObservation={(act) => {
                  const matchedArea = EYFS_AREAS.includes(act?.eyfsArea) ? act.eyfsArea : EYFS_AREAS[0];
                  setItmpForm({
                    ...itmpForm,
                    developmentalArea: matchedArea,
                    notice: `Activity: ${act?.title || "Suggested activity"} — ${act?.summary || ""}`.trim(),
                    respond: act?.settingTip || itmpForm.respond,
                  });
                  setActiveTab("itmp");
                  showToast("success", `Pre-filled ITMP observation from "${act?.title || "Activity"}". Choose a child to save.`);
                }}
                onShareToParent={(act) => {
                  const tip = act?.homeTip || act?.summary || "";
                  setMsgForm({
                    ...msgForm,
                    text: `Activity idea to try at home — ${act?.title || "Activity"}: ${tip}`.trim(),
                  });
                  setActiveTab("families");
                  showToast("success", `Pre-filled parent message with "${act?.title || "Activity"}". Choose a child to send.`);
                }}
              />
            )}

            {activeTab === "settings" && (
              <div className="space-y-6">
                <SettingsTab
                  settingInfo={settingInfo}
                  setSettingInfo={setSettingInfo}
                  rooms={rooms}
                  setRooms={setRooms}
                  profile={profile}
                  session={session}
                  supabaseUrl={supabaseUrl}
                  supabaseAnonKey={supabaseAnonKey}
                  onSessionTokenUpgraded={handleSessionTokenUpgraded}
                  onOpenPrivacyNotice={() => setShowPrivacyNotice(true)}
                  isManagerOrDsl={isManagerOrDsl}
                  enforceLeaderMfa={ENFORCE_LEADER_MFA}
                  supabaseFetch={supabaseFetch}
                  appendAudit={appendAudit}
                  showToast={showToast}
                  formatError={formatError}
                />
                <ExportsPanel
                  settingName={settingInfo?.name || "Sapling Nursery"}
                  childrenRoster={childrenRoster}
                  rooms={rooms}
                  childAttendance={childAttendance}
                  accidentReports={accidentReports}
                  medLogs={medLogs}
                  staffList={staffList}
                  invoices={invoices}
                  safeguardingRecords={safeguardingRecords}
                  isManagerOrDsl={isManagerOrDsl}
                  isSiteOwnerOrDsl={isSiteOwnerOrDsl}
                  appendAudit={appendAudit}
                  showToast={showToast}
                />
                <SupportAccessPanel
                  profile={profile}
                  isSiteOwnerOrDsl={isSiteOwnerOrDsl}
                  supabaseFetch={supabaseFetch}
                  showToast={showToast}
                  formatError={formatError}
                />
              </div>
            )}
          </ErrorBoundary>
        )}
      </main>

      {/* SIGN-OUT MODAL (PIN NEVER drafted) */}
      {signOutChild && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-semibold mb-1">
              Sign out {signOutChild.first_name} {signOutChild.last_name}
            </h2>
            <form onSubmit={handleConfirmSignOut} className="space-y-4 mt-3">
              <div>
                <label htmlFor="so-collector" className="block text-xs font-medium mb-1">Authorised collector *</label>
                <select
                  id="so-collector"
                  required
                  value={signOutCollector}
                  onChange={(e) => setSignOutCollector(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                >
                  {[
                    ...(Array.isArray(signOutChild.authorised_collectors) ? signOutChild.authorised_collectors : []),
                    ...(signOutChild.guardian_name ? [signOutChild.guardian_name] : []),
                  ]
                    .filter((v, i, a) => v && a.indexOf(v) === i)
                    .map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  <option value="__other__">Other (not on authorised list — manager override required)</option>
                </select>
              </div>

              {signOutCollector === "__other__" && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2.5">
                  <input
                    required
                    placeholder="Full name of collector *"
                    value={signOutCustomCollector}
                    onChange={(e) => setSignOutCustomCollector(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <label className="flex items-center gap-2 text-xs font-medium text-red-950">
                    <input
                      type="checkbox"
                      checked={signOutPhotoIdChecked}
                      onChange={(e) => setSignOutPhotoIdChecked(e.target.checked)}
                    />
                    Photo ID checked and parent verbally confirmed
                  </label>
                </div>
              )}

              {!(signOutNoPinMode || signOutCollector === "__other__") ? (
                <div>
                  <label htmlFor="so-pin" className="block text-xs font-medium mb-1">4-digit Collection PIN *</label>
                  <input
                    id="so-pin"
                    name="collection-pin"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    autoComplete="one-time-code"
                    value={signOutPin}
                    onChange={(e) => setSignOutPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className="pin-masked w-36 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="so-reason" className="block text-xs font-medium mb-1">Override reason (min 10 chars) *</label>
                  <textarea
                    id="so-reason"
                    rows={2}
                    value={signOutReason}
                    onChange={(e) => setSignOutReason(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm"
                  />
                </div>
              )}

              {isManagerOrDsl && signOutCollector !== "__other__" && (
                <button
                  type="button"
                  onClick={() => {
                    setSignOutNoPinMode((v) => !v);
                    setSignOutError("");
                  }}
                  className="text-xs font-medium text-[#0B5D44] underline"
                >
                  {signOutNoPinMode ? "Use 4-digit PIN instead" : "Release without PIN (manager/DSL)"}
                </button>
              )}

              {signOutError && <p className="text-sm text-red-700">{signOutError}</p>}

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSignOutChild(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    signOutBusy ||
                    ((signOutNoPinMode || signOutCollector === "__other__") && signOutReason.trim().length < 10)
                  }
                  className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                >
                  {signOutBusy ? "Confirming..." : "Confirm sign out"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {profileChild && (
        <ErrorBoundary
          key={profileChild.id}
          sectionName="the child profile"
          onError={() => {
            setProfileChild(null);
            showToast("error", "The child profile could not be opened. Nothing was changed. Tell your manager.");
          }}
        >
        <ChildProfileModal
          child={profileChild}
          rooms={rooms}
          staffOptions={floorPfaList.length > 0 ? floorPfaList : staffList.filter((s) => !s.archived)}
          isSignedIn={Boolean(openChildAttMap[profileChild.id])}
          childAttendance={childAttendance}
          medConsents={medConsents}
          medLogs={medLogs}
          accidentReports={accidentReports}
          sleepLogs={sleepLogs}
          sleepChecks={sleepChecks}
          sleepCheckIntervalMin={sleepCheckIntervalMin}
          observations={observations}
          ilpPlans={ilpPlans}
          twoYearChecks={twoYearChecks}
          safeguardingRecords={safeguardingRecords}
          isManagerOrDsl={isManagerOrDsl}
          isSiteOwnerOrDsl={isSiteOwnerOrDsl}
          editChildForm={editChildForm}
          setEditChildForm={setEditChildForm}
          editChildBusy={editChildBusy}
          onUpdateChild={handleUpdateChild}
          onArchiveChild={handleArchiveChild}
          newPin1={newPin1}
          setNewPin1={setNewPin1}
          newPin2={newPin2}
          setNewPin2={setNewPin2}
          pinError={pinError}
          pinBusy={pinBusy}
          onResetPin={handleResetPin}
          onClose={() => setProfileChild(null)}
        />
        </ErrorBoundary>
      )}

      {selectedApdr && apdrEditForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold">APDR Cycle ({selectedApdr.apdr_stage})</h2>
              <button type="button" onClick={() => setSelectedApdr(null)} className="text-sm text-stone-500 px-2 py-1">Close</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {APDR_STAGES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={apdrEditBusy || selectedApdr.apdr_stage === st}
                  onClick={() => handleUpdateApdr(null, st)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium ${
                    selectedApdr.apdr_stage === st ? "bg-[#0B5D44] text-white" : "bg-white border border-stone-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <form onSubmit={handleUpdateApdr} className="space-y-3">
              {APDR_EDIT_FIELDS.map(([key, label, kind, required]) => (
                <EditField key={key} id={`apdr-edit-${key}`} label={label} kind={kind} required={required} value={apdrEditForm[key]} onChange={(v) => setApdrEditForm({ ...apdrEditForm, [key]: v })} />
              ))}
              <HistoryList items={selectedApdr.history} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedApdr(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Close</button>
                <button type="submit" disabled={apdrEditBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTyc && tycEditForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold">Two-Year Check</h2>
              <button type="button" onClick={() => setSelectedTyc(null)} className="text-sm text-stone-500 px-2 py-1">Close</button>
            </div>
            <form onSubmit={handleUpdateTwoYearCheck} className="space-y-3">
              {TYC_EDIT_FIELDS.map(([key, label, kind, required]) => (
                <EditField key={key} id={`tyc-edit-${key}`} label={label} kind={kind} required={required} value={tycEditForm[key]} onChange={(v) => setTycEditForm({ ...tycEditForm, [key]: v })} />
              ))}
              <div>
                <label htmlFor="tyc-edit-linked" className="block text-xs font-medium mb-1">Linked SEND plan</label>
                <select id="tyc-edit-linked" value={tycEditForm.linkedApdrId} onChange={(e) => setTycEditForm({ ...tycEditForm, linkedApdrId: e.target.value })} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
                  <option value="">None</option>
                  {ilpPlans
                    .filter((p) => p.child_id === selectedTyc.child_id)
                    .map((p) => <option key={p.id} value={p.id}>{p.area_of_need} ({p.apdr_stage})</option>)}
                </select>
              </div>
              <HistoryList items={selectedTyc.history} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedTyc(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Close</button>
                <button type="submit" disabled={tycEditBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {rollCallStartModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <h2 className="text-base font-semibold text-[#B42318]">Start Fire Roll Call</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button type="button" onClick={() => handleStartRollCall(true)} className="min-h-[48px] px-4 rounded-xl border-2 border-stone-300 bg-white text-stone-900 text-sm font-semibold">
                Fire Drill
              </button>
              <button type="button" onClick={() => handleStartRollCall(false)} className="min-h-[48px] px-4 rounded-xl bg-[#B42318] text-white text-sm font-semibold">
                REAL Emergency
              </button>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setRollCallStartModal(false)} className="text-sm text-stone-500 px-3 py-2">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {rollCallEndConfirm && activeRollCall && (() => {
        const unaccounted = getUnaccountedSummary(
          rollCallEntries,
          rollCallStaff,
          rollCallVisitors,
          childrenRoster
        );
        return (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
              <h2 className="text-base font-semibold text-[#B42318]">
                {unaccounted.children.length > 0
                  ? "Children still unaccounted for!"
                  : "People still unaccounted for!"}
              </h2>
              {unaccounted.children.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-stone-700 mb-1">
                    Unaccounted children ({unaccounted.children.length})
                  </p>
                  <ul className="list-disc pl-5 text-sm text-stone-800">
                    {unaccounted.children.map((c) => (
                      <li key={c.id}>{c.name}</li>
                    ))}
                  </ul>
                </div>
              )}
              {unaccounted.staff.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-stone-700 mb-1">
                    Unaccounted staff ({unaccounted.staff.length})
                  </p>
                  <ul className="list-disc pl-5 text-sm text-stone-800">
                    {unaccounted.staff.map((s) => (
                      <li key={s.id}>{s.name}</li>
                    ))}
                  </ul>
                </div>
              )}
              {unaccounted.visitors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-stone-700 mb-1">
                    Unaccounted visitors ({unaccounted.visitors.length})
                  </p>
                  <ul className="list-disc pl-5 text-sm text-stone-800">
                    {unaccounted.visitors.map((v) => (
                      <li key={v.id}>{v.name}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="space-y-1">
                <label htmlFor="rollcall-early-end-reason" className="block text-xs font-medium text-stone-800">
                  Reason for ending early *
                </label>
                <textarea
                  id="rollcall-early-end-reason"
                  rows={2}
                  required
                  value={rollCallEarlyEndReason}
                  onChange={(e) => {
                    setRollCallEarlyEndReason(e.target.value);
                    if (rollCallEarlyEndError) setRollCallEarlyEndError("");
                  }}
                  placeholder="Explain why the roll call is ending with people unaccounted for..."
                  className="w-full rounded-lg border border-stone-300 p-2 text-sm"
                />
                {rollCallEarlyEndError && (
                  <p className="text-xs font-medium text-[#B42318]">{rollCallEarlyEndError}</p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRollCallEndConfirm(false);
                    setRollCallEarlyEndError("");
                  }}
                  className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm"
                >
                  Return
                </button>
                <button
                  type="button"
                  onClick={() => handleEndRollCall(true)}
                  className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium"
                >
                  End anyway
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {staffSignOutConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <h2 className="text-base font-semibold text-[#B42318]">Confirm leaving room unstaffed</h2>
            <p className="text-sm text-stone-700">
              Signing out <strong>{staffSignOutConfirm.staffName}</strong> leaves{" "}
              <strong>{staffSignOutConfirm.roomName}</strong> with{" "}
              {plural(staffSignOutConfirm.childrenCount, "child", "children")} and no staff who count
              towards the ratio.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStaffSignOutConfirm(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Cancel</button>
              <button type="button" onClick={() => handleStaffSignOut(staffSignOutConfirm.attRow, staffSignOutConfirm.staffName, true)} className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium">
                Sign out anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <AlertsCentreModal
        open={showAlertsCentre}
        onClose={() => setShowAlertsCentre(false)}
        alerts={liveSettingAlerts}
        emailOutbox={emailOutbox}
        settingInfo={settingInfo}
        profile={profile}
        sessionEmail={session?.email || ""}
        isManagerOrDsl={isManagerOrDsl}
        supabaseFetch={supabaseFetch}
        onRefreshAlerts={refreshAlertsAndOutbox}
        onSettingUpdated={(updated) => setSettingInfo((prev) => ({ ...(prev || {}), ...updated }))}
        showToast={showToast}
        formatError={formatError}
      />
      {showPrivacyNotice && <PrivacyNoticeModal onClose={() => setShowPrivacyNotice(false)} />}
      {toastView}
    </div>
  );
}
