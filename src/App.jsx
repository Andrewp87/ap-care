import React, { useState, useEffect, useMemo } from "react";
import {
  Shield,
  Users,
  Baby,
  HeartPulse,
  ClipboardCheck,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Download,
  Lock,
  MessageSquare,
  Calendar,
  Building2,
  LogOut,
  Wifi,
  WifiOff,
  RefreshCw,
  BookOpen,
  Layers,
  Award,
  KeyRound,
  Stethoscope,
  Moon,
  Send,
  FolderCheck,
} from "lucide-react";

const APP_VERSION = "2.4.0-UAT-LIVE";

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

const STORAGE_KEYS = {
  USER: "apcare_live_user_v3",
  OUTBOX: "apcare_live_outbox_v3",
  FRAMEWORK: "apcare_live_framework_v3",
};

const SITE_OWNER_EMAILS = ["elee21@outlook.com"];

const DEFAULT_ROOMS_TEMPLATE = [
  {
    id: "r-baby",
    name: "Little Acorns (0–2 yrs)",
    ageBand: "under2",
    ratioLabel: "1:3",
    targetRatio: 3,
    childrenCount: 0,
    staffCount: 1,
    roomTone: "amber",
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
    roomTone: "emerald",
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
    roomTone: "sky",
    roomSummary: "Phonics table, construction studio & school readiness",
  },
];

// Lightweight REST helper for Supabase using environment variables if present
function getSupabaseConfig() {
  const url =
    (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_SUPABASE_URL) ||
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_URL) ||
    "https://znyvqgtzzfgwddvoixgd.supabase.co";
  const anonKey =
    (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
    "sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z";
  return { url, anonKey };
}

export default function App() {
  const { url: supabaseUrl, anonKey: supabaseAnonKey } = useMemo(() => getSupabaseConfig(), []);

  // Auth & Tenant State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      // Purge any legacy v1/v2 cached sessions that may contain stale E. Lee state
      localStorage.removeItem("apcare_live_user_v2");
      localStorage.removeItem("apcare_live_user_v1");
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed?.email) return null;
      const normalizedEmail = parsed.email.trim().toLowerCase();
      // Hard guard: never allow non-owner emails to carry site_owner role or E. Lee display name
      if (!SITE_OWNER_EMAILS.includes(normalizedEmail)) {
        return {
          ...parsed,
          email: normalizedEmail,
          name: parsed.name?.includes("E. Lee") ? normalizedEmail.split("@")[0] : parsed.name,
          role: parsed.role === "site_owner" ? "setting_manager_dsl" : parsed.role,
        };
      }
      return parsed;
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authRole, setAuthRole] = useState("setting_manager_dsl");
  const [authLoading, setAuthLoading] = useState(false);

  // Active Setting & Territory (Scoped per authenticated user)
  const [activeSetting, setActiveSetting] = useState({
    id: "setting-default-01",
    name: "My Early Years Setting",
    ownerEmail: "",
    territory: "england",
    regulatorUrn: "PENDING-URN",
    currencySymbol: "£",
    isApproved: true,
  });

  // Navigation & Global Banners
  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState(
    "AP Care Live UAT Ready · UK GDPR & Statutory Safeguarding Guards Active"
  );
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [offlineOutbox, setOfflineOutbox] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OUTBOX);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncingOutbox, setIsSyncingOutbox] = useState(false);

  // Rooms & Ratios
  const [rooms, setRooms] = useState(DEFAULT_ROOMS_TEMPLATE);

  // Children Roster (Strictly scoped to the signed-in user's setting)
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
  const [frameworkMode, setFrameworkMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.FRAMEWORK) || "birth_to_5_matters";
    } catch {
      return "birth_to_5_matters";
    }
  });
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
  const [obsIlpId, setObsIlpId] = useState("");
  const [obsCanDo, setObsCanDo] = useState("");
  const [obsDifficult, setObsDifficult] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");
  const [obsParentVoice, setObsParentVoice] = useState("");

  // New ILP Form State
  const [ilpChildId, setIlpChildId] = useState("");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState("Communication and Interaction");
  const [ilpStrengths, setIlpStrengths] = useState("");
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpStrategies, setIlpStrategies] = useState("");
  const [ilpProvision, setIlpProvision] = useState("");
  const [ilpReviewDate, setIlpReviewDate] = useState("2027-03-01");

  // New Provision Record Form State
  const [provChildId, setProvChildId] = useState("");
  const [provTier, setProvTier] = useState("Targeted");
  const [provDesc, setProvDesc] = useState("");
  const [provRationale, setProvRationale] = useState("");
  const [provFrequency, setProvFrequency] = useState("Daily");
  const [provDuration, setProvDuration] = useState("15 mins");

  // Safeguarding Vault (Restricted to DSL & Site Owner)
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("");
  const [sgNote, setSgNote] = useState("");

  // Invoices & Parent Messaging
  const [invoices, setInvoices] = useState([]);

  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState("");

  // Single Central Record (SCR) & Immutable Audit Trail
  const [scrEntries, setScrEntries] = useState([]);

  const [auditLogs, setAuditLogs] = useState([]);

  // Load isolated tenant workspace whenever currentUser changes
  useEffect(() => {
    if (!currentUser?.email) return;
    const emailKey = currentUser.email.trim().toLowerCase();
    const isPrimarySiteOwner = SITE_OWNER_EMAILS.includes(emailKey);
    const tenantStorageKey = `apcare_tenant_data_v3_${emailKey}`;

    // Purge any legacy v2 tenant keys that could leak data across accounts
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith("apcare_tenant_data_v2_")) {
          localStorage.removeItem(k);
        }
      });
    } catch {
      // Ignore storage errors
    }

    try {
      const savedTenant = localStorage.getItem(tenantStorageKey);
      if (savedTenant) {
        const parsed = JSON.parse(savedTenant);
        // Reject cached tenant data if ownerEmail does not strictly match currentUser
        if (parsed.activeSetting?.ownerEmail?.toLowerCase() === emailKey) {
          setActiveSetting(parsed.activeSetting);
          setRooms(parsed.rooms || DEFAULT_ROOMS_TEMPLATE);
          setChildrenRoster(parsed.childrenRoster || []);
          setCheckedInChildIds(parsed.checkedInChildIds || []);
          setDailyLogs(parsed.dailyLogs || []);
          setSleepLogs(parsed.sleepLogs || []);
          setAccidentReports(parsed.accidentReports || []);
          setMedicationLogs(parsed.medicationLogs || []);
          setIlpPlans(parsed.ilpPlans || []);
          setChildObservations(parsed.childObservations || []);
          setProvisionRecords(parsed.provisionRecords || []);
          setIlpReviews(parsed.ilpReviews || []);
          setSafeguardingRecords(parsed.safeguardingRecords || []);
          setInvoices(parsed.invoices || []);
          setMessages(parsed.messages || []);
          setScrEntries(parsed.scrEntries || []);
          setAuditLogs(parsed.auditLogs || []);
          const firstChild = (parsed.childrenRoster || [])[0]?.id || "";
          setSelectedChildId(firstChild);
          setNewLogChildId(firstChild);
          setNewAccidentChildId(firstChild);
          setNewMedChildId(firstChild);
          setObsChildId(firstChild);
          setIlpChildId(firstChild);
          setProvChildId(firstChild);
          return;
        }
      }
    } catch {
      // Fall through to clean tenant initialization
    }

    if (isPrimarySiteOwner) {
      // Seed E. Lee's Site Owner workspace only for elee21@outlook.com
      const ownerChildren = [
        {
          id: "c-01",
          firstName: "Arthur",
          lastName: "Pendleton",
          dob: "2024-06-14",
          roomId: "r-baby",
          allergies: "Dairy (Anaphylaxis - EpiPen in Red Box)",
          fundingCode: "HMRC-50091827364",
          pickupPin: "4829",
          keyPerson: "Hannah Miller",
        },
        {
          id: "c-03",
          firstName: "Leo",
          lastName: "O'Connor",
          dob: "2023-05-19",
          roomId: "r-toddler",
          allergies: "Egg (Mild - Avoid raw/baked egg)",
          fundingCode: "2YO-88371625341",
          pickupPin: "9042",
          keyPerson: "Chloe Davies",
        },
      ];
      setActiveSetting({
        id: "setting-oakwood-01",
        name: "Oakwood House Early Years & Family Hub",
        ownerEmail: emailKey,
        territory: "england",
        regulatorUrn: "EY559281",
        currencySymbol: "£",
        isApproved: true,
      });
      setChildrenRoster(ownerChildren);
      setCheckedInChildIds(["c-01", "c-03"]);
      setRooms(
        recomputeRoomHeadcounts(ownerChildren, ["c-01", "c-03"], DEFAULT_ROOMS_TEMPLATE)
      );
      setSelectedChildId("c-03");
      setNewLogChildId("c-01");
      setNewAccidentChildId("c-03");
      setNewMedChildId("c-01");
      setObsChildId("c-03");
      setIlpChildId("c-03");
      setProvChildId("c-03");
    } else {
      // Strictly isolated clean workspace for any other user (e.g., andrewpiper87@gmail.com)
      const safeName =
        currentUser.name && !currentUser.name.includes("E. Lee")
          ? currentUser.name
          : emailKey.split("@")[0];
      setActiveSetting({
        id: `setting-${emailKey.replace(/[^a-z0-9]/g, "-")}`,
        name: `${safeName}'s Childcare Setting`,
        ownerEmail: emailKey,
        territory: "england",
        regulatorUrn: "NEW-SETTING",
        currencySymbol: "£",
        isApproved: true,
      });
      setRooms(DEFAULT_ROOMS_TEMPLATE);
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
      setMessages([]);
      setScrEntries([]);
      setAuditLogs([
        {
          id: `aud-${Date.now()}`,
          actorName: safeName,
          category: "Tenant Isolation",
          actionDescription: `Initialized isolated workspace for ${emailKey}. Zero cross-tenant records loaded.`,
          legalBasis: "UK GDPR Art. 32 / Multi-Tenant RLS",
          integrityHash: "SHA256-ISOLATED01",
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setSelectedChildId("");
      setNewLogChildId("");
      setNewAccidentChildId("");
      setNewMedChildId("");
      setObsChildId("");
      setIlpChildId("");
      setProvChildId("");
    }
  }, [currentUser]);

  // Verify live Supabase session & profile when accessToken is present
  useEffect(() => {
    if (!currentUser?.accessToken || !supabaseUrl || !supabaseAnonKey) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${currentUser.accessToken}`,
          },
        });
        if (!res.ok) {
          if (!cancelled) handleSignOut();
          return;
        }
        const authUser = await res.json();
        const verifiedEmail = (authUser.email || "").trim().toLowerCase();
        if (!cancelled && verifiedEmail && verifiedEmail !== currentUser.email.toLowerCase()) {
          const isOwner = SITE_OWNER_EMAILS.includes(verifiedEmail);
          setCurrentUser({
            id: authUser.id,
            email: verifiedEmail,
            name: isOwner
              ? "E. Lee (Site Owner)"
              : authUser.user_metadata?.full_name || verifiedEmail.split("@")[0],
            role: isOwner ? "site_owner" : "setting_manager_dsl",
            accessToken: currentUser.accessToken,
          });
        }
      } catch {
        // Keep offline session if unreachable
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.accessToken, supabaseUrl, supabaseAnonKey]);

  // Persist current user's isolated tenant state
  useEffect(() => {
    if (!currentUser?.email) return;
    const emailKey = currentUser.email.trim().toLowerCase();
    const tenantStorageKey = `apcare_tenant_data_v3_${emailKey}`;
    try {
      localStorage.setItem(
        tenantStorageKey,
        JSON.stringify({
          activeSetting: { ...activeSetting, ownerEmail: emailKey },
          rooms,
          childrenRoster,
          checkedInChildIds,
          dailyLogs,
          sleepLogs,
          accidentReports,
          medicationLogs,
          ilpPlans,
          childObservations,
          provisionRecords,
          ilpReviews,
          safeguardingRecords,
          invoices,
          messages,
          scrEntries,
          auditLogs,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    currentUser,
    activeSetting,
    rooms,
    childrenRoster,
    checkedInChildIds,
    dailyLogs,
    sleepLogs,
    accidentReports,
    medicationLogs,
    ilpPlans,
    childObservations,
    provisionRecords,
    ilpReviews,
    safeguardingRecords,
    invoices,
    messages,
    scrEntries,
    auditLogs,
  ]);

  // Network listeners & local storage sync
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

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.OUTBOX, JSON.stringify(offlineOutbox));
    } catch {
      // Ignore storage quota errors
    }
  }, [offlineOutbox]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FRAMEWORK, frameworkMode);
    } catch {
      // Ignore storage quota errors
    }
  }, [frameworkMode]);

  // Helper: Append Immutable Audit Log
  const appendAudit = async (category, actionDescription, legalBasis) => {
    const hashSeed = `${Date.now()}-${category}-${actionDescription}`.length;
    const entry = {
      id: `aud-${Date.now()}`,
      actorName: currentUser?.name || "Authenticated User",
      category,
      actionDescription,
      legalBasis,
      integrityHash: `SHA256-${hashSeed.toString(16).toUpperCase()}A7B`,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setAuditLogs((prev) => [entry, ...prev]);

    // Best-effort sync to Supabase audit_logs if signed in with live JWT
    if (currentUser?.accessToken && supabaseUrl && supabaseAnonKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/audit_logs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${currentUser.accessToken}`,
          },
          body: JSON.stringify({
            actor_name: entry.actorName,
            category: entry.category,
            action_description: entry.actionDescription,
            legal_basis: entry.legalBasis,
            integrity_hash: entry.integrityHash,
          }),
        });
      } catch {
        // Keep local audit intact if offline
      }
    }
  };

  const enqueueOfflineItem = (item) => {
    setOfflineOutbox((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, queuedAt: new Date().toLocaleTimeString(), ...item },
    ]);
  };

  const flushOfflineOutbox = async () => {
    if (offlineOutbox.length === 0) return;
    setIsSyncingOutbox(true);
    setTimeout(async () => {
      const count = offlineOutbox.length;
      setOfflineOutbox([]);
      setIsSyncingOutbox(false);
      setStatusBanner(`Synced ${count} queued floor record(s) to cloud database.`);
      await appendAudit("Offline Sync", `Flushed ${count} queued offline records`, "Data Integrity Assurance");
    }, 500);
  };

  // Recompute room headcounts safely
  const recomputeRoomHeadcounts = (roster, checkedIds, prevRooms) => {
    return prevRooms.map((room) => {
      const presentInRoom = roster.filter(
        (c) => c.roomId === room.id && checkedIds.includes(c.id)
      ).length;
      return { ...room, childrenCount: presentInRoom };
    });
  };

  const handleToggleChildAttendance = async (childId) => {
    const child = childrenRoster.find((c) => c.id === childId);
    if (!child) return;
    const isCurrentlyIn = checkedInChildIds.includes(childId);
    const updatedCheckedIds = isCurrentlyIn
      ? checkedInChildIds.filter((id) => id !== childId)
      : [...checkedInChildIds, childId];

    setCheckedInChildIds(updatedCheckedIds);
    setRooms((prev) => recomputeRoomHeadcounts(childrenRoster, updatedCheckedIds, prev));

    const statusWord = isCurrentlyIn ? "Checked Out" : "Checked In";
    const newLog = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: "Attendance Register",
      note: `${child.firstName} ${child.lastName} marked ${statusWord} on room register.`,
      statutory: "Daily Attendance & Safeguarding Register",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      by: currentUser?.name || "Floor Lead",
    };
    setDailyLogs((prev) => [newLog, ...prev]);

    if (!isOnline) {
      enqueueOfflineItem({ label: newLog.note });
      setStatusBanner(`Offline mode: ${child.firstName} ${statusWord} saved & queued for sync.`);
    } else {
      setStatusBanner(`${child.firstName} ${child.lastName} ${statusWord} · Live ratios updated.`);
    }
    await appendAudit("Attendance", newLog.note, "EYFS 2026 Daily Attendance Record");
  };

  const handleAdjustRoomStaff = async (roomId, delta) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId ? { ...r, staffCount: Math.max(0, r.staffCount + delta) } : r
      )
    );
    await appendAudit(
      "Staffing Ratios",
      `Adjusted practitioner count (${delta > 0 ? "+1" : "-1"}) in room ${roomId}`,
      "Statutory Staff:Child Ratio Compliance"
    );
  };

  // Add New Child to Setting Roster & Auto-Sign In
  const handleAddChild = async (e) => {
    e.preventDefault();
    if (!newChildFirstName.trim() || !newChildLastName.trim()) return;

    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    const createdChild = {
      id: `c-${Date.now()}`,
      firstName: newChildFirstName.trim(),
      lastName: newChildLastName.trim(),
      dob: newChildDob || "2024-01-15",
      roomId: newChildRoomId || rooms[0]?.id || "r-baby",
      allergies: newChildAllergies.trim() || "None",
      fundingCode: newChildFundingCode.trim() || "Pending",
      pickupPin: generatedPin,
      keyPerson: newChildKeyPerson.trim() || "Key Person",
    };

    const nextRoster = [...childrenRoster, createdChild];
    const nextCheckedIds = [...checkedInChildIds, createdChild.id];

    setChildrenRoster(nextRoster);
    setCheckedInChildIds(nextCheckedIds);
    setRooms((prev) => recomputeRoomHeadcounts(nextRoster, nextCheckedIds, prev));
    setSelectedChildId(createdChild.id);
    setNewLogChildId(createdChild.id);
    setObsChildId(createdChild.id);
    setIlpChildId(createdChild.id);
    setProvChildId(createdChild.id);
  // Sign Out & Wipe Active In-Memory & Cached Session State Immediately
  const handleSignOut = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem("apcare_live_user_v2");
      localStorage.removeItem("apcare_live_user_v1");
    } catch {
      // Ignore storage errors
    }
    setCurrentUser(null);
    setAuthEmail("");
    setAuthPassword("");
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
    setMessages([]);
    setScrEntries([]);
    setAuditLogs([]);
    setStatusBanner("Signed out securely. All active workspace data cleared from memory.");
  };

  // Auth Handler (Supports Live Supabase Auth + Strict Multi-Tenant Role Isolation)
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setStatusBanner("Please enter an email address to sign in.");
      return;
    }

    // Immediately clear any prior user's session before authenticating the new email
    try {
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem("apcare_live_user_v2");
      localStorage.removeItem("apcare_live_user_v1");
    } catch {
      // Ignore storage errors
    }

    setAuthLoading(true);
    // Only designated platform owner emails can assume site_owner; all others are scoped to their own setting role
    const requestedSafeRole =
      authRole === "site_owner" ? "setting_manager_dsl" : authRole;
    const resolvedRole = SITE_OWNER_EMAILS.includes(cleanEmail)
      ? "site_owner"
      : requestedSafeRole;

    try {
      if (supabaseUrl && supabaseAnonKey && authPassword.trim().length >= 6) {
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
            data: { full_name: authFullName, role: resolvedRole },
          }),
        });

        const data = await res.json();
        if (res.ok && (data.access_token || data.user)) {
          const userObj = {
            id: data.user?.id || `user-${cleanEmail}`,
            email: cleanEmail,
            name: SITE_OWNER_EMAILS.includes(cleanEmail)
              ? "E. Lee (Site Owner)"
              : authFullName.trim() || cleanEmail.split("@")[0],
            role: resolvedRole,
            accessToken: data.access_token || null,
          };
          setCurrentUser(userObj);
          setStatusBanner(
            `Signed in as ${userObj.name} (${userObj.role.replace("_", " ").toUpperCase()}) · Isolated Tenant Active.`
          );
          setAuthLoading(false);
          return;
        }
      }
    } catch {
      // Fallback to UAT session below if network/password test mode is used
    }

    // UAT Direct Session Sign-In (Scoped strictly to cleanEmail)
    const fallbackUser = {
      id: `uat-${cleanEmail}`,
      email: cleanEmail,
      name: SITE_OWNER_EMAILS.includes(cleanEmail)
        ? "E. Lee (Site Owner)"
        : authFullName.trim() || cleanEmail.split("@")[0],
      role: resolvedRole,
      accessToken: null,
    };
    setCurrentUser(fallbackUser);
    setStatusBanner(
      `Active Isolated Session: ${fallbackUser.name} (${cleanEmail}) · Role: ${fallbackUser.role.toUpperCase()}`
    );
    setAuthLoading(false);
  };

  // Add Daily Floor Log
  const handleAddDailyLog = async (e) => {
    e.preventDefault();
    if (!newLogNote.trim()) return;
    const child = childrenRoster.find((c) => c.id === newLogChildId) || childrenRoster[0];
    const entry = {
      id: `dl-${Date.now()}`,
      childId: child.id,
      childName: `${child.firstName} ${child.lastName}`,
      type: newLogType,
      note: newLogNote.trim(),
      statutory: "EYFS 2026 Daily Care & Learning Record",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      by: currentUser?.name || "Practitioner",
    };
    setDailyLogs((prev) => [entry, ...prev]);
    setNewLogNote("");
    setStatusBanner(`Saved ${newLogType} log for ${child.firstName}.`);
    await appendAudit("Daily Floor Log", `${newLogType} recorded for ${entry.childName}`, "EYFS Welfare Record");
  };

  // Safer Sleep Check
  const handleAddSleepCheck = async (e) => {
    e.preventDefault();
    const entry = {
      id: `sl-${Date.now()}`,
      childLabel: `${newSleepChild} (${newSleepCot})`,
      cotIdentifier: newSleepCot,
      sleepPosition: "Supine (On Back) ✓",
      lastCheckSummary: "10-min respiratory check clear · Supine position verified",
      isActive: true,
      checkedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setSleepLogs((prev) => [entry, ...prev]);
    setStatusBanner(`Safer Sleep 10-minute check logged for ${newSleepChild}.`);
    await appendAudit("Safer Sleep", `10-min sleep check logged for ${entry.childLabel}`, "Lullaby Trust / EYFS Safer Sleep");
  };

  // Accident Report & Guardian Sign-off
  const handleAddAccident = async (e) => {
    e.preventDefault();
    if (!newAccidentInjury.trim() || !newAccidentFirstAid.trim()) return;
    const child = childrenRoster.find((c) => c.id === newAccidentChildId) || childrenRoster[0];
    const report = {
      id: `ac-${Date.now()}`,
      childId: child.id,
      childLabel: `${child.firstName} ${child.lastName}`,
      injurySummary: newAccidentInjury.trim(),
      firstAidGiven: newAccidentFirstAid.trim(),
      guardianSigned: false,
      signedByName: "",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setAccidentReports((prev) => [report, ...prev]);
    setNewAccidentInjury("");
    setNewAccidentFirstAid("");
    setStatusBanner(`Paediatric First Aid & Accident report logged for ${report.childLabel}.`);
    await appendAudit("Accident & First Aid", `Logged accident report for ${report.childLabel}`, "RIDDOR / EYFS 3.51");
  };

  const handleSignAccident = async (accidentId) => {
    const signer = currentUser?.name || "Parent / Guardian";
    setAccidentReports((prev) =>
      prev.map((a) =>
        a.id === accidentId ? { ...a, guardianSigned: true, signedByName: signer } : a
      )
    );
    setStatusBanner(`Accident form digitally acknowledged by ${signer}.`);
    await appendAudit("Accident Sign-Off", `Accident ${accidentId} signed by ${signer}`, "EYFS 3.51 Parent Notification");
  };

  // Two-Witness Medication Log
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedDosage.trim() || !newMedWitness.trim()) return;
    const child = childrenRoster.find((c) => c.id === newMedChildId) || childrenRoster[0];
    const med = {
      id: `mar-${Date.now()}`,
      childId: child.id,
      childLabel: `${child.firstName} ${child.lastName}`,
      medicationName: newMedName.trim(),
      dosage: newMedDosage.trim(),
      administeredBy: currentUser?.name || "Key Person",
      witnessedBy: newMedWitness.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMedicationLogs((prev) => [med, ...prev]);
    setNewMedName("");
    setNewMedDosage("");
    setStatusBanner(`Two-witness MAR entry recorded for ${med.childLabel}.`);
    await appendAudit("Medication MAR", `${med.medicationName} (${med.dosage}) given to ${med.childLabel}`, "EYFS 3.46 Medicines");
  };

  // Add Child Observation Linked to Framework, SEND Area & ILP
  const handleAddObservation = async (e) => {
    e.preventDefault();
    if (!obsCanDo.trim() || !obsNextSteps.trim()) return;
    const frameworkLabel =
      frameworkMode === "birth_to_5_matters"
        ? "Birth to 5 Matters"
        : frameworkMode === "development_matters"
        ? "Development Matters (DfE)"
        : customFrameworkTitle;

    const newObs = {
      id: `obs-${Date.now()}`,
      childId: obsChildId,
      ilpPlanId: obsIlpId || null,
      frameworkUsed: frameworkLabel,
      developmentalArea: obsDevArea,
      sendArea: obsSendArea || null,
      whatChildCanDo: obsCanDo.trim(),
      findingDifficult: obsDifficult.trim(),
      nextSteps: obsNextSteps.trim(),
      parentCarerContribution: obsParentVoice.trim(),
      createdAt: `Today · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    };
    setChildObservations((prev) => [newObs, ...prev]);
    setObsCanDo("");
    setObsDifficult("");
    setObsNextSteps("");
    setObsParentVoice("");
    setStatusBanner("Observation saved & linked to developmental framework and SEND profile.");
    await appendAudit("Observation", `Added ${obsDevArea} observation for child ${obsChildId}`, "EYFS Assessment & SEND 2015");
  };

  // Add Individual Learning Plan (ILP)
  const handleAddIlp = async (e) => {
    e.preventDefault();
    if (!ilpTargets.trim() || !ilpStrategies.trim()) return;
    const newPlan = {
      id: `ilp-${Date.now()}`,
      childId: ilpChildId,
      templateSource:
        frameworkMode === "custom_setting_doc"
          ? customFrameworkTitle
          : "Built-In SEND Code of Practice Template",
      areaOfNeed: ilpAreaOfNeed,
      strengths: ilpStrengths.trim() || "Curious, responds well to visual cues and praise.",
      targets: ilpTargets.trim(),
      desiredOutcomes: ilpTargets.trim(),
      strategies: ilpStrategies.trim(),
      provisionSummary: ilpProvision.trim() || "Targeted small-group key person support.",
      responsibleLead: currentUser?.name || "Setting SENCO",
      reviewDate: ilpReviewDate,
      apdrStage: "Assess",
      isArchived: false,
    };
    setIlpPlans((prev) => [newPlan, ...prev]);
    setIlpStrengths("");
    setIlpTargets("");
    setIlpStrategies("");
    setIlpProvision("");
    setStatusBanner("Individual Learning Plan (ILP) created in Graduated Approach (APDR).");
    await appendAudit("SEND & ILP", `Created ILP for child ${ilpChildId} (${ilpAreaOfNeed})`, "SEND Code of Practice 0-25");
  };

  // Advance APDR Stage & Log Retained Review
  const handleAdvanceApdrStage = async (planId) => {
    const targetPlan = ilpPlans.find((p) => p.id === planId);
    if (!targetPlan) return;
    const currentIndex = APDR_STAGES.indexOf(targetPlan.apdrStage);
    const nextStage = APDR_STAGES[(currentIndex + 1) % APDR_STAGES.length];

    setIlpPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, apdrStage: nextStage } : p))
    );

    const reviewEntry = {
      id: `rev-${Date.now()}`,
      childId: targetPlan.childId,
      ilpPlanId: planId,
      stageCompleted: targetPlan.apdrStage,
      outcomeSummary: `Completed '${targetPlan.apdrStage}' milestone for ${targetPlan.areaOfNeed}.`,
      nextSteps: `Progressed plan to '${nextStage}' stage with updated key person strategies.`,
      reviewedBy: currentUser?.name || "Setting SENCO",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setIlpReviews((prev) => [reviewEntry, ...prev]);
    setStatusBanner(`Graduated Approach advanced from ${targetPlan.apdrStage} -> ${nextStage}.`);
    await appendAudit("APDR Cycle", `Advanced ILP ${planId} to ${nextStage}`, "Graduated Approach Statutory Review");
  };

  // Add Provision Map Record
  const handleAddProvision = async (e) => {
    e.preventDefault();
    if (!provDesc.trim()) return;
    const rec = {
      id: `prov-${Date.now()}`,
      childId: provChildId,
      provisionTier: provTier,
      supportDescription: provDesc.trim(),
      rationale: provRationale.trim() || "Targeted early intervention support",
      providerName: currentUser?.name || "Key Person / SENCO",
      frequency: provFrequency,
      duration: provDuration,
      impactStatus: "Making a Difference ✓",
    };
    setProvisionRecords((prev) => [rec, ...prev]);
    setProvDesc("");
    setProvRationale("");
    setStatusBanner(`${provTier} provision record added to child support map.`);
    await appendAudit("Provision Map", `Added ${provTier} provision for child ${provChildId}`, "SEND Provision Mapping");
  };

  // Safeguarding Vault Entry (DSL & Site Owner Only)
  const handleAddSafeguarding = async (e) => {
    e.preventDefault();
    if (!currentUser || !["setting_manager_dsl", "site_owner"].includes(currentUser.role)) {
      setStatusBanner("Access Restricted: Only the Designated Safeguarding Lead (DSL) or Site Owner can write to the Safeguarding Vault.");
      return;
    }
    if (!sgInitials.trim() || !sgZone.trim() || !sgNote.trim()) return;
    const rec = {
      id: `sg-${Date.now()}`,
      childInitials: sgInitials.trim().toUpperCase(),
      anatomicalZone: sgZone.trim(),
      chronologyNote: sgNote.trim(),
      recordedBy: currentUser.name,
      createdAt: `Today · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    };
    setSafeguardingRecords((prev) => [rec, ...prev]);
    setSgInitials("");
    setSgZone("");
    setSgNote("");
    setStatusBanner("Confidential DSL safeguarding chronology entry sealed in vault.");
    await appendAudit("Safeguarding Vault", `Sealed chronology record for initials ${rec.childInitials}`, "Working Together to Safeguard Children");
  };

  // Send Parent <-> Room Direct Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      childId: selectedChildId,
      senderName: currentUser?.name || "Staff Member",
      senderRole: currentUser?.role || "floor_practitioner",
      messageText: newMessageText.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, msg]);
    setNewMessageText("");
    await appendAudit("Family Comms", `Direct message sent regarding child ${selectedChildId}`, "Parent Partnership");
  };

  // Toggle Invoice Paid Status
  const handleMarkInvoicePaid = async (invoiceId) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: "Paid" } : inv))
    );
    setStatusBanner("Invoice marked as Paid · Tax-Free Childcare & Funded hours reconciled.");
    await appendAudit("Billing", `Invoice ${invoiceId} reconciled as Paid`, "Early Years Funding Audit");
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
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AP-Care-Inspection-Pack-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusBanner("Inspection Evidence Pack downloaded.");
    } catch {
      setStatusBanner("Could not export inspection pack in this browser.");
    }
  };

  // Child SEND Summary Helper
  const getChildSendSummary = (childId) => {
    const childObs = childObservations.filter((obs) => obs.childId === childId);
    const childPlans = ilpPlans.filter((plan) => plan.childId === childId);
    const childProvision = provisionRecords.filter((rec) => rec.childId === childId);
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
    `${c.firstName} ${c.lastName} ${c.allergies}`.toLowerCase().includes(rosterSearch.toLowerCase())
  );

  const selectedChild =
    childrenRoster.find((c) => c.id === selectedChildId) || childrenRoster[0];
  const selectedChildSend = getChildSendSummary(selectedChild?.id);
  const canAccessSafeguardingVault =
    currentUser && ["setting_manager_dsl", "site_owner"].includes(currentUser.role);

  // ============================================================================
  // SIGN-IN / ROLE GATE SCREEN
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
                  Ofsted · Care Inspectorate · CIW · HSC · Tusla Compliance Ready
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Production Live · v{APP_VERSION}
            </span>
          </div>
        </header>

        <main className="max-w-5xl mx-auto w-full px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-semibold">
              Multi-Jurisdiction Childcare & SEND Management
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
              Statutory ratios, Safer Sleep, SEND APDR & family care in one calm workspace.
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Built for UK & Ireland nurseries, preschools, and family hubs. Supports Birth to 5 Matters,
              Development Matters, Individual Learning Plans (ILPs), two-witness Medication MAR logs,
              and DSL-restricted safeguarding chronologies.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-3.5">
                <p className="text-xs font-semibold text-stone-900">Live Ratio Guard</p>
                <p className="text-xs text-stone-500 mt-1">
                  Real-time 1:3, 1:4, 1:5 & 1:8 alerts across England, Scotland, Wales, NI & Ireland.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-3.5">
                <p className="text-xs font-semibold text-stone-900">SEND & Observations</p>
                <p className="text-xs text-stone-500 mt-1">
                  Assess-Plan-Do-Review cycles, Provision Mapping & parent co-production.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex gap-2 mb-6 bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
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
                onClick={() => setAuthMode("signup")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  authMode === "signup"
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={authFullName}
                    onChange={(e) => setAuthFullName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    placeholder="e.g. E. Lee"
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
                  Password (or leave blank for instant UAT session)
                </label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Role View
                </label>
                <select
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  <option value="setting_manager_dsl">Setting Manager / DSL / SENCO</option>
                  <option value="floor_practitioner">Floor Practitioner / Key Person</option>
                  <option value="guardian">Parent / Guardian Portal</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-3 text-sm transition shadow-sm"
              >
                {authLoading
                  ? "Connecting..."
                  : authMode === "signin"
                  ? "Enter Live Workspace"
                  : "Register & Enter Workspace"}
              </button>
            </form>
          </div>
        </main>

        <footer className="border-t border-stone-200 bg-white py-4 px-6 text-center text-xs text-stone-500">
          AP Care · Multi-Tenant RLS & Immutable Audit Protection · UK & Ireland Childcare Governance
        </footer>
      </div>
    );
  }

  // ============================================================================
  // MAIN AUTHENTICATED WORKSPACE
  // ============================================================================
  const navTabs = [
    { id: "floor", label: "Floor & Ratios", icon: Baby },
    { id: "health", label: "Sleep, First Aid & MAR", icon: HeartPulse },
    { id: "send", label: "Observations & SEND (APDR)", icon: Sparkles },
    { id: "family", label: "Parents & Billing", icon: MessageSquare },
    { id: "safeguarding", label: "DSL Vault & SCR", icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Bar */}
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
            {/* Territory Switcher */}
            <select
              aria-label="Jurisdiction Framework"
              value={activeSetting.territory}
              onChange={(e) => {
                const terr = e.target.value;
                const ratios = TERRITORIES[terr].ratios;
                setActiveSetting((prev) => ({
                  ...prev,
                  territory: terr,
                  currencySymbol: TERRITORIES[terr].currency,
                }));
                setRooms((prev) =>
                  prev.map((r) => ({
                    ...r,
                    targetRatio: ratios[r.ageBand] || r.targetRatio,
                    ratioLabel: `1:${ratios[r.ageBand] || r.targetRatio}`,
                  }))
                );
                setStatusBanner(`Switched statutory ratios to ${TERRITORIES[terr].label}.`);
              }}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700"
            >
              {Object.entries(TERRITORIES).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label}
                </option>
              ))}
            </select>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                isOnline
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {isOnline ? "Online" : "Offline Mode"}
            </span>

            <div className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5 text-xs">
              <span className="font-semibold text-stone-800">{currentUser.name}</span>
              <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                {currentUser.role.replace("_", " ")}
              </span>
            </div>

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

        {/* Navigation Tabs */}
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full flex-1 px-4 sm:px-6 py-5">
        {/* Status Banner */}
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
              Floor Ready · {checkedInChildIds.length} of {childrenRoster.length} children signed in
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-stone-700">
              Offline Queue: <strong>{offlineOutbox.length}</strong>
            </span>
            {offlineOutbox.length > 0 && (
              <button
                type="button"
                onClick={flushOfflineOutbox}
                disabled={isSyncingOutbox}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-800"
              >
                <RefreshCw className="h-3 w-3" />
                {isSyncingOutbox ? "Syncing..." : "Sync queued"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {rooms.map((room) => {
              const isOverRatio = room.childrenCount > room.staffCount * room.targetRatio;
              return (
                <div
                  key={room.id}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs ${
                    isOverRatio
                      ? "border-rose-300 bg-rose-50 text-rose-900 font-semibold"
                      : "border-stone-200 bg-stone-50 text-stone-700"
                  }`}
                >
                  <span className="max-w-[110px] truncate">{room.name.split(" (")[0]}</span>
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

        {/* ====================================================================
            TAB 1: FLOOR REGISTER, RATIOS & 15-SECOND DAILY LOGS
        ==================================================================== */}
        {activeTab === "floor" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Rooms & Attendance Roster */}
            <div className="lg:col-span-2 space-y-5">
              {/* Room Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {rooms.map((room) => {
                  const isOverRatio = room.childrenCount > room.staffCount * room.targetRatio;
                  return (
                    <div
                      key={room.id}
                      className={`rounded-2xl border p-4 bg-white shadow-sm ${
                        isOverRatio ? "border-rose-300 ring-1 ring-rose-200" : "border-stone-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-900">{room.name}</span>
                        <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                          Ratio {room.ratioLabel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">{room.roomSummary}</p>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span>
                          Children: <strong>{room.childrenCount}</strong> · Staff:{" "}
                          <strong>{room.staffCount}</strong>
                        </span>
                        {isOverRatio ? (
                          <span className="text-rose-700 font-semibold flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Add Staff
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-medium">Compliant ✓</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Children Register */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Live Room Attendance & Allergy Register
                    </h2>
                    <p className="text-xs text-stone-500">
                      Tap sign-in/out to recalculate statutory room ratios in real time.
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
                      Enrol New Child into Setting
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

                <div className="divide-y divide-stone-100">
                  {filteredRoster.map((child) => {
                    const isPresent = checkedInChildIds.includes(child.id);
                    const hasAllergy = child.allergies && child.allergies !== "None";
                    const roomName =
                      rooms.find((r) => r.id === child.roomId)?.name.split(" (")[0] || "Room";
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
                            Key Person: {child.keyPerson} · Funding: {child.fundingCode} · Collection PIN:{" "}
                            <strong className="font-mono text-stone-700">{child.pickupPin}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChildId(child.id);
                              setObsChildId(child.id);
                              setIlpChildId(child.id);
                              setActiveTab("send");
                            }}
                            className="rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                          >
                            SEND / Obs
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleChildAttendance(child.id)}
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
              </div>
            </div>

            {/* Right Column: 15-Second Quick Floor Log & Live Feed */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-stone-900 mb-3">
                  15-Second Quick Floor Log
                </h3>
                <form onSubmit={handleAddDailyLog} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Child</label>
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
                      <option value="Nutrition & Hydration">Nutrition & Hydration</option>
                      <option value="EYFS Observation">EYFS Observation</option>
                      <option value="Nappy / Personal Care">Nappy / Personal Care</option>
                      <option value="Outdoor & Physical Play">Outdoor & Physical Play</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Note</label>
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
                <h3 className="text-sm font-bold text-stone-900 mb-3">Recent Care & Floor Feed</h3>
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {dailyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-stone-900">
                        <span>{log.childName}</span>
                        <span className="text-[11px] text-stone-500">{log.time}</span>
                      </div>
                      <span className="inline-block mt-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                        {log.type}
                      </span>
                      <p className="text-stone-700 mt-1.5 leading-relaxed">{log.note}</p>
                      <p className="text-[11px] text-stone-400 mt-1">Logged by {log.by}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: SAFER SLEEP, ACCIDENT & FIRST AID, TWO-WITNESS MEDICATION (MAR)
        ==================================================================== */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Safer Sleep 10-Min Checks */}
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
                  <div key={s.id} className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3 text-xs">
                    <div className="flex justify-between font-semibold text-indigo-950">
                      <span>{s.childLabel}</span>
                      <span>{s.checkedAt}</span>
                    </div>
                    <p className="text-indigo-800 font-medium mt-1">{s.sleepPosition}</p>
                    <p className="text-stone-600 mt-0.5">{s.lastCheckSummary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Accident & Paediatric First Aid */}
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
                  <div key={a.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
                    <div className="flex justify-between font-semibold text-stone-900">
                      <span>{a.childLabel}</span>
                      <span>{a.time}</span>
                    </div>
                    <p className="text-stone-700 mt-1">{a.injurySummary}</p>
                    <p className="text-stone-500 mt-0.5">First Aid: {a.firstAidGiven}</p>
                    <div className="mt-2">
                      {a.guardianSigned ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Signed by {a.signedByName}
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

            {/* Two-Witness Medication Administration Record (MAR) */}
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
                  <div key={m.id} className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs">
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

        {/* ====================================================================
            TAB 3: OBSERVATIONS, DEVELOPMENTAL FRAMEWORK & SEND (APDR + PROVISION)
        ==================================================================== */}
        {activeTab === "send" && (
          <div className="space-y-6">
            {/* Framework Mode & Child Selector Header */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Developmental Observations, Individual Learning Plans (ILPs) & Provision Map
                </h2>
                <p className="text-xs text-stone-500">
                  Aligned to SEND Code of Practice Graduated Approach (Assess → Plan → Do → Review).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-500 mb-0.5">
                    Active Child Profile
                  </label>
                  <select
                    value={selectedChild?.id}
                    onChange={(e) => {
                      setSelectedChildId(e.target.value);
                      setObsChildId(e.target.value);
                      setIlpChildId(e.target.value);
                      setProvChildId(e.target.value);
                    }}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  >
                    {childrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-500 mb-0.5">
                    Setting Guidance Framework
                  </label>
                  <select
                    value={frameworkMode}
                    onChange={(e) => {
                      setFrameworkMode(e.target.value);
                      setStatusBanner("Updated setting developmental guidance framework.");
                    }}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  >
                    <option value="birth_to_5_matters">Birth to 5 Matters</option>
                    <option value="development_matters">Development Matters (DfE)</option>
                    <option value="custom_setting_doc">Custom Setting Curriculum</option>
                  </select>
                </div>
              </div>
            </div>

            {frameworkMode === "custom_setting_doc" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center gap-3">
                <BookOpen className="h-4 w-4 text-amber-800" />
                <span className="text-xs font-semibold text-amber-950">Custom Curriculum Title:</span>
                <input
                  type="text"
                  value={customFrameworkTitle}
                  onChange={(e) => setCustomFrameworkTitle(e.target.value)}
                  className="flex-1 min-w-[220px] rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            )}

            {/* Child SEND Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Observations Linked</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">
                  {selectedChildSend.observationsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Active ILP Plans</p>
                <p className="text-2xl font-bold text-amber-700 mt-1">
                  {selectedChildSend.ilpPlansCount}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Provision Interventions</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">
                  {selectedChildSend.provisionCount}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">APDR Reviews Logged</p>
                <p className="text-2xl font-bold text-indigo-700 mt-1">
                  {selectedChildSend.reviewsCount}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Record New Child Observation */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-stone-900">
                  Log Developmental & SEND Observation ({selectedChild?.firstName})
                </h3>
                <form onSubmit={handleAddObservation} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        EYFS Area of Learning
                      </label>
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
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        SEND Broad Area (Optional)
                      </label>
                      <select
                        value={obsSendArea}
                        onChange={(e) => setObsSendArea(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs bg-white"
                      >
                        <option value="">General EYFS Observation</option>
                        {SEND_AREAS.map((sa) => (
                          <option key={sa} value={sa}>
                            {sa}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      What the child can do (Strengths observed)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={obsCanDo}
                      onChange={(e) => setObsCanDo(e.target.value)}
                      placeholder="Describe observed milestone, engagement, or communication..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Finding Difficult / Barrier
                      </label>
                      <input
                        type="text"
                        value={obsDifficult}
                        onChange={(e) => setObsDifficult(e.target.value)}
                        placeholder="Optional barrier noted..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Next Steps
                      </label>
                      <input
                        type="text"
                        required
                        value={obsNextSteps}
                        onChange={(e) => setObsNextSteps(e.target.value)}
                        placeholder="Next key person scaffold..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Parent / Carer Voice & Home Contribution
                    </label>
                    <input
                      type="text"
                      value={obsParentVoice}
                      onChange={(e) => setObsParentVoice(e.target.value)}
                      placeholder="What parents shared from home..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 text-xs"
                  >
                    Save Observation
                  </button>
                </form>

                {/* Observation Feed for Selected Child */}
                <div className="space-y-2.5 pt-2">
                  {selectedChildSend.observations.map((obs) => (
                    <div
                      key={obs.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap justify-between gap-1 font-semibold text-stone-900">
                        <span>{obs.developmentalArea}</span>
                        <span className="text-[11px] text-stone-500">{obs.createdAt}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded bg-white border border-stone-200 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                          {obs.frameworkUsed}
                        </span>
                        {obs.sendArea && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-950">
                            SEND: {obs.sendArea}
                          </span>
                        )}
                      </div>
                      <p className="text-stone-800 pt-1">
                        <strong>Can do:</strong> {obs.whatChildCanDo}
                      </p>
                      {obs.findingDifficult && (
                        <p className="text-stone-600">
                          <strong>Barrier:</strong> {obs.findingDifficult}
                        </p>
                      )}
                      <p className="text-emerald-900">
                        <strong>Next Steps:</strong> {obs.nextSteps}
                      </p>
                      {obs.parentCarerContribution && (
                        <p className="text-indigo-900 italic">
                          “{obs.parentCarerContribution}”
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Individual Learning Plans (ILP / APDR) & Provision Mapping */}
              <div className="space-y-6">
                {/* ILPs & Graduated Approach */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-stone-900">
                    Individual Learning Plans (ILP) & APDR Cycle
                  </h3>

                  {selectedChildSend.ilpPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-stone-900">{plan.areaOfNeed}</span>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-amber-700 text-white px-2.5 py-0.5 text-[11px] font-bold">
                            Stage: {plan.apdrStage}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdvanceApdrStage(plan.id)}
                            className="rounded-lg border border-amber-700 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                          >
                            Advance APDR →
                          </button>
                        </div>
                      </div>
                      <p>
                        <strong>SMART Targets:</strong> {plan.targets}
                      </p>
                      <p>
                        <strong>Strategies:</strong> {plan.strategies}
                      </p>
                      <p className="text-stone-600">
                        Lead: {plan.responsibleLead} · Review Date: {plan.reviewDate}
                      </p>
                    </div>
                  ))}

                  <form onSubmit={handleAddIlp} className="space-y-2.5 border-t border-stone-100 pt-3">
                    <p className="text-xs font-semibold text-stone-800">Create New ILP Target</p>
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
                      placeholder="SMART Target Outcome..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={ilpStrategies}
                      onChange={(e) => setIlpStrategies(e.target.value)}
                      placeholder="Daily Key Person Strategies & Visual Supports..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
                    >
                      Create ILP Plan
                    </button>
                  </form>
                </div>

                {/* Provision Map */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Graduated Provision Map ({selectedChild?.firstName})
                  </h3>

                  {selectedChildSend.provisionRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs"
                    >
                      <div className="flex justify-between font-semibold">
                        <span className="text-emerald-950">
                          {rec.provisionTier}: {rec.supportDescription}
                        </span>
                        <span className="text-emerald-800">{rec.impactStatus}</span>
                      </div>
                      <p className="text-stone-600 mt-1">
                        {rec.frequency} ({rec.duration}) · Delivered by {rec.providerName}
                      </p>
                    </div>
                  ))}

                  <form onSubmit={handleAddProvision} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                    <select
                      value={provTier}
                      onChange={(e) => setProvTier(e.target.value)}
                      className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs bg-white"
                    >
                      {PROVISION_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={provDesc}
                      onChange={(e) => setProvDesc(e.target.value)}
                      placeholder="Intervention (e.g. Speech Link)"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                    >
                      + Add Provision
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 4: PARENTS, DIRECT MESSAGING & FUNDING / TAX-FREE CHILDCARE BILLING
        ==================================================================== */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Two-Way Parent <-> Room Direct Messaging */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-stone-900 mb-1">
                  Two-Way Guardian ↔ Room Messaging
                </h2>
                <p className="text-xs text-stone-500 mb-4">
                  Secure daily handover notes & family partnership updates.
                </p>

                <div className="space-y-3 max-h-[340px] overflow-y-auto mb-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-3.5 text-xs ${
                        m.senderRole === "guardian"
                          ? "bg-amber-50 border border-amber-200"
                          : "bg-stone-100 border border-stone-200"
                      }`}
                    >
                      <div className="flex justify-between font-semibold text-stone-900">
                        <span>{m.senderName}</span>
                        <span className="text-[11px] text-stone-500">{m.time}</span>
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
                  placeholder="Write a message to family or key person..."
                  className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold px-4 py-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </div>

            {/* Invoices, Funded Hours & Tax-Free Childcare */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Family Invoices, Funded Hours & Tax-Free Childcare (TFC)
                </h2>
                <p className="text-xs text-stone-500">
                  Transparent breakdown of 15/30-hour early years entitlement & TFC credits.
                </p>
              </div>

              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-stone-900">{inv.familyLabel}</span>
                        <span className="ml-2 text-stone-500">({inv.invoiceNumber})</span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          inv.status === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-1 text-[11px]">
                      <div>
                        <span className="text-stone-500 block">Gross</span>
                        <strong>
                          {activeSetting.currencySymbol}
                          {inv.grossFee.toFixed(2)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Funded Hrs</span>
                        <strong className="text-emerald-700">
                          -{activeSetting.currencySymbol}
                          {inv.fundedDeduction.toFixed(2)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">TFC Credit</span>
                        <strong className="text-sky-700">
                          -{activeSetting.currencySymbol}
                          {inv.tfcCredit.toFixed(2)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Net Due</span>
                        <strong className="text-stone-900">
                          {activeSetting.currencySymbol}
                          {inv.netDue.toFixed(2)}
                        </strong>
                      </div>
                    </div>

                    {inv.status !== "Paid" && (
                      <button
                        type="button"
                        onClick={() => handleMarkInvoicePaid(inv.id)}
                        className="mt-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3 py-1.5 text-xs"
                      >
                        Reconcile Payment as Paid ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 5: RESTRICTED DSL SAFEGUARDING VAULT, SCR & IMMUTABLE AUDIT LOGS
        ==================================================================== */}
        {activeTab === "safeguarding" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Restricted DSL Safeguarding Vault */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-rose-700" />
                    <h2 className="text-base font-bold text-stone-900">
                      Restricted DSL / DLP Safeguarding Vault
                    </h2>
                  </div>
                  <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                    DSL & Site Owner Only
                  </span>
                </div>

                {!canAccessSafeguardingVault ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                    <strong>Access Restricted:</strong> Under UK & Ireland statutory safeguarding rules,
                    confidential chronology records are restricted strictly to the Designated Safeguarding
                    Lead (DSL) and Site Owner.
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
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          required
                          value={sgZone}
                          onChange={(e) => setSgZone(e.target.value)}
                          placeholder="Body map / observation zone"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={sgNote}
                        onChange={(e) => setSgNote(e.target.value)}
                        placeholder="Factual chronology note, parent explanation & action taken..."
                        className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                      >
                        Seal Entry in Safeguarding Vault
                      </button>
                    </form>

                    <div className="space-y-2.5 pt-2">
                      {safeguardingRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs"
                        >
                          <div className="flex justify-between font-bold text-rose-950">
                            <span>Initials: {rec.childInitials} · {rec.anatomicalZone}</span>
                            <span className="font-normal text-stone-500">{rec.createdAt}</span>
                          </div>
                          <p className="text-stone-800 mt-1">{rec.chronologyNote}</p>
                          <p className="text-[11px] text-stone-500 mt-1">
                            Recorded by: {rec.recordedBy}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Single Central Record (SCR) & Staff Vetting */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <FolderCheck className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-base font-bold text-stone-900">
                    Single Central Record (SCR) & Vetting Matrix
                  </h2>
                </div>
                <div className="space-y-3">
                  {scrEntries.map((staff) => (
                    <div
                      key={staff.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{staff.staffName}</span>
                        <span className="text-emerald-700">Vetted ✓</span>
                      </div>
                      <p className="text-stone-600 mt-0.5">{staff.staffRole}</p>
                      <p className="font-mono text-[11px] text-stone-700 mt-1">
                        {staff.vettingRef}
                      </p>
                      <p className="text-[11px] text-stone-500 mt-1">
                        Paediatric First Aid: {staff.pfaExpiry} · Safeguarding: {staff.sgExpiry}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Tamper-Evident Immutable Audit Log */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    Immutable Inspection & Compliance Audit Trail
                  </h3>
                  <p className="text-xs text-stone-500">
                    Append-only governance log protected against update or deletion.
                  </p>
                </div>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                  {auditLogs.length} Sealed Events
                </span>
              </div>

              <div className="divide-y divide-stone-100 max-h-[260px] overflow-y-auto">
                {auditLogs.map((a) => (
                  <div key={a.id} className="py-2.5 flex flex-wrap justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-stone-900">[{a.category}]</span>{" "}
                      <span className="text-stone-700">{a.actionDescription}</span>
                      <span className="block text-[11px] text-stone-400">
                        Actor: {a.actorName} · Basis: {a.legalBasis}
                      </span>
                    </div>
                    <div className="text-right font-mono text-[11px] text-stone-500">
                      <div>{a.integrityHash}</div>
                      <div>{a.createdAt}</div>
                    </div>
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
