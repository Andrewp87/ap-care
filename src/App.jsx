import React, { useEffect, useMemo, useRef, useState } from "react";

// ============================================================================
// AP Care — Complete Single-File Production Build (Round 3 Aligned)
// - Real Supabase REST + Auth + RPC integration (no demo flash in production)
// - Schema-aligned to live DB: scr_entries.staff_name,
//   medication_consents.prescriber_type, accident_reports.accident_date /
//   accident_time / parent_informed_at
// - P2 Chrome auto-fill guards on PIN, search, and phone inputs
// - P3 Staff load error/empty states, blank default due times, (n/10) hint
// ============================================================================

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
  "allergies",
  "authorised_collectors",
  "guardian_name",
  "guardian_phone",
  "archived",
  "created_at",
].join(",");

const AGE_BAND_LABELS = {
  under2: "Under 2s",
  age2: "2-year-olds",
  age3plus: "3–4 years",
};

// Shared canonical area constants (EYFS 2026 & SEND Code of Practice, aligned to DB CHECK constraints)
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
  return Math.max(0, months);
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
  // Ground Rule #4: Show real DB/PostgREST error for site_owner & manager/DSL roles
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

export default function App() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();
  const hasLiveEnv = Boolean(supabaseUrl && supabaseAnonKey);

  // Auth & Session
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Navigation & Global UI
  const [activeTab, setActiveTab] = useState("floor");
  const [searchQuery, setSearchQuery] = useState("");
  const [initialLoading, setInitialLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Core Tenant State (empty in prod until loaded from Supabase)
  const [settingInfo, setSettingInfo] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [staffLoadError, setStaffLoadError] = useState("");
  const [childAttendance, setChildAttendance] = useState([]);
  const [staffAttendance, setStaffAttendance] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [sleepChecks, setSleepChecks] = useState([]);
  const [medConsents, setMedConsents] = useState([]);
  const [medLogs, setMedLogs] = useState([]);
  const [accidentReports, setAccidentReports] = useState([]);

  // Active Roll Call & Safer Sleep
  const [activeRollCall, setActiveRollCall] = useState(null);
  const [rollCallEntries, setRollCallEntries] = useState([]);
  const [sleepCheckTarget, setSleepCheckTarget] = useState(null);
  const [sleepCheckForm, setSleepCheckForm] = useState({
    position: "Back",
    breathingNormal: true,
    adultInRoomConfirmed: false,
    cotEmptyConfirmed: false,
    notes: "",
  });
  const [sleepStartChildId, setSleepStartChildId] = useState("");
  const [sleepStartCot, setSleepStartCot] = useState("");

  // Full Prototype Multi-Tab Data (ITMP, APDR, Two-Year Check, DSL/SCR, Billing, Messages)
  const [observations, setObservations] = useState([]);
  const [ilpPlans, setIlpPlans] = useState([]);
  const [twoYearChecks, setTwoYearChecks] = useState([]);
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Priority 1B Detail / Edit Modals & Expanders
  const [selectedApdr, setSelectedApdr] = useState(null);
  const [apdrEditForm, setApdrEditForm] = useState(null);
  const [apdrEditBusy, setApdrEditBusy] = useState(false);
  const [selectedTyc, setSelectedTyc] = useState(null);
  const [tycEditForm, setTycEditForm] = useState(null);
  const [tycEditBusy, setTycEditBusy] = useState(false);
  const [expandedSleepId, setExpandedSleepId] = useState(null);

  // Layer 1 ITMP Form
  const [itmpForm, setItmpForm] = useState({
    childId: "",
    developmentalArea: EYFS_AREAS[0],
    notice: "",
    recognise: "",
    respond: "",
    reflect: "",
    flagForDiscussion: false,
    barrierNote: "",
    linkedIlpId: "",
  });
  const [itmpBusy, setItmpBusy] = useState(false);

  // Layer 2 APDR Form (aligned to ilp_plans NOT NULL columns)
  const [apdrForm, setApdrForm] = useState({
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
  });
  const [apdrBusy, setApdrBusy] = useState(false);

  // Layer 3 Two-Year Check Form (extended to match full two_year_checks schema)
  const [tycForm, setTycForm] = useState({
    childId: "",
    completedDate: ukTodayISO(),
    clSummary: "",
    pdSummary: "",
    psedSummary: "",
    parentVoice: "",
    areasLessThanExpected: "",
    delayConcerns: "",
    plannedStrategies: "",
    healthVisitorDate: "",
    linkedApdrId: "",
  });
  const [tycBusy, setTycBusy] = useState(false);

  // Safeguarding Vault Form (Manager/DSL — aligned to safeguarding_records)
  const [sgForm, setSgForm] = useState({
    childId: "",
    incidentDate: ukTodayISO(),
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
  });
  const [sgBusy, setSgBusy] = useState(false);

  // Family Messaging & Parent Portal Forms
  const [msgForm, setMsgForm] = useState({ childId: "", text: "" });
  const [msgBusy, setMsgBusy] = useState(false);
  const [portalChildId, setPortalChildId] = useState("");
  const [portalPin1, setPortalPin1] = useState("");
  const [portalPin2, setPortalPin2] = useState("");
  const [portalVoice, setPortalVoice] = useState("");
  const [portalVoiceBusy, setPortalVoiceBusy] = useState(false);

  // Fixed-position Layout-Safe Toast
  const [toast, setToast] = useState(null); // { tone: 'success'|'error', message: string }
  const toastTimerRef = useRef(null);

  const showToast = (tone, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ tone, message });
    if (tone === "success") {
      toastTimerRef.current = setTimeout(() => setToast(null), 4000);
    }
  };

  // Sign-out Modal / Release without PIN State
  const [signOutChild, setSignOutChild] = useState(null);
  const [signOutCollector, setSignOutCollector] = useState("");
  const [signOutPin, setSignOutPin] = useState("");
  const [signOutNoPinMode, setSignOutNoPinMode] = useState(false);
  const [signOutReason, setSignOutReason] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [signOutBusy, setSignOutBusy] = useState(false);

  // Child Profile & PIN Reset Modal
  const [profileChild, setProfileChild] = useState(null);
  const [newPin1, setNewPin1] = useState("");
  const [newPin2, setNewPin2] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinBusy, setPinBusy] = useState(false);

  // Enrol Child Form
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
  const [enrolError, setEnrolError] = useState("");
  const [enrolBusy, setEnrolBusy] = useState(false);

  // Medication Consent Form (blank default dueTimes per Round 3 P3)
  const [marConsentForm, setMarConsentForm] = useState({
    childId: "",
    medicineName: "",
    doseAmount: "",
    doseUnit: "ml",
    minIntervalHours: "",
    doseTimes: "",
    isPrescribed: false,
    prescriberRole: "Doctor",
    validFrom: ukTodayISO(),
    validTo: "",
    signedByParent: "",
  });
  const [marConsentError, setMarConsentError] = useState("");
  const [marConsentBusy, setMarConsentBusy] = useState(false);

  // Record Dose Form
  const [marDoseForm, setMarDoseForm] = useState({
    consentId: "",
    doseAmount: "",
    doseUnit: "ml",
    timeGiven: ukTimeNow(),
    witnessedBy: "",
  });
  const [marDoseError, setMarDoseError] = useState("");
  const [marDoseBusy, setMarDoseBusy] = useState(false);

  // Accident Report Form (EYFS aligned)
  const [accForm, setAccForm] = useState({
    childId: "",
    date: ukTodayISO(),
    accidentTime: ukTimeNow(),
    location: "Main Room",
    injurySummary: "",
    firstAidGiven: "",
    parentInformedDate: ukTodayISO(),
    parentInformedTime: ukTimeNow(),
    parentInformedBy: "",
  });
  const [accError, setAccError] = useState("");
  const [accBusy, setAccBusy] = useState(false);

  // Role Helper
  const isManagerOrDsl = useMemo(() => {
    const r = String(profile?.role || "").toLowerCase();
    return r === "setting_manager_dsl" || r === "site_owner" || r === "manager";
  }, [profile]);

  const formatError = (err) => friendlyErrorMessage(err, profile?.role);

  // Low-level REST helper
  const supabaseFetch = async (path, options = {}, tokenOverride) => {
    if (!hasLiveEnv) {
      throw new Error("Supabase environment variables are not configured.");
    }
    const token = tokenOverride || session?.accessToken;
    const headers = {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };
    const res = await fetch(`${supabaseUrl}${path}`, { ...options, headers });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      const err = new Error(`HTTP ${res.status}: ${text || res.statusText}`);
      err.status = res.status;
      err.body = text;
      throw err;
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return res.json();
    }
    return null;
  };

  // Audit Log writer (uses live audit_logs columns)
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
          legal_basis: "EYFS Statutory Framework",
          integrity_hash: `h-${Date.now().toString(36)}`,
        }),
      });
    } catch (e) {
      console.error("Audit log failed:", e);
    }
  };

  // Load Tenant Data from Live Supabase
  const loadTenantData = async (activeSession = session, activeProfile = profile) => {
    if (!hasLiveEnv || !activeSession?.accessToken || !activeProfile?.setting_id) {
      setInitialLoading(false);
      return;
    }
    const settingId = activeProfile.setting_id;
    const tok = activeSession.accessToken;
    setSyncing(true);
    try {
      const [
        settingsRows,
        roomRows,
        childRows,
        cAttRows,
        sAttRows,
        sleepRows,
        sleepCheckRows,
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
        supabaseFetch(`/rest/v1/settings?id=eq.${settingId}&select=id,name,regulator_urn`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/rooms?setting_id=eq.${settingId}&order=created_at.asc`, {}, tok).catch(() => []),
        supabaseFetch(
          `/rest/v1/children?setting_id=eq.${settingId}&archived=eq.false&select=${CHILDREN_SAFE_SELECT}&order=first_name.asc`,
          {},
          tok
        ).catch(() => []),
        supabaseFetch(`/rest/v1/child_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/staff_attendance?setting_id=eq.${settingId}&order=signed_in_at.desc&limit=200`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/sleep_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/sleep_checks?setting_id=eq.${settingId}&order=checked_at.desc&limit=200`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/medication_consents?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/medication_logs?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/accident_reports?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/child_observations?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/ilp_plans?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/two_year_checks?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/safeguarding_records?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/invoices?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
        supabaseFetch(`/rest/v1/messages?setting_id=eq.${settingId}&order=created_at.desc&limit=100`, {}, tok).catch(() => []),
      ]);

      // Fetch SCR staff separately using verified column `staff_name`
      try {
        const scrRows = await supabaseFetch(
          `/rest/v1/scr_entries?setting_id=eq.${settingId}&order=staff_name.asc`,
          {},
          tok
        );
        setStaffList(Array.isArray(scrRows) ? scrRows : []);
        setStaffLoadError("");
      } catch (e) {
        console.error("Failed to load scr_entries:", e);
        setStaffList([]);
        setStaffLoadError("Couldn't load staff – tap Sync to retry.");
      }

      if (Array.isArray(settingsRows) && settingsRows[0]) setSettingInfo(settingsRows[0]);
      setRooms(Array.isArray(roomRows) ? roomRows : []);
      setChildrenRoster(Array.isArray(childRows) ? childRows : []);
      setChildAttendance(Array.isArray(cAttRows) ? cAttRows : []);
      setStaffAttendance(Array.isArray(sAttRows) ? sAttRows : []);
      setSleepLogs(Array.isArray(sleepRows) ? sleepRows : []);
      setSleepChecks(Array.isArray(sleepCheckRows) ? sleepCheckRows : []);
      setMedConsents(Array.isArray(consentRows) ? consentRows : []);
      setMedLogs(Array.isArray(medLogRows) ? medLogRows : []);
      setAccidentReports(Array.isArray(accRows) ? accRows : []);
      setObservations(Array.isArray(obsRows) ? obsRows : []);
      setIlpPlans(Array.isArray(ilpRows) ? ilpRows : []);
      setTwoYearChecks(Array.isArray(tycRows) ? tycRows : []);
      setSafeguardingRecords(Array.isArray(sgRows) ? sgRows : []);
      setInvoices(Array.isArray(invRows) ? invRows : []);
      setMessages(Array.isArray(msgRows) ? msgRows : []);

      // Load Audit Log only for site_owner and setting_manager_dsl (also enforced by RLS)
      const roleLower = String(activeProfile.role || "").toLowerCase();
      if (roleLower === "site_owner" || roleLower === "setting_manager_dsl") {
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
    } catch (e) {
      console.error("Tenant hydration failed:", e);
      showToast("error", formatError(e));
    } finally {
      setSyncing(false);
      setInitialLoading(false);
    }
  };

  // Sign In Handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!hasLiveEnv) {
      setAuthError("Live Supabase environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) are not configured for this environment.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: supabaseAnonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: authEmail.trim(), password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error_description || data.msg || "Invalid email or password.");
        return;
      }
      const nextSession = {
        accessToken: data.access_token,
        userId: data.user?.id,
        email: data.user?.email,
      };
      const profileRows = await supabaseFetch(
        `/rest/v1/profiles?id=eq.${nextSession.userId}&select=id,setting_id,full_name,role`,
        {},
        nextSession.accessToken
      );
      const nextProfile = Array.isArray(profileRows) ? profileRows[0] : null;
      if (!nextProfile?.setting_id) {
        setAuthError("No setting is assigned to this account.");
        return;
      }
      setSession(nextSession);
      setProfile(nextProfile);
      setInitialLoading(true);
      await loadTenantData(nextSession, nextProfile);
    } catch (err) {
      console.error("Login error:", err);
      setAuthError(friendlyErrorMessage(err));
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign Out / Lock
  const handleLock = async () => {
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
      setSession(null);
      setProfile(null);
      setSettingInfo(null);
      setRooms([]);
      setChildrenRoster([]);
      setStaffList([]);
      setChildAttendance([]);
      setStaffAttendance([]);
      setAuthPassword("");
    }
  };

  // Derived Floor Metrics (consistent from live state)
  const openChildAttMap = useMemo(() => {
    const map = {};
    for (const row of childAttendance) {
      if (!row.signed_out_at && !map[row.child_id]) {
        map[row.child_id] = row;
      }
    }
    return map;
  }, [childAttendance]);

  const openStaffAttList = useMemo(
    () => staffAttendance.filter((r) => !r.signed_out_at),
    [staffAttendance]
  );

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
        return a && a !== "none" && a !== "none recorded";
      }).length,
    [childrenRoster, openChildAttMap]
  );

  // Child Sign-In
  const handleChildSignIn = async (child) => {
    if (!child.room_id) {
      showToast("error", "Assign a room to this child before signing them in.");
      return;
    }
    try {
      const created = await supabaseFetch("/rest/v1/child_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: child.id,
          room_id: child.room_id,
          signed_in_by: profile.id,
        }),
      });
      if (Array.isArray(created) && created[0]) {
        setChildAttendance((prev) => [created[0], ...prev]);
      }
      await appendAudit("Attendance", `Signed in ${child.first_name} ${child.last_name}`);
      showToast("success", `${child.first_name} signed in.`);
    } catch (e) {
      console.error("Sign in child error:", e);
      showToast("error", formatError(e));
    }
  };

  // Confirm Child Sign-Out (PIN or Manager Release without PIN)
  const handleConfirmSignOut = async (e) => {
    e.preventDefault();
    if (!signOutChild) return;
    setSignOutError("");
    const openRow = openChildAttMap[signOutChild.id];
    if (!openRow) {
      setSignOutError("No open sign-in record found for this child.");
      return;
    }
    if (!signOutCollector.trim()) {
      setSignOutError("Please select or enter an authorised collector.");
      return;
    }

    if (signOutNoPinMode) {
      if (signOutReason.trim().length < 10) {
        setSignOutError("Please enter a reason of at least 10 characters.");
        return;
      }
    } else if (!/^\d{4}$/.test(signOutPin)) {
      setSignOutError("Collection PIN must be exactly 4 digits.");
      return;
    }

    setSignOutBusy(true);
    try {
      if (!signOutNoPinMode) {
        const rpcRes = await supabaseFetch("/rest/v1/rpc/verify_child_collection_pin", {
          method: "POST",
          body: JSON.stringify({ p_child_id: signOutChild.id, p_pin: signOutPin }),
        });
        if (!rpcRes?.ok) {
          setSignOutError(rpcRes?.reason || "Incorrect 4-digit Collection PIN.");
          return;
        }
      }

      const nowIso = new Date().toISOString();
      await supabaseFetch(`/rest/v1/child_attendance?id=eq.${openRow.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          signed_out_at: nowIso,
          signed_out_by: profile.id,
          collected_by: signOutCollector.trim(),
        }),
      });

      setChildAttendance((prev) =>
        prev.map((r) =>
          r.id === openRow.id
            ? { ...r, signed_out_at: nowIso, collected_by: signOutCollector.trim() }
            : r
        )
      );

      await appendAudit(
        "Attendance",
        signOutNoPinMode
          ? `Released ${signOutChild.first_name} ${signOutChild.last_name} WITHOUT PIN to ${signOutCollector.trim()}. Reason: ${signOutReason.trim()}`
          : `Signed out ${signOutChild.first_name} ${signOutChild.last_name} to ${signOutCollector.trim()}`
      );

      showToast("success", `${signOutChild.first_name} signed out.`);
      setSignOutChild(null);
      setSignOutPin("");
      setSignOutReason("");
      setSignOutCollector("");
      setSignOutNoPinMode(false);
    } catch (err) {
      console.error("Sign out error:", err);
      setSignOutError(formatError(err));
    } finally {
      setSignOutBusy(false);
    }
  };

  // Manager/DSL Set or Reset Child PIN
  const handleResetPin = async (e) => {
    e.preventDefault();
    if (!profileChild) return;
    setPinError("");
    if (!/^\d{4}$/.test(newPin1)) {
      setPinError("PIN must be exactly 4 digits.");
      return;
    }
    if (newPin1 !== newPin2) {
      setPinError("The two PIN entries do not match.");
      return;
    }
    setPinBusy(true);
    try {
      await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
        method: "POST",
        body: JSON.stringify({ p_child_id: profileChild.id, p_pin: newPin1 }),
      });
      await appendAudit("Security", `Reset Collection PIN for ${profileChild.first_name} ${profileChild.last_name}`);
      showToast("success", "Collection PIN updated.");
      setNewPin1("");
      setNewPin2("");
      setProfileChild(null);
    } catch (err) {
      console.error("PIN reset failed:", err);
      setPinError(formatError(err));
    } finally {
      setPinBusy(false);
    }
  };

  // Enrol Child
  const handleEnrolChild = async (e) => {
    e.preventDefault();
    setEnrolError("");
    if (!enrolForm.firstName.trim() || !enrolForm.lastName.trim() || !enrolForm.dob || !enrolForm.roomId) {
      setEnrolError("Please complete first name, last name, date of birth, and room.");
      return;
    }
    if (enrolForm.initialPin && !/^\d{4}$/.test(enrolForm.initialPin)) {
      setEnrolError("Initial PIN must be exactly 4 digits.");
      return;
    }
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
          allergies: enrolForm.allergies.trim() || "None recorded",
          guardian_name: enrolForm.guardianName.trim() || null,
          guardian_phone: enrolForm.guardianPhone.trim() || null,
          authorised_collectors: enrolForm.guardianName.trim() ? [enrolForm.guardianName.trim()] : [],
        }),
      });
      const childRow = Array.isArray(created) ? created[0] : null;
      if (childRow && enrolForm.initialPin) {
        await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
          method: "POST",
          body: JSON.stringify({ p_child_id: childRow.id, p_pin: enrolForm.initialPin }),
        });
      }
      if (childRow) {
        setChildrenRoster((prev) => [...prev, childRow]);
      }
      setEnrolForm({
        firstName: "",
        lastName: "",
        dob: "",
        roomId: "",
        allergies: "",
        guardianName: "",
        guardianPhone: "",
        initialPin: "",
      });
      showToast("success", "Child enrolled.");
    } catch (err) {
      console.error("Enrol failed:", err);
      setEnrolError(formatError(err));
    } finally {
      setEnrolBusy(false);
    }
  };

  // Save Medication Consent (aligned to `prescriber_type`)
  const handleSaveConsent = async (e) => {
    e.preventDefault();
    setMarConsentError("");
    const amt = Number(marConsentForm.doseAmount);
    if (!marConsentForm.childId || !marConsentForm.medicineName.trim() || !amt || amt <= 0 || !marConsentForm.signedByParent.trim()) {
      setMarConsentError("Please complete child, medicine name, numeric dose, and parent signature.");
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
      setMarConsentForm({
        childId: "",
        medicineName: "",
        doseAmount: "",
        doseUnit: "ml",
        minIntervalHours: "",
        doseTimes: "",
        isPrescribed: false,
        prescriberRole: "Doctor",
        validFrom: ukTodayISO(),
        validTo: "",
        signedByParent: "",
      });
      showToast("success", "Medication consent saved.");
    } catch (err) {
      console.error("Consent save failed:", err);
      setMarConsentError(formatError(err));
    } finally {
      setMarConsentBusy(false);
    }
  };

  // Record Medication Dose (blocks overdose / unit mismatch)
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
    const child = childrenRoster.find((c) => c.id === consent.child_id);
    setMarDoseBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/medication_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: consent.child_id,
          child_label: child ? `${child.first_name} ${child.last_name}` : "Child",
          consent_id: consent.id,
          medication_name: consent.medicine_name,
          medicine_name: consent.medicine_name,
          dosage: `${amt} ${marDoseForm.doseUnit}`,
          dose_given: `${amt} ${marDoseForm.doseUnit}`,
          dose_amount: amt,
          dose_unit: marDoseForm.doseUnit,
          time_given: marDoseForm.timeGiven,
          administered_by: profile.full_name || "Staff",
          witnessed_by: marDoseForm.witnessedBy.trim() || null,
        }),
      });
      if (Array.isArray(created) && created[0]) setMedLogs((prev) => [created[0], ...prev]);
      showToast("success", "Medication dose recorded.");
      setMarDoseForm({ consentId: "", doseAmount: "", doseUnit: "ml", timeGiven: ukTimeNow(), witnessedBy: "" });
    } catch (err) {
      console.error("Dose save failed:", err);
      setMarDoseError(formatError(err));
    } finally {
      setMarDoseBusy(false);
    }
  };

  // Save Accident Report (aligned to `accident_date`, `accident_time`, `parent_informed_at`)
  const handleSaveAccident = async (e) => {
    e.preventDefault();
    setAccError("");
    if (!accForm.childId || !accForm.injurySummary.trim() || !accForm.firstAidGiven.trim() || !accForm.parentInformedBy.trim()) {
      setAccError("Please complete child, what happened, first aid given, and who informed the parent.");
      return;
    }
    const child = childrenRoster.find((c) => c.id === accForm.childId);
    setAccBusy(true);
    try {
      const parentDetails = `${accForm.parentInformedDate} ${accForm.parentInformedTime} by ${accForm.parentInformedBy.trim()}`;
      const created = await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: accForm.childId,
          child_label: child ? `${child.first_name} ${child.last_name}` : "Child",
          date: accForm.date,
          accident_date: accForm.date,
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
          parent_informed_at: `${accForm.parentInformedDate}T${accForm.parentInformedTime.trim()}`,
          parent_informed_by: accForm.parentInformedBy.trim(),
          parent_notified_details: parentDetails,
          staff_name: profile.full_name || "Staff",
        }),
      });
      if (Array.isArray(created) && created[0]) setAccidentReports((prev) => [created[0], ...prev]);
      showToast("success", "Accident report saved.");
      setAccForm({
        childId: "",
        date: ukTodayISO(),
        accidentTime: ukTimeNow(),
        location: "Main Room",
        injurySummary: "",
        firstAidGiven: "",
        parentInformedDate: ukTodayISO(),
        parentInformedTime: ukTimeNow(),
        parentInformedBy: "",
      });
    } catch (err) {
      console.error("Accident save failed:", err);
      setAccError(formatError(err));
    } finally {
      setAccBusy(false);
    }
  };

  // Sign Staff In
  const handleStaffSignIn = async (staff, roomId) => {
    if (!roomId) return;
    try {
      const created = await supabaseFetch("/rest/v1/staff_attendance", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          staff_id: staff.id,
          room_id: roomId,
        }),
      });
      if (Array.isArray(created) && created[0]) setStaffAttendance((prev) => [created[0], ...prev]);
      await appendAudit("Staff Attendance", `Signed in ${staff.staff_name}`);
      showToast("success", `${staff.staff_name} signed in.`);
    } catch (e) {
      console.error("Staff sign in failed:", e);
      showToast("error", formatError(e));
    }
  };

  // Sign Staff Out
  const handleStaffSignOut = async (attRow, staffName) => {
    try {
      const nowIso = new Date().toISOString();
      await supabaseFetch(`/rest/v1/staff_attendance?id=eq.${attRow.id}`, {
        method: "PATCH",
        body: JSON.stringify({ signed_out_at: nowIso }),
      });
      setStaffAttendance((prev) =>
        prev.map((r) => (r.id === attRow.id ? { ...r, signed_out_at: nowIso } : r))
      );
      showToast("success", `${staffName} signed out.`);
    } catch (e) {
      console.error("Staff sign out failed:", e);
      showToast("error", formatError(e));
    }
  };

  // Start / End Fire Roll Call
  const handleStartRollCall = async () => {
    try {
      const created = await supabaseFetch("/rest/v1/roll_calls", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          started_by: profile.id,
          is_drill: true,
        }),
      });
      const rc = Array.isArray(created) ? created[0] : null;
      if (rc) {
        const signedInIds = Object.keys(openChildAttMap);
        const entriesPayload = signedInIds.map((cid) => ({ roll_call_id: rc.id, child_id: cid }));
        if (entriesPayload.length > 0) {
          await supabaseFetch("/rest/v1/roll_call_entries", {
            method: "POST",
            body: JSON.stringify(entriesPayload),
          });
        }
        setActiveRollCall(rc);
        setRollCallEntries(entriesPayload.map((e) => ({ ...e, accounted_at: null })));
        await appendAudit("Safety", `Started fire roll call (${signedInIds.length} children signed in)`);
        showToast("success", "Fire roll call started.");
      }
    } catch (e) {
      console.error("Start roll call failed:", e);
      showToast("error", formatError(e));
    }
  };

  const handleToggleRollCallChild = async (childId) => {
    if (!activeRollCall) return;
    const existing = rollCallEntries.find((e) => e.child_id === childId);
    const nextAccountedAt = existing?.accounted_at ? null : new Date().toISOString();
    try {
      await supabaseFetch(
        `/rest/v1/roll_call_entries?roll_call_id=eq.${activeRollCall.id}&child_id=eq.${childId}`,
        { method: "PATCH", body: JSON.stringify({ accounted_at: nextAccountedAt }) }
      );
      setRollCallEntries((prev) =>
        prev.map((e) => (e.child_id === childId ? { ...e, accounted_at: nextAccountedAt } : e))
      );
    } catch (e) {
      console.error("Roll call toggle failed:", e);
      showToast("error", formatError(e));
    }
  };

  const handleEndRollCall = async () => {
    if (!activeRollCall) return;
    try {
      await supabaseFetch(`/rest/v1/roll_calls?id=eq.${activeRollCall.id}`, {
        method: "PATCH",
        body: JSON.stringify({ ended_at: new Date().toISOString() }),
      });
      await appendAudit("Safety", "Ended fire roll call");
      setActiveRollCall(null);
      setRollCallEntries([]);
      showToast("success", "Fire roll call ended.");
    } catch (e) {
      console.error("End roll call failed:", e);
      showToast("error", formatError(e));
    }
  };

  // Safer Sleep: Start, Log Check & End Sleep (Priority 1.6 + ISO timestamptz)
  const handleStartSleep = async (e) => {
    e.preventDefault();
    if (!sleepStartChildId) return;
    const child = childrenRoster.find((c) => c.id === sleepStartChildId);
    const nowIso = new Date().toISOString();
    try {
      const created = await supabaseFetch("/rest/v1/sleep_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: sleepStartChildId,
          child_label: child ? `${child.first_name} ${child.last_name}` : "Child",
          cot_identifier: sleepStartCot.trim() || "Cot 1",
          sleep_position: "On back (Clear cot)",
          last_check_summary: "Session started",
          is_active: true,
          started_at: nowIso,
          last_check_at: nowIso,
          staff_name: profile.full_name || "Staff",
        }),
      });
      if (Array.isArray(created) && created[0]) setSleepLogs((prev) => [created[0], ...prev]);
      setSleepStartChildId("");
      setSleepStartCot("");
      showToast("success", "Sleep session started.");
    } catch (err) {
      console.error("Start sleep failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handleEndSleep = async (sleepLog) => {
    if (!sleepLog?.id) return;
    const nowIso = new Date().toISOString();
    try {
      await supabaseFetch(`/rest/v1/sleep_logs?id=eq.${sleepLog.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          is_active: false,
          ended_at: nowIso,
          last_check_summary: "Woke up / session ended",
        }),
      });
      setSleepLogs((prev) =>
        prev.map((s) =>
          s.id === sleepLog.id
            ? { ...s, is_active: false, ended_at: nowIso, last_check_summary: "Woke up / session ended" }
            : s
        )
      );
      await appendAudit("Safer Sleep", `Ended sleep session for ${sleepLog.child_label || "Child"}`);
      showToast("success", `${sleepLog.child_label || "Child"} marked awake.`);
    } catch (err) {
      console.error("End sleep failed:", err);
      showToast("error", formatError(err));
    }
  };

  const handleLogSleepCheck = async (e) => {
    e.preventDefault();
    if (!sleepCheckTarget) return;
    const child = childrenRoster.find((c) => c.id === sleepCheckTarget.child_id);
    const ageMonths = calculateAgeInMonths(child?.date_of_birth);
    if (ageMonths !== null && ageMonths < 6 && !sleepCheckForm.adultInRoomConfirmed) {
      showToast("error", "Confirm an adult is in the room with this child (under 6 months).");
      return;
    }
    if (ageMonths !== null && ageMonths <= 12 && !sleepCheckForm.cotEmptyConfirmed) {
      showToast("error", "Confirm the cot is completely empty (12 months and under).");
      return;
    }
    const nowIso = new Date().toISOString();
    try {
      const created = await supabaseFetch("/rest/v1/sleep_checks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          sleep_log_id: sleepCheckTarget.id,
          checked_at: nowIso,
          checked_by: profile.id,
          position: sleepCheckForm.position,
          breathing_normal: sleepCheckForm.breathingNormal,
          adult_in_room_confirmed: sleepCheckForm.adultInRoomConfirmed,
          cot_empty_confirmed: sleepCheckForm.cotEmptyConfirmed,
          notes: sleepCheckForm.notes.trim() || null,
        }),
      });
      if (Array.isArray(created) && created[0]) setSleepChecks((prev) => [created[0], ...prev]);
      const summaryText = `${sleepCheckForm.position} · Breathing ${sleepCheckForm.breathingNormal ? "normal" : "concern"}`;
      await supabaseFetch(`/rest/v1/sleep_logs?id=eq.${sleepCheckTarget.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          last_check_at: nowIso,
          last_check_summary: summaryText,
        }),
      });
      setSleepLogs((prev) =>
        prev.map((s) =>
          s.id === sleepCheckTarget.id
            ? { ...s, last_check_at: nowIso, last_check_summary: summaryText }
            : s
        )
      );
      await appendAudit("Safer Sleep", `Logged sleep check for ${sleepCheckTarget.child_label || "Child"}`);
      setSleepCheckTarget(null);
      setSleepCheckForm({
        position: "Back",
        breathingNormal: true,
        adultInRoomConfirmed: false,
        cotEmptyConfirmed: false,
        notes: "",
      });
      showToast("success", "Sleep check logged.");
    } catch (err) {
      console.error("Sleep check failed:", err);
      showToast("error", formatError(err));
    }
  };

  // Layer 1: Save ITMP Observation (Priority 1.2 — sends NOT NULL framework_used, what_child_can_do, next_steps)
  const handleSaveItmp = async (e) => {
    e.preventDefault();
    if (!itmpForm.childId || !itmpForm.notice.trim()) {
      showToast("error", "Please select a child and enter what you noticed.");
      return;
    }
    setItmpBusy(true);
    try {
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
        }),
      });
      if (Array.isArray(created) && created[0]) setObservations((prev) => [created[0], ...prev]);
      setItmpForm({
        childId: "",
        developmentalArea: EYFS_AREAS[0],
        notice: "",
        recognise: "",
        respond: "",
        reflect: "",
        flagForDiscussion: false,
        barrierNote: "",
        linkedIlpId: "",
      });
      showToast("success", "ITMP observation saved.");
    } catch (err) {
      console.error("ITMP save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setItmpBusy(false);
    }
  };

  // Layer 2: Save APDR Cycle (Priority 1.3 — sends NOT NULL strengths, targets, strategies, provision_summary, responsible_lead)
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
      setApdrForm({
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
      });
      showToast("success", "APDR cycle saved.");
    } catch (err) {
      console.error("APDR save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setApdrBusy(false);
    }
  };

  // Layer 2: Open & Update Existing APDR Cycle (edit + stage progression + history)
  const openApdrDetail = (plan) => {
    setSelectedApdr(plan);
    setApdrEditForm({
      apdrStage: plan.apdr_stage || "Assess",
      areaOfNeed: plan.area_of_need || SEND_AREAS[0],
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
    const historyEntry = {
      at: nowIso,
      stage: targetStage,
      by: profile.full_name || session?.email || "Staff",
      note:
        apdrEditForm.stageNote.trim() ||
        (targetStage !== selectedApdr.apdr_stage
          ? `Moved stage from ${selectedApdr.apdr_stage} to ${targetStage}`
          : "Updated APDR cycle"),
    };
    const nextHistory = [...existingHistory, historyEntry];
    const payload = {
      apdr_stage: targetStage,
      area_of_need: apdrEditForm.areaOfNeed,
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

  // Layer 3: Save Two-Year Progress Check (full schema: parents_voice, prime_areas, delay_concerns, planned_strategies, health_visitor_date, history)
  const handleSaveTwoYearCheck = async (e) => {
    e.preventDefault();
    if (!tycForm.childId) {
      showToast("error", "Please select a child.");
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
      setTycForm({
        childId: "",
        completedDate: ukTodayISO(),
        clSummary: "",
        pdSummary: "",
        psedSummary: "",
        parentVoice: "",
        areasLessThanExpected: "",
        delayConcerns: "",
        plannedStrategies: "",
        healthVisitorDate: "",
        linkedApdrId: "",
      });
      showToast("success", "Two-year progress check saved.");
    } catch (err) {
      console.error("Two-year check save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setTycBusy(false);
    }
  };

  // Layer 3: Open & Edit Existing Two-Year Check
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

  // DSL Safeguarding Vault Save (Priority 1.1 — matches live NOT NULL + new workflow columns)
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
        by: profile.full_name || session?.email || "DSL",
        note: sgForm.summary.trim(),
        action_taken: sgForm.actionTaken.trim() || null,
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
      setSgForm({
        childId: "",
        incidentDate: ukTodayISO(),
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
      });
      showToast("success", "Safeguarding concern logged in DSL vault.");
    } catch (err) {
      console.error("Safeguarding save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setSgBusy(false);
    }
  };

  // Send Family Message (Priority 1.4 — real columns: sender_id, sender_name, sender_role, message_text, created_at timestamptz)
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgForm.childId || !msgForm.text.trim()) {
      showToast("error", "Please select a child and enter a message.");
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
          message_text: msgForm.text.trim(),
          created_at: new Date().toISOString(),
        }),
      });
      if (Array.isArray(created) && created[0]) setMessages((prev) => [created[0], ...prev]);
      setMsgForm({ childId: "", text: "" });
      showToast("success", "Message sent.");
    } catch (err) {
      console.error("Message failed:", err);
      showToast("error", formatError(err));
    } finally {
      setMsgBusy(false);
    }
  };

  // Parent Portal: Rotate PIN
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

  // Parent Portal: Share Home Voice Note (Priority 1.5 — saves to child_observations)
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
      setPortalVoice("");
      showToast("success", "Home Voice note shared and linked to child observations.");
    } catch (err) {
      console.error("Home Voice save failed:", err);
      showToast("error", formatError(err));
    } finally {
      setPortalVoiceBusy(false);
    }
  };

  // Unauthenticated View (Login Form wrapped in proper <form> with autocomplete)
  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm">
              AP
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">AP Care</h1>
              <p className="text-xs text-stone-500">EYFS Floor & Compliance Portal</p>
            </div>
          </div>

          {!hasLiveEnv && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Preview mode: <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are not injected in this sandbox. Deploy to Vercel to connect to live Supabase.
            </div>
          )}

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
          </form>
        </div>
      </div>
    );
  }

  // Main Authenticated Shell
  return (
    <div className="min-h-screen bg-[#F5F4F0] text-stone-900 font-sans pb-16">
      <style>{`
        .pin-masked { -webkit-text-security: disc; }
      `}</style>

      {/* Header */}
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-[1360px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0B5D44] text-white font-bold flex items-center justify-center text-sm shrink-0">
              AP
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">
                {settingInfo?.name || "Loading setting..."}
              </h1>
              <p className="text-xs text-stone-500">
                {ukTodayISO()} · {profile?.full_name || session.email} · {profile?.role || "staff"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <label htmlFor="child-search" className="sr-only">
              Search children
            </label>
            <input
              id="child-search"
              name="child-search"
              type="search"
              autoComplete="off"
              placeholder="Search children..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 sm:w-52 min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => (activeRollCall ? handleEndRollCall() : handleStartRollCall())}
              className="min-h-[44px] px-3 rounded-lg border-2 border-[#B42318] bg-white text-[#B42318] text-sm font-semibold hover:bg-red-50"
            >
              {activeRollCall ? "End roll call" : "Fire roll call"}
            </button>
            <button
              type="button"
              onClick={() => loadTenantData()}
              disabled={syncing}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-sm font-medium hover:bg-stone-50"
            >
              {syncing ? "Syncing..." : "Sync"}
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Lock
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-[1360px] mx-auto px-4 flex gap-1 overflow-x-auto" aria-label="Main navigation">
          {[
            { id: "floor", label: "Floor & Ratios" },
            { id: "itmp", label: "Learning & ITMP" },
            { id: "send", label: "SEND & APDR" },
            { id: "twoyear", label: "Two-Year Check" },
            { id: "health", label: "Medicines & Accidents" },
            { id: "enrol", label: "Enrol Child" },
            { id: "staff", label: "Staff & SCR" },
            { id: "families", label: "Families & Billing" },
            { id: "portal", label: "Parent Portal" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={activeTab === tab.id ? "page" : undefined}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-4 text-sm font-medium whitespace-nowrap border-b-[3px] transition-colors ${
                activeTab === tab.id
                  ? "border-[#0B5D44] text-[#0B5D44]"
                  : "border-transparent text-stone-600 hover:text-stone-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 py-6 space-y-6">
        {/* Active Fire Roll Call Panel */}
        {activeRollCall && (
          <section className="rounded-2xl border-2 border-[#B42318] bg-red-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#B42318]">
                Active Fire Roll Call — {rollCallEntries.filter((e) => e.accounted_at).length} of {rollCallEntries.length} children accounted for
              </h2>
              <button
                type="button"
                onClick={handleEndRollCall}
                className="min-h-[44px] px-4 rounded-lg bg-[#B42318] text-white text-sm font-medium"
              >
                End roll call
              </button>
            </div>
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
                    <span>{c ? `${c.first_name} ${c.last_name}` : "Child"}</span>
                    <span className="text-xs">{accounted ? "Safe" : "Tap"}</span>
                  </button>
                );
              })}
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
          <>
            {/* FLOOR & RATIOS TAB */}
            {activeTab === "floor" && (
              <div className="space-y-6">
                {/* Today at a Glance */}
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
                    <p className="text-2xl font-semibold mt-1">{medConsents.length}</p>
                  </div>
                </div>

                {rooms.length === 0 ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
                    No rooms set up yet – add rooms in Settings before signing children or staff in.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rooms.map((room) => {
                      const roomChildren = filteredChildren.filter((c) => c.room_id === room.id);
                      const roomInCount = roomChildren.filter((c) => Boolean(openChildAttMap[c.id])).length;
                      const roomStaffCount = openStaffAttList.filter((s) => s.room_id === room.id).length;
                      const requiredStaff = roomInCount > 0 ? Math.ceil(roomInCount / (room.target_ratio || 5)) : 0;
                      const needsStaff = Math.max(0, requiredStaff - roomStaffCount);

                      return (
                        <section key={room.id} className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h2 className="text-base font-semibold">{room.name}</h2>
                              <p className="text-xs text-stone-500">
                                {AGE_BAND_LABELS[room.age_band] || room.age_band} · Ratio 1:{room.target_ratio}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                roomInCount === 0
                                  ? "bg-stone-100 text-stone-600"
                                  : needsStaff > 0
                                  ? "bg-red-100 text-red-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {roomInCount === 0
                                ? "No children in"
                                : needsStaff > 0
                                ? `Needs ${needsStaff} more staff`
                                : "Ratio met"}
                            </span>
                          </div>

                          <div className="divide-y divide-stone-100">
                            {roomChildren.length === 0 ? (
                              <p className="py-3 text-sm text-stone-400">No children in this room.</p>
                            ) : (
                              roomChildren.map((child) => {
                                const isIn = Boolean(openChildAttMap[child.id]);
                                const allergyText = String(child.allergies || "").trim();
                                const hasAllergy = allergyText && !/^(none|none recorded)$/i.test(allergyText);
                                return (
                                  <div key={child.id} className="py-3 flex items-center justify-between gap-2">
                                    <div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setProfileChild(child);
                                          setNewPin1("");
                                          setNewPin2("");
                                          setPinError("");
                                        }}
                                        className="text-sm font-medium text-left hover:underline"
                                      >
                                        {child.first_name} {child.last_name}
                                      </button>
                                      <div className="flex flex-wrap gap-1.5 mt-1">
                                        <span className="text-xs text-stone-500">
                                          {isIn ? "Signed in" : "Out"}
                                        </span>
                                        {hasAllergy && (
                                          <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                                            Allergy: {allergyText}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    {isIn ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSignOutChild(child);
                                          setSignOutCollector(child.guardian_name || "");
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
                                        onClick={() => handleChildSignIn(child)}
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

                {/* Safer Sleep Panel */}
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold">Safer Sleep Checks (EYFS)</h2>
                    <form onSubmit={handleStartSleep} className="flex flex-wrap gap-2">
                      <select
                        value={sleepStartChildId}
                        onChange={(e) => setSleepStartChildId(e.target.value)}
                        className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Start sleep for...</option>
                        {childrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.first_name} {c.last_name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Cot (e.g. Cot 1)"
                        value={sleepStartCot}
                        onChange={(e) => setSleepStartCot(e.target.value)}
                        className="w-28 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                      <button type="submit" className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                        Start sleep
                      </button>
                    </form>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sleepLogs.filter((s) => s.is_active !== false && !s.ended_at).length === 0 ? (
                      <p className="text-sm text-stone-500">No children asleep right now.</p>
                    ) : (
                      sleepLogs
                        .filter((s) => s.is_active !== false && !s.ended_at)
                        .map((sl) => (
                          <div key={sl.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{sl.child_label || "Child"}</p>
                              <p className="text-xs text-stone-600">
                                {sl.cot_identifier || "Cot"} · Started {formatDateTimeUK(sl.started_at)}
                              </p>
                              {sl.last_check_at && (
                                <p className="text-xs text-stone-500">
                                  Last check: {formatDateTimeUK(sl.last_check_at)}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSleepCheckTarget(sl)}
                                className="min-h-[44px] px-3 rounded-lg bg-[#B54708] text-white text-xs font-medium"
                              >
                                Log check
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEndSleep(sl)}
                                className="min-h-[44px] px-3 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium hover:bg-stone-50"
                              >
                                Woke up
                              </button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>

                  {/* Sleep Logs History & Individual Checks (Priority 1B Read View) */}
                  <div className="border-t border-stone-200 pt-4 space-y-2">
                    <h3 className="text-sm font-semibold">Recent Sleep Sessions & Checks ({sleepLogs.length})</h3>
                    {sleepLogs.length === 0 ? (
                      <p className="text-xs text-stone-500">No sleep sessions recorded yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {sleepLogs.slice(0, 10).map((sl) => {
                          const checksForLog = sleepChecks.filter((sc) => sc.sleep_log_id === sl.id);
                          const isExpanded = expandedSleepId === sl.id;
                          return (
                            <div key={sl.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="font-semibold text-stone-900">{sl.child_label || "Child"}</span>
                                  <span className="text-stone-500"> · {sl.cot_identifier || "Cot"} · Started {formatDateTimeUK(sl.started_at || sl.created_at)}</span>
                                  {sl.ended_at && <span className="text-stone-500"> · Ended {formatDateTimeUK(sl.ended_at)}</span>}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-0.5 rounded-full ${sl.is_active && !sl.ended_at ? "bg-amber-100 text-amber-900" : "bg-stone-100 text-stone-700"}`}>
                                    {sl.is_active && !sl.ended_at ? "Asleep" : "Completed"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setExpandedSleepId(isExpanded ? null : sl.id)}
                                    className="text-[#0B5D44] font-medium underline"
                                  >
                                    {isExpanded ? "Hide" : `Checks (${checksForLog.length})`}
                                  </button>
                                </div>
                              </div>
                              {isExpanded && (
                                <div className="border-t border-stone-100 pt-2 space-y-1.5">
                                  {checksForLog.length === 0 ? (
                                    <p className="text-stone-500">No individual checks logged for this session.</p>
                                  ) : (
                                    checksForLog.map((chk) => (
                                      <div key={chk.id} className="rounded-lg bg-stone-50 p-2 flex flex-wrap justify-between gap-2">
                                        <span>
                                          <strong>{formatDateTimeUK(chk.checked_at)}</strong> · {chk.position} · Breathing {chk.breathing_normal ? "normal" : "CONCERN"}
                                          {chk.adult_in_room_confirmed ? " · Adult in room ✓" : ""}
                                          {chk.cot_empty_confirmed ? " · Clear cot ✓" : ""}
                                          {chk.notes ? ` · ${chk.notes}` : ""}
                                        </span>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>

                {/* Child Attendance Register (Priority 1B Read View) */}
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Child Attendance Register ({childAttendance.length})</h2>
                  {childAttendance.length === 0 ? (
                    <p className="text-sm text-stone-500">No child attendance records yet.</p>
                  ) : (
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
                          {childAttendance.slice(0, 25).map((row) => {
                            const c = childrenRoster.find((x) => x.id === row.child_id);
                            const rm = rooms.find((r) => r.id === row.room_id);
                            return (
                              <tr key={row.id}>
                                <td className="py-2 pr-3 font-medium text-stone-900">{c ? `${c.first_name} ${c.last_name}` : "Child"}</td>
                                <td className="py-2 pr-3 text-stone-600">{rm?.name || "—"}</td>
                                <td className="py-2 pr-3 text-stone-700">{formatDateTimeUK(row.signed_in_at)}</td>
                                <td className="py-2 pr-3 text-stone-700">
                                  {row.signed_out_at ? formatDateTimeUK(row.signed_out_at) : <span className="text-emerald-700 font-medium">In setting</span>}
                                </td>
                                <td className="py-2 text-stone-700">{row.collected_by || "—"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* LAYER 1: LEARNING & ITMP TAB */}
            {activeTab === "itmp" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">New ITMP Observation (Notice → Recognise → Respond → Reflect)</h2>
                  <form onSubmit={handleSaveItmp} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="itmp-child" className="block text-xs font-medium mb-1">Child *</label>
                        <select id="itmp-child" required value={itmpForm.childId} onChange={(e) => setItmpForm({ ...itmpForm, childId: e.target.value, linkedIlpId: "" })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select child...</option>
                          {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="itmp-area" className="block text-xs font-medium mb-1">EYFS Area</label>
                        <select id="itmp-area" value={itmpForm.developmentalArea} onChange={(e) => setItmpForm({ ...itmpForm, developmentalArea: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {EYFS_AREAS.map((area) => (
                            <option key={area} value={area}>{area}</option>
                          ))}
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
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Recent Observations ({observations.length})</h2>
                  {observations.length === 0 ? (
                    <p className="text-sm text-stone-500">No ITMP observations recorded yet.</p>
                  ) : (
                    observations.slice(0, 15).map((o) => {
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
                          {(o.respond || o.next_steps) && <p className="text-xs text-stone-700"><strong>Respond / Next steps:</strong> {o.respond || o.next_steps}</p>}
                        </div>
                      );
                    })
                  )}
                </section>
              </div>
            )}

            {/* LAYER 2: SEND & APDR TAB */}
            {activeTab === "send" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">New APDR Cycle (Assess → Plan → Do → Review)</h2>
                  <form onSubmit={handleSaveApdr} className="space-y-3">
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
                          {SEND_AREAS.map((area) => (
                            <option key={area} value={area}>{area}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="apdr-stage" className="block text-xs font-medium mb-1">Stage</label>
                        <select id="apdr-stage" value={apdrForm.apdrStage} onChange={(e) => setApdrForm({ ...apdrForm, apdrStage: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          {APDR_STAGES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="apdr-strengths" className="block text-xs font-medium mb-1">Child's strengths & interests *</label>
                      <textarea id="apdr-strengths" rows={2} required value={apdrForm.strengths} onChange={(e) => setApdrForm({ ...apdrForm, strengths: e.target.value })} placeholder="What the child enjoys and does well..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-targets" className="block text-xs font-medium mb-1">Targets / desired outcomes *</label>
                      <textarea id="apdr-targets" rows={2} required value={apdrForm.targets} onChange={(e) => setApdrForm({ ...apdrForm, targets: e.target.value })} placeholder="SMART targets for this cycle..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-strategies" className="block text-xs font-medium mb-1">Strategies & adjustments *</label>
                      <textarea id="apdr-strategies" rows={2} required value={apdrForm.strategies} onChange={(e) => setApdrForm({ ...apdrForm, strategies: e.target.value })} placeholder="Everyday strategies, visual supports, adult interactions..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-provision" className="block text-xs font-medium mb-1">Provision summary</label>
                      <textarea id="apdr-provision" rows={2} value={apdrForm.provisionSummary} onChange={(e) => setApdrForm({ ...apdrForm, provisionSummary: e.target.value })} placeholder="Frequency, staffing, resources..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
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
                    <button type="submit" disabled={apdrBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {apdrBusy ? "Saving..." : "Save APDR cycle"}
                    </button>
                  </form>
                </section>
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Active APDR Cycles ({ilpPlans.length})</h2>
                  <p className="text-xs text-stone-500">Select any cycle to view full details, edit, review history, or move to the next APDR stage.</p>
                  {ilpPlans.length === 0 ? (
                    <p className="text-sm text-stone-500">No APDR cycles recorded yet.</p>
                  ) : (
                    ilpPlans.map((p) => {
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
                          {p.strengths && <p className="text-xs text-stone-700"><strong>Strengths:</strong> {p.strengths}</p>}
                          {p.targets && <p className="text-xs text-stone-700"><strong>Targets:</strong> {p.targets}</p>}
                          <p className="text-xs text-stone-500">
                            Lead: {p.responsible_lead || "—"} {p.review_date ? `· Review: ${p.review_date}` : ""} · Click to open & advance stage
                          </p>
                        </button>
                      );
                    })
                  )}
                </section>
              </div>
            )}

            {/* LAYER 3: TWO-YEAR PROGRESS CHECK (Form + Recorded Checks List & Detail) */}
            {activeTab === "twoyear" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Two-Year Progress Check</h2>
                  <form onSubmit={handleSaveTwoYearCheck} className="space-y-3">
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
                    <div>
                      <label htmlFor="tyc-pv" className="block text-xs font-medium mb-1">Parents' Voice</label>
                      <textarea id="tyc-pv" rows={2} value={tycForm.parentVoice} onChange={(e) => setTycForm({ ...tycForm, parentVoice: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-cl" className="block text-xs font-medium mb-1">Communication and Language</label>
                      <textarea id="tyc-cl" rows={2} value={tycForm.clSummary} onChange={(e) => setTycForm({ ...tycForm, clSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-pd" className="block text-xs font-medium mb-1">Physical Development</label>
                      <textarea id="tyc-pd" rows={2} value={tycForm.pdSummary} onChange={(e) => setTycForm({ ...tycForm, pdSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="tyc-psed" className="block text-xs font-medium mb-1">Personal, Social and Emotional Development</label>
                      <textarea id="tyc-psed" rows={2} value={tycForm.psedSummary} onChange={(e) => setTycForm({ ...tycForm, psedSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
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
                      <label htmlFor="tyc-strat" className="block text-xs font-medium mb-1">Planned activities & strategies to support child</label>
                      <textarea id="tyc-strat" rows={2} value={tycForm.plannedStrategies} onChange={(e) => setTycForm({ ...tycForm, plannedStrategies: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="tyc-hv" className="block text-xs font-medium mb-1">Health Visitor review date</label>
                        <input id="tyc-hv" type="date" value={tycForm.healthVisitorDate} onChange={(e) => setTycForm({ ...tycForm, healthVisitorDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                      </div>
                      {tycForm.childId && ilpPlans.filter((p) => p.child_id === tycForm.childId).length > 0 && (
                        <div>
                          <label htmlFor="tyc-apdr" className="block text-xs font-medium mb-1">Link to APDR cycle</label>
                          <select id="tyc-apdr" value={tycForm.linkedApdrId} onChange={(e) => setTycForm({ ...tycForm, linkedApdrId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                            <option value="">None</option>
                            {ilpPlans
                              .filter((p) => p.child_id === tycForm.childId)
                              .map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.area_of_need} ({p.apdr_stage})
                                </option>
                              ))}
                          </select>
                        </div>
                      )}
                    </div>
                    <button type="submit" disabled={tycBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {tycBusy ? "Saving..." : "Save two-year check"}
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Saved Two-Year Checks ({twoYearChecks.length})</h2>
                  <p className="text-xs text-stone-500">Click any record to view prime areas, Parents' Voice, Health Visitor date, and edit or view history.</p>
                  {twoYearChecks.length === 0 ? (
                    <p className="text-sm text-stone-500">No two-year progress checks recorded yet.</p>
                  ) : (
                    twoYearChecks.map((check) => {
                      const c = childrenRoster.find((x) => x.id === check.child_id);
                      const pa = check.prime_areas || {};
                      const pv = check.parents_voice || {};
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
                          {(typeof pv === "string" ? pv : pv.summary) && (
                            <p className="text-xs text-stone-700"><strong>Parents' Voice:</strong> {typeof pv === "string" ? pv : pv.summary}</p>
                          )}
                          {(pa.communication_language || pa.communication) && (
                            <p className="text-xs text-stone-700"><strong>C&amp;L:</strong> {pa.communication_language || pa.communication}</p>
                          )}
                          {check.delay_concerns && (
                            <p className="text-xs text-amber-900"><strong>Delay concerns:</strong> {check.delay_concerns}</p>
                          )}
                          <p className="text-[11px] text-stone-500">
                            Practitioner: {check.practitioner || "—"} {check.health_visitor_date ? `· HV Date: ${check.health_visitor_date}` : ""}
                          </p>
                        </button>
                      );
                    })
                  )}
                </section>
              </div>
            )}

            {/* ENROL CHILD TAB */}
            {activeTab === "enrol" && (
              <section className="max-w-xl rounded-2xl bg-white border border-stone-200 p-6">
                <h2 className="text-lg font-semibold mb-4">Enrol a child</h2>
                <form onSubmit={handleEnrolChild} className="space-y-4">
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
                      <input id="enrol-dob" type="date" required value={enrolForm.dob} onChange={(e) => setEnrolForm({ ...enrolForm, dob: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="enrol-room" className="block text-sm font-medium mb-1">Room *</label>
                      <select id="enrol-room" required value={enrolForm.roomId} onChange={(e) => setEnrolForm({ ...enrolForm, roomId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select room...</option>
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="enrol-allergies" className="block text-sm font-medium mb-1">Allergies / medical notes</label>
                    <input id="enrol-allergies" value={enrolForm.allergies} onChange={(e) => setEnrolForm({ ...enrolForm, allergies: e.target.value })} placeholder="Leave blank if none" className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enrol-guardian" className="block text-sm font-medium mb-1">Primary guardian</label>
                      <input id="enrol-guardian" autoComplete="name" value={enrolForm.guardianName} onChange={(e) => setEnrolForm({ ...enrolForm, guardianName: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="enrol-phone" className="block text-sm font-medium mb-1">Guardian phone</label>
                      <input id="enrol-phone" type="tel" autoComplete="tel" value={enrolForm.guardianPhone} onChange={(e) => setEnrolForm({ ...enrolForm, guardianPhone: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="enrol-pin" className="block text-sm font-medium mb-1">Initial 4-digit collection PIN</label>
                    <input
                      id="enrol-pin"
                      name="collection-pin"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      autoComplete="one-time-code"
                      value={enrolForm.initialPin}
                      onChange={(e) => setEnrolForm({ ...enrolForm, initialPin: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                      className="pin-masked w-36 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                  </div>
                  {enrolError && <p className="text-sm text-red-700">{enrolError}</p>}
                  <button type="submit" disabled={enrolBusy || rooms.length === 0} className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50">
                    {enrolBusy ? "Saving..." : "Enrol child"}
                  </button>
                </form>
              </section>
            )}

            {/* MEDICINES & ACCIDENTS TAB */}
            {activeTab === "health" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Medication Consent */}
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Add medication consent</h2>
                  <form onSubmit={handleSaveConsent} className="space-y-3">
                    <div>
                      <label htmlFor="mc-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="mc-child" required value={marConsentForm.childId} onChange={(e) => setMarConsentForm({ ...marConsentForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="mc-med" className="block text-xs font-medium mb-1">Medicine name *</label>
                      <input id="mc-med" required value={marConsentForm.medicineName} onChange={(e) => setMarConsentForm({ ...marConsentForm, medicineName: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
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
                    <div>
                      <label htmlFor="mc-times" className="block text-xs font-medium mb-1">Due times (comma separated, optional)</label>
                      <input id="mc-times" placeholder="e.g. 09:00, 13:00" value={marConsentForm.doseTimes} onChange={(e) => setMarConsentForm({ ...marConsentForm, doseTimes: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="flex items-center gap-2">
                      <input id="mc-prescribed" type="checkbox" checked={marConsentForm.isPrescribed} onChange={(e) => setMarConsentForm({ ...marConsentForm, isPrescribed: e.target.checked })} />
                      <label htmlFor="mc-prescribed" className="text-sm">Prescribed medicine?</label>
                    </div>
                    {marConsentForm.isPrescribed && (
                      <div>
                        <label htmlFor="mc-prescriber" className="block text-xs font-medium mb-1">Prescriber *</label>
                        <select id="mc-prescriber" value={marConsentForm.prescriberRole} onChange={(e) => setMarConsentForm({ ...marConsentForm, prescriberRole: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="Doctor">Doctor</option>
                          <option value="Dentist">Dentist</option>
                          <option value="Nurse">Nurse</option>
                          <option value="Pharmacist">Pharmacist</option>
                        </select>
                      </div>
                    )}
                    <div>
                      <label htmlFor="mc-parent" className="block text-xs font-medium mb-1">Signed by parent / carer *</label>
                      <input id="mc-parent" required value={marConsentForm.signedByParent} onChange={(e) => setMarConsentForm({ ...marConsentForm, signedByParent: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    {marConsentError && <p className="text-sm text-red-700">{marConsentError}</p>}
                    <button type="submit" disabled={marConsentBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {marConsentBusy ? "Saving..." : "Save consent"}
                    </button>
                  </form>
                </section>

                {/* Record Dose */}
                <section className="rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Record medication dose</h2>
                  <form onSubmit={handleRecordDose} className="space-y-3">
                    <div>
                      <label htmlFor="md-consent" className="block text-xs font-medium mb-1">Consent *</label>
                      <select id="md-consent" required value={marDoseForm.consentId} onChange={(e) => setMarDoseForm({ ...marDoseForm, consentId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select consent...</option>
                        {medConsents.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.medicine_name} ({c.authorised_dose})
                          </option>
                        ))}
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
                    {marDoseError && <p className="text-sm text-red-700">{marDoseError}</p>}
                    <button type="submit" disabled={marDoseBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {marDoseBusy ? "Saving..." : "Record dose"}
                    </button>
                  </form>
                </section>

                {/* Accident Report */}
                <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5">
                  <h2 className="text-base font-semibold mb-3">Record accident / injury report (EYFS)</h2>
                  <form onSubmit={handleSaveAccident} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="acc-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="acc-child" required value={accForm.childId} onChange={(e) => setAccForm({ ...accForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="acc-date" className="block text-xs font-medium mb-1">Date *</label>
                      <input id="acc-date" type="date" required value={accForm.date} onChange={(e) => setAccForm({ ...accForm, date: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="acc-time" className="block text-xs font-medium mb-1">Time of accident *</label>
                      <input id="acc-time" type="time" required value={accForm.accidentTime} onChange={(e) => setAccForm({ ...accForm, accidentTime: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label htmlFor="acc-summary" className="block text-xs font-medium mb-1">What happened? *</label>
                      <textarea id="acc-summary" rows={2} required value={accForm.injurySummary} onChange={(e) => setAccForm({ ...accForm, injurySummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2.5 text-sm" />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label htmlFor="acc-fa" className="block text-xs font-medium mb-1">First aid given *</label>
                      <textarea id="acc-fa" rows={2} required value={accForm.firstAidGiven} onChange={(e) => setAccForm({ ...accForm, firstAidGiven: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2.5 text-sm" />
                    </div>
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
                    {accError && <p className="sm:col-span-2 lg:col-span-3 text-sm text-red-700">{accError}</p>}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <button type="submit" disabled={accBusy} className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                        {accBusy ? "Saving..." : "Save accident report"}
                      </button>
                    </div>
                  </form>
                </section>

                {/* Priority 1B Read Views: Active Consents, Medication Doses & Accident Reports */}
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Active Medication Consents ({medConsents.length})</h2>
                  {medConsents.length === 0 ? (
                    <p className="text-sm text-stone-500">No medication consents recorded yet.</p>
                  ) : (
                    medConsents.map((c) => {
                      const ch = childrenRoster.find((x) => x.id === c.child_id);
                      return (
                        <div key={c.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{ch ? `${ch.first_name} ${ch.last_name}` : "Child"} · {c.medicine_name}</p>
                            <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-medium">{c.authorised_dose}</span>
                          </div>
                          <p className="text-stone-700">
                            Signed by: {c.signed_by_parent}
                            {c.is_prescribed ? ` · Prescribed (${c.prescriber_type || "Clinician"})` : " · Non-prescribed"}
                          </p>
                          <p className="text-stone-500">
                            Valid: {c.valid_from || "—"} to {c.valid_to || "Open"}
                            {c.min_interval_hours ? ` · Min interval: ${c.min_interval_hours}h` : ""}
                          </p>
                        </div>
                      );
                    })
                  )}
                </section>

                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Recorded Medication Doses ({medLogs.length})</h2>
                  {medLogs.length === 0 ? (
                    <p className="text-sm text-stone-500">No doses recorded yet.</p>
                  ) : (
                    medLogs.slice(0, 20).map((log) => (
                      <div key={log.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold">{log.child_label} · {log.medicine_name || log.medication_name}</p>
                          <span className="bg-stone-100 text-stone-800 px-2 py-0.5 rounded-full font-medium">{log.dose_given || log.dosage}</span>
                        </div>
                        <p className="text-stone-700">
                          Given by: {log.administered_by} {log.witnessed_by ? `· Witness: ${log.witnessed_by}` : ""}
                        </p>
                        <p className="text-stone-500">
                          Time: {log.time_given || formatDateTimeUK(log.created_at)} · Logged {formatDateTimeUK(log.created_at)}
                        </p>
                      </div>
                    ))
                  )}
                </section>

                <section className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Recorded Accident &amp; Injury Reports ({accidentReports.length})</h2>
                  {accidentReports.length === 0 ? (
                    <p className="text-sm text-stone-500">No accident reports recorded yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {accidentReports.slice(0, 20).map((rep) => (
                        <div key={rep.id} className="rounded-xl border border-stone-200 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{rep.child_label} · {rep.location || "Main Room"}</p>
                            <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                              {rep.accident_date || rep.date || formatDateTimeUK(rep.created_at)} {rep.accident_time || rep.time || ""}
                            </span>
                          </div>
                          <p className="text-stone-800"><strong>What happened:</strong> {rep.injury_summary || rep.description}</p>
                          <p className="text-stone-700"><strong>First aid:</strong> {rep.first_aid_given || rep.first_aid}</p>
                          <p className="text-stone-500">
                            Parent informed: {rep.parent_informed_at || rep.parent_notified_details || "—"}
                            {rep.parent_informed_by ? ` by ${rep.parent_informed_by}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
            {/* STAFF ON FLOOR & DSL/SCR TAB */}
            {activeTab === "staff" && (
              <div className="space-y-6">
              <section className="rounded-2xl bg-white border border-stone-200 p-5">
                <h2 className="text-lg font-semibold mb-3">Staff on the floor & SCR</h2>
                {staffLoadError ? (
                  <p className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
                    {staffLoadError}
                  </p>
                ) : staffList.length === 0 ? (
                  <p className="text-sm text-stone-500">No staff added yet – add them in DSL & SCR.</p>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {staffList.map((st) => {
                      const openRow = openStaffAttList.find((r) => r.staff_id === st.id);
                      const roomName = rooms.find((r) => r.id === openRow?.room_id)?.name;
                      return (
                        <div key={st.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">{st.staff_name}</p>
                            <p className="text-xs text-stone-500">
                              {st.staff_role} {openRow ? `· Signed in (${roomName || "Room"})` : "· Off floor"}
                            </p>
                          </div>
                          {openRow ? (
                            <button
                              type="button"
                              onClick={() => handleStaffSignOut(openRow, st.staff_name)}
                              className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-sm font-medium"
                            >
                              Sign out
                            </button>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {rooms.map((r) => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => handleStaffSignIn(st, r.id)}
                                  className="min-h-[44px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium"
                                >
                                  Sign in: {r.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Single Central Record (SCR) Full Table (Priority 1B Read View) */}
              <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                <h2 className="text-base font-semibold">Single Central Record — SCR ({staffList.length})</h2>
                {staffList.length === 0 ? (
                  <p className="text-sm text-stone-500">No SCR records found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-500">
                          <th className="py-2 pr-3 font-medium">Staff Name</th>
                          <th className="py-2 pr-3 font-medium">Role</th>
                          <th className="py-2 pr-3 font-medium">DBS Reference</th>
                          <th className="py-2 pr-3 font-medium">Qualification</th>
                          <th className="py-2 pr-3 font-medium">PFA Expiry</th>
                          <th className="py-2 pr-3 font-medium">Safeguarding Expiry</th>
                          <th className="py-2 pr-3 font-medium">Start Date</th>
                          <th className="py-2 font-medium">Verified By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {staffList.map((st) => (
                          <tr key={st.id}>
                            <td className="py-2 pr-3 font-medium text-stone-900">{st.staff_name}</td>
                            <td className="py-2 pr-3 text-stone-700">{st.staff_role}</td>
                            <td className="py-2 pr-3 font-mono text-stone-700">{st.vetting_ref || "—"}</td>
                            <td className="py-2 pr-3 text-stone-700">
                              {st.qualification_level || "—"}
                              {st.has_qts_eyps_eyts ? " (QTS/EYPS/EYTS)" : ""}
                            </td>
                            <td className="py-2 pr-3 text-stone-700">{st.pfa_expiry || "—"}</td>
                            <td className="py-2 pr-3 text-stone-700">{st.sg_expiry || "—"}</td>
                            <td className="py-2 pr-3 text-stone-700">{st.start_date || "—"}</td>
                            <td className="py-2 text-stone-600">{st.verified_by || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Staff Attendance Register (Priority 1B Read View) */}
              <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                <h2 className="text-base font-semibold">Staff Attendance Register ({staffAttendance.length})</h2>
                {staffAttendance.length === 0 ? (
                  <p className="text-sm text-stone-500">No staff attendance records yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-500">
                          <th className="py-2 pr-3 font-medium">Staff Member</th>
                          <th className="py-2 pr-3 font-medium">Room</th>
                          <th className="py-2 pr-3 font-medium">Signed In</th>
                          <th className="py-2 font-medium">Signed Out</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {staffAttendance.slice(0, 25).map((row) => {
                          const st = staffList.find((x) => x.id === row.staff_id);
                          const rm = rooms.find((r) => r.id === row.room_id);
                          return (
                            <tr key={row.id}>
                              <td className="py-2 pr-3 font-medium text-stone-900">{st?.staff_name || "Staff"}</td>
                              <td className="py-2 pr-3 text-stone-600">{rm?.name || "—"}</td>
                              <td className="py-2 pr-3 text-stone-700">{formatDateTimeUK(row.signed_in_at)}</td>
                              <td className="py-2 text-stone-700">
                                {row.signed_out_at ? formatDateTimeUK(row.signed_out_at) : <span className="text-emerald-700 font-medium">On floor</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {isManagerOrDsl && (
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold">DSL Safeguarding Vault ({safeguardingRecords.length})</h2>
                  <form onSubmit={handleSaveSafeguarding} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="sg-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="sg-child" required value={sgForm.childId} onChange={(e) => setSgForm({ ...sgForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sg-date" className="block text-xs font-medium mb-1">Incident / concern date</label>
                      <input id="sg-date" type="date" value={sgForm.incidentDate} onChange={(e) => setSgForm({ ...sgForm, incidentDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="sg-cat" className="block text-xs font-medium mb-1">Category *</label>
                      <select id="sg-cat" value={sgForm.category} onChange={(e) => setSgForm({ ...sgForm, category: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        {SAFEGUARDING_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sg-zone" className="block text-xs font-medium mb-1">Body map / anatomical zone</label>
                      <input id="sg-zone" value={sgForm.anatomicalZone} onChange={(e) => setSgForm({ ...sgForm, anatomicalZone: e.target.value })} placeholder="None / Not applicable" className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="sg-summary" className="block text-xs font-medium mb-1">Summary of concern / chronology note *</label>
                      <textarea id="sg-summary" rows={2} required placeholder="Factual account of what was seen, heard, or disclosed..." value={sgForm.summary} onChange={(e) => setSgForm({ ...sgForm, summary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="sg-action" className="block text-xs font-medium mb-1">Immediate action taken</label>
                      <textarea id="sg-action" rows={2} placeholder="Steps taken by DSL / key person..." value={sgForm.actionTaken} onChange={(e) => setSgForm({ ...sgForm, actionTaken: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2 rounded-xl border border-stone-200 p-3 space-y-2">
                      <p className="text-xs font-semibold text-stone-700">External referrals made (EYFS 2026 para 3.4, 3.9, 3.10)</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={sgForm.refSocialCare} onChange={(e) => setSgForm({ ...sgForm, refSocialCare: e.target.checked })} /> Children's Social Care</label>
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={sgForm.refPolice} onChange={(e) => setSgForm({ ...sgForm, refPolice: e.target.checked })} /> Police</label>
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={sgForm.refLado} onChange={(e) => setSgForm({ ...sgForm, refLado: e.target.checked })} /> LADO</label>
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={sgForm.refOfsted} onChange={(e) => setSgForm({ ...sgForm, refOfsted: e.target.checked })} /> Ofsted</label>
                      </div>
                      <input value={sgForm.referralNotes} onChange={(e) => setSgForm({ ...sgForm, referralNotes: e.target.value })} placeholder="Referral reference numbers / agency advice..." className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="sg-outcome" className="block text-xs font-medium mb-1">Outcome / current status notes</label>
                      <input id="sg-outcome" value={sgForm.outcome} onChange={(e) => setSgForm({ ...sgForm, outcome: e.target.value })} placeholder="e.g. Monitoring in setting, Early Help initiated..." className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <button type="submit" disabled={sgBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                        {sgBusy ? "Saving..." : "Log safeguarding concern"}
                      </button>
                    </div>
                  </form>

                  {/* DSL Vault List */}
                  <div className="border-t border-stone-200 pt-4 space-y-2">
                    <h3 className="text-sm font-semibold">Logged Concerns ({safeguardingRecords.length})</h3>
                    {safeguardingRecords.length === 0 ? (
                      <p className="text-sm text-stone-500">No safeguarding records logged.</p>
                    ) : (
                      safeguardingRecords.map((rec) => {
                        const refs = rec.referrals || {};
                        const activeRefs = [
                          refs.children_social_care && "Social Care",
                          refs.police && "Police",
                          refs.lado && "LADO",
                          refs.ofsted && "Ofsted",
                        ].filter(Boolean);
                        return (
                          <div key={rec.id} className="rounded-xl border border-stone-200 p-3 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold">
                                {rec.child_initials} · {rec.category || "Concern"}
                              </p>
                              <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded-full">
                                {rec.status || "Open"} · {rec.incident_date || formatDateTimeUK(rec.created_at)}
                              </span>
                            </div>
                            <p className="text-xs text-stone-800">{rec.chronology_note}</p>
                            {rec.action_taken && <p className="text-xs text-stone-700"><strong>Action taken:</strong> {rec.action_taken}</p>}
                            {activeRefs.length > 0 && (
                              <p className="text-xs text-red-800">
                                <strong>Referrals:</strong> {activeRefs.join(", ")} {refs.notes ? `— ${refs.notes}` : ""}
                              </p>
                            )}
                            {rec.outcome && <p className="text-xs text-stone-700"><strong>Outcome:</strong> {rec.outcome}</p>}
                            <p className="text-[11px] text-stone-400">Logged {formatDateTimeUK(rec.created_at)}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>
              )}

              {/* Audit Log (Readable by site_owner & DSL only — enforced by RLS + UI) */}
              {(String(profile?.role || "").toLowerCase() === "site_owner" ||
                String(profile?.role || "").toLowerCase() === "setting_manager_dsl") && (
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Audit Log — Site Owner &amp; DSL Only ({auditLogs.length})</h2>
                  {auditLogs.length === 0 ? (
                    <p className="text-sm text-stone-500">No audit entries available.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-stone-200 text-stone-500">
                            <th className="py-2 pr-3 font-medium">Time</th>
                            <th className="py-2 pr-3 font-medium">Actor</th>
                            <th className="py-2 pr-3 font-medium">Category</th>
                            <th className="py-2 font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {auditLogs.slice(0, 30).map((log) => (
                            <tr key={log.id}>
                              <td className="py-2 pr-3 whitespace-nowrap text-stone-600">{formatDateTimeUK(log.created_at)}</td>
                              <td className="py-2 pr-3 font-medium text-stone-900">{log.actor_name}</td>
                              <td className="py-2 pr-3 text-stone-700">{log.category}</td>
                              <td className="py-2 text-stone-800">{log.action_description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
              </div>
            )}

            {/* FAMILIES & BILLING TAB */}
            {activeTab === "families" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                  <h2 className="text-base font-semibold">Family Messages ({messages.length})</h2>
                  <form onSubmit={handleSendMessage} className="space-y-3">
                    <div>
                      <label htmlFor="msg-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="msg-child" required value={msgForm.childId} onChange={(e) => setMsgForm({ ...msgForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                        <option value="">Select child...</option>
                        {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="msg-text" className="block text-xs font-medium mb-1">Message *</label>
                      <textarea id="msg-text" rows={2} required placeholder="Write a message to parents..." value={msgForm.text} onChange={(e) => setMsgForm({ ...msgForm, text: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <button type="submit" disabled={msgBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {msgBusy ? "Sending..." : "Send message"}
                    </button>
                  </form>
                  <div className="border-t border-stone-200 pt-3 space-y-2">
                    <h3 className="text-sm font-semibold">Message History</h3>
                    {messages.length === 0 ? (
                      <p className="text-sm text-stone-500">No messages sent yet.</p>
                    ) : (
                      messages.slice(0, 15).map((m) => {
                        const c = childrenRoster.find((x) => x.id === m.child_id);
                        return (
                          <div key={m.id} className="rounded-xl border border-stone-200 p-3 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                              <span className="font-medium text-stone-800">
                                {m.sender_name || "Staff"} {c ? `→ ${c.first_name} ${c.last_name}` : ""}
                              </span>
                              <span>{formatDateTimeUK(m.created_at)}</span>
                            </div>
                            <p className="text-sm text-stone-800">{m.message_text}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Invoices ({invoices.length})</h2>
                  {invoices.length === 0 ? (
                    <p className="text-sm text-stone-500">No invoices issued yet.</p>
                  ) : (
                    invoices.map((inv) => (
                      <div key={inv.id} className="rounded-xl border border-stone-200 p-3 text-sm space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold">{inv.invoice_number || "Invoice"} · {inv.family_label || "Family"}</p>
                            <p className="text-xs text-stone-500">Issued {formatDateTimeUK(inv.created_at)}</p>
                          </div>
                          <span className="text-xs font-medium bg-stone-100 text-stone-800 px-2.5 py-1 rounded-full">
                            {inv.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-stone-100 text-xs">
                          <div><span className="text-stone-500 block">Gross fee</span>{formatMoneyGBP(inv.gross_fee)}</div>
                          <div><span className="text-stone-500 block">Funded</span>-{formatMoneyGBP(inv.funded_deduction)}</div>
                          <div><span className="text-stone-500 block">TFC payment</span>-{formatMoneyGBP(inv.tfc_credit)}</div>
                          <div><span className="text-stone-500 block font-semibold text-stone-800">Net due</span><span className="font-semibold">{formatMoneyGBP(inv.net_due)}</span></div>
                        </div>
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}

            {/* PARENT PORTAL TAB */}
            {activeTab === "portal" && (
              <section className="max-w-xl rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
                <h2 className="text-base font-semibold">Parent Portal</h2>
                <select value={portalChildId} onChange={(e) => setPortalChildId(e.target.value)} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                  <option value="">Select child...</option>
                  {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                </select>
                <form onSubmit={handlePortalRotatePin} className="space-y-3 border-t border-stone-200 pt-4">
                  <h3 className="text-sm font-semibold">Update 4-digit Collection PIN</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input name="collection-pin" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="one-time-code" placeholder="New PIN" value={portalPin1} onChange={(e) => setPortalPin1(e.target.value.replace(/\D/g, "").slice(0, 4))} className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    <input name="collection-pin" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="one-time-code" placeholder="Confirm PIN" value={portalPin2} onChange={(e) => setPortalPin2(e.target.value.replace(/\D/g, "").slice(0, 4))} className="pin-masked min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                  </div>
                  <button type="submit" disabled={!portalChildId} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50">
                    Update PIN
                  </button>
                </form>
                <form onSubmit={handleShareHomeVoice} className="border-t border-stone-200 pt-4 space-y-3">
                  <label htmlFor="portal-voice" className="block text-sm font-semibold">Share Home Voice note</label>
                  <textarea id="portal-voice" rows={2} required value={portalVoice} onChange={(e) => setPortalVoice(e.target.value)} placeholder="New words, interests, or anything from home..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                  <button type="submit" disabled={!portalChildId || portalVoiceBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50">
                    {portalVoiceBusy ? "Sharing..." : "Share Home Voice note"}
                  </button>
                </form>
                {portalChildId && (
                  <div className="border-t border-stone-200 pt-4 space-y-2">
                    <h3 className="text-sm font-semibold">Shared Home Voice Notes</h3>
                    {observations.filter((o) => o.child_id === portalChildId && o.source_type === "parent").length === 0 ? (
                      <p className="text-xs text-stone-500">No Home Voice notes shared yet for this child.</p>
                    ) : (
                      observations
                        .filter((o) => o.child_id === portalChildId && o.source_type === "parent")
                        .slice(0, 5)
                        .map((o) => (
                          <div key={o.id} className="rounded-xl border border-stone-200 p-2.5 text-xs space-y-0.5">
                            <p className="text-stone-800">{o.parent_carer_contribution || o.notice}</p>
                            <p className="text-stone-400">{formatDateTimeUK(o.created_at)}</p>
                          </div>
                        ))
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* SAFER SLEEP CHECK MODAL */}
      {sleepCheckTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleLogSleepCheck} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <h2 className="text-base font-semibold">Log safer sleep check — {sleepCheckTarget.child_label || "Child"}</h2>
            <div>
              <label htmlFor="sc-pos" className="block text-xs font-medium mb-1">Sleep position</label>
              <select id="sc-pos" value={sleepCheckForm.position} onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, position: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                <option>Back</option>
                <option>Side</option>
                <option>Front – repositioned</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={sleepCheckForm.breathingNormal} onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, breathingNormal: e.target.checked })} />
              Breathing normal
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={sleepCheckForm.adultInRoomConfirmed} onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, adultInRoomConfirmed: e.target.checked })} />
              Adult in room confirmed (required under 6m)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={sleepCheckForm.cotEmptyConfirmed} onChange={(e) => setSleepCheckForm({ ...sleepCheckForm, cotEmptyConfirmed: e.target.checked })} />
              Cot empty confirmed (required 12m and under)
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSleepCheckTarget(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Cancel</button>
              <button type="submit" className="min-h-[44px] px-4 rounded-lg bg-[#B54708] text-white text-sm font-medium">Save check</button>
            </div>
          </form>
        </div>
      )}

      {/* SIGN-OUT MODAL */}
      {signOutChild && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-semibold mb-1">
              Sign out {signOutChild.first_name} {signOutChild.last_name}
            </h2>
            <form onSubmit={handleConfirmSignOut} className="space-y-4 mt-3">
              <div>
                <label htmlFor="so-collector" className="block text-xs font-medium mb-1">Authorised collector *</label>
                <input
                  id="so-collector"
                  required
                  value={signOutCollector}
                  onChange={(e) => setSignOutCollector(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                />
              </div>

              {!signOutNoPinMode ? (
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
                  <label htmlFor="so-reason" className="block text-xs font-medium mb-1">
                    Reason for releasing without PIN (min 10 chars) *
                  </label>
                  <textarea
                    id="so-reason"
                    rows={2}
                    value={signOutReason}
                    onChange={(e) => setSignOutReason(e.target.value)}
                    placeholder="e.g. Parent forgot PIN; photo ID verified by manager."
                    className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-stone-500">
                    At least 10 characters ({signOutReason.trim().length}/10)
                  </p>
                </div>
              )}

              {isManagerOrDsl && (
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
                  disabled={signOutBusy || (signOutNoPinMode && signOutReason.trim().length < 10)}
                  className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium disabled:opacity-50"
                >
                  {signOutBusy ? "Confirming..." : "Confirm sign out"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHILD PROFILE & MANAGER PIN RESET MODAL */}
      {profileChild && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold">
                  {profileChild.first_name} {profileChild.last_name}
                </h2>
                <p className="text-xs text-stone-500">
                  DOB: {profileChild.date_of_birth} · {calculateAgeInMonths(profileChild.date_of_birth) ?? "—"} months
                </p>
              </div>
              <button type="button" onClick={() => setProfileChild(null)} className="text-sm text-stone-500 px-2 py-1">
                Close
              </button>
            </div>

            {isManagerOrDsl && (
              <form onSubmit={handleResetPin} className="border-t border-stone-200 pt-4 space-y-3">
                <h3 className="text-sm font-semibold">Set / reset collection PIN</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="rp-1" className="block text-xs font-medium mb-1">New 4-digit PIN</label>
                    <input
                      id="rp-1"
                      name="collection-pin"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      autoComplete="one-time-code"
                      value={newPin1}
                      onChange={(e) => setNewPin1(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="rp-2" className="block text-xs font-medium mb-1">Confirm PIN</label>
                    <input
                      id="rp-2"
                      name="collection-pin"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      autoComplete="one-time-code"
                      value={newPin2}
                      onChange={(e) => setNewPin2(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                    />
                  </div>
                </div>
                {pinError && <p className="text-sm text-red-700">{pinError}</p>}
                <button type="submit" disabled={pinBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                  {pinBusy ? "Saving..." : "Save new PIN"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* APDR DETAIL, EDIT & STAGE PROGRESSION MODAL (Priority 1B) */}
      {selectedApdr && apdrEditForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">
                  APDR Cycle — {(() => {
                    const ch = childrenRoster.find((x) => x.id === selectedApdr.child_id);
                    return ch ? `${ch.first_name} ${ch.last_name}` : "Child";
                  })()}
                </h2>
                <p className="text-xs text-stone-500">
                  Current Stage: <strong>{selectedApdr.apdr_stage}</strong> · Created {formatDateTimeUK(selectedApdr.created_at)}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedApdr(null)} className="text-sm text-stone-500 px-2 py-1">
                Close
              </button>
            </div>

            {/* Quick Stage Progression Bar */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-stone-50 border border-stone-200 p-3">
              <span className="text-xs font-medium text-stone-600 mr-1">Move stage:</span>
              {APDR_STAGES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={apdrEditBusy || selectedApdr.apdr_stage === st}
                  onClick={() => handleUpdateApdr(null, st)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium ${
                    selectedApdr.apdr_stage === st
                      ? "bg-[#0B5D44] text-white"
                      : "bg-white border border-stone-300 text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <form onSubmit={handleUpdateApdr} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Area of need</label>
                  <select value={apdrEditForm.areaOfNeed} onChange={(e) => setApdrEditForm({ ...apdrEditForm, areaOfNeed: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                    {SEND_AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Review date</label>
                  <input type="date" value={apdrEditForm.reviewDate} onChange={(e) => setApdrEditForm({ ...apdrEditForm, reviewDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Strengths *</label>
                <textarea rows={2} required value={apdrEditForm.strengths} onChange={(e) => setApdrEditForm({ ...apdrEditForm, strengths: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Targets *</label>
                <textarea rows={2} required value={apdrEditForm.targets} onChange={(e) => setApdrEditForm({ ...apdrEditForm, targets: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Strategies *</label>
                <textarea rows={2} required value={apdrEditForm.strategies} onChange={(e) => setApdrEditForm({ ...apdrEditForm, strategies: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Responsible lead</label>
                  <input value={apdrEditForm.responsibleLead} onChange={(e) => setApdrEditForm({ ...apdrEditForm, responsibleLead: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Review outcome</label>
                  <input value={apdrEditForm.reviewOutcome} onChange={(e) => setApdrEditForm({ ...apdrEditForm, reviewOutcome: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">History note for this update (optional)</label>
                <input value={apdrEditForm.stageNote} onChange={(e) => setApdrEditForm({ ...apdrEditForm, stageNote: e.target.value })} placeholder="e.g. Reviewed with parents and SENCO..." className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedApdr(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Close</button>
                <button type="submit" disabled={apdrEditBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                  {apdrEditBusy ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>

            {/* APDR History Timeline */}
            <div className="border-t border-stone-200 pt-3 space-y-2">
              <h3 className="text-xs font-semibold text-stone-700">Cycle History ({Array.isArray(selectedApdr.history) ? selectedApdr.history.length : 0})</h3>
              {!Array.isArray(selectedApdr.history) || selectedApdr.history.length === 0 ? (
                <p className="text-xs text-stone-500">No history entries yet.</p>
              ) : (
                selectedApdr.history.map((h, idx) => (
                  <div key={idx} className="rounded-lg bg-stone-50 p-2 text-xs">
                    <span className="font-semibold">{h.stage || "Update"}</span> · {h.by || "Staff"} · {formatDateTimeUK(h.at)}
                    {h.note && <p className="text-stone-700 mt-0.5">{h.note}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TWO-YEAR CHECK DETAIL & EDIT MODAL (Priority 1B) */}
      {selectedTyc && tycEditForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">
                  Two-Year Check — {(() => {
                    const ch = childrenRoster.find((x) => x.id === selectedTyc.child_id);
                    return ch ? `${ch.first_name} ${ch.last_name}` : "Child";
                  })()}
                </h2>
                <p className="text-xs text-stone-500">
                  Practitioner: {selectedTyc.practitioner || "—"} · Saved {formatDateTimeUK(selectedTyc.created_at)}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedTyc(null)} className="text-sm text-stone-500 px-2 py-1">
                Close
              </button>
            </div>

            <form onSubmit={handleUpdateTwoYearCheck} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Completed date</label>
                  <input type="date" value={tycEditForm.completedDate} onChange={(e) => setTycEditForm({ ...tycEditForm, completedDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Health Visitor date</label>
                  <input type="date" value={tycEditForm.healthVisitorDate} onChange={(e) => setTycEditForm({ ...tycEditForm, healthVisitorDate: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Parents' Voice</label>
                <textarea rows={2} value={tycEditForm.parentVoice} onChange={(e) => setTycEditForm({ ...tycEditForm, parentVoice: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Communication and Language</label>
                <textarea rows={2} value={tycEditForm.clSummary} onChange={(e) => setTycEditForm({ ...tycEditForm, clSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Physical Development</label>
                <textarea rows={2} value={tycEditForm.pdSummary} onChange={(e) => setTycEditForm({ ...tycEditForm, pdSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Personal, Social and Emotional Development</label>
                <textarea rows={2} value={tycEditForm.psedSummary} onChange={(e) => setTycEditForm({ ...tycEditForm, psedSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Areas less than expected</label>
                <textarea rows={2} value={tycEditForm.areasLessThanExpected} onChange={(e) => setTycEditForm({ ...tycEditForm, areasLessThanExpected: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Delay concerns</label>
                <textarea rows={2} value={tycEditForm.delayConcerns} onChange={(e) => setTycEditForm({ ...tycEditForm, delayConcerns: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Planned strategies</label>
                <textarea rows={2} value={tycEditForm.plannedStrategies} onChange={(e) => setTycEditForm({ ...tycEditForm, plannedStrategies: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Update note (optional)</label>
                <input value={tycEditForm.editNote} onChange={(e) => setTycEditForm({ ...tycEditForm, editNote: e.target.value })} placeholder="e.g. Added Health Visitor review date..." className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedTyc(null)} className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm">Close</button>
                <button type="submit" disabled={tycEditBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                  {tycEditBusy ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>

            {/* Two-Year Check History */}
            <div className="border-t border-stone-200 pt-3 space-y-2">
              <h3 className="text-xs font-semibold text-stone-700">History ({Array.isArray(selectedTyc.history) ? selectedTyc.history.length : 0})</h3>
              {!Array.isArray(selectedTyc.history) || selectedTyc.history.length === 0 ? (
                <p className="text-xs text-stone-500">No edit history yet.</p>
              ) : (
                selectedTyc.history.map((h, idx) => (
                  <div key={idx} className="rounded-lg bg-stone-50 p-2 text-xs">
                    <strong>{h.by || "Staff"}</strong> · {formatDateTimeUK(h.at)}
                    {h.note && <p className="text-stone-700 mt-0.5">{h.note}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* FIXED-POSITION LAYOUT-SAFE TOAST */}
      {toast && (
        <div
          aria-live="polite"
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 sm:bottom-6 z-50 max-w-sm w-[calc(100%-2rem)] rounded-xl px-4 py-3 shadow-lg border text-sm flex items-center justify-between gap-3 ${
            toast.tone === "success"
              ? "bg-emerald-900 text-white border-emerald-800"
              : "bg-red-900 text-white border-red-800"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
