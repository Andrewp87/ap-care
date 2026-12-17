import React, { useEffect, useMemo, useState } from "react";

// ============================================================================
// AP Care — Stage 5 Complete (Floor Dashboard, Safer Sleep & Fire Roll Call)
// ============================================================================

const LANGUAGES = [
  { code: "en", label: "English (UK)", dir: "ltr" },
  { code: "pl", label: "Polski", dir: "ltr" },
  { code: "ur", label: "اردو", dir: "rtl" },
  { code: "cy", label: "Cymraeg", dir: "ltr" },
  { code: "ro", label: "Română", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
];

const TRANSLATIONS = {
  en: {
    floor: "Floor",
    itmp: "Learning & observations",
    health: "Sleep, health & medicines",
    send: "SEND support",
    family: "Families & billing",
    dsl: "Safeguarding & staff",
    parentPortal: "Parent Portal",
    staffView: "Staff View",
    lock: "Lock",
    dbLive: "DB Live · Sync",
    syncDb: "Sync DB",
    syncing: "Syncing...",
    fireRegisterTitle: "Rooms and register",
    fireRegisterSub: "Click any child's name to open their profile and learning summary.",
    enrolChildBtn: "+ Enrol child",
    cancelBtn: "Cancel",
    signInBtn: "Sign in",
    signOutPinBtn: "Sign out",
    ratioLabel: "Ratio",
    allergyPrefix: "Allergy",
    guardianLabel: "Guardian",
    inSincePrefix: "In since",
    itmpHeading: "In-the-Moment Planning (ITMP)",
    itmpSub: "Notice, Recognise, Respond & Reflect for every child.",
    saveItmpBtn: "Save observation",
    itmpJourneyHeading: "Continuous learning journey",
    itmpJourneySub: "Everyday observations that connect directly into APDR support plans.",
    allChildrenOption: "All children",
    flaggedOnlyLabel: "Flagged only",
    saferSleep: "Safer sleep",
    startSleep: "Start sleep session",
    asleepSincePrefix: "Asleep since",
    lastCheckPrefix: "Last check",
    log10mCheckBtn: "Log check",
    wakeUpBtn: "Wake up",
    medication: "Medicines & MAR",
    accidents: "Accidents & first aid",
    logAccident: "Record accident",
    apdrCyclesTitle: "Assess–Plan–Do–Review (APDR) cycles",
    apdrCyclesSub: "Graduated SEND support linked to everyday observations.",
    stageAssess: "Assess",
    stagePlan: "Plan",
    stageDo: "Do",
    stageReview: "Review",
    familiesFeedTitle: "Family messages",
    invoicesTitle: "Funded & private invoices",
    scrTitle: "Staff vetting & training",
    auditTrailTitle: "Audit trail",
    homeVoiceTitle: "Share a home update",
    homeVoiceSub: "Tell your child's key person about new words, interests, or routines at home.",
    shareHomeBtn: "Share with key person",
  },
  pl: {
    floor: "Sale i proporcje",
    itmp: "Nauka i obserwacje",
    health: "Sen, zdrowie i leki",
    send: "Wsparcie SEND",
    family: "Rodziny i opłaty",
    dsl: "Ochrona i personel",
    parentPortal: "Portal rodzica",
    staffView: "Widok personelu",
    lock: "Zablokuj",
    dbLive: "Baza aktywna · Synchronizuj",
    syncDb: "Synchronizuj",
    syncing: "Synchronizacja...",
    fireRegisterTitle: "Sale i rejestr obecności",
    fireRegisterSub: "Kliknij imię dziecka, aby otworzyć jego profil.",
    enrolChildBtn: "+ Zapisz dziecko",
    cancelBtn: "Anuluj",
    signInBtn: "Wejście",
    signOutPinBtn: "Wyjście",
    ratioLabel: "Proporcja",
    allergyPrefix: "Alergia",
    guardianLabel: "Opiekun",
    inSincePrefix: "Obecne od",
    itmpHeading: "Obserwacje w trakcie zabawy (ITMP)",
    itmpSub: "Zauważ, Rozpoznaj, Zareaguj i Przemyśl.",
    saveItmpBtn: "Zapisz obserwację",
    itmpJourneyHeading: "Dziennik rozwoju",
    itmpJourneySub: "Codzienne obserwacje połączone z planami wsparcia.",
    allChildrenOption: "Wszystkie dzieci",
    flaggedOnlyLabel: "Tylko oznaczone",
    saferSleep: "Bezpieczny sen",
    startSleep: "Rozpocznij sen",
    asleepSincePrefix: "Śpi od",
    lastCheckPrefix: "Ostatnia kontrola",
    log10mCheckBtn: "Zapisz kontrolę",
    wakeUpBtn: "Obudziło się",
    medication: "Leki i zgody",
    accidents: "Wypadki i pierwsza pomoc",
    logAccident: "Zapisz wypadek",
    apdrCyclesTitle: "Cykle wsparcia APDR",
    apdrCyclesSub: "Stopniowe wsparcie SEND połączone z obserwacjami.",
    stageAssess: "Ocena",
    stagePlan: "Plan",
    stageDo: "Działanie",
    stageReview: "Przegląd",
    familiesFeedTitle: "Wiadomości dla rodzin",
    invoicesTitle: "Faktury i godziny finansowane",
    scrTitle: "Weryfikacja personelu",
    auditTrailTitle: "Dziennik audytu",
    homeVoiceTitle: "Podziel się wiadomością z domu",
    homeVoiceSub: "Napisz o nowych słowach, zainteresowaniach lub rutynie w domu.",
    shareHomeBtn: "Wyślij do opiekuna",
  },
  ur: {
    floor: "کمرے اور حاضری",
    itmp: "سیکھنا اور مشاہدات",
    health: "نیند، صحت اور ادویات",
    send: "SEND سپورٹ",
    family: "والدین اور بلنگ",
    dsl: "تحفظ اور عملہ",
    parentPortal: "والدین پورٹل",
    staffView: "عملہ ویو",
    lock: "لاک کریں",
    dbLive: "ڈیٹا بیس لائیو · سنک",
    syncDb: "سنک کریں",
    syncing: "سنک ہو رہا ہے...",
    fireRegisterTitle: "کمرے اور حاضری رجسٹر",
    fireRegisterSub: "بچے کا پروفائل کھولنے کے لیے نام پر کلک کریں۔",
    enrolChildBtn: "+ بچہ شامل کریں",
    cancelBtn: "منسوخ کریں",
    signInBtn: "حاضری لگائیں",
    signOutPinBtn: "رخصت کریں",
    ratioLabel: "تناسب",
    allergyPrefix: "الرجی",
    guardianLabel: "سرپرست",
    inSincePrefix: "حاضر از",
    itmpHeading: "روزمرہ مشاہدات (ITMP)",
    itmpSub: "ہر بچے کے سیکھنے کے لمحات محفوظ کریں۔",
    saveItmpBtn: "مشاہدہ محفوظ کریں",
    itmpJourneyHeading: "سیکھنے کا سفر",
    itmpJourneySub: "روزمرہ مشاہدات اور سپورٹ پلانز۔",
    allChildrenOption: "تمام بچے",
    flaggedOnlyLabel: "صرف نشان زد",
    saferSleep: "محفوظ نیند",
    startSleep: "نیند شروع کریں",
    asleepSincePrefix: "سویا ہوا از",
    lastCheckPrefix: "آخری چیک",
    log10mCheckBtn: "چیک محفوظ کریں",
    wakeUpBtn: "جاگ گیا",
    medication: "ادویات اور اجازت",
    accidents: "حادثات اور ابتدائی طبی امداد",
    logAccident: "حادثہ محفوظ کریں",
    apdrCyclesTitle: "APDR سپورٹ سائیکلز",
    apdrCyclesSub: "مشاہدات سے منسلک سپورٹ پلانز۔",
    stageAssess: "جائزہ",
    stagePlan: "منصوبہ",
    stageDo: "عمل",
    stageReview: "نظرثانی",
    familiesFeedTitle: "والدین کے پیغامات",
    invoicesTitle: "فیس اور بل",
    scrTitle: "عملے کی جانچ اور تربیت",
    auditTrailTitle: "آڈٹ ریکارڈ",
    homeVoiceTitle: "گھر سے اپ ڈیٹ شیئر کریں",
    homeVoiceSub: "بچے کی نئی باتیں اور دلچسپیاں نرسری کے ساتھ شیئر کریں۔",
    shareHomeBtn: "نرسری کو بھیجیں",
  },
  cy: {
    floor: "Ystafelloedd a chymarebau",
    itmp: "Dysgu ac arsylwadau",
    health: "Cwsg, iechyd a meddyginiaeth",
    send: "Cymorth SEND",
    family: "Teuluoedd a bilio",
    dsl: "Diogelu a staff",
    parentPortal: "Porth Rhieni",
    staffView: "Golwg Staff",
    lock: "Cloi",
    dbLive: "Cronfa Ddata · Cysoni",
    syncDb: "Cysoni",
    syncing: "Yn cysoni...",
    fireRegisterTitle: "Ystafelloedd a chofrestr",
    fireRegisterSub: "Cliciwch enw plentyn i agor ei broffil.",
    enrolChildBtn: "+ Cofrestru plentyn",
    cancelBtn: "Canslo",
    signInBtn: "Mewngofnodi",
    signOutPinBtn: "Allgofnodi",
    ratioLabel: "Cymhareb",
    allergyPrefix: "Alergedd",
    guardianLabel: "Gwarcheidwad",
    inSincePrefix: "Yma ers",
    itmpHeading: "Cynllunio yn y Foment (ITMP)",
    itmpSub: "Sylwi, Adnabod, Ymateb a Myfyrio.",
    saveItmpBtn: "Cadw arsylwad",
    itmpJourneyHeading: "Taith ddysgu barhaus",
    itmpJourneySub: "Arsylwadau dyddiol wedi'u cysylltu â chynlluniau cymorth.",
    allChildrenOption: "Pob plentyn",
    flaggedOnlyLabel: "Wedi'u fflagio yn unig",
    saferSleep: "Cwsg mwy diogel",
    startSleep: "Dechrau sesiwn cwsg",
    asleepSincePrefix: "Yn cysgu ers",
    lastCheckPrefix: "Gwiriad diwethaf",
    log10mCheckBtn: "Cofnodi gwiriad",
    wakeUpBtn: "Deffro",
    medication: "Meddyginiaethau",
    accidents: "Damweiniau a chymorth cyntaf",
    logAccident: "Cofnodi damwain",
    apdrCyclesTitle: "Cylchoedd APDR",
    apdrCyclesSub: "Cymorth SEND cysylltiedig ag arsylwadau.",
    stageAssess: "Asesu",
    stagePlan: "Cynllunio",
    stageDo: "Gwneud",
    stageReview: "Adolygu",
    familiesFeedTitle: "Negeseuon teulu",
    invoicesTitle: "Anfonebau",
    scrTitle: "Gwiriadau staff",
    auditTrailTitle: "Llwybr archwilio",
    homeVoiceTitle: "Rhannu diweddariad o gartref",
    homeVoiceSub: "Rhannwch eiriau newydd, diddordebau neu arferion gartref.",
    shareHomeBtn: "Rhannu gyda'r feithrinfa",
  },
  ro: {
    floor: "Săli și proporții",
    itmp: "Învățare și observații",
    health: "Somn, sănătate și medicamente",
    send: "Suport SEND",
    family: "Familii și facturare",
    dsl: "Protecție și personal",
    parentPortal: "Portal Părinți",
    staffView: "Mod Personal",
    lock: "Blochează",
    dbLive: "Bază activă · Sincronizează",
    syncDb: "Sincronizează",
    syncing: "Se sincronizează...",
    fireRegisterTitle: "Săli și registru prezență",
    fireRegisterSub: "Faceți clic pe numele copilului pentru a deschide profilul.",
    enrolChildBtn: "+ Înscrie copil",
    cancelBtn: "Anulează",
    signInBtn: "Intrare",
    signOutPinBtn: "Ieșire",
    ratioLabel: "Proporție",
    allergyPrefix: "Alergie",
    guardianLabel: "Părinte / Tutore",
    inSincePrefix: "Prezent de la",
    itmpHeading: "Observații de moment (ITMP)",
    itmpSub: "Observă, Recunoaște, Răspunde și Reflectă.",
    saveItmpBtn: "Salvează observația",
    itmpJourneyHeading: "Parcurs continuu de învățare",
    itmpJourneySub: "Observații zilnice conectate la planurile APDR.",
    allChildrenOption: "Toți copiii",
    flaggedOnlyLabel: "Doar marcate",
    saferSleep: "Somn sigur",
    startSleep: "Începe somnul",
    asleepSincePrefix: "Doarme de la",
    lastCheckPrefix: "Ultima verificare",
    log10mCheckBtn: "Înregistrează verificarea",
    wakeUpBtn: "S-a trezit",
    medication: "Medicamente și consimțământ",
    accidents: "Accidente și prim ajutor",
    logAccident: "Înregistrează accident",
    apdrCyclesTitle: "Cicluri APDR",
    apdrCyclesSub: "Suport SEND conectat la observațiile zilnice.",
    stageAssess: "Evaluare",
    stagePlan: "Plan",
    stageDo: "Acțiune",
    stageReview: "Revizuire",
    familiesFeedTitle: "Mesaje familii",
    invoicesTitle: "Facturi",
    scrTitle: "Verificare personal",
    auditTrailTitle: "Jurnal de audit",
    homeVoiceTitle: "Trimite o noutate de acasă",
    homeVoiceSub: "Spuneți educatorului despre cuvinte noi sau interese de acasă.",
    shareHomeBtn: "Trimite către creșă",
  },
  es: {
    floor: "Aulas y ratios",
    itmp: "Aprendizaje y observaciones",
    health: "Sueño, salud y medicación",
    send: "Apoyo SEND",
    family: "Familias y facturación",
    dsl: "Protección y personal",
    parentPortal: "Portal de Familias",
    staffView: "Vista de Personal",
    lock: "Bloquear",
    dbLive: "Base activa · Sincronizar",
    syncDb: "Sincronizar",
    syncing: "Sincronizando...",
    fireRegisterTitle: "Aulas y registro diario",
    fireRegisterSub: "Haz clic en el nombre del niño para abrir su perfil.",
    enrolChildBtn: "+ Matricular niño",
    cancelBtn: "Cancelar",
    signInBtn: "Entrada",
    signOutPinBtn: "Salida",
    ratioLabel: "Ratio",
    allergyPrefix: "Alergia",
    guardianLabel: "Tutor",
    inSincePrefix: "Presente desde",
    itmpHeading: "Planificación en el momento (ITMP)",
    itmpSub: "Observa, Reconoce, Responde y Reflexiona.",
    saveItmpBtn: "Guardar observación",
    itmpJourneyHeading: "Diario de aprendizaje continuo",
    itmpJourneySub: "Observaciones diarias conectadas a los planes APDR.",
    allChildrenOption: "Todos los niños",
    flaggedOnlyLabel: "Solo marcados",
    saferSleep: "Sueño seguro",
    startSleep: "Iniciar sueño",
    asleepSincePrefix: "Durmiendo desde",
    lastCheckPrefix: "Última revisión",
    log10mCheckBtn: "Registrar revisión",
    wakeUpBtn: "Despertó",
    medication: "Medicación y consentimiento",
    accidents: "Accidentes y primeros auxilios",
    logAccident: "Registrar accidente",
    apdrCyclesTitle: "Ciclos APDR",
    apdrCyclesSub: "Apoyo SEND vinculado a observaciones diarias.",
    stageAssess: "Evaluar",
    stagePlan: "Planificar",
    stageDo: "Actuar",
    stageReview: "Revisar",
    familiesFeedTitle: "Mensajes a familias",
    invoicesTitle: "Facturas",
    scrTitle: "Personal y certificaciones",
    auditTrailTitle: "Registro de auditoría",
    homeVoiceTitle: "Compartir actualización desde casa",
    homeVoiceSub: "Comparte palabras nuevas, intereses o rutinas en casa.",
    shareHomeBtn: "Enviar al centro",
  },
};

const ALL_EYFS_AREAS = [
  "Communication & Language",
  "Personal, Social & Emotional Development",
  "Physical Development",
  "Literacy",
  "Mathematics",
  "Understanding the World",
  "Expressive Arts & Design",
];

const PARENT_VOICE_CATEGORIES = [
  "Home interests & play",
  "New words, gestures or communication",
  "Independence & routines",
  "What works well at home",
  "Questions or concerns",
];

const SLEEP_POSITIONS = ["Back", "Side", "Front – repositioned"];

const INITIAL_ROOMS = [
  { id: "room-babies", name: "Buttercups (Under 2s)", ageBand: "Under 2s", ratio: 3 },
  { id: "room-toddlers", name: "Acorns (Age 2)", ageBand: "2-year-olds", ratio: 5 },
  { id: "room-preschool", name: "Oaks (3–4s)", ageBand: "3–4s", ratio: 8 },
];

const INITIAL_CHILDREN = [
  {
    id: "c-1",
    firstName: "Arthur",
    lastName: "Pendleton",
    dob: "2024-01-01",
    roomId: "room-toddlers",
    checkedIn: true,
    checkedInAt: "08:15",
    allergies: "Dairy (Mild)",
    fundingCode: "50019283741",
    eypp: false,
    daf: false,
    expectedDays: ["Mon", "Tue", "Wed", "Thu"],
    guardianName: "Sarah Pendleton",
    guardianPhone: "07700 900123",
    emergencyContact: "David Pendleton (07700 900456)",
    authorisedCollectors: ["Sarah Pendleton", "David Pendleton"],
    collectionPin: "4829",
    archived: false,
  },
  {
    id: "c-2",
    firstName: "Maya",
    lastName: "Patel",
    dob: "2024-02-14",
    roomId: "room-toddlers",
    checkedIn: true,
    checkedInAt: "08:30",
    allergies: "None",
    fundingCode: "50019283992",
    eypp: false,
    daf: false,
    expectedDays: ["Mon", "Tue", "Wed"],
    guardianName: "Priya Patel",
    guardianPhone: "07700 900789",
    emergencyContact: "Rohan Patel (07700 900321)",
    authorisedCollectors: ["Priya Patel", "Rohan Patel"],
    collectionPin: "7391",
    archived: false,
  },
];

const INITIAL_SCR = [
  {
    id: "st-1",
    name: "Andrew Piper",
    role: "Site Owner & DSL",
    roomId: "room-toddlers",
    qualification: "Level 3 Early Years Educator",
    qualificationLevel: "Level 3",
    dateQualified: "2018-07-01",
    startDate: "2024-01-10",
    hasQtsEypsEyts: false,
    dbsRef: "DBS-0018492014",
    dbsCleared: true,
    pfaExpiry: "2028-06-15",
    sgExpiry: "2027-09-01",
    status: "Cleared",
  },
  {
    id: "st-2",
    name: "Hannah Clarke",
    role: "Early Years Teacher",
    roomId: null,
    qualification: "Early Years Teacher Status (EYTS)",
    qualificationLevel: "Level 6 (EYTS)",
    dateQualified: "2019-06-20",
    startDate: "2025-09-01",
    hasQtsEypsEyts: true,
    dbsRef: "DBS-0019482711",
    dbsCleared: true,
    pfaExpiry: "2028-09-01",
    sgExpiry: "2027-09-01",
    status: "Cleared",
  },
];

const INITIAL_CHILD_ATTENDANCE = [
  {
    id: "ca-1",
    childId: "c-1",
    roomId: "room-toddlers",
    signedInAt: new Date(new Date().setHours(8, 15, 0, 0)).toISOString(),
    signedOutAt: null,
    collectedBy: null,
  },
  {
    id: "ca-2",
    childId: "c-2",
    roomId: "room-toddlers",
    signedInAt: new Date(new Date().setHours(8, 30, 0, 0)).toISOString(),
    signedOutAt: null,
    collectedBy: null,
  },
];

const INITIAL_STAFF_ATTENDANCE = [
  {
    id: "sa-1",
    staffId: "st-1",
    roomId: "room-toddlers",
    signedInAt: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
    signedOutAt: null,
  },
];

const INITIAL_OBSERVATIONS = [
  {
    id: "obs-1",
    childId: "c-1",
    developmentalArea: "Communication & Language",
    notice:
      "Arthur pointed to the red digger and said 'big digger go' while playing in the sand tray.",
    recognise: "Combining 2–3 words purposefully during shared play.",
    respond: "Modelled expanded phrase: 'Yes, the big red digger is scooping sand!'",
    reflect: "Arthur repeated 'scooping sand' and smiled, inviting Maya to join.",
    flagForDiscussion: false,
    linkedIlpId: "ilp-1",
    practitioner: "Andrew Piper",
    createdAt: "2026-12-16",
  },
];

const INITIAL_ILPS = [
  {
    id: "ilp-1",
    childId: "c-1",
    cycleNumber: 1,
    areaOfNeed: "Communication and Interaction",
    apdrStage: "Do",
    reviewDate: "2027-01-15",
    assess: {
      summary:
        "Strong non-verbal engagement; building confidence combining 2–3 spoken words in small groups.",
    },
    plan: {
      targets: "Use 2–3 word phrases spontaneously during small-group play 3 times per week.",
    },
    doStage: {
      actions: "Daily 5-minute narrative play & visual choice boards during snack and sand play.",
    },
    review: {
      date: "",
      impact: "",
    },
  },
];

const INITIAL_MED_CONSENTS = [
  {
    id: "mc-1",
    childId: "c-1",
    medicineName: "Calpol Infant Suspension",
    authorisedDose: "5ml",
    reason: "Teething discomfort / mild fever",
    doseTimes: ["13:00"],
    frequency: "Once at lunchtime if required",
    signedByParent: "Sarah Pendleton",
    recordedAt: "2026-12-17",
  },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getSupabaseConfig() {
  let url = "";
  let anonKey = "";
  try {
    url = String(import.meta.env?.VITE_SUPABASE_URL || "").trim();
    anonKey = String(import.meta.env?.VITE_SUPABASE_ANON_KEY || "").trim();
  } catch {
    url = "";
    anonKey = "";
  }
  const isValidUrl =
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) &&
    (typeof window === "undefined" || !url.startsWith(window.location.origin));
  return {
    url: isValidUrl ? url : "",
    anonKey: isValidUrl && anonKey.length > 20 ? anonKey : "",
  };
}

function wipeBrowserStorage() {
  try {
    if (typeof window !== "undefined") {
      window.localStorage?.clear();
      window.sessionStorage?.clear();
    }
  } catch {
    // Ignore restricted iframe storage errors
  }
}

function simpleHash(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function formatUkDate(dateInput) {
  if (!dateInput) return "—";
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLondonDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatLondonTime(dateInput) {
  if (!dateInput) return "";
  if (/^\d{2}:\d{2}$/.test(String(dateInput))) return String(dateInput);
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function isTodayInLondon(isoString) {
  if (!isoString) return false;
  return getLondonDateKey(isoString) === getLondonDateKey(new Date());
}

function parseTimeToTodayDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const str = String(value).trim();
  const hhmm = str.match(/^(\d{1,2}):(\d{2})$/);
  if (hhmm) {
    const d = new Date();
    d.setHours(Number(hhmm[1]), Number(hhmm[2]), 0, 0);
    return d;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseDoseTimesInput(str) {
  if (!str) return [];
  return String(str)
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => /^\d{1,2}:\d{2}$/.test(s))
    .map((s) => {
      const [h, m] = s.split(":");
      return `${String(Number(h)).padStart(2, "0")}:${m}`;
    });
}

function calculateAgeInMonths(dob) {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 0;
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return Math.max(0, months);
}

function getChildStatutoryBand(dob, hasTeacherInRoom = false) {
  const months = calculateAgeInMonths(dob);
  if (months < 24) return { band: "under_2", label: "Under 2s", ratio: 3 };
  if (months < 36) return { band: "age_2", label: "2-year-olds", ratio: 5 };
  return {
    band: "age_3_plus",
    label: "3 and over",
    ratio: hasTeacherInRoom ? 13 : 8,
  };
}

function getRoomExpectedBand(room) {
  const text = `${room?.ageBand || ""} ${room?.name || ""}`.toLowerCase();
  if (text.includes("under 2") || text.includes("bab")) return "under_2";
  if (text.includes("2") && !text.includes("3") && !text.includes("4")) return "age_2";
  if (text.includes("3") || text.includes("4") || text.includes("pre") || text.includes("oak")) {
    return "age_3_plus";
  }
  if (Number(room?.ratio) <= 3) return "under_2";
  if (Number(room?.ratio) <= 5) return "age_2";
  return "age_3_plus";
}

function getRoomMismatchNote(child, room) {
  if (!child?.dob || !room) return "";
  const childBand = getChildStatutoryBand(child.dob).band;
  const roomBand = getRoomExpectedBand(room);
  if (childBand !== roomBand) {
    const bandLabel =
      childBand === "under_2"
        ? "Under 2s (1:3)"
        : childBand === "age_2"
        ? "2-year-olds (1:5)"
        : "3+ (1:8)";
    return `Age band ${bandLabel} – review room`;
  }
  const birth = new Date(child.dob);
  if (Number.isNaN(birth.getTime())) return "";
  const now = new Date();
  for (const milestone of [2, 3]) {
    const bday = new Date(birth.getFullYear() + milestone, birth.getMonth(), birth.getDate());
    const diffDays = Math.ceil((bday.getTime() - now.getTime()) / 86400000);
    if (diffDays >= 0 && diffDays <= 30) {
      const shortDate = bday.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      return `Turns ${milestone} on ${shortDate} – review room`;
    }
  }
  return "";
}

function getStaffRatioEligibility(staff) {
  const todayKey = getLondonDateKey(new Date());
  const pfaRaw = String(staff?.pfaExpiry || "").trim();
  const pfaDate = pfaRaw && pfaRaw !== "Active" ? new Date(pfaRaw) : null;
  const hasValidPfaDate = pfaDate && !Number.isNaN(pfaDate.getTime());
  const pfaExpired = hasValidPfaDate && getLondonDateKey(pfaDate) < todayKey;
  const hasActivePfa = (hasValidPfaDate && !pfaExpired) || pfaRaw === "Active";

  if (pfaExpired) {
    return {
      countsInRatio: false,
      reason: "PFA expired – excluded from ratio",
    };
  }

  const qualText = `${staff?.qualificationLevel || ""} ${staff?.qualification || ""}`.toLowerCase();
  const isLevel2Or3 = qualText.includes("level 2") || qualText.includes("level 3");
  const dateQualified = staff?.dateQualified ? new Date(staff.dateQualified) : null;
  const qualifiedAfterCutoff =
    dateQualified &&
    !Number.isNaN(dateQualified.getTime()) &&
    dateQualified > new Date("2016-06-30T23:59:59Z");

  if (isLevel2Or3 && qualifiedAfterCutoff && !hasActivePfa) {
    const startDate = staff?.startDate ? new Date(staff.startDate) : null;
    if (startDate && !Number.isNaN(startDate.getTime())) {
      const threeMonthsLater = new Date(startDate);
      threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
      if (new Date() > threeMonthsLater) {
        return {
          countsInRatio: false,
          reason: "PFA required (>3m since start) – excluded from ratio",
        };
      }
    } else {
      return {
        countsInRatio: false,
        reason: "No valid PFA recorded – excluded from ratio",
      };
    }
  }

  return { countsInRatio: true, reason: "" };
}

function evaluateSleepCheckStatus(sleepSession, checksForSession, intervalMinutes, nowMs) {
  const sortedChecks = [...checksForSession].sort(
    (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime()
  );
  const latestCheck = sortedChecks[0] || null;
  const lastCheckDate =
    (latestCheck && parseTimeToTodayDate(latestCheck.checkedAt)) ||
    parseTimeToTodayDate(sleepSession.lastCheckAt) ||
    parseTimeToTodayDate(sleepSession.startedAt) ||
    new Date(nowMs);

  const safeInterval = Math.max(1, Number(intervalMinutes) || 10);
  const nextDueMs = lastCheckDate.getTime() + safeInterval * 60000;
  const msUntilDue = nextDueMs - nowMs;
  const isOverdue = msUntilDue < 0;
  const isDueSoon = msUntilDue <= 5 * 60000;
  const overdueMinutes = isOverdue ? Math.max(1, Math.floor(-msUntilDue / 60000)) : 0;

  return {
    lastCheckDate,
    lastCheckTimeLabel: formatLondonTime(lastCheckDate),
    nextDueTimeLabel: formatLondonTime(new Date(nextDueMs)),
    isOverdue,
    isDueSoon,
    overdueMinutes,
    hasRecordedCheck: sortedChecks.length > 0,
  };
}

function evaluateReviewReminder(reviewDate, isReviewed) {
  if (isReviewed) {
    return {
      label: "Reviewed",
      badge: "border-emerald-200 bg-emerald-50 text-emerald-900",
    };
  }
  if (!reviewDate) {
    return {
      label: "Review not set",
      badge: "border-stone-200 bg-stone-50 text-stone-700",
    };
  }
  const target = new Date(reviewDate);
  if (Number.isNaN(target.getTime())) {
    return {
      label: String(reviewDate),
      badge: "border-stone-200 bg-stone-50 text-stone-700",
    };
  }
  const days = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) {
    return {
      label: `Overdue by ${Math.abs(days)}d`,
      badge: "border-rose-200 bg-rose-50 text-rose-900",
    };
  }
  if (days <= 14) {
    return {
      label: `Review due in ${days}d`,
      badge: "border-amber-200 bg-amber-50 text-amber-900",
    };
  }
  return {
    label: `Review ${formatUkDate(target)}`,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
}

function getExpiryTrafficLight(expiryStr) {
  if (!expiryStr || expiryStr === "Active") {
    return {
      label: expiryStr || "Not recorded",
      cls: "border-stone-200 bg-stone-50 text-stone-700",
    };
  }
  const d = new Date(expiryStr);
  if (Number.isNaN(d.getTime())) {
    return {
      label: expiryStr,
      cls: "border-stone-200 bg-stone-50 text-stone-700",
    };
  }
  const days = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) {
    return {
      label: `Expired (${formatUkDate(d)})`,
      cls: "border-rose-300 bg-rose-50 text-rose-900",
    };
  }
  if (days <= 60) {
    return {
      label: `Renew soon (${formatUkDate(d)})`,
      cls: "border-amber-300 bg-amber-50 text-amber-900",
    };
  }
  return {
    label: formatUkDate(d),
    cls: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
}

function Icon({ name }) {
  const paths = {
    users: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h7a4 4 0 014 4v2zm-5-10a4 4 0 100-8 4 4 0 000 8zm7 2a3 3 0 100-6 3 3 0 000 6z"
      />
    ),
    eye: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    ),
    heart: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"
      />
    ),
    sparkles: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
      />
    ),
    home: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z"
      />
    ),
    shield: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z"
      />
    ),
  };

  return (
    <svg
      className="h-4 w-4 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      {paths[name] || paths.users}
    </svg>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  const supabaseCfg = useMemo(() => getSupabaseConfig(), []);

  // Auth & Tenant State (RAM-only)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [currentUser, setCurrentUser] = useState({
    id: "preview-user",
    name: "Andrew Piper",
    email: "andrew@apcare.uk",
    role: "site_owner",
    roleLabel: "Site Owner & DSL",
  });

  const [activeSetting, setActiveSetting] = useState({
    id: "setting-preview-1",
    name: "AP Care Nursery",
    urn: "EY2600001",
    sleepCheckIntervalMinutes: 10,
  });

  // Connectivity, Sync & 30s Alert Ticker
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [dbSyncStatus, setDbSyncStatus] = useState("idle"); // "idle" | "live" | "error"
  const [nowTick, setNowTick] = useState(() => Date.now());

  // UI Navigation & Status Banner
  const [activeTab, setActiveTab] = useState("floor");
  const [language, setLanguage] = useState("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusBanner, setStatusBanner] = useState("");
  const [statusTone, setStatusTone] = useState("success"); // "success" | "error"

  // Core Domain Data
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [childrenRoster, setChildrenRoster] = useState(INITIAL_CHILDREN);
  const [scrEntries, setScrEntries] = useState(INITIAL_SCR);
  const [childAttendance, setChildAttendance] = useState(INITIAL_CHILD_ATTENDANCE);
  const [staffAttendance, setStaffAttendance] = useState(INITIAL_STAFF_ATTENDANCE);
  const [childObservations, setChildObservations] = useState(INITIAL_OBSERVATIONS);
  const [ilpPlans, setIlpPlans] = useState(INITIAL_ILPS);
  const [twoYearChecks, setTwoYearChecks] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [sleepChecks, setSleepChecks] = useState([]);
  const [medConsents, setMedConsents] = useState(INITIAL_MED_CONSENTS);
  const [marLogs, setMarLogs] = useState([]);
  const [accidentReports, setAccidentReports] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Floor & Enrolment Form State
  const [showAddChild, setShowAddChild] = useState(false);
  const [isSavingChild, setIsSavingChild] = useState(false);
  const [newChild, setNewChild] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    roomId: INITIAL_ROOMS[0].id,
    allergies: "",
    guardianName: "",
    guardianPhone: "",
  });
  const [revealedInitialPin, setRevealedInitialPin] = useState(null);
  const [pinSignOutChildId, setPinSignOutChildId] = useState(null);
  const [pinSignOutInput, setPinSignOutInput] = useState("");
  const [pinSignOutCollector, setPinSignOutCollector] = useState("");
  const [pinSignOutError, setPinSignOutError] = useState("");
  const [newCollectorInput, setNewCollectorInput] = useState("");
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);
  const [isSavingStaffMove, setIsSavingStaffMove] = useState(false);

  // Stage 4 Action Modals: Quick Staff Sign-In Picker & Structured Sleep Check
  const [staffPickerRoomId, setStaffPickerRoomId] = useState(null);
  const [sleepCheckModalLogId, setSleepCheckModalLogId] = useState(null);
  const [checkPosition, setCheckPosition] = useState("");
  const [checkBreathingNormal, setCheckBreathingNormal] = useState("");
  const [checkAdultInRoom, setCheckAdultInRoom] = useState(false);
  const [checkCotEmpty, setCheckCotEmpty] = useState(false);
  const [checkNotes, setCheckNotes] = useState("");
  const [sleepCheckError, setSleepCheckError] = useState("");
  const [isSavingSleepCheck, setIsSavingSleepCheck] = useState(false);

  // Stage 5: Active Fire Roll Call State
  const [activeRollCall, setActiveRollCall] = useState(null);
  const [rollCallEntries, setRollCallEntries] = useState([]);
  const [isSavingRollCall, setIsSavingRollCall] = useState(false);

  // ITMP Form State
  const [obsChildId, setObsChildId] = useState(INITIAL_CHILDREN[0].id);
  const [obsArea, setObsArea] = useState(ALL_EYFS_AREAS[0]);
  const [obsNotice, setObsNotice] = useState("");
  const [obsRecognise, setObsRecognise] = useState("");
  const [obsRespond, setObsRespond] = useState("");
  const [obsReflect, setObsReflect] = useState("");
  const [obsFlagForDiscussion, setObsFlagForDiscussion] = useState(false);
  const [itmpFilterChildId, setItmpFilterChildId] = useState("all");
  const [itmpOnlyFlagged, setItmpOnlyFlagged] = useState(false);

  // Sleep & Health Form State
  const [sleepChildId, setSleepChildId] = useState(INITIAL_CHILDREN[0].id);
  const [sleepAdultInRoom, setSleepAdultInRoom] = useState(false);
  const [sleepCotEmpty, setSleepCotEmpty] = useState(false);

  const [marChildId, setMarChildId] = useState(INITIAL_CHILDREN[0].id);
  const [marConsentId, setMarConsentId] = useState(INITIAL_MED_CONSENTS[0].id);
  const [marDoseGiven, setMarDoseGiven] = useState("");
  const [marWitness, setMarWitness] = useState("");
  const [isSavingMarDose, setIsSavingMarDose] = useState(false);

  const [consentChildId, setConsentChildId] = useState(INITIAL_CHILDREN[0].id);
  const [consentMedName, setConsentMedName] = useState("");
  const [consentDose, setConsentDose] = useState("");
  const [consentDoseTimes, setConsentDoseTimes] = useState("");
  const [consentFrequency, setConsentFrequency] = useState("");
  const [consentParentSig, setConsentParentSig] = useState("");

  const [accChildId, setAccChildId] = useState(INITIAL_CHILDREN[0].id);
  const [accLocation, setAccLocation] = useState("");
  const [accDesc, setAccDesc] = useState("");
  const [accFirstAid, setAccFirstAid] = useState("");
  const [accSeriousOfsted, setAccSeriousOfsted] = useState(false);

  // Family Messaging & Parent Portal State
  const [msgChildId, setMsgChildId] = useState(INITIAL_CHILDREN[0].id);
  const [msgText, setMsgText] = useState("");
  const [portalChildId, setPortalChildId] = useState(INITIAL_CHILDREN[0].id);
  const [guardianHomeVoiceCategory, setGuardianHomeVoiceCategory] = useState(
    PARENT_VOICE_CATEGORIES[0]
  );
  const [guardianHomeVoiceText, setGuardianHomeVoiceText] = useState("");
  const [guardianPinInput, setGuardianPinInput] = useState("");

  // Modals State
  const [profileChildId, setProfileChildId] = useState(null);
  const [profileStaffId, setProfileStaffId] = useState(null);

  // Helpers for honest status banners
  function showSuccess(msg) {
    setStatusTone("success");
    setStatusBanner(msg);
  }

  function showError(msg) {
    setStatusTone("error");
    setStatusBanner(msg);
  }

  // Wipe browser storage on mount & track online/offline
  useEffect(() => {
    wipeBrowserStorage();
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // 30-second live ticker for recalculating alerts & sleep countdowns
  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Close open modals on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setProfileChildId(null);
        setProfileStaffId(null);
        setStaffPickerRoomId(null);
        setSleepCheckModalLogId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auto-dismiss success banners after 4s; keep errors until dismissed
  useEffect(() => {
    if (!statusBanner || statusTone !== "success") return undefined;
    const timer = setTimeout(() => setStatusBanner(""), 4000);
    return () => clearTimeout(timer);
  }, [statusBanner, statusTone]);

  // Sync <html lang="..."> when language changes
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language === "en" ? "en-GB" : language;
    }
  }, [language]);

  // Keep selected MAR consent synced with selected child
  useEffect(() => {
    const childConsents = medConsents.filter((m) => m.childId === marChildId);
    if (!childConsents.some((m) => m.id === marConsentId)) {
      setMarConsentId(childConsents[0]?.id || "");
    }
  }, [marChildId, medConsents, marConsentId]);

  // Periodic background sync (every 30s) when live Supabase session is active
  useEffect(() => {
    if (!accessToken || !supabaseCfg.url) return undefined;
    const interval = setInterval(() => {
      loadTenantFromSupabase(
        accessToken,
        currentUser.id,
        currentUser.email,
        currentUser.name,
        true
      );
    }, 30000);
    return () => clearInterval(interval);
  }, [accessToken, supabaseCfg.url, currentUser.id, currentUser.email, currentUser.name]);

  // Faster 10s sync while a Fire Roll Call is active so multiple tablets stay aligned
  useEffect(() => {
    if (!activeRollCall || !accessToken || !supabaseCfg.url) return undefined;
    const interval = setInterval(() => {
      loadTenantFromSupabase(
        accessToken,
        currentUser.id,
        currentUser.email,
        currentUser.name,
        true
      );
    }, 10000);
    return () => clearInterval(interval);
  }, [
    activeRollCall,
    accessToken,
    supabaseCfg.url,
    currentUser.id,
    currentUser.email,
    currentUser.name,
  ]);

  // Warn before accidental refresh when a form has unsaved text
  useEffect(() => {
    const hasUnsaved =
      Boolean(newChild.firstName.trim()) ||
      Boolean(newChild.lastName.trim()) ||
      Boolean(obsNotice.trim()) ||
      Boolean(obsRecognise.trim()) ||
      Boolean(accDesc.trim()) ||
      Boolean(msgText.trim()) ||
      Boolean(guardianHomeVoiceText.trim()) ||
      Boolean(checkNotes.trim());
    if (!hasUnsaved) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [
    newChild.firstName,
    newChild.lastName,
    obsNotice,
    obsRecognise,
    accDesc,
    msgText,
    guardianHomeVoiceText,
    checkNotes,
  ]);

  const activeLangMeta = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
    [language]
  );

  function t(key) {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  }

  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.archived),
    [childrenRoster]
  );

  const itmpFilteredObservations = useMemo(
    () =>
      childObservations.filter((obs) => {
        if (itmpFilterChildId !== "all" && obs.childId !== itmpFilterChildId) return false;
        if (itmpOnlyFlagged && !obs.flagForDiscussion) return false;
        return true;
      }),
    [childObservations, itmpFilterChildId, itmpOnlyFlagged]
  );

  const itmpFlaggedCount = useMemo(
    () => childObservations.filter((o) => o.flagForDiscussion).length,
    [childObservations]
  );

  const apdrDueCount = useMemo(
    () =>
      ilpPlans.filter((p) => {
        if (p.review?.date || !p.reviewDate) return false;
        const d = new Date(p.reviewDate);
        return !Number.isNaN(d.getTime()) && d.getTime() - Date.now() <= 14 * 86400000;
      }).length,
    [ilpPlans]
  );

  // ============================================================================
  // SUPABASE NETWORK LAYER
  // ============================================================================

  async function supabaseFetch(path, options = {}, tokenOverride = "") {
    const token = tokenOverride || accessToken;
    if (!supabaseCfg.url || !supabaseCfg.anonKey) {
      throw new Error("Supabase environment variables are not configured.");
    }
    const res = await fetch(`${supabaseCfg.url}${path}`, {
      ...options,
      headers: {
        apikey: supabaseCfg.anonKey,
        Authorization: token ? `Bearer ${token}` : `Bearer ${supabaseCfg.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(options.headers || {}),
      },
    });
    const raw = await res.text();
    let parsed = null;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = raw;
      }
    }
    if (!res.ok) {
      const msg =
        (parsed &&
          typeof parsed === "object" &&
          (parsed.message || parsed.error_description || parsed.error)) ||
        `HTTP ${res.status}`;
      throw new Error(String(msg));
    }
    return parsed;
  }

  async function persistSupabaseRecord(path, options, label) {
    if (!accessToken || !supabaseCfg.url) {
      return { synced: false, data: null };
    }
    try {
      const data = await supabaseFetch(path, options);
      return { synced: true, data };
    } catch (err) {
      showError(`Could not save ${label}: ${err?.message || "Network error"}`);
      return { synced: false, data: null };
    }
  }

  async function appendAudit(category, actionDescription, legalBasis) {
    const nowIso = new Date().toISOString();
    const integrityHash = simpleHash(
      `${activeSetting.id}|${currentUser.name}|${category}|${actionDescription}|${nowIso}`
    );
    const localRow = {
      id: `aud-${Date.now()}`,
      timestamp: formatLondonTime(nowIso),
      category,
      action: actionDescription,
      actor: currentUser.name,
      legalBasis,
      entryHash: integrityHash,
    };

    if (accessToken && supabaseCfg.url) {
      try {
        const saved = await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            actor_name: currentUser.name,
            category,
            action_description: actionDescription,
            legal_basis: legalBasis,
            integrity_hash: integrityHash,
          }),
        });
        if (Array.isArray(saved) && saved[0]?.id) {
          localRow.id = saved[0].id;
        }
      } catch (err) {
        showError(`Audit log failed to save: ${err?.message || "unknown error"}`);
      }
    }
    setAuditLogs((prev) => [localRow, ...prev]);
  }

  async function loadTenantFromSupabase(token, userId, email, fallbackName, silent = false) {
    if (!supabaseCfg.url || !token) return;
    if (!silent) setIsSyncingDb(true);
    try {
      let resolvedSettingId = activeSetting.id;
      let resolvedRole = currentUser.role;
      let resolvedName = fallbackName || currentUser.name;

      const profileRows = await supabaseFetch(
        `/rest/v1/profiles?id=eq.${userId}&select=*`,
        { method: "GET" },
        token
      );
      if (Array.isArray(profileRows) && profileRows[0]) {
        const prof = profileRows[0];
        resolvedSettingId = prof.setting_id || resolvedSettingId;
        resolvedRole = prof.role || resolvedRole;
        resolvedName = prof.full_name || resolvedName;
        setCurrentUser({
          id: userId,
          name: resolvedName,
          email: email || prof.email || "",
          role: resolvedRole,
          roleLabel:
            resolvedRole === "site_owner"
              ? "Site Owner & DSL"
              : resolvedRole === "setting_manager_dsl"
              ? "Setting Manager & DSL"
              : resolvedRole === "guardian"
              ? "Parent / Guardian"
              : "Early Years Practitioner",
        });
        if (resolvedRole === "guardian") {
          setActiveTab("portal");
        }
      }

      if (resolvedSettingId) {
        const settingRows = await supabaseFetch(
          `/rest/v1/settings?id=eq.${resolvedSettingId}&select=*`,
          { method: "GET" },
          token
        );
        if (Array.isArray(settingRows) && settingRows[0]) {
          setActiveSetting({
            id: settingRows[0].id,
            name: settingRows[0].name || "AP Care Setting",
            urn: settingRows[0].regulator_urn || settingRows[0].urn || "",
            sleepCheckIntervalMinutes: Number(settingRows[0].sleep_check_interval_minutes || 10),
          });
        }
      }

      const safeGet = async (path) => {
        try {
          const data = await supabaseFetch(path, { method: "GET" }, token);
          return Array.isArray(data) ? data : null;
        } catch {
          return null;
        }
      };

      const [
        roomsRows,
        childrenRows,
        childAttRows,
        staffAttRows,
        obsRows,
        ilpRows,
        twoYearRows,
        sleepRows,
        sleepCheckRows,
        consentRows,
        marRows,
        accRows,
        invRows,
        msgRows,
        auditRows,
        scrRows,
        rollCallRows,
      ] = await Promise.all([
        safeGet("/rest/v1/rooms?select=*&order=created_at.asc"),
        safeGet("/rest/v1/children?select=*&order=created_at.desc"),
        safeGet("/rest/v1/child_attendance?select=*&order=signed_in_at.desc&limit=200"),
        safeGet("/rest/v1/staff_attendance?select=*&order=signed_in_at.desc&limit=100"),
        safeGet("/rest/v1/child_observations?select=*&order=created_at.desc"),
        safeGet("/rest/v1/ilp_plans?select=*&order=created_at.desc"),
        safeGet("/rest/v1/two_year_checks?select=*&order=created_at.desc"),
        safeGet("/rest/v1/sleep_logs?select=*&order=created_at.desc"),
        safeGet("/rest/v1/sleep_checks?select=*&order=checked_at.desc&limit=200"),
        safeGet("/rest/v1/medication_consents?select=*&order=created_at.desc"),
        safeGet("/rest/v1/medication_logs?select=*&order=created_at.desc"),
        safeGet("/rest/v1/accident_reports?select=*&order=created_at.desc"),
        safeGet("/rest/v1/invoices?select=*&order=created_at.desc"),
        safeGet("/rest/v1/messages?select=*&order=created_at.desc"),
        safeGet("/rest/v1/audit_logs?select=*&order=created_at.desc&limit=50"),
        safeGet("/rest/v1/scr_entries?select=*&order=created_at.asc"),
        safeGet("/rest/v1/roll_calls?ended_at=is.null&select=*&order=started_at.desc&limit=1"),
      ]);

      if (roomsRows && roomsRows.length > 0) {
        const mappedRooms = roomsRows.map((r) => ({
          id: r.id,
          name: r.name,
          ageBand: r.age_band || "",
          ratio: Number(r.target_ratio || r.ratio || 5),
        }));
        setRooms(mappedRooms);
        setNewChild((p) => (p.roomId ? p : { ...p, roomId: mappedRooms[0].id }));
      }

      const mappedChildAttendance = (childAttRows || []).map((row) => ({
        id: row.id,
        childId: row.child_id,
        roomId: row.room_id || null,
        signedInAt: row.signed_in_at,
        signedOutAt: row.signed_out_at || null,
        collectedBy: row.collected_by || null,
      }));
      if (childAttRows) {
        setChildAttendance(mappedChildAttendance);
      }

      if (staffAttRows) {
        setStaffAttendance(
          staffAttRows.map((row) => ({
            id: row.id,
            staffId: row.staff_id,
            roomId: row.room_id || null,
            signedInAt: row.signed_in_at,
            signedOutAt: row.signed_out_at || null,
          }))
        );
      }

      if (childrenRows) {
        const mappedChildren = childrenRows.map((c) => {
          const openToday = mappedChildAttendance.find(
            (a) => a.childId === c.id && !a.signedOutAt && isTodayInLondon(a.signedInAt)
          );
          const collectors = Array.isArray(c.authorised_collectors)
            ? c.authorised_collectors.filter(Boolean)
            : [];
          return {
            id: c.id,
            firstName: c.first_name || "",
            lastName: c.last_name || "",
            dob: c.date_of_birth || c.dob || "",
            roomId: c.room_id || null,
            checkedIn: openToday ? true : Boolean(c.checked_in),
            checkedInAt: openToday
              ? formatLondonTime(openToday.signedInAt)
              : c.checked_in_at || "",
            allergies: c.allergies || "None",
            fundingCode: c.funding_code || "Pending",
            eypp: Boolean(c.eypp),
            daf: Boolean(c.daf),
            expectedDays: Array.isArray(c.expected_days) ? c.expected_days : ["Mon", "Tue", "Wed"],
            guardianName: c.guardian_name || "Parent / Carer",
            guardianPhone: c.guardian_phone || "Not recorded",
            emergencyContact: c.emergency_contact || "Not recorded",
            authorisedCollectors:
              collectors.length > 0 ? collectors : c.guardian_name ? [c.guardian_name] : [],
            collectionPin: c.collection_pin || c.pickup_pin || "",
            archived: Boolean(c.is_archived ?? c.archived),
          };
        });
        setChildrenRoster(mappedChildren);
        if (mappedChildren[0] && !silent) {
          const firstId = mappedChildren[0].id;
          setObsChildId(firstId);
          setSleepChildId(firstId);
          setMarChildId(firstId);
          setConsentChildId(firstId);
          setAccChildId(firstId);
          setMsgChildId(firstId);
          setPortalChildId(firstId);
        }
      }

      if (obsRows) {
        setChildObservations(
          obsRows.map((o) => ({
            id: o.id,
            childId: o.child_id,
            developmentalArea: o.developmental_area || "Communication & Language",
            notice: o.notice || o.what_child_can_do || "",
            recognise: o.recognise || "",
            respond: o.respond || o.next_steps || "",
            reflect: o.reflect || "",
            flagForDiscussion: Boolean(o.flag_for_discussion),
            linkedIlpId: o.linked_ilp_id || null,
            practitioner: o.practitioner || "Staff",
            createdAt: String(o.created_at || "").slice(0, 10),
          }))
        );
      }

      if (ilpRows) {
        setIlpPlans(
          ilpRows.map((p) => ({
            id: p.id,
            childId: p.child_id,
            cycleNumber: Number(p.cycle_number || 1),
            areaOfNeed: p.area_of_need || "Communication and Interaction",
            apdrStage: p.apdr_stage || "Assess",
            reviewDate: p.review_date || "",
            assess: p.assess && typeof p.assess === "object" ? p.assess : {},
            plan: p.plan && typeof p.plan === "object" ? p.plan : {},
            doStage: p.do_stage && typeof p.do_stage === "object" ? p.do_stage : {},
            review: p.review && typeof p.review === "object" ? p.review : {},
          }))
        );
      }

      if (twoYearRows) {
        setTwoYearChecks(
          twoYearRows.map((ty) => ({
            id: ty.id,
            childId: ty.child_id,
            completedDate: ty.completed_date || String(ty.created_at || "").slice(0, 10),
            practitioner: ty.practitioner || "Staff",
            parentsVoice:
              ty.parents_voice && typeof ty.parents_voice === "object"
                ? ty.parents_voice
                : { contributed: false, parentName: "", answers: {}, followUps: [] },
            primeAreas:
              ty.prime_areas && typeof ty.prime_areas === "object"
                ? ty.prime_areas
                : { communication: "", physical: "", psed: "" },
            areasLessThanExpected: ty.areas_less_than_expected || "",
            delayConcerns: ty.delay_concerns || "",
            plannedStrategies: ty.planned_strategies || "",
            healthVisitorDate: ty.health_visitor_date || "",
            linkedApdrId: ty.linked_apdr_id || null,
            history: Array.isArray(ty.history) ? ty.history : [],
          }))
        );
      }

      if (sleepRows) {
        setSleepLogs(
          sleepRows.map((sl) => ({
            id: sl.id,
            childId: sl.child_id || null,
            childLabel: sl.child_label || "",
            startedAt: sl.started_at || formatLondonTime(sl.created_at) || "—",
            lastCheckAt: sl.last_check_at || sl.started_at || formatLondonTime(sl.created_at) || "—",
            endedAt: sl.ended_at || (sl.is_active === false ? "Ended" : null),
            adultInRoomVerified: Boolean(sl.adult_in_room_verified ?? false),
            breathingNormal: Boolean(sl.breathing_normal ?? true),
            position: sl.position || sl.sleep_position || "Back",
            staffName: sl.staff_name || "Staff",
          }))
        );
      }

      if (sleepCheckRows) {
        setSleepChecks(
          sleepCheckRows.map((sc) => ({
            id: sc.id,
            sleepLogId: sc.sleep_log_id,
            checkedAt: sc.checked_at,
            checkedBy: sc.checked_by || null,
            position: sc.position,
            breathingNormal: Boolean(sc.breathing_normal),
            adultInRoomConfirmed:
              sc.adult_in_room_confirmed === null ? null : Boolean(sc.adult_in_room_confirmed),
            cotEmptyConfirmed:
              sc.cot_empty_confirmed === null ? null : Boolean(sc.cot_empty_confirmed),
            notes: sc.notes || "",
          }))
        );
      }

      if (consentRows) {
        setMedConsents(
          consentRows.map((mc) => ({
            id: mc.id,
            childId: mc.child_id,
            medicineName: mc.medicine_name,
            authorisedDose: mc.authorised_dose,
            reason: mc.reason || "",
            doseTimes: Array.isArray(mc.dose_times) ? mc.dose_times : [],
            frequency: mc.frequency || "",
            signedByParent: mc.signed_by_parent,
            recordedAt: mc.recorded_at || String(mc.created_at || "").slice(0, 10),
          }))
        );
      }

      if (marRows) {
        setMarLogs(
          marRows.map((m) => ({
            id: m.id,
            childId: m.child_id || null,
            childLabel: m.child_label || "",
            consentId: m.consent_id || null,
            medicineName: m.medication_name || m.medicine_name || "Medicine",
            doseGiven: m.dosage || m.dose_given || "",
            timeGiven: m.time_given || formatLondonTime(m.created_at),
            createdAt: m.created_at || new Date().toISOString(),
            administeredBy: m.administered_by || "Staff",
            witnessedBy: m.witnessed_by || "",
            parentInformedAt: m.parent_informed_at || "",
          }))
        );
      }

      if (accRows) {
        setAccidentReports(
          accRows.map((a) => ({
            id: a.id,
            childId: a.child_id || null,
            childNameFallback: a.child_label || "",
            date: a.date || String(a.created_at || "").slice(0, 10),
            time: a.time || "",
            location: a.location || "",
            description: a.description || "",
            firstAid: a.first_aid || "",
            seriousOfsted: Boolean(a.serious_ofsted),
          }))
        );
      }

      if (invRows) {
        setInvoices(
          invRows.map((inv) => ({
            id: inv.id,
            childId: inv.child_id || null,
            period: inv.period || "Current Period",
            fundedHours: Number(inv.funded_hours || 0),
            privateHours: Number(inv.private_hours || 0),
            hourlyRate: Number(inv.hourly_rate || 7.5),
            mealsAndConsumables: Number(inv.meals_and_consumables || 0),
            tfcCredit: Number(inv.tfc_credit || 0),
          }))
        );
      }

      if (msgRows) {
        setMessages(
          msgRows.map((m) => ({
            id: m.id,
            childId: m.child_id || null,
            sender: m.sender || "Staff",
            text: m.text || "",
            timestamp: m.timestamp || String(m.created_at || "").slice(11, 16),
          }))
        );
      }

      if (auditRows) {
        setAuditLogs(
          auditRows.map((a) => ({
            id: a.id,
            timestamp: a.timestamp || formatLondonTime(a.created_at),
            category: a.category || "System",
            action: a.action_description || a.action || "—",
            actor: a.actor_name || a.actor || "Staff",
            legalBasis: a.legal_basis || "",
            entryHash: a.integrity_hash || a.entry_hash || "",
          }))
        );
      }

      if (scrRows && scrRows.length > 0) {
        setScrEntries(
          scrRows.map((st) => ({
            id: st.id,
            name: st.staff_name || st.name || st.full_name || "Staff Member",
            role: st.staff_role || st.role || st.job_title || "Early Years Practitioner",
            roomId: st.room_id || null,
            qualification: st.qualification_level || st.qualification || "Early Years Qualified",
            qualificationLevel: st.qualification_level || st.qualification || "",
            dateQualified: st.date_qualified || "",
            startDate: st.start_date || "",
            hasQtsEypsEyts: Boolean(st.has_qts_eyps_eyts),
            dbsRef: st.vetting_ref || st.dbs_ref || st.dbs_number || "On file",
            dbsCleared: Boolean(st.dbs_cleared ?? true),
            pfaExpiry: st.pfa_expiry || st.first_aid_expiry || "",
            sgExpiry: st.sg_expiry || st.safeguarding_expiry || "",
            status: st.status || "Cleared",
          }))
        );
      }

      if (rollCallRows && rollCallRows[0]) {
        const rc = rollCallRows[0];
        setActiveRollCall({
          id: rc.id,
          startedAt: rc.started_at,
          isDrill: Boolean(rc.is_drill ?? true),
        });
        const entryRows = await safeGet(
          `/rest/v1/roll_call_entries?roll_call_id=eq.${rc.id}&select=*`
        );
        if (entryRows) {
          setRollCallEntries(
            entryRows.map((entry) => {
              const matchedChild =
                (childrenRows || []).find((c) => c.id === entry.child_id) ||
                childrenRoster.find((c) => c.id === entry.child_id);
              const matchedRoomId = matchedChild
                ? matchedChild.room_id || matchedChild.roomId
                : null;
              const matchedRoom =
                (roomsRows || []).find((r) => String(r.id) === String(matchedRoomId)) ||
                rooms.find((r) => String(r.id) === String(matchedRoomId));
              return {
                childId: entry.child_id,
                childName: matchedChild
                  ? `${matchedChild.first_name || matchedChild.firstName || ""} ${
                      matchedChild.last_name || matchedChild.lastName || ""
                    }`.trim()
                  : "Child",
                roomName: matchedRoom ? matchedRoom.name : "",
                accountedAt: entry.accounted_at || null,
              };
            })
          );
        }
      } else if (rollCallRows && rollCallRows.length === 0) {
        setActiveRollCall(null);
        setRollCallEntries([]);
      }

      setDbSyncStatus("live");
      if (!silent) showSuccess("Synced live data from Supabase.");
    } catch (err) {
      setDbSyncStatus("error");
      if (!silent) showError(`Sync failed: ${err?.message || "unknown error"}`);
    } finally {
      if (!silent) setIsSyncingDb(false);
    }
  }

  // ============================================================================
  // AUTHENTICATION HANDLERS
  // ============================================================================

  async function handleLiveSignIn(e) {
    e.preventDefault();
    setLoginError("");
    if (!supabaseCfg.url || !supabaseCfg.anonKey) {
      setLoginError("Supabase environment variables are missing in this environment.");
      return;
    }
    setIsSigningIn(true);
    try {
      const res = await fetch(`${supabaseCfg.url}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: supabaseCfg.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const raw = await res.text();
      let data = null;
      try {
        data = raw ? JSON.parse(raw) : null;
      } catch {
        data = null;
      }
      if (!res.ok || !data?.access_token) {
        setLoginError(data?.error_description || data?.msg || "Invalid email or password.");
        return;
      }
      wipeBrowserStorage();
      setAccessToken(data.access_token);
      setIsAuthenticated(true);
      setLoginPassword("");
      await loadTenantFromSupabase(
        data.access_token,
        data.user?.id,
        data.user?.email || loginEmail.trim(),
        data.user?.user_metadata?.full_name || loginEmail.trim()
      );
    } catch (err) {
      setLoginError(err?.message || "Unable to reach Supabase authentication.");
    } finally {
      setIsSigningIn(false);
    }
  }

  function handleEnterPreviewSession(role) {
    wipeBrowserStorage();
    setAccessToken("");
    setCurrentUser({
      id: "preview-user",
      name: role === "guardian" ? "Sarah Pendleton" : "Andrew Piper",
      email: role === "guardian" ? "sarah@family.uk" : "andrew@apcare.uk",
      role,
      roleLabel: role === "guardian" ? "Parent / Guardian" : "Site Owner & DSL",
    });
    setActiveTab(role === "guardian" ? "portal" : "floor");
    setIsAuthenticated(true);
  }

  async function handleLockAndWipe() {
    if (supabaseCfg.url && supabaseCfg.anonKey && accessToken) {
      try {
        await fetch(`${supabaseCfg.url}/auth/v1/logout`, {
          method: "POST",
          headers: {
            apikey: supabaseCfg.anonKey,
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch {
        // Proceed with local RAM wipe even if offline
      }
    }
    wipeBrowserStorage();
    setAccessToken("");
    setIsAuthenticated(false);
    setStatusBanner("");
    setPinSignOutChildId(null);
    setPinSignOutInput("");
    setPinSignOutCollector("");
    setPinSignOutError("");
    setRevealedInitialPin(null);
    setStaffPickerRoomId(null);
    setSleepCheckModalLogId(null);
    setActiveRollCall(null);
    setRollCallEntries([]);
  }

  // ============================================================================
  // FLOOR, ITMP, HEALTH & PORTAL HANDLERS
  // ============================================================================

  async function handleAddChild(e) {
    e.preventDefault();
    if (isSavingChild || !newChild.firstName.trim() || !newChild.lastName.trim() || !newChild.dob) {
      if (!newChild.dob) showError("Please enter the child's date of birth.");
      return;
    }
    setIsSavingChild(true);
    try {
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const guardianName = newChild.guardianName.trim() || "Parent / Carer";
      const initialCollectors = newChild.guardianName.trim() ? [newChild.guardianName.trim()] : [];
      const childPayload = {
        setting_id: activeSetting.id,
        first_name: newChild.firstName.trim(),
        last_name: newChild.lastName.trim(),
        date_of_birth: newChild.dob,
        room_id: newChild.roomId || null,
        checked_in: false,
        checked_in_at: null,
        allergies: newChild.allergies.trim() || "None",
        guardian_name: guardianName,
        guardian_phone: newChild.guardianPhone.trim() || "Not recorded",
        emergency_contact: "To be confirmed",
        authorised_collectors: initialCollectors,
        pickup_pin: pin,
        collection_pin: pin,
        is_archived: false,
      };

      const res = await persistSupabaseRecord(
        "/rest/v1/children",
        { method: "POST", body: JSON.stringify(childPayload) },
        "child enrolment"
      );
      if (accessToken && !res.synced) return;

      const savedId =
        Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `c-${Date.now()}`;

      if (supabaseCfg.url && supabaseCfg.anonKey && accessToken && savedId) {
        try {
          await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
            method: "POST",
            body: JSON.stringify({ p_child_id: savedId, p_pin: pin }),
          });
        } catch (pinErr) {
          showError(
            `Child enrolled, but hashing Collection PIN failed: ${pinErr?.message || "unknown error"}`
          );
        }
      }

      const childObj = {
        id: savedId,
        firstName: childPayload.first_name,
        lastName: childPayload.last_name,
        dob: childPayload.date_of_birth,
        roomId: childPayload.room_id,
        checkedIn: false,
        checkedInAt: "",
        allergies: childPayload.allergies,
        fundingCode: "Pending",
        eypp: false,
        daf: false,
        expectedDays: ["Mon", "Tue", "Wed"],
        guardianName: childPayload.guardian_name,
        guardianPhone: childPayload.guardian_phone,
        emergencyContact: childPayload.emergency_contact,
        authorisedCollectors: initialCollectors,
        collectionPin: pin,
        archived: false,
      };

      setChildrenRoster((prev) => [childObj, ...prev]);
      setRevealedInitialPin({
        childName: `${childObj.firstName} ${childObj.lastName}`,
        pin,
        visible: false,
      });
      setShowAddChild(false);
      setNewChild({
        firstName: "",
        lastName: "",
        dob: "",
        roomId: rooms[0]?.id || "room-toddlers",
        allergies: "",
        guardianName: "",
        guardianPhone: "",
      });
      showSuccess(`Enrolled ${childObj.firstName} ${childObj.lastName}. Click Sign in when they arrive.`);
      await appendAudit(
        "Enrolment",
        `Enrolled ${childObj.firstName} ${childObj.lastName}`,
        "EYFS Admissions & Register"
      );
    } finally {
      setIsSavingChild(false);
    }
  }

  async function handleChildCheckIn(child) {
    if (isSavingAttendance) return;
    setIsSavingAttendance(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);

      const attPayload = {
        setting_id: activeSetting.id,
        child_id: child.id,
        room_id: child.roomId || null,
        signed_in_at: nowIso,
        signed_in_by: accessToken ? currentUser.id : null,
      };
      const attRes = await persistSupabaseRecord(
        "/rest/v1/child_attendance",
        { method: "POST", body: JSON.stringify(attPayload) },
        "child sign-in"
      );
      if (accessToken && !attRes.synced) return;

      const legacyRes = await persistSupabaseRecord(
        `/rest/v1/children?id=eq.${child.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ checked_in: true, checked_in_at: nowTime }),
        },
        "legacy child register sync"
      );
      if (accessToken && !legacyRes.synced) return;

      const savedAttId =
        Array.isArray(attRes.data) && attRes.data[0]?.id ? attRes.data[0].id : `ca-${Date.now()}`;
      setChildAttendance((prev) => [
        {
          id: savedAttId,
          childId: child.id,
          roomId: child.roomId || null,
          signedInAt: nowIso,
          signedOutAt: null,
          collectedBy: null,
        },
        ...prev,
      ]);
      setChildrenRoster((prev) =>
        prev.map((c) => (c.id === child.id ? { ...c, checkedIn: true, checkedInAt: nowTime } : c))
      );
      showSuccess(`${child.firstName} signed in at ${nowTime}.`);
      await appendAudit(
        "Attendance",
        `Signed in ${child.firstName} ${child.lastName} at ${nowTime}`,
        "EYFS Daily Register"
      );
    } finally {
      setIsSavingAttendance(false);
    }
  }

  async function handleConfirmPinSignOut(e) {
    e.preventDefault();
    setPinSignOutError("");
    const target = childrenRoster.find((c) => c.id === pinSignOutChildId);
    if (!target) return;

    const collectorName = pinSignOutCollector.trim();
    if (!collectorName) {
      setPinSignOutError("Select the authorised adult collecting this child.");
      return;
    }
    if (!/^\d{4}$/.test(pinSignOutInput.trim())) {
      setPinSignOutError("Collection PIN must be exactly 4 digits.");
      return;
    }

    if (accessToken && supabaseCfg.url) {
      try {
        const result = await supabaseFetch("/rest/v1/rpc/verify_child_collection_pin", {
          method: "POST",
          body: JSON.stringify({
            p_child_id: target.id,
            p_pin: pinSignOutInput.trim(),
          }),
        });
        if (!result?.ok) {
          setPinSignOutError(result?.reason || "Incorrect 4-digit Collection PIN.");
          return;
        }
      } catch (err) {
        setPinSignOutError(`PIN verification failed: ${err?.message || "unknown error"}`);
        return;
      }
    } else if (pinSignOutInput.trim() !== target.collectionPin) {
      setPinSignOutError("Incorrect 4-digit Collection PIN.");
      return;
    }

    setIsSavingAttendance(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const openRow = childAttendance.find(
        (a) => a.childId === target.id && !a.signedOutAt && isTodayInLondon(a.signedInAt)
      );

      if (openRow && accessToken) {
        const attRes = await persistSupabaseRecord(
          `/rest/v1/child_attendance?id=eq.${openRow.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              signed_out_at: nowIso,
              signed_out_by: currentUser.id,
              collected_by: collectorName,
            }),
          },
          "child sign-out"
        );
        if (!attRes.synced) return;
      }

      const legacyRes = await persistSupabaseRecord(
        `/rest/v1/children?id=eq.${target.id}`,
        { method: "PATCH", body: JSON.stringify({ checked_in: false }) },
        "child sign-out register sync"
      );
      if (accessToken && !legacyRes.synced) return;

      if (openRow) {
        setChildAttendance((prev) =>
          prev.map((a) =>
            a.id === openRow.id
              ? { ...a, signedOutAt: nowIso, collectedBy: collectorName }
              : a
          )
        );
      }
      setChildrenRoster((prev) =>
        prev.map((c) => (c.id === target.id ? { ...c, checkedIn: false } : c))
      );
      setPinSignOutChildId(null);
      setPinSignOutInput("");
      setPinSignOutCollector("");
      setPinSignOutError("");
      showSuccess(`${target.firstName} signed out at ${nowTime} to ${collectorName}.`);
      await appendAudit(
        "Attendance",
        `Signed out ${target.firstName} ${target.lastName} to ${collectorName} via Collection PIN at ${nowTime}`,
        "EYFS Collection Safety"
      );
    } finally {
      setIsSavingAttendance(false);
    }
  }

  async function handleStaffSignIn(staff, roomId) {
    if (isSavingStaffMove) return;
    setIsSavingStaffMove(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const room = rooms.find((r) => String(r.id) === String(roomId));
      const payload = {
        setting_id: activeSetting.id,
        staff_id: staff.id,
        room_id: roomId,
        signed_in_at: nowIso,
      };
      const res = await persistSupabaseRecord(
        "/rest/v1/staff_attendance",
        { method: "POST", body: JSON.stringify(payload) },
        "staff sign-in"
      );
      if (accessToken && !res.synced) return;

      const savedId =
        Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `sa-${Date.now()}`;
      setStaffAttendance((prev) => [
        {
          id: savedId,
          staffId: staff.id,
          roomId,
          signedInAt: nowIso,
          signedOutAt: null,
        },
        ...prev,
      ]);
      setStaffPickerRoomId(null);
      showSuccess(`${staff.name} signed in to ${room?.name || "room"} at ${nowTime}.`);
      await appendAudit(
        "Staffing",
        `${staff.name} signed in to ${room?.name || roomId} at ${nowTime}`,
        "EYFS Staff Ratios"
      );
    } finally {
      setIsSavingStaffMove(false);
    }
  }

  async function handleStaffMove(staff, targetRoomId) {
    if (isSavingStaffMove) return;
    setIsSavingStaffMove(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const targetRoom = rooms.find((r) => String(r.id) === String(targetRoomId));
      const openRow = staffAttendance.find(
        (a) => a.staffId === staff.id && !a.signedOutAt && isTodayInLondon(a.signedInAt)
      );

      if (openRow && accessToken) {
        const closeRes = await persistSupabaseRecord(
          `/rest/v1/staff_attendance?id=eq.${openRow.id}`,
          { method: "PATCH", body: JSON.stringify({ signed_out_at: nowIso }) },
          "staff room sign-out"
        );
        if (!closeRes.synced) return;
      }

      const openRes = await persistSupabaseRecord(
        "/rest/v1/staff_attendance",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            staff_id: staff.id,
            room_id: targetRoomId,
            signed_in_at: nowIso,
          }),
        },
        "staff room move"
      );
      if (accessToken && !openRes.synced) return;

      const newId =
        Array.isArray(openRes.data) && openRes.data[0]?.id
          ? openRes.data[0].id
          : `sa-${Date.now()}`;
      setStaffAttendance((prev) => [
        {
          id: newId,
          staffId: staff.id,
          roomId: targetRoomId,
          signedInAt: nowIso,
          signedOutAt: null,
        },
        ...prev.map((a) => (openRow && a.id === openRow.id ? { ...a, signedOutAt: nowIso } : a)),
      ]);
      setStaffPickerRoomId(null);
      showSuccess(`Moved ${staff.name} to ${targetRoom?.name || "room"} at ${nowTime}.`);
      await appendAudit(
        "Staffing",
        `Moved ${staff.name} to ${targetRoom?.name || targetRoomId} at ${nowTime}`,
        "EYFS Staff Ratios"
      );
    } finally {
      setIsSavingStaffMove(false);
    }
  }

  async function handleStaffSignOut(staff) {
    if (isSavingStaffMove) return;
    const openRow = staffAttendance.find(
      (a) => a.staffId === staff.id && !a.signedOutAt && isTodayInLondon(a.signedInAt)
    );
    if (!openRow) return;
    setIsSavingStaffMove(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const res = await persistSupabaseRecord(
        `/rest/v1/staff_attendance?id=eq.${openRow.id}`,
        { method: "PATCH", body: JSON.stringify({ signed_out_at: nowIso }) },
        "staff sign-out"
      );
      if (accessToken && !res.synced) return;

      setStaffAttendance((prev) =>
        prev.map((a) => (a.id === openRow.id ? { ...a, signedOutAt: nowIso } : a))
      );
      showSuccess(`${staff.name} signed out at ${nowTime}.`);
      await appendAudit(
        "Staffing",
        `${staff.name} signed out of floor register at ${nowTime}`,
        "EYFS Staff Ratios"
      );
    } finally {
      setIsSavingStaffMove(false);
    }
  }

  async function handleStartRollCall() {
    if (isSavingRollCall) return;
    setIsSavingRollCall(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const openToday = childAttendance.filter(
        (a) => !a.signedOutAt && isTodayInLondon(a.signedInAt)
      );
      const snapshotChildren = activeChildrenRoster.filter(
        (c) =>
          openToday.some((a) => a.childId === c.id) ||
          (!accessToken && Boolean(c.checkedIn))
      );

      const rcRes = await persistSupabaseRecord(
        "/rest/v1/roll_calls",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            started_at: nowIso,
            started_by: accessToken ? currentUser.id : null,
            is_drill: true,
          }),
        },
        "fire roll call start"
      );
      if (accessToken && !rcRes.synced) return;

      const rollCallId =
        Array.isArray(rcRes.data) && rcRes.data[0]?.id ? rcRes.data[0].id : `rc-${Date.now()}`;

      if (snapshotChildren.length > 0 && accessToken) {
        const entryPayloads = snapshotChildren.map((c) => ({
          roll_call_id: rollCallId,
          child_id: c.id,
          accounted_at: null,
        }));
        const entriesRes = await persistSupabaseRecord(
          "/rest/v1/roll_call_entries",
          { method: "POST", body: JSON.stringify(entryPayloads) },
          "fire roll call entries"
        );
        if (!entriesRes.synced) return;
      }

      setActiveRollCall({ id: rollCallId, startedAt: nowIso, isDrill: true });
      setRollCallEntries(
        snapshotChildren.map((c) => {
          const rm = rooms.find((r) => String(r.id) === String(c.roomId));
          return {
            childId: c.id,
            childName: `${c.firstName} ${c.lastName}`,
            roomName: rm ? rm.name : "",
            accountedAt: null,
          };
        })
      );
      setActiveTab("floor");
      showSuccess(
        `Fire roll call started at ${nowTime} with ${snapshotChildren.length} children signed in.`
      );
      await appendAudit(
        "Fire Safety",
        `Started fire roll call at ${nowTime} (${snapshotChildren.length} children on register)`,
        "EYFS Emergency Evacuation"
      );
    } finally {
      setIsSavingRollCall(false);
    }
  }

  async function handleToggleRollCallChild(childId) {
    if (!activeRollCall) return;
    const target = rollCallEntries.find((e) => e.childId === childId);
    if (!target) return;
    const nextAccountedAt = target.accountedAt ? null : new Date().toISOString();

    if (accessToken) {
      const res = await persistSupabaseRecord(
        `/rest/v1/roll_call_entries?roll_call_id=eq.${activeRollCall.id}&child_id=eq.${childId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ accounted_at: nextAccountedAt }),
        },
        "roll call child status"
      );
      if (!res.synced) return;
    }

    setRollCallEntries((prev) =>
      prev.map((e) => (e.childId === childId ? { ...e, accountedAt: nextAccountedAt } : e))
    );
  }

  async function handleEndRollCall() {
    if (!activeRollCall || isSavingRollCall) return;
    setIsSavingRollCall(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const accountedCount = rollCallEntries.filter((e) => Boolean(e.accountedAt)).length;
      const totalCount = rollCallEntries.length;

      if (accessToken) {
        const res = await persistSupabaseRecord(
          `/rest/v1/roll_calls?id=eq.${activeRollCall.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ ended_at: nowIso }),
          },
          "fire roll call end"
        );
        if (!res.synced) return;
      }

      setActiveRollCall(null);
      setRollCallEntries([]);
      showSuccess(
        `Ended fire roll call at ${nowTime} (${accountedCount} of ${totalCount} children accounted for).`
      );
      await appendAudit(
        "Fire Safety",
        `Ended fire roll call at ${nowTime} (${accountedCount}/${totalCount} children accounted for)`,
        "EYFS Emergency Evacuation"
      );
    } finally {
      setIsSavingRollCall(false);
    }
  }

  async function handleAddAuthorisedCollector(e, child) {
    e.preventDefault();
    const name = newCollectorInput.trim();
    if (!name || !child) return;
    const existing = Array.isArray(child.authorisedCollectors) ? child.authorisedCollectors : [];
    if (existing.some((c) => c.toLowerCase() === name.toLowerCase())) {
      showError(`${name} is already listed as an authorised collector.`);
      return;
    }
    const updated = [...existing, name];
    const res = await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${child.id}`,
      { method: "PATCH", body: JSON.stringify({ authorised_collectors: updated }) },
      "authorised collector"
    );
    if (accessToken && !res.synced) return;

    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === child.id ? { ...c, authorisedCollectors: updated } : c))
    );
    setNewCollectorInput("");
    showSuccess(`Added ${name} as an authorised collector for ${child.firstName}.`);
    await appendAudit(
      "Collection Safety",
      `Added authorised collector "${name}" for ${child.firstName} ${child.lastName}`,
      "EYFS Collection Safety"
    );
  }

  function openSleepCheckModal(sleepLogId) {
    setSleepCheckModalLogId(sleepLogId);
    setCheckPosition("");
    setCheckBreathingNormal("");
    setCheckAdultInRoom(false);
    setCheckCotEmpty(false);
    setCheckNotes("");
    setSleepCheckError("");
  }

  async function handleSubmitStructuredSleepCheck(e) {
    e.preventDefault();
    if (isSavingSleepCheck || !sleepCheckModalLogId) return;
    const session = sleepLogs.find((s) => s.id === sleepCheckModalLogId);
    if (!session) return;
    const child = childrenRoster.find((c) => c.id === session.childId);
    const ageMonths = child ? calculateAgeInMonths(child.dob) : 24;
    const childLabel = child
      ? `${child.firstName} ${child.lastName}`
      : session.childLabel || "Child";

    if (!checkPosition) {
      setSleepCheckError("Select the sleeping position you observed.");
      return;
    }
    if (checkBreathingNormal !== "yes" && checkBreathingNormal !== "no") {
      setSleepCheckError("Confirm whether breathing is normal (Yes or No).");
      return;
    }
    if (ageMonths < 6 && !checkAdultInRoom) {
      setSleepCheckError(
        "EYFS Sept 2026: babies under 6 months must have an adult in the same room confirmed at every check."
      );
      return;
    }
    if (ageMonths <= 12 && !checkCotEmpty) {
      setSleepCheckError(
        "EYFS Sept 2026: babies aged 12 months and under must sleep in a clear cot with nothing else in it."
      );
      return;
    }

    setSleepCheckError("");
    setIsSavingSleepCheck(true);
    try {
      const nowIso = new Date().toISOString();
      const nowTime = formatLondonTime(nowIso);
      const breathingOk = checkBreathingNormal === "yes";

      const checkPayload = {
        setting_id: activeSetting.id,
        sleep_log_id: session.id,
        checked_at: nowIso,
        checked_by: accessToken ? currentUser.id : null,
        position: checkPosition,
        breathing_normal: breathingOk,
        adult_in_room_confirmed: ageMonths < 6 ? checkAdultInRoom : null,
        cot_empty_confirmed: ageMonths <= 12 ? checkCotEmpty : null,
        notes: checkNotes.trim() || null,
      };

      const checkRes = await persistSupabaseRecord(
        "/rest/v1/sleep_checks",
        { method: "POST", body: JSON.stringify(checkPayload) },
        "safer sleep check"
      );
      if (accessToken && !checkRes.synced) return;

      const summary = `${nowTime} · ${checkPosition} · Breathing ${
        breathingOk ? "normal" : "CONCERN"
      }`;
      const patchRes = await persistSupabaseRecord(
        `/rest/v1/sleep_logs?id=eq.${session.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            last_check_at: nowTime,
            last_check_summary: summary,
            position: checkPosition,
            breathing_normal: breathingOk,
          }),
        },
        "sleep log last check"
      );
      if (accessToken && !patchRes.synced) return;

      const savedCheckId =
        Array.isArray(checkRes.data) && checkRes.data[0]?.id
          ? checkRes.data[0].id
          : `sc-${Date.now()}`;
      setSleepChecks((prev) => [
        {
          id: savedCheckId,
          sleepLogId: session.id,
          checkedAt: nowIso,
          checkedBy: currentUser.id,
          position: checkPosition,
          breathingNormal: breathingOk,
          adultInRoomConfirmed: ageMonths < 6 ? checkAdultInRoom : null,
          cotEmptyConfirmed: ageMonths <= 12 ? checkCotEmpty : null,
          notes: checkNotes.trim(),
        },
        ...prev,
      ]);
      setSleepLogs((prev) =>
        prev.map((s) =>
          s.id === session.id
            ? {
                ...s,
                lastCheckAt: nowTime,
                position: checkPosition,
                breathingNormal: breathingOk,
              }
            : s
        )
      );
      setSleepCheckModalLogId(null);
      setCheckNotes("");
      setNowTick(Date.now());
      showSuccess(`Logged safer sleep check for ${childLabel} at ${nowTime}.`);
      await appendAudit(
        "Safer Sleep",
        `Logged sleep check for ${childLabel} at ${nowTime} (${checkPosition}, breathing ${
          breathingOk ? "normal" : "concern"
        })`,
        "EYFS Safer Sleep (Sept 2026)"
      );
    } finally {
      setIsSavingSleepCheck(false);
    }
  }

  async function handleStartSaferSleep(e) {
    e.preventDefault();
    const target = childrenRoster.find((c) => c.id === sleepChildId);
    if (!target) return;

    const openToday = childAttendance.some(
      (a) => a.childId === target.id && !a.signedOutAt && isTodayInLondon(a.signedInAt)
    );
    const signedInNow = openToday || (!accessToken && Boolean(target.checkedIn));
    if (!signedInNow) {
      showError(
        `${target.firstName} is not signed in today. Sign them in on the Floor tab before starting a sleep session.`
      );
      return;
    }

    const ageMonths = calculateAgeInMonths(target.dob);
    if (ageMonths < 6 && !sleepAdultInRoom) {
      showError(
        "EYFS Sept 2026: babies under 6 months must have an adult in the same room for every sleep."
      );
      return;
    }
    if (ageMonths <= 12 && !sleepCotEmpty) {
      showError(
        "EYFS Sept 2026: babies aged 12 months and under must only sleep in a cot with nothing else in it."
      );
      return;
    }

    const nowTime = formatLondonTime(new Date());
    const childLabel = `${target.firstName} ${target.lastName}`;
    const payload = {
      setting_id: activeSetting.id,
      child_id: target.id,
      child_label: childLabel,
      cot_identifier: ageMonths <= 12 ? "Clear cot (12m & under)" : "Sleep mat / cot",
      sleep_position: "Back",
      last_check_summary: `Started sleep at ${nowTime}`,
      is_active: true,
      started_at: nowTime,
      last_check_at: nowTime,
      adult_in_room_verified: sleepAdultInRoom,
      breathing_normal: true,
      position: "Back",
      staff_name: currentUser.name,
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/sleep_logs",
      { method: "POST", body: JSON.stringify(payload) },
      "safer sleep session"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `slp-${Date.now()}`;
    setSleepLogs((prev) => [
      {
        id: savedId,
        childId: target.id,
        childLabel,
        startedAt: nowTime,
        lastCheckAt: nowTime,
        endedAt: null,
        adultInRoomVerified: sleepAdultInRoom,
        breathingNormal: true,
        position: "Back",
        staffName: currentUser.name,
      },
      ...prev,
    ]);
    setSleepAdultInRoom(false);
    setSleepCotEmpty(false);
    setNowTick(Date.now());
    showSuccess(`Started safer sleep session for ${childLabel} at ${nowTime}.`);
    await appendAudit(
      "Safer Sleep",
      `Started safer sleep session for ${childLabel} at ${nowTime}`,
      "EYFS Safer Sleep (Sept 2026)"
    );
  }

  async function handleEndSleep(id) {
    const nowTime = formatLondonTime(new Date());
    const res = await persistSupabaseRecord(
      `/rest/v1/sleep_logs?id=eq.${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          ended_at: nowTime,
          is_active: false,
          last_check_summary: `Woke up at ${nowTime}`,
        }),
      },
      "sleep wake-up"
    );
    if (accessToken && !res.synced) return;

    setSleepLogs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, endedAt: nowTime } : s))
    );
    setNowTick(Date.now());
    showSuccess(`Ended sleep session at ${nowTime}.`);
  }

  async function handleAddItmpObservation(e) {
    e.preventDefault();
    if (!obsNotice.trim() || !obsRecognise.trim()) return;
    const payload = {
      setting_id: activeSetting.id,
      child_id: obsChildId,
      developmental_area: obsArea,
      notice: obsNotice.trim(),
      recognise: obsRecognise.trim(),
      respond: obsRespond.trim(),
      reflect: obsReflect.trim(),
      flag_for_discussion: obsFlagForDiscussion,
      practitioner: currentUser.name,
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      { method: "POST", body: JSON.stringify(payload) },
      "observation"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `obs-${Date.now()}`;
    setChildObservations((prev) => [
      {
        id: savedId,
        childId: obsChildId,
        developmentalArea: obsArea,
        notice: payload.notice,
        recognise: payload.recognise,
        respond: payload.respond,
        reflect: payload.reflect,
        flagForDiscussion: obsFlagForDiscussion,
        linkedIlpId: null,
        practitioner: currentUser.name,
        createdAt: getLondonDateKey(new Date()),
      },
      ...prev,
    ]);
    setObsNotice("");
    setObsRecognise("");
    setObsRespond("");
    setObsReflect("");
    setObsFlagForDiscussion(false);
    showSuccess("Saved In-the-Moment observation.");
  }

  async function handleQuickLinkObsToIlp(obsId, ilpId) {
    const res = await persistSupabaseRecord(
      `/rest/v1/child_observations?id=eq.${obsId}`,
      { method: "PATCH", body: JSON.stringify({ linked_ilp_id: ilpId || null }) },
      "observation ILP link"
    );
    if (accessToken && !res.synced) return;

    setChildObservations((prev) =>
      prev.map((o) => (o.id === obsId ? { ...o, linkedIlpId: ilpId || null } : o))
    );
    showSuccess(ilpId ? "Linked observation to support plan." : "Removed support plan link.");
  }

  async function handleSaveMedConsent(e) {
    e.preventDefault();
    if (!consentMedName.trim() || !consentDose.trim() || !consentParentSig.trim()) return;
    const today = getLondonDateKey(new Date());
    const parsedTimes = parseDoseTimesInput(consentDoseTimes);
    const payload = {
      setting_id: activeSetting.id,
      child_id: consentChildId,
      medicine_name: consentMedName.trim(),
      authorised_dose: consentDose.trim(),
      dose_times: parsedTimes,
      frequency: consentFrequency.trim() || null,
      signed_by_parent: consentParentSig.trim(),
      recorded_at: today,
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/medication_consents",
      { method: "POST", body: JSON.stringify(payload) },
      "medication consent"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `mc-${Date.now()}`;
    setMedConsents((prev) => [
      {
        id: savedId,
        childId: consentChildId,
        medicineName: payload.medicine_name,
        authorisedDose: payload.authorised_dose,
        doseTimes: parsedTimes,
        frequency: consentFrequency.trim(),
        signedByParent: payload.signed_by_parent,
        recordedAt: today,
      },
      ...prev,
    ]);
    setConsentMedName("");
    setConsentDose("");
    setConsentDoseTimes("");
    setConsentFrequency("");
    setConsentParentSig("");
    showSuccess("Saved written parental medication consent.");
  }

  async function handleLogMarDose(e) {
    e.preventDefault();
    if (isSavingMarDose) return;
    const consent = medConsents.find((m) => m.id === marConsentId && m.childId === marChildId);
    if (!consent) {
      showError("Written parental consent is required before administering any medicine.");
      return;
    }
    if (!marDoseGiven.trim()) {
      showError("Please enter the dose administered.");
      return;
    }
    const target = childrenRoster.find((c) => c.id === marChildId);
    const childLabel = target ? `${target.firstName} ${target.lastName}` : "Child";
    const nowIso = new Date().toISOString();
    const nowTime = formatLondonTime(nowIso);

    setIsSavingMarDose(true);
    try {
      const payload = {
        setting_id: activeSetting.id,
        child_id: marChildId,
        child_label: childLabel,
        consent_id: consent.id,
        medication_name: consent.medicineName,
        medicine_name: consent.medicineName,
        dosage: marDoseGiven.trim(),
        dose_given: marDoseGiven.trim(),
        time_given: nowTime,
        administered_by: currentUser.name,
        witnessed_by: marWitness.trim() || null,
      };

      const res = await persistSupabaseRecord(
        "/rest/v1/medication_logs",
        { method: "POST", body: JSON.stringify(payload) },
        "medication dose"
      );
      if (accessToken && !res.synced) return;

      const savedId =
        Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `mar-${Date.now()}`;
      setMarLogs((prev) => [
        {
          id: savedId,
          childId: marChildId,
          childLabel,
          consentId: consent.id,
          medicineName: consent.medicineName,
          doseGiven: payload.dosage,
          timeGiven: nowTime,
          createdAt: nowIso,
          administeredBy: currentUser.name,
          witnessedBy: marWitness.trim(),
          parentInformedAt: "",
        },
        ...prev,
      ]);
      setMarDoseGiven("");
      setMarWitness("");
      showSuccess(`Recorded ${consent.medicineName} (${payload.dosage}) for ${childLabel}.`);
      await appendAudit(
        "Medication",
        `Administered ${consent.medicineName} (${payload.dosage}) to ${childLabel}`,
        "EYFS Medicines Administration"
      );
    } finally {
      setIsSavingMarDose(false);
    }
  }

  async function handleMarkMarParentInformed(id) {
    const nowTime = formatLondonTime(new Date());
    const res = await persistSupabaseRecord(
      `/rest/v1/medication_logs?id=eq.${id}`,
      { method: "PATCH", body: JSON.stringify({ parent_informed_at: nowTime }) },
      "MAR parent notification"
    );
    if (accessToken && !res.synced) return;

    setMarLogs((prev) =>
      prev.map((m) => (m.id === id ? { ...m, parentInformedAt: nowTime } : m))
    );
    showSuccess(`Marked parent informed at ${nowTime}.`);
  }

  async function handleLogAccident(e) {
    e.preventDefault();
    if (!accDesc.trim() || !accFirstAid.trim()) return;
    const target = childrenRoster.find((c) => c.id === accChildId);
    const childLabel = target ? `${target.firstName} ${target.lastName}` : "Child";
    const today = getLondonDateKey(new Date());
    const nowTime = formatLondonTime(new Date());
    const payload = {
      setting_id: activeSetting.id,
      child_id: accChildId,
      child_label: childLabel,
      date: today,
      time: nowTime,
      location: accLocation.trim() || "Nursery floor",
      description: accDesc.trim(),
      first_aid: accFirstAid.trim(),
      serious_ofsted: accSeriousOfsted,
      staff_name: currentUser.name,
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/accident_reports",
      { method: "POST", body: JSON.stringify(payload) },
      "accident report"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `acc-${Date.now()}`;
    setAccidentReports((prev) => [
      {
        id: savedId,
        childId: accChildId,
        childNameFallback: childLabel,
        date: today,
        time: nowTime,
        location: payload.location,
        description: payload.description,
        firstAid: payload.first_aid,
        seriousOfsted: accSeriousOfsted,
      },
      ...prev,
    ]);
    setAccLocation("");
    setAccDesc("");
    setAccFirstAid("");
    setAccSeriousOfsted(false);
    showSuccess(`Recorded accident for ${childLabel}.`);
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!msgText.trim()) return;
    const nowTime = formatLondonTime(new Date());
    const payload = {
      setting_id: activeSetting.id,
      child_id: msgChildId,
      sender: currentUser.name,
      text: msgText.trim(),
      timestamp: nowTime,
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/messages",
      { method: "POST", body: JSON.stringify(payload) },
      "family message"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `msg-${Date.now()}`;
    setMessages((prev) => [
      {
        id: savedId,
        childId: msgChildId,
        sender: currentUser.name,
        text: payload.text,
        timestamp: nowTime,
      },
      ...prev,
    ]);
    setMsgText("");
    showSuccess("Message sent.");
  }

  async function handleGuardianSubmitHomeVoice(e, child) {
    e.preventDefault();
    if (!guardianHomeVoiceText.trim() || !child) return;
    const payload = {
      setting_id: activeSetting.id,
      child_id: child.id,
      developmental_area: "Communication & Language",
      notice: `[Parent Portal — ${guardianHomeVoiceCategory}] ${guardianHomeVoiceText.trim()}`,
      recognise: "Parent / Carer home voice",
      parent_voice_category: guardianHomeVoiceCategory,
      parent_carer_contribution: guardianHomeVoiceText.trim(),
      practitioner: currentUser.name,
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      { method: "POST", body: JSON.stringify(payload) },
      "home update"
    );
    if (accessToken && !res.synced) return;

    const savedId =
      Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : `obs-${Date.now()}`;
    setChildObservations((prev) => [
      {
        id: savedId,
        childId: child.id,
        developmentalArea: "Communication & Language",
        notice: payload.notice,
        recognise: payload.recognise,
        respond: "",
        reflect: "",
        flagForDiscussion: false,
        linkedIlpId: null,
        practitioner: currentUser.name,
        createdAt: getLondonDateKey(new Date()),
      },
      ...prev,
    ]);
    setGuardianHomeVoiceText("");
    showSuccess("Shared home update with your child's key person.");
  }

  async function handleGuardianRotatePin(e, childId) {
    e.preventDefault();
    const cleaned = guardianPinInput.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      showError("Collection PIN must be exactly 4 digits.");
      return;
    }
    if (accessToken && supabaseCfg.url) {
      try {
        await supabaseFetch("/rest/v1/rpc/set_child_collection_pin", {
          method: "POST",
          body: JSON.stringify({ p_child_id: childId, p_pin: cleaned }),
        });
      } catch (err) {
        showError(`Could not update Collection PIN: ${err?.message || "unknown error"}`);
        return;
      }
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, collectionPin: cleaned } : c))
    );
    setGuardianPinInput("");
    showSuccess("Updated 4-digit Collection PIN.");
    await appendAudit(
      "Security",
      `Rotated Collection PIN for child (${childId})`,
      "EYFS Collection Safety"
    );
  }

  function handleExportChildSarPack(child) {
    const obs = childObservations.filter((o) => o.childId === child.id);
    const lines = [
      `AP CARE — SUBJECT ACCESS REQUEST (SAR) PACK`,
      `Setting: ${activeSetting.name} (URN: ${activeSetting.urn || "N/A"})`,
      `Generated: ${formatUkDate(new Date())}`,
      ``,
      `CHILD DETAILS`,
      `Name: ${child.firstName} ${child.lastName}`,
      `Date of Birth: ${formatUkDate(child.dob)}`,
      `Allergies: ${child.allergies || "None"}`,
      `Guardian: ${child.guardianName} (${child.guardianPhone})`,
      `Emergency Contact: ${child.emergencyContact}`,
      ``,
      `OBSERVATIONS (${obs.length})`,
      ...obs.map((o) => `- [${formatUkDate(o.createdAt)}] (${o.developmentalArea}) ${o.notice}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SAR_${child.firstName}_${child.lastName}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showSuccess(`Exported SAR pack for ${child.firstName} ${child.lastName}.`);
  }

  // ============================================================================
  // LOGIN VIEW
  // ============================================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] text-[#1C1917] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#0B5D44] text-white flex items-center justify-center font-bold text-sm">
              AP
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1C1917]">AP Care</h1>
              <p className="text-sm text-[#57534E]">Early Years Nursery Management</p>
            </div>
          </div>

          {loginError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
            >
              {loginError}
            </div>
          )}

          {supabaseCfg.url && supabaseCfg.anonKey ? (
            <form onSubmit={handleLiveSignIn} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1917] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@nursery.co.uk"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1917] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                />
              </div>
              <button
                type="submit"
                disabled={isSigningIn}
                className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white text-sm font-semibold"
              >
                {isSigningIn ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#57534E]">
                Local preview mode (no Supabase environment variables attached). Choose a workspace
                to preview:
              </p>
              <button
                type="button"
                onClick={() => handleEnterPreviewSession("site_owner")}
                className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white text-sm font-semibold"
              >
                Open Staff Preview
              </button>
              <button
                type="button"
                onClick={() => handleEnterPreviewSession("guardian")}
                className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917] text-sm font-semibold"
              >
                Open Parent Preview
              </button>
            </div>
          )}

          <p className="text-xs text-center text-[#57534E]">
            Zero browser storage · Session clears automatically on lock or reload
          </p>
        </div>
      </div>
    );
  }

  // Active modals & Floor derived data
  const profChild = profileChildId
    ? childrenRoster.find((c) => c.id === profileChildId)
    : null;
  const profStaff = profileStaffId
    ? scrEntries.find((s) => s.id === profileStaffId)
    : null;
  const staffPickerRoom = staffPickerRoomId
    ? rooms.find((r) => String(r.id) === String(staffPickerRoomId))
    : null;
  const activeCheckSleepLog = sleepCheckModalLogId
    ? sleepLogs.find((s) => s.id === sleepCheckModalLogId)
    : null;
  const activeCheckChild = activeCheckSleepLog
    ? childrenRoster.find((c) => c.id === activeCheckSleepLog.childId)
    : null;
  const activeCheckAgeMonths = activeCheckChild ? calculateAgeInMonths(activeCheckChild.dob) : 24;

  const portalChild =
    activeChildrenRoster.find((c) => c.id === portalChildId) || activeChildrenRoster[0] || null;
  const todayUkLabel = formatUkDate(new Date());
  const sleepIntervalMinutes = Number(activeSetting.sleepCheckIntervalMinutes || 10);

  const openChildAttToday = childAttendance.filter(
    (a) => !a.signedOutAt && isTodayInLondon(a.signedInAt)
  );
  const openStaffAttToday = staffAttendance.filter(
    (a) => !a.signedOutAt && isTodayInLondon(a.signedInAt)
  );

  const isChildInToday = (child) =>
    openChildAttToday.some((a) => a.childId === child.id) ||
    (!accessToken && Boolean(child.checkedIn));

  const getChildSignedInTime = (child) => {
    const open = openChildAttToday.find((a) => a.childId === child.id);
    if (open) return formatLondonTime(open.signedInAt);
    return child.checkedInAt || "";
  };

  const getActiveSleepForChild = (childId) =>
    sleepLogs.find((s) => s.childId === childId && !s.endedAt) || null;

  const childrenInTodayList = activeChildrenRoster.filter(isChildInToday);
  const asleepNowCount = sleepLogs.filter((s) => !s.endedAt).length;
  const allergiesInCount = childrenInTodayList.filter(
    (c) =>
      c.allergies &&
      c.allergies.toLowerCase() !== "none" &&
      c.allergies.toLowerCase() !== "none recorded"
  ).length;

  // Compute live "Needs attention now" alerts (most urgent first: Ratio -> Safer Sleep -> Medicine)
  const roomMetrics = rooms.map((room, idx) => {
    const bookedChildren = activeChildrenRoster.filter(
      (c) => String(c.roomId) === String(room.id) || (!c.roomId && idx === 0)
    );
    const signedInChildren = bookedChildren.filter(isChildInToday);
    const signedInStaffRows = openStaffAttToday.filter(
      (a) => String(a.roomId) === String(room.id)
    );
    const signedInStaffObjs = signedInStaffRows
      .map((row) => scrEntries.find((s) => s.id === row.staffId))
      .filter(Boolean);
    const eligibleRoomStaff = signedInStaffObjs.filter(
      (st) => getStaffRatioEligibility(st).countsInRatio
    );
    const hasTeacherInRoom = eligibleRoomStaff.some((st) => st.hasQtsEypsEyts);
    const fractionalNeeded = signedInChildren.reduce((sum, child) => {
      const band = getChildStatutoryBand(child.dob, hasTeacherInRoom);
      return sum + 1 / band.ratio;
    }, 0);
    const requiredStaff = signedInChildren.length === 0 ? 0 : Math.ceil(fractionalNeeded);
    const deficit = Math.max(0, requiredStaff - eligibleRoomStaff.length);

    return {
      room,
      bookedChildren,
      signedInChildren,
      eligibleRoomStaff,
      hasTeacherInRoom,
      requiredStaff,
      deficit,
    };
  });

  const attentionAlerts = [];

  // 1. Ratio alerts (#B42318)
  roomMetrics.forEach((rm) => {
    if (rm.deficit > 0) {
      attentionAlerts.push({
        id: `alert-ratio-${rm.room.id}`,
        category: "Ratio",
        borderColor: "#B42318",
        categoryColor: "#B42318",
        title: `${rm.room.name} is below ratio`,
        detail: `${rm.signedInChildren.length} children in, ${rm.eligibleRoomStaff.length} staff signed in. Needs ${rm.requiredStaff}.`,
        actionLabel: "Sign staff in",
        onAction: () => setStaffPickerRoomId(rm.room.id),
      });
    }
  });

  // 2. Safer sleep alerts (#B54708)
  sleepLogs
    .filter((s) => !s.endedAt)
    .forEach((session) => {
      const checksForSession = sleepChecks.filter((sc) => sc.sleepLogId === session.id);
      const status = evaluateSleepCheckStatus(
        session,
        checksForSession,
        sleepIntervalMinutes,
        nowTick
      );
      if (status.isDueSoon || status.isOverdue) {
        const child = childrenRoster.find((c) => c.id === session.childId);
        const childName = child
          ? `${child.firstName} ${child.lastName}`
          : session.childLabel || "Child";
        const childRoom = child
          ? rooms.find((r) => String(r.id) === String(child.roomId))
          : null;
        attentionAlerts.push({
          id: `alert-sleep-${session.id}`,
          category: "Safer sleep",
          borderColor: "#B54708",
          categoryColor: "#B54708",
          title: status.isOverdue
            ? `${childName} – sleep check overdue by ${status.overdueMinutes} min`
            : `${childName} – sleep check due ${status.nextDueTimeLabel}`,
          detail: `Asleep in ${childRoom?.name || "room"} since ${
            session.startedAt
          }. Record position and breathing.`,
          actionLabel: "Log check",
          onAction: () => openSleepCheckModal(session.id),
        });
      }
    });

  // 3. Medicine alerts (#1D4ED8)
  const todayLondonKey = getLondonDateKey(new Date(nowTick));
  medConsents.forEach((consent) => {
    const child = activeChildrenRoster.find((c) => c.id === consent.childId);
    if (!child || !isChildInToday(child)) return;
    const times = Array.isArray(consent.doseTimes) ? consent.doseTimes : [];
    if (times.length === 0) return;

    const dosesTodayForConsent = marLogs.filter((m) => {
      if (m.childId !== consent.childId) return false;
      const matchesConsent =
        m.consentId === consent.id || m.medicineName === consent.medicineName;
      if (!matchesConsent) return false;
      return !m.createdAt || getLondonDateKey(m.createdAt) === todayLondonKey;
    });

    times.forEach((schedTime) => {
      const schedDate = parseTimeToTodayDate(schedTime);
      const alreadyGiven =
        times.length === 1
          ? dosesTodayForConsent.length > 0
          : dosesTodayForConsent.some((m) => {
              const givenDate = parseTimeToTodayDate(m.timeGiven);
              if (!schedDate || !givenDate) return false;
              return Math.abs(givenDate.getTime() - schedDate.getTime()) <= 90 * 60000;
            });

      if (!alreadyGiven) {
        attentionAlerts.push({
          id: `alert-med-${consent.id}-${schedTime}`,
          category: "Medicine",
          borderColor: "#1D4ED8",
          categoryColor: "#1D4ED8",
          title: `${child.firstName} ${child.lastName} – dose due ${schedTime}`,
          detail: `Written consent on file (${consent.medicineName}, ${consent.authorisedDose}). Tell parent the same day.`,
          actionLabel: "Record dose",
          onAction: () => {
            setMarChildId(consent.childId);
            setMarConsentId(consent.id);
            setMarDoseGiven(consent.authorisedDose || "");
            setActiveTab("health");
          },
        });
      }
    });
  });

  const NAV_TABS = [
    { id: "floor", label: t("floor"), icon: "users" },
    { id: "itmp", label: t("itmp"), icon: "eye", badge: itmpFlaggedCount },
    { id: "health", label: t("health"), icon: "heart" },
    { id: "send", label: t("send"), icon: "sparkles", badge: apdrDueCount },
    { id: "family", label: t("family"), icon: "home" },
    ...(currentUser.role === "site_owner" || currentUser.role === "setting_manager_dsl"
      ? [{ id: "dsl", label: t("dsl"), icon: "shield" }]
      : []),
  ];

  const sleepSelectedChild = childrenRoster.find((c) => c.id === sleepChildId);
  const sleepSelectedAgeMonths = sleepSelectedChild
    ? calculateAgeInMonths(sleepSelectedChild.dob)
    : 24;

  // ============================================================================
  // MAIN WORKSPACE SHELL
  // ============================================================================

  return (
    <div
      dir={activeLangMeta.dir}
      className="min-h-screen bg-[#F5F4F0] text-[#1C1917] font-sans overflow-x-hidden"
    >
      {/* HEADER */}
      <header className="bg-white border-b border-[#E7E5E0] sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-3.5 pb-2 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Brand & Context */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 shrink-0 rounded-xl bg-[#0B5D44] text-white flex items-center justify-center font-bold text-sm">
                AP
              </div>
              <div className="min-w-0">
                <h1 className="text-[17px] font-bold text-[#1C1917] truncate">
                  {activeSetting.name}
                </h1>
                <p className="text-sm text-[#57534E] truncate">
                  {todayUkLabel} · {currentUser.name} · {currentUser.roleLabel}
                </p>
              </div>
            </div>

            {/* Right: Search, Fire Roll Call stub, Sync, Language, Portal toggle, Quiet Lock */}
            <div className="flex flex-wrap items-center gap-2">
              {activeTab === "floor" && (
                <div className="relative">
                  <label htmlFor="floor-search-children" className="sr-only">
                    Search children
                  </label>
                  <input
                    id="floor-search-children"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search children..."
                    className="min-h-[44px] w-48 sm:w-56 rounded-xl border border-[#D6D3CD] bg-white px-3.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                  />
                </div>
              )}

              {currentUser.role !== "guardian" && (
                <button
                  type="button"
                  disabled={isSavingRollCall}
                  onClick={() => (activeRollCall ? handleEndRollCall() : handleStartRollCall())}
                  className={`min-h-[44px] rounded-xl border-2 border-[#B42318] px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44] disabled:opacity-60 ${
                    activeRollCall
                      ? "bg-[#B42318] text-white hover:bg-rose-800"
                      : "bg-white hover:bg-[#FDECEA] text-[#B42318]"
                  }`}
                >
                  {activeRollCall ? "End roll call" : "Fire roll call"}
                </button>
              )}

              {accessToken && (
                <button
                  type="button"
                  disabled={isSyncingDb}
                  onClick={() =>
                    loadTenantFromSupabase(
                      accessToken,
                      currentUser.id,
                      currentUser.email,
                      currentUser.name
                    )
                  }
                  className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44] ${
                    !isOnline || dbSyncStatus === "error"
                      ? "border-rose-300 bg-rose-50 text-rose-900"
                      : "border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917]"
                  }`}
                >
                  {isSyncingDb
                    ? t("syncing")
                    : !isOnline
                    ? "Offline"
                    : dbSyncStatus === "live"
                    ? t("dbLive")
                    : t("syncDb")}
                </button>
              )}

              <select
                aria-label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-2.5 text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              {currentUser.role !== "guardian" && (
                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab === "portal" ? "floor" : "portal")}
                  className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917] px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                >
                  {activeTab === "portal" ? t("staffView") : t("parentPortal")}
                </button>
              )}

              <button
                type="button"
                onClick={handleLockAndWipe}
                className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-100 text-[#57534E] px-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
              >
                {t("lock")}
              </button>
            </div>
          </div>

          {/* NAVIGATION TABS */}
          {currentUser.role !== "guardian" && activeTab !== "portal" && (
            <nav aria-label="Primary navigation" className="flex flex-wrap gap-1 -mb-2">
              {NAV_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 text-sm border-b-[3px] transition focus:outline-none focus:ring-2 focus:ring-[#0B5D44] ${
                      isActive
                        ? "border-[#0B5D44] text-[#0B5D44] font-bold"
                        : "border-transparent text-[#57534E] hover:text-[#1C1917] font-medium"
                    }`}
                  >
                    <Icon name={tab.icon} />
                    <span>{tab.label}</span>
                    {tab.badge > 0 && (
                      <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-xs font-bold">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* INLINE STATUS BANNER (HONEST 2xx SUCCESS / PERSISTENT ERROR) */}
        {statusBanner && (
          <div
            role={statusTone === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-2xl border px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3 ${
              statusTone === "error"
                ? "border-rose-300 bg-[#FDECEA] text-[#8F1D14]"
                : "border-emerald-200 bg-[#E3F1EA] text-[#0B5D44]"
            }`}
          >
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="min-h-[36px] rounded-lg px-2.5 text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ONE-TIME INITIAL COLLECTION PIN REVEAL */}
        {revealedInitialPin && (
          <div className="rounded-2xl border border-amber-300 bg-[#FEF0C7] px-4 py-3 text-sm text-[#7A2E0E] flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>{revealedInitialPin.childName}</strong> initial 4-digit Collection PIN:{" "}
              <span className="font-mono font-bold tracking-widest">
                {revealedInitialPin.visible ? revealedInitialPin.pin : "••••"}
              </span>{" "}
              (shown once — stored hashed on the server).
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRevealedInitialPin((prev) =>
                    prev ? { ...prev, visible: !prev.visible } : null
                  )
                }
                className="min-h-[36px] rounded-lg border border-amber-400 bg-white px-3 text-xs font-semibold text-[#7A2E0E]"
              >
                {revealedInitialPin.visible ? "Hide PIN" : "Reveal PIN once"}
              </button>
              <button
                type="button"
                onClick={() => setRevealedInitialPin(null)}
                className="min-h-[36px] rounded-lg px-2.5 text-xs font-bold underline"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* STAGE 5: ACTIVE FIRE ROLL CALL PANEL (ABOVE EVERYTHING) */}
        {activeRollCall && currentUser.role !== "guardian" && (
          <section
            aria-labelledby="fire-roll-call-heading"
            className="rounded-2xl border-2 border-[#B42318] bg-white p-5 space-y-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E5E0] pb-3">
              <div>
                <h2 id="fire-roll-call-heading" className="text-lg font-bold text-[#B42318]">
                  Fire roll call
                </h2>
                <p className="text-base font-bold text-[#1C1917] mt-0.5">
                  {rollCallEntries.filter((e) => Boolean(e.accountedAt)).length} of{" "}
                  {rollCallEntries.length} children accounted for
                </p>
                <p className="text-sm text-[#57534E]">
                  Started at {formatLondonTime(activeRollCall.startedAt)} · Register snapshot locked
                  from start of roll call.
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingRollCall}
                onClick={handleEndRollCall}
                className="min-h-[44px] rounded-xl bg-[#B42318] hover:bg-rose-800 disabled:opacity-60 text-white px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
              >
                End roll call
              </button>
            </div>

            {rollCallEntries.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                No children were signed in when this roll call started.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {rollCallEntries.map((entry) => {
                  const isSafe = Boolean(entry.accountedAt);
                  return (
                    <button
                      key={entry.childId}
                      type="button"
                      aria-pressed={isSafe}
                      onClick={() => handleToggleRollCallChild(entry.childId)}
                      className={`min-h-[56px] rounded-xl border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition focus:outline-none focus:ring-2 focus:ring-[#0B5D44] ${
                        isSafe
                          ? "border-[#0B5D44] bg-[#E3F1EA] text-[#0B5D44]"
                          : "border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-base font-bold truncate">{entry.childName}</p>
                        {entry.roomName && (
                          <p className="text-[13px] text-[#57534E] truncate">{entry.roomName}</p>
                        )}
                      </div>
                      <span className="shrink-0 text-sm font-bold">
                        {isSafe
                          ? `✓ Safe ${formatLondonTime(entry.accountedAt)}`
                          : "Tap to mark safe"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rounded-xl bg-[#F5F4F0] px-4 py-3 text-sm text-[#1C1917]">
              <strong>Staff signed in ({openStaffAttToday.length}):</strong>{" "}
              {openStaffAttToday.length === 0
                ? "No staff currently signed in."
                : openStaffAttToday
                    .map((row) => {
                      const st = scrEntries.find((s) => s.id === row.staffId);
                      const rm = rooms.find((r) => String(r.id) === String(row.roomId));
                      return `${st ? st.name : "Staff"} (${rm ? rm.name : "No room"})`;
                    })
                    .join(" · ")}
            </div>
          </section>
        )}

        {/* TAB 1: FLOOR DASHBOARD (STAGE 5) */}
        {activeTab === "floor" && (
          <div className="space-y-6">
            {/* NEEDS ATTENTION NOW */}
            <section aria-labelledby="attention-heading" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="attention-heading" className="text-base font-bold text-[#1C1917]">
                  Needs attention now
                </h2>
                <span className="text-[13px] text-[#57534E]">
                  Sleep check interval: {sleepIntervalMinutes} min · Live updates every 30s
                </span>
              </div>

              {attentionAlerts.length === 0 ? (
                <div className="rounded-2xl border border-emerald-200 bg-[#E3F1EA] px-5 py-4 text-sm font-semibold text-[#0B5D44]">
                  All clear – no safety actions due.
                </div>
              ) : (
                <div className="flex flex-wrap gap-4">
                  {attentionAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      style={{ borderTopWidth: "5px", borderTopColor: alert.borderColor }}
                      className="flex-1 min-w-[280px] basis-[300px] rounded-2xl border border-[#E7E5E0] bg-white p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p
                          style={{ color: alert.categoryColor }}
                          className="text-xs font-bold uppercase tracking-wider"
                        >
                          {alert.category}
                        </p>
                        <h3 className="text-base font-bold text-[#1C1917] leading-snug">
                          {alert.title}
                        </h3>
                        <p className="text-sm text-[#57534E]">{alert.detail}</p>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={alert.onAction}
                          className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                        >
                          {alert.actionLabel}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* TODAY AT A GLANCE */}
            <section aria-labelledby="glance-heading" className="space-y-3">
              <h2 id="glance-heading" className="text-base font-bold text-[#1C1917]">
                Today at a glance
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#E7E5E0] bg-white p-4">
                  <p className="text-[28px] font-bold text-[#1C1917] leading-tight">
                    {childrenInTodayList.length} / {activeChildrenRoster.length}
                  </p>
                  <p className="text-sm text-[#57534E] mt-1">Children in (of enrolled)</p>
                </div>
                <div className="rounded-2xl border border-[#E7E5E0] bg-white p-4">
                  <p className="text-[28px] font-bold text-[#1C1917] leading-tight">
                    {openStaffAttToday.length}
                  </p>
                  <p className="text-sm text-[#57534E] mt-1">Staff signed in</p>
                </div>
                <div className="rounded-2xl border border-[#E7E5E0] bg-white p-4">
                  <p className="text-[28px] font-bold text-[#1C1917] leading-tight">
                    {asleepNowCount}
                  </p>
                  <p className="text-sm text-[#57534E] mt-1">Asleep now</p>
                </div>
                <div className="rounded-2xl border border-[#E7E5E0] bg-white p-4">
                  <p className="text-[28px] font-bold text-[#1C1917] leading-tight">
                    {allergiesInCount}
                  </p>
                  <p className="text-sm text-[#57534E] mt-1">Children with allergies in</p>
                </div>
              </div>
            </section>

            {/* ROOMS AND REGISTER */}
            <section aria-labelledby="rooms-register-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="rooms-register-heading" className="text-lg font-bold text-[#1C1917]">
                    {t("fireRegisterTitle")}
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    EYFS note: statutory ratios apply across the whole setting, not strictly room by
                    room. Ratios are calculated from each child&apos;s date of birth.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddChild((v) => !v)}
                  className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917] px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                >
                  {showAddChild ? t("cancelBtn") : t("enrolChildBtn")}
                </button>
              </div>

              {showAddChild && (
                <form
                  onSubmit={handleAddChild}
                  className="rounded-2xl border border-[#E7E5E0] bg-white p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                >
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      First name *
                    </label>
                    <input
                      required
                      value={newChild.firstName}
                      onChange={(e) => setNewChild((p) => ({ ...p, firstName: e.target.value }))}
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      Last name *
                    </label>
                    <input
                      required
                      value={newChild.lastName}
                      onChange={(e) => setNewChild((p) => ({ ...p, lastName: e.target.value }))}
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      Date of birth *
                    </label>
                    <input
                      required
                      type="date"
                      value={newChild.dob}
                      onChange={(e) => setNewChild((p) => ({ ...p, dob: e.target.value }))}
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">Room</label>
                    <select
                      value={newChild.roomId}
                      onChange={(e) => setNewChild((p) => ({ ...p, roomId: e.target.value }))}
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      Allergies / dietary needs
                    </label>
                    <input
                      placeholder="Leave blank if none"
                      value={newChild.allergies}
                      onChange={(e) => setNewChild((p) => ({ ...p, allergies: e.target.value }))}
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      Guardian name
                    </label>
                    <input
                      value={newChild.guardianName}
                      onChange={(e) =>
                        setNewChild((p) => ({ ...p, guardianName: e.target.value }))
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1C1917] mb-1">
                      Guardian phone
                    </label>
                    <input
                      value={newChild.guardianPhone}
                      onChange={(e) =>
                        setNewChild((p) => ({ ...p, guardianPhone: e.target.value }))
                      }
                      className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-end justify-end gap-2">
                    <button
                      type="submit"
                      disabled={isSavingChild}
                      className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white px-5 text-sm font-semibold"
                    >
                      {isSavingChild ? "Saving..." : "Enrol child"}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap gap-4">
                {roomMetrics.map((rm) => {
                  const {
                    room,
                    bookedChildren,
                    signedInChildren,
                    eligibleRoomStaff,
                    hasTeacherInRoom,
                    requiredStaff,
                    deficit,
                  } = rm;
                  const roomVisibleChildren = bookedChildren.filter((c) => {
                    const q = searchQuery.trim().toLowerCase();
                    if (!q) return true;
                    return `${c.firstName} ${c.lastName}`.toLowerCase().includes(q);
                  });

                  return (
                    <div
                      key={room.id}
                      className={`flex-1 min-w-[300px] basis-[340px] rounded-2xl border bg-white p-5 flex flex-col gap-4 ${
                        deficit > 0 ? "border-[#E9A39B]" : "border-[#E7E5E0]"
                      }`}
                    >
                      <div className="space-y-1.5 border-b border-[#E7E5E0] pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[18px] font-bold text-[#1C1917] leading-snug">
                            {room.name}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold ${
                              signedInChildren.length === 0
                                ? "bg-[#EFEDE8] text-[#44403C]"
                                : deficit > 0
                                ? "bg-[#FDECEA] text-[#8F1D14]"
                                : "bg-[#E3F1EA] text-[#0B5D44]"
                            }`}
                          >
                            {signedInChildren.length === 0
                              ? "No children in"
                              : deficit > 0
                              ? `Needs ${deficit} more staff`
                              : "Ratio met"}
                          </span>
                        </div>
                        <p className="text-sm text-[#57534E]">
                          {room.ageBand || "Early years"} · ratio 1:
                          {hasTeacherInRoom && getRoomExpectedBand(room) === "age_3_plus"
                            ? "13 (QTS/EYTS)"
                            : room.ratio}
                        </p>
                        <p className="text-sm text-[#1C1917]">
                          <strong>{signedInChildren.length}</strong> children in ·{" "}
                          <strong>{eligibleRoomStaff.length}</strong> staff in · needs{" "}
                          <strong>{requiredStaff}</strong>
                        </p>
                      </div>

                      <div className="divide-y divide-[#E7E5E0]">
                        {bookedChildren.length === 0 ? (
                          <p className="py-4 text-sm text-[#57534E]">No children booked today.</p>
                        ) : roomVisibleChildren.length === 0 ? (
                          <p className="py-4 text-sm text-[#57534E]">No matches in this room.</p>
                        ) : (
                          roomVisibleChildren.map((child) => {
                            const ageMonths = calculateAgeInMonths(child.dob);
                            const childIn = isChildInToday(child);
                            const inSince = getChildSignedInTime(child);
                            const activeSleep = getActiveSleepForChild(child.id);
                            const sleepStatus = activeSleep
                              ? evaluateSleepCheckStatus(
                                  activeSleep,
                                  sleepChecks.filter((sc) => sc.sleepLogId === activeSleep.id),
                                  sleepIntervalMinutes,
                                  nowTick
                                )
                              : null;
                            const mismatchNote = getRoomMismatchNote(child, room);
                            const hasAllergy =
                              child.allergies &&
                              child.allergies.toLowerCase() !== "none" &&
                              child.allergies.toLowerCase() !== "none recorded";
                            const collectorsList =
                              Array.isArray(child.authorisedCollectors) &&
                              child.authorisedCollectors.length > 0
                                ? child.authorisedCollectors
                                : child.guardianName
                                ? [child.guardianName]
                                : [];

                            return (
                              <div key={child.id} className="py-3.5 space-y-2.5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div className="space-y-1 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => setProfileChildId(child.id)}
                                      className="text-base font-semibold text-[#0B5D44] underline hover:text-[#08402F] text-left focus:outline-none focus:ring-2 focus:ring-[#0B5D44] rounded"
                                    >
                                      {child.firstName} {child.lastName}
                                    </button>
                                    <p className="text-sm text-[#57534E]">
                                      {Math.floor(ageMonths / 12)}y {ageMonths % 12}m ·{" "}
                                      {activeSleep
                                        ? `Asleep since ${activeSleep.startedAt}`
                                        : childIn
                                        ? `In since ${inSince || "today"}`
                                        : "Not in today"}
                                    </p>
                                    {mismatchNote && (
                                      <p className="text-[13px] text-[#57534E]">{mismatchNote}</p>
                                    )}
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      {activeSleep && sleepStatus && (
                                        <button
                                          type="button"
                                          onClick={() => openSleepCheckModal(activeSleep.id)}
                                          className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44] ${
                                            sleepStatus.isDueSoon || sleepStatus.isOverdue
                                              ? "bg-[#FEF0C7] text-[#7A2E0E]"
                                              : "bg-[#E3F1EA] text-[#0B5D44]"
                                          }`}
                                        >
                                          {sleepStatus.isOverdue
                                            ? `Sleep check overdue (${sleepStatus.overdueMinutes}m)`
                                            : sleepStatus.isDueSoon
                                            ? `Sleep check due ${sleepStatus.nextDueTimeLabel}`
                                            : `Sleep checked ${sleepStatus.lastCheckTimeLabel}`}
                                        </button>
                                      )}
                                      {hasAllergy && (
                                        <span className="rounded-full bg-[#FDECEA] text-[#8F1D14] px-2.5 py-0.5 text-[13px] font-semibold">
                                          {t("allergyPrefix")}: {child.allergies}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="shrink-0">
                                    {!childIn ? (
                                      <button
                                        type="button"
                                        disabled={isSavingAttendance}
                                        onClick={() => handleChildCheckIn(child)}
                                        className="min-w-[104px] min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                                      >
                                        {t("signInBtn")}
                                      </button>
                                    ) : pinSignOutChildId !== child.id ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPinSignOutChildId(child.id);
                                          setPinSignOutInput("");
                                          setPinSignOutCollector(collectorsList[0] || "");
                                          setPinSignOutError("");
                                        }}
                                        className="min-w-[104px] min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-50 text-[#1C1917] px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                                      >
                                        {t("signOutPinBtn")}
                                      </button>
                                    ) : null}
                                  </div>
                                </div>

                                {childIn && pinSignOutChildId === child.id && (
                                  <form
                                    onSubmit={handleConfirmPinSignOut}
                                    className="rounded-xl border border-[#E7E5E0] bg-[#F5F4F0] p-3 space-y-2.5"
                                  >
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                      <label className="block text-sm font-medium text-[#1C1917]">
                                        Collected by (authorised adult)
                                        <select
                                          required
                                          value={pinSignOutCollector}
                                          onChange={(e) => setPinSignOutCollector(e.target.value)}
                                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                                        >
                                          <option value="">Select collector...</option>
                                          {collectorsList.map((col) => (
                                            <option key={col} value={col}>
                                              {col}
                                            </option>
                                          ))}
                                        </select>
                                      </label>
                                      <label className="block text-sm font-medium text-[#1C1917]">
                                        4-digit Collection PIN
                                        <input
                                          type="password"
                                          inputMode="numeric"
                                          maxLength={4}
                                          required
                                          placeholder="••••"
                                          value={pinSignOutInput}
                                          onChange={(e) => setPinSignOutInput(e.target.value)}
                                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm font-mono tracking-widest"
                                        />
                                      </label>
                                    </div>
                                    {pinSignOutError && (
                                      <p
                                        role="alert"
                                        className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-[#8F1D14]"
                                      >
                                        {pinSignOutError}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="submit"
                                        disabled={isSavingAttendance}
                                        className="min-h-[44px] rounded-xl bg-[#B42318] hover:bg-rose-800 disabled:opacity-60 text-white px-4 text-sm font-semibold"
                                      >
                                        Confirm sign out
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPinSignOutChildId(null);
                                          setPinSignOutInput("");
                                          setPinSignOutCollector("");
                                          setPinSignOutError("");
                                        }}
                                        className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-4 text-sm font-semibold text-[#1C1917]"
                                      >
                                        {t("cancelBtn")}
                                      </button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* STAFF ON THE FLOOR */}
            <section
              aria-labelledby="staff-floor-heading"
              className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4"
            >
              <div>
                <h2 id="staff-floor-heading" className="text-lg font-bold text-[#1C1917]">
                  Staff on the floor
                </h2>
                <p className="text-sm text-[#57534E]">
                  Sign staff into rooms or move them live. Staff with expired Paediatric First Aid
                  (or post-June 2016 Level 2/3 without PFA after 3 months) are flagged and excluded
                  from ratios.
                </p>
              </div>

              <div className="divide-y divide-[#E7E5E0]">
                {scrEntries.length === 0 ? (
                  <p className="py-4 text-sm text-[#57534E]">No staff on today&apos;s rota.</p>
                ) : (
                  scrEntries.map((staff) => {
                    const openRow = openStaffAttToday.find((a) => a.staffId === staff.id);
                    const currentRoom = openRow
                      ? rooms.find((r) => String(r.id) === String(openRow.roomId))
                      : null;
                    const eligibility = getStaffRatioEligibility(staff);
                    const pfaInfo = getExpiryTrafficLight(staff.pfaExpiry);

                    return (
                      <div
                        key={staff.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setProfileStaffId(staff.id)}
                              className="text-base font-semibold text-[#0B5D44] underline hover:text-[#08402F]"
                            >
                              {staff.name}
                            </button>
                            {staff.hasQtsEypsEyts && (
                              <span className="rounded-full bg-[#E3F1EA] text-[#0B5D44] px-2.5 py-0.5 text-[13px] font-semibold">
                                QTS/EYPS/EYTS (1:13 for 3+)
                              </span>
                            )}
                            {!eligibility.countsInRatio && (
                              <span className="rounded-full bg-[#FDECEA] text-[#8F1D14] px-2.5 py-0.5 text-[13px] font-semibold">
                                {eligibility.reason}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#57534E]">
                            {staff.qualification || staff.role} · PFA: {pfaInfo.label} ·{" "}
                            <span className="font-medium text-[#1C1917]">
                              {openRow
                                ? `In ${currentRoom?.name || "room"} since ${formatLondonTime(
                                    openRow.signedInAt
                                  )}`
                                : "Not signed in"}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!openRow ? (
                            rooms.map((room) => (
                              <button
                                key={room.id}
                                type="button"
                                disabled={isSavingStaffMove}
                                onClick={() => handleStaffSignIn(staff, room.id)}
                                className="min-h-[44px] rounded-xl border border-[#0B5D44] bg-white hover:bg-[#E3F1EA] text-[#0B5D44] px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                              >
                                Sign in to {room.name.split(" (")[0]}
                              </button>
                            ))
                          ) : (
                            <>
                              {rooms
                                .filter((r) => String(r.id) !== String(openRow.roomId))
                                .map((room) => (
                                  <button
                                    key={room.id}
                                    type="button"
                                    disabled={isSavingStaffMove}
                                    onClick={() => handleStaffMove(staff, room.id)}
                                    className="min-h-[44px] rounded-xl border border-[#0B5D44] bg-white hover:bg-[#E3F1EA] text-[#0B5D44] px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                                  >
                                    Move to {room.name.split(" (")[0]}
                                  </button>
                                ))}
                              <button
                                type="button"
                                disabled={isSavingStaffMove}
                                onClick={() => handleStaffSignOut(staff)}
                                className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-100 text-[#1C1917] px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0B5D44]"
                              >
                                Sign out
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: LEARNING & ITMP */}
        {activeTab === "itmp" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddItmpObservation}
              className="lg:col-span-5 rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-3 h-fit"
            >
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">{t("itmpHeading")}</h2>
                <p className="text-sm text-[#57534E]">{t("itmpSub")}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  aria-label="Child"
                  value={obsChildId}
                  onChange={(e) => setObsChildId(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="EYFS Area"
                  value={obsArea}
                  onChange={(e) => setObsArea(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  {ALL_EYFS_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={2}
                placeholder="Notice — what caught the child's interest?"
                value={obsNotice}
                onChange={(e) => setObsNotice(e.target.value)}
                className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Recognise — what learning or skill is emerging?"
                value={obsRecognise}
                onChange={(e) => setObsRecognise(e.target.value)}
                className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Respond — how did you extend or support in the moment?"
                value={obsRespond}
                onChange={(e) => setObsRespond(e.target.value)}
                className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Reflect — what happened next?"
                value={obsReflect}
                onChange={(e) => setObsReflect(e.target.value)}
                className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={obsFlagForDiscussion}
                  onChange={(e) => setObsFlagForDiscussion(e.target.checked)}
                />
                Flag for SENCO / parent discussion
              </label>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white text-sm font-semibold"
              >
                {t("saveItmpBtn")}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1C1917]">{t("itmpJourneyHeading")}</h2>
                  <p className="text-sm text-[#57534E]">{t("itmpJourneySub")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Filter by child"
                    value={itmpFilterChildId}
                    onChange={(e) => setItmpFilterChildId(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  >
                    <option value="all">{t("allChildrenOption")}</option>
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-1.5 text-sm">
                    <input
                      type="checkbox"
                      checked={itmpOnlyFlagged}
                      onChange={(e) => setItmpOnlyFlagged(e.target.checked)}
                    />
                    {t("flaggedOnlyLabel")}
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                {itmpFilteredObservations.map((obs) => {
                  const child = childrenRoster.find((c) => c.id === obs.childId);
                  const childPlans = ilpPlans.filter((p) => p.childId === obs.childId);
                  return (
                    <div
                      key={obs.id}
                      className="rounded-xl border border-[#E7E5E0] bg-[#F5F4F0]/50 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1C1917]">
                          {child ? `${child.firstName} ${child.lastName}` : "Child"} ·{" "}
                          {obs.developmentalArea}
                        </span>
                        <span className="text-xs text-[#57534E]">
                          {formatUkDate(obs.createdAt)} · {obs.practitioner}
                        </span>
                      </div>
                      <p className="text-sm text-[#1C1917]">{obs.notice}</p>
                      {obs.reflect && (
                        <p className="text-sm text-[#57534E]">Reflect: {obs.reflect}</p>
                      )}
                      {childPlans.length > 0 && (
                        <div className="pt-1 flex items-center gap-2">
                          <label className="text-xs font-semibold text-[#57534E]">
                            Link to ILP:
                          </label>
                          <select
                            value={obs.linkedIlpId || ""}
                            onChange={(e) => handleQuickLinkObsToIlp(obs.id, e.target.value)}
                            className="rounded-lg border border-[#D6D3CD] bg-white px-2.5 py-1 text-xs"
                          >
                            <option value="">Not linked</option>
                            {childPlans.map((p) => (
                              <option key={p.id} value={p.id}>
                                Cycle #{p.cycleNumber} — {p.areaOfNeed}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SLEEP & HEALTH */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Safer Sleep */}
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">{t("saferSleep")}</h2>
                <p className="text-xs text-[#57534E]">
                  EYFS Sept 2026: sight &amp; hearing always; under 6m adult in room; 12m &amp;
                  under clear cot only.
                </p>
              </div>
              <form onSubmit={handleStartSaferSleep} className="space-y-3">
                <label className="block text-sm font-medium text-[#1C1917]">
                  Child
                  <select
                    value={sleepChildId}
                    onChange={(e) => {
                      setSleepChildId(e.target.value);
                      setSleepAdultInRoom(false);
                      setSleepCotEmpty(false);
                    }}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName} ({calculateAgeInMonths(c.dob)}m)
                      </option>
                    ))}
                  </select>
                </label>

                {sleepSelectedAgeMonths < 6 && (
                  <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                    <input
                      type="checkbox"
                      checked={sleepAdultInRoom}
                      onChange={(e) => setSleepAdultInRoom(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      <strong>Mandatory (under 6m):</strong> Adult confirmed present in the same
                      room for this sleep.
                    </span>
                  </label>
                )}

                {sleepSelectedAgeMonths <= 12 && (
                  <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                    <input
                      type="checkbox"
                      checked={sleepCotEmpty}
                      onChange={(e) => setSleepCotEmpty(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      <strong>Mandatory (12m &amp; under):</strong> Sleeping in a cot with nothing
                      else in it (no loose bedding/toys).
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white text-sm font-semibold"
                >
                  {t("startSleep")}
                </button>
              </form>

              <div className="space-y-2.5 pt-2 border-t border-[#E7E5E0]">
                {sleepLogs.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No sleep sessions recorded today.</p>
                ) : (
                  sleepLogs.map((s) => {
                    const child = childrenRoster.find((c) => c.id === s.childId);
                    const name = child
                      ? `${child.firstName} ${child.lastName}`
                      : s.childLabel || "Child";
                    const checks = sleepChecks.filter((sc) => sc.sleepLogId === s.id);
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-[#E7E5E0] bg-[#F5F4F0]/60 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#1C1917]">{name}</span>
                          <span className="text-xs font-semibold text-[#57534E]">
                            {s.endedAt ? `Awake ${s.endedAt}` : "Sleeping"}
                          </span>
                        </div>
                        <p className="text-xs text-[#57534E]">
                          {t("asleepSincePrefix")} {s.startedAt} · {t("lastCheckPrefix")}{" "}
                          {s.lastCheckAt} ({checks.length} checks)
                        </p>
                        {!s.endedAt && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openSleepCheckModal(s.id)}
                              className="flex-1 min-h-[40px] rounded-lg bg-[#0B5D44] text-white text-xs font-semibold"
                            >
                              {t("log10mCheckBtn")}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEndSleep(s.id)}
                              className="min-h-[40px] rounded-lg border border-[#D6D3CD] bg-white px-3 text-xs font-semibold text-[#1C1917]"
                            >
                              {t("wakeUpBtn")}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Medication Consent & MAR */}
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("medication")}</h2>

              <form onSubmit={handleLogMarDose} className="space-y-3">
                <label className="block text-sm font-medium text-[#1C1917]">
                  Child
                  <select
                    value={marChildId}
                    onChange={(e) => setMarChildId(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  >
                    {activeChildrenRoster.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#1C1917]">
                  Written parental consent
                  <select
                    value={marConsentId}
                    onChange={(e) => setMarConsentId(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  >
                    <option value="">Select consent...</option>
                    {medConsents
                      .filter((m) => m.childId === marChildId)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.medicineName} ({m.authorisedDose})
                          {m.doseTimes?.length ? ` · Due ${m.doseTimes.join(", ")}` : ""}
                        </option>
                      ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#1C1917]">
                  Dose given
                  <input
                    placeholder="e.g. 5ml"
                    value={marDoseGiven}
                    onChange={(e) => setMarDoseGiven(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  />
                </label>

                <label className="block text-sm font-medium text-[#1C1917]">
                  Witness (optional)
                  <input
                    placeholder="Colleague name"
                    value={marWitness}
                    onChange={(e) => setMarWitness(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSavingMarDose}
                  className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {isSavingMarDose ? "Saving dose..." : "Record MAR dose"}
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-[#E7E5E0]">
                {marLogs.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No doses administered today.</p>
                ) : (
                  marLogs.map((m) => {
                    const child = childrenRoster.find((c) => c.id === m.childId);
                    return (
                      <div
                        key={m.id}
                        className="rounded-xl border border-[#E7E5E0] bg-[#F5F4F0]/60 p-3 space-y-1.5"
                      >
                        <p className="text-sm font-bold text-[#1C1917]">
                          {child ? `${child.firstName} ${child.lastName}` : m.childLabel || "Child"}{" "}
                          · {m.medicineName}
                        </p>
                        <p className="text-xs text-[#57534E]">
                          Dose: {m.doseGiven} at {m.timeGiven} by {m.administeredBy}
                        </p>
                        {m.parentInformedAt ? (
                          <span className="inline-block text-xs font-semibold text-[#0B5D44]">
                            Parent informed at {m.parentInformedAt}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkMarParentInformed(m.id)}
                            className="min-h-[36px] rounded-lg border border-[#0B5D44] px-3 text-xs font-semibold text-[#0B5D44]"
                          >
                            Mark parent informed
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSaveMedConsent}
                className="space-y-2.5 pt-3 border-t border-[#E7E5E0]"
              >
                <p className="text-sm font-bold text-[#1C1917]">Add written consent</p>
                <select
                  aria-label="Consent child"
                  value={consentChildId}
                  onChange={(e) => setConsentChildId(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Medicine name"
                  value={consentMedName}
                  onChange={(e) => setConsentMedName(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <input
                  required
                  placeholder="Authorised dose (e.g. 5ml)"
                  value={consentDose}
                  onChange={(e) => setConsentDose(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <input
                  placeholder="Scheduled dose times (24h, e.g. 13:00 or 09:00, 14:00)"
                  value={consentDoseTimes}
                  onChange={(e) => setConsentDoseTimes(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <input
                  placeholder="Frequency / notes (optional)"
                  value={consentFrequency}
                  onChange={(e) => setConsentFrequency(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <input
                  required
                  placeholder="Signed by parent / carer"
                  value={consentParentSig}
                  onChange={(e) => setConsentParentSig(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl border border-[#0B5D44] text-[#0B5D44] hover:bg-emerald-50 text-sm font-semibold"
                >
                  Save medication consent
                </button>
              </form>
            </div>

            {/* Accidents */}
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("accidents")}</h2>
              <form onSubmit={handleLogAccident} className="space-y-3">
                <select
                  aria-label="Accident child"
                  value={accChildId}
                  onChange={(e) => setAccChildId(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Location"
                  value={accLocation}
                  onChange={(e) => setAccLocation(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="What happened?"
                  value={accDesc}
                  onChange={(e) => setAccDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="First aid given"
                  value={accFirstAid}
                  onChange={(e) => setAccFirstAid(e.target.value)}
                  className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
                />
                <label className="flex items-center gap-2 text-sm text-[#1C1917]">
                  <input
                    type="checkbox"
                    checked={accSeriousOfsted}
                    onChange={(e) => setAccSeriousOfsted(e.target.checked)}
                  />
                  Serious injury (14-day Ofsted notification)
                </label>
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white text-sm font-semibold"
                >
                  {t("logAccident")}
                </button>
              </form>
              <div className="space-y-2 pt-2 border-t border-[#E7E5E0]">
                {accidentReports.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No accidents recorded today.</p>
                ) : (
                  accidentReports.map((a) => {
                    const child = childrenRoster.find((c) => c.id === a.childId);
                    return (
                      <div
                        key={a.id}
                        className="rounded-xl border border-[#E7E5E0] bg-[#F5F4F0]/60 p-3 space-y-1"
                      >
                        <p className="text-sm font-bold text-[#1C1917]">
                          {child
                            ? `${child.firstName} ${child.lastName}`
                            : a.childNameFallback || "Child"}{" "}
                          · {formatUkDate(a.date)} {a.time}
                        </p>
                        <p className="text-sm text-[#1C1917]">{a.description}</p>
                        <p className="text-xs text-[#57534E]">First aid: {a.firstAid}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SEND & APDR */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">
                  {t("apdrCyclesTitle")} ({ilpPlans.length})
                </h2>
                <p className="text-sm text-[#57534E]">{t("apdrCyclesSub")}</p>
              </div>
              <div className="space-y-3">
                {ilpPlans.map((plan) => {
                  const child = childrenRoster.find((c) => c.id === plan.childId);
                  const rem = evaluateReviewReminder(plan.reviewDate, Boolean(plan.review?.date));
                  return (
                    <div
                      key={plan.id}
                      className="rounded-xl border border-[#E7E5E0] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#1C1917]">
                            {child ? `${child.firstName} ${child.lastName}` : "Child"}
                          </span>
                          <span className="rounded-full bg-[#E3F1EA] text-[#0B5D44] px-2.5 py-0.5 text-xs font-semibold">
                            Cycle #{plan.cycleNumber} · {plan.areaOfNeed}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${rem.badge}`}
                          >
                            {rem.label}
                          </span>
                        </div>
                        <span className="text-xs text-[#57534E]">Stage: {plan.apdrStage}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg border border-[#E7E5E0] p-3">
                          <p className="font-semibold text-[#1C1917]">{t("stageAssess")}</p>
                          <p className="text-[#57534E]">{plan.assess?.summary || "—"}</p>
                        </div>
                        <div className="rounded-lg border border-[#E7E5E0] p-3">
                          <p className="font-semibold text-[#1C1917]">{t("stagePlan")}</p>
                          <p className="text-[#57534E]">{plan.plan?.targets || "—"}</p>
                        </div>
                        <div className="rounded-lg border border-[#E7E5E0] p-3">
                          <p className="font-semibold text-[#1C1917]">{t("stageDo")}</p>
                          <p className="text-[#57534E]">{plan.doStage?.actions || "—"}</p>
                        </div>
                        <div className="rounded-lg border border-[#E7E5E0] p-3">
                          <p className="font-semibold text-[#1C1917]">{t("stageReview")}</p>
                          <p className="text-[#57534E]">
                            {plan.review?.impact || `Scheduled for ${formatUkDate(plan.reviewDate)}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {twoYearChecks.length > 0 && (
                <div className="pt-4 border-t border-[#E7E5E0] space-y-2">
                  <h3 className="text-sm font-bold text-[#1C1917]">
                    Two-Year Progress Checks ({twoYearChecks.length})
                  </h3>
                  {twoYearChecks.map((ty) => {
                    const child = childrenRoster.find((c) => c.id === ty.childId);
                    return (
                      <div key={ty.id} className="rounded-xl border border-[#E7E5E0] p-3 text-sm">
                        <p className="font-semibold text-[#1C1917]">
                          {child ? `${child.firstName} ${child.lastName}` : "Child"} ·{" "}
                          {formatUkDate(ty.completedDate)}
                        </p>
                        <p className="text-xs text-[#57534E]">Practitioner: {ty.practitioner}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: FAMILIES & BILLING */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("familiesFeedTitle")}</h2>
              <form onSubmit={handleSendMessage} className="space-y-3">
                <select
                  aria-label="Message child"
                  value={msgChildId}
                  onChange={(e) => setMsgChildId(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  placeholder="Write a message to parents..."
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white px-4 text-sm font-semibold"
                >
                  Send message
                </button>
              </form>
              <div className="space-y-2 pt-2 border-t border-[#E7E5E0]">
                {messages.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No family messages yet.</p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="rounded-xl border border-[#E7E5E0] p-3">
                      <p className="text-xs font-semibold text-[#57534E]">
                        {m.sender} · {m.timestamp}
                      </p>
                      <p className="text-sm text-[#1C1917]">{m.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("invoicesTitle")}</h2>
              <div className="space-y-2">
                {invoices.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No invoices recorded yet.</p>
                ) : (
                  invoices.map((inv) => {
                    const child = childrenRoster.find((c) => c.id === inv.childId);
                    const total =
                      inv.privateHours * inv.hourlyRate +
                      inv.mealsAndConsumables -
                      inv.tfcCredit;
                    return (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-[#E7E5E0] p-3 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#1C1917]">
                            {child ? `${child.firstName} ${child.lastName}` : "Child"} ·{" "}
                            {inv.period}
                          </p>
                          <p className="text-xs text-[#57534E]">
                            Funded: {inv.fundedHours}h · Private: {inv.privateHours}h
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#1C1917]">
                          £{total.toFixed(2)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: DSL & SCR */}
        {activeTab === "dsl" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("scrTitle")}</h2>
              <div className="space-y-2.5">
                {scrEntries.map((st) => {
                  const pfa = getExpiryTrafficLight(st.pfaExpiry);
                  return (
                    <div
                      key={st.id}
                      className="rounded-xl border border-[#E7E5E0] p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setProfileStaffId(st.id)}
                          className="text-sm font-bold text-[#0B5D44] underline"
                        >
                          {st.name}
                        </button>
                        <p className="text-xs text-[#57534E]">
                          {st.role} · DBS: {st.dbsRef}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pfa.cls}`}
                      >
                        PFA: {pfa.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1917]">{t("auditTrailTitle")}</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {auditLogs.length === 0 ? (
                  <p className="text-sm text-[#57534E]">No audit entries recorded yet.</p>
                ) : (
                  auditLogs.map((a) => (
                    <div key={a.id} className="rounded-xl border border-[#E7E5E0] p-3 text-sm">
                      <p className="font-semibold text-[#1C1917]">
                        {a.category}: {a.action}
                      </p>
                      <p className="text-xs text-[#57534E]">
                        {a.timestamp} · {a.actor} · {a.legalBasis}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* PARENT PORTAL */}
        {activeTab === "portal" && portalChild && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-sky-900">
                  Parent Portal Mode
                </p>
                <h2 className="text-lg font-bold text-sky-950">
                  {portalChild.firstName} {portalChild.lastName}
                </h2>
              </div>
              {currentUser.role !== "guardian" && (
                <select
                  aria-label="Preview child in Parent Portal"
                  value={portalChild.id}
                  onChange={(e) => setPortalChildId(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-sky-300 bg-white px-3 text-sm font-medium"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => handleGuardianSubmitHomeVoice(e, portalChild)}
                className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-3"
              >
                <h3 className="text-base font-bold text-[#1C1917]">{t("homeVoiceTitle")}</h3>
                <p className="text-sm text-[#57534E]">{t("homeVoiceSub")}</p>
                <label className="block text-sm font-medium text-[#1C1917]">
                  Category
                  <select
                    value={guardianHomeVoiceCategory}
                    onChange={(e) => setGuardianHomeVoiceCategory(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                  >
                    {PARENT_VOICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium text-[#1C1917]">
                  Home update
                  <textarea
                    required
                    rows={3}
                    value={guardianHomeVoiceText}
                    onChange={(e) => setGuardianHomeVoiceText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white px-5 text-sm font-semibold"
                >
                  {t("shareHomeBtn")}
                </button>
              </form>

              <form
                onSubmit={(e) => handleGuardianRotatePin(e, portalChild.id)}
                className="rounded-2xl border border-[#E7E5E0] bg-white p-5 space-y-3 h-fit"
              >
                <h3 className="text-base font-bold text-[#1C1917]">
                  Update 4-digit Collection PIN
                </h3>
                <p className="text-sm text-[#57534E]">
                  Stored hashed in the database via server-side verification.
                </p>
                <label className="block text-sm font-medium text-[#1C1917]">
                  New 4-digit PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={guardianPinInput}
                    onChange={(e) => setGuardianPinInput(e.target.value)}
                    placeholder="••••"
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#D6D3CD] px-3 text-sm font-mono tracking-widest"
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white px-5 text-sm font-semibold"
                >
                  Update Collection PIN
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* STAGE 4 MODAL: QUICK STAFF SIGN-IN PICKER FOR RATIO ALERT */}
      {staffPickerRoom && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setStaffPickerRoomId(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E7E5E0] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">
                  Sign staff into {staffPickerRoom.name}
                </h2>
                <p className="text-sm text-[#57534E]">
                  Choose a qualified staff member to sign in or move to this room.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStaffPickerRoomId(null)}
                className="min-h-[44px] px-3 rounded-xl border border-[#D6D3CD] text-sm font-semibold"
              >
                Close
              </button>
            </div>
            <div className="divide-y divide-[#E7E5E0] max-h-80 overflow-y-auto">
              {scrEntries.map((st) => {
                const openRow = openStaffAttToday.find((a) => a.staffId === st.id);
                const inThisRoom =
                  openRow && String(openRow.roomId) === String(staffPickerRoom.id);
                const eligibility = getStaffRatioEligibility(st);
                return (
                  <div
                    key={st.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">{st.name}</p>
                      <p className="text-xs text-[#57534E]">
                        {st.qualification || st.role}
                        {!eligibility.countsInRatio ? ` · ${eligibility.reason}` : ""}
                      </p>
                    </div>
                    {inThisRoom ? (
                      <span className="rounded-full bg-[#E3F1EA] text-[#0B5D44] px-3 py-1 text-xs font-semibold">
                        Already in room
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isSavingStaffMove}
                        onClick={() =>
                          openRow
                            ? handleStaffMove(st, staffPickerRoom.id)
                            : handleStaffSignIn(st, staffPickerRoom.id)
                        }
                        className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white px-4 text-sm font-semibold"
                      >
                        {openRow ? "Move here" : "Sign in"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4 MODAL: STRUCTURED SAFER SLEEP CHECK (SEPT 2026 EYFS) */}
      {activeCheckSleepLog && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSleepCheckModalLogId(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E7E5E0] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">
                  Log safer sleep check —{" "}
                  {activeCheckChild
                    ? `${activeCheckChild.firstName} ${activeCheckChild.lastName}`
                    : activeCheckSleepLog.childLabel || "Child"}
                </h2>
                <p className="text-sm text-[#57534E]">
                  Asleep since {activeCheckSleepLog.startedAt}. Record what you directly observe.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSleepCheckModalLogId(null)}
                className="min-h-[44px] px-3 rounded-xl border border-[#D6D3CD] text-sm font-semibold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmitStructuredSleepCheck} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1917] mb-1">
                  Observed sleep position *
                </label>
                <select
                  required
                  value={checkPosition}
                  onChange={(e) => setCheckPosition(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-3 text-sm"
                >
                  <option value="">Select position...</option>
                  {SLEEP_POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-[#1C1917]">
                  Breathing normal? *
                </legend>
                <div className="flex gap-3">
                  <label className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#D6D3CD] px-3 text-sm font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="breathing-normal"
                      value="yes"
                      checked={checkBreathingNormal === "yes"}
                      onChange={(e) => setCheckBreathingNormal(e.target.value)}
                    />
                    Yes – normal
                  </label>
                  <label className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#D6D3CD] px-3 text-sm font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="breathing-normal"
                      value="no"
                      checked={checkBreathingNormal === "no"}
                      onChange={(e) => setCheckBreathingNormal(e.target.value)}
                    />
                    No – concern
                  </label>
                </div>
              </fieldset>

              {activeCheckAgeMonths < 6 && (
                <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                  <input
                    type="checkbox"
                    checked={checkAdultInRoom}
                    onChange={(e) => setCheckAdultInRoom(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong>Required (under 6m):</strong> Confirm an adult is currently present in
                    the same room.
                  </span>
                </label>
              )}

              {activeCheckAgeMonths <= 12 && (
                <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                  <input
                    type="checkbox"
                    checked={checkCotEmpty}
                    onChange={(e) => setCheckCotEmpty(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong>Required (12m &amp; under):</strong> Confirm child is in a clear cot
                    with nothing else in it.
                  </span>
                </label>
              )}

              <div>
                <label className="block text-sm font-medium text-[#1C1917] mb-1">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Temperature, skin colour, settled..."
                  value={checkNotes}
                  onChange={(e) => setCheckNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#D6D3CD] p-3 text-sm"
                />
              </div>

              {sleepCheckError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-[#FDECEA] px-3.5 py-2.5 text-sm font-medium text-[#8F1D14]"
                >
                  {sleepCheckError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSleepCheckModalLogId(null)}
                  className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white px-4 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingSleepCheck}
                  className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] disabled:opacity-60 text-white px-5 text-sm font-semibold"
                >
                  {isSavingSleepCheck ? "Saving check..." : "Save sleep check"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHILD PROFILE MODAL */}
      {profChild && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setProfileChildId(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#E7E5E0] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">
                  {profChild.firstName} {profChild.lastName}
                </h2>
                <p className="text-sm text-[#57534E]">
                  DOB: {formatUkDate(profChild.dob)} · Guardian: {profChild.guardianName} (
                  {profChild.guardianPhone})
                </p>
              </div>
              <button
                type="button"
                aria-label="Close child profile"
                onClick={() => setProfileChildId(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D6D3CD] text-sm font-semibold"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#F5F4F0] p-4 space-y-1 text-sm">
              <p>
                <strong>Allergies:</strong> {profChild.allergies || "None"}
              </p>
              <p>
                <strong>Emergency contact:</strong> {profChild.emergencyContact}
              </p>
              <p>
                <strong>Observations recorded:</strong>{" "}
                {childObservations.filter((o) => o.childId === profChild.id).length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E5E0] p-4 space-y-2.5">
              <p className="text-sm font-bold text-[#1C1917]">Authorised collectors</p>
              <div className="flex flex-wrap gap-1.5">
                {(profChild.authorisedCollectors || []).length === 0 ? (
                  <span className="text-sm text-[#57534E]">No named collectors added yet.</span>
                ) : (
                  profChild.authorisedCollectors.map((col) => (
                    <span
                      key={col}
                      className="rounded-full bg-[#E3F1EA] text-[#0B5D44] px-3 py-1 text-[13px] font-semibold"
                    >
                      {col}
                    </span>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => handleAddAuthorisedCollector(e, profChild)}
                className="flex flex-wrap gap-2 pt-1"
              >
                <input
                  placeholder="Add named authorised collector"
                  value={newCollectorInput}
                  onChange={(e) => setNewCollectorInput(e.target.value)}
                  className="flex-1 min-w-[200px] min-h-[44px] rounded-xl border border-[#D6D3CD] px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0B5D44] hover:bg-[#08402F] text-white px-4 text-sm font-semibold"
                >
                  Add collector
                </button>
              </form>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleExportChildSarPack(profChild)}
                className="min-h-[44px] rounded-xl border border-[#D6D3CD] bg-white hover:bg-stone-50 px-4 text-sm font-semibold text-[#1C1917]"
              >
                Export SAR Pack
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAFF PROFILE MODAL */}
      {profStaff && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setProfileStaffId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E7E5E0] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">{profStaff.name}</h2>
                <p className="text-sm text-[#57534E]">{profStaff.role}</p>
              </div>
              <button
                type="button"
                aria-label="Close staff profile"
                onClick={() => setProfileStaffId(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D6D3CD] text-sm font-semibold"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#F5F4F0] p-4 space-y-1.5 text-sm">
              <p>
                <strong>Qualification:</strong> {profStaff.qualification}
              </p>
              <p>
                <strong>DBS Ref:</strong> {profStaff.dbsRef}
              </p>
              <p>
                <strong>PFA Expiry:</strong> {profStaff.pfaExpiry || "Not recorded"}
              </p>
              <p>
                <strong>Safeguarding Expiry:</strong> {profStaff.sgExpiry || "Not recorded"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
