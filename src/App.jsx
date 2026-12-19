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

function friendlyErrorMessage(err) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "No connection – not saved. Check Wi-Fi and try again.";
  }
  const msg = String(err?.message || "");
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return "No connection – not saved. Check Wi-Fi and try again.";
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

  // Layer 1 ITMP Form
  const [itmpForm, setItmpForm] = useState({
    childId: "",
    developmentalArea: "Communication & Language",
    notice: "",
    recognise: "",
    respond: "",
    reflect: "",
    flagForDiscussion: false,
    barrierNote: "",
    linkedIlpId: "",
  });
  const [itmpBusy, setItmpBusy] = useState(false);

  // Layer 2 APDR Form
  const [apdrForm, setApdrForm] = useState({
    childId: "",
    areaOfNeed: "Communication & Interaction",
    apdrStage: "Assess",
    reviewDate: "",
    assessSummary: "",
    planGoal: "",
    doStrategy: "",
    reviewOutcome: "",
  });
  const [apdrBusy, setApdrBusy] = useState(false);

  // Layer 3 Two-Year Check Form
  const [tycForm, setTycForm] = useState({
    childId: "",
    completedDate: ukTodayISO(),
    clSummary: "",
    pdSummary: "",
    psedSummary: "",
    parentVoice: "",
    areasLessThanExpected: "",
    plannedStrategies: "",
  });
  const [tycBusy, setTycBusy] = useState(false);

  // Safeguarding Vault Form (Manager/DSL)
  const [sgForm, setSgForm] = useState({
    childId: "",
    date: ukTodayISO(),
    category: "Observation / Concern",
    summary: "",
    actionTaken: "",
  });
  const [sgBusy, setSgBusy] = useState(false);

  // Family Messaging & Parent Portal Forms
  const [msgForm, setMsgForm] = useState({ childId: "", text: "" });
  const [portalChildId, setPortalChildId] = useState("");
  const [portalPin1, setPortalPin1] = useState("");
  const [portalPin2, setPortalPin2] = useState("");
  const [portalVoice, setPortalVoice] = useState("");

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
    } catch (e) {
      console.error("Tenant hydration failed:", e);
      showToast("error", friendlyErrorMessage(e));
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
      showToast("error", friendlyErrorMessage(e));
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
      setSignOutError(friendlyErrorMessage(err));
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
      setPinError(friendlyErrorMessage(err));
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
      setEnrolError(friendlyErrorMessage(err));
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
      setMarConsentError(friendlyErrorMessage(err));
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
      setMarDoseError(friendlyErrorMessage(err));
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
      setAccError(friendlyErrorMessage(err));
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
      showToast("error", friendlyErrorMessage(e));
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
      showToast("error", friendlyErrorMessage(e));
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
      showToast("error", friendlyErrorMessage(e));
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
      showToast("error", friendlyErrorMessage(e));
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
      showToast("error", friendlyErrorMessage(e));
    }
  };

  // Safer Sleep: Start & Log Check (Sept 2026 rules)
  const handleStartSleep = async (e) => {
    e.preventDefault();
    if (!sleepStartChildId) return;
    const child = childrenRoster.find((c) => c.id === sleepStartChildId);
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
          started_at: ukTimeNow(),
          last_check_at: ukTimeNow(),
          staff_name: profile.full_name || "Staff",
        }),
      });
      if (Array.isArray(created) && created[0]) setSleepLogs((prev) => [created[0], ...prev]);
      setSleepStartChildId("");
      setSleepStartCot("");
      showToast("success", "Sleep session started.");
    } catch (err) {
      console.error("Start sleep failed:", err);
      showToast("error", friendlyErrorMessage(err));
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
    try {
      const created = await supabaseFetch("/rest/v1/sleep_checks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          sleep_log_id: sleepCheckTarget.id,
          checked_by: profile.id,
          position: sleepCheckForm.position,
          breathing_normal: sleepCheckForm.breathingNormal,
          adult_in_room_confirmed: sleepCheckForm.adultInRoomConfirmed,
          cot_empty_confirmed: sleepCheckForm.cotEmptyConfirmed,
          notes: sleepCheckForm.notes.trim() || null,
        }),
      });
      if (Array.isArray(created) && created[0]) setSleepChecks((prev) => [created[0], ...prev]);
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
      showToast("error", friendlyErrorMessage(err));
    }
  };

  // Layer 1: Save ITMP Observation
  const handleSaveItmp = async (e) => {
    e.preventDefault();
    if (!itmpForm.childId || !itmpForm.notice.trim()) {
      showToast("error", "Please select a child and enter what you noticed.");
      return;
    }
    setItmpBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: itmpForm.childId,
          developmental_area: itmpForm.developmentalArea,
          notice: itmpForm.notice.trim(),
          recognise: itmpForm.recognise.trim(),
          respond: itmpForm.respond.trim(),
          reflect: itmpForm.reflect.trim(),
          flag_for_discussion: itmpForm.flagForDiscussion,
          barrier_note: itmpForm.barrierNote.trim() || null,
          linked_ilp_id: itmpForm.linkedIlpId || null,
          practitioner: profile.full_name || "Staff",
        }),
      });
      if (Array.isArray(created) && created[0]) setObservations((prev) => [created[0], ...prev]);
      setItmpForm({
        childId: "",
        developmentalArea: "Communication & Language",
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
      showToast("error", friendlyErrorMessage(err));
    } finally {
      setItmpBusy(false);
    }
  };

  // Layer 2: Save APDR Cycle
  const handleSaveApdr = async (e) => {
    e.preventDefault();
    if (!apdrForm.childId || !apdrForm.areaOfNeed.trim()) {
      showToast("error", "Please select a child and area of need.");
      return;
    }
    setApdrBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/ilp_plans", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: apdrForm.childId,
          area_of_need: apdrForm.areaOfNeed,
          apdr_stage: apdrForm.apdrStage,
          review_date: apdrForm.reviewDate || null,
          assess: { summary: apdrForm.assessSummary.trim() },
          plan: { goal: apdrForm.planGoal.trim() },
          do_stage: { strategy: apdrForm.doStrategy.trim() },
          review: { outcome: apdrForm.reviewOutcome.trim() },
        }),
      });
      if (Array.isArray(created) && created[0]) setIlpPlans((prev) => [created[0], ...prev]);
      setApdrForm({
        childId: "",
        areaOfNeed: "Communication & Interaction",
        apdrStage: "Assess",
        reviewDate: "",
        assessSummary: "",
        planGoal: "",
        doStrategy: "",
        reviewOutcome: "",
      });
      showToast("success", "APDR cycle saved.");
    } catch (err) {
      console.error("APDR save failed:", err);
      showToast("error", friendlyErrorMessage(err));
    } finally {
      setApdrBusy(false);
    }
  };

  // Layer 3: Save Two-Year Progress Check
  const handleSaveTwoYearCheck = async (e) => {
    e.preventDefault();
    if (!tycForm.childId) {
      showToast("error", "Please select a child.");
      return;
    }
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
          planned_strategies: tycForm.plannedStrategies.trim() || null,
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
        plannedStrategies: "",
      });
      showToast("success", "Two-year progress check saved.");
    } catch (err) {
      console.error("Two-year check save failed:", err);
      showToast("error", friendlyErrorMessage(err));
    } finally {
      setTycBusy(false);
    }
  };

  // DSL Safeguarding Vault Save
  const handleSaveSafeguarding = async (e) => {
    e.preventDefault();
    if (!sgForm.childId || !sgForm.summary.trim()) {
      showToast("error", "Please select a child and enter a summary.");
      return;
    }
    setSgBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: sgForm.childId,
          date: sgForm.date,
          category: sgForm.category,
          summary: sgForm.summary.trim(),
          action_taken: sgForm.actionTaken.trim() || null,
          dsl_name: profile.full_name || "DSL",
          status: "Open",
        }),
      });
      if (Array.isArray(created) && created[0]) setSafeguardingRecords((prev) => [created[0], ...prev]);
      setSgForm({ childId: "", date: ukTodayISO(), category: "Observation / Concern", summary: "", actionTaken: "" });
      showToast("success", "Safeguarding record logged.");
    } catch (err) {
      console.error("Safeguarding save failed:", err);
      showToast("error", friendlyErrorMessage(err));
    } finally {
      setSgBusy(false);
    }
  };

  // Send Family Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgForm.childId || !msgForm.text.trim()) return;
    try {
      const created = await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          child_id: msgForm.childId,
          sender: profile.full_name || "Setting Staff",
          text: msgForm.text.trim(),
          timestamp: ukTimeNow(),
        }),
      });
      if (Array.isArray(created) && created[0]) setMessages((prev) => [created[0], ...prev]);
      setMsgForm({ childId: "", text: "" });
      showToast("success", "Message sent.");
    } catch (err) {
      console.error("Message failed:", err);
      showToast("error", friendlyErrorMessage(err));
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
      showToast("error", friendlyErrorMessage(err));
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
                          <div key={sl.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{sl.child_label || "Child"}</p>
                              <p className="text-xs text-stone-600">{sl.cot_identifier || "Cot"} · Started {sl.started_at || "—"}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSleepCheckTarget(sl)}
                              className="min-h-[44px] px-3 rounded-lg bg-[#B54708] text-white text-xs font-medium"
                            >
                              Log check
                            </button>
                          </div>
                        ))
                    )}
                  </div>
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
                        <select id="itmp-child" required value={itmpForm.childId} onChange={(e) => setItmpForm({ ...itmpForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">Select child...</option>
                          {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="itmp-area" className="block text-xs font-medium mb-1">EYFS Area</label>
                        <select id="itmp-area" value={itmpForm.developmentalArea} onChange={(e) => setItmpForm({ ...itmpForm, developmentalArea: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option>Communication & Language</option>
                          <option>Personal, Social & Emotional Development</option>
                          <option>Physical Development</option>
                          <option>Literacy</option>
                          <option>Mathematics</option>
                          <option>Understanding the World</option>
                          <option>Expressive Arts & Design</option>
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
                    {ilpPlans.length > 0 && (
                      <div>
                        <label htmlFor="itmp-ilp" className="block text-xs font-medium mb-1">One-click link to active ILP target</label>
                        <select id="itmp-ilp" value={itmpForm.linkedIlpId} onChange={(e) => setItmpForm({ ...itmpForm, linkedIlpId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option value="">None</option>
                          {ilpPlans.map((p) => <option key={p.id} value={p.id}>{p.area_of_need} ({p.apdr_stage})</option>)}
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
                    observations.slice(0, 12).map((o) => {
                      const c = childrenRoster.find((x) => x.id === o.child_id);
                      return (
                        <div key={o.id} className="rounded-xl border border-stone-200 p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"} · {o.developmental_area}</p>
                            {o.flag_for_discussion && <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">Flagged</span>}
                          </div>
                          <p className="text-xs text-stone-700"><strong>Notice:</strong> {o.notice}</p>
                          {o.respond && <p className="text-xs text-stone-700"><strong>Respond:</strong> {o.respond}</p>}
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
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="apdr-area" className="block text-xs font-medium mb-1">Area of need</label>
                        <select id="apdr-area" value={apdrForm.areaOfNeed} onChange={(e) => setApdrForm({ ...apdrForm, areaOfNeed: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option>Communication & Interaction</option>
                          <option>Cognition & Learning</option>
                          <option>Social, Emotional & Mental Health</option>
                          <option>Sensory & Physical</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="apdr-stage" className="block text-xs font-medium mb-1">Stage</label>
                        <select id="apdr-stage" value={apdrForm.apdrStage} onChange={(e) => setApdrForm({ ...apdrForm, apdrStage: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                          <option>Assess</option>
                          <option>Plan</option>
                          <option>Do</option>
                          <option>Review</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="apdr-assess" className="block text-xs font-medium mb-1">Assess summary</label>
                      <textarea id="apdr-assess" rows={2} value={apdrForm.assessSummary} onChange={(e) => setApdrForm({ ...apdrForm, assessSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="apdr-plan" className="block text-xs font-medium mb-1">Plan / Target</label>
                      <textarea id="apdr-plan" rows={2} value={apdrForm.planGoal} onChange={(e) => setApdrForm({ ...apdrForm, planGoal: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    </div>
                    <button type="submit" disabled={apdrBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                      {apdrBusy ? "Saving..." : "Save APDR cycle"}
                    </button>
                  </form>
                </section>
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Active APDR Cycles ({ilpPlans.length})</h2>
                  {ilpPlans.length === 0 ? (
                    <p className="text-sm text-stone-500">No APDR cycles recorded yet.</p>
                  ) : (
                    ilpPlans.map((p) => {
                      const c = childrenRoster.find((x) => x.id === p.child_id);
                      return (
                        <div key={p.id} className="rounded-xl border border-stone-200 p-3">
                          <p className="text-sm font-semibold">{c ? `${c.first_name} ${c.last_name}` : "Child"} · {p.area_of_need}</p>
                          <p className="text-xs text-stone-500">Stage: {p.apdr_stage}</p>
                        </div>
                      );
                    })
                  )}
                </section>
              </div>
            )}

            {/* LAYER 3: TWO-YEAR PROGRESS CHECK */}
            {activeTab === "twoyear" && (
              <section className="max-w-2xl rounded-2xl bg-white border border-stone-200 p-5">
                <h2 className="text-base font-semibold mb-3">Two-Year Progress Check</h2>
                <form onSubmit={handleSaveTwoYearCheck} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="tyc-child" className="block text-xs font-medium mb-1">Child *</label>
                      <select id="tyc-child" required value={tycForm.childId} onChange={(e) => setTycForm({ ...tycForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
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
                    <label htmlFor="tyc-cl" className="block text-xs font-medium mb-1">Communication & Language</label>
                    <textarea id="tyc-cl" rows={2} value={tycForm.clSummary} onChange={(e) => setTycForm({ ...tycForm, clSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="tyc-pd" className="block text-xs font-medium mb-1">Physical Development</label>
                    <textarea id="tyc-pd" rows={2} value={tycForm.pdSummary} onChange={(e) => setTycForm({ ...tycForm, pdSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="tyc-psed" className="block text-xs font-medium mb-1">Personal, Social & Emotional Development</label>
                    <textarea id="tyc-psed" rows={2} value={tycForm.psedSummary} onChange={(e) => setTycForm({ ...tycForm, psedSummary: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                  </div>
                  <button type="submit" disabled={tycBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">
                    {tycBusy ? "Saving..." : "Save two-year check"}
                  </button>
                </form>
              </section>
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
              {isManagerOrDsl && (
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">DSL Safeguarding Vault ({safeguardingRecords.length})</h2>
                  <form onSubmit={handleSaveSafeguarding} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select required value={sgForm.childId} onChange={(e) => setSgForm({ ...sgForm, childId: e.target.value })} className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                      <option value="">Select child...</option>
                      {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                    </select>
                    <input type="date" value={sgForm.date} onChange={(e) => setSgForm({ ...sgForm, date: e.target.value })} className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm" />
                    <textarea rows={2} required placeholder="Summary of concern..." value={sgForm.summary} onChange={(e) => setSgForm({ ...sgForm, summary: e.target.value })} className="sm:col-span-2 rounded-lg border border-stone-300 p-2 text-sm" />
                    <button type="submit" disabled={sgBusy} className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium w-fit">
                      {sgBusy ? "Saving..." : "Log concern"}
                    </button>
                  </form>
                </section>
              )}
              </div>
            )}

            {/* FAMILIES & BILLING TAB */}
            {activeTab === "families" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Family Messages</h2>
                  <form onSubmit={handleSendMessage} className="space-y-3">
                    <select required value={msgForm.childId} onChange={(e) => setMsgForm({ ...msgForm, childId: e.target.value })} className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white">
                      <option value="">Select child...</option>
                      {childrenRoster.map((c) => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
                    </select>
                    <textarea rows={2} required placeholder="Write a message to parents..." value={msgForm.text} onChange={(e) => setMsgForm({ ...msgForm, text: e.target.value })} className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                    <button type="submit" className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium">Send message</button>
                  </form>
                </section>
                <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                  <h2 className="text-base font-semibold">Invoices ({invoices.length})</h2>
                  {invoices.length === 0 ? (
                    <p className="text-sm text-stone-500">No invoices issued yet.</p>
                  ) : (
                    invoices.map((inv) => (
                      <div key={inv.id} className="rounded-xl border border-stone-200 p-3 text-sm flex justify-between">
                        <span>{inv.period}</span>
                        <span className="font-medium">{inv.status}</span>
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
                <div className="border-t border-stone-200 pt-4 space-y-2">
                  <label htmlFor="portal-voice" className="block text-sm font-semibold">Share Home Voice note</label>
                  <textarea id="portal-voice" rows={2} value={portalVoice} onChange={(e) => setPortalVoice(e.target.value)} placeholder="New words, interests, or anything from home..." className="w-full rounded-lg border border-stone-300 p-2 text-sm" />
                </div>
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
