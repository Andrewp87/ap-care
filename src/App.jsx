import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  Coins,
  Download,
  FileText,
  Heart,
  Layers,
  LogOut,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";

const APP_VERSION = "4.7.3-STAGING-READY";

// Safe runtime environment lookup across Next.js, CRA, and Vite without throwing
function getSafeEnv() {
  const merged = {};
  try {
    if (typeof process !== "undefined" && process.env) {
      Object.assign(merged, process.env);
    }
  } catch {
    // Ignore restricted process access
  }
  try {
    if (typeof import.meta !== "undefined" && import.meta.env) {
      Object.assign(merged, import.meta.env);
    }
  } catch {
    // Ignore restricted import.meta access
  }
  return merged;
}

const safeEnv = getSafeEnv();

const SUPABASE_URL =
  safeEnv.NEXT_PUBLIC_SUPABASE_URL ||
  safeEnv.REACT_APP_SUPABASE_URL ||
  safeEnv.VITE_SUPABASE_URL ||
  "https://znyvqgtzzfgwddvoixgd.supabase.co";

const SUPABASE_ANON_KEY =
  safeEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  safeEnv.REACT_APP_SUPABASE_ANON_KEY ||
  safeEnv.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z";

const TERRITORY_CONFIG = {
  england: {
    label: "England (EYFS / Ofsted)",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  scotland: {
    label: "Scotland (Care Inspectorate)",
    currency: "£",
    ratios: { under2: 3, age2: 5, age3plus: 8 },
  },
  wales: {
    label: "Wales (CIW / Non-Maintained)",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ni: {
    label: "Northern Ireland (HSC / Minimum Standards)",
    currency: "£",
    ratios: { under2: 3, age2: 4, age3plus: 8 },
  },
  ireland: {
    label: "Ireland (Tusla Early Years)",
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

const PROVISION_TIERS = ["Universal", "Targeted", "Targeted Plus", "Specialist"];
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
  "Playing and Exploring",
  "Active Learning",
  "Creating and Thinking Critically",
];

const FUNDING_STREAMS = ["EYPP", "DAF", "SEN Inclusion Fund", "Other"];
const ELIGIBILITY_STATUSES = [
  "Eligible",
  "Pending Verification",
  "Not Eligible",
];

const ACTIVITY_CATEGORIES = [
  "All Categories",
  "Sensory Play",
  "Physical Development",
  "Communication and Language",
  "Imaginative Play",
  "Creative Activities",
  "Outdoor Learning",
  "Mathematics and Problem-Solving",
  "Personal, Social and Emotional Development",
  "Understanding the World",
  "Literacy and Early Writing",
  "Independence and Self-Care",
  "Social Interaction and Turn-Taking",
  "Attention and Listening",
  "Characteristics of Effective Learning",
];

const ACTIVITY_AGE_RANGES = [
  "All Ages",
  "Babies",
  "Toddlers",
  "Pre-School",
  "Babies, Toddlers & Pre-School",
];

const ACTIVITY_SEASONS = [
  "All Year",
  "Activity of the Week",
  "Spring",
  "Summer",
  "Autumn",
  "Winter",
  "Celebrations & Festivals",
];

const BUILTIN_ACTIVITIES = [
  {
    id: "act-pom-pom-pickup",
    title: "Pom-Pom Pick-Up",
    primaryArea: "Physical Development",
    otherAreas: "Mathematics, concentration and problem-solving",
    ageRange: "Babies, Toddlers & Pre-School",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Indoor & Outdoor",
    costTier: "Free / Low-Cost",
    seasonTag: "Activity of the Week",
    sendAreas: [
      "Sensory and/or Physical Needs",
      "Cognition and Learning",
      "Communication and Interaction",
    ],
    coetlTags: [
      "Playing and Exploring",
      "Active Learning",
      "Creating and Thinking Critically",
    ],
    resources: [
      "Large age-appropriate objects",
      "Bowls or containers",
      "Child-safe tongs, where appropriate",
    ],
    howToDoIt:
      "Encourage children to pick up and transfer objects between containers. Talk about colours, sizes and quantities.",
    whatItSupports: [
      "Fine motor skills",
      "Hand-eye coordination",
      "Concentration",
      "Sorting and categorising",
    ],
    questionsToAsk: [
      "Can you find another one?",
      "Which colour have you chosen?",
      "How many have you collected?",
    ],
    adaptations:
      "Offer larger objects, hand-over-hand assistance where appropriate, or alternative ways to participate.",
    frameworkLinks: [
      "Development Matters",
      "Birth to 5 Matters",
      "Characteristics of Effective Teaching and Learning",
    ],
    parentHomeTip:
      "Use everyday kitchen bowls and large wooden spoons or silicone tongs at home—try sorting by colour at snack time.",
  },
  {
    id: "act-sensory-water-scoops",
    title: "Sensory Water & Sieve Scooping",
    primaryArea: "Sensory Play",
    otherAreas: "Mathematics and problem-solving, Understanding the World",
    ageRange: "Babies, Toddlers & Pre-School",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Indoor & Outdoor",
    costTier: "Free / Low-Cost",
    seasonTag: "Summer",
    sendAreas: ["Sensory and/or Physical Needs", "Cognition and Learning"],
    coetlTags: ["Playing and Exploring", "Active Learning"],
    resources: [
      "Water tray or washing-up bowl",
      "Cups, ladles, funnels, and colanders",
      "Aprons and towel",
    ],
    howToDoIt:
      "Set out warm or room-temperature water with pouring and sieving tools. Invite children to fill, pour, watch streams and drips, and compare full and empty containers.",
    whatItSupports: [
      "Sensory regulation",
      "Wrist rotation and bilateral coordination",
      "Early capacity and volume language",
    ],
    questionsToAsk: [
      "What happens when you pour through the holes?",
      "Which cup holds more water?",
      "How does the water feel on your hands?",
    ],
    adaptations:
      "Provide a sit-up water station or splash mat, chunkier handles, or quieter still water for children sensitive to splashing.",
    frameworkLinks: ["Birth to 5 Matters", "Development Matters"],
    parentHomeTip:
      "Try a mini pouring tray in the bath or sink using plastic yoghurt pots and a small colander.",
  },
  {
    id: "act-story-basket-retell",
    title: "Story Basket & Sound-Hunt Retelling",
    primaryArea: "Communication and Language",
    otherAreas: "Attention and listening, Literacy and early writing",
    ageRange: "Toddlers",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Indoor",
    costTier: "Free / Low-Cost",
    seasonTag: "Autumn",
    sendAreas: [
      "Communication and Interaction",
      "Social, Emotional and Mental Health",
    ],
    coetlTags: ["Active Learning", "Creating and Thinking Critically"],
    resources: [
      "3–4 familiar story props or soft toys",
      "Picture book",
      "Small basket",
    ],
    howToDoIt:
      "Pull one prop at a time from the basket to introduce characters and actions. Pause to let children finish familiar phrases, make animal/vehicle sounds, or hand you the next prop.",
    whatItSupports: [
      "Expressive and receptive vocabulary",
      "Shared attention and turn-taking",
      "Narrative sequencing",
    ],
    questionsToAsk: [
      "Who is hiding in the basket next?",
      "What sound did that character make?",
      "What might happen next in the story?",
    ],
    adaptations:
      "Use visual cue cards, Makaton signs, or repeat key two-word phrases with unhurried wait time.",
    frameworkLinks: ["Birth to 5 Matters", "Development Matters"],
    parentHomeTip:
      "Re-read a favourite bedtime story and let your child hold a teddy or spoon to act out the main character.",
  },
  {
    id: "act-nature-texture-rubbings",
    title: "Nature Walk & Bark / Leaf Rubbings",
    primaryArea: "Outdoor Learning",
    otherAreas: "Creative Activities, Understanding the World",
    ageRange: "Pre-School",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Outdoor",
    costTier: "Free / Low-Cost",
    seasonTag: "Autumn",
    sendAreas: [
      "Sensory and/or Physical Needs",
      "Cognition and Learning",
      "Social, Emotional and Mental Health",
    ],
    coetlTags: [
      "Playing and Exploring",
      "Creating and Thinking Critically",
    ],
    resources: [
      "Thin paper and wax crayons (peeled sideways)",
      "Clipboard or firm card",
      "Fallen leaves, tree bark, or paving slabs",
    ],
    howToDoIt:
      "Explore outdoor textures together, place paper over a textured surface, and rub the side of a crayon across to reveal patterns. Compare smooth and bumpy prints.",
    whatItSupports: [
      "Observation of natural materials",
      "Fine motor pressure control",
      "Descriptive vocabulary",
    ],
    questionsToAsk: [
      "Why did that pattern appear on the paper?",
      "Which leaf has the sharpest edges?",
      "Where else outside can we find bumpy textures?",
    ],
    adaptations:
      "Tape paper down for easier independent rubbing or use jumbo triangular crayons for easier grip.",
    frameworkLinks: [
      "Development Matters",
      "Birth to 5 Matters",
      "Characteristics of Effective Teaching and Learning",
    ],
    parentHomeTip:
      "Collect two fallen leaves on the walk home from nursery and make a quick rubbing picture at the kitchen table.",
  },
  {
    id: "act-roleplay-snack-shop",
    title: "Role-Play Snack Shop & Turn-Taking",
    primaryArea: "Imaginative Play",
    otherAreas:
      "Personal, Social and Emotional Development, Social interaction and turn-taking, Mathematics and problem-solving",
    ageRange: "Toddlers",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Indoor",
    costTier: "Free / Low-Cost",
    seasonTag: "All Year",
    sendAreas: [
      "Communication and Interaction",
      "Social, Emotional and Mental Health",
    ],
    coetlTags: ["Playing and Exploring", "Active Learning"],
    resources: [
      "Play food or empty clean food packets",
      "Small tray, bag, and play coins or buttons",
      "Visual choice cards (optional)",
    ],
    howToDoIt:
      "Take turns being the shopkeeper and customer. Model polite greetings, taking orders, counting items into the basket, and waiting for a turn.",
    whatItSupports: [
      "Social role-taking and empathy",
      "Turn-taking and waiting skills",
      "Counting and early number sense",
    ],
    questionsToAsk: [
      "What would you like to buy today?",
      "How many apples are in your basket?",
      "Whose turn is it to be the shopkeeper now?",
    ],
    adaptations:
      "Keep roles predictable, offer a visual 'My Turn / Your Turn' card, or let a child observe before joining in.",
    frameworkLinks: ["Birth to 5 Matters", "Development Matters"],
    parentHomeTip:
      "Set up a 5-minute teddy bear shop at home using clean cereal boxes or toy fruit.",
  },
  {
    id: "act-independence-dressing-station",
    title: "Coat Flip & Self-Care Routine Station",
    primaryArea: "Independence and Self-Care",
    otherAreas:
      "Physical Development, Personal, Social and Emotional Development",
    ageRange: "Babies, Toddlers & Pre-School",
    settingOrHome: "Both Setting & Home",
    indoorOutdoor: "Indoor & Outdoor",
    costTier: "Free / Low-Cost",
    seasonTag: "Winter",
    sendAreas: [
      "Sensory and/or Physical Needs",
      "Social, Emotional and Mental Health",
    ],
    coetlTags: ["Active Learning", "Creating and Thinking Critically"],
    resources: [
      "Child's coat, hat, or wellies",
      "Low bench or floor mat",
      "Step-by-step visual sequence strip",
    ],
    howToDoIt:
      "Lay the coat flat on the floor with the hood/collar nearest the child's toes, slide arms into sleeves, and flip it up over the head—or break putting on shoes/handwashing into calm steps.",
    whatItSupports: [
      "Self-help and everyday independence",
      "Confidence and pride in achievements",
      "Motor planning",
    ],
    questionsToAsk: [
      "Which part can you try on your own first?",
      "How did you figure out how to get your sleeve round?",
      "Are you ready to go outside now?",
    ],
    adaptations:
      "Use adaptive clothing, Velcro fastenings, or step-by-step visual cards rather than rushing transitions.",
    frameworkLinks: ["Birth to 5 Matters", "Development Matters"],
    parentHomeTip:
      "Give an extra two minutes before leaving the house so your child can try putting on their own shoes or coat.",
  },
];

const DEFAULT_ROOMS = [
  { id: "r-baby", name: "Baby & Toddler Room", ageBand: "under2", targetRatio: 3 },
  { id: "r-two", name: "Two-Year-Old Studio", ageBand: "age2", targetRatio: 4 },
  { id: "r-pre", name: "Pre-School & Explorers", ageBand: "age3plus", targetRatio: 8 },
];

const SEED_CHILDREN = [
  {
    id: "c-101",
    roomId: "r-two",
    firstName: "Arthur",
    lastName: "Pendleton",
    dob: "2024-03-12",
    ageBand: "age2",
    allergies: "Dairy (Mild)",
    fundingCode: "HMRC-50019283741",
    pickupPin: "7319",
    keyPerson: "Emma Lee",
    present: true,
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
  {
    id: "c-102",
    roomId: "r-pre",
    firstName: "Maya",
    lastName: "Patel",
    dob: "2023-07-24",
    ageBand: "age3plus",
    allergies: "None",
    fundingCode: "HMRC-99281726354",
    pickupPin: "4829",
    keyPerson: "Chloe Patel",
    present: true,
    isArchived: false,
    leaverDate: null,
    retentionUntilDate: null,
  },
];

// Clear browser storage so protected child/setting state stays strictly in React memory
function wipeAllBrowserStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.clear();
  } catch {
    // Ignore restricted storage
  }
  try {
    window.sessionStorage?.clear();
  } catch {
    // Ignore restricted storage
  }
}

// Derive UK/Ireland age ratio band from date of birth
function deriveAgeBandFromDob(dobStr) {
  if (!dobStr) return "age2";
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return "age2";
  const now = new Date();
  let ageYears = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    ageYears -= 1;
  }
  if (ageYears < 2) return "under2";
  if (ageYears < 3) return "age2";
  return "age3plus";
}

// Compute Safer Sleep 10-minute respiratory check countdown / overdue label
function getSleepCountdownInfo(createdAtStr, nowMs) {
  const createdMs = createdAtStr ? new Date(createdAtStr).getTime() : nowMs;
  const elapsedSec = Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const remainingSec = 600 - elapsedSec;
  if (remainingSec <= 0) {
    const overMin = Math.floor(Math.abs(remainingSec) / 60);
    const overSec = Math.abs(remainingSec) % 60;
    return {
      overdue: true,
      label: `10-Min Check Overdue by ${String(overMin).padStart(2, "0")}:${String(
        overSec
      ).padStart(2, "0")}`,
    };
  }
  const remMin = Math.floor(remainingSec / 60);
  const remSec = remainingSec % 60;
  return {
    overdue: false,
    label: `Next 10-Min Check in ${String(remMin).padStart(2, "0")}:${String(
      remSec
    ).padStart(2, "0")}`,
  };
}

function formatRoleLabel(role) {
  const map = {
    site_owner: "Site Owner",
    setting_manager_dsl: "Setting Manager & DSL",
    floor_practitioner: "Floor Practitioner",
    guardian: "Parent / Guardian",
    candidate: "Vetted Bank Candidate",
  };
  return map[role] || role;
}

// Trigger a safe client-side CSV download from an array of flat objects
function downloadCsvFile(filename, rows) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!Array.isArray(rows) || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(",")),
  ].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Wrap a promise with a safety timeout so slow network calls never hang the UI
function withTimeout(promise, ms = 8000, fallbackValue = null) {
  let timerId;
  const timeoutPromise = new Promise((resolve) => {
    timerId = setTimeout(() => resolve(fallbackValue), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timerId);
  });
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-sm space-y-3">
            <h1 className="text-base font-bold text-stone-900">
              AP Care — Recovery View
            </h1>
            <p className="text-xs text-stone-700">
              A rendering or configuration issue prevented the normal view from
              loading: {this.state.error?.message || "Unexpected error"}.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="rounded-xl bg-stone-900 text-white px-4 py-2 text-xs font-semibold"
            >
              Retry View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function APCareLiveApp() {
  return (
    <AppErrorBoundary>
      <APCareLiveAppContent />
    </AppErrorBoundary>
  );
}

function APCareLiveAppContent() {
  const [sessionUser, setSessionUser] = useState(null);
  const [authEmail, setAuthEmail] = useState("andrewpiper87@gmail.com");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [activeTab, setActiveTab] = useState("floor");
  const [statusBanner, setStatusBanner] = useState("");
  const [isLoadingSettingData, setIsLoadingSettingData] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [previewRoleMode, setPreviewRoleMode] = useState("setting_manager_dsl");
  const [previewQuickTab, setPreviewQuickTab] = useState("manager_dashboard");

  const [settingsList, setSettingsList] = useState([]);
  const [activeSettingId, setActiveSettingId] = useState("");
  const [newSettingName, setNewSettingName] = useState("");
  const [newSettingTerritory, setNewSettingTerritory] = useState("england");
  const [newSettingUrn, setNewSettingUrn] = useState("");
  const [allProfiles, setAllProfiles] = useState([]);

  const [rooms, setRooms] = useState(DEFAULT_ROOMS);
  const [childrenRoster, setChildrenRoster] = useState(SEED_CHILDREN);
  const [staffOnFloor, setStaffOnFloor] = useState({
    "r-baby": 1,
    "r-two": 2,
    "r-pre": 1,
  });

  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newDob, setNewDob] = useState("2024-05-15");
  const [newAllergies, setNewAllergies] = useState("None");
  const [newFundingCode, setNewFundingCode] = useState("");
  const [newPickupPin, setNewPickupPin] = useState("5194");
  const [newChildRoomId, setNewChildRoomId] = useState("r-baby");
  const [editingChildId, setEditingChildId] = useState(null);
  const [editChildRoomId, setEditChildRoomId] = useState("r-baby");
  const [editChildAllergies, setEditChildAllergies] = useState("");
  const [editChildPickupPin, setEditChildPickupPin] = useState("");

  const [pinModalChildId, setPinModalChildId] = useState(null);
  const [pinEntryInput, setPinEntryInput] = useState("");
  const [pinCollectedBy, setPinCollectedBy] = useState("");
  const [pinVerifyError, setPinVerifyError] = useState("");

  const [showLeaverArchive, setShowLeaverArchive] = useState(false);
  const [leaverTargetChildId, setLeaverTargetChildId] = useState("");
  const [leaverDate, setLeaverDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [leaverReason] = useState("Transition to Primary School / Leaver");

  const [quickChildId, setQuickChildId] = useState("c-101");
  const [quickLogType, setQuickLogType] = useState("Nutrition & Hydration");
  const [quickNote, setQuickNote] = useState("");
  const [dailyLogs, setDailyLogs] = useState([]);

  const [sleepChildLabel, setSleepChildLabel] = useState("");
  const [sleepCotId, setSleepCotId] = useState("Cot 1");
  const [sleepPosition, setSleepPosition] = useState("Supine (On Back) ✓");
  const [sleepLogs, setSleepLogs] = useState([]);

  const [incidentChildId, setIncidentChildId] = useState("c-101");
  const [incidentType, setIncidentType] = useState("Accident / Injury");
  const [incidentLocation, setIncidentLocation] = useState("Garden Slide");
  const [incidentDate, setIncidentDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [incidentStaffInvolved, setIncidentStaffInvolved] = useState("");
  const [incidentWitnesses, setIncidentWitnesses] = useState("");
  const [incidentParentNotified, setIncidentParentNotified] = useState("");
  const [incidentFollowUp, setIncidentFollowUp] = useState("");
  const [incidentReviewNotes, setIncidentReviewNotes] = useState("");
  const [incidentPhotoLabel, setIncidentPhotoLabel] = useState("");
  const [accChildLabel, setAccChildLabel] = useState("");
  const [accInjury, setAccInjury] = useState("");
  const [accFirstAid, setAccFirstAid] = useState("");
  const [accidentReports, setAccidentReports] = useState([]);
  const [incidentFilterType, setIncidentFilterType] = useState("ALL");

  const [medChildLabel, setMedChildLabel] = useState("");
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("");
  const [medAdminBy, setMedAdminBy] = useState("");
  const [medWitnessBy, setMedWitnessBy] = useState("");
  const [medicationLogs, setMedicationLogs] = useState([]);

  const [frameworkMode, setFrameworkMode] = useState("birth_to_5_matters");
  const [customFrameworkTitle, setCustomFrameworkTitle] = useState("");

  const [obsChildId, setObsChildId] = useState("c-101");
  const [obsArea, setObsArea] = useState("Communication and Language");
  const [obsSendArea, setObsSendArea] = useState(
    "Communication and Interaction"
  );
  const [obsWhatCanDo, setObsWhatCanDo] = useState("");
  const [obsNextSteps, setObsNextSteps] = useState("");
  const [obsCoetlTags, setObsCoetlTags] = useState([]);
  const [observations, setObservations] = useState([]);

  const [homeObsChildId, setHomeObsChildId] = useState("c-101");
  const [homeObsDate, setHomeObsDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [homeObsArea, setHomeObsArea] = useState("Communication and Language");
  const [homeObsMilestone, setHomeObsMilestone] = useState("");
  const [homeObsIlpNote, setHomeObsIlpNote] = useState("");

  const [aiSencoDraft, setAiSencoDraft] = useState(null);
  const [isGeneratingAiSenco, setIsGeneratingAiSenco] = useState(false);

  const [ilpChildId, setIlpChildId] = useState("c-101");
  const [ilpArea, setIlpArea] = useState("Communication and Interaction");
  const [ilpStrengths, setIlpStrengths] = useState("");
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpStrategies, setIlpStrategies] = useState("");
  const [ilpProvision, setIlpProvision] = useState("");
  const [ilpLead] = useState("Emma Lee");
  const [ilpReviewDate] = useState("2027-04-15");
  const [ilpReviewOutcomeNote, setIlpReviewOutcomeNote] = useState("");
  const [ilpPlans, setIlpPlans] = useState([]);
  const [showArchivedIlps, setShowArchivedIlps] = useState(false);

  const [provChildId, setProvChildId] = useState("c-101");
  const [provAreaOfNeed, setProvAreaOfNeed] = useState(
    "Communication and Interaction"
  );
  const [provTier, setProvTier] = useState("Targeted");
  const [provDesc, setProvDesc] = useState("");
  const [provFreq, setProvFreq] = useState("Daily");
  const [provDuration, setProvDuration] = useState("15 mins");
  const [provCost, setProvCost] = useState("0");
  const [provImpactEvidence, setProvImpactEvidence] = useState("");
  const [provImpact, setProvImpact] = useState("Emerging / Monitoring");
  const [provisionRecords, setProvisionRecords] = useState([]);
  const [provisionSubTab, setProvisionSubTab] = useState("individual");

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

  const [eyppRecords, setEyppRecords] = useState([]);
  const [eyppChildId, setEyppChildId] = useState("c-101");
  const [eyppStream, setEyppStream] = useState("EYPP");
  const [eyppPeriod, setEyppPeriod] = useState("Academic Year 2026/27");
  const [eyppEligibility, setEyppEligibility] = useState("Eligible");
  const [eyppReceived, setEyppReceived] = useState("300");
  const [eyppSpent, setEyppSpent] = useState("0");
  const [eyppPlannedSpending, setEyppPlannedSpending] = useState("");
  const [eyppPurchasedItems, setEyppPurchasedItems] = useState("");
  const [eyppIntendedOutcomes, setEyppIntendedOutcomes] = useState("");
  const [eyppImpactEvidence, setEyppImpactEvidence] = useState("");
  const [eyppReviewDate, setEyppReviewDate] = useState("2027-07-01");
  const [eyppFilterStream, setEyppFilterStream] = useState("ALL");

  const [activitySearch, setActivitySearch] = useState("");
  const [activityCategory, setActivityCategory] = useState("All Categories");
  const [activityAgeFilter, setActivityAgeFilter] = useState("All Ages");
  const [activitySendFilter, setActivitySendFilter] = useState("ALL");
  const [activityCoetlFilter, setActivityCoetlFilter] = useState("ALL");
  const [activityLocationFilter, setActivityLocationFilter] = useState("ALL");
  const [activityCostFilter, setActivityCostFilter] = useState("ALL");
  const [activitySeasonFilter, setActivitySeasonFilter] = useState("All Year");
  const [activityIlpFilterChildId, setActivityIlpFilterChildId] =
    useState("");
  const [showOnlyFavourites, setShowOnlyFavourites] = useState(false);
  const [parentLibraryMode, setParentLibraryMode] = useState(false);
  const [favouriteActivityIds, setFavouriteActivityIds] = useState([
    "act-pom-pom-pickup",
  ]);
  const [customActivities, setCustomActivities] = useState([]);
  const [selectedActivityId, setSelectedActivityId] = useState(
    "act-pom-pom-pickup"
  );

  const [linkChildId, setLinkChildId] = useState("c-101");
  const [linkTargetMode, setLinkTargetMode] = useState("provision");
  const [linkTier, setLinkTier] = useState("Targeted");
  const [linkFrequency, setLinkFrequency] = useState("3x weekly");
  const [linkDuration, setLinkDuration] = useState("15 mins");
  const [linkIlpTargetText, setLinkIlpTargetText] = useState("");

  const [sessionChildId, setSessionChildId] = useState("c-101");
  const [sessionDate, setSessionDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [sessionOutcomeNote, setSessionOutcomeNote] = useState("");
  const [sessionSharedWithParent, setSessionSharedWithParent] = useState(true);
  const [activityCompletions, setActivityCompletions] = useState([]);

  const [parentFeedbackChildId, setParentFeedbackChildId] = useState("c-101");
  const [parentFeedbackNote, setParentFeedbackNote] = useState("");
  const [parentFeedbackPhotoRef, setParentFeedbackPhotoRef] = useState("");

  const [showNewActivityForm, setShowNewActivityForm] = useState(false);
  const [newActTitle, setNewActTitle] = useState("");
  const [newActCategory, setNewActCategory] = useState("Sensory Play");
  const [newActOtherAreas, setNewActOtherAreas] = useState("");
  const [newActAgeRange, setNewActAgeRange] = useState(
    "Babies, Toddlers & Pre-School"
  );
  const [newActSettingHome, setNewActSettingHome] = useState(
    "Both Setting & Home"
  );
  const [newActIndoorOutdoor, setNewActIndoorOutdoor] = useState(
    "Indoor & Outdoor"
  );
  const [newActCostTier, setNewActCostTier] = useState("Free / Low-Cost");
  const [newActSeason, setNewActSeason] = useState("All Year");
  const [newActResources, setNewActResources] = useState("");
  const [newActHowToDoIt, setNewActHowToDoIt] = useState("");
  const [newActSupports, setNewActSupports] = useState("");
  const [newActQuestions, setNewActQuestions] = useState("");
  const [newActAdaptations, setNewActAdaptations] = useState("");
  const [newActParentTip, setNewActParentTip] = useState("");

  const [invoices, setInvoices] = useState([]);
  const [extraRequests, setExtraRequests] = useState([]);
  const [reqChildId, setReqChildId] = useState("c-101");
  const [reqSessionText, setReqSessionText] = useState(
    "Extra Thursday Afternoon (13:00–17:30)"
  );
  const [reqFee, setReqFee] = useState("44.00");
  const [pendingInvoiceDraft, setPendingInvoiceDraft] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [digestChildId, setDigestChildId] = useState("c-101");
  const [digestLanguage, setDigestLanguage] = useState("English");
  const [generatedDigest, setGeneratedDigest] = useState("");
  const [summaryReportType, setSummaryReportType] = useState("two_year");
  const [generatedSummaryText, setGeneratedSummaryText] = useState("");

  const [scrEntries, setScrEntries] = useState([]);
  const [scrStaffName, setScrStaffName] = useState("");
  const [scrStaffRole, setScrStaffRole] = useState("Early Years Practitioner");
  const [scrVettingRef, setScrVettingRef] = useState("");
  const [scrPfaExpiry, setScrPfaExpiry] = useState("2028-06-01");
  const [scrSgExpiry, setScrSgExpiry] = useState("2028-06-01");
  const [scrVerifiedBy] = useState("Setting Manager / DSL");

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditSearch, setAuditSearch] = useState("");
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);
  const [sgInitials, setSgInitials] = useState("");
  const [sgZone, setSgZone] = useState("Left Forehead");
  const [sgNote, setSgNote] = useState("");
  const [bankShifts, setBankShifts] = useState([]);
  const [bankRoomName, setBankRoomName] = useState("Two-Year-Old Studio");
  const [bankShiftWindow, setBankShiftWindow] = useState("08:30–13:00");
  const [bankHourlyRate, setBankHourlyRate] = useState("15.50");
  const [sendPackChildId, setSendPackChildId] = useState("c-101");
  const [automationDismissed, setAutomationDismissed] = useState({});
  const [sharedChildId, setSharedChildId] = useState("c-101");
  const [syncStatusBanner, setSyncStatusBanner] = useState("");
  const [pendingSyncQueue, setPendingSyncQueue] = useState([]);
  const [lastUndoAction, setLastUndoAction] = useState(null);
  const [showChildSnapshot, setShowChildSnapshot] = useState(false);
  const [snapshotCopied, setSnapshotCopied] = useState(false);
  const [showUrgentOnlyQueue, setShowUrgentOnlyQueue] = useState(false);
  const [showQuickFloorNoteBox, setShowQuickFloorNoteBox] = useState(false);

  useEffect(() => {
    wipeAllBrowserStorage();
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeSetting = useMemo(() => {
    if (!activeSettingId) return null;
    return settingsList.find((s) => s.id === activeSettingId) || null;
  }, [settingsList, activeSettingId]);

  const territoryKey = activeSetting?.territory || "england";
  const territoryInfo =
    TERRITORY_CONFIG[territoryKey] || TERRITORY_CONFIG.england;
  const currency = activeSetting?.currencySymbol || territoryInfo.currency;

  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.isArchived),
    [childrenRoster]
  );

  const archivedLeaverRoster = useMemo(
    () => childrenRoster.filter((c) => c.isArchived),
    [childrenRoster]
  );

  const visibleChildrenRoster = useMemo(() => {
    if (!sessionUser) return [];
    if (sessionUser.role === "guardian") {
      const linked = activeChildrenRoster.filter(
        (c) => c.guardianId === sessionUser.id
      );
      return linked.length > 0 ? linked : activeChildrenRoster.slice(0, 1);
    }
    return activeChildrenRoster;
  }, [sessionUser, activeChildrenRoster]);

  const isManagerOrDsl =
    sessionUser?.role === "setting_manager_dsl" ||
    sessionUser?.role === "site_owner";
  const isSiteOwner = sessionUser?.role === "site_owner";
  const isGuardian = sessionUser?.role === "guardian";
  const isBankCandidate = sessionUser?.role === "candidate";

  // Helper to call Supabase PostgREST endpoints with bearer auth & error handling
  async function supabaseFetch(path, options = {}, tokenOverride = null) {
    const token = tokenOverride || sessionUser?.accessToken;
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
      const errText = await res.text();
      throw new Error(errText || `Request failed (${res.status})`);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  // Record a tamper-evident audit entry locally and in Supabase
  async function appendAudit(category, actionDescription, legalBasis) {
    const actorName = sessionUser?.fullName || sessionUser?.email || "System";
    const stamp = new Date().toISOString();
    const raw = `${stamp}|${actorName}|${category}|${actionDescription}`;
    let integrityHash = "SHA256-VERIFIED";
    try {
      const buf = new TextEncoder().encode(raw);
      const digest = await crypto.subtle.digest("SHA-256", buf);
      integrityHash = Array.from(new Uint8Array(digest))
        .slice(0, 6)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    } catch {
      integrityHash = `LOG-${Date.now().toString(36).toUpperCase()}`;
    }

    const optimistic = {
      id: `aud-${Date.now()}`,
      actorName,
      category,
      actionDescription,
      legalBasis,
      integrityHash,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setAuditLogs((prev) => [optimistic, ...prev]);

    if (sessionUser?.accessToken) {
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting?.id || null,
            actor_name: actorName,
            category,
            action_description: actionDescription,
            legal_basis: legalBasis,
            integrity_hash: integrityHash,
          }),
        });
      } catch {
        // Optimistic entry remains visible
      }
    }
  }

  // Hydrate all operational, SEND, funding, activity, and governance state for a setting
  async function loadSettingWorkspace(settingObj, userObj) {
    setIsLoadingSettingData(true);
    try {
      if (!settingObj?.id) {
        setRooms(DEFAULT_ROOMS);
        setChildrenRoster([]);
        setDailyLogs([]);
        setSleepLogs([]);
        setAccidentReports([]);
        setMedicationLogs([]);
        setIlpPlans([]);
        setObservations([]);
        setProvisionRecords([]);
        setEyppRecords([]);
        setInvoices([]);
        setExtraRequests([]);
        setMessages([]);
        setScrEntries([]);
        setAuditLogs([]);
        setBankShifts([]);
        setSafeguardingRecords([]);
        setOnePageProfiles([]);
        setCustomActivities([]);
        setActivityCompletions([]);
        setIsLoadingSettingData(false);
        return;
      }

      const settingFilter = `setting_id=eq.${settingObj.id}`;
      const fetchSafe = (path) =>
        withTimeout(
          supabaseFetch(path, {}, userObj.accessToken).catch(() => []),
          7000,
          []
        );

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
        dbEypp,
        dbInvoices,
        dbExtra,
        dbMessages,
        dbScr,
        dbAudits,
        dbBankShifts,
        dbOnePageProfiles,
        dbCustomActivities,
        dbCompletions,
      ] = await Promise.all([
        fetchSafe(`/rest/v1/rooms?${settingFilter}&order=created_at.asc`),
        fetchSafe(`/rest/v1/children?${settingFilter}&order=created_at.asc`),
        fetchSafe(`/rest/v1/daily_logs?${settingFilter}&order=created_at.desc&limit=50`),
        fetchSafe(`/rest/v1/sleep_logs?${settingFilter}&order=created_at.desc&limit=30`),
        fetchSafe(`/rest/v1/accident_reports?${settingFilter}&order=created_at.desc&limit=50`),
        fetchSafe(`/rest/v1/medication_logs?${settingFilter}&order=created_at.desc&limit=30`),
        fetchSafe(`/rest/v1/ilp_plans?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/child_observations?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/provision_records?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/eypp_records?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/invoices?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/extra_session_requests?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/messages?${settingFilter}&order=created_at.asc&limit=50`),
        fetchSafe(`/rest/v1/scr_entries?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/audit_logs?${settingFilter}&order=created_at.desc&limit=50`),
        fetchSafe(`/rest/v1/bank_shifts?order=created_at.desc&limit=30`),
        fetchSafe(`/rest/v1/one_page_profiles?${settingFilter}&order=version_number.desc,created_at.desc`),
        fetchSafe(`/rest/v1/custom_activities?${settingFilter}&order=created_at.desc`),
        fetchSafe(`/rest/v1/activity_completions?${settingFilter}&order=created_at.desc`),
      ]);

      let dbSafeguarding = [];
      if (
        userObj.role === "setting_manager_dsl" ||
        userObj.role === "site_owner"
      ) {
        dbSafeguarding = await fetchSafe(
          `/rest/v1/safeguarding_records?${settingFilter}&order=created_at.desc`
        );
      }

      const resolvedRooms =
        Array.isArray(dbRooms) && dbRooms.length > 0
          ? dbRooms.map((r) => ({
              id: r.id,
              name: r.name,
              ageBand: r.age_band,
              targetRatio: Number(r.target_ratio || 4),
            }))
          : DEFAULT_ROOMS;
      setRooms(resolvedRooms);

      const initialStaffMap = {};
      resolvedRooms.forEach((rm, idx) => {
        initialStaffMap[rm.id] = idx === 1 ? 2 : 1;
      });
      setStaffOnFloor(initialStaffMap);

      const mappedChildren = Array.isArray(dbChildren)
        ? dbChildren.map((ch) => {
            const matchedRoom =
              resolvedRooms.find((r) => r.id === ch.room_id) || resolvedRooms[0];
            return {
              id: ch.id,
              roomId: matchedRoom?.id || "r-two",
              guardianId: ch.guardian_id || null,
              firstName: ch.first_name,
              lastName: ch.last_name,
              dob: ch.date_of_birth,
              ageBand: deriveAgeBandFromDob(ch.date_of_birth),
              allergies: ch.allergies || "None",
              fundingCode: ch.funding_code || "—",
              pickupPin: ch.pickup_pin || "4829",
              keyPerson: "Key Person",
              present: true,
              isArchived: Boolean(ch.is_archived),
              leaverDate: ch.leaver_date || null,
              retentionUntilDate: ch.retention_until_date || null,
            };
          })
        : [];

      const activeMapped = mappedChildren.filter((c) => !c.isArchived);
      setChildrenRoster(mappedChildren);

      const firstChildId = activeMapped[0]?.id || "";
      setQuickChildId(firstChildId);
      setIncidentChildId(firstChildId);
      setObsChildId(firstChildId);
      setHomeObsChildId(firstChildId);
      setIlpChildId(firstChildId);
      setProvChildId(firstChildId);
      setEyppChildId(firstChildId);
      setOppChildId(firstChildId);
      setReqChildId(firstChildId);
      setDigestChildId(firstChildId);
      setLinkChildId(firstChildId);
      setSessionChildId(firstChildId);
      setParentFeedbackChildId(firstChildId);
      setSendPackChildId(firstChildId);
      setSharedChildId(firstChildId);
      setNewChildRoomId(resolvedRooms[0]?.id || "r-baby");
      setLeaverTargetChildId(firstChildId);
      setSyncStatusBanner("Synced with setting database");

      setDailyLogs(
        (dbLogs || []).map((dl) => ({
          id: dl.id,
          childId: dl.child_id,
          logType: dl.log_type,
          note: dl.note,
          createdAt: new Date(dl.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }))
      );

      setCustomActivities(
        (dbCustomActivities || []).map((ca) => ({
          id: ca.id,
          title: ca.title,
          primaryArea: ca.primary_area,
          otherAreas: ca.other_areas || "",
          ageRange: ca.age_range || "Babies, Toddlers & Pre-School",
          settingOrHome: ca.setting_or_home || "Both Setting & Home",
          indoorOutdoor: ca.indoor_outdoor || "Indoor & Outdoor",
          costTier: ca.cost_tier || "Free / Low-Cost",
          seasonTag: ca.season_tag || "All Year",
          sendAreas: Array.isArray(ca.send_areas) ? ca.send_areas : [],
          coetlTags: Array.isArray(ca.coetl_tags) ? ca.coetl_tags : [],
          resources: Array.isArray(ca.resources) ? ca.resources : [],
          howToDoIt: ca.how_to_do_it,
          whatItSupports: Array.isArray(ca.what_it_supports)
            ? ca.what_it_supports
            : [],
          questionsToAsk: Array.isArray(ca.questions_to_ask)
            ? ca.questions_to_ask
            : [],
          adaptations: ca.adaptations,
          frameworkLinks: Array.isArray(ca.framework_links)
            ? ca.framework_links
            : ["Development Matters", "Birth to 5 Matters"],
          parentHomeTip: ca.parent_home_tip || "",
          isCustom: true,
        }))
      );

      setActivityCompletions(
        (dbCompletions || []).map((ac) => ({
          id: ac.id,
          childId: ac.child_id,
          activityId: ac.activity_id,
          activityTitle: ac.activity_title,
          sharedWithParent: Boolean(ac.shared_with_parent),
          completedDate: ac.completed_date,
          outcomeNote: ac.outcome_note,
          parentFeedback: ac.parent_feedback || "",
        }))
      );

      setSleepLogs(
        (dbSleep || []).map((s) => ({
          id: s.id,
          childLabel: s.child_label,
          cotIdentifier: s.cot_identifier,
          sleepPosition: s.sleep_position,
          lastCheckSummary: s.last_check_summary,
          isActive: s.is_active,
          createdAtRaw: s.created_at,
          createdAt: new Date(s.created_at).toLocaleTimeString([], {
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
            a.incident_date || new Date(a.created_at).toLocaleDateString(),
          staffInvolved: a.staff_involved || "",
          witnesses: a.witnesses || "",
          parentNotifiedDetails: a.parent_notified_details || "",
          followUpAction: a.follow_up_action || "",
          reviewNotes: a.review_notes || "",
          photoEvidenceLabel: a.photo_evidence_label || "",
          injurySummary: a.injury_summary,
          firstAidGiven: a.first_aid_given,
          guardianSigned: Boolean(a.guardian_signed),
          signedByName: a.signed_by_name || "",
          createdAt: new Date(a.created_at).toLocaleTimeString([], {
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
          witnessedBy: m.witnessed_by || "Pending Second Witness",
          createdAt: new Date(m.created_at).toLocaleTimeString([], {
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
          strengths: p.strengths,
          targets: p.targets,
          strategies: p.strategies,
          provisionSummary: p.provision_summary,
          responsibleLead: p.responsible_lead,
          reviewDate: p.review_date || "",
          reviewOutcome: p.review_outcome || "",
          apdrStage: p.apdr_stage,
          isArchived: Boolean(p.is_archived),
        }))
      );

      setObservations(
        (dbObs || []).map((o) => ({
          id: o.id,
          childId: o.child_id,
          frameworkUsed: o.framework_used,
          developmentalArea: o.developmental_area,
          sendArea: o.send_area || "",
          whatChildCanDo: o.what_child_can_do,
          nextSteps: o.next_steps,
          coetlTags: Array.isArray(o.coetl_tags) ? o.coetl_tags : [],
          sourceType: o.source_type || "practitioner",
          approvalStatus: o.approval_status || "approved",
          observationDate:
            o.observation_date || new Date(o.created_at).toLocaleDateString(),
        }))
      );

      setProvisionRecords(
        (dbProv || []).map((pr) => ({
          id: pr.id,
          childId: pr.child_id,
          areaOfNeed: pr.area_of_need || "Communication and Interaction",
          provisionTier: pr.provision_tier,
          supportDescription: pr.support_description,
          providerName: pr.provider_name,
          frequency: pr.frequency,
          duration: pr.duration,
          costAmount: Number(pr.cost_amount || 0),
          evidenceOfImpact: pr.evidence_of_impact || "",
          impactStatus: pr.impact_status,
        }))
      );

      setEyppRecords(
        (dbEypp || []).map((er) => ({
          id: er.id,
          childId: er.child_id,
          fundingStream: er.funding_stream || "EYPP",
          fundingPeriod: er.funding_period || "Academic Year 2026/27",
          eligibilityStatus: er.eligibility_status || "Eligible",
          fundingReceived: Number(er.funding_received || 0),
          fundingSpent: Number(er.funding_spent || 0),
          plannedSpending: er.planned_spending || "",
          purchasedItems: er.purchased_items || "",
          intendedOutcomes: er.intended_outcomes || "",
          impactEvidence: er.impact_evidence || "",
          reviewDate: er.review_date || "",
        }))
      );

      setInvoices(
        (dbInvoices || []).map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoice_number,
          familyLabel: inv.family_label,
          grossFee: Number(inv.gross_fee),
          fundedDeduction: Number(inv.funded_deduction),
          tfcCredit: Number(inv.tfc_credit),
          netDue: Number(inv.net_due),
          status: inv.status,
        }))
      );

      setExtraRequests(
        (dbExtra || []).map((ex) => ({
          id: ex.id,
          childId: ex.child_id,
          requestedSession: ex.requested_session,
          fee: Number(ex.fee),
          status: ex.status,
        }))
      );

      setMessages(
        (dbMessages || []).map((msg) => ({
          id: msg.id,
          childId: msg.child_id,
          senderId: msg.sender_id,
          senderName: msg.sender_name,
          senderRole: msg.sender_role,
          text: msg.message_text,
          createdAt: new Date(msg.created_at).toLocaleTimeString([], {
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
          roomName: bs.room_name,
          shiftWindow: bs.shift_window,
          hourlyRate: Number(bs.hourly_rate),
          status: bs.status,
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
      setStatusBanner(`Workspace sync note: ${err.message}`);
    } finally {
      setIsLoadingSettingData(false);
    }
  }

  // Load user profile, accessible settings, and initial tab after Supabase Auth login
  async function initializeAuthenticatedSession(accessToken, authUser) {
    wipeAllBrowserStorage();
    const profileRows = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${authUser.id}&select=*`,
      {},
      accessToken
    );
    const profile = Array.isArray(profileRows) ? profileRows[0] : null;
    if (!profile) {
      throw new Error(
        "No profile found for this account in public.profiles. Ask your administrator to provision your profile."
      );
    }

    const userObj = {
      id: authUser.id,
      email: authUser.email || profile.email,
      fullName: profile.full_name || authUser.email,
      role: profile.role || "guardian",
      preferredLanguage: profile.preferred_language || "en",
      settingId: profile.setting_id || null,
      accessToken,
    };

    const availableSettings = await supabaseFetch(
      `/rest/v1/settings?select=*&order=created_at.asc`,
      {},
      accessToken
    ).catch(() => []);

    const mappedSettings = (availableSettings || []).map((s) => ({
      id: s.id,
      name: s.name,
      territory: s.territory || "england",
      regulatorUrn: s.regulator_urn || "Pending URN",
      currencySymbol: s.currency_symbol || "£",
      isApproved: Boolean(s.is_approved),
    }));
    setSettingsList(mappedSettings);

    if (
      userObj.role === "setting_manager_dsl" ||
      userObj.role === "site_owner"
    ) {
      const profList = await supabaseFetch(
        `/rest/v1/profiles?select=id,full_name,email,role,setting_id&order=created_at.asc`,
        {},
        accessToken
      ).catch(() => []);
      setAllProfiles(profList || []);
    }

    setSessionUser(userObj);

    const initialSetting =
      mappedSettings.find((s) => s.id === userObj.settingId) ||
      (userObj.role === "site_owner" ? mappedSettings[0] || null : null);

    setActiveSettingId(initialSetting?.id || "");
    if (userObj.role === "guardian") {
      setActiveTab("family");
    } else if (userObj.role === "candidate") {
      setActiveTab("bank_shifts");
    } else {
      setActiveTab("floor");
    }
    await loadSettingWorkspace(initialSetting, userObj);
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setIsAuthenticating(true);
    try {
      const res = await withTimeout(
        fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        }),
        10000,
        null
      );
      if (!res) {
        throw new Error(
          "Sign-in timed out. Check your connection or Supabase project status."
        );
      }
      const data = await res.json();
      if (!res.ok || !data?.access_token || !data?.user) {
        throw new Error(
          data?.error_description ||
            data?.msg ||
            data?.message ||
            "Invalid email or password."
        );
      }
      setAuthPassword("");
      await initializeAuthenticatedSession(data.access_token, data.user);
    } catch (err) {
      setAuthError(err.message || "Authentication failed.");
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handlePasswordReset() {
    setAuthError("");
    setAuthNotice("");
    if (!authEmail.trim()) {
      setAuthError("Enter your email address first to send a password reset link.");
      return;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: authEmail.trim() }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData?.msg || errData?.message || "Could not send password reset email."
        );
      }
      setAuthNotice(
        `Password reset email sent to ${authEmail.trim()} (check inbox & spam).`
      );
    } catch (err) {
      setAuthError(err.message || "Password reset failed.");
    }
  }

  async function handleSignOut() {
    try {
      if (sessionUser?.accessToken) {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${sessionUser.accessToken}`,
          },
        }).catch(() => {});
      }
    } finally {
      wipeAllBrowserStorage();
      setSessionUser(null);
      setActiveSettingId("");
      setSettingsList([]);
      setChildrenRoster([]);
      setSafeguardingRecords([]);
      setAuditLogs([]);
      setOnePageProfiles([]);
      setActiveTab("floor");
      setStatusBanner("");
    }
  }

  async function handleSwitchSetting(nextSettingId) {
    setActiveSettingId(nextSettingId);
    setViewingOppVersionId(null);
    const chosen = settingsList.find((s) => s.id === nextSettingId) || null;
    if (sessionUser) {
      await loadSettingWorkspace(chosen, sessionUser);
      setStatusBanner(
        chosen
          ? `Switched workspace to ${chosen.name}.`
          : "Cleared active setting selection."
      );
    }
  }

  async function handleCreateIsolatedSetting(e) {
    e.preventDefault();
    if (!newSettingName.trim() || !sessionUser?.accessToken) return;
    const tInfo =
      TERRITORY_CONFIG[newSettingTerritory] || TERRITORY_CONFIG.england;
    try {
      const created = await supabaseFetch("/rest/v1/settings", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: newSettingName.trim(),
          territory: newSettingTerritory,
          regulator_urn: newSettingUrn.trim() || null,
          currency_symbol: tInfo.currency,
          is_approved: true,
        }),
      });
      const row = Array.isArray(created) ? created[0] : created;
      if (row?.id) {
        if (!isSiteOwner) {
          await supabaseFetch(`/rest/v1/profiles?id=eq.${sessionUser.id}`, {
            method: "PATCH",
            body: JSON.stringify({ setting_id: row.id }),
          });
        }
        const newSettingObj = {
          id: row.id,
          name: row.name,
          territory: row.territory,
          regulatorUrn: row.regulator_urn || "Pending URN",
          currencySymbol: row.currency_symbol || tInfo.currency,
          isApproved: Boolean(row.is_approved),
        };
        setSettingsList((prev) => [...prev, newSettingObj]);
        setActiveSettingId(row.id);
        setSessionUser((prev) =>
          prev
            ? { ...prev, settingId: isSiteOwner ? prev.settingId : row.id }
            : prev
        );
        setNewSettingName("");
        setNewSettingUrn("");
        await loadSettingWorkspace(newSettingObj, {
          ...sessionUser,
          settingId: isSiteOwner ? sessionUser.settingId : row.id,
        });
        await appendAudit(
          "Tenant Provisioning",
          `Created isolated setting "${row.name}" (${row.territory})`,
          "UK GDPR Art. 25 / Multi-Tenant Isolation"
        );
      }
    } catch (err) {
      setStatusBanner(`Could not create setting: ${err.message}`);
    }
  }

  const ratioCards = useMemo(() => {
    return rooms.map((rm) => {
      const roomChildren = activeChildrenRoster.filter(
        (c) => c.roomId === rm.id && c.present
      );
      const presentCount = roomChildren.length;
      const staffCount = Number(staffOnFloor[rm.id] ?? 1);
      const baseRatio =
        territoryInfo.ratios[rm.ageBand] || rm.targetRatio || 4;
      const maxChildrenAllowed = staffCount * baseRatio;
      const overRatio = presentCount > maxChildrenAllowed;
      return {
        ...rm,
        presentCount,
        staffCount,
        baseRatio,
        maxChildrenAllowed,
        overRatio,
      };
    });
  }, [rooms, activeChildrenRoster, staffOnFloor, territoryInfo]);

  const totalPresentChildren = activeChildrenRoster.filter(
    (c) => c.present
  ).length;
  const totalStaffOnFloor = Object.values(staffOnFloor).reduce(
    (acc, n) => acc + Number(n || 0),
    0
  );
  const anyRoomOverRatio = ratioCards.some((r) => r.overRatio);

  const ratioRemedies = useMemo(() => {
    return ratioCards
      .filter((r) => r.overRatio)
      .map((r) => {
        const deficitChildren = Math.max(
          0,
          r.presentCount - r.maxChildrenAllowed
        );
        const neededStaff = Math.max(
          0,
          Math.ceil(r.presentCount / Math.max(1, r.baseRatio)) - r.staffCount
        );
        return {
          roomId: r.id,
          roomName: r.name,
          deficitChildren,
          neededStaff,
          suggestion: `Add ${neededStaff} practitioner${
            neededStaff === 1 ? "" : "s"
          } to ${r.name} or move ${deficitChildren} child${
            deficitChildren === 1 ? "" : "ren"
          } within ratio`,
        };
      });
  }, [ratioCards]);

  const activeContextChild = useMemo(() => {
    const candidateId =
      activeTab === "send"
        ? obsChildId
        : activeTab === "provision_maps"
        ? provChildId
        : activeTab === "eypp_funding"
        ? eyppChildId
        : activeTab === "activity_library"
        ? sessionChildId || linkChildId
        : activeTab === "one_page_profiles"
        ? oppChildId
        : quickChildId;
    const found =
      activeChildrenRoster.find((c) => c.id === candidateId) ||
      activeChildrenRoster[0] ||
      null;
    if (!found) return null;
    const hasAllergyOrCareNote =
      found.allergies &&
      found.allergies.trim().toLowerCase() !== "none" &&
      found.allergies.trim() !== "—";
    return hasAllergyOrCareNote ? found : null;
  }, [
    activeTab,
    obsChildId,
    provChildId,
    eyppChildId,
    sessionChildId,
    linkChildId,
    oppChildId,
    quickChildId,
    activeChildrenRoster,
  ]);

  const dueSoonIlps = useMemo(() => {
    return ilpPlans.filter((p) => {
      if (p.isArchived || !p.reviewDate) return false;
      const revMs = new Date(p.reviewDate).getTime();
      if (Number.isNaN(revMs)) return false;
      const daysUntil = Math.ceil((revMs - nowTick) / 86400000);
      return daysUntil <= 14;
    });
  }, [ilpPlans, nowTick]);

  const overdueSleepChecks = useMemo(() => {
    return sleepLogs.filter((sl) => {
      if (sl.isActive === false) return false;
      return getSleepCountdownInfo(sl.createdAtRaw, nowTick).overdue;
    });
  }, [sleepLogs, nowTick]);

  const urgentScrAlerts = useMemo(() => {
    return scrEntries
      .map((s) => {
        const pfaDays = s.pfaExpiry
          ? Math.ceil((new Date(s.pfaExpiry).getTime() - nowTick) / 86400000)
          : null;
        const sgDays = s.sgExpiry
          ? Math.ceil((new Date(s.sgExpiry).getTime() - nowTick) / 86400000)
          : null;
        const issues = [];
        if (
          typeof pfaDays === "number" &&
          !Number.isNaN(pfaDays) &&
          pfaDays <= 60
        ) {
          issues.push(
            pfaDays < 0 ? "PFA Expired" : `PFA due in ${pfaDays}d`
          );
        }
        if (
          typeof sgDays === "number" &&
          !Number.isNaN(sgDays) &&
          sgDays <= 60
        ) {
          issues.push(
            sgDays < 0 ? "SG Expired" : `SG due in ${sgDays}d`
          );
        }
        return issues.length > 0 ? { ...s, issues } : null;
      })
      .filter(Boolean);
  }, [scrEntries, nowTick]);

  const activeSharedChild = useMemo(() => {
    return (
      activeChildrenRoster.find((c) => c.id === sharedChildId) ||
      activeChildrenRoster[0] ||
      null
    );
  }, [activeChildrenRoster, sharedChildId]);

  const parentChildTodaySummary = useMemo(() => {
    if (!activeSharedChild) return null;
    const childLogs = dailyLogs.filter((l) => l.childId === activeSharedChild.id);
    const childObs = observations.filter(
      (o) => o.childId === activeSharedChild.id
    );
    const childActivities = activityCompletions.filter(
      (ac) => ac.childId === activeSharedChild.id && ac.sharedWithParent
    );
    const childInvoices = invoices.filter((inv) =>
      String(inv.familyLabel || "")
        .toLowerCase()
        .includes(String(activeSharedChild.lastName || "").toLowerCase())
    );
    return {
      childLogs,
      childObs,
      childActivities,
      childInvoices,
    };
  }, [activeSharedChild, dailyLogs, observations, activityCompletions, invoices]);

  // Synchronise active child selection across tabs and workflows
  function handleSelectSharedChild(nextChildId) {
    if (!nextChildId) return;
    setSharedChildId(nextChildId);
    setQuickChildId(nextChildId);
    setIncidentChildId(nextChildId);
    setObsChildId(nextChildId);
    setHomeObsChildId(nextChildId);
    setIlpChildId(nextChildId);
    setProvChildId(nextChildId);
    setEyppChildId(nextChildId);
    setOppChildId(nextChildId);
    setReqChildId(nextChildId);
    setDigestChildId(nextChildId);
    setLinkChildId(nextChildId);
    setSessionChildId(nextChildId);
    setParentFeedbackChildId(nextChildId);
    setSendPackChildId(nextChildId);
    setViewingOppVersionId(null);
  }

  function queueRetryOperation(label, retryFn) {
    setPendingSyncQueue((prev) => [
      { id: `sync-${Date.now()}`, label, retryFn },
      ...prev,
    ]);
    setSyncStatusBanner(`Saved locally — "${label}" queued for retry.`);
  }

  async function handleRetryPendingSyncs() {
    if (pendingSyncQueue.length === 0) return;
    const remaining = [];
    for (const item of pendingSyncQueue) {
      try {
        await item.retryFn();
      } catch {
        remaining.push(item);
      }
    }
    setPendingSyncQueue(remaining);
    setSyncStatusBanner(
      remaining.length === 0
        ? "All queued changes synced to database."
        : `${remaining.length} item(s) still waiting for connection.`
    );
  }

  async function handleRevertLastAction() {
    if (!lastUndoAction) return;
    const action = lastUndoAction;
    setLastUndoAction(null);
    await action.revertFn();
    setStatusBanner(`Reverted: ${action.label}`);
  }

  // Copy a plain-text handover summary for quick paste into emails or notes
  async function handleCopyChildSnapshotSummary() {
    if (!activeSharedChild) return;
    const activeIlpText =
      ilpPlans
        .filter((p) => p.childId === activeSharedChild.id && !p.isArchived)
        .map((p) => `${p.areaOfNeed} (${p.apdrStage}): ${p.targets}`)
        .join("; ") || "None";
    const recentObsText =
      observations
        .filter((o) => o.childId === activeSharedChild.id)
        .slice(0, 2)
        .map((o) => `${o.developmentalArea}: ${o.whatChildCanDo}`)
        .join(" | ") || "None";
    const summaryText = [
      `Child Handover: ${activeSharedChild.firstName} ${activeSharedChild.lastName}`,
      `Allergies / Care: ${activeSharedChild.allergies} | Collection PIN: ${activeSharedChild.pickupPin}`,
      `Active ILPs: ${activeIlpText}`,
      `Recent Notes: ${recentObsText}`,
    ].join("\n");

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setSnapshotCopied(true);
        window.setTimeout(() => setSnapshotCopied(false), 2000);
        setStatusBanner("Copied child handover summary to clipboard.");
      }
    } catch {
      setStatusBanner("Could not copy automatically — use Print Full Pack.");
    }
  }

  const endOfDayChecklist = useMemo(() => {
    const unsignedIncidents = accidentReports.filter(
      (a) => !a.guardianSigned
    ).length;
    const activeSleepCount = sleepLogs.filter(
      (s) => s.isActive !== false
    ).length;
    const openBankShiftsCount = bankShifts.filter(
      (b) => b.status === "Open"
    ).length;
    const pendingHomeObsCount = observations.filter(
      (o) => o.sourceType === "parent_home" && o.approvalStatus !== "approved"
    ).length;
    return {
      unsignedIncidents,
      activeSleepCount,
      overdueSleepCount: overdueSleepChecks.length,
      openBankShiftsCount,
      pendingHomeObsCount,
      urgentScrCount: urgentScrAlerts.length,
      dueSoonIlpCount: dueSoonIlps.length,
    };
  }, [
    accidentReports,
    sleepLogs,
    bankShifts,
    observations,
    overdueSleepChecks,
    urgentScrAlerts,
    dueSoonIlps,
  ]);

  const filteredAccidentReports = useMemo(() => {
    if (incidentFilterType === "ALL") return accidentReports;
    return accidentReports.filter((r) => r.incidentType === incidentFilterType);
  }, [accidentReports, incidentFilterType]);

  const incidentPatterns = useMemo(() => {
    const locationCounts = {};
    const childCounts = {};
    accidentReports.forEach((r) => {
      const loc = (r.location || "Main Room").trim();
      locationCounts[loc] = (locationCounts[loc] || 0) + 1;
      const ch = (r.childLabel || "Unknown Child").trim();
      childCounts[ch] = (childCounts[ch] || 0) + 1;
    });
    return {
      recurringLocations: Object.entries(locationCounts)
        .filter(([, count]) => count >= 2)
        .map(([label, count]) => ({ label, count })),
      recurringChildren: Object.entries(childCounts)
        .filter(([, count]) => count >= 2)
        .map(([label, count]) => ({ label, count })),
    };
  }, [accidentReports]);

  const settingWideProvisionSummary = useMemo(() => {
    const totalCost = provisionRecords.reduce(
      (sum, r) => sum + Number(r.costAmount || 0),
      0
    );
    const effectiveCount = provisionRecords.filter((r) =>
      String(r.impactStatus || "").includes("Making a Difference")
    ).length;
    const effectivenessPct =
      provisionRecords.length > 0
        ? Math.round((effectiveCount / provisionRecords.length) * 100)
        : 0;

    const coveredAreas = new Set(
      provisionRecords.map((r) => r.areaOfNeed).filter(Boolean)
    );
    const uncoveredSendAreas = SEND_AREAS.filter((a) => !coveredAreas.has(a));

    const activeIlpChildIds = new Set(
      ilpPlans.filter((p) => !p.isArchived).map((p) => p.childId)
    );
    const provisionChildIds = new Set(provisionRecords.map((r) => r.childId));
    const ilpChildrenMissingProvision = activeChildrenRoster.filter(
      (c) => activeIlpChildIds.has(c.id) && !provisionChildIds.has(c.id)
    );

    return {
      totalCost,
      effectivenessPct,
      uncoveredSendAreas,
      ilpChildrenMissingProvision,
    };
  }, [provisionRecords, ilpPlans, activeChildrenRoster]);

  const filteredEyppRecords = useMemo(() => {
    if (eyppFilterStream === "ALL") return eyppRecords;
    return eyppRecords.filter((r) => r.fundingStream === eyppFilterStream);
  }, [eyppRecords, eyppFilterStream]);

  const eyppSummary = useMemo(() => {
    const eligibleRecords = eyppRecords.filter(
      (r) => r.eligibilityStatus === "Eligible"
    );
    const eligibleChildrenCount = new Set(
      eligibleRecords.map((r) => r.childId)
    ).size;
    const eyppCount = eyppRecords.filter(
      (r) => r.fundingStream === "EYPP"
    ).length;
    const dafCount = eyppRecords.filter(
      (r) => r.fundingStream === "DAF"
    ).length;
    const totalReceived = eyppRecords.reduce(
      (sum, r) => sum + Number(r.fundingReceived || 0),
      0
    );
    const totalSpent = eyppRecords.reduce(
      (sum, r) => sum + Number(r.fundingSpent || 0),
      0
    );
    return {
      eligibleChildrenCount,
      eyppCount,
      dafCount,
      totalReceived,
      totalSpent,
      remainingBalance: totalReceived - totalSpent,
    };
  }, [eyppRecords]);

  const selectedOppChild = useMemo(() => {
    return (
      activeChildrenRoster.find(
        (c) => c.id === (oppChildId || activeChildrenRoster[0]?.id)
      ) || null
    );
  }, [activeChildrenRoster, oppChildId]);

  const oppVersionsForChild = useMemo(() => {
    const targetId = selectedOppChild?.id;
    if (!targetId) return [];
    return onePageProfiles.filter((p) => p.childId === targetId);
  }, [onePageProfiles, selectedOppChild]);

  const displayedOppProfile = useMemo(() => {
    if (viewingOppVersionId) {
      const match = oppVersionsForChild.find(
        (p) => p.id === viewingOppVersionId
      );
      if (match) return match;
    }
    return oppVersionsForChild[0] || null;
  }, [oppVersionsForChild, viewingOppVersionId]);

  async function handleEnrolChild(e) {
    e.preventDefault();
    if (!newFirstName.trim() || !newLastName.trim() || !activeSetting?.id) return;
    const computedBand = deriveAgeBandFromDob(newDob);
    const chosenRoom =
      rooms.find((r) => r.id === newChildRoomId) || rooms[0] || DEFAULT_ROOMS[0];
    let createdId = `ch-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/children", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_id: chosenRoom.id,
          first_name: newFirstName.trim(),
          last_name: newLastName.trim(),
          date_of_birth: newDob,
          allergies: newAllergies.trim() || "None",
          funding_code: newFundingCode.trim() || null,
          pickup_pin: newPickupPin.trim() || "4829",
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
      setSyncStatusBanner("Enrolment synced to database.");
    } catch {
      queueRetryOperation(`Enrol ${newFirstName.trim()}`, async () => {
        await supabaseFetch("/rest/v1/children", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            room_id: chosenRoom.id,
            first_name: newFirstName.trim(),
            last_name: newLastName.trim(),
            date_of_birth: newDob,
            allergies: newAllergies.trim() || "None",
            funding_code: newFundingCode.trim() || null,
            pickup_pin: newPickupPin.trim() || "4829",
          }),
        });
      });
    }

    const childObj = {
      id: createdId,
      roomId: chosenRoom.id,
      firstName: newFirstName.trim(),
      lastName: newLastName.trim(),
      dob: newDob,
      ageBand: computedBand,
      allergies: newAllergies.trim() || "None",
      fundingCode: newFundingCode.trim() || "—",
      pickupPin: newPickupPin.trim() || "4829",
      keyPerson: sessionUser?.fullName || "Key Person",
      present: true,
      isArchived: false,
      leaverDate: null,
      retentionUntilDate: null,
    };

    setChildrenRoster((prev) => [...prev, childObj]);
    setNewFirstName("");
    setNewLastName("");
    setNewFundingCode("");
    await appendAudit(
      "Child Enrolment",
      `Enrolled ${childObj.firstName} ${childObj.lastName} in ${chosenRoom.name}`,
      "EYFS Safeguarding & Welfare Requirements"
    );
  }

  function startEditingChild(child) {
    setEditingChildId(child.id);
    setEditChildRoomId(child.roomId);
    setEditChildAllergies(child.allergies || "None");
    setEditChildPickupPin(child.pickupPin || "4829");
  }

  async function handleSaveChildEdit(e, childId) {
    e.preventDefault();
    try {
      await supabaseFetch(`/rest/v1/children?id=eq.${childId}`, {
        method: "PATCH",
        body: JSON.stringify({
          room_id: editChildRoomId,
          allergies: editChildAllergies.trim() || "None",
          pickup_pin: editChildPickupPin.trim() || "4829",
        }),
      });
    } catch {
      // Keep optimistic update
    }
    setChildrenRoster((prev) =>
      prev.map((c) =>
        c.id === childId
          ? {
              ...c,
              roomId: editChildRoomId,
              allergies: editChildAllergies.trim() || "None",
              pickupPin: editChildPickupPin.trim() || "4829",
            }
          : c
      )
    );
    setEditingChildId(null);
  }

  function handleAttendanceAction(child) {
    if (child.present) {
      setPinModalChildId(child.id);
      setPinEntryInput("");
      setPinCollectedBy("");
      setPinVerifyError("");
    } else {
      setChildrenRoster((prev) =>
        prev.map((c) => (c.id === child.id ? { ...c, present: true } : c))
      );
      appendAudit(
        "Attendance Check-In",
        `Checked in ${child.firstName} ${child.lastName}`,
        "EYFS Statutory Attendance Register"
      );
    }
  }

  async function handleConfirmPinCheckOut(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === pinModalChildId);
    if (!child) return;
    if (pinEntryInput.trim() !== String(child.pickupPin)) {
      setPinVerifyError(
        "Collection PIN does not match the guardian's registered PIN."
      );
      return;
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === child.id ? { ...c, present: false } : c))
    );
    setPinModalChildId(null);
    setPinVerifyError("");
    await appendAudit(
      "Collection PIN Check-Out",
      `Verified PIN and signed out ${child.firstName} ${child.lastName} to ${
        pinCollectedBy.trim() || "Authorised Collector"
      }`,
      "EYFS Safe Collection Procedure"
    );
  }

  async function handleArchiveChildLeaver(e) {
    e.preventDefault();
    const target = childrenRoster.find((c) => c.id === leaverTargetChildId);
    if (!target || !activeSetting?.id) return;
    const dobYear = target.dob ? new Date(target.dob).getFullYear() : 2024;
    const retentionUntilDate = `${dobYear + 25}-09-01`;

    try {
      await supabaseFetch(`/rest/v1/children?id=eq.${target.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          is_archived: true,
          leaver_date: leaverDate,
          retention_until_date: retentionUntilDate,
        }),
      });
    } catch {
      // Keep optimistic update
    }

    setChildrenRoster((prev) =>
      prev.map((c) =>
        c.id === target.id
          ? {
              ...c,
              present: false,
              isArchived: true,
              leaverDate,
              retentionUntilDate,
            }
          : c
      )
    );
    setShowLeaverArchive(true);
    await appendAudit(
      "Statutory Leaver Archive",
      `Archived leaver ${target.firstName} ${target.lastName} (${leaverReason}) — locked until ${retentionUntilDate}`,
      "Limitation Act 1980 / Age-25 Retention Lock"
    );
  }

  async function handleAddDailyLog(e) {
    e.preventDefault();
    if (!quickNote.trim() || !activeSetting?.id) return;
    const targetChildId = quickChildId || activeSharedChild?.id || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;
    let createdId = `dl-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/daily_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          logged_by: sessionUser.id,
          log_type: quickLogType,
          note: quickNote.trim(),
          statutory_basis: territoryInfo.label,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic log
    }

    setDailyLogs((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        logType: quickLogType,
        note: quickNote.trim(),
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setQuickNote("");
  }

  async function handleAddSleepCheck(e) {
    e.preventDefault();
    if (!activeSetting?.id) return;
    const label =
      sleepChildLabel.trim() ||
      (activeChildrenRoster[0]
        ? `${activeChildrenRoster[0].firstName} ${activeChildrenRoster[0].lastName}`
        : "Child");
    const nowIso = new Date().toISOString();
    let createdId = `sl-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/sleep_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: label,
          cot_identifier: sleepCotId.trim() || "Cot 1",
          sleep_position: sleepPosition,
          last_check_summary: `10-min respiratory check · ${sleepPosition}`,
          is_active: true,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic log
    }

    setSleepLogs((prev) => [
      {
        id: createdId,
        childLabel: label,
        cotIdentifier: sleepCotId.trim() || "Cot 1",
        sleepPosition,
        lastCheckSummary: `10-min respiratory check · ${sleepPosition}`,
        isActive: true,
        createdAtRaw: nowIso,
        createdAt: new Date(nowIso).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setSleepChildLabel("");
  }

  async function handleLogSleepCheckNow(sleepEntry) {
    const nowIso = new Date().toISOString();
    setSleepLogs((prev) => [
      {
        id: `sl-${Date.now()}`,
        childLabel: sleepEntry.childLabel,
        cotIdentifier: sleepEntry.cotIdentifier,
        sleepPosition: sleepEntry.sleepPosition,
        lastCheckSummary: `10-min check refreshed · ${sleepEntry.sleepPosition}`,
        isActive: true,
        createdAtRaw: nowIso,
        createdAt: new Date(nowIso).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
  }

  async function handleEndSleepCheck(sleepId) {
    try {
      await supabaseFetch(`/rest/v1/sleep_logs?id=eq.${sleepId}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: false }),
      });
    } catch {
      // Keep optimistic update
    }
    setSleepLogs((prev) =>
      prev.map((s) => (s.id === sleepId ? { ...s, isActive: false } : s))
    );
  }

  async function handleAddAccident(e) {
    e.preventDefault();
    if (!activeSetting?.id) return;
    const matchedChild = childrenRoster.find((c) => c.id === incidentChildId);
    const resolvedChildLabel =
      accChildLabel.trim() ||
      (matchedChild
        ? `${matchedChild.firstName} ${matchedChild.lastName}`
        : "Child");
    const resolvedInjury =
      accInjury.trim() ||
      `${incidentType} at ${incidentLocation.trim() || "Setting"}`;
    const resolvedFirstAid =
      accFirstAid.trim() || "Paediatric first aid assessed and recorded";

    let createdId = `acc-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/accident_reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: matchedChild?.id || null,
          child_label: resolvedChildLabel,
          incident_type: incidentType,
          location: incidentLocation.trim() || "Main Room",
          incident_date: incidentDate || null,
          staff_involved: incidentStaffInvolved.trim() || null,
          witnesses: incidentWitnesses.trim() || null,
          parent_notified_details: incidentParentNotified.trim() || null,
          follow_up_action: incidentFollowUp.trim() || null,
          review_notes: incidentReviewNotes.trim() || null,
          photo_evidence_label: incidentPhotoLabel.trim() || null,
          injury_summary: resolvedInjury,
          first_aid_given: resolvedFirstAid,
          guardian_signed: false,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic record
    }

    const newInc = {
      id: createdId,
      childId: matchedChild?.id || null,
      childLabel: resolvedChildLabel,
      incidentType,
      location: incidentLocation.trim() || "Main Room",
      incidentDate: incidentDate || new Date().toLocaleDateString(),
      staffInvolved: incidentStaffInvolved.trim(),
      witnesses: incidentWitnesses.trim(),
      parentNotifiedDetails: incidentParentNotified.trim(),
      followUpAction: incidentFollowUp.trim(),
      reviewNotes: incidentReviewNotes.trim(),
      photoEvidenceLabel: incidentPhotoLabel.trim(),
      injurySummary: resolvedInjury,
      firstAidGiven: resolvedFirstAid,
      guardianSigned: false,
      signedByName: "",
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setAccidentReports((prev) => [newInc, ...prev]);
    setAccChildLabel("");
    setAccInjury("");
    setAccFirstAid("");
    setIncidentStaffInvolved("");
    setIncidentWitnesses("");
    setIncidentParentNotified("");
    setIncidentFollowUp("");
    setIncidentReviewNotes("");
    setIncidentPhotoLabel("");
    await appendAudit(
      "Incident & Accident Log",
      `Logged ${incidentType} for ${resolvedChildLabel} at ${newInc.location}`,
      "EYFS Safeguarding & Welfare"
    );
  }

  async function handleSignAccident(accId) {
    const signer = sessionUser?.fullName || "Parent / Guardian";
    try {
      await supabaseFetch(`/rest/v1/accident_reports?id=eq.${accId}`, {
        method: "PATCH",
        body: JSON.stringify({
          guardian_signed: true,
          signed_by_name: signer,
        }),
      });
    } catch {
      // Keep optimistic signature
    }
    setAccidentReports((prev) =>
      prev.map((a) =>
        a.id === accId
          ? { ...a, guardianSigned: true, signedByName: signer }
          : a
      )
    );
  }

  function handlePrintIncidentReport(inc) {
    const html = `
      <html><head><title>Incident Report - ${inc.childLabel}</title>
      <style>body{font-family:sans-serif;padding:24px;color:#1c1917}h1{font-size:18px;margin-bottom:8px}p{margin:4px 0;font-size:13px}</style></head>
      <body>
        <h1>AP Care — Incident &amp; Accident Report</h1>
        <p><strong>Setting:</strong> ${activeSetting?.name || "Setting"} (${territoryInfo.label})</p>
        <p><strong>Child:</strong> ${inc.childLabel}</p>
        <p><strong>Type:</strong> ${inc.incidentType} · <strong>Date:</strong> ${inc.incidentDate} (${inc.createdAt})</p>
        <p><strong>Location:</strong> ${inc.location}</p>
        <p><strong>Summary:</strong> ${inc.injurySummary}</p>
        <p><strong>First Aid Given:</strong> ${inc.firstAidGiven}</p>
        <p><strong>Staff Involved:</strong> ${inc.staffInvolved || "—"} · <strong>Witnesses:</strong> ${inc.witnesses || "—"}</p>
        <p><strong>Parent Notification:</strong> ${inc.parentNotifiedDetails || "—"}</p>
        <p><strong>Follow-Up Action:</strong> ${inc.followUpAction || "—"}</p>
        <p><strong>Review Notes:</strong> ${inc.reviewNotes || "—"}</p>
      </body></html>`;
    const win = window.open("", "_blank", "width=760,height=640");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.print();
    }
  }

  async function handleAddMedication(e) {
    e.preventDefault();
    if (!medName.trim() || !medDosage.trim() || !activeSetting?.id) return;
    const label =
      medChildLabel.trim() ||
      (activeChildrenRoster[0]
        ? `${activeChildrenRoster[0].firstName} ${activeChildrenRoster[0].lastName}`
        : "Child");
    let createdId = `med-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/medication_logs", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_label: label,
          medication_name: medName.trim(),
          dosage: medDosage.trim(),
          administered_by: medAdminBy.trim() || sessionUser?.fullName || "Staff",
          witnessed_by: medWitnessBy.trim() || null,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic log
    }

    setMedicationLogs((prev) => [
      {
        id: createdId,
        childLabel: label,
        medicationName: medName.trim(),
        dosage: medDosage.trim(),
        administeredBy: medAdminBy.trim() || sessionUser?.fullName || "Staff",
        witnessedBy: medWitnessBy.trim() || "Pending Second Witness",
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setMedChildLabel("");
    setMedName("");
    setMedDosage("");
    setMedWitnessBy("");
  }

  function toggleCoetlTag(tag) {
    setObsCoetlTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  const allActivities = useMemo(
    () => [...customActivities, ...BUILTIN_ACTIVITIES],
    [customActivities]
  );

  async function handleAddObservation(e) {
    e.preventDefault();
    if (!obsWhatCanDo.trim() || !obsNextSteps.trim() || !activeSetting?.id) return;
    const targetChildId = obsChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const fwLabel =
      frameworkMode === "development_matters"
        ? "Development Matters"
        : frameworkMode === "custom_setting_doc"
        ? customFrameworkTitle.trim() || "Custom Setting Framework"
        : "Birth to 5 Matters";

    let createdId = `obs-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          framework_used: fwLabel,
          developmental_area: obsArea,
          send_area: obsSendArea || null,
          what_child_can_do: obsWhatCanDo.trim(),
          next_steps: obsNextSteps.trim(),
          coetl_tags: obsCoetlTags,
          source_type: "practitioner",
          approval_status: "approved",
          created_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic observation
    }

    setObservations((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        frameworkUsed: fwLabel,
        developmentalArea: obsArea,
        sendArea: obsSendArea || "",
        whatChildCanDo: obsWhatCanDo.trim(),
        nextSteps: obsNextSteps.trim(),
        coetlTags: [...obsCoetlTags],
        sourceType: "practitioner",
        approvalStatus: "approved",
        observationDate: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    const matchedAct =
      allActivities.find(
        (a) =>
          a.primaryArea.toLowerCase() === obsArea.trim().toLowerCase() ||
          (obsSendArea && (a.sendAreas || []).includes(obsSendArea)) ||
          (obsNextSteps.toLowerCase().includes("turn") &&
            a.title.toLowerCase().includes("turn"))
      ) || allActivities[0];
    if (matchedAct) {
      setSelectedActivityId(matchedAct.id);
      setLinkChildId(targetChildId);
      setSessionChildId(targetChildId);
      setLinkIlpTargetText(obsNextSteps.trim());
      setStatusBanner(
        `Observation saved. Suggested activity: "${matchedAct.title}" — open Activity Library to link or log.`
      );
    }

    setObsWhatCanDo("");
    setObsNextSteps("");
    setObsCoetlTags([]);
  }

  async function handleSubmitParentHomeObservation(e) {
    e.preventDefault();
    if (!homeObsMilestone.trim() || !activeSetting?.id) return;
    const targetChildId =
      homeObsChildId ||
      visibleChildrenRoster[0]?.id ||
      activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const fwLabel =
      frameworkMode === "development_matters"
        ? "Development Matters"
        : frameworkMode === "custom_setting_doc"
        ? customFrameworkTitle.trim() || "Custom Setting Framework"
        : "Birth to 5 Matters";

    let createdId = `hobs-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          framework_used: fwLabel,
          developmental_area: homeObsArea,
          what_child_can_do: homeObsMilestone.trim(),
          next_steps:
            homeObsIlpNote.trim() ||
            "Share home milestone with key person at next handover",
          source_type: "parent_home",
          approval_status: "pending_approval",
          observation_date: homeObsDate || null,
          created_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic home observation
    }

    setObservations((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        frameworkUsed: fwLabel,
        developmentalArea: homeObsArea,
        sendArea: "",
        whatChildCanDo: homeObsMilestone.trim(),
        nextSteps:
          homeObsIlpNote.trim() ||
          "Share home milestone with key person at next handover",
        coetlTags: [],
        sourceType: "parent_home",
        approvalStatus: "pending_approval",
        observationDate: homeObsDate || new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    const childObj = childrenRoster.find((c) => c.id === targetChildId);
    const childShort = childObj
      ? `${childObj.firstName} ${childObj.lastName}`
      : "Child";
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-hobs-${Date.now()}`,
        childId: targetChildId,
        senderId: sessionUser.id,
        senderName: `${sessionUser.fullName} (Home Note)`,
        senderRole: sessionUser.role,
        text: `Home observation submitted for ${childShort} (${homeObsArea}): ${homeObsMilestone.trim()}`,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setHomeObsMilestone("");
    setHomeObsIlpNote("");
    setStatusBanner(
      "Home observation submitted (Pending Approval) and routed to the setting team."
    );
  }

  async function handleApproveHomeObservation(obsId) {
    try {
      await supabaseFetch(`/rest/v1/child_observations?id=eq.${obsId}`, {
        method: "PATCH",
        body: JSON.stringify({ approval_status: "approved" }),
      });
    } catch {
      // Keep optimistic approval
    }
    setObservations((prev) =>
      prev.map((o) =>
        o.id === obsId ? { ...o, approvalStatus: "approved" } : o
      )
    );
  }

  // Generate an anonymised, human-in-the-loop SMART ILP draft
  function handleGenerateAiSencoDraft() {
    setIsGeneratingAiSenco(true);
    const child = childrenRoster.find((c) => c.id === ilpChildId);
    const shortChildName = child
      ? `${child.firstName} ${child.lastName ? `${child.lastName[0]}.` : ""}`
      : "Child";

    window.setTimeout(() => {
      setAiSencoDraft({
        childLabel: shortChildName,
        areaOfNeed: ilpArea,
        strengths:
          "Engages with familiar sensory play and responds positively to visual cues.",
        targets: `${shortChildName} will use a visual choice or 2-word functional phrase during routine transitions across 4 of 5 sessions.`,
        strategies:
          "Now/Next visual strip, Makaton sign modelling, and 10-second processing pause.",
        provisionSummary:
          "Targeted small-group key person support (15 mins, 3x weekly).",
      });
      setIsGeneratingAiSenco(false);
    }, 250);
  }

  function handleApplyAiSencoDraft() {
    if (!aiSencoDraft) return;
    setIlpArea(aiSencoDraft.areaOfNeed);
    setIlpStrengths(aiSencoDraft.strengths);
    setIlpTargets(aiSencoDraft.targets);
    setIlpStrategies(aiSencoDraft.strategies);
    setIlpProvision(aiSencoDraft.provisionSummary);
    setAiSencoDraft(null);
  }

  async function handleAddIlp(e) {
    e.preventDefault();
    if (!ilpTargets.trim() || !activeSetting?.id) return;
    const targetChildId = ilpChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;
    let createdId = `ilp-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/ilp_plans", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          area_of_need: ilpArea,
          strengths: ilpStrengths.trim() || "Strengths recorded in observation",
          targets: ilpTargets.trim(),
          strategies: ilpStrategies.trim() || "Visual & sensory scaffolding",
          provision_summary: ilpProvision.trim() || "Targeted key person support",
          responsible_lead: ilpLead,
          review_date: ilpReviewDate || null,
          review_outcome: ilpReviewOutcomeNote.trim() || null,
          apdr_stage: "Assess",
          is_archived: false,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic ILP
    }

    setIlpPlans((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        areaOfNeed: ilpArea,
        strengths: ilpStrengths.trim() || "Strengths recorded in observation",
        targets: ilpTargets.trim(),
        strategies: ilpStrategies.trim() || "Visual & sensory scaffolding",
        provisionSummary: ilpProvision.trim() || "Targeted key person support",
        responsibleLead: ilpLead,
        reviewDate: ilpReviewDate || "",
        reviewOutcome: ilpReviewOutcomeNote.trim(),
        apdrStage: "Assess",
        isArchived: false,
      },
      ...prev,
    ]);
    setIlpTargets("");
    setIlpReviewOutcomeNote("");
  }

  const APDR_STAGES = ["Assess", "Plan", "Do", "Review"];

  async function handleAdvanceApdrStage(plan) {
    const idx = APDR_STAGES.indexOf(plan.apdrStage);
    const nextStage = APDR_STAGES[(idx + 1) % APDR_STAGES.length];
    const outcomeText =
      ilpReviewOutcomeNote.trim() ||
      plan.reviewOutcome ||
      `Progressed from ${plan.apdrStage} to ${nextStage}`;
    try {
      await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${plan.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          apdr_stage: nextStage,
          review_outcome: outcomeText,
        }),
      });
    } catch {
      // Keep optimistic update
    }
    setIlpPlans((prev) =>
      prev.map((p) =>
        p.id === plan.id
          ? { ...p, apdrStage: nextStage, reviewOutcome: outcomeText }
          : p
      )
    );
    setIlpReviewOutcomeNote("");
  }

  async function handleToggleArchiveIlp(plan) {
    const nextArchived = !plan.isArchived;
    try {
      await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${plan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: nextArchived }),
      });
      setSyncStatusBanner("ILP archive status synced.");
    } catch {
      queueRetryOperation("Update ILP archive status", async () => {
        await supabaseFetch(`/rest/v1/ilp_plans?id=eq.${plan.id}`, {
          method: "PATCH",
          body: JSON.stringify({ is_archived: nextArchived }),
        });
      });
    }
    setIlpPlans((prev) =>
      prev.map((p) =>
        p.id === plan.id ? { ...p, isArchived: nextArchived } : p
      )
    );
    setLastUndoAction({
      label: `${nextArchived ? "Archived" : "Unarchived"} ${plan.areaOfNeed} ILP`,
      revertFn: async () => {
        setIlpPlans((prev) =>
          prev.map((p) =>
            p.id === plan.id ? { ...p, isArchived: plan.isArchived } : p
          )
        );
      },
    });
  }

  async function handleAddProvisionRecord(e) {
    e.preventDefault();
    if (!provDesc.trim() || !activeSetting?.id) return;
    const targetChildId = provChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;
    const numericCost = Number(provCost || 0);
    let createdId = `pr-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/provision_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          area_of_need: provAreaOfNeed,
          provision_tier: provTier,
          support_description: provDesc.trim(),
          rationale: `Graduated approach support (${provAreaOfNeed})`,
          provider_name: sessionUser?.fullName || "Key Person",
          frequency: provFreq.trim() || "Weekly",
          duration: provDuration.trim() || "15 mins",
          cost_amount: numericCost,
          evidence_of_impact: provImpactEvidence.trim() || null,
          impact_status: provImpact,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic provision record
    }

    setProvisionRecords((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        areaOfNeed: provAreaOfNeed,
        provisionTier: provTier,
        supportDescription: provDesc.trim(),
        providerName: sessionUser?.fullName || "Key Person",
        frequency: provFreq.trim() || "Weekly",
        duration: provDuration.trim() || "15 mins",
        costAmount: numericCost,
        evidenceOfImpact: provImpactEvidence.trim(),
        impactStatus: provImpact,
      },
      ...prev,
    ]);
    setProvDesc("");
    setProvImpactEvidence("");
  }

  async function handleUpdateProvisionImpact(recordId, nextImpactStatus) {
    try {
      await supabaseFetch(`/rest/v1/provision_records?id=eq.${recordId}`, {
        method: "PATCH",
        body: JSON.stringify({ impact_status: nextImpactStatus }),
      });
    } catch {
      // Keep optimistic status
    }
    setProvisionRecords((prev) =>
      prev.map((rec) =>
        rec.id === recordId ? { ...rec, impactStatus: nextImpactStatus } : rec
      )
    );
  }

  async function handleAddEyppRecord(e) {
    e.preventDefault();
    if (!activeSetting?.id) return;
    const targetChildId = eyppChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;
    const receivedVal = Number(eyppReceived || 0);
    const spentVal = Number(eyppSpent || 0);
    let createdId = `eypp-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/eypp_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          funding_stream: eyppStream,
          funding_period: eyppPeriod.trim() || "Academic Year 2026/27",
          eligibility_status: eyppEligibility,
          funding_received: receivedVal,
          funding_spent: spentVal,
          planned_spending: eyppPlannedSpending.trim() || null,
          purchased_items: eyppPurchasedItems.trim() || null,
          intended_outcomes: eyppIntendedOutcomes.trim() || null,
          impact_evidence: eyppImpactEvidence.trim() || null,
          review_date: eyppReviewDate || null,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic funding record
    }

    setEyppRecords((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        fundingStream: eyppStream,
        fundingPeriod: eyppPeriod.trim() || "Academic Year 2026/27",
        eligibilityStatus: eyppEligibility,
        fundingReceived: receivedVal,
        fundingSpent: spentVal,
        plannedSpending: eyppPlannedSpending.trim(),
        purchasedItems: eyppPurchasedItems.trim(),
        intendedOutcomes: eyppIntendedOutcomes.trim(),
        impactEvidence: eyppImpactEvidence.trim(),
        reviewDate: eyppReviewDate || "",
      },
      ...prev,
    ]);

    const balanceNow = receivedVal - spentVal;
    const revDays = eyppReviewDate
      ? Math.ceil((new Date(eyppReviewDate).getTime() - Date.now()) / 86400000)
      : null;
    if (balanceNow < 0) {
      setStatusBanner(
        `Funding logged, but ${eyppStream} spend exceeds allocation by ${currency}${Math.abs(
          balanceNow
        ).toFixed(2)}.`
      );
    } else if (
      typeof revDays === "number" &&
      !Number.isNaN(revDays) &&
      revDays <= 30
    ) {
      setStatusBanner(
        `Funding logged. Review date (${eyppReviewDate}) is within ${Math.max(
          0,
          revDays
        )} days.`
      );
    }

    setEyppPlannedSpending("");
    setEyppPurchasedItems("");
    setEyppIntendedOutcomes("");
    setEyppImpactEvidence("");
  }

  async function handleSaveOnePageProfile(e, forceNewVersion = false) {
    e.preventDefault();
    if (!activeSetting?.id) return;
    const targetChildId = oppChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const existingForChild = onePageProfiles.filter(
      (p) => p.childId === targetChildId
    );
    const maxVersion = existingForChild.reduce(
      (max, p) => Math.max(max, Number(p.versionNumber || 1)),
      0
    );
    const nextVersion =
      existingForChild.length === 0
        ? 1
        : forceNewVersion
        ? maxVersion + 1
        : maxVersion;

    let createdId = `opp-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/one_page_profiles", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          version_number: nextVersion,
          is_current: true,
          preferred_name: oppPreferredName.trim() || null,
          photo_label: oppPhotoLabel.trim() || null,
          admired_qualities:
            oppAdmired.trim() || "Warm, curious, and engaging with peers",
          important_to_me:
            oppImportant.trim() || "Familiar routines and trusted adults",
          how_i_communicate:
            oppCommunicate.trim() || "Gestures, vocalisations, and visual cues",
          how_best_to_support:
            oppSupport.trim() || "Clear visual prompts and calm transitions",
          things_i_find_difficult: oppDifficult.trim() || null,
          calming_strategies: oppCalming.trim() || null,
          child_and_family_views: oppFamilyViews.trim() || null,
          updated_by: sessionUser?.fullName || "Key Person",
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic profile version
    }

    const newProfileObj = {
      id: createdId,
      childId: targetChildId,
      versionNumber: nextVersion,
      isCurrent: true,
      preferredName: oppPreferredName.trim(),
      photoLabel: oppPhotoLabel.trim(),
      admiredQualities:
        oppAdmired.trim() || "Warm, curious, and engaging with peers",
      importantToMe:
        oppImportant.trim() || "Familiar routines and trusted adults",
      howICommunicate:
        oppCommunicate.trim() || "Gestures, vocalisations, and visual cues",
      howBestToSupport:
        oppSupport.trim() || "Clear visual prompts and calm transitions",
      thingsIFindDifficult: oppDifficult.trim(),
      calmingStrategies: oppCalming.trim(),
      childAndFamilyViews: oppFamilyViews.trim(),
      updatedBy: sessionUser?.fullName || "Key Person",
      createdAt: new Date().toLocaleDateString(),
    };

    setOnePageProfiles((prev) => [newProfileObj, ...prev]);
    setViewingOppVersionId(createdId);
    setStatusBanner(
      `Saved One Page Profile v${nextVersion} for selected child.`
    );
  }

  function handlePrintOnePageProfile(profileObj, childObj) {
    if (!profileObj) return;
    const fullName = childObj
      ? `${childObj.firstName} ${childObj.lastName}`
      : profileObj.preferredName || "Child";
    const html = `
      <html><head><title>One Page Profile - ${fullName}</title>
      <style>body{font-family:sans-serif;padding:24px;color:#1c1917}h1{font-size:18px;margin-bottom:6px}p{margin:6px 0;font-size:13px}</style></head>
      <body>
        <h1>One Page Profile (All About Me) — ${fullName}</h1>
        <p><strong>Version:</strong> v${profileObj.versionNumber} · <strong>Updated by:</strong> ${profileObj.updatedBy} (${profileObj.createdAt})</p>
        <p><strong>What people like &amp; admire about me:</strong> ${profileObj.admiredQualities}</p>
        <p><strong>What is important to me:</strong> ${profileObj.importantToMe}</p>
        <p><strong>How I communicate:</strong> ${profileObj.howICommunicate}</p>
        <p><strong>How best to support me:</strong> ${profileObj.howBestToSupport}</p>
        <p><strong>Things I may find difficult:</strong> ${profileObj.thingsIFindDifficult || "—"}</p>
        <p><strong>What helps when upset / overwhelmed:</strong> ${profileObj.calmingStrategies || "—"}</p>
        <p><strong>My views &amp; my family's views:</strong> ${profileObj.childAndFamilyViews || "—"}</p>
      </body></html>`;
    const win = window.open("", "_blank", "width=760,height=640");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.print();
    }
  }

  async function handleMarkInvoicePaid(invoiceId) {
    try {
      await supabaseFetch(`/rest/v1/invoices?id=eq.${invoiceId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Paid" }),
      });
    } catch {
      // Keep optimistic status
    }
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: "Paid" } : inv
      )
    );
  }

  async function handleRequestExtraSession(e) {
    e.preventDefault();
    if (!reqSessionText.trim() || !activeSetting?.id) return;
    const targetChildId = reqChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;
    const numericFee = Number(reqFee || 0);
    let createdId = `ex-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/extra_session_requests", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          requested_session: reqSessionText.trim(),
          fee: numericFee,
          status: "Pending",
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic request
    }

    setExtraRequests((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        requestedSession: reqSessionText.trim(),
        fee: numericFee,
        status: "Pending",
      },
      ...prev,
    ]);
  }

  async function handleUpdateExtraSessionStatus(requestId, nextStatus) {
    try {
      await supabaseFetch(`/rest/v1/extra_session_requests?id=eq.${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // Keep optimistic status
    }
    const matchedReq = extraRequests.find((ex) => ex.id === requestId);
    setExtraRequests((prev) =>
      prev.map((ex) =>
        ex.id === requestId ? { ...ex, status: nextStatus } : ex
      )
    );

    if (matchedReq && nextStatus === "Approved & Billed") {
      const ch = childrenRoster.find((c) => c.id === matchedReq.childId);
      const familyLabel = ch
        ? `${ch.lastName} Family (${ch.firstName})`
        : "Family";
      setPendingInvoiceDraft({
        id: `inv-${Date.now()}`,
        invoiceNumber: `INV-${new Date().getFullYear()}-${String(
          invoices.length + 1
        ).padStart(3, "0")}`,
        familyLabel,
        grossFee: Number(matchedReq.fee || 0),
        fundedDeduction: 0,
        tfcCredit: 0,
        netDue: Number(matchedReq.fee || 0),
        status: "Issued",
        sessionLabel: matchedReq.requestedSession,
      });
      setStatusBanner(
        `Extra session approved for ${familyLabel}. Ready to issue invoice ${currency}${Number(
          matchedReq.fee || 0
        ).toFixed(2)}.`
      );
    }
  }

  async function handleCreateInvoiceFromApprovedSession() {
    if (!pendingInvoiceDraft || !activeSetting?.id) return;
    let createdId = pendingInvoiceDraft.id;
    try {
      const rows = await supabaseFetch("/rest/v1/invoices", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          invoice_number: pendingInvoiceDraft.invoiceNumber,
          family_label: pendingInvoiceDraft.familyLabel,
          gross_fee: pendingInvoiceDraft.grossFee,
          funded_deduction: pendingInvoiceDraft.fundedDeduction,
          tfc_credit: pendingInvoiceDraft.tfcCredit,
          net_due: pendingInvoiceDraft.netDue,
          status: "Issued",
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic invoice
    }
    setInvoices((prev) => [
      { ...pendingInvoiceDraft, id: createdId },
      ...prev,
    ]);
    setPendingInvoiceDraft(null);
    setStatusBanner("Invoice issued from approved extra session.");
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!newMessageText.trim() || !activeSetting?.id) return;
    const targetChildId =
      visibleChildrenRoster[0]?.id || activeChildrenRoster[0]?.id || null;
    const msgText = newMessageText.trim();
    let createdId = `msg-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          sender_id: sessionUser.id,
          sender_name: sessionUser.fullName,
          sender_role: sessionUser.role,
          message_text: msgText,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic message
    }

    setMessages((prev) => [
      ...prev,
      {
        id: createdId,
        childId: targetChildId,
        senderId: sessionUser.id,
        senderName: sessionUser.fullName,
        senderRole: sessionUser.role,
        text: msgText,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setNewMessageText("");
  }

  function handleGenerateFridayDigest() {
    const ch =
      childrenRoster.find((c) => c.id === digestChildId) ||
      activeChildrenRoster[0];
    const childName = ch ? `${ch.firstName} ${ch.lastName}` : "Your child";
    const childObsCount = observations.filter(
      (o) => o.childId === ch?.id
    ).length;
    const childLogsCount = dailyLogs.filter(
      (l) => l.childId === ch?.id
    ).length;
    setGeneratedDigest(
      `Friday Family Digest (${digestLanguage}) for ${childName}: This week we logged ${childLogsCount} care/routine notes and ${childObsCount} learning observations, supporting play, communication, and wellbeing at ${
        activeSetting?.name || "the setting"
      }.`
    );
  }

  function handleGenerateProgressSummary() {
    const ch =
      childrenRoster.find((c) => c.id === digestChildId) ||
      activeChildrenRoster[0];
    const childName = ch ? `${ch.firstName} ${ch.lastName}` : "Child";
    const childObs = observations.filter((o) => o.childId === ch?.id);
    const childIlps = ilpPlans.filter(
      (p) => p.childId === ch?.id && !p.isArchived
    );
    if (summaryReportType === "school_transition") {
      setGeneratedSummaryText(
        `School Transition Summary for ${childName}: Key person notes highlight strengths across ${
          childObs[0]?.developmentalArea || "play and social routines"
        }. Active SEND/ILP focus: ${
          childIlps.map((p) => `${p.areaOfNeed} (${p.apdrStage})`).join("; ") ||
          "Universal EYFS support"
        }. Allergies/care: ${ch?.allergies || "None recorded"}.`
      );
    } else {
      setGeneratedSummaryText(
        `EYFS Progress Check at Age 2 Summary for ${childName}: Reviewed prime learning areas, communication, physical development, and personal/social wellbeing (${
          childObs.length
        } recorded observations; ${
          childIlps.length
        } targeted plan(s)) in partnership with families.`
      );
    }
  }

  async function handleAddScrEntry(e) {
    e.preventDefault();
    if (!scrStaffName.trim() || !scrVettingRef.trim() || !activeSetting?.id) return;
    let createdId = `scr-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/scr_entries", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          staff_name: scrStaffName.trim(),
          staff_role: scrStaffRole.trim() || "Early Years Practitioner",
          vetting_ref: scrVettingRef.trim(),
          pfa_expiry: scrPfaExpiry.trim() || "Active",
          sg_expiry: scrSgExpiry.trim() || "Active",
          verified_by: scrVerifiedBy,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic SCR entry
    }

    setScrEntries((prev) => [
      {
        id: createdId,
        staffName: scrStaffName.trim(),
        staffRole: scrStaffRole.trim() || "Early Years Practitioner",
        vettingRef: scrVettingRef.trim(),
        pfaExpiry: scrPfaExpiry.trim() || "Active",
        sgExpiry: scrSgExpiry.trim() || "Active",
        verifiedBy: scrVerifiedBy,
      },
      ...prev,
    ]);
    setScrStaffName("");
    setScrVettingRef("");
  }

  function handleExportInspectionJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      setting: activeSetting,
      territory: territoryInfo.label,
      childrenCount: activeChildrenRoster.length,
      provisionRecordsCount: provisionRecords.length,
      eyppRecordsCount: eyppRecords.length,
      auditLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ap-care-inspection-${
      activeSetting?.name || "setting"
    }.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleExportRosterCsv() {
    const rows = activeChildrenRoster.map((c) => {
      const rm = rooms.find((r) => r.id === c.roomId);
      return {
        FirstName: c.firstName,
        LastName: c.lastName,
        DOB: c.dob,
        Room: rm?.name || c.roomId,
        Allergies: c.allergies,
        FundingCode: c.fundingCode,
        Present: c.present ? "Yes" : "No",
      };
    });
    downloadCsvFile("ap-care-children-roster.csv", rows);
  }

  function handleExportScrCsv() {
    const rows = scrEntries.map((s) => ({
      StaffName: s.staffName,
      Role: s.staffRole,
      VettingRef: s.vettingRef,
      PFAExpiry: s.pfaExpiry,
      SafeguardingExpiry: s.sgExpiry,
      VerifiedBy: s.verifiedBy,
    }));
    downloadCsvFile("ap-care-scr-vetting.csv", rows);
  }

  function handleExportFundingCsv() {
    const rows = eyppRecords.map((er) => {
      const ch = childrenRoster.find((c) => c.id === er.childId);
      return {
        Child: ch ? `${ch.firstName} ${ch.lastName}` : er.childId,
        Stream: er.fundingStream,
        Period: er.fundingPeriod,
        Eligibility: er.eligibilityStatus,
        Received: Number(er.fundingReceived || 0).toFixed(2),
        Spent: Number(er.fundingSpent || 0).toFixed(2),
        Remaining: (
          Number(er.fundingReceived || 0) - Number(er.fundingSpent || 0)
        ).toFixed(2),
        ReviewDate: er.reviewDate || "",
      };
    });
    downloadCsvFile("ap-care-eypp-daf-funding.csv", rows);
  }

  async function handleAddSafeguardingRecord(e) {
    e.preventDefault();
    if (!sgInitials.trim() || !sgNote.trim() || !activeSetting?.id) return;
    let createdId = `sg-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/safeguarding_records", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_initials: sgInitials.trim(),
          anatomical_zone: sgZone.trim() || "General Observation",
          chronology_note: sgNote.trim(),
          recorded_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic DSL record
    }

    setSafeguardingRecords((prev) => [
      {
        id: createdId,
        childInitials: sgInitials.trim(),
        anatomicalZone: sgZone.trim() || "General Observation",
        chronologyNote: sgNote.trim(),
        createdAt: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    setSgInitials("");
    setSgNote("");
    await appendAudit(
      "DSL Safeguarding Vault",
      `Recorded restricted chronology entry for ${sgInitials.trim()}`,
      "Working Together to Safeguard Children / UK GDPR Art. 9"
    );
  }

  async function handleAddBankShift(e) {
    e.preventDefault();
    if (!bankRoomName.trim() || !bankShiftWindow.trim() || !activeSetting?.id) {
      return;
    }
    const rateVal = Number(bankHourlyRate || 15);
    let createdId = `bs-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/bank_shifts", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          room_name: bankRoomName.trim(),
          shift_window: bankShiftWindow.trim(),
          hourly_rate: rateVal,
          status: "Open",
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic shift
    }

    setBankShifts((prev) => [
      {
        id: createdId,
        roomName: bankRoomName.trim(),
        shiftWindow: bankShiftWindow.trim(),
        hourlyRate: rateVal,
        status: "Open",
      },
      ...prev,
    ]);
  }

  async function handleUpdateBankShiftStatus(shiftId, nextStatus) {
    const prevShift = bankShifts.find((b) => b.id === shiftId);
    try {
      await supabaseFetch(`/rest/v1/bank_shifts?id=eq.${shiftId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setSyncStatusBanner(`Bank shift marked ${nextStatus}.`);
    } catch {
      queueRetryOperation(`Mark bank shift ${nextStatus}`, async () => {
        await supabaseFetch(`/rest/v1/bank_shifts?id=eq.${shiftId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        });
      });
    }
    setBankShifts((prev) =>
      prev.map((bs) =>
        bs.id === shiftId ? { ...bs, status: nextStatus } : bs
      )
    );
    if (prevShift) {
      setLastUndoAction({
        label: `${prevShift.roomName} shift (${nextStatus})`,
        revertFn: async () => {
          setBankShifts((prev) =>
            prev.map((bs) =>
              bs.id === shiftId ? { ...bs, status: prevShift.status } : bs
            )
          );
        },
      });
    }
  }

  function getExpiryBadge(dateStr) {
    if (!dateStr) {
      return { label: "Check Date", tone: "bg-stone-200 text-stone-700" };
    }
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
      return { label: dateStr, tone: "bg-stone-100 text-stone-800" };
    }
    const daysLeft = Math.ceil((parsed.getTime() - nowTick) / 86400000);
    if (daysLeft < 0) {
      return {
        label: `Expired (${dateStr})`,
        tone: "bg-rose-100 text-rose-800",
      };
    }
    if (daysLeft <= 60) {
      return {
        label: `Due in ${daysLeft}d (${dateStr})`,
        tone: "bg-amber-100 text-amber-900",
      };
    }
    return {
      label: `Valid (${dateStr})`,
      tone: "bg-emerald-100 text-emerald-900",
    };
  }

  function handlePrintChildSendPack() {
    const child =
      activeChildrenRoster.find(
        (c) => c.id === (sendPackChildId || activeChildrenRoster[0]?.id)
      ) || null;
    if (!child) return;

    const latestOpp = onePageProfiles.find((p) => p.childId === child.id);
    const childIlps = ilpPlans.filter(
      (p) => p.childId === child.id && !p.isArchived
    );
    const childProv = provisionRecords.filter((r) => r.childId === child.id);
    const childSessions = activityCompletions.filter(
      (ac) => ac.childId === child.id
    );

    const html = `
      <html><head><title>Child SEND & Play Pack - ${child.firstName} ${child.lastName}</title>
      <style>body{font-family:sans-serif;padding:24px;color:#1c1917}h1{font-size:18px;margin-bottom:6px}h2{font-size:14px;margin-top:16px;margin-bottom:4px}p,li{font-size:12px;line-height:1.45}</style></head>
      <body>
        <h1>Child SEND &amp; Play Summary — ${child.firstName} ${child.lastName}</h1>
        <p><strong>Setting:</strong> ${activeSetting?.name || "Setting"} · <strong>Allergies:</strong> ${child.allergies}</p>
        <h2>One Page Profile</h2>
        <p>${
          latestOpp
            ? `${latestOpp.admiredQualities} · Support: ${latestOpp.howBestToSupport}`
            : "No One Page Profile recorded yet."
        }</p>
        <h2>Active ILPs (${childIlps.length})</h2>
        <ul>${
          childIlps.length > 0
            ? childIlps
                .map(
                  (i) =>
                    `<li><strong>${i.areaOfNeed} (${i.apdrStage}):</strong> ${i.targets}</li>`
                )
                .join("")
            : "<li>No active ILPs recorded.</li>"
        }</ul>
        <h2>Provision Map (${childProv.length})</h2>
        <ul>${
          childProv.length > 0
            ? childProv
                .map(
                  (pr) =>
                    `<li><strong>${pr.provisionTier} · ${pr.areaOfNeed}:</strong> ${pr.supportDescription} (${pr.impactStatus})</li>`
                )
                .join("")
            : "<li>No provision items recorded.</li>"
        }</ul>
        <h2>Recorded Activity Sessions (${childSessions.length})</h2>
        <ul>${
          childSessions.length > 0
            ? childSessions
                .map(
                  (s) =>
                    `<li><strong>${s.activityTitle} (${s.completedDate}):</strong> ${s.outcomeNote}</li>`
                )
                .join("")
            : "<li>No completed activity sessions logged yet.</li>"
        }</ul>
      </body></html>`;
    const win = window.open("", "_blank", "width=780,height=660");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.print();
    }
  }

  function handleToggleFavouriteActivity(activityId) {
    setFavouriteActivityIds((prev) =>
      prev.includes(activityId)
        ? prev.filter((id) => id !== activityId)
        : [...prev, activityId]
    );
  }

  async function handleCreateCustomActivity(e) {
    e.preventDefault();
    if (
      !newActTitle.trim() ||
      !newActHowToDoIt.trim() ||
      !newActAdaptations.trim() ||
      !activeSetting?.id
    ) {
      return;
    }

    const parsedResources = newActResources
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSupports = newActSupports
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedQuestions = newActQuestions
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);

    let createdId = `custom-act-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/custom_activities", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          title: newActTitle.trim(),
          primary_area: newActCategory,
          other_areas: newActOtherAreas.trim() || null,
          age_range: newActAgeRange,
          setting_or_home: newActSettingHome,
          indoor_outdoor: newActIndoorOutdoor,
          cost_tier: newActCostTier,
          season_tag: newActSeason,
          resources:
            parsedResources.length > 0
              ? parsedResources
              : ["Everyday setting & home resources"],
          how_to_do_it: newActHowToDoIt.trim(),
          what_it_supports:
            parsedSupports.length > 0
              ? parsedSupports
              : ["Development through play"],
          questions_to_ask:
            parsedQuestions.length > 0
              ? parsedQuestions
              : ["What do you notice happening?"],
          adaptations: newActAdaptations.trim(),
          framework_links: [
            "Development Matters",
            "Birth to 5 Matters",
            "Characteristics of Effective Teaching and Learning",
          ],
          parent_home_tip: newActParentTip.trim() || null,
          created_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic custom activity
    }

    const activityObj = {
      id: createdId,
      title: newActTitle.trim(),
      primaryArea: newActCategory,
      otherAreas: newActOtherAreas.trim(),
      ageRange: newActAgeRange,
      settingOrHome: newActSettingHome,
      indoorOutdoor: newActIndoorOutdoor,
      costTier: newActCostTier,
      seasonTag: newActSeason,
      sendAreas: [],
      coetlTags: [],
      resources:
        parsedResources.length > 0
          ? parsedResources
          : ["Everyday setting & home resources"],
      howToDoIt: newActHowToDoIt.trim(),
      whatItSupports:
        parsedSupports.length > 0
          ? parsedSupports
          : ["Development through play"],
      questionsToAsk:
        parsedQuestions.length > 0
          ? parsedQuestions
          : ["What do you notice happening?"],
      adaptations: newActAdaptations.trim(),
      frameworkLinks: [
        "Development Matters",
        "Birth to 5 Matters",
        "Characteristics of Effective Teaching and Learning",
      ],
      parentHomeTip: newActParentTip.trim(),
      isCustom: true,
    };

    setCustomActivities((prev) => [activityObj, ...prev]);
    setSelectedActivityId(createdId);
    setShowNewActivityForm(false);
    setNewActTitle("");
    setNewActOtherAreas("");
    setNewActResources("");
    setNewActHowToDoIt("");
    setNewActSupports("");
    setNewActQuestions("");
    setNewActAdaptations("");
    setNewActParentTip("");
    setStatusBanner(`Added "${activityObj.title}" to Activity Library.`);
  }

  async function handleLinkActivityToChildPlan(e, activityObj) {
    e.preventDefault();
    if (!activityObj || !activeSetting?.id) return;
    const targetChildId = linkChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const matchedChild = childrenRoster.find((c) => c.id === targetChildId);
    const childLabel = matchedChild
      ? `${matchedChild.firstName} ${matchedChild.lastName}`
      : "Child";

    if (linkTargetMode === "provision") {
      const desc = `${activityObj.title} — ${activityObj.howToDoIt}`;
      let createdId = `pr-act-${Date.now()}`;
      try {
        const rows = await supabaseFetch("/rest/v1/provision_records", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: targetChildId,
            area_of_need:
              activityObj.sendAreas?.[0] || "Communication and Interaction",
            provision_tier: linkTier,
            support_description: desc,
            rationale: `Selected from Early Years Activity Library (${activityObj.primaryArea})`,
            provider_name: sessionUser?.fullName || "Key Person",
            frequency: linkFrequency.trim() || "Weekly",
            duration: linkDuration.trim() || "15 mins",
            cost_amount: 0,
            evidence_of_impact: null,
            impact_status: "Emerging / Monitoring",
          }),
        });
        const r = Array.isArray(rows) ? rows[0] : rows;
        if (r?.id) createdId = r.id;
      } catch {
        // Keep optimistic provision record
      }

      setProvisionRecords((prev) => [
        {
          id: createdId,
          childId: targetChildId,
          areaOfNeed:
            activityObj.sendAreas?.[0] || "Communication and Interaction",
          provisionTier: linkTier,
          supportDescription: desc,
          providerName: sessionUser?.fullName || "Key Person",
          frequency: linkFrequency.trim() || "Weekly",
          duration: linkDuration.trim() || "15 mins",
          costAmount: 0,
          evidenceOfImpact: "",
          impactStatus: "Emerging / Monitoring",
        },
        ...prev,
      ]);
      setStatusBanner(
        `Linked "${activityObj.title}" to ${childLabel}'s Provision Map (${linkTier}).`
      );
    } else {
      const targetText =
        linkIlpTargetText.trim() ||
        `Engage in "${activityObj.title}" (${activityObj.primaryArea}) — ${
          activityObj.whatItSupports?.[0] || "supporting developmental progress"
        }.`;
      let createdId = `ilp-act-${Date.now()}`;
      try {
        const rows = await supabaseFetch("/rest/v1/ilp_plans", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: targetChildId,
            area_of_need:
              activityObj.sendAreas?.[0] || "Communication and Interaction",
            strengths:
              activityObj.whatItSupports?.join(", ") ||
              "Responds well to play-based activities",
            targets: targetText,
            strategies: `${activityObj.title}: ${activityObj.howToDoIt} Adaptations: ${activityObj.adaptations}`,
            provision_summary: `${activityObj.title} (${linkFrequency}, ${linkDuration})`,
            responsible_lead: sessionUser?.fullName || "Key Person",
            review_date: ilpReviewDate || null,
            apdr_stage: "Plan",
            is_archived: false,
          }),
        });
        const r = Array.isArray(rows) ? rows[0] : rows;
        if (r?.id) createdId = r.id;
      } catch {
        // Keep optimistic ILP
      }

      setIlpPlans((prev) => [
        {
          id: createdId,
          childId: targetChildId,
          areaOfNeed:
            activityObj.sendAreas?.[0] || "Communication and Interaction",
          strengths:
            activityObj.whatItSupports?.join(", ") ||
            "Responds well to play-based activities",
          targets: targetText,
          strategies: `${activityObj.title}: ${activityObj.howToDoIt} Adaptations: ${activityObj.adaptations}`,
          provisionSummary: `${activityObj.title} (${linkFrequency}, ${linkDuration})`,
          responsibleLead: sessionUser?.fullName || "Key Person",
          reviewDate: ilpReviewDate || "",
          apdrStage: "Plan",
          isArchived: false,
        },
        ...prev,
      ]);
      setLinkIlpTargetText("");
      setStatusBanner(
        `Added "${activityObj.title}" to ${childLabel}'s Individual Learning Plan (APDR: Plan).`
      );
    }
  }

  async function handleLogActivityCompletion(e, activityObj) {
    e.preventDefault();
    if (!activityObj || !sessionOutcomeNote.trim() || !activeSetting?.id) return;
    const targetChildId = sessionChildId || activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const matchedChild = childrenRoster.find((c) => c.id === targetChildId);
    const childLabel = matchedChild
      ? `${matchedChild.firstName} ${matchedChild.lastName}`
      : "Child";
    const noteText = sessionOutcomeNote.trim();
    let createdId = `comp-${Date.now()}`;

    try {
      const rows = await supabaseFetch("/rest/v1/activity_completions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          activity_id: activityObj.id,
          activity_title: activityObj.title,
          shared_with_parent: sessionSharedWithParent,
          completed_date: sessionDate || new Date().toISOString().slice(0, 10),
          outcome_note: noteText,
          recorded_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic completion log
    }

    setActivityCompletions((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        activityId: activityObj.id,
        activityTitle: activityObj.title,
        sharedWithParent: sessionSharedWithParent,
        completedDate: sessionDate || new Date().toISOString().slice(0, 10),
        outcomeNote: noteText,
        parentFeedback: "",
      },
      ...prev,
    ]);

    setObservations((prev) => [
      {
        id: `obs-act-${Date.now()}`,
        childId: targetChildId,
        frameworkUsed: "Birth to 5 Matters",
        developmentalArea: activityObj.primaryArea,
        sendArea: activityObj.sendAreas?.[0] || "",
        whatChildCanDo: `Completed "${activityObj.title}" (${
          sessionDate || "today"
        }): ${noteText}`,
        nextSteps: `Continue "${activityObj.title}" and review progress against plan`,
        coetlTags: activityObj.coetlTags || [],
        sourceType: "practitioner",
        approvalStatus: "approved",
        observationDate: sessionDate || new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    if (sessionSharedWithParent) {
      const homeNote = `Home Play Idea (${activityObj.title}): ${
        activityObj.parentHomeTip || activityObj.howToDoIt
      }`;
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-share-${Date.now()}`,
          childId: targetChildId,
          senderId: sessionUser.id,
          senderName: sessionUser.fullName,
          senderRole: sessionUser.role,
          text: homeNote,
          createdAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }

    const matchingIlp = ilpPlans.find(
      (p) => p.childId === targetChildId && !p.isArchived
    );
    const matchingProv = provisionRecords.find(
      (pr) => pr.childId === targetChildId
    );

    setSessionOutcomeNote("");
    setStatusBanner(
      `Logged "${activityObj.title}" & synced observation for ${childLabel}${
        matchingIlp
          ? ` · Active ILP (${matchingIlp.apdrStage}) available to advance`
          : matchingProv
          ? ` · Provision Map (${matchingProv.provisionTier}) linked`
          : ""
      }.`
    );
  }

  async function handleQuickAdvanceChildIlpFromActivity(childId) {
    const targetIlp = ilpPlans.find(
      (p) => p.childId === childId && !p.isArchived
    );
    if (!targetIlp) return;
    await handleAdvanceApdrStage(targetIlp);
    setStatusBanner(
      `Advanced ${targetIlp.areaOfNeed} ILP stage for selected child.`
    );
  }

  async function handleShareActivityWithParents(activityObj) {
    if (!activityObj || !activeSetting?.id) return;
    const targetChildId =
      sessionChildId ||
      visibleChildrenRoster[0]?.id ||
      activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const shareSummary = `Shared Home Activity: ${activityObj.title} (${
      activityObj.primaryArea
    }) — ${activityObj.parentHomeTip || activityObj.howToDoIt}`;

    let createdId = `msg-act-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          sender_id: sessionUser.id,
          sender_name: sessionUser.fullName,
          sender_role: sessionUser.role,
          message_text: shareSummary,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic share message
    }

    setMessages((prev) => [
      ...prev,
      {
        id: createdId,
        childId: targetChildId,
        senderId: sessionUser.id,
        senderName: sessionUser.fullName,
        senderRole: sessionUser.role,
        text: shareSummary,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setStatusBanner(
      `Shared "${activityObj.title}" with families via the Parent Portal.`
    );
  }

  async function handleSubmitParentActivityFeedback(e, activityObj) {
    e.preventDefault();
    if (!activityObj || !parentFeedbackNote.trim() || !activeSetting?.id) return;
    const targetChildId =
      parentFeedbackChildId ||
      visibleChildrenRoster[0]?.id ||
      activeChildrenRoster[0]?.id;
    if (!targetChildId) return;

    const feedbackText = parentFeedbackNote.trim();
    const photoRef = parentFeedbackPhotoRef.trim();

    let createdId = `pfb-${Date.now()}`;
    try {
      const rows = await supabaseFetch("/rest/v1/child_observations", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: targetChildId,
          framework_used: "Birth to 5 Matters",
          developmental_area: activityObj.primaryArea,
          what_child_can_do: `Home Activity ("${activityObj.title}"): ${feedbackText}${
            photoRef ? ` [Photo/Video ref: ${photoRef}]` : ""
          }`,
          next_steps: "Review home feedback with key person",
          source_type: "parent_home",
          approval_status: "pending_approval",
          created_by: sessionUser.id,
        }),
      });
      const r = Array.isArray(rows) ? rows[0] : rows;
      if (r?.id) createdId = r.id;
    } catch {
      // Keep optimistic home observation
    }

    setObservations((prev) => [
      {
        id: createdId,
        childId: targetChildId,
        frameworkUsed: "Birth to 5 Matters",
        developmentalArea: activityObj.primaryArea,
        sendArea: activityObj.sendAreas?.[0] || "",
        whatChildCanDo: `Home Activity ("${activityObj.title}"): ${feedbackText}${
          photoRef ? ` [Photo/Video ref: ${photoRef}]` : ""
        }`,
        nextSteps: "Review home feedback with key person",
        coetlTags: activityObj.coetlTags || [],
        sourceType: "parent_home",
        approvalStatus: "pending_approval",
        observationDate: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    setParentFeedbackNote("");
    setParentFeedbackPhotoRef("");
    setStatusBanner(
      `Sent home feedback for "${activityObj.title}" to the setting's observation queue.`
    );
  }

  const filteredActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    const ilpChild = activityIlpFilterChildId
      ? childrenRoster.find((c) => c.id === activityIlpFilterChildId)
      : null;

    return allActivities.filter((act) => {
      if (showOnlyFavourites && !favouriteActivityIds.includes(act.id)) {
        return false;
      }
      if (parentLibraryMode && act.settingOrHome === "Setting Only") {
        return false;
      }
      if (
        activityCategory !== "All Categories" &&
        act.primaryArea !== activityCategory &&
        !(act.otherAreas || "")
          .toLowerCase()
          .includes(activityCategory.toLowerCase())
      ) {
        return false;
      }
      if (
        activityAgeFilter !== "All Ages" &&
        !act.ageRange.toLowerCase().includes(activityAgeFilter.toLowerCase()) &&
        !act.ageRange.toLowerCase().includes("babies, toddlers & pre-school")
      ) {
        return false;
      }
      if (
        activitySendFilter !== "ALL" &&
        !(act.sendAreas || []).includes(activitySendFilter)
      ) {
        return false;
      }
      if (
        activityCoetlFilter !== "ALL" &&
        !(act.coetlTags || []).includes(activityCoetlFilter)
      ) {
        return false;
      }
      if (activityLocationFilter === "Home") {
        if (!act.settingOrHome.toLowerCase().includes("home")) return false;
      } else if (activityLocationFilter === "Setting") {
        if (!act.settingOrHome.toLowerCase().includes("setting")) return false;
      } else if (activityLocationFilter === "Indoor") {
        if (!act.indoorOutdoor.toLowerCase().includes("indoor")) return false;
      } else if (activityLocationFilter === "Outdoor") {
        if (!act.indoorOutdoor.toLowerCase().includes("outdoor")) return false;
      }
      if (activityCostFilter !== "ALL" && act.costTier !== activityCostFilter) {
        return false;
      }
      if (
        activitySeasonFilter !== "All Year" &&
        act.seasonTag !== activitySeasonFilter
      ) {
        return false;
      }
      if (ilpChild) {
        const childActiveIlps = ilpPlans.filter(
          (p) => p.childId === ilpChild.id && !p.isArchived
        );
        if (childActiveIlps.length === 0) {
          return false;
        }
        const ilpTerms = childActiveIlps
          .flatMap((p) =>
            `${p.areaOfNeed || ""} ${p.targets || ""} ${p.strategies || ""}`
              .toLowerCase()
              .split(/[^a-z0-9]+/)
          )
          .filter((word) => word.length >= 4);

        const hay = `${act.primaryArea} ${act.otherAreas || ""} ${(
          act.sendAreas || []
        ).join(" ")} ${(act.whatItSupports || []).join(" ")} ${
          act.howToDoIt || ""
        }`.toLowerCase();

        const matchesIlp = ilpTerms.some((term) => hay.includes(term));
        if (!matchesIlp) return false;
      }
      if (q) {
        const searchable = [
          act.title,
          act.primaryArea,
          act.otherAreas,
          act.ageRange,
          act.howToDoIt,
          ...(act.resources || []),
          ...(act.whatItSupports || []),
          ...(act.adaptations || "").split(" "),
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });
  }, [
    allActivities,
    activitySearch,
    activityCategory,
    activityAgeFilter,
    activitySendFilter,
    activityCoetlFilter,
    activityLocationFilter,
    activityCostFilter,
    activitySeasonFilter,
    activityIlpFilterChildId,
    showOnlyFavourites,
    parentLibraryMode,
    favouriteActivityIds,
    childrenRoster,
    ilpPlans,
  ]);

  const selectedActivity = useMemo(
    () =>
      filteredActivities.find((a) => a.id === selectedActivityId) ||
      allActivities.find((a) => a.id === selectedActivityId) ||
      filteredActivities[0] ||
      allActivities[0] ||
      null,
    [filteredActivities, allActivities, selectedActivityId]
  );

  const managerActionItems = useMemo(() => {
    const items = [];

    ratioCards
      .filter((r) => r.overRatio)
      .forEach((r) => {
        items.push({
          id: `mgr-ratio-${r.id}`,
          severity: "high",
          title: `${r.name} is over statutory ratio (${r.presentCount}/${r.maxChildrenAllowed})`,
          detail: `Target 1:${r.baseRatio} · ${r.staffCount} staff on floor`,
          targetTab: "bank_shifts",
          actionLabel: "Manage Cover",
        });
      });

    overdueSleepChecks.forEach((sl) => {
      items.push({
        id: `mgr-sleep-${sl.id}`,
        severity: "high",
        title: `Safer Sleep check overdue for ${sl.childLabel} (${sl.cotIdentifier})`,
        detail: "10-minute check window exceeded",
        targetTab: "health",
        actionLabel: "Open Sleep Log",
      });
    });

    accidentReports
      .filter((a) => !a.guardianSigned)
      .forEach((inc) => {
        items.push({
          id: `mgr-inc-${inc.id}`,
          severity: "medium",
          title: `Unsigned ${inc.incidentType} for ${inc.childLabel}`,
          detail: `${inc.location} (${inc.incidentDate}) · Awaiting guardian sign-off`,
          targetTab: "health",
          actionLabel: "Review Incident",
        });
      });

    urgentScrAlerts.forEach((scr) => {
      items.push({
        id: `mgr-scr-${scr.id}`,
        severity: "medium",
        title: `SCR renewal alert: ${scr.staffName}`,
        detail: scr.issues.join(" · "),
        targetTab: "scr",
        actionLabel: "Open SCR",
      });
    });

    dueSoonIlps.forEach((plan) => {
      const ch = childrenRoster.find((c) => c.id === plan.childId);
      items.push({
        id: `mgr-ilp-${plan.id}`,
        severity: "info",
        title: `ILP review due soon: ${
          ch ? `${ch.firstName} ${ch.lastName}` : "Child"
        } (${plan.areaOfNeed})`,
        detail: `Review date: ${plan.reviewDate} · Stage: ${plan.apdrStage}`,
        targetTab: "send",
        actionLabel: "Open ILPs",
      });
    });

    if (endOfDayChecklist.pendingHomeObsCount > 0) {
      items.push({
        id: "mgr-home-obs",
        severity: "info",
        title: `${endOfDayChecklist.pendingHomeObsCount} parent home observation(s) awaiting approval`,
        detail: "Review and link to developmental framework",
        targetTab: "send",
        actionLabel: "Approve Notes",
      });
    }

    const pendingExtraCount = extraRequests.filter(
      (ex) => ex.status === "Pending"
    ).length;
    if (pendingExtraCount > 0) {
      items.push({
        id: "mgr-extra-sess",
        severity: "info",
        title: `${pendingExtraCount} extra session request(s) pending decision`,
        detail: "Approve to prepare invoice prompt",
        targetTab: "family",
        actionLabel: "Open Billing",
      });
    }

    return items;
  }, [
    ratioCards,
    overdueSleepChecks,
    accidentReports,
    urgentScrAlerts,
    dueSoonIlps,
    childrenRoster,
    endOfDayChecklist.pendingHomeObsCount,
    extraRequests,
  ]);

  const navItems = useMemo(() => {
    if (isGuardian) {
      return [
        { id: "family", label: "Parent Home & Messages", icon: MessageSquare },
        { id: "send", label: "Home Notes & Learning", icon: Sparkles },
        { id: "activity_library", label: "Home Activity Ideas", icon: BookOpen },
        { id: "one_page_profiles", label: "All About Me", icon: UserCheck },
      ];
    }
    if (isBankCandidate) {
      return [
        { id: "bank_shifts", label: "Open Bank Shifts", icon: ClipboardCheck },
        { id: "activity_library", label: "Activity Library", icon: BookOpen },
      ];
    }
    return [
      {
        id: "manager_dashboard",
        label: "Manager Dashboard",
        icon: ClipboardCheck,
      },
      { id: "floor", label: "Floor & Ratios", icon: Users },
      { id: "health", label: "Sleep, Incidents & MAR", icon: Moon },
      { id: "send", label: "Observations & SEND", icon: Sparkles },
      { id: "provision_maps", label: "Provision Maps", icon: Layers },
      { id: "eypp_funding", label: "EYPP & Funding", icon: Coins },
      {
        id: "activity_library",
        label: "Activity Library",
        icon: BookOpen,
      },
      {
        id: "one_page_profiles",
        label: "One Page Profiles",
        icon: UserCheck,
      },
      {
        id: "family",
        label: "Parents & Billing",
        icon: MessageSquare,
      },
      { id: "scr", label: "SCR Vetting", icon: Shield },
      { id: "audit", label: "Audit & Inspection", icon: FileText },
      ...(isManagerOrDsl
        ? [
            {
              id: "safeguarding",
              label: "DSL Vault",
              icon: ShieldAlert,
            },
          ]
        : []),
      {
        id: "bank_shifts",
        label: "Bank Cover",
        icon: ClipboardCheck,
      },
      ...(isSiteOwner
        ? [
            {
              id: "site_owner",
              label: "Site Owner",
              icon: Building2,
            },
          ]
        : []),
    ];
  }, [isGuardian, isBankCandidate, isManagerOrDsl, isSiteOwner]);

  if (!sessionUser) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-stone-900">AP Care</h1>
              <p className="text-xs text-stone-600">
                UK &amp; Ireland Zero-Trust Early Years Suite
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-semibold text-emerald-900">
              {APP_VERSION}
            </span>
          </div>

          <form onSubmit={handleSignIn} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Work / Parent Email
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {authError}
              </div>
            )}

            {authNotice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                {authNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-semibold py-2.5 text-sm"
            >
              {isAuthenticating ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-800">
                Available Portal &amp; View Options
              </span>
              <span className="text-[10px] font-semibold text-stone-500">
                Sign-in required for live data
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "setting_manager_dsl", label: "Manager & DSL" },
                { id: "guardian", label: "Parent / Guardian" },
                { id: "candidate", label: "Bank Candidate" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPreviewRoleMode(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    previewRoleMode === opt.id
                      ? "bg-stone-900 text-white"
                      : "bg-white border border-stone-300 text-stone-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {[
                { id: "manager_dashboard", label: "Manager Dashboard" },
                { id: "floor", label: "Floor & Ratios" },
                { id: "send", label: "Observations & SEND" },
                { id: "activity_library", label: "Activity Library" },
                { id: "one_page_profiles", label: "One Page Profiles" },
              ].map((tabOpt) => (
                <button
                  key={tabOpt.id}
                  type="button"
                  onClick={() => {
                    setPreviewQuickTab(tabOpt.id);
                    setActiveTab(tabOpt.id);
                  }}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                    previewQuickTab === tabOpt.id
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-stone-200 text-stone-600"
                  }`}
                >
                  {tabOpt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
            <span>Zero browser storage · PostgreSQL RLS</span>
            <button
              type="button"
              onClick={handlePasswordReset}
              className="font-semibold text-stone-700 hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-stone-900">
                  {activeSetting ? activeSetting.name : "AP Care Workspace"}
                </span>
                <span className="rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                  {APP_VERSION}
                </span>
              </div>
              <p className="text-[11px] text-stone-600">
                {territoryInfo.label} · {sessionUser.fullName} (
                {formatRoleLabel(sessionUser.role)})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {settingsList.length > 0 && (
              <select
                value={activeSettingId}
                onChange={(e) => handleSwitchSetting(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800"
              >
                <option value="">Select Setting...</option>
                {settingsList.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 space-y-5">
        {(statusBanner || lastUndoAction || pendingSyncQueue.length > 0) && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              {statusBanner && <span>{statusBanner}</span>}
              {pendingSyncQueue.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryPendingSyncs}
                  className="rounded-lg bg-amber-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                >
                  Retry Sync ({pendingSyncQueue.length})
                </button>
              )}
              {lastUndoAction && (
                <button
                  type="button"
                  onClick={handleRevertLastAction}
                  className="rounded-lg border border-emerald-800 bg-white text-emerald-950 px-2.5 py-1 text-[11px] font-semibold"
                >
                  Undo: {lastUndoAction.label}
                </button>
              )}
            </div>
            {statusBanner && (
              <button
                type="button"
                onClick={() => setStatusBanner("")}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {activeSetting && activeChildrenRoster.length > 0 && !isBankCandidate && (
          <div className="rounded-2xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-stone-800">Active Child:</span>
              <select
                value={activeSharedChild?.id || ""}
                onChange={(e) => handleSelectSharedChild(e.target.value)}
                className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-900"
              >
                {visibleChildrenRoster.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
              {syncStatusBanner && (
                <span className="text-[11px] text-stone-500">
                  · {syncStatusBanner}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {!isGuardian && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeSharedChild?.id) {
                      setQuickChildId(activeSharedChild.id);
                    }
                    setShowQuickFloorNoteBox((v) => !v);
                  }}
                  className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-950"
                >
                  {showQuickFloorNoteBox ? "Close Floor Note" : "Quick Floor Note"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className="rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
              >
                SEND &amp; ILPs
              </button>
              {!isGuardian && (
                <button
                  type="button"
                  onClick={() => setActiveTab("provision_maps")}
                  className="rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                >
                  Provision Map
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (activeSharedChild?.id) {
                    setActivityIlpFilterChildId(activeSharedChild.id);
                  }
                  setActiveTab("activity_library");
                }}
                className="rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
              >
                Suggested Activities
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("one_page_profiles")}
                className="rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
              >
                One Page Profile
              </button>
              <button
                type="button"
                onClick={() => setShowChildSnapshot((v) => !v)}
                className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
              >
                {showChildSnapshot ? "Hide Snapshot" : "Child Snapshot"}
              </button>
            </div>
          </div>
        )}

        {activeSetting && !isGuardian && !isBankCandidate && showQuickFloorNoteBox && activeSharedChild && (
          <form
            onSubmit={async (e) => {
              await handleAddDailyLog(e);
              setShowQuickFloorNoteBox(false);
              setStatusBanner(
                `Logged quick floor note for ${activeSharedChild.firstName} ${activeSharedChild.lastName}.`
              );
            }}
            className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="font-bold text-stone-900">
              {activeSharedChild.firstName} {activeSharedChild.lastName}:
            </span>
            <select
              value={quickLogType}
              onChange={(e) => setQuickLogType(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
            >
              <option value="Nutrition & Hydration">Nutrition &amp; Hydration</option>
              <option value="Care & Wellbeing">Care &amp; Wellbeing</option>
              <option value="EYFS Observation">EYFS Observation</option>
            </select>
            <input
              type="text"
              required
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder={`Fast note for ${activeSharedChild.firstName}...`}
              className="flex-1 min-w-[200px] rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3.5 py-1.5 text-xs"
            >
              Save Note
            </button>
          </form>
        )}

        {showChildSnapshot && activeSharedChild && (
          <div className="rounded-2xl border border-stone-300 bg-stone-50 p-4 text-xs space-y-2 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-stone-900">
                Child Handover Snapshot — {activeSharedChild.firstName}{" "}
                {activeSharedChild.lastName}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyChildSnapshotSummary}
                  className="rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-900 px-2.5 py-1 text-[11px] font-semibold"
                >
                  {snapshotCopied ? "Copied ✓" : "Copy Summary"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSendPackChildId(activeSharedChild.id);
                    handlePrintChildSendPack();
                  }}
                  className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                >
                  Print Full Pack
                </button>
              </div>
            </div>
            <p className="text-stone-700">
              <strong>Allergies / Care:</strong> {activeSharedChild.allergies} ·{" "}
              <strong>Pickup PIN:</strong> {activeSharedChild.pickupPin}
            </p>
            <p className="text-stone-700">
              <strong>Active ILPs:</strong>{" "}
              {ilpPlans
                .filter((p) => p.childId === activeSharedChild.id && !p.isArchived)
                .map((p) => `${p.areaOfNeed} (${p.apdrStage})`)
                .join(", ") || "None"}
            </p>
            <p className="text-stone-700">
              <strong>Recent Activity / Observation Notes:</strong>{" "}
              {observations
                .filter((o) => o.childId === activeSharedChild.id)
                .slice(0, 2)
                .map((o) => `${o.developmentalArea}: ${o.whatChildCanDo}`)
                .join(" | ") || "No recent observations logged."}
            </p>
          </div>
        )}

        {activeSetting && isGuardian && activeSharedChild && parentChildTodaySummary && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  Today for {activeSharedChild.firstName}{" "}
                  {activeSharedChild.lastName}
                </h2>
                <p className="text-[11px] text-stone-600">
                  Quick family overview of care updates, learning notes, shared
                  play ideas, and balances.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("send")}
                  className="rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                >
                  Add Home Note
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("activity_library")}
                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                >
                  Explore Home Play
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                <p className="font-bold text-stone-800">
                  Care &amp; Daily Notes ({parentChildTodaySummary.childLogs.length})
                </p>
                <p className="text-stone-700">
                  {parentChildTodaySummary.childLogs[0]
                    ? `${parentChildTodaySummary.childLogs[0].logType} (${parentChildTodaySummary.childLogs[0].createdAt}): ${parentChildTodaySummary.childLogs[0].note}`
                    : "No daily care notes logged yet today."}
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                <p className="font-bold text-stone-800">
                  Learning &amp; Home Notes ({parentChildTodaySummary.childObs.length})
                </p>
                <p className="text-stone-700">
                  {parentChildTodaySummary.childObs[0]
                    ? `${parentChildTodaySummary.childObs[0].developmentalArea}: ${parentChildTodaySummary.childObs[0].whatChildCanDo}`
                    : "No observations or home notes recorded yet."}
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                <p className="font-bold text-stone-800">
                  Shared Activities &amp; Billing
                </p>
                <p className="text-stone-700">
                  Shared play sessions:{" "}
                  <strong>{parentChildTodaySummary.childActivities.length}</strong>{" "}
                  · Family invoices:{" "}
                  <strong>{parentChildTodaySummary.childInvoices.length}</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSetting && !isGuardian && !isBankCandidate && (
          <div className="space-y-2">
            {activeContextChild &&
              !automationDismissed[`allergy-${activeContextChild.id}`] && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950 flex items-center justify-between gap-2">
                  <span>
                    <strong>Care &amp; Allergy Alert:</strong>{" "}
                    {activeContextChild.firstName} {activeContextChild.lastName}{" "}
                    — {activeContextChild.allergies}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAutomationDismissed((prev) => ({
                        ...prev,
                        [`allergy-${activeContextChild.id}`]: true,
                      }))
                    }
                    className="text-[11px] font-semibold underline"
                  >
                    Hide
                  </button>
                </div>
              )}

            {overdueSleepChecks.length > 0 && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs text-rose-950 flex items-center justify-between gap-2">
                <span>
                  <strong>Safer Sleep Escalation:</strong>{" "}
                  {overdueSleepChecks.length} active sleep check
                  {overdueSleepChecks.length === 1 ? "" : "s"} overdue past 10
                  minutes (
                  {overdueSleepChecks.map((s) => s.childLabel).join(", ")}).
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("health")}
                  className="rounded-lg bg-rose-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                >
                  Open Sleep Log
                </button>
              </div>
            )}

            {ratioRemedies.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs text-stone-900 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <div className="space-y-0.5">
                  <p className="font-bold text-rose-800">
                    Automatic Ratio Action Needed
                  </p>
                  {ratioRemedies.map((rem) => (
                    <p key={rem.roomId} className="text-stone-700">
                      • {rem.suggestion}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("bank_shifts")}
                  className="rounded-lg bg-stone-900 text-white px-3 py-1.5 text-[11px] font-semibold"
                >
                  Post Bank Cover
                </button>
              </div>
            )}

            {(dueSoonIlps.length > 0 || urgentScrAlerts.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {dueSoonIlps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("send")}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-950"
                  >
                    ILP Review Due: {dueSoonIlps.length} plan
                    {dueSoonIlps.length === 1 ? "" : "s"} within 14 days →
                  </button>
                )}
                {urgentScrAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("scr")}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950"
                  >
                    SCR Renewal Alert: {urgentScrAlerts.length} staff record
                    {urgentScrAlerts.length === 1 ? "" : "s"} expiring/expired →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {!activeSetting && (
          <form
            onSubmit={handleCreateIsolatedSetting}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 max-w-xl"
          >
            <h2 className="text-sm font-bold text-stone-900">
              Create Isolated Setting Workspace
            </h2>
            <input
              type="text"
              required
              value={newSettingName}
              onChange={(e) => setNewSettingName(e.target.value)}
              placeholder="Setting Name"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newSettingTerritory}
                onChange={(e) => setNewSettingTerritory(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                {Object.entries(TERRITORY_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newSettingUrn}
                onChange={(e) => setNewSettingUrn(e.target.value)}
                placeholder="Ofsted URN / Regulator ID"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 text-xs"
            >
              Create Setting Workspace
            </button>
          </form>
        )}

        {activeSetting && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-semibold text-stone-800">
                  Present: <strong>{totalPresentChildren}</strong>
                </span>
                <span className="font-semibold text-stone-800">
                  Staff on Floor: <strong>{totalStaffOnFloor}</strong>
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    anyRoomOverRatio
                      ? "bg-rose-100 text-rose-800"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {anyRoomOverRatio ? "Ratio Alert" : "Ratios Compliant"}
                </span>
              </div>

              {isLoadingSettingData && (
                <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Syncing...
                </span>
              )}
            </div>

            <nav className="flex flex-wrap gap-1.5">
              {navItems.map((t) => {
                const IconComp = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-stone-900 text-white shadow-sm"
                        : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </nav>

            {activeTab === "manager_dashboard" && !isGuardian && !isBankCandidate && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Floor &amp; Ratio Status
                    </p>
                    <p className="text-xl font-bold text-stone-900">
                      {totalPresentChildren} Children · {totalStaffOnFloor} Staff
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        anyRoomOverRatio ? "text-rose-700" : "text-emerald-800"
                      }`}
                    >
                      {anyRoomOverRatio
                        ? `${ratioRemedies.length} room(s) over ratio`
                        : "All rooms within statutory ratio"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Care &amp; Safeguarding Queue
                    </p>
                    <p className="text-xl font-bold text-stone-900">
                      {endOfDayChecklist.unsignedIncidents} Unsigned ·{" "}
                      {endOfDayChecklist.overdueSleepCount} Overdue Naps
                    </p>
                    <p className="text-xs text-stone-600">
                      Active naps: {endOfDayChecklist.activeSleepCount} · MAR
                      logs: {medicationLogs.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      SEND &amp; Funding Health
                    </p>
                    <p className="text-xl font-bold text-stone-900">
                      {ilpPlans.filter((p) => !p.isArchived).length} Active ILPs
                    </p>
                    <p className="text-xs text-stone-600">
                      Due soon: {dueSoonIlps.length} · Funding balance:{" "}
                      {currency}
                      {eyppSummary.remainingBalance.toFixed(2)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-1">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Families, SCR &amp; Cover
                    </p>
                    <p className="text-xl font-bold text-stone-900">
                      {managerActionItems.length} Priority Item
                      {managerActionItems.length === 1 ? "" : "s"}
                    </p>
                    <p className="text-xs text-stone-600">
                      Open bank shifts: {endOfDayChecklist.openBankShiftsCount} ·
                      SCR alerts: {urgentScrAlerts.length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-stone-900">
                          Needs Attention Today ({managerActionItems.length})
                        </h2>
                        <p className="text-xs text-stone-600">
                          Actionable floor, compliance, SEND, and family items
                          with direct shortcuts.
                        </p>
                      </div>
                      {managerActionItems.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowUrgentOnlyQueue((v) => !v)}
                          className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold ${
                            showUrgentOnlyQueue
                              ? "bg-rose-700 text-white"
                              : "border border-stone-300 bg-white text-stone-800"
                          }`}
                        >
                          {showUrgentOnlyQueue
                            ? "Showing High-Priority Only"
                            : "High-Priority Only"}
                        </button>
                      )}
                    </div>

                    {(() => {
                      const visibleQueueItems = showUrgentOnlyQueue
                        ? managerActionItems.filter(
                            (it) => it.severity === "high"
                          )
                        : managerActionItems;
                      if (visibleQueueItems.length === 0) {
                        return (
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 font-semibold">
                            {showUrgentOnlyQueue
                              ? "No high-priority ratio breaches or overdue sleep checks right now."
                              : "All clear — no urgent ratio breaches, overdue sleep checks, unsigned incidents, or expiring SCR items right now."}
                          </div>
                        );
                      }
                      return (
                        <div className="space-y-2.5">
                          {visibleQueueItems.map((item) => (
                            <div
                              key={item.id}
                              className={`rounded-xl border p-3.5 text-xs flex flex-wrap items-center justify-between gap-3 ${
                                item.severity === "high"
                                  ? "border-rose-200 bg-rose-50/60"
                                  : item.severity === "medium"
                                  ? "border-amber-200 bg-amber-50/60"
                                  : "border-stone-200 bg-stone-50"
                              }`}
                            >
                              <div className="space-y-0.5">
                                <p className="font-bold text-stone-900">
                                  {item.title}
                                </p>
                                <p className="text-stone-600">{item.detail}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveTab(item.targetTab)}
                                className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 text-[11px] font-semibold"
                              >
                                {item.actionLabel} →
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        Room-by-Room Readiness
                      </h3>
                      {ratioCards.map((rm) => (
                        <div
                          key={rm.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-bold text-stone-900">
                              {rm.name}
                            </p>
                            <p className="text-[11px] text-stone-600">
                              {rm.presentCount} present · {rm.staffCount} staff ·
                              Cap {rm.maxChildrenAllowed}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              rm.overRatio
                                ? "bg-rose-100 text-rose-800"
                                : "bg-emerald-100 text-emerald-900"
                            }`}
                          >
                            {rm.overRatio ? "Over Ratio" : "OK"}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-2">
                      <p className="font-bold text-stone-900">
                        Governance, CSV &amp; Sync Status
                      </p>
                      <p className="text-stone-700">
                        {syncStatusBanner || "Workspace ready"} · Queued
                        retries: {pendingSyncQueue.length}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={handleExportRosterCsv}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                        >
                          Roster CSV
                        </button>
                        <button
                          type="button"
                          onClick={handleExportScrCsv}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                        >
                          SCR CSV
                        </button>
                        <button
                          type="button"
                          onClick={handleExportFundingCsv}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                        >
                          Funding CSV
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "floor" && !isGuardian && !isBankCandidate && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      End-of-Day Handover &amp; Readiness Check
                    </h2>
                    <p className="text-[11px] text-stone-600">
                      Quick closing check before handover, sign-out, or inspection
                      review.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-800">
                      Unsigned Incidents: {endOfDayChecklist.unsignedIncidents}
                    </span>
                    <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-800">
                      Active Naps: {endOfDayChecklist.activeSleepCount} (
                      {endOfDayChecklist.overdueSleepCount} overdue)
                    </span>
                    <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-800">
                      Pending Home Notes:{" "}
                      {endOfDayChecklist.pendingHomeObsCount}
                    </span>
                    <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-800">
                      Open Bank Shifts: {endOfDayChecklist.openBankShiftsCount}
                    </span>
                    <button
                      type="button"
                      onClick={handleExportRosterCsv}
                      className="rounded-full border border-stone-300 bg-white px-3 py-1 font-semibold text-stone-800"
                    >
                      Export Roster CSV
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {ratioCards.map((rm) => (
                    <div
                      key={rm.id}
                      className={`rounded-2xl border p-4 bg-white shadow-sm space-y-2 ${
                        rm.overRatio ? "border-rose-300" : "border-stone-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-stone-900">
                          {rm.name}
                        </h2>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            rm.overRatio
                              ? "bg-rose-100 text-rose-800"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {rm.presentCount} / {rm.maxChildrenAllowed} cap
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600">
                        Target ratio 1:{rm.baseRatio} ({rm.ageBand})
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-stone-700">
                          Staff on floor:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setStaffOnFloor((prev) => ({
                                ...prev,
                                [rm.id]: Math.max(
                                  0,
                                  Number(prev[rm.id] ?? 1) - 1
                                ),
                              }))
                            }
                            className="h-7 w-7 rounded-lg border border-stone-300 text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-xs font-bold">
                            {rm.staffCount}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setStaffOnFloor((prev) => ({
                                ...prev,
                                [rm.id]: Number(prev[rm.id] ?? 1) + 1,
                              }))
                            }
                            className="h-7 w-7 rounded-lg border border-stone-300 text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-stone-900">
                        Attendance &amp; Children ({visibleChildrenRoster.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowLeaverArchive((v) => !v)}
                        className="text-xs font-semibold text-stone-700 underline"
                      >
                        {showLeaverArchive
                          ? "Hide Leaver Archive"
                          : `Leaver Archive (${archivedLeaverRoster.length})`}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {visibleChildrenRoster.map((child) => {
                        const roomObj = rooms.find((r) => r.id === child.roomId);
                        return (
                          <div
                            key={child.id}
                            className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-bold text-stone-900">
                                  {child.firstName} {child.lastName}
                                </span>
                                <span className="ml-2 text-stone-600">
                                  {roomObj?.name || "Room"} · Allergies:{" "}
                                  {child.allergies} · PIN: {child.pickupPin}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleAttendanceAction(child)}
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                    child.present
                                      ? "bg-emerald-100 text-emerald-900"
                                      : "bg-stone-200 text-stone-800"
                                  }`}
                                >
                                  {child.present
                                    ? "Present (Sign Out)"
                                    : "Signed Out (Check In)"}
                                </button>
                                {isManagerOrDsl && (
                                  <button
                                    type="button"
                                    onClick={() => startEditingChild(child)}
                                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700"
                                  >
                                    Edit
                                  </button>
                                )}
                              </div>
                            </div>

                            {editingChildId === child.id && (
                              <form
                                onSubmit={(e) => handleSaveChildEdit(e, child.id)}
                                className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-200"
                              >
                                <select
                                  value={editChildRoomId}
                                  onChange={(e) =>
                                    setEditChildRoomId(e.target.value)
                                  }
                                  className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                                >
                                  {rooms.map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.name}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={editChildAllergies}
                                  onChange={(e) =>
                                    setEditChildAllergies(e.target.value)
                                  }
                                  placeholder="Allergies"
                                  className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                                />
                                <input
                                  type="text"
                                  value={editChildPickupPin}
                                  onChange={(e) =>
                                    setEditChildPickupPin(e.target.value)
                                  }
                                  placeholder="PIN"
                                  className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                                />
                                <button
                                  type="submit"
                                  className="rounded-lg bg-stone-900 text-white font-semibold px-3 py-1 text-xs"
                                >
                                  Save
                                </button>
                              </form>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <form
                      onSubmit={handleAddDailyLog}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                    >
                      <h2 className="text-sm font-bold text-stone-900">
                        Quick Daily Log
                      </h2>
                      <select
                        value={quickChildId || activeChildrenRoster[0]?.id || ""}
                        onChange={(e) => setQuickChildId(e.target.value)}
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
                        <option value="EYFS Observation">EYFS Observation</option>
                        <option value="Care & Wellbeing">
                          Care &amp; Wellbeing
                        </option>
                      </select>
                      <textarea
                        rows={2}
                        required
                        value={quickNote}
                        onChange={(e) => setQuickNote(e.target.value)}
                        placeholder="Quick note..."
                        className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                      >
                        Save Log
                      </button>
                    </form>

                    {isManagerOrDsl && (
                      <form
                        onSubmit={handleEnrolChild}
                        className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                      >
                        <h2 className="text-sm font-bold text-stone-900">
                          Enrol Child
                        </h2>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            value={newFirstName}
                            onChange={(e) => setNewFirstName(e.target.value)}
                            placeholder="First name"
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            required
                            value={newLastName}
                            onChange={(e) => setNewLastName(e.target.value)}
                            placeholder="Last name"
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <input
                          type="date"
                          value={newDob}
                          onChange={(e) => setNewDob(e.target.value)}
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <select
                          value={newChildRoomId}
                          onChange={(e) => setNewChildRoomId(e.target.value)}
                          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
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
                          placeholder="Allergies (e.g. None)"
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={newFundingCode}
                          onChange={(e) => setNewFundingCode(e.target.value)}
                          placeholder="Funding code (optional)"
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={newPickupPin}
                          onChange={(e) => setNewPickupPin(e.target.value)}
                          placeholder="4-digit PIN"
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2 text-xs"
                        >
                          Add Child
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {showLeaverArchive && isManagerOrDsl && (
                  <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm space-y-3">
                    <h3 className="text-sm font-bold text-stone-900">
                      Statutory Leaver Archive (Age-25 Retention Lock)
                    </h3>
                    <form
                      onSubmit={handleArchiveChildLeaver}
                      className="flex flex-wrap gap-2"
                    >
                      <select
                        value={leaverTargetChildId}
                        onChange={(e) => setLeaverTargetChildId(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={leaverDate}
                        onChange={(e) => setLeaverDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-700 text-white font-semibold px-3 py-2 text-xs"
                      >
                        Archive Leaver
                      </button>
                    </form>
                    {archivedLeaverRoster.map((lv) => (
                      <p key={lv.id} className="text-xs text-stone-700">
                        <strong>
                          {lv.firstName} {lv.lastName}
                        </strong>{" "}
                        · Left {lv.leaverDate || "—"} · Locked until{" "}
                        {lv.retentionUntilDate || "Age 25"}
                      </p>
                    ))}
                  </div>
                )}

                {pinModalChildId && (
                  <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
                    <form
                      onSubmit={handleConfirmPinCheckOut}
                      className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-lg space-y-3"
                    >
                      <h3 className="text-sm font-bold text-stone-900">
                        Verify Collection PIN
                      </h3>
                      <input
                        type="text"
                        required
                        value={pinEntryInput}
                        onChange={(e) => setPinEntryInput(e.target.value)}
                        placeholder="Enter 4-digit PIN"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={pinCollectedBy}
                        onChange={(e) => setPinCollectedBy(e.target.value)}
                        placeholder="Collected by (name)"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      {pinVerifyError && (
                        <p className="text-xs text-rose-700">{pinVerifyError}</p>
                      )}
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPinModalChildId(null)}
                          className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold"
                        >
                          Confirm Sign Out
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {activeTab === "health" && !isGuardian && !isBankCandidate && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Incident &amp; Accident Pattern Dashboard
                    </h2>
                    <p className="text-xs text-stone-600">
                      Flags recurring locations and child incident patterns (2+
                      entries).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {incidentPatterns.recurringLocations.map((loc) => (
                      <span
                        key={loc.label}
                        className="rounded-full bg-rose-100 text-rose-900 px-3 py-1 text-[11px] font-bold"
                      >
                        Hotspot: {loc.label} ({loc.count})
                      </span>
                    ))}
                    {incidentPatterns.recurringChildren.map((ch) => (
                      <span
                        key={ch.label}
                        className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-[11px] font-bold"
                      >
                        Child Pattern: {ch.label} ({ch.count})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form
                    onSubmit={handleAddSleepCheck}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                  >
                    <h3 className="text-sm font-bold text-stone-900">
                      Safer Sleep 10-Minute Check
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value=""
                        onChange={(e) => {
                          const ch = activeChildrenRoster.find(
                            (c) => c.id === e.target.value
                          );
                          if (ch) {
                            setSleepChildLabel(`${ch.firstName} ${ch.lastName}`);
                          }
                        }}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="">Pick child from roster...</option>
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={sleepChildLabel}
                        onChange={(e) => setSleepChildLabel(e.target.value)}
                        placeholder="Or type child name"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sleepCotId}
                        onChange={(e) => setSleepCotId(e.target.value)}
                        placeholder="Cot / Sleep Mat ID"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <select
                        value={sleepPosition}
                        onChange={(e) => setSleepPosition(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="Supine (On Back) ✓">
                          Supine (On Back) ✓
                        </option>
                        <option value="Settled / Checked">
                          Settled / Checked
                        </option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-stone-900 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Log Sleep Check
                    </button>

                    <div className="space-y-2 pt-2">
                      {sleepLogs.map((sl) => {
                        const isActiveNap = sl.isActive !== false;
                        const cd = getSleepCountdownInfo(
                          sl.createdAtRaw,
                          nowTick
                        );
                        return (
                          <div
                            key={sl.id}
                            className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex items-center justify-between gap-2"
                          >
                            <div>
                              <strong>{sl.childLabel}</strong> ({sl.cotIdentifier}
                              ) ·{" "}
                              {isActiveNap ? (
                                <span
                                  className={
                                    cd.overdue
                                      ? "text-rose-700 font-bold"
                                      : "text-emerald-800 font-semibold"
                                  }
                                >
                                  {cd.label}
                                </span>
                              ) : (
                                <span className="text-stone-600 font-semibold">
                                  Awake / Nap Completed
                                </span>
                              )}
                            </div>
                            {isActiveNap && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleLogSleepCheckNow(sl)}
                                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  Check Now
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEndSleepCheck(sl.id)}
                                  className="rounded-lg bg-stone-800 text-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  Awake
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </form>

                  <form
                    onSubmit={handleAddMedication}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                  >
                    <h3 className="text-sm font-bold text-stone-900">
                      Medication Administration (MAR)
                    </h3>
                    <input
                      type="text"
                      value={medChildLabel}
                      onChange={(e) => setMedChildLabel(e.target.value)}
                      placeholder="Child name"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={medName}
                        onChange={(e) => setMedName(e.target.value)}
                        placeholder="Medication name"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={medDosage}
                        onChange={(e) => setMedDosage(e.target.value)}
                        placeholder="Dosage"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={medAdminBy}
                        onChange={(e) => setMedAdminBy(e.target.value)}
                        placeholder="Administered by"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={medWitnessBy}
                        onChange={(e) => setMedWitnessBy(e.target.value)}
                        placeholder="Witnessed by"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Record MAR Entry
                    </button>
                    <div className="space-y-2 pt-2">
                      {medicationLogs.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                        >
                          <strong>{m.childLabel}</strong> · {m.medicationName} (
                          {m.dosage}) · Admin: {m.administeredBy} · Witness:{" "}
                          {m.witnessedBy}
                        </div>
                      ))}
                    </div>
                  </form>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleAddAccident}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <h3 className="text-sm font-bold text-stone-900">
                      Log Incident / Accident
                    </h3>
                    <select
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {INCIDENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <select
                      value={incidentChildId}
                      onChange={(e) => setIncidentChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={incidentLocation}
                        onChange={(e) => setIncidentLocation(e.target.value)}
                        placeholder="Location"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="date"
                        value={incidentDate}
                        onChange={(e) => setIncidentDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={accInjury}
                      onChange={(e) => setAccInjury(e.target.value)}
                      placeholder="Injury / incident summary"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={accFirstAid}
                      onChange={(e) => setAccFirstAid(e.target.value)}
                      placeholder="First aid given"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentStaffInvolved}
                      onChange={(e) =>
                        setIncidentStaffInvolved(e.target.value)
                      }
                      placeholder="Staff involved"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentWitnesses}
                      onChange={(e) => setIncidentWitnesses(e.target.value)}
                      placeholder="Witnesses"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentParentNotified}
                      onChange={(e) =>
                        setIncidentParentNotified(e.target.value)
                      }
                      placeholder="Parent notification details"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentFollowUp}
                      onChange={(e) => setIncidentFollowUp(e.target.value)}
                      placeholder="Follow-up action"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentReviewNotes}
                      onChange={(e) => setIncidentReviewNotes(e.target.value)}
                      placeholder="Review notes"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={incidentPhotoLabel}
                      onChange={(e) => setIncidentPhotoLabel(e.target.value)}
                      placeholder="Photo evidence label (optional)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold py-2 text-xs"
                    >
                      Save Incident Report
                    </button>
                  </form>

                  <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        Incident &amp; Accident Log (
                        {filteredAccidentReports.length})
                      </h3>
                      <select
                        value={incidentFilterType}
                        onChange={(e) => setIncidentFilterType(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                      >
                        <option value="ALL">All Incident Types</option>
                        {INCIDENT_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2.5">
                      {filteredAccidentReports.map((inc) => (
                        <div
                          key={inc.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <strong>{inc.childLabel}</strong> ·{" "}
                              <span className="font-semibold text-rose-800">
                                {inc.incidentType}
                              </span>{" "}
                              · {inc.location} ({inc.incidentDate})
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handlePrintIncidentReport(inc)}
                                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Report PDF
                              </button>
                              {!inc.guardianSigned ? (
                                <button
                                  type="button"
                                  onClick={() => handleSignAccident(inc.id)}
                                  className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  Sign Off
                                </button>
                              ) : (
                                <span className="text-emerald-800 font-semibold">
                                  Signed ({inc.signedByName})
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-stone-700">{inc.injurySummary}</p>
                          <p className="text-stone-600">
                            First aid: {inc.firstAidGiven}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "send" && !isBankCandidate && (
              <div className="space-y-6">
                {!isGuardian && (
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-stone-900">
                      Framework:
                    </span>
                    <select
                      value={frameworkMode}
                      onChange={(e) => setFrameworkMode(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    >
                      <option value="birth_to_5_matters">
                        Birth to 5 Matters
                      </option>
                      <option value="development_matters">
                        Development Matters
                      </option>
                      <option value="custom_setting_doc">
                        Custom Setting Framework
                      </option>
                    </select>
                    {frameworkMode === "custom_setting_doc" && (
                      <input
                        type="text"
                        value={customFrameworkTitle}
                        onChange={(e) =>
                          setCustomFrameworkTitle(e.target.value)
                        }
                        placeholder="Custom framework name"
                        className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                      />
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {!isGuardian && (
                    <form
                      onSubmit={handleAddObservation}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                    >
                      <h3 className="text-sm font-bold text-stone-900">
                        Practitioner Observation
                      </h3>
                      <select
                        value={obsChildId}
                        onChange={(e) => setObsChildId(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={obsArea}
                          onChange={(e) => setObsArea(e.target.value)}
                          placeholder="Developmental area"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <select
                          value={obsSendArea}
                          onChange={(e) => setObsSendArea(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {SEND_AREAS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {COETL_GROUPS.map((tag) => {
                          const sel = obsCoetlTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleCoetlTag(tag)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                sel
                                  ? "bg-emerald-700 text-white"
                                  : "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={obsWhatCanDo}
                        onChange={(e) => setObsWhatCanDo(e.target.value)}
                        placeholder="What the child can do / strengths..."
                        className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={obsNextSteps}
                        onChange={(e) => setObsNextSteps(e.target.value)}
                        placeholder="Next steps..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                      >
                        Save Observation
                      </button>
                    </form>
                  )}

                  <form
                    onSubmit={handleSubmitParentHomeObservation}
                    className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3 ${
                      isGuardian ? "lg:col-span-2" : ""
                    }`}
                  >
                    <h3 className="text-sm font-bold text-stone-900">
                      Parent Home Observation Submission
                    </h3>
                    <select
                      value={homeObsChildId}
                      onChange={(e) => setHomeObsChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {visibleChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={homeObsDate}
                        onChange={(e) => setHomeObsDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={homeObsArea}
                        onChange={(e) => setHomeObsArea(e.target.value)}
                        placeholder="Area"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={homeObsMilestone}
                      onChange={(e) => setHomeObsMilestone(e.target.value)}
                      placeholder="Home milestone / what you noticed..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={homeObsIlpNote}
                      onChange={(e) => setHomeObsIlpNote(e.target.value)}
                      placeholder="Optional note for ILP / key person"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-stone-900 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Submit Home Observation
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                  <h3 className="text-sm font-bold text-stone-900">
                    Observations &amp; Approval Queue ({observations.length})
                  </h3>
                  {observations.map((obs) => {
                    const ch = childrenRoster.find((c) => c.id === obs.childId);
                    const isPending = obs.approvalStatus === "pending_approval";
                    return (
                      <div
                        key={obs.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <strong>
                              {ch ? `${ch.firstName} ${ch.lastName}` : "Child"}
                            </strong>{" "}
                            · {obs.frameworkUsed} · {obs.developmentalArea}
                            {obs.sourceType === "parent_home" && (
                              <span className="ml-2 rounded-full bg-indigo-100 text-indigo-900 px-2 py-0.5 text-[10px] font-bold">
                                Home Observation (Parent Contribution)
                              </span>
                            )}
                            <span
                              className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isPending
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-emerald-100 text-emerald-900"
                              }`}
                            >
                              {isPending ? "Pending Approval" : "Approved"}
                            </span>
                          </div>
                          {isPending && isManagerOrDsl && (
                            <button
                              type="button"
                              onClick={() =>
                                handleApproveHomeObservation(obs.id)
                              }
                              className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                        <p className="text-stone-700">{obs.whatChildCanDo}</p>
                        <p className="text-stone-600">
                          Next steps: {obs.nextSteps}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {!isGuardian && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <form
                      onSubmit={handleAddIlp}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-stone-900">
                          Individual Learning Plan (APDR)
                        </h3>
                        <button
                          type="button"
                          onClick={handleGenerateAiSencoDraft}
                          disabled={isGeneratingAiSenco}
                          className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-[11px] font-semibold"
                        >
                          {isGeneratingAiSenco
                            ? "Drafting..."
                            : "AI SENCO Co-Pilot Draft"}
                        </button>
                      </div>

                      {aiSencoDraft && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs space-y-1.5">
                          <p className="font-bold text-indigo-950">
                            Draft for {aiSencoDraft.childLabel}
                          </p>
                          <p className="text-indigo-900">
                            Target: {aiSencoDraft.targets}
                          </p>
                          <button
                            type="button"
                            onClick={handleApplyAiSencoDraft}
                            className="rounded-lg bg-indigo-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Apply Draft
                          </button>
                        </div>
                      )}

                      <select
                        value={ilpChildId}
                        onChange={(e) => setIlpChildId(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <select
                        value={ilpArea}
                        onChange={(e) => setIlpArea(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {SEND_AREAS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={ilpStrengths}
                        onChange={(e) => setIlpStrengths(e.target.value)}
                        placeholder="Strengths"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={ilpTargets}
                        onChange={(e) => setIlpTargets(e.target.value)}
                        placeholder="SMART targets"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={ilpStrategies}
                        onChange={(e) => setIlpStrategies(e.target.value)}
                        placeholder="Strategies"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={ilpProvision}
                        onChange={(e) => setIlpProvision(e.target.value)}
                        placeholder="Provision summary"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={ilpReviewOutcomeNote}
                        onChange={(e) =>
                          setIlpReviewOutcomeNote(e.target.value)
                        }
                        placeholder="Optional APDR review outcome / next step note"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                      >
                        Save ILP
                      </button>
                    </form>

                    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-stone-900">
                          Active ILPs (
                          {ilpPlans.filter((p) => !p.isArchived).length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowArchivedIlps((v) => !v)}
                          className="text-xs underline text-stone-600"
                        >
                          {showArchivedIlps
                            ? "Hide Archived"
                            : "Show Archived"}
                        </button>
                      </div>
                      {ilpPlans
                        .filter((p) =>
                          showArchivedIlps ? true : !p.isArchived
                        )
                        .map((plan) => {
                          const ch = childrenRoster.find(
                            (c) => c.id === plan.childId
                          );
                          return (
                            <div
                              key={plan.id}
                              className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <strong>
                                  {ch
                                    ? `${ch.firstName} ${ch.lastName}`
                                    : "Child"}{" "}
                                  · {plan.areaOfNeed}
                                </strong>
                                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold">
                                  Stage: {plan.apdrStage}
                                </span>
                              </div>
                              <p className="text-stone-700">{plan.targets}</p>
                              {plan.reviewOutcome && (
                                <p className="text-[11px] text-stone-600">
                                  Review note: {plan.reviewOutcome}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdvanceApdrStage(plan)}
                                  className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  Advance APDR
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleArchiveIlp(plan)}
                                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  {plan.isArchived ? "Unarchive" : "Archive"}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "provision_maps" && !isGuardian && !isBankCandidate && (
              <div className="space-y-6">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setProvisionSubTab("individual")}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      provisionSubTab === "individual"
                        ? "bg-stone-900 text-white"
                        : "bg-white border border-stone-200 text-stone-700"
                    }`}
                  >
                    Individual Child Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setProvisionSubTab("overview")}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      provisionSubTab === "overview"
                        ? "bg-stone-900 text-white"
                        : "bg-white border border-stone-200 text-stone-700"
                    }`}
                  >
                    Setting-Wide Overview &amp; Gaps
                  </button>
                </div>

                {provisionSubTab === "individual" ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <form
                      onSubmit={handleAddProvisionRecord}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                    >
                      <h2 className="text-sm font-bold text-stone-900">
                        Add Provision Intervention
                      </h2>
                      <select
                        value={provChildId}
                        onChange={(e) => setProvChildId(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.firstName} {c.lastName}
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={provAreaOfNeed}
                          onChange={(e) => setProvAreaOfNeed(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {SEND_AREAS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                        <select
                          value={provTier}
                          onChange={(e) => setProvTier(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {PROVISION_TIERS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        required
                        value={provDesc}
                        onChange={(e) => setProvDesc(e.target.value)}
                        placeholder="Intervention / support description"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={provFreq}
                          onChange={(e) => setProvFreq(e.target.value)}
                          placeholder="Frequency"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={provDuration}
                          onChange={(e) => setProvDuration(e.target.value)}
                          placeholder="Duration"
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={provCost}
                          onChange={(e) => setProvCost(e.target.value)}
                          placeholder={`Cost (${currency})`}
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                        <select
                          value={provImpact}
                          onChange={(e) => setProvImpact(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {IMPACT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={provImpactEvidence}
                        onChange={(e) => setProvImpactEvidence(e.target.value)}
                        placeholder="Evidence of impact"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2 text-xs"
                      >
                        Save Provision Record
                      </button>
                    </form>

                    <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                      <h2 className="text-sm font-bold text-stone-900">
                        Provision Records ({provisionRecords.length})
                      </h2>
                      {provisionRecords.map((rec) => {
                        const ch = childrenRoster.find(
                          (c) => c.id === rec.childId
                        );
                        return (
                          <div
                            key={rec.id}
                            className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <strong>
                                  {ch
                                    ? `${ch.firstName} ${ch.lastName}`
                                    : "Child"}
                                </strong>{" "}
                                · {rec.provisionTier} · {rec.areaOfNeed}
                              </div>
                              <select
                                value={rec.impactStatus}
                                onChange={(e) =>
                                  handleUpdateProvisionImpact(
                                    rec.id,
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-[11px]"
                              >
                                {IMPACT_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <p className="text-stone-700">
                              {rec.supportDescription} ({rec.frequency},{" "}
                              {rec.duration}) · {currency}
                              {Number(rec.costAmount || 0).toFixed(2)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                        <p className="text-[11px] text-stone-500 uppercase">
                          Total Provision Cost
                        </p>
                        <p className="text-xl font-bold text-stone-900">
                          {currency}
                          {settingWideProvisionSummary.totalCost.toFixed(2)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                        <p className="text-[11px] text-stone-500 uppercase">
                          Impact Effectiveness
                        </p>
                        <p className="text-xl font-bold text-emerald-900">
                          {settingWideProvisionSummary.effectivenessPct}%
                        </p>
                      </div>
                      <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                        <p className="text-[11px] text-stone-500 uppercase">
                          Uncovered SEND Areas
                        </p>
                        <p className="text-xl font-bold text-amber-900">
                          {settingWideProvisionSummary.uncoveredSendAreas.length}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-stone-900">
                        SENCO Gap Analysis
                      </p>
                      {settingWideProvisionSummary.uncoveredSendAreas.map(
                        (area) => (
                          <p key={area} className="text-amber-900">
                            • No provision logged yet for SEND area: {area}
                          </p>
                        )
                      )}
                      {settingWideProvisionSummary.ilpChildrenMissingProvision.map(
                        (c) => (
                          <p key={c.id} className="text-rose-800">
                            • Active ILP child missing provision record:{" "}
                            {c.firstName} {c.lastName}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "eypp_funding" && !isGuardian && !isBankCandidate && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-stone-900">
                    EYPP, DAF &amp; Inclusion Funding Summary
                  </h2>
                  <button
                    type="button"
                    onClick={handleExportFundingCsv}
                    className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Funding CSV
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Eligible Children
                    </p>
                    <p className="text-xl font-bold text-stone-900 mt-1">
                      {eyppSummary.eligibleChildrenCount}
                    </p>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      EYPP: {eyppSummary.eyppCount} · DAF: {eyppSummary.dafCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Total Funding Received
                    </p>
                    <p className="text-xl font-bold text-stone-900 mt-1">
                      {currency}
                      {eyppSummary.totalReceived.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Total Funding Spent
                    </p>
                    <p className="text-xl font-bold text-stone-900 mt-1">
                      {currency}
                      {eyppSummary.totalSpent.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase text-stone-500">
                      Remaining Balance
                    </p>
                    <p
                      className={`text-xl font-bold mt-1 ${
                        eyppSummary.remainingBalance < 0
                          ? "text-rose-700"
                          : "text-emerald-900"
                      }`}
                    >
                      {currency}
                      {eyppSummary.remainingBalance.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleAddEyppRecord}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <h2 className="text-sm font-bold text-stone-900">
                      Log EYPP / DAF / Inclusion Funding
                    </h2>

                    <select
                      value={eyppChildId || activeChildrenRoster[0]?.id || ""}
                      onChange={(e) => setEyppChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={eyppStream}
                        onChange={(e) => setEyppStream(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {FUNDING_STREAMS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <select
                        value={eyppEligibility}
                        onChange={(e) => setEyppEligibility(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      >
                        {ELIGIBILITY_STATUSES.map((el) => (
                          <option key={el} value={el}>
                            {el}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={eyppPeriod}
                        onChange={(e) => setEyppPeriod(e.target.value)}
                        placeholder="Funding period"
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <input
                        type="date"
                        value={eyppReviewDate}
                        onChange={(e) => setEyppReviewDate(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-stone-600 mb-1">
                          Received ({currency})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={eyppReceived}
                          onChange={(e) => setEyppReceived(e.target.value)}
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-stone-600 mb-1">
                          Spent ({currency})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={eyppSpent}
                          onChange={(e) => setEyppSpent(e.target.value)}
                          className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      value={eyppPlannedSpending}
                      onChange={(e) => setEyppPlannedSpending(e.target.value)}
                      placeholder="Planned spending"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={eyppPurchasedItems}
                      onChange={(e) => setEyppPurchasedItems(e.target.value)}
                      placeholder="Items / resources purchased"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={eyppIntendedOutcomes}
                      onChange={(e) => setEyppIntendedOutcomes(e.target.value)}
                      placeholder="Intended outcomes for child"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={eyppImpactEvidence}
                      onChange={(e) => setEyppImpactEvidence(e.target.value)}
                      placeholder="Impact evidence"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 text-xs"
                    >
                      Save Funding Record
                    </button>
                  </form>

                  <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-stone-900">
                        Funding Records ({filteredEyppRecords.length})
                      </h2>
                      <select
                        value={eyppFilterStream}
                        onChange={(e) => setEyppFilterStream(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                      >
                        <option value="ALL">All Streams</option>
                        {FUNDING_STREAMS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2.5">
                      {filteredEyppRecords.map((rec) => {
                        const ch = childrenRoster.find(
                          (c) => c.id === rec.childId
                        );
                        const remaining =
                          Number(rec.fundingReceived || 0) -
                          Number(rec.fundingSpent || 0);
                        return (
                          <div
                            key={rec.id}
                            className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <strong>
                                  {ch
                                    ? `${ch.firstName} ${ch.lastName}`
                                    : "Child"}
                                </strong>{" "}
                                ·{" "}
                                <span className="font-semibold text-emerald-900">
                                  {rec.fundingStream}
                                </span>{" "}
                                · {rec.eligibilityStatus} · {rec.fundingPeriod}
                              </div>
                              <span className="font-bold text-stone-900">
                                Remaining: {currency}
                                {remaining.toFixed(2)}
                              </span>
                            </div>
                            <p className="text-stone-700">
                              Received: {currency}
                              {Number(rec.fundingReceived || 0).toFixed(2)} ·
                              Spent: {currency}
                              {Number(rec.fundingSpent || 0).toFixed(2)}
                              {rec.reviewDate ? ` · Review: ${rec.reviewDate}` : ""}
                            </p>
                            {(rec.plannedSpending || rec.purchasedItems) && (
                              <p className="text-stone-600">
                                {rec.plannedSpending
                                  ? `Plan: ${rec.plannedSpending}`
                                  : ""}
                                {rec.plannedSpending && rec.purchasedItems
                                  ? " · "
                                  : ""}
                                {rec.purchasedItems
                                  ? `Items: ${rec.purchasedItems}`
                                  : ""}
                              </p>
                            )}
                            {(rec.intendedOutcomes || rec.impactEvidence) && (
                              <p className="text-stone-600">
                                {rec.intendedOutcomes
                                  ? `Outcomes: ${rec.intendedOutcomes}`
                                  : ""}
                                {rec.intendedOutcomes && rec.impactEvidence
                                  ? " · "
                                  : ""}
                                {rec.impactEvidence
                                  ? `Impact: ${rec.impactEvidence}`
                                  : ""}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "activity_library" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-stone-900">
                        Early Years Activity Library ({filteredActivities.length}{" "}
                        activities)
                      </h2>
                      <p className="text-xs text-stone-600">
                        Practical play ideas linked to EYFS / Birth to 5 Matters,
                        CoETL, SEND &amp; ILPs, Provision Maps, and home sharing.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActivitySeasonFilter("Activity of the Week");
                          setShowOnlyFavourites(false);
                          setActivityIlpFilterChildId("");
                        }}
                        className="rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 px-3 py-1.5 text-xs font-semibold"
                      >
                        Activity of the Week
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetId =
                            activityIlpFilterChildId ||
                            activeChildrenRoster[0]?.id ||
                            "";
                          setActivityIlpFilterChildId(targetId);
                          setActivitySeasonFilter("All Year");
                          setShowOnlyFavourites(false);
                        }}
                        className="rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 px-3 py-1.5 text-xs font-semibold"
                      >
                        Suggested for Child
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowOnlyFavourites((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          showOnlyFavourites
                            ? "bg-rose-600 text-white"
                            : "border border-stone-300 bg-white text-stone-800"
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" />
                        Favourites ({favouriteActivityIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setParentLibraryMode((v) => !v)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          parentLibraryMode
                            ? "bg-emerald-700 text-white"
                            : "border border-stone-300 bg-white text-stone-800"
                        }`}
                      >
                        {parentLibraryMode
                          ? "Parent Home View: ON"
                          : "Parent Home View"}
                      </button>
                      {!isGuardian && (
                        <button
                          type="button"
                          onClick={() => setShowNewActivityForm((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Setting Activity
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    <div className="lg:col-span-2 relative">
                      <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={activitySearch}
                        onChange={(e) => setActivitySearch(e.target.value)}
                        placeholder="Search activities, skills, tongs, water, stories..."
                        className="w-full rounded-xl border border-stone-300 pl-8 pr-3 py-2 text-xs"
                      />
                    </div>
                    <select
                      value={activityCategory}
                      onChange={(e) => setActivityCategory(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {ACTIVITY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      value={activityAgeFilter}
                      onChange={(e) => setActivityAgeFilter(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {ACTIVITY_AGE_RANGES.map((age) => (
                        <option key={age} value={age}>
                          {age}
                        </option>
                      ))}
                    </select>
                    <select
                      value={activitySeasonFilter}
                      onChange={(e) => setActivitySeasonFilter(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {ACTIVITY_SEASONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <select
                      value={activitySendFilter}
                      onChange={(e) => setActivitySendFilter(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="ALL">All SEND Areas</option>
                      {SEND_AREAS.map((sa) => (
                        <option key={sa} value={sa}>
                          {sa}
                        </option>
                      ))}
                    </select>
                    <select
                      value={activityCoetlFilter}
                      onChange={(e) => setActivityCoetlFilter(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="ALL">All CoETL Characteristics</option>
                      {COETL_GROUPS.map((cg) => (
                        <option key={cg} value={cg}>
                          {cg}
                        </option>
                      ))}
                    </select>
                    <select
                      value={activityLocationFilter}
                      onChange={(e) =>
                        setActivityLocationFilter(e.target.value)
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="ALL">
                        Setting, Home, Indoor &amp; Outdoor
                      </option>
                      <option value="Home">Home Activities</option>
                      <option value="Setting">Setting Activities</option>
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                    </select>
                    <div className="flex gap-2">
                      <select
                        value={activityCostFilter}
                        onChange={(e) => setActivityCostFilter(e.target.value)}
                        className="w-1/2 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="ALL">Any Cost</option>
                        <option value="Free / Low-Cost">Free / Low-Cost</option>
                        <option value="Setting Kit">Setting Kit</option>
                      </select>
                      <select
                        value={activityIlpFilterChildId}
                        onChange={(e) =>
                          setActivityIlpFilterChildId(e.target.value)
                        }
                        className="w-1/2 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="">All ILP Targets</option>
                        {activeChildrenRoster.map((c) => (
                          <option key={c.id} value={c.id}>
                            ILP: {c.firstName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {showNewActivityForm && !isGuardian && (
                    <form
                      onSubmit={handleCreateCustomActivity}
                      className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5"
                    >
                      <h3 className="text-xs font-bold text-stone-900 uppercase">
                        Contribute Custom Activity to Setting Library
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          value={newActTitle}
                          onChange={(e) => setNewActTitle(e.target.value)}
                          placeholder="Activity title"
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                        <select
                          value={newActCategory}
                          onChange={(e) => setNewActCategory(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {ACTIVITY_CATEGORIES.filter(
                            (c) => c !== "All Categories"
                          ).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={newActOtherAreas}
                          onChange={(e) => setNewActOtherAreas(e.target.value)}
                          placeholder="Other areas supported"
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        <select
                          value={newActAgeRange}
                          onChange={(e) => setNewActAgeRange(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                        >
                          {ACTIVITY_AGE_RANGES.filter(
                            (a) => a !== "All Ages"
                          ).map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                        <select
                          value={newActSettingHome}
                          onChange={(e) => setNewActSettingHome(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="Both Setting & Home">
                            Setting &amp; Home
                          </option>
                          <option value="Home Friendly">Home Friendly</option>
                          <option value="Setting Only">Setting Only</option>
                        </select>
                        <select
                          value={newActIndoorOutdoor}
                          onChange={(e) =>
                            setNewActIndoorOutdoor(e.target.value)
                          }
                          className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="Indoor & Outdoor">
                            Indoor &amp; Outdoor
                          </option>
                          <option value="Indoor">Indoor</option>
                          <option value="Outdoor">Outdoor</option>
                        </select>
                        <select
                          value={newActCostTier}
                          onChange={(e) => setNewActCostTier(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="Free / Low-Cost">
                            Free / Low-Cost
                          </option>
                          <option value="Setting Kit">Setting Kit</option>
                        </select>
                        <select
                          value={newActSeason}
                          onChange={(e) => setNewActSeason(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                        >
                          {ACTIVITY_SEASONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={newActResources}
                        onChange={(e) => setNewActResources(e.target.value)}
                        placeholder="Resources needed (comma-separated)"
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                      />
                      <textarea
                        rows={2}
                        required
                        value={newActHowToDoIt}
                        onChange={(e) => setNewActHowToDoIt(e.target.value)}
                        placeholder="How to do it..."
                        className="w-full rounded-xl border border-stone-300 bg-white p-2.5 text-xs"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newActSupports}
                          onChange={(e) => setNewActSupports(e.target.value)}
                          placeholder="What it supports (comma-separated)"
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={newActQuestions}
                          onChange={(e) => setNewActQuestions(e.target.value)}
                          placeholder="Questions to ask (separate with |)"
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          value={newActAdaptations}
                          onChange={(e) => setNewActAdaptations(e.target.value)}
                          placeholder="Adaptations & SEND adjustments..."
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={newActParentTip}
                          onChange={(e) => setNewActParentTip(e.target.value)}
                          placeholder="Parent home activity tip (optional)"
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                      >
                        Save Activity to Library
                      </button>
                    </form>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-2.5">
                    {filteredActivities.length === 0 ? (
                      <div className="rounded-2xl border border-stone-200 bg-white p-5 text-xs text-stone-600">
                        No activities match those filters yet.
                      </div>
                    ) : (
                      filteredActivities.map((act) => {
                        const isSelected = selectedActivity?.id === act.id;
                        const isFav = favouriteActivityIds.includes(act.id);
                        return (
                          <div
                            key={act.id}
                            onClick={() => setSelectedActivityId(act.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                setSelectedActivityId(act.id);
                              }
                            }}
                            className={`rounded-2xl border p-3.5 text-xs cursor-pointer transition space-y-1.5 ${
                              isSelected
                                ? "border-emerald-700 bg-emerald-50/40 shadow-sm"
                                : "border-stone-200 bg-white hover:bg-stone-50"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-stone-900">
                                  {act.title}
                                </p>
                                <p className="text-[11px] text-emerald-900 font-semibold">
                                  {act.primaryArea}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFavouriteActivity(act.id);
                                }}
                                aria-label="Toggle favourite"
                                className={`rounded-lg p-1 ${
                                  isFav ? "text-rose-600" : "text-stone-400"
                                }`}
                              >
                                <Heart
                                  className={`w-4 h-4 ${
                                    isFav ? "fill-rose-600" : ""
                                  }`}
                                />
                              </button>
                            </div>
                            <p className="text-[11px] text-stone-600">
                              {act.ageRange} · {act.settingOrHome} ·{" "}
                              {act.costTier}
                            </p>
                            {act.seasonTag && act.seasonTag !== "All Year" && (
                              <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[10px] font-bold">
                                {act.seasonTag}
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {selectedActivity && (
                    <div className="lg:col-span-2 space-y-4">
                      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                          <div>
                            <h3 className="text-base font-bold text-stone-900">
                              {selectedActivity.title}
                            </h3>
                            <p className="text-xs text-stone-600">
                              <strong>Area of development:</strong>{" "}
                              {selectedActivity.primaryArea}
                              {selectedActivity.otherAreas
                                ? ` · Other areas: ${selectedActivity.otherAreas}`
                                : ""}
                            </p>
                            <p className="text-xs text-stone-600 mt-0.5">
                              <strong>Age range:</strong>{" "}
                              {selectedActivity.ageRange} ·{" "}
                              <strong>Context:</strong>{" "}
                              {selectedActivity.settingOrHome} (
                              {selectedActivity.indoorOutdoor})
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleFavouriteActivity(
                                  selectedActivity.id
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  favouriteActivityIds.includes(
                                    selectedActivity.id
                                  )
                                    ? "fill-rose-600 text-rose-600"
                                    : ""
                                }`}
                              />
                              {favouriteActivityIds.includes(selectedActivity.id)
                                ? "Saved"
                                : "Favourite"}
                            </button>
                            {!isGuardian && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleShareActivityWithParents(
                                    selectedActivity
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                Share with Parents
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                            <p className="font-bold text-stone-900">
                              Resources needed
                            </p>
                            <ul className="list-disc pl-4 space-y-1 text-stone-700">
                              {(selectedActivity.resources || []).map(
                                (res, idx) => (
                                  <li key={idx}>{res}</li>
                                )
                              )}
                            </ul>
                          </div>

                          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                            <p className="font-bold text-stone-900">
                              What does it support?
                            </p>
                            <ul className="list-disc pl-4 space-y-1 text-stone-700">
                              {(selectedActivity.whatItSupports || []).map(
                                (sup, idx) => (
                                  <li key={idx}>{sup}</li>
                                )
                              )}
                            </ul>
                          </div>
                        </div>

                        <div className="text-xs space-y-1">
                          <p className="font-bold text-stone-900">
                            How to do it
                          </p>
                          <p className="text-stone-700 leading-relaxed">
                            {selectedActivity.howToDoIt}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                            <p className="font-bold text-stone-900">
                              Questions practitioners can ask
                            </p>
                            <ul className="list-disc pl-4 space-y-1 text-stone-700">
                              {(selectedActivity.questionsToAsk || []).map(
                                (qStr, idx) => (
                                  <li key={idx}>{qStr}</li>
                                )
                              )}
                            </ul>
                          </div>

                          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5">
                            <p className="font-bold text-stone-900">
                              Adaptations
                            </p>
                            <p className="text-stone-700 leading-relaxed">
                              {selectedActivity.adaptations}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
                          <div>
                            <strong>Links to learning:</strong>{" "}
                            {(selectedActivity.frameworkLinks || []).join(" · ")}
                          </div>
                          {selectedActivity.parentHomeTip && (
                            <p className="text-stone-700">
                              <strong>At home:</strong>{" "}
                              {selectedActivity.parentHomeTip}
                            </p>
                          )}
                        </div>
                      </div>

                      {!isGuardian && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <form
                            onSubmit={(e) =>
                              handleLinkActivityToChildPlan(e, selectedActivity)
                            }
                            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2.5 text-xs"
                          >
                            <h4 className="font-bold text-stone-900">
                              Link Activity to Provision Map or ILP
                            </h4>
                            <select
                              value={linkChildId}
                              onChange={(e) => setLinkChildId(e.target.value)}
                              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                            >
                              {activeChildrenRoster.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.firstName} {c.lastName}
                                </option>
                              ))}
                            </select>
                            <select
                              value={linkTargetMode}
                              onChange={(e) =>
                                setLinkTargetMode(e.target.value)
                              }
                              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                            >
                              <option value="provision">
                                Add to Child Provision Map
                              </option>
                              <option value="ilp">
                                Add to Individual Learning Plan (ILP)
                              </option>
                            </select>
                            {linkTargetMode === "provision" ? (
                              <div className="grid grid-cols-3 gap-2">
                                <select
                                  value={linkTier}
                                  onChange={(e) => setLinkTier(e.target.value)}
                                  className="rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs"
                                >
                                  {PROVISION_TIERS.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={linkFrequency}
                                  onChange={(e) =>
                                    setLinkFrequency(e.target.value)
                                  }
                                  placeholder="Frequency"
                                  className="rounded-xl border border-stone-300 px-2 py-2 text-xs"
                                />
                                <input
                                  type="text"
                                  value={linkDuration}
                                  onChange={(e) =>
                                    setLinkDuration(e.target.value)
                                  }
                                  placeholder="Duration"
                                  className="rounded-xl border border-stone-300 px-2 py-2 text-xs"
                                />
                              </div>
                            ) : (
                              <input
                                type="text"
                                value={linkIlpTargetText}
                                onChange={(e) =>
                                  setLinkIlpTargetText(e.target.value)
                                }
                                placeholder="Optional custom ILP target..."
                                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                              />
                            )}
                            <button
                              type="submit"
                              className="w-full rounded-xl bg-stone-900 text-white font-semibold py-2 text-xs"
                            >
                              Add to Child Plan
                            </button>
                          </form>

                          <form
                            onSubmit={(e) =>
                              handleLogActivityCompletion(e, selectedActivity)
                            }
                            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2.5 text-xs"
                          >
                            <h4 className="font-bold text-stone-900">
                              Record Completed Session &amp; Progress
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={sessionChildId}
                                onChange={(e) =>
                                  setSessionChildId(e.target.value)
                                }
                                className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                              >
                                {activeChildrenRoster.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.firstName} {c.lastName}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="date"
                                value={sessionDate}
                                onChange={(e) => setSessionDate(e.target.value)}
                                className="rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                              />
                            </div>
                            <textarea
                              rows={2}
                              required
                              value={sessionOutcomeNote}
                              onChange={(e) =>
                                setSessionOutcomeNote(e.target.value)
                              }
                              placeholder="Observation showing whether it helped..."
                              className="w-full rounded-xl border border-stone-300 p-2 text-xs"
                            />
                            <label className="flex items-center gap-2 text-[11px] text-stone-700">
                              <input
                                type="checkbox"
                                checked={sessionSharedWithParent}
                                onChange={(e) =>
                                  setSessionSharedWithParent(e.target.checked)
                                }
                              />
                              Share home idea with parent portal
                            </label>
                            <button
                              type="submit"
                              className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2 text-xs"
                            >
                              Log Session &amp; Observation
                            </button>
                            {ilpPlans.some(
                              (p) =>
                                p.childId === sessionChildId && !p.isArchived
                            ) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickAdvanceChildIlpFromActivity(
                                    sessionChildId
                                  )
                                }
                                className="w-full rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-950 font-semibold py-1.5 text-[11px]"
                              >
                                Advance Linked ILP APDR Stage
                              </button>
                            )}
                          </form>
                        </div>
                      )}

                      <form
                        onSubmit={(e) =>
                          handleSubmitParentActivityFeedback(e, selectedActivity)
                        }
                        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2.5 text-xs"
                      >
                        <h4 className="font-bold text-stone-900">
                          Parent Home Feedback &amp; Photo/Observation Note
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={parentFeedbackChildId}
                            onChange={(e) =>
                              setParentFeedbackChildId(e.target.value)
                            }
                            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                          >
                            {visibleChildrenRoster.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.firstName} {c.lastName}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            required
                            value={parentFeedbackNote}
                            onChange={(e) =>
                              setParentFeedbackNote(e.target.value)
                            }
                            placeholder="How did your child engage at home?"
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={parentFeedbackPhotoRef}
                            onChange={(e) =>
                              setParentFeedbackPhotoRef(e.target.value)
                            }
                            placeholder="Photo / video label (optional)"
                            className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="rounded-xl bg-stone-900 text-white font-semibold px-4 py-2 text-xs"
                        >
                          Send Home Feedback
                        </button>
                      </form>

                      {activityCompletions.length > 0 && (
                        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-2 text-xs">
                          <h4 className="font-bold text-stone-900">
                            Recorded Activity Sessions ({activityCompletions.length}
                            )
                          </h4>
                          {activityCompletions.map((comp) => {
                            const ch = childrenRoster.find(
                              (c) => c.id === comp.childId
                            );
                            return (
                              <div
                                key={comp.id}
                                className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                              >
                                <strong>{comp.activityTitle}</strong> ·{" "}
                                {ch
                                  ? `${ch.firstName} ${ch.lastName}`
                                  : "Child"}{" "}
                                ({comp.completedDate}) — {comp.outcomeNote}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {!isGuardian && (
                        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-bold text-stone-900">
                              Printable Child SEND &amp; Play Pack
                            </p>
                            <p className="text-[11px] text-stone-600">
                              Combines One Page Profile, active ILPs, Provision
                              Map, and recorded sessions.
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={
                                sendPackChildId ||
                                activeChildrenRoster[0]?.id ||
                                ""
                              }
                              onChange={(e) =>
                                setSendPackChildId(e.target.value)
                              }
                              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                            >
                              {activeChildrenRoster.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.firstName} {c.lastName}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={handlePrintChildSendPack}
                              className="rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
                            >
                              Print SEND Pack
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "one_page_profiles" && !isBankCandidate && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={(e) => handleSaveOnePageProfile(e, false)}
                  className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-stone-900">
                      One Page Profile (All About Me)
                    </h2>
                    <select
                      value={oppChildId || activeChildrenRoster[0]?.id || ""}
                      onChange={(e) => {
                        setOppChildId(e.target.value);
                        setViewingOppVersionId(null);
                      }}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    >
                      {visibleChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={oppPreferredName}
                      onChange={(e) => setOppPreferredName(e.target.value)}
                      placeholder="Preferred name / nickname"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={oppPhotoLabel}
                      onChange={(e) => setOppPhotoLabel(e.target.value)}
                      placeholder="Photo / avatar label"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={oppAdmired}
                    onChange={(e) => setOppAdmired(e.target.value)}
                    placeholder="What people like & admire about me..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={oppImportant}
                    onChange={(e) => setOppImportant(e.target.value)}
                    placeholder="What is important to me..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={oppCommunicate}
                    onChange={(e) => setOppCommunicate(e.target.value)}
                    placeholder="How I communicate..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={oppSupport}
                    onChange={(e) => setOppSupport(e.target.value)}
                    placeholder="How best to support me..."
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={oppDifficult}
                      onChange={(e) => setOppDifficult(e.target.value)}
                      placeholder="Things I may find difficult"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={oppCalming}
                      onChange={(e) => setOppCalming(e.target.value)}
                      placeholder="What helps when upset / overwhelmed"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={oppFamilyViews}
                    onChange={(e) => setOppFamilyViews(e.target.value)}
                    placeholder="My views & my family's views"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Save Profile
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleSaveOnePageProfile(e, true)}
                      className="rounded-xl bg-stone-900 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Save New Version
                    </button>
                    {displayedOppProfile && (
                      <button
                        type="button"
                        onClick={() =>
                          handlePrintOnePageProfile(
                            displayedOppProfile,
                            selectedOppChild
                          )
                        }
                        className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold"
                      >
                        Print / Export PDF
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Retained Version History ({oppVersionsForChild.length})
                  </h3>
                  {oppVersionsForChild.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setViewingOppVersionId(v.id)}
                      className={`w-full text-left rounded-xl border p-3 text-xs ${
                        displayedOppProfile?.id === v.id
                          ? "border-emerald-600 bg-emerald-50/50"
                          : "border-stone-200 bg-stone-50"
                      }`}
                    >
                      <p className="font-bold text-stone-900">
                        Version {v.versionNumber} · {v.createdAt}
                      </p>
                      <p className="text-stone-600">By {v.updatedBy}</p>
                    </button>
                  ))}
                  {displayedOppProfile && (
                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1">
                      <p className="font-bold text-stone-900">
                        Preview (v{displayedOppProfile.versionNumber})
                      </p>
                      <p>{displayedOppProfile.admiredQualities}</p>
                      <p>{displayedOppProfile.howBestToSupport}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "family" && !isBankCandidate && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <h2 className="text-sm font-bold text-stone-900">
                      Invoices ({invoices.length})
                    </h2>
                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex items-center justify-between"
                      >
                        <div>
                          <strong>{inv.invoiceNumber}</strong> ·{" "}
                          {inv.familyLabel} · Net Due: {currency}
                          {Number(inv.netDue).toFixed(2)} ({inv.status})
                        </div>
                        {inv.status !== "Paid" && (
                          <button
                            type="button"
                            onClick={() => handleMarkInvoicePaid(inv.id)}
                            className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Mark Paid ✓
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleRequestExtraSession}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <h3 className="text-sm font-bold text-stone-900">
                      Extra Session Request
                    </h3>
                    <select
                      value={reqChildId}
                      onChange={(e) => setReqChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {visibleChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={reqSessionText}
                      onChange={(e) => setReqSessionText(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={reqFee}
                      onChange={(e) => setReqFee(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-stone-900 text-white font-semibold px-4 py-2 text-xs"
                    >
                      Request Session
                    </button>
                    {extraRequests.map((ex) => (
                      <div
                        key={ex.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs flex items-center justify-between"
                      >
                        <span>
                          {ex.requestedSession} ({currency}
                          {ex.fee.toFixed(2)}) · {ex.status}
                        </span>
                        {isManagerOrDsl && ex.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateExtraSessionStatus(
                                ex.id,
                                "Approved & Billed"
                              )
                            }
                            className="rounded-lg bg-emerald-700 text-white px-2 py-0.5 text-[10px] font-semibold"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    ))}

                    {pendingInvoiceDraft && isManagerOrDsl && (
                      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong>Approved Session Invoice Prompt:</strong>{" "}
                          {pendingInvoiceDraft.familyLabel} —{" "}
                          {pendingInvoiceDraft.sessionLabel} ({currency}
                          {Number(pendingInvoiceDraft.netDue).toFixed(2)})
                        </span>
                        <button
                          type="button"
                          onClick={handleCreateInvoiceFromApprovedSession}
                          className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Add to Invoices
                        </button>
                      </div>
                    )}
                  </form>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <h2 className="text-sm font-bold text-stone-900">
                      Direct Messages ({messages.length})
                    </h2>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs"
                        >
                          <strong>{m.senderName}</strong> ({m.createdAt}):{" "}
                          {m.text}
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={newMessageText}
                        onChange={(e) => setNewMessageText(e.target.value)}
                        placeholder="Write a message or reply..."
                        className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-700 text-white font-semibold px-4 py-2 text-xs"
                      >
                        Send
                      </button>
                    </form>
                  </div>

                  {!isGuardian && (
                    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                      <h3 className="text-sm font-bold text-stone-900">
                        Friday Family Digest
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={digestChildId}
                          onChange={(e) => setDigestChildId(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          {activeChildrenRoster.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.firstName} {c.lastName}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={digestLanguage}
                          onChange={(e) => setDigestLanguage(e.target.value)}
                          className="rounded-xl border border-stone-300 px-3 py-2 text-xs w-28"
                        />
                        <button
                          type="button"
                          onClick={handleGenerateFridayDigest}
                          className="rounded-xl bg-stone-900 text-white font-semibold px-3 py-2 text-xs"
                        >
                          Generate
                        </button>
                      </div>
                      {generatedDigest && (
                        <p className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-800">
                          {generatedDigest}
                        </p>
                      )}
                    </div>
                  )}

                  {!isGuardian && (
                    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                      <h3 className="text-sm font-bold text-stone-900">
                        2-Year Progress Check &amp; School Transition Summary
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={summaryReportType}
                          onChange={(e) => setSummaryReportType(e.target.value)}
                          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                        >
                          <option value="two_year">
                            EYFS Progress Check at Age 2
                          </option>
                          <option value="school_transition">
                            Transition to School Summary
                          </option>
                        </select>
                        <button
                          type="button"
                          onClick={handleGenerateProgressSummary}
                          className="rounded-xl bg-emerald-700 text-white font-semibold px-3 py-2 text-xs"
                        >
                          Build Summary
                        </button>
                      </div>
                      {generatedSummaryText && (
                        <p className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-800">
                          {generatedSummaryText}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "scr" && !isGuardian && !isBankCandidate && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleAddScrEntry}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                >
                  <h2 className="text-sm font-bold text-stone-900">
                    Single Central Record (SCR) Entry
                  </h2>
                  <input
                    type="text"
                    required
                    value={scrStaffName}
                    onChange={(e) => setScrStaffName(e.target.value)}
                    placeholder="Staff full name"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={scrStaffRole}
                    onChange={(e) => setScrStaffRole(e.target.value)}
                    placeholder="Role"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={scrVettingRef}
                    onChange={(e) => setScrVettingRef(e.target.value)}
                    placeholder="DBS / PVG / Garda vetting ref"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={scrPfaExpiry}
                      onChange={(e) => setScrPfaExpiry(e.target.value)}
                      placeholder="PFA expiry"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={scrSgExpiry}
                      onChange={(e) => setScrSgExpiry(e.target.value)}
                      placeholder="Safeguarding expiry"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2 text-xs"
                  >
                    Add SCR Entry
                  </button>
                </form>

                <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-stone-900">
                      Vetted Staff Register ({scrEntries.length})
                    </h2>
                    <button
                      type="button"
                      onClick={handleExportScrCsv}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export SCR CSV
                    </button>
                  </div>
                  {scrEntries.map((s) => {
                    const pfaBadge = getExpiryBadge(s.pfaExpiry);
                    const sgBadge = getExpiryBadge(s.sgExpiry);
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <strong>{s.staffName}</strong> · {s.staffRole} · Ref:{" "}
                          {s.vettingRef}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pfaBadge.tone}`}
                          >
                            PFA: {pfaBadge.label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${sgBadge.tone}`}
                          >
                            SG: {sgBadge.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "audit" && !isGuardian && !isBankCandidate && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-stone-900">
                    Immutable Audit Trail &amp; Inspection Export (
                    {auditLogs.length})
                  </h2>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      placeholder="Filter audit logs..."
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleExportInspectionJson}
                      className="inline-flex items-center gap-1 rounded-xl bg-stone-900 text-white px-3 py-1.5 text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export JSON
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {auditLogs
                    .filter((a) =>
                      !auditSearch.trim()
                        ? true
                        : `${a.category} ${a.actionDescription} ${a.actorName}`
                            .toLowerCase()
                            .includes(auditSearch.toLowerCase())
                    )
                    .map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <strong>{log.category}</strong> ·{" "}
                          {log.actionDescription} ·{" "}
                          <span className="text-stone-600">
                            {log.actorName} ({log.createdAt})
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-stone-500">
                          {log.integrityHash}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {activeTab === "safeguarding" &&
              isManagerOrDsl &&
              !isGuardian &&
              !isBankCandidate && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={handleAddSafeguardingRecord}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <h2 className="text-sm font-bold text-stone-900">
                      Restricted DSL Chronology Entry
                    </h2>
                    <input
                      type="text"
                      required
                      value={sgInitials}
                      onChange={(e) => setSgInitials(e.target.value)}
                      placeholder="Child initials (e.g. A.P.)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={sgZone}
                      onChange={(e) => setSgZone(e.target.value)}
                      placeholder="Observation / anatomical zone"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <textarea
                      rows={3}
                      required
                      value={sgNote}
                      onChange={(e) => setSgNote(e.target.value)}
                      placeholder="Chronology note..."
                      className="w-full rounded-xl border border-stone-300 p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-rose-800 text-white font-semibold py-2 text-xs"
                    >
                      Save DSL Note
                    </button>
                  </form>

                  <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5">
                    <h2 className="text-sm font-bold text-stone-900">
                      DSL Chronology Vault ({safeguardingRecords.length})
                    </h2>
                    {safeguardingRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between">
                          <strong>
                            {rec.childInitials} · {rec.anatomicalZone}
                          </strong>
                          <span className="text-stone-500">
                            {rec.createdAt}
                          </span>
                        </div>
                        <p className="text-stone-700">{rec.chronologyNote}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {activeTab === "bank_shifts" && !isGuardian && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {isManagerOrDsl && (
                  <form
                    onSubmit={handleAddBankShift}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <h2 className="text-sm font-bold text-stone-900">
                      Post Bank Cover Shift
                    </h2>
                    <input
                      type="text"
                      required
                      value={bankRoomName}
                      onChange={(e) => setBankRoomName(e.target.value)}
                      placeholder="Room name"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={bankShiftWindow}
                      onChange={(e) => setBankShiftWindow(e.target.value)}
                      placeholder="Shift window (e.g. 08:30–13:00)"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={bankHourlyRate}
                      onChange={(e) => setBankHourlyRate(e.target.value)}
                      placeholder={`Hourly rate (${currency})`}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-700 text-white font-semibold py-2 text-xs"
                    >
                      Post Shift
                    </button>
                  </form>
                )}

                <div
                  className={`${
                    isManagerOrDsl ? "lg:col-span-2" : "lg:col-span-3"
                  } rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3`}
                >
                  <h2 className="text-sm font-bold text-stone-900">
                    Bank Cover Shifts ({bankShifts.length})
                  </h2>
                  {bankShifts.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      No bank cover shifts posted for this setting yet.
                    </p>
                  ) : (
                    bankShifts.map((bs) => (
                      <div
                        key={bs.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          <strong>{bs.roomName}</strong> · {bs.shiftWindow} ·{" "}
                          {currency}
                          {Number(bs.hourlyRate || 0).toFixed(2)}/hr ·{" "}
                          <strong>{bs.status}</strong>
                        </span>
                        {bs.status === "Open" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateBankShiftStatus(
                                bs.id,
                                isBankCandidate ? "Accepted" : "Filled"
                              )
                            }
                            className="rounded-lg bg-stone-900 text-white px-2.5 py-1 text-[11px] font-semibold"
                          >
                            {isBankCandidate ? "Accept Shift" : "Mark Filled"}
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "site_owner" && isSiteOwner && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-stone-900">
                  Site Owner — User Profiles
                </h2>
                <div className="space-y-2 text-xs">
                  {allProfiles.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>
                        <strong>{p.full_name}</strong> ({p.email})
                      </span>
                      <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold">
                        {formatRoleLabel(p.role)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
