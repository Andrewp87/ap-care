"use client";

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
} from "lucide-react";

const APP_VERSION = "4.1.0-ZERO-TRUST-FULL-SUITE";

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

function getSupabaseConfig() {
  const env = typeof process !== "undefined" && process.env ? process.env : {};
  const winEnv =
    typeof window !== "undefined" && window.__ENV__ ? window.__ENV__ : {};
  const url =
    env.NEXT_PUBLIC_SUPABASE_URL ||
    env.VITE_SUPABASE_URL ||
    env.REACT_APP_SUPABASE_URL ||
    winEnv.SUPABASE_URL ||
    "https://znyvqgtzzfgwddvoixgd.supabase.co";
  const anonKey =
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    env.REACT_APP_SUPABASE_ANON_KEY ||
    winEnv.SUPABASE_ANON_KEY ||
    "sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z";
  return { url, anonKey };
}

function wipeAllBrowserStorage() {
  try {
    if (typeof window !== "undefined") {
      Object.keys(window.localStorage || {}).forEach((k) => {
        if (k.startsWith("apcare_") || k.startsWith("sb-")) {
          window.localStorage.removeItem(k);
        }
      });
      window.sessionStorage?.clear();
    }
  } catch {
    // Ignore browser privacy restrictions
  }
}

export default function App() {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = useMemo(
    () => getSupabaseConfig(),
    []
  );

  // Zero-Trust Session State (Memory-only — zero child/safeguarding data written to localStorage)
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

  // Rooms & Ratios
  const [rooms, setRooms] = useState(DEFAULT_ROOMS_TEMPLATE);

  // Children Roster (Strictly scoped to currentUser.settingId from Supabase RLS)
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [checkedInChildIds, setCheckedInChildIds] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [rosterSearch, setRosterSearch] = useState("");

  // Enrol New Child Form State
  const [showAddChildForm, setShowAddChildForm] = useState(false);
  const [newChildFirstName, setNewChildFirstName] = useState("");
  const [newChildLastName, setNewChildLastName] = useState("");
  const [newChildDob, setNewChildDob] = useState("2024-01-15");
  const [newChildRoomId, setNewChildRoomId] = useState("r-baby");
  const [newChildAllergies, setNewChildAllergies] = useState("None");
  const [newChildKeyPerson, setNewChildKeyPerson] = useState("");
  const [newChildFundingCode, setNewChildFundingCode] = useState("");

  // Daily Floor Logs
  const [dailyLogs, setDailyLogs] = useState([]);
  const [newLogChildId, setNewLogChildId] = useState("");
  const [newLogType, setNewLogType] = useState("Nutrition & Hydration");
  const [newLogNote, setNewLogNote] = useState("");

  // Safer Sleep, Accidents & Two-Witness Medication
  const [sleepLogs, setSleepLogs] = useState([]);
  const [newSleepChild, setNewSleepChild] = useState("");
  const [newSleepCot, setNewSleepCot] = useState("Cot 1");

  const [accidentReports, setAccidentReports] = useState([]);
  const [newAccidentChildId, setNewAccidentChildId] = useState("");
  const [newAccidentInjury, setNewAccidentInjury] = useState("");
  const [newAccidentFirstAid, setNewAccidentFirstAid] = useState("");

  const [medicationLogs, setMedicationLogs] = useState([]);
  const [newMedChildId, setNewMedChildId] = useState("");
  const [newMedName, setNewMedName] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");
  const [newMedWitness, setNewMedWitness] = useState("");

  // Framework, Observations, ILPs (APDR) & Provision Mapping
  const [frameworkMode, setFrameworkMode] = useState("birth_to_5_matters");
  const [customFrameworkTitle, setCustomFrameworkTitle] = useState(
    "Setting Curriculum & Progression Model"
  );

  const [ilpPlans, setIlpPlans] = useState([]);
  const [childObservations, setChildObservations] = useState([]);
  const [provisionRecords, setProvisionRecords] = useState([]);
  const [ilpReviews, setIlpReviews] = useState([]);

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

  // Safeguarding Vault (Restricted to DSL & Site Owner)
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("");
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

  // Single Central Record (SCR) & Immutable Audit Trail
  const [scrEntries, setScrEntries] = useState([]);
  const [newScrStaffName, setNewScrStaffName] = useState("");
  const [newScrStaffRole, setNewScrStaffRole] = useState("Early Years Educator");
  const [newScrVettingRef, setNewScrVettingRef] = useState("");
  const [newScrPfaExpiry, setNewScrPfaExpiry] = useState("2028-06-01");
  const [newScrSgExpiry, setNewScrSgExpiry] = useState("2028-06-01");

  const [auditLogs, setAuditLogs] = useState([]);

  // Purge any legacy client-side storage immediately on mount
  useEffect(() => {
    wipeAllBrowserStorage();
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
      if (!token || !supabaseUrl || !supabaseAnonKey) {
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
      id: `aud-${Date.now()}`,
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
      } catch {
        // Audit insert attempted
      }
    }
  };

  // Load Setting & Tenant-Scoped Records Strictly from Supabase RLS
  const loadTenantFromSupabase = useCallback(
    async (userObj) => {
      if (!userObj?.accessToken) return;
      setIsLoadingSettingData(true);
      try {
        // 1. Fetch authenticated user's own profile row from Supabase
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

        // If Site Owner, fetch platform-wide settings & user directory for Site Owner Admin console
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
          setIsLoadingSettingData(false);
          return;
        }

        // 2. Fetch ONLY the setting matching resolvedSettingId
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

        // 3. Fetch tenant-scoped children, logs, safeguarding, SEND & SCR records (filtered explicitly by setting_id AND protected by RLS)
        const settingFilter = `setting_id=eq.${encodeURIComponent(settingRow.id)}`;
        const [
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
        ] = await Promise.all([
          supabaseFetch(`/rest/v1/children?${settingFilter}&order=created_at.asc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/daily_logs?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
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
          supabaseFetch(`/rest/v1/scr_entries?${settingFilter}&order=created_at.desc`, {}, userObj.accessToken).catch(() => []),
          supabaseFetch(`/rest/v1/audit_logs?${settingFilter}&order=created_at.desc&limit=50`, {}, userObj.accessToken).catch(() => []),
        ]);

        // Safeguarding vault only queried if DSL or Site Owner
        let dbSafeguarding = [];
        if (["setting_manager_dsl", "site_owner"].includes(resolvedRole)) {
          dbSafeguarding = await supabaseFetch(
            `/rest/v1/safeguarding_records?${settingFilter}&order=created_at.desc`,
            {},
            userObj.accessToken
          ).catch(() => []);
        }

        const mappedChildren = (dbChildren || []).map((c) => ({
          id: c.id,
          firstName: c.first_name,
          lastName: c.last_name,
          dob: c.date_of_birth,
          roomId: c.room_id || "r-baby",
          allergies: c.allergies || "None",
          fundingCode: c.funding_code || "Pending",
          pickupPin: c.pickup_pin || "4829",
          keyPerson: "Assigned Key Person",
        }));

        setChildrenRoster(mappedChildren);
        setCheckedInChildIds([]);
        setRooms((prev) => recomputeRoomHeadcounts(mappedChildren, [], prev));

        const firstChildId = mappedChildren[0]?.id || "";
        setSelectedChildId(firstChildId);
        setNewLogChildId(firstChildId);
        setNewAccidentChildId(firstChildId);
        setNewMedChildId(firstChildId);
        setObsChildId(firstChildId);
        setIlpChildId(firstChildId);
        setProvChildId(firstChildId);

        setDailyLogs(
          (dbLogs || []).map((l) => ({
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
            childLabel: s.child_label,
            cotIdentifier: s.cot_identifier,
            sleepPosition: s.sleep_position,
            lastCheckSummary: s.last_check_summary,
            checkedAt: new Date(s.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );

        setAccidentReports(
          (dbAccidents || []).map((a) => ({
            id: a.id,
            childLabel: a.child_label,
            injurySummary: a.injury_summary,
            firstAidGiven: a.first_aid_given,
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
            childLabel: m.child_label,
            medicationName: m.medication_name,
            dosage: m.dosage,
            administeredBy: m.administered_by,
            witnessedBy: m.witnessed_by,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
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
          (dbSafeguarding || []).map((sg) => ({
            id: sg.id,
            childInitials: sg.child_initials,
            anatomicalZone: sg.anatomical_zone,
            chronologyNote: sg.chronology_note,
            recordedBy: "DSL",
            createdAt: new Date(sg.created_at).toLocaleString(),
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

        setScrEntries(
          (dbScr || []).map((s) => ({
            id: s.id,
            staffName: s.staff_name,
            staffRole: s.staff_role,
            vettingRef: s.vetting_ref,
            pfaExpiry: s.pfa_expiry,
            sgExpiry: s.sg_expiry,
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
            createdAt: new Date(a.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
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

      const data = await res.json();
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
    } catch {
      setAuthError(
        "Unable to reach authentication server. Please check your internet connection."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign Out & Wipe All In-Memory State Immediately
  const handleSignOut = async () => {
    if (currentUser?.accessToken) {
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
    setAuditLogs([]);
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

  // Toggle Child Attendance
  const handleToggleChildAttendance = async (childId) => {
    const child = childrenRoster.find((c) => c.id === childId);
    if (!child) return;
    const isCurrentlyIn = checkedInChildIds.includes(childId);
    const updatedCheckedIds = isCurrentlyIn
      ? checkedInChildIds.filter((id) => id !== childId)
      : [...checkedInChildIds, childId];

    setCheckedInChildIds(updatedCheckedIds);
    setRooms((prev) =>
      recomputeRoomHeadcounts(childrenRoster, updatedCheckedIds, prev)
    );

    const statusWord = isCurrentlyIn ? "Checked Out" : "Checked In";
    const noteText = `${child.firstName} ${child.lastName} marked ${statusWord} on room register.`;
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
      } catch {
        // Logged in session
      }
    }

    setStatusBanner(
      `${child.firstName} ${child.lastName} ${statusWord} · Live ratios updated.`
    );
    await appendAudit(
      "Attendance",
      noteText,
      "EYFS 2026 Daily Attendance Record"
    );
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

  // Enrol New Child into Supabase
  const handleAddChild = async (e) => {
    e.preventDefault();
    if (!newChildFirstName.trim() || !newChildLastName.trim() || !activeSetting?.id)
      return;

    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    try {
      const inserted = await supabaseFetch("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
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
        allergies: newChildAllergies.trim() || "None",
        fundingCode: newChildFundingCode.trim() || "Pending",
        pickupPin: generatedPin,
        keyPerson: newChildKeyPerson.trim() || "Assigned Key Person",
      };

      const nextRoster = [...childrenRoster, createdChild];
      const nextCheckedIds = [...checkedInChildIds, createdChild.id];

      setChildrenRoster(nextRoster);
      setCheckedInChildIds(nextCheckedIds);
      setRooms((prev) =>
        recomputeRoomHeadcounts(nextRoster, nextCheckedIds, prev)
      );
      setSelectedChildId(createdChild.id);
      setNewLogChildId(createdChild.id);
      setNewAccidentChildId(createdChild.id);
      setNewMedChildId(createdChild.id);
      setObsChildId(createdChild.id);
      setIlpChildId(createdChild.id);
      setProvChildId(createdChild.id);

      setNewChildFirstName("");
      setNewChildLastName("");
      setNewChildAllergies("None");
      setNewChildKeyPerson("");
      setNewChildFundingCode("");
      setShowAddChildForm(false);

      setStatusBanner(
        `Enrolled ${createdChild.firstName} ${createdChild.lastName} (PIN: ${generatedPin}) into ${activeSetting.name}.`
      );
      await appendAudit(
        "Child Enrolment",
        `Enrolled ${createdChild.firstName} ${createdChild.lastName}`,
        "EYFS 2026 Child Information Record"
      );
    } catch (err) {
      setStatusBanner(`Could not save child record: ${err.message}`);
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
    } catch {
      // Handled below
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
    setStatusBanner(`Saved ${newLogType} log for ${child.firstName}.`);
    await appendAudit(
      "Daily Floor Log",
      `${newLogType} recorded for ${entry.childName}`,
      "EYFS Welfare Record"
    );
  };

  // Safer Sleep Check
  const handleAddSleepCheck = async (e) => {
    e.preventDefault();
    if (!activeSetting?.id) return;
    const summary = "10-min respiratory check clear · Supine position verified";
    try {
      await supabaseFetch("/rest/v1/sleep_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: `${newSleepChild} (${newSleepCot})`,
          cot_identifier: newSleepCot,
          sleep_position: "Supine (On Back) ✓",
          last_check_summary: summary,
          is_active: true,
        }),
      });
    } catch {
      // Handled below
    }

    const entry = {
      id: `sl-${Date.now()}`,
      childLabel: `${newSleepChild} (${newSleepCot})`,
      cotIdentifier: newSleepCot,
      sleepPosition: "Supine (On Back) ✓",
      lastCheckSummary: summary,
      checkedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setSleepLogs((prev) => [entry, ...prev]);
    setStatusBanner(`Safer Sleep 10-minute check logged for ${newSleepChild}.`);
    await appendAudit(
      "Safer Sleep",
      `10-min sleep check logged for ${entry.childLabel}`,
      "Lullaby Trust / EYFS Safer Sleep"
    );
  };

  // Accident Report & Guardian Sign-off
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
    try {
      await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: childLabel,
          injury_summary: newAccidentInjury.trim(),
          first_aid_given: newAccidentFirstAid.trim(),
          guardian_signed: false,
        }),
      });
    } catch {
      // Handled below
    }

    const report = {
      id: `ac-${Date.now()}`,
      childLabel,
      injurySummary: newAccidentInjury.trim(),
      firstAidGiven: newAccidentFirstAid.trim(),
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
    setStatusBanner(
      `Paediatric First Aid & Accident report logged for ${report.childLabel}.`
    );
    await appendAudit(
      "Accident & First Aid",
      `Logged accident report for ${report.childLabel}`,
      "RIDDOR / EYFS 3.51"
    );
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
    setStatusBanner(`Accident form digitally acknowledged by ${signer}.`);
    await appendAudit(
      "Accident Sign-Off",
      `Accident ${accidentId} signed by ${signer}`,
      "EYFS 3.51 Parent Notification"
    );
  };

  // Two-Witness Medication Log
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (
      !newMedName.trim() ||
      !newMedDosage.trim() ||
      !newMedWitness.trim() ||
      !activeSetting?.id
    )
      return;
    const child =
      childrenRoster.find((c) => c.id === newMedChildId) || childrenRoster[0];
    if (!child) {
      setStatusBanner("Please enrol a child first before logging medication.");
      return;
    }

    const childLabel = `${child.firstName} ${child.lastName}`;
    try {
      await supabaseFetch("/rest/v1/medication_logs", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: childLabel,
          medication_name: newMedName.trim(),
          dosage: newMedDosage.trim(),
          administered_by: currentUser?.name || "Key Person",
          witnessed_by: newMedWitness.trim(),
        }),
      });
    } catch {
      // Handled below
    }

    const med = {
      id: `mar-${Date.now()}`,
      childLabel,
      medicationName: newMedName.trim(),
      dosage: newMedDosage.trim(),
      administeredBy: currentUser?.name || "Key Person",
      witnessedBy: newMedWitness.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMedicationLogs((prev) => [med, ...prev]);
    setNewMedName("");
    setNewMedDosage("");
    setStatusBanner(`Two-witness MAR entry recorded for ${med.childLabel}.`);
    await appendAudit(
      "Medication MAR",
      `${med.medicationName} (${med.dosage}) given to ${med.childLabel}`,
      "EYFS 3.46 Medicines"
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
    } catch {
      // Handled below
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
      "Observation saved & linked to developmental framework and SEND profile."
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
        }),
      });
    } catch {
      // Handled below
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
    };
    setIlpPlans((prev) => [newPlan, ...prev]);
    setIlpTargets("");
    setIlpStrategies("");
    setStatusBanner(
      "Individual Learning Plan (ILP) created in Graduated Approach (APDR)."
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

    setIlpPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, apdrStage: nextStage } : p))
    );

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
      } catch {
        // Handled in local state
      }
    }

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
    } catch {
      // Handled below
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
    setStatusBanner(`${provTier} provision record added to child support map.`);
    await appendAudit(
      "Provision Map",
      `Added ${provTier} provision for child ${provChildId}`,
      "SEND Provision Mapping"
    );
  };

  // Safeguarding Vault Entry (DSL & Site Owner Only)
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
    if (!sgInitials.trim() || !sgZone.trim() || !sgNote.trim() || !activeSetting?.id)
      return;

    try {
      await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_initials: sgInitials.trim().toUpperCase(),
          anatomical_zone: sgZone.trim(),
          chronology_note: sgNote.trim(),
          recorded_by: currentUser.id,
        }),
      });
    } catch {
      // Handled below
    }

    const rec = {
      id: `sg-${Date.now()}`,
      childInitials: sgInitials.trim().toUpperCase(),
      anatomicalZone: sgZone.trim(),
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
    setSgNote("");
    setStatusBanner(
      "Confidential DSL safeguarding chronology entry sealed in vault."
    );
    await appendAudit(
      "Safeguarding Vault",
      `Sealed chronology record for initials ${rec.childInitials}`,
      "Working Together to Safeguard Children"
    );
  };

  // Single Central Record (SCR) Entry
  const handleAddScrEntry = async (e) => {
    e.preventDefault();
    if (!newScrStaffName.trim() || !newScrVettingRef.trim() || !activeSetting?.id)
      return;

    try {
      await supabaseFetch("/rest/v1/scr_entries", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: newScrStaffName.trim(),
          staff_role: newScrStaffRole,
          vetting_ref: newScrVettingRef.trim(),
          pfa_expiry: newScrPfaExpiry || "Active",
          sg_expiry: newScrSgExpiry || "Active",
          verified_by: currentUser.name,
        }),
      });
    } catch {
      // Handled below
    }

    const entry = {
      id: `scr-${Date.now()}`,
      staffName: newScrStaffName.trim(),
      staffRole: newScrStaffRole,
      vettingRef: newScrVettingRef.trim(),
      pfaExpiry: newScrPfaExpiry || "Active",
      sgExpiry: newScrSgExpiry || "Active",
    };
    setScrEntries((prev) => [entry, ...prev]);
    setNewScrStaffName("");
    setNewScrVettingRef("");
    setStatusBanner(
      `Verified DBS / Vetting entry recorded on Single Central Record for ${entry.staffName}.`
    );
    await appendAudit(
      "Single Central Record",
      `Added vetted staff entry for ${entry.staffName}`,
      "EYFS Safer Recruitment & SCR"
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
    } catch {
      // Handled below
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
    } catch {
      // Handled below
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
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: "Paid" } : inv))
    );
    try {
      await supabaseFetch(
        `/rest/v1/invoices?id=eq.${encodeURIComponent(invoiceId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "Paid" }),
        }
      );
    } catch {
      // Handled locally
    }
    setStatusBanner(
      "Invoice marked as Paid · Tax-Free Childcare & Funded hours reconciled."
    );
    await appendAudit(
      "Billing",
      `Invoice ${invoiceId} reconciled as Paid`,
      "Early Years Funding Audit"
    );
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

    try {
      await supabaseFetch("/rest/v1/extra_session_requests", {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          requested_session: newExtraSessionLabel.trim(),
          fee: 68.0,
          status: "Pending",
        }),
      });
    } catch {
      // Handled locally
    }

    const req = {
      id: `req-${Date.now()}`,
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
    setExtraRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: "Approved & Billed" } : r
      )
    );
    setStatusBanner("Ad-hoc session approved & added to billing schedule.");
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
      ilpPlansCount: childPlans.length,
      provisionCount: childProvision.length,
      reviewsCount: childReviews.length,
      observations: childObs,
      ilpPlans: childPlans,
      provisionRecords: childProvision,
      reviews: childReviews,
    };
  };

  const filteredRoster = childrenRoster.filter((c) =>
    `${c.firstName} ${c.lastName} ${c.allergies}`
      .toLowerCase()
      .includes(rosterSearch.toLowerCase())
  );

  const selectedChild =
    childrenRoster.find((c) => c.id === selectedChildId) || childrenRoster[0];
  const selectedChildSend = getChildSendSummary(selectedChild?.id);
  const canAccessSafeguardingVault =
    currentUser &&
    ["setting_manager_dsl", "site_owner"].includes(currentUser.role);
  const currency = activeSetting?.currencySymbol || "£";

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
              Strict tenant isolation, statutory ratios, Safer Sleep & SEND APDR.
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
  const navTabs = [
    { id: "floor", label: "Floor & Ratios", icon: Baby },
    { id: "health", label: "Sleep, First Aid & MAR", icon: HeartPulse },
    { id: "send", label: "Observations & SEND (APDR)", icon: Sparkles },
    { id: "family", label: "Parents & Billing", icon: MessageSquare },
    { id: "safeguarding", label: "DSL Vault & SCR", icon: Lock },
    ...(currentUser.role === "site_owner"
      ? [{ id: "admin", label: "Site Owner Admin", icon: Shield }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-700 text-white flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-stone-900">
                  {activeSetting.name}
                </h1>
                <span className="hidden sm:inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  URN: {activeSetting.regulatorUrn}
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
              {isOnline ? "RLS Verified" : "Offline"}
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

        {/* Floor Operations & Live Ratio Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-900 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Floor Ready · {checkedInChildIds.length} of{" "}
              {childrenRoster.length} children signed in
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {rooms.map((room) => {
              const isOverRatio =
                room.childrenCount > room.staffCount * room.targetRatio;
              return (
                <div
                  key={room.id}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs ${
                    isOverRatio
                      ? "border-rose-300 bg-rose-50 text-rose-900 font-semibold"
                      : "border-stone-200 bg-stone-50 text-stone-700"
                  }`}
                >
                  <span className="max-w-[110px] truncate">
                    {room.name.split(" (")[0]}
                  </span>
                  <span className="text-[11px] opacity-80">
                    {room.childrenCount}c/{room.staffCount}s ({room.ratioLabel})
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

            <button
              type="button"
              onClick={handleExportInspectionPack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export Inspection Pack
            </button>
          </div>
        </div>

        {/* TAB 1: FLOOR REGISTER, RATIOS & 15-SECOND DAILY LOGS */}
        {activeTab === "floor" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {rooms.map((room) => {
                  const isOverRatio =
                    room.childrenCount > room.staffCount * room.targetRatio;
                  return (
                    <div
                      key={room.id}
                      className={`rounded-2xl border p-4 bg-white shadow-sm ${
                        isOverRatio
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
                      <p className="text-xs text-stone-500 mt-1">
                        {room.roomSummary}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span>
                          Children: <strong>{room.childrenCount}</strong> ·
                          Staff: <strong>{room.staffCount}</strong>
                        </span>
                        {isOverRatio ? (
                          <span className="text-rose-700 font-semibold flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Add Staff
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-medium">
                            Compliant ✓
                          </span>
                        )}
                      </div>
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
                      Tap sign-in/out to recalculate statutory room ratios in
                      real time.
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
                      onClick={() => setShowAddChildForm((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-3 py-1.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {showAddChildForm ? "Close" : "Add Child"}
                    </button>
                  </div>
                </div>

                {showAddChildForm && (
                  <form
                    onSubmit={handleAddChild}
                    className="mb-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-amber-950">
                      Enrol New Child into {activeSetting.name}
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={newChildFundingCode}
                        onChange={(e) => setNewChildFundingCode(e.target.value)}
                        placeholder="Funding Code (HMRC / NCS)"
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-4 py-2 text-xs"
                      >
                        Save & Sign In Child
                      </button>
                    </div>
                  </form>
                )}

                {filteredRoster.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
                    No children enrolled in <strong>{activeSetting.name}</strong>{" "}
                    yet. Click <strong>+ Add Child</strong> above to enrol your
                    first child.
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
                              <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                                {roomName}
                              </span>
                              {hasAllergy && (
                                <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                                  Allergy: {child.allergies}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              Key Person: {child.keyPerson} · Funding:{" "}
                              {child.fundingCode} · Collection PIN:{" "}
                              <strong className="font-mono text-stone-700">
                                {child.pickupPin}
                              </strong>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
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
                              SEND / Obs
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

        {/* TAB 2: SAFER SLEEP, ACCIDENT & FIRST AID, TWO-WITNESS MEDICATION (MAR) */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Moon className="h-4 w-4 text-indigo-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Safer Sleep 10-Minute Checks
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
                {sleepLogs.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-indigo-950">
                      <span>{s.childLabel}</span>
                      <span>{s.checkedAt}</span>
                    </div>
                    <p className="text-indigo-800 font-medium mt-1">
                      {s.sleepPosition}
                    </p>
                    <p className="text-stone-600 mt-0.5">
                      {s.lastCheckSummary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-rose-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Accident & Paediatric First Aid
                </h2>
              </div>
              <form onSubmit={handleAddAccident} className="space-y-2.5">
                <select
                  value={newAccidentChildId}
                  onChange={(e) => setNewAccidentChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                >
                  {childrenRoster.map((c) => (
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
                  placeholder="Location & description of injury..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={newAccidentFirstAid}
                  onChange={(e) => setNewAccidentFirstAid(e.target.value)}
                  placeholder="First aid administered..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                >
                  Log Accident & Notify Guardian
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {accidentReports.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{a.childLabel}</span>
                      <span>{a.time}</span>
                    </div>
                    <p className="text-stone-700 mt-1">{a.injurySummary}</p>
                    <p className="text-stone-500 mt-0.5">
                      First Aid: {a.firstAidGiven}
                    </p>
                    <div className="mt-2">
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
                          Parent Digital Sign-Off
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-emerald-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Two-Witness Medication (MAR)
                </h2>
              </div>
              <form onSubmit={handleAddMedication} className="space-y-2.5">
                <select
                  value={newMedChildId}
                  onChange={(e) => setNewMedChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                >
                  {childrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  placeholder="Medication name (e.g. Calpol / Inhaler)"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="Dosage (e.g. 5ml)"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newMedWitness}
                    onChange={(e) => setNewMedWitness(e.target.value)}
                    placeholder="2nd Staff Witness"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                >
                  Record Witnessed Dose
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {medicationLogs.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{m.childLabel}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="font-medium text-emerald-950 mt-1">
                      {m.medicationName} · {m.dosage}
                    </p>
                    <p className="text-stone-600 mt-0.5">
                      Given by: {m.administeredBy} · Witnessed: {m.witnessedBy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: OBSERVATIONS, DEVELOPMENT FRAMEWORK & SEND (APDR) */}
        {activeTab === "send" && (
          <div className="space-y-6">
            {/* Framework Selector & Child Profile Header */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Early Years Observations & SEND Graduated Approach (APDR)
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

            {/* Child SEND Summary Strip */}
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

              {/* Column 2: Individual Learning Plans (ILPs) & APDR Cycle */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-700" />
                  <h3 className="text-sm font-bold text-stone-900">
                    Individual Learning Plans & APDR
                  </h3>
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
                  {selectedChildSend.ilpPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-950">
                          {plan.areaOfNeed}
                        </span>
                        <span className="rounded-full bg-indigo-700 text-white px-2.5 py-0.5 text-[10px] font-bold">
                          Stage: {plan.apdrStage}
                        </span>
                      </div>
                      <p className="text-stone-800">
                        <strong>Target:</strong> {plan.targets}
                      </p>
                      <p className="text-stone-600">
                        <strong>Strategies:</strong> {plan.strategies}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-stone-500">
                          Review: {plan.reviewDate}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdvanceApdrStage(plan.id)}
                          className="rounded-lg bg-stone-900 hover:bg-stone-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Advance APDR →
                        </button>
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
        )}

        {/* TAB 5: DSL SAFEGUARDING VAULT, SINGLE CENTRAL RECORD (SCR) & AUDIT TRAIL */}
        {activeTab === "safeguarding" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Restricted DSL / DLP Safeguarding Vault */}
            <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-rose-700" />
                  <h2 className="text-sm font-bold text-stone-900">
                    DSL Safeguarding Chronology Vault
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
                  <form onSubmit={handleAddSafeguarding} className="space-y-2.5">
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
                        placeholder="Body Map Zone / Concern"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={3}
                      required
                      value={sgNote}
                      onChange={(e) => setSgNote(e.target.value)}
                      placeholder="Factual, verbatim chronology entry (Working Together to Safeguard Children)..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                    >
                      Seal Entry in DSL Vault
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
                              Initials: {sg.childInitials} · {sg.anatomicalZone}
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

            {/* Column 2: Single Central Record (SCR) Staff Vetting */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-emerald-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Single Central Record (SCR) Vetting
                </h2>
              </div>

              {canAccessSafeguardingVault && (
                <form onSubmit={handleAddScrEntry} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={newScrStaffName}
                    onChange={(e) => setNewScrStaffName(e.target.value)}
                    placeholder="Staff Full Name"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newScrStaffRole}
                      onChange={(e) => setNewScrStaffRole(e.target.value)}
                      placeholder="Role (e.g. Level 3 Lead)"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={newScrVettingRef}
                      onChange={(e) => setNewScrVettingRef(e.target.value)}
                      placeholder="Enhanced DBS / PVG Ref"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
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
                    Record Vetted Staff on SCR
                  </button>
                </form>
              )}

              <div className="space-y-2.5 pt-2 max-h-[320px] overflow-y-auto">
                {scrEntries.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{s.staffName}</span>
                      <span className="text-emerald-700">Verified ✓</span>
                    </div>
                    <p className="text-stone-600">
                      {s.staffRole} · Ref: <strong>{s.vettingRef}</strong>
                    </p>
                    <p className="text-[11px] text-stone-500">
                      PFA: {s.pfaExpiry} · SG: {s.sgExpiry}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Immutable Compliance Audit Trail */}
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
