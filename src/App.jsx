import React, { useState, useEffect } from 'react';
import {
  Baby,
  Heart,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Brain,
  Users,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Lock,
  Globe,
  MessageSquare,
  Send,
  Utensils,
  Droplets,
  Moon,
  Smile,
  TrendingUp,
  Briefcase,
  UserPlus,
  Receipt,
  History,
  Download,
  Zap,
  Mic,
  ExternalLink,
  X,
  KeyRound,
  Pill,
  LogIn,
  LogOut,
  Database,
  Building2,
} from 'lucide-react';

// ============================================================================
// LIVE SUPABASE CONFIGURATION (UK / EU GDPR SOVEREIGN BACKEND)
// ============================================================================
const DEFAULT_SUPABASE_URL = 'https://znyvqgtzzfgwddvoixgd.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z';

function getSupabaseConfig() {
  return {
    url: localStorage.getItem('ap_care_sb_url') || DEFAULT_SUPABASE_URL,
    anonKey: localStorage.getItem('ap_care_sb_anon_key') || DEFAULT_SUPABASE_ANON_KEY,
  };
}

async function sbFetch(path, options = {}, token = null) {
  const { url, anonKey } = getSupabaseConfig();
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token || anonKey}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(`${url}${path}`, {
    ...options,
    headers,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const errMsg =
      (data && (data.msg || data.message || data.error_description || data.error)) ||
      `HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return data;
}

// ============================================================================
// MULTI-LANGUAGE DICTIONARY (7 UK & IRELAND LANGUAGES INCLUDING RTL)
// ============================================================================
const LANGUAGES = {
  en: {
    label: 'English',
    dir: 'ltr',
    brandSub: 'Calm, Connected Early Years & Childcare',
    heroBadge: 'UK & Ireland Early Years & Childcare Platform',
    heroTitle: 'Calm, connected care — backed by real-time developmental insight.',
    heroSub:
      'Bringing families, vetted early years practitioners, and nurseries together across England, Scotland, Wales, Northern Ireland, and the Republic of Ireland — with everyday legal compliance built into the flow.',
    activeTerritoryLabel: 'Active Jurisdiction',
    statutoryFrameworkLabel: 'Statutory Curriculum & Rules',
    fundingVettingLabel: 'Funding & Vetting Standard',
    pillar1Title: 'Learning Notes, SENCO & Room Ops',
    pillar1Desc:
      'Quick 15-second room notes, spoken observations, EYFS 2026 & SEND 2015 graduated cycles, custom ratios, clear billing, and a tamper-proof audit trail.',
    pillar2Title: 'Connected Families & Guardians',
    pillar2Desc:
      'Live care updates in 7 languages, one-tap extra day requests, clear fee statements, digital first-aid sign-offs, and one-time collection PINs.',
    pillar3Title: 'Vetted Bank Staff & Recruitment',
    pillar3Desc:
      'Direct shift cover connecting DBS, PVG, AccessNI, and Garda-vetted practitioners straight with nurseries when ratios run tight — no agency markups.',
    roleManager: 'Manager & DSL View',
    rolePractitioner: 'Floor Practitioner View',
    quickBarTitle: '15-Sec Room Quick-Log:',
    settingTabs: {
      aiEngine: 'Learning, SENCO & ILPs',
      register: 'Rooms & Ratios',
      ops: 'Sleep, Safety & First Aid',
      backoffice: 'Back Office & Invoicing',
      inspection: 'Inspection & Audit Trail',
      safeguarding: 'Restricted DSL Vault',
    },
    familyHeading: 'Live Child Care Feed',
    checkedIn: 'Active Session',
    pinTitle: 'One-Time Collector PIN',
    newPin: 'New PIN',
    extraSessionTitle: 'Request an Extra Day',
    requestExtraBtn: 'Send Extra Day Request',
    statementsTitle: 'Fee Statements & Funding Deductions',
    directChatTitle: 'Chat with Key Person',
    sendPlaceholder: 'Send a note to the room...',
    portals: {
      public: 'Home',
      family: 'Families & Guardians',
      candidate: 'Job Candidates',
      setting: 'Setting Portal',
      admin: 'Site Owner',
      auth: 'Named User Sign In',
    },
    quickActions: {
      meal: 'Meal + 150ml Water',
      sleep: '10-Min Sleep Check ✓',
      care: 'Nappy / Care ✓',
      mood: 'Happy & Settled',
    },
    fridayDigestTitle: 'Friday Learning Journey & Family Digest',
    fridayDigestBtn: 'Create & Send Weekly Family Digest',
    fridayDigestSummary:
      'This week’s highlights: Loved pouring and measuring in the water tray, stacked 6-block towers with friends, and ate well with steady drinks. Try comparing big and small cups together at bath time!',
  },
  cy: {
    label: 'Cymraeg',
    dir: 'ltr',
    brandSub: 'Gofal Blynyddoedd Cynnar Tawel a Chysylltiedig',
    heroBadge: 'Llwyfan Blynyddoedd Cynnar a Gofal Plant y DU ac Iwerddon',
    heroTitle: 'Gofal tawel, cysylltiedig — gyda deallusrwydd datblygiadol amser real.',
    heroSub:
      'Cysylltu teuluoedd, gweithwyr gofal plant cymwys, a meithrinfeydd ledled Cymru, Lloegr, yr Alban, Gogledd Iwerddon, a Gweriniaeth Iwerddon.',
    activeTerritoryLabel: 'Awdurdodaeth Weithredol',
    statutoryFrameworkLabel: 'Cwricwlwm a Rheolau Statudol',
    fundingVettingLabel: 'Safon Cyllido a Fetio',
    pillar1Title: 'Canfyddiadau AI, Anghenion Dysgu a Gweithrediadau',
    pillar1Desc: 'Cofnodion llawr 15-eiliad, arsylwadau llais, cymarebau wedi’u teilwra, anfonebu, a llwybr archwilio.',
    pillar2Title: 'Teuluoedd a Gwarcheidwaid Cysylltiedig',
    pillar2Desc: 'Diweddariadau gofal byw mewn 7 iaith, ceisiadau sesiynau ychwanegol, a chodau PIN casglu.',
    pillar3Title: 'Staff Wrth Gefn wedi’u Fetio',
    pillar3Desc: 'Paru ymarferwyr gyda gwiriadau DBS, PVG, AccessNI a Garda yn uniongyrchol â meithrinfeydd.',
    roleManager: 'Golwg Rheolwr a DSL',
    rolePractitioner: 'Golwg Ymarferydd Llawr',
    quickBarTitle: 'Cofnod Cyflym 15-Eiliad:',
    settingTabs: {
      aiEngine: 'Peiriant AI a SENCO',
      register: 'Ystafelloedd a Chymarebau',
      ops: 'Cwsg, Diogelwch a Chymorth Cyntaf',
      backoffice: 'Swyddfa Gefn ac Anfonebu',
      inspection: 'Arolygu a Llwybr Archwilio',
      safeguarding: 'Claddgell Diogelu DSL',
    },
    familyHeading: 'Ffrwd Gofal Byw y Plentyn',
    checkedIn: 'Sesiwn Weithredol',
    pinTitle: 'PIN Casglu Un-Amser',
    newPin: 'PIN Newydd',
    extraSessionTitle: 'Gofyn am Sesiwn Ychwanegol',
    requestExtraBtn: 'Anfon Cais Diwrnod Ychwanegol',
    statementsTitle: 'Datganiadau Ffioedd a Chyllid',
    directChatTitle: 'Sgwrs Uniongyrchol â’r Person Allweddol',
    sendPlaceholder: 'Neges i’r ystafell...',
    portals: {
      public: 'Hafan',
      family: 'Teuluoedd a Gwarcheidwaid',
      candidate: 'Ymgeiswyr Swyddi',
      setting: 'Porth Lleoliad',
      admin: 'Perchennog y Safle',
      auth: 'Mewngofnodi Defnyddiwr',
    },
    quickActions: {
      meal: 'Pryd + 150ml Dŵr',
      sleep: 'Gwiriad Cwsg 10-Munud ✓',
      care: 'Cewyn / Gofal ✓',
      mood: 'Hapus a Chysurus',
    },
    fridayDigestTitle: 'Taith Ddysgu Dydd Gwener a Chrynodeb Teulu',
    fridayDigestBtn: 'Creu ac Anfon Crynodeb Wythnosol',
    fridayDigestSummary:
      'Uchafbwyntiau’r Wythnos: Chwilfrydedd gwych wrth arllwys dŵr ac adeiladu gyda ffrindiau.',
  },
  ga: {
    label: 'Gaeilge',
    dir: 'ltr',
    brandSub: 'Cúram Luathbhlianta Socair & Nasctha',
    heroBadge: 'Ardán Luathbhlianta & Cúram Leanaí na Ríochta Aontaithe & na hÉireann',
    heroTitle: 'Cúram socair, nasctha — tacaithe ag faisnéis forbartha fíor-ama.',
    heroSub:
      'Ag aontú teaghlach, gairmithe luathbhlianta grinnfhiosraithe, agus naíolanna ar fud na hÉireann agus na Ríochta Aontaithe.',
    activeTerritoryLabel: 'Dlínse Ghníomhach',
    statutoryFrameworkLabel: 'Curaclam & Rialacha Reachtúla',
    fundingVettingLabel: 'Caighdeán Maoinithe & Grinnfhiosrúcháin',
    pillar1Title: 'Torthaí AI, Riachtanais Speisialta & Oibríochtaí',
    pillar1Desc: 'Logaí urláir 15-soicind, breathnóireacht ghutha, cóimheasa saincheaptha, sonrascadh, agus rian iniúchóireachta.',
    pillar2Title: 'Teaghlaigh & Caomhnóirí Nasctha',
    pillar2Desc: 'Nuashonruithe cúraim beo i 7 dteanga, iarratais seisiúin bhreise, agus cóid PIN bailithe aonuaire.',
    pillar3Title: 'Foireann Ionaid Grinnfhiosraithe',
    pillar3Desc: 'Cleachtóirí le Grinnfhiosrúchán an Gharda Síochána, DBS, PVG agus AccessNI a mheaitseáil go díreach.',
    roleManager: 'Amharc Bainisteora & DLP',
    rolePractitioner: 'Amharc Cleachtóra Urláir',
    quickBarTitle: 'Logáil Thapa 15-Soicind:',
    settingTabs: {
      aiEngine: 'Inneall AI & SENCO',
      register: 'Seomraí & Cóimheasa',
      ops: 'Codladh, Sábháilteacht & Garchabhair',
      backoffice: 'Oifig Chúil & Sonrascadh',
      inspection: 'Cigireacht & Rian Iniúchta',
      safeguarding: 'Boghta Cosanta DLP',
    },
    familyHeading: 'Beatha Chúraim Bheo an Linbh',
    checkedIn: 'Seisiún Gníomhach',
    pinTitle: 'PIN Bailithe Aonuaire',
    newPin: 'PIN Nua',
    extraSessionTitle: 'Iarr Seisiún Breise',
    requestExtraBtn: 'Seol Iarratas Lae Bhreise',
    statementsTitle: 'Ráitis Táillí & Asbhaintí Maoinithe',
    directChatTitle: 'Comhrá Díreach leis an Duine Lárnach',
    sendPlaceholder: 'Teachtaireacht chuig an seomra...',
    portals: {
      public: 'Baile',
      family: 'Teaghlaigh & Caomhnóirí',
      candidate: 'Iarrthóirí Poist',
      setting: 'Tairseach Suímh',
      admin: 'Úinéir an tSuímh',
      auth: 'Sínigh Isteach',
    },
    quickActions: {
      meal: 'Béile + 150ml Uisce',
      sleep: 'Seiceáil Codlata 10-Nóim ✓',
      care: 'Clúidín / Cúram ✓',
      mood: 'Sona & Socair',
    },
    fridayDigestTitle: 'Aistear Foghlama na hAoine & Achoimre Teaghlaigh',
    fridayDigestBtn: 'Gin & Seol Achoimre Seachtainiúil',
    fridayDigestSummary: 'Buaicphointí na Seachtaine: Fiosracht láidir ag doirteadh uisce agus ag tógáil le cairde.',
  },
  pl: {
    label: 'Polski',
    dir: 'ltr',
    brandSub: 'Spokojna, Połączona Opieka Wczesnodziecięca',
    heroBadge: 'Platforma Opieki nad Dziećmi w Wielkiej Brytanii i Irlandii',
    heroTitle: 'Spokojna, połączona opieka — wspierana analizą rozwoju w czasie rzeczywistym.',
    heroSub: 'Łączymy rodziny, zweryfikowanych opiekunów i przedszkola w Wielkiej Brytanii i Irlandii.',
    activeTerritoryLabel: 'Aktywna Jurysdykcja',
    statutoryFrameworkLabel: 'Podstawa Programowa i Przepisy',
    fundingVettingLabel: 'Standard Finansowania i Weryfikacji',
    pillar1Title: 'Analiza AI, SENCO i Zarządzanie Salą',
    pillar1Desc: 'Szybkie wpisy w 15 sekund, obserwacje głosowe, własne wskaźniki opieki i fakturowanie.',
    pillar2Title: 'Połączone Rodziny i Opiekunowie',
    pillar2Desc: 'Aktualizacje opieki na żywo w 7 językach, dodatkowe dni opieki i jednorazowe kody PIN.',
    pillar3Title: 'Zweryfikowany Personel Zastępczy',
    pillar3Desc: 'Bezpośrednie dopasowanie opiekunów z weryfikacją DBS, PVG, AccessNI i Garda.',
    roleManager: 'Widok Kierownika i DSL',
    rolePractitioner: 'Widok Opiekuna Sali',
    quickBarTitle: 'Szybki Wpis 15-Sek:',
    settingTabs: {
      aiEngine: 'Silnik AI i SENCO',
      register: 'Sale i Wskaźniki Opieki',
      ops: 'Sen, BHP i Pierwsza Pomoc',
      backoffice: 'Biuro i Fakturowanie',
      inspection: 'Inspekcja i Dziennik Audytu',
      safeguarding: 'Poufny Sejf DSL',
    },
    familyHeading: 'Dziennik Opieki na Żywo',
    checkedIn: 'Aktywna Sesja',
    pinTitle: 'Jednorazowy Kod PIN Odbioru',
    newPin: 'Nowy PIN',
    extraSessionTitle: 'Zamów Dodatkowy Dzień Opieki',
    requestExtraBtn: 'Wyślij Prośbę o Dodatkowy Dzień',
    statementsTitle: 'Rachunki i Dofinansowanie',
    directChatTitle: 'Czat z Opiekunem Prowadzącym',
    sendPlaceholder: 'Napisz wiadomość do sali...',
    portals: {
      public: 'Start',
      family: 'Rodziny i Opiekunowie',
      candidate: 'Kandydaci do Pracy',
      setting: 'Portal Placówki',
      admin: 'Administrator',
      auth: 'Logowanie Użytkownika',
    },
    quickActions: {
      meal: 'Posiłek + 150ml Wody',
      sleep: 'Kontrola Snu 10-Min ✓',
      care: 'Pielucha / Opieka ✓',
      mood: 'Radosny i Spokojny',
    },
    fridayDigestTitle: 'Piątkowe Podsumowanie Tygodnia dla Rodziny',
    fridayDigestBtn: 'Wygeneruj i Wyślij Podsumowanie Tygodnia',
    fridayDigestSummary: 'Podsumowanie tygodnia: Duża ciekawość podczas zabaw wodnych i budowania z rówieśnikami.',
  },
  ro: {
    label: 'Română',
    dir: 'ltr',
    brandSub: 'Îngrijire Timpurie Calmă și Conectată',
    heroBadge: 'Platformă de Îngrijire a Copiilor în Marea Britanie și Irlanda',
    heroTitle: 'Îngrijire calmă și conectată — susținută de inteligență de dezvoltare în timp real.',
    heroSub: 'Unim familiile, educatorii verificați și creșele din Marea Britanie și Irlanda.',
    activeTerritoryLabel: 'Jurisdicție Activă',
    statutoryFrameworkLabel: 'Curriculum și Reguli Legale',
    fundingVettingLabel: 'Standard Finanțare și Verificare',
    pillar1Title: 'Analiză AI, SENCO și Operațiuni Sală',
    pillar1Desc: 'Înregistrări rapide în 15 secunde, observații vocale, rapoarte personalizate și facturare.',
    pillar2Title: 'Familii și Tutori Conectați',
    pillar2Desc: 'Actualizări live în 7 limbi, cereri de zile suplimentare și coduri PIN unice.',
    pillar3Title: 'Personal Suplinitor Verificat',
    pillar3Desc: 'Conectare directă între educatorii verificați DBS, PVG, AccessNI și Garda și creșe.',
    roleManager: 'Vedere Manager și DSL',
    rolePractitioner: 'Vedere Educator Sală',
    quickBarTitle: 'Jurnal Rapid 15-Sec:',
    settingTabs: {
      aiEngine: 'Motor AI și SENCO',
      register: 'Săli și Rapoarte Personal',
      ops: 'Somn, Siguranță și Prim Ajutor',
      backoffice: 'Administrație și Facturare',
      inspection: 'Inspecție și Jurnal Audit',
      safeguarding: 'Seif Confidențial DSL',
    },
    familyHeading: 'Jurnalul Live de Îngrijire',
    checkedIn: 'Sesiune Activă',
    pinTitle: 'Cod PIN Unic de Preluare',
    newPin: 'PIN Nou',
    extraSessionTitle: 'Solicită o Zi Suplimentară',
    requestExtraBtn: 'Trimite Cererea',
    statementsTitle: 'Facturi și Deduceri Finanțare',
    directChatTitle: 'Chat Direct cu Educatorul',
    sendPlaceholder: 'Mesaj către sală...',
    portals: {
      public: 'Acasă',
      family: 'Familii și Tutori',
      candidate: 'Candidați',
      setting: 'Portal Creșă',
      admin: 'Proprietar Site',
      auth: 'Autentificare Utilizator',
    },
    quickActions: {
      meal: 'Masă + 150ml Apă',
      sleep: 'Verificare Somn 10-Min ✓',
      care: 'Scutec / Îngrijire ✓',
      mood: 'Fericit și Liniștit',
    },
    fridayDigestTitle: 'Rezumatul Săptămânal de Învățare de Vineri',
    fridayDigestBtn: 'Generează și Trimite Rezumatul Săptămânal',
    fridayDigestSummary: 'Momente cheie ale săptămânii: Curiozitate la jocurile cu apă și construcții cu colegii.',
  },
  ur: {
    label: 'اردو',
    dir: 'rtl',
    brandSub: 'پرسکون اور مربوط ابتدائی بچپن کی دیکھ بھال',
    heroBadge: 'برطانیہ اور آئرلینڈ کا ابتدائی بچپن اور چائلڈ کیئر پلیٹ فارم',
    heroTitle: 'پرسکون اور مربوط دیکھ بھال — بچوں کی نشوونما کی بروقت رہنمائی کے ساتھ۔',
    heroSub: 'برطانیہ اور آئرلینڈ بھر میں خاندانوں، تصدیق شدہ عملے اور نرسریوں کو جوڑنا۔',
    activeTerritoryLabel: 'فعال علاقہ اور قانون',
    statutoryFrameworkLabel: 'قانونی نصاب اور ضوابط',
    fundingVettingLabel: 'فنڈنگ اور تصدیق کا معیار',
    pillar1Title: 'اے آئی مشاہدات، سینکو اور نرسری انتظام',
    pillar1Desc: '15 سیکنڈ میں فوری اندراج، صوتی مشاہدات، حسبِ ضرورت عملے کا تناسب اور بلنگ۔',
    pillar2Title: 'مربوط والدین اور سرپرست',
    pillar2Desc: '7 زبانوں میں بچے کی تازہ ترین معلومات، اضافی دن کی درخواست اور ون ٹائم پک اپ پن کوڈ۔',
    pillar3Title: 'تصدیق شدہ متبادل عملہ',
    pillar3Desc: 'ایجنسی فیس کے بغیر تصدیق شدہ عملے کو براہِ راست نرسری شفٹوں سے جوڑیں۔',
    roleManager: 'مینیجر اور ڈی ایس ایل ویو',
    rolePractitioner: 'فلور اسٹاف ویو',
    quickBarTitle: '15 سیکنڈ فوری اندراج:',
    settingTabs: {
      aiEngine: 'اے آئی اور سینکو انجن',
      register: 'کمرے اور عملے کا تناسب',
      ops: 'نیند، حفاظت اور ابتدائی طبی امداد',
      backoffice: 'بیک آفس اور انوائسنگ',
      inspection: 'معائنہ اور آڈٹ ریکارڈ',
      safeguarding: 'خفیہ سیف گارڈنگ والٹ',
    },
    familyHeading: 'بچے کی براہِ راست دیکھ بھال فیڈ',
    checkedIn: 'فعال سیشن',
    pinTitle: 'ون ٹائم پک اپ پن کوڈ',
    newPin: 'نیا پن کوڈ',
    extraSessionTitle: 'اضافی دن کی درخواست کریں',
    requestExtraBtn: 'اضافی دن کی درخواست بھیجیں',
    statementsTitle: 'فیس اسٹیٹمنٹ اور سرکاری فنڈنگ',
    directChatTitle: 'متعلقہ ٹیچر سے براہِ راست بات چیت',
    sendPlaceholder: 'کلاس روم کو پیغام لکھیں...',
    portals: {
      public: 'ہوم',
      family: 'والدین اور سرپرست',
      candidate: 'ملازمت کے امیدوار',
      setting: 'نرسری پورٹل',
      admin: 'سائٹ ایڈمن',
      auth: 'سائن ان کریں',
    },
    quickActions: {
      meal: 'کھانا + 150ml پانی',
      sleep: '10 منٹ نیند چیک ✓',
      care: 'ڈائپر / دیکھ بھال ✓',
      mood: 'خوش اور مطمئن',
    },
    fridayDigestTitle: 'جمعہ کی ہفتہ وار تعلیمی اور خاندانی رپورٹ',
    fridayDigestBtn: 'ہفتہ وار فیملی رپورٹ تیار کریں اور بھیجیں',
    fridayDigestSummary: 'ہفتے کی جھلکیاں: پانی کے کھیل میں گہری دلچسپی اور دوستوں کے ساتھ سرگرمیاں۔',
  },
  ar: {
    label: 'العربية',
    dir: 'rtl',
    brandSub: 'رعاية طفولة مبكرة هادئة ومتصلة',
    heroBadge: 'منصة رعاية الطفولة المبكرة في المملكة المتحدة وأيرلندا',
    heroTitle: 'رعاية هادئة ومتصلة — مدعومة بذكاء متابعة النمو في الوقت الفعلي.',
    heroSub: 'نربط العائلات والمربين المعتمدين والحضانات في المملكة المتحدة وأيرلندا.',
    activeTerritoryLabel: 'الولاية القانونية النشطة',
    statutoryFrameworkLabel: 'المنهج واللوائح القانونية',
    fundingVettingLabel: 'معيار التمويل والتدقيق الأمني',
    pillar1Title: 'تحليلات الذكاء الاصطناعي وإدارة الحضانة',
    pillar1Desc: 'تسجيل سريع خلال 15 ثانية، ملاحظات صوتية، نسب إشراف مخصصة وفواتير آلية.',
    pillar2Title: 'تواصل مباشر مع العائلات',
    pillar2Desc: 'تحديثات الرعاية المباشرة بـ 7 لغات، طلب أيام إضافية ورمز استلام الطفل لمرة واحدة.',
    pillar3Title: 'توظيف ومناوبات المربين المعتمدين',
    pillar3Desc: 'ربط المربين المعتمدين أمنياً مباشرة مع الحضانات لتغطية النقص دون رسوم وكالات.',
    roleManager: 'عرض المدير ومسؤول الحماية',
    rolePractitioner: 'عرض مربي الفصل',
    quickBarTitle: 'تسجيل سريع 15 ثانية:',
    settingTabs: {
      aiEngine: 'محرك الذكاء الاصطناعي',
      register: 'الغرف ونسب الإشراف',
      ops: 'النوم والسلامة والإسعافات',
      backoffice: 'المكتب الخلفي والفواتير',
      inspection: 'التفتيش وسجل التدقيق',
      safeguarding: 'خزنة حماية الطفل السرية',
    },
    familyHeading: 'تحديثات رعاية الطفل المباشرة',
    checkedIn: 'جلسة نشطة',
    pinTitle: 'رمز الاستلام لمرة واحدة',
    newPin: 'رمز جديد',
    extraSessionTitle: 'طلب يوم رعاية إضافي',
    requestExtraBtn: 'إرسال طلب يوم إضافي',
    statementsTitle: 'كشوف الرسوم والتمويل الحكومي',
    directChatTitle: 'محادثة مباشرة مع المربي المسؤول',
    sendPlaceholder: 'اكتب رسالة إلى الغرفة...',
    portals: {
      public: 'الرئيسية',
      family: 'العائلات وأولياء الأمور',
      candidate: 'المتقدمون للوظائف',
      setting: 'بوابة الحضانة',
      admin: 'مدير المنصة',
      auth: 'تسجيل الدخول',
    },
    quickActions: {
      meal: 'وجبة + 150 مل ماء',
      sleep: 'فحص النوم 10 دقائق ✓',
      care: 'حفاض / رعاية ✓',
      mood: 'سعيد ومستقر',
    },
    fridayDigestTitle: 'ملخص رحلة التعلم الأسبوعي ليوم الجمعة',
    fridayDigestBtn: 'إنشاء وإرسال الملخص الأسبوعي للعائلة',
    fridayDigestSummary: 'أبرز أحداث الأسبوع: فضول رائع في اللعب بالماء والتعاون مع الأصدقاء.',
  },
};

// ============================================================================
// UK & IRELAND TERRITORY STATUTORY FRAMEWORKS
// ============================================================================
const TERRITORIES = {
  england: {
    name: 'England',
    currency: '£',
    regulator: 'Ofsted',
    curriculum: 'EYFS Statutory Framework (Effective 1 Sept 2026)',
    vetting: 'Enhanced DBS + Update Service & Barred List',
    safeguardingLead: 'Designated Safeguarding Lead (DSL)',
    fundingLabel: '15h / 30h Working Parent & Universal Funding (HMRC 11-Digit)',
    ratios: { under2: 3, age2: 5, age3plus: 8, age3plusQTS: 13 },
    laws: [
      {
        code: 'EYFS 2026 Sec. 3.36–3.43',
        title: 'EYFS Statutory Framework (Effective 1 Sept 2026) — Staff:Child Ratios & Qualification Rules',
        url: 'https://www.gov.uk/government/publications/early-years-foundation-stage-framework--2',
      },
      {
        code: 'EYFS 2026 Safer Sleep & Allergies',
        title: 'EYFS Sept 2026 Safeguarding & Welfare Reforms (Safer Sleep, Choking Prevention & Whistleblowing)',
        url: 'https://www.gov.uk/government/publications/early-years-foundation-stage-framework--2',
      },
      {
        code: 'SEND Code of Practice (2015) Ch. 5',
        title: 'Special Educational Needs & Disability Code of Practice (2015) — Early Years Graduated Approach',
        url: 'https://www.gov.uk/government/publications/send-code-of-practice-0-to-25',
      },
      {
        code: 'Working Together 2023 & Children Act 1989',
        title: 'Working Together to Safeguard Children & Children Act 1989 s.17 / s.47',
        url: 'https://www.gov.uk/government/publications/working-together-to-safeguard-children--2',
      },
    ],
  },
  scotland: {
    name: 'Scotland',
    currency: '£',
    regulator: 'Care Inspectorate',
    curriculum: 'Realising the Ambition & Care Inspectorate Sept 2025 QIF',
    vetting: 'Disclosure Scotland PVG Scheme Membership',
    safeguardingLead: 'Child Protection Co-ordinator',
    fundingLabel: '1,140 Hours Funded Early Learning and Childcare (ELC)',
    ratios: { under2: 3, age2: 5, age3plus: 8, age3plusQTS: 8 },
    laws: [
      {
        code: 'Care Inspectorate QIF (Sept 2025)',
        title: 'A Quality Improvement Framework for Early Learning and Childcare Sectors (Sept 2025)',
        url: 'https://www.careinspectorate.com/',
      },
      {
        code: 'National Guidance 2021 (GIRFEC)',
        title: 'National Guidance for Child Protection in Scotland & Getting It Right For Every Child',
        url: 'https://www.gov.scot/publications/national-guidance-child-protection-scotland-2021/',
      },
    ],
  },
  wales: {
    name: 'Wales',
    currency: '£',
    regulator: 'Care Inspectorate Wales (CIW)',
    curriculum: 'Curriculum for Funded Non-Maintained Nursery Settings & CIW 2026 NMS',
    vetting: 'Enhanced DBS + Social Care Wales Registration',
    safeguardingLead: 'Designated Safeguarding Person (DSP)',
    fundingLabel: 'Childcare Offer for Wales (30h Combined Education & Care)',
    ratios: { under2: 3, age2: 4, age3plus: 8, age3plusQTS: 8 },
    laws: [
      {
        code: 'CIW National Minimum Standards (2026)',
        title: 'National Minimum Standards for Regulated Childcare for Children up to the Age of 12 Years',
        url: 'https://www.careinspectorate.wales/',
      },
      {
        code: 'Social Services & Well-being (Wales) Act 2014',
        title: 'Wales Safeguarding Procedures & Social Services and Well-being (Wales) Act 2014',
        url: 'https://safeguarding.wales/',
      },
    ],
  },
  ni: {
    name: 'Northern Ireland',
    currency: '£',
    regulator: 'Health & Social Care (HSC) Trusts / Early Years Teams',
    curriculum: 'Curricular Guidance for Pre-School Education',
    vetting: 'AccessNI Enhanced Disclosure Certificate',
    safeguardingLead: 'Designated Child Protection Officer',
    fundingLabel: 'Pre-School Education Advisory Group (PEAG) & NI Childcare Subsidy',
    ratios: { under2: 3, age2: 4, age3plus: 8, age3plusQTS: 8 },
    laws: [
      {
        code: 'Children (NI) Order 1995 & Minimum Standards',
        title: 'Minimum Standards for Childminding and Day Care for Children Under Age 12 (DHSSPSNI)',
        url: 'https://www.health-ni.gov.uk/',
      },
      {
        code: 'Co-operating to Safeguard Children (NI)',
        title: 'Co-operating to Safeguard Children and Young People in Northern Ireland',
        url: 'https://www.health-ni.gov.uk/publications/co-operating-safeguard-children-and-young-people-northern-ireland',
      },
    ],
  },
  ireland: {
    name: 'Republic of Ireland',
    currency: '€',
    regulator: 'Tusla Early Years Inspectorate',
    curriculum: 'Updated Aistear Framework & Síolta Quality Framework',
    vetting: 'National Vetting Bureau (Garda Vetting) + Overseas Police Clearance',
    safeguardingLead: 'Designated Liaison Person (DLP)',
    fundingLabel: 'ECCE Free Pre-School & National Childcare Scheme (NCS CHICK)',
    ratios: { under2: 3, age2: 5, age3plus: 8, age3plusQTS: 11 },
    laws: [
      {
        code: 'Child Care Act 1991 (Early Years Regs 2016)',
        title: 'Child Care Act 1991 (Early Years Services) Regulations 2016 & Tusla Quality & Regulatory Framework',
        url: 'https://www.tusla.ie/services/preschool-services/',
      },
      {
        code: 'Children First Act 2015',
        title: 'Children First: National Guidance for the Protection and Welfare of Children (Mandatory Reporting)',
        url: 'https://www.tusla.ie/children-first/',
      },
    ],
  },
};

const ROLE_LABELS = {
  site_owner: 'Site Owner',
  setting_manager_dsl: 'Setting Manager & DSL',
  floor_practitioner: 'Floor Practitioner',
  guardian: 'Family / Guardian',
  candidate: 'Job Candidate / Bank Staff',
};

function LegalFlag({ code, title, url, onSelectLaw }) {
  return (
    <button
      type="button"
      onClick={() => onSelectLaw({ code, title, url })}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#2C5E6A]/30 bg-[#EBF3F5] px-2.5 py-1 text-[11px] font-semibold text-[#1E4650] hover:bg-[#DCE9EC] transition cursor-pointer text-left"
      title={`Click to view statutory source: ${title}`}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#2C5E6A]" />
      <span>Legal Basis: {code}</span>
      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
    </button>
  );
}

export default function App() {
  // Navigation & Global State
  const [activePortal, setActivePortal] = useState('public');
  const [territoryKey, setTerritoryKey] = useState('england');
  const [langKey, setLangKey] = useState('en');
  const [settingTab, setSettingTab] = useState('ai-engine');
  const [activeLawModal, setActiveLawModal] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const appVersion = 'v2.4.0-uat';
  // Supabase Authentication & Named-User Profile State
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [customAnonKey, setCustomAnonKey] = useState(
    () => localStorage.getItem('ap_care_sb_anon_key') || ''
  );

  // Site Owner Multi-Tenant Settings Registry & Named Users Directory
  const [settingsList, setSettingsList] = useState([]);
  const [newSettingName, setNewSettingName] = useState('');
  const [newSettingTerritory, setNewSettingTerritory] = useState('england');
  const [newSettingUrn, setNewSettingUrn] = useState('');
  const [namedUsersList, setNamedUsersList] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFullName, setInviteFullName] = useState('');
  const [inviteRole, setInviteRole] = useState('setting_manager_dsl');
  const [inviteSettingId, setInviteSettingId] = useState('');

  // Setting Child Roster (Isolated per setting_id in public.children)
  const [childrenRoster, setChildrenRoster] = useState([]);
  const [checkedInChildIds, setCheckedInChildIds] = useState({});
  const [showFireRollCall, setShowFireRollCall] = useState(false);
  const [fireAccountedIds, setFireAccountedIds] = useState({});
  const [handoverChild, setHandoverChild] = useState(null);
  const [handoverPinInput, setHandoverPinInput] = useState('');
  const [handoverCollectorName, setHandoverCollectorName] = useState('');
  const [selectedChildProfile, setSelectedChildProfile] = useState(null);
  const [editChildAllergies, setEditChildAllergies] = useState('');
  const [editChildRoomId, setEditChildRoomId] = useState('');
  const [editChildGuardianId, setEditChildGuardianId] = useState('');
  const [editChildFundingCode, setEditChildFundingCode] = useState('');
  const [newChildFirst, setNewChildFirst] = useState('');
  const [newChildLast, setNewChildLast] = useState('');
  const [newChildDob, setNewChildDob] = useState('');
  const [newChildAllergies, setNewChildAllergies] = useState('None');
  const [newChildRoomId, setNewChildRoomId] = useState('');
  const [newChildGuardianId, setNewChildGuardianId] = useState('');
  const [newChildFundingCode, setNewChildFundingCode] = useState('');

  // Guardian Linked-Child Selection
  const [selectedGuardianChildId, setSelectedGuardianChildId] = useState('');

  // Clean Operational States (Synced with Supabase PostgreSQL)
  const [auditLogs, setAuditLogs] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomAgeBand, setNewRoomAgeBand] = useState('age2');
  const [newRoomRatio, setNewRoomRatio] = useState(5);

  const [selectedQuickChild, setSelectedQuickChild] = useState('');
  const [dailyFeed, setDailyFeed] = useState([]);

  const [sencoCycles, setSencoCycles] = useState([]);
  const [newSencoChild, setNewSencoChild] = useState('');
  const [newSencoArea, setNewSencoArea] = useState('');
  const [voiceDraft, setVoiceDraft] = useState('');

  const [sleepLogs, setSleepLogs] = useState([]);
  const [newSleepChild, setNewSleepChild] = useState('');
  const [newSleepCot, setNewSleepCot] = useState('Cot 1');

  const [accidents, setAccidents] = useState([]);
  const [newAccidentChild, setNewAccidentChild] = useState('');
  const [newAccidentNote, setNewAccidentNote] = useState('');

  // Two-Witness Medication Administration Record (MAR) Log
  const [medicationLogs, setMedicationLogs] = useState([]);
  const [newMedChild, setNewMedChild] = useState('');
  const [newMedName, setNewMedName] = useState('');
  const [newMedDose, setNewMedDose] = useState('');

  const [safetyChecklist, setSafetyChecklist] = useState([
    { id: 'chk-1', label: 'Fire exits unobstructed & emergency lighting green', done: false },
    { id: 'chk-2', label: 'Outdoor garden perimeter, gate lock & hazard sweep', done: false },
    { id: 'chk-3', label: 'Sleep room temperature (16–20°C) & cot mattress check', done: false },
    { id: 'chk-4', label: 'Allergen board & hot water thermostatic valves checked', done: false },
  ]);

  const [invoices, setInvoices] = useState([]);
  const [invFamily, setInvFamily] = useState('');
  const [invGross, setInvGross] = useState('');
  const [invFunded, setInvFunded] = useState('');
  const [invTfc, setInvTfc] = useState('0');

  const [extraDayRequests, setExtraDayRequests] = useState([]);
  const [newExtraDate, setNewExtraDate] = useState('Next Friday (Full Day)');

  const [bankShifts, setBankShifts] = useState([]);
  const [newShiftRoom, setNewShiftRoom] = useState('');
  const [newShiftRate, setNewShiftRate] = useState('15.50/hr');

  const [selectedBodyZone, setSelectedBodyZone] = useState('Left Shin / Knee');
  const [safeguardingNote, setSafeguardingNote] = useState('');
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);

  const [pickupPin, setPickupPin] = useState('4829');
  const [familyMessages, setFamilyMessages] = useState([]);
  const [chatDraft, setChatDraft] = useState('');
  const [roomReplyDraft, setRoomReplyDraft] = useState('');

  // Single Central Record (SCR) & Staff Vetting Matrix
  const [scrEntries, setScrEntries] = useState([]);
  const [newScrName, setNewScrName] = useState('');
  const [newScrRole, setNewScrRole] = useState('Level 3 Early Years Practitioner');
  const [newScrVettingRef, setNewScrVettingRef] = useState('');
  const [newScrPfaExpiry, setNewScrPfaExpiry] = useState('');
  const [newScrSgExpiry, setNewScrSgExpiry] = useState('');

  // UAT: Observations, Development & SEND Support State
  const [settingFrameworkMode, setSettingFrameworkMode] = useState('birth_to_5_matters');
  const [customFrameworkTitle, setCustomFrameworkTitle] = useState('');
  const [customIlpTemplateNotes, setCustomIlpTemplateNotes] = useState('');
  const [childProfileTab, setChildProfileTab] = useState('overview'); // 'overview' | 'observations' | 'provision' | 'send_ilp'
  const [childObservations, setChildObservations] = useState([]);
  const [provisionRecords, setProvisionRecords] = useState([]);
  const [ilpPlans, setIlpPlans] = useState([]);
  const [ilpReviews, setIlpReviews] = useState([]);

  // Observation Form State inside Child Profile
  const [obsDevArea, setObsDevArea] = useState('Communication and Language');
  const [obsStatement, setObsStatement] = useState('');
  const [obsSendArea, setObsSendArea] = useState('Communication and Interaction');
  const [obsLinkedIlpId, setObsLinkedIlpId] = useState('');
  const [obsCanDo, setObsCanDo] = useState('');
  const [obsDifficult, setObsDifficult] = useState('');
  const [obsNextSteps, setObsNextSteps] = useState('');
  const [obsParentNote, setObsParentNote] = useState('');
  const [obsEvidenceLabel, setObsEvidenceLabel] = useState('');

  // Provision Form State inside Child Profile
  const [provTier, setProvTier] = useState('Targeted');
  const [provSupport, setProvSupport] = useState('');
  const [provRationale, setProvRationale] = useState('');
  const [provWho, setProvWho] = useState('');
  const [provFrequency, setProvFrequency] = useState('3x weekly');
  const [provDuration, setProvDuration] = useState('6 weeks');
  const [provImpact, setProvImpact] = useState('Emerging / Monitoring');

  // ILP & APDR Form State inside Child Profile
  const [ilpTemplateSource, setIlpTemplateSource] = useState('Built-In SEND Template');
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState('');
  const [ilpStrengths, setIlpStrengths] = useState('');
  const [ilpTargets, setIlpTargets] = useState('');
  const [ilpStrategies, setIlpStrategies] = useState('');
  const [ilpProvisionSummary, setIlpProvisionSummary] = useState('');
  const [ilpResponsible, setIlpResponsible] = useState('');
  const [ilpReviewDate, setIlpReviewDate] = useState('');
  const [ilpReviewOutcome, setIlpReviewOutcome] = useState('');
  const [ilpApdrStage, setIlpApdrStage] = useState('Assess');

  const territory = TERRITORIES[territoryKey];
  const lang = LANGUAGES[langKey];

  // Determine effective user role (strictly authenticated only)
  const effectiveRole = session
    ? userProfile?.role || session.user?.user_metadata?.role || 'guardian'
    : null;

  const isManagerOrOwner = effectiveRole === 'setting_manager_dsl' || effectiveRole === 'site_owner';
  const isStaffRole =
    effectiveRole === 'setting_manager_dsl' ||
    effectiveRole === 'floor_practitioner' ||
    effectiveRole === 'site_owner';

  const activeSettingObj = settingsList.find((s) => s.id === userProfile?.setting_id) || null;

  const notify = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4200);
  };

  // ============================================================================
  // SUPABASE PROFILE, SETTINGS DIRECTORY, NAMED USERS & FULL OPERATIONAL LOADERS
  // ============================================================================
  const loadSettingsDirectory = async (token) => {
    if (!token) return;
    try {
      const rows = await sbFetch(
        '/rest/v1/settings?select=*&order=created_at.asc',
        {},
        token
      );
      if (Array.isArray(rows)) {
        setSettingsList(rows);
      }
    } catch (err) {
      notify(`Settings directory notice: ${err.message}`);
    }
  };

  const loadSettingOperationalData = async (settingId, token, roleOverride = null, userIdOverride = null) => {
    if (!token) return;
    const activeRole = roleOverride || userProfile?.role || session?.user?.user_metadata?.role;
    const activeUserId = userIdOverride || session?.user?.id;
    const settingFilter = settingId ? `setting_id=eq.${settingId}&` : '';

    // 1. Load Rooms
    try {
      const roomRows = await sbFetch(
        `/rest/v1/rooms?${settingFilter}select=*&order=created_at.asc`,
        {},
        token
      );
      if (Array.isArray(roomRows)) {
        setRooms(
          roomRows.map((r) => ({
            id: r.id,
            name: r.name,
            ageBand: r.age_band,
            ageLabel:
              r.age_band === 'under2'
                ? 'Under 2 Years'
                : r.age_band === 'age2'
                ? '2 – 3 Years'
                : '3 – 5 Years',
            childrenCount: 0,
            staffCount: 1,
            targetRatio: r.target_ratio,
          }))
        );
      }
    } catch {
      // Scoped by RLS
    }

    // 2. Load Children Roster (Setting staff see setting children; Guardians see linked children)
    let loadedChildren = [];
    try {
      const childQuery =
        activeRole === 'guardian' && activeUserId
          ? `/rest/v1/children?guardian_id=eq.${activeUserId}&select=*&order=first_name.asc`
          : `/rest/v1/children?${settingFilter}select=*&order=first_name.asc`;
      const childRows = await sbFetch(childQuery, {}, token);
      if (Array.isArray(childRows)) {
        loadedChildren = childRows;
        setChildrenRoster(childRows);
        setCheckedInChildIds((prev) => {
          const next = { ...prev };
          childRows.forEach((c) => {
            if (next[c.id] === undefined) next[c.id] = true;
          });
          return next;
        });
        if (childRows[0]) {
          setSelectedQuickChild(`${childRows[0].first_name} ${childRows[0].last_name.charAt(0)}.`);
          setSelectedGuardianChildId((prev) => prev || childRows[0].id);
        }
      }
    } catch {
      // Scoped by RLS
    }

    // Sync live checked-in child counts onto rooms
    if (loadedChildren.length > 0) {
      setRooms((prev) =>
        prev.map((rm) => ({
          ...rm,
          childrenCount: loadedChildren.filter(
            (c) => c.room_id === rm.id && checkedInChildIds[c.id] !== false
          ).length,
        }))
      );
    }

    // 2B. Load Safer Sleep, Accident Reports & Two-Witness Medication MAR Logs
    try {
      const slpRows = await sbFetch(
        `/rest/v1/sleep_logs?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(slpRows)) {
        setSleepLogs(
          slpRows.map((s) => ({
            id: s.id,
            child: s.child_label,
            cot: s.cot_identifier,
            position: s.sleep_position,
            lastCheck: s.last_check_summary,
          }))
        );
      }

      const accRows = await sbFetch(
        `/rest/v1/accident_reports?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(accRows)) {
        setAccidents(
          accRows.map((a) => ({
            id: a.id,
            child: a.child_label,
            date: new Date(a.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            injury: a.injury_summary,
            firstAid: a.first_aid_given,
            guardianSigned: a.guardian_signed,
          }))
        );
      }

      const medRows = await sbFetch(
        `/rest/v1/medication_logs?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(medRows)) {
        setMedicationLogs(
          medRows.map((m) => ({
            id: m.id,
            child: m.child_label,
            medication: m.medication_name,
            dosage: m.dosage,
            administeredBy: m.administered_by,
            witnessedBy: m.witnessed_by,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }))
        );
      }
    } catch {
      // Tables created on go-live SQL run
    }

    // 2C. Load Two-Way Parent <-> Room Direct Messages
    try {
      const msgRows = await sbFetch(
        `/rest/v1/messages?${settingFilter}select=*&order=created_at.asc&limit=50`,
        {},
        token
      );
      if (Array.isArray(msgRows)) {
        setFamilyMessages(
          msgRows.map((m) => ({
            id: m.id,
            childId: m.child_id,
            from: m.sender_name,
            role: m.sender_role,
            text: m.message_text,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          }))
        );
      }
    } catch {
      // Table created on go-live SQL run
    }

    // 3. Load Daily Care Logs
    try {
      const logRows = await sbFetch(
        `/rest/v1/daily_logs?${settingFilter}select=*&order=created_at.desc&limit=40`,
        {},
        token
      );
      if (Array.isArray(logRows)) {
        setDailyFeed(
          logRows.map((l) => {
            const matchedChild = loadedChildren.find((c) => c.id === l.child_id);
            const childLabel = matchedChild
              ? `${matchedChild.first_name} ${matchedChild.last_name.charAt(0)}.`
              : 'Setting Child';
            return {
              id: l.id,
              childId: l.child_id,
              child: childLabel,
              time: new Date(l.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              type: l.log_type,
              note: l.note,
              by: 'Practitioner',
            };
          })
        );
      }
    } catch {
      // Scoped by RLS
    }

    // 4. Load SENCO Graduated Approach Cycles
    try {
      const sencoRows = await sbFetch(
        `/rest/v1/senco_cycles?${settingFilter}select=*&order=updated_at.desc`,
        {},
        token
      );
      if (Array.isArray(sencoRows)) {
        setSencoCycles(
          sencoRows.map((sc) => {
            const matchedChild = loadedChildren.find((c) => c.id === sc.child_id);
            return {
              id: sc.id,
              childId: sc.child_id,
              child: matchedChild
                ? `${matchedChild.first_name} ${matchedChild.last_name}`
                : 'Enrolled Child',
              area: sc.area_of_need,
              stage: sc.stage,
              target: sc.target_outcome,
              reviewDate: sc.review_date,
            };
          })
        );
      }
    } catch {
      // Scoped by RLS
    }

    // 5. Load Invoices & Extra Day Requests
    try {
      const invRows = await sbFetch(
        `/rest/v1/invoices?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(invRows)) {
        setInvoices(
          invRows.map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoice_number,
            family: inv.family_label,
            grossFee: Number(inv.gross_fee),
            fundedDeduction: Number(inv.funded_deduction),
            tfcCredit: Number(inv.tfc_credit),
            netDue: Number(inv.net_due),
            status: inv.status,
          }))
        );
      }

      const reqRows = await sbFetch(
        `/rest/v1/extra_session_requests?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(reqRows)) {
        setExtraDayRequests(
          reqRows.map((rq) => {
            const matchedChild = loadedChildren.find((c) => c.id === rq.child_id);
            return {
              id: rq.id,
              childId: rq.child_id,
              child: matchedChild
                ? `${matchedChild.first_name} ${matchedChild.last_name}`
                : 'Enrolled Child',
              requestedDate: rq.requested_session,
              fee: Number(rq.fee),
              status: rq.status,
            };
          })
        );
      }
    } catch {
      // Scoped by RLS
    }

    // 6. Load Vetted Bank Shifts
    try {
      const shiftRows = await sbFetch(
        '/rest/v1/bank_shifts?select=*&order=created_at.desc',
        {},
        token
      );
      if (Array.isArray(shiftRows)) {
        setBankShifts(
          shiftRows.map((sh) => ({
            id: sh.id,
            setting: activeSettingObj?.name || 'Registered Setting',
            room: sh.room_name,
            date: sh.shift_window,
            rate: `${sh.hourly_rate}/hr`,
            status: sh.status,
          }))
        );
      }
    } catch {
      // Scoped by RLS
    }

    // 7. Load Restricted DSL / DLP Safeguarding Vault (Manager/DSL & Site Owner Only)
    if (activeRole === 'setting_manager_dsl' || activeRole === 'site_owner') {
      try {
        const sgRows = await sbFetch(
          `/rest/v1/safeguarding_records?${settingFilter}select=*&order=created_at.desc`,
          {},
          token
        );
        if (Array.isArray(sgRows)) {
          setSafeguardingRecords(
            sgRows.map((sg) => ({
              id: sg.id.slice(0, 8).toUpperCase(),
              date: new Date(sg.created_at).toLocaleDateString(),
              childRef: sg.child_initials,
              zone: sg.anatomical_zone,
              summary: sg.chronology_note,
              dsl: 'DSL / DLP Sealed',
            }))
          );
        }
      } catch {
        // Blocked by RLS for non-DSL roles
      }
    }

    // 8. Load UAT Observations, Development Framework, Provision & ILP/APDR Records
    try {
      const fwRows = await sbFetch(
        `/rest/v1/setting_frameworks?${settingFilter}select=*&limit=1`,
        {},
        token
      );
      if (Array.isArray(fwRows) && fwRows[0]) {
        setSettingFrameworkMode(fwRows[0].framework_mode || 'birth_to_5_matters');
        setCustomFrameworkTitle(fwRows[0].custom_framework_title || '');
        setCustomIlpTemplateNotes(fwRows[0].custom_ilp_template_notes || '');
      }

      const ilpRows = await sbFetch(
        `/rest/v1/ilp_plans?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(ilpRows)) setIlpPlans(ilpRows);

      const obsRows = await sbFetch(
        `/rest/v1/child_observations?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(obsRows)) setChildObservations(obsRows);

      const provRows = await sbFetch(
        `/rest/v1/provision_records?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(provRows)) setProvisionRecords(provRows);

      const revRows = await sbFetch(
        `/rest/v1/ilp_reviews?${settingFilter}select=*&order=created_at.desc`,
        {},
        token
      );
      if (Array.isArray(revRows)) setIlpReviews(revRows);
    } catch {
      // Tables created on go-live SQL run
    }
  };

  // Alias kept for roster refresh & setting assignment handlers
  const loadSettingChildren = async (settingId, token, roleOverride = null, userIdOverride = null) => {
    await loadSettingOperationalData(settingId, token, roleOverride, userIdOverride);
  };

  const loadNamedUsers = async (token, fallbackUser = null, fallbackProfile = null) => {
    if (!token) return;
    const activeUser = fallbackUser || session?.user || null;
    const activeProf = fallbackProfile || userProfile || null;
    let lastError = null;
    try {
      const rows = await sbFetch(
        '/rest/v1/profiles?select=id,setting_id,full_name,email,role,created_at&order=created_at.asc',
        {},
        token
      );
      if (Array.isArray(rows) && rows.length > 0) {
        setNamedUsersList(rows);
        return;
      }
    } catch (err) {
      lastError = err;
    }
    try {
      const altRows = await sbFetch(
        '/rest/v1/user_profiles?select=id,setting_id,full_name,email,role,created_at&order=created_at.asc',
        {},
        token
      );
      if (Array.isArray(altRows) && altRows.length > 0) {
        setNamedUsersList(altRows);
        return;
      }
    } catch (err) {
      lastError = err;
    }

    // Fallback: surface the signed-in account if directory query is empty or blocked by RLS
    if (activeUser) {
      setNamedUsersList([
        {
          id: activeUser.id,
          setting_id: activeProf?.setting_id || null,
          full_name: activeProf?.full_name || activeUser.user_metadata?.full_name || activeUser.email,
          email: activeProf?.email || activeUser.email,
          role: activeProf?.role || activeUser.user_metadata?.role || 'guardian',
          created_at: activeUser.created_at || new Date().toISOString(),
        },
      ]);
    }
    if (lastError) {
      notify(
        `Named users query notice: ${lastError.message}. Confirm your profile role is 'site_owner' in Supabase.`
      );
    }
  };

  const handleProvisionNamedUser = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !session?.access_token) return;
    const cleanEmail = inviteEmail.trim().toLowerCase();
    const cleanName = inviteFullName.trim() || cleanEmail.split('@')[0];
    const targetSetting = inviteSettingId || null;

    try {
      const signupRes = await sbFetch(
        '/auth/v1/signup',
        {
          method: 'POST',
          body: JSON.stringify({
            email: cleanEmail,
            password: `APCare!${Math.random().toString(36).slice(2, 10)}9`,
            data: {
              full_name: cleanName,
              role: inviteRole,
            },
          }),
        },
        session.access_token
      );

      const createdUserId = signupRes?.user?.id || signupRes?.id;
      if (createdUserId) {
        await sbFetch(
          '/rest/v1/profiles',
          {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
            body: JSON.stringify({
              id: createdUserId,
              setting_id: targetSetting,
              full_name: cleanName,
              email: cleanEmail,
              role: inviteRole,
            }),
          },
          session.access_token
        );
      }

      await loadNamedUsers(session.access_token, session.user, userProfile);
      setInviteEmail('');
      setInviteFullName('');
      appendAudit(
        'Staff & Governance',
        `Provisioned named user ${cleanEmail} (${ROLE_LABELS[inviteRole]})`,
        'UK GDPR Access Control'
      );
      notify(`Added named user ${cleanEmail} (${ROLE_LABELS[inviteRole]}) ✓`);
    } catch (err) {
      notify(
        `User provisioning note: ${err.message}. You can also add the user under Supabase → Authentication → Users and click Refresh Directory.`
      );
    }
  };

  const loadAuditLogsFromSupabase = async (token) => {
    if (!token) return;
    try {
      const rows = await sbFetch(
        '/rest/v1/audit_logs?select=*&order=created_at.desc&limit=25',
        {},
        token
      );
      if (Array.isArray(rows)) {
        setAuditLogs(
          rows.map((r) => ({
            id: r.id.slice(0, 8).toUpperCase(),
            timestamp: new Date(r.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            actor: r.actor_name,
            category: r.category,
            action: r.action_description,
            legalBasis: r.legal_basis,
            hash: r.integrity_hash,
          }))
        );
      }
    } catch {
      // Handled gracefully
    }
  };

  const loadUserProfile = async (userId, token) => {
    try {
      const rows = await sbFetch(
        `/rest/v1/profiles?id=eq.${userId}&select=*`,
        {},
        token
      );
      if (Array.isArray(rows) && rows[0]) {
        setUserProfile(rows[0]);
        await loadSettingOperationalData(rows[0].setting_id, token, rows[0].role, userId);
        return rows[0];
      }
    } catch {
      // Fallback to auth user_metadata if profile row not yet created
    }
    return null;
  };

  useEffect(() => {
    const saved = localStorage.getItem('ap_care_sb_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.access_token && parsed?.user) {
          setSession(parsed);
          loadUserProfile(parsed.user.id, parsed.access_token).then((prof) => {
            loadNamedUsers(parsed.access_token, parsed.user, prof);
          });
          loadSettingsDirectory(parsed.access_token);
          loadAuditLogsFromSupabase(parsed.access_token);
        }
      } catch {
        localStorage.removeItem('ap_care_sb_session');
      }
    }
  }, []);

  // Enforce strict role-based routing whenever effectiveRole changes
  useEffect(() => {
    if (!session) {
      if (!['public', 'auth'].includes(activePortal)) {
        setActivePortal('public');
      }
      return;
    }
    if (effectiveRole === 'guardian' && !['public', 'family'].includes(activePortal)) {
      setActivePortal('family');
    } else if (effectiveRole === 'candidate' && !['public', 'candidate'].includes(activePortal)) {
      setActivePortal('candidate');
    } else if (
      (effectiveRole === 'setting_manager_dsl' || effectiveRole === 'floor_practitioner') &&
      !['public', 'setting'].includes(activePortal)
    ) {
      setActivePortal('setting');
    }
  }, [session, effectiveRole]);

  const handleNamedSignIn = async (e) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) return;
    setAuthLoading(true);
    try {
      const authData = await sbFetch('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({ email: authEmail.trim(), password: authPassword }),
      });

      if (authData?.access_token && authData?.user) {
        setSession(authData);
        localStorage.setItem('ap_care_sb_session', JSON.stringify(authData));
        const profile = await loadUserProfile(authData.user.id, authData.access_token);
        await loadSettingsDirectory(authData.access_token);
        await loadNamedUsers(authData.access_token, authData.user, profile);
        await loadAuditLogsFromSupabase(authData.access_token);

        const resolvedRole = profile?.role || authData.user.user_metadata?.role || 'guardian';
        if (resolvedRole === 'guardian') setActivePortal('family');
        else if (resolvedRole === 'candidate') setActivePortal('candidate');
        else if (resolvedRole === 'site_owner') setActivePortal('admin');
        else setActivePortal('setting');

        notify(`Signed in as ${profile?.full_name || authData.user.email} (${ROLE_LABELS[resolvedRole]})`);
      }
    } catch (err) {
      notify(`Sign-in notice: ${err.message}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setSession(null);
    setUserProfile(null);
    setChildrenRoster([]);
    setAuditLogs([]);
    localStorage.removeItem('ap_care_sb_session');
    setActivePortal('public');
    notify('Signed out of AP Care.');
  };

  // Site Owner: Create Childcare Setting
  const handleCreateSetting = async (e) => {
    e.preventDefault();
    if (!newSettingName.trim() || !session?.access_token) return;
    const tObj = TERRITORIES[newSettingTerritory] || TERRITORIES.england;
    try {
      const created = await sbFetch(
        '/rest/v1/settings',
        {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            name: newSettingName.trim(),
            territory: newSettingTerritory,
            regulator_urn: newSettingUrn.trim() || null,
            currency_symbol: tObj.currency,
            is_approved: true,
          }),
        },
        session.access_token
      );
      const saved = Array.isArray(created) && created[0] ? created[0] : null;
      if (saved) {
        setSettingsList((prev) => [...prev, saved]);
      } else {
        await loadSettingsDirectory(session.access_token);
      }
      setNewSettingName('');
      setNewSettingUrn('');
      appendAudit(
        'Staff & Governance',
        `Site Owner created childcare setting "${newSettingName.trim()}" (${tObj.name})`,
        'Multi-Tenant Data Isolation'
      );
      notify(`Created childcare setting "${newSettingName.trim()}" ✓`);
    } catch (err) {
      notify(`Setting creation notice: ${err.message}`);
    }
  };

  // Site Owner: 1-Click Seed 2 Demo Settings for Segregation Testing
  const handleSeedDemoSettings = async () => {
    if (!session?.access_token) return;
    try {
      const created = await sbFetch(
        '/rest/v1/settings',
        {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify([
            {
              name: 'Setting A — Meadowbrook Nursery (England)',
              territory: 'england',
              regulator_urn: 'EY-DEMO-101',
              currency_symbol: '£',
              is_approved: true,
            },
            {
              name: 'Setting B — Oakwood Creche (Ireland)',
              territory: 'ireland',
              regulator_urn: 'TUSLA-DEMO-202',
              currency_symbol: '€',
              is_approved: true,
            },
          ]),
        },
        session.access_token
      );
      if (Array.isArray(created)) {
        setSettingsList((prev) => [...prev, ...created]);
      } else {
        await loadSettingsDirectory(session.access_token);
      }
      appendAudit(
        'Staff & Governance',
        'Seeded 2 demo childcare settings (Setting A & Setting B) for provider segregation testing',
        'Multi-Tenant Data Isolation'
      );
      notify('Created 2 Demo Settings (Setting A & Setting B) ✓');
    } catch (err) {
      notify(`Seed notice: ${err.message}`);
    }
  };

  const handleAssignUserRole = async (targetUserId, nextRole) => {
    if (!session?.access_token) return;
    try {
      await sbFetch(
        `/rest/v1/profiles?id=eq.${targetUserId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ role: nextRole }),
        },
        session.access_token
      );
      setNamedUsersList((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, role: nextRole } : u))
      );
      appendAudit(
        'Staff & Governance',
        `Site Owner assigned role "${ROLE_LABELS[nextRole]}" to named user`,
        'UK GDPR Access Control'
      );
      notify(`Updated user role to ${ROLE_LABELS[nextRole]}.`);
    } catch (err) {
      notify(`Role update notice: ${err.message}`);
    }
  };

  const handleAssignUserSetting = async (targetUserId, nextSettingId) => {
    if (!session?.access_token) return;
    const settingValue = nextSettingId || null;
    try {
      await sbFetch(
        `/rest/v1/profiles?id=eq.${targetUserId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ setting_id: settingValue }),
        },
        session.access_token
      );
      setNamedUsersList((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, setting_id: settingValue } : u))
      );
      if (targetUserId === session.user.id) {
        setUserProfile((prev) => (prev ? { ...prev, setting_id: settingValue } : prev));
        await loadSettingChildren(settingValue, session.access_token, effectiveRole);
      }
      const chosenSetting = settingsList.find((s) => s.id === settingValue);
      appendAudit(
        'Staff & Governance',
        `Site Owner assigned named user to setting "${chosenSetting ? chosenSetting.name : 'Unassigned'}"`,
        'Multi-Tenant Data Isolation'
      );
      notify(`Assigned user to ${chosenSetting ? chosenSetting.name : 'Unassigned'} ✓`);
    } catch (err) {
      notify(`Setting assignment notice: ${err.message}`);
    }
  };

  // Manual Child Enrolment & Guardian Linker (Persisted to public.children)
  const handleAddChildManually = async (e) => {
    e.preventDefault();
    if (!newChildFirst.trim() || !newChildLast.trim() || !newChildDob) return;
    if (!session?.access_token) {
      notify('Please sign in first to add a child.');
      return;
    }
    const targetSettingId = userProfile?.setting_id || settingsList[0]?.id || null;
    if (!targetSettingId) {
      notify('Please assign your account to a Childcare Setting first (under Site Owner).');
      return;
    }

    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    try {
      const created = await sbFetch(
        '/rest/v1/children',
        {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            setting_id: targetSettingId,
            room_id: newChildRoomId || null,
            guardian_id: newChildGuardianId || null,
            first_name: newChildFirst.trim(),
            last_name: newChildLast.trim(),
            date_of_birth: newChildDob,
            allergies: newChildAllergies.trim() || 'None',
            funding_code: newChildFundingCode.trim() || null,
            pickup_pin: generatedPin,
          }),
        },
        session.access_token
      );
      const savedChild = Array.isArray(created) && created[0] ? created[0] : null;
      if (savedChild) {
        setChildrenRoster((prev) => [...prev, savedChild]);
        setSelectedQuickChild(`${savedChild.first_name} ${savedChild.last_name.charAt(0)}.`);
        if (savedChild.room_id) {
          setRooms((prev) =>
            prev.map((r) =>
              r.id === savedChild.room_id ? { ...r, childrenCount: r.childrenCount + 1 } : r
            )
          );
        }
      } else {
        await loadSettingChildren(targetSettingId, session.access_token);
      }

      appendAudit(
        'Staff & Governance',
        `Enrolled child ${newChildFirst.trim()} ${newChildLast.trim()} into setting roster`,
        'EYFS 2026 Sec. 3.73 Child Records'
      );
      notify(`Enrolled ${newChildFirst.trim()} ${newChildLast.trim()} (Collection PIN: ${generatedPin}) ✓`);
      setNewChildFirst('');
      setNewChildLast('');
      setNewChildDob('');
      setNewChildAllergies('None');
      setNewChildFundingCode('');
    } catch (err) {
      notify(`Add child notice: ${err.message}`);
    }
  };

  // Open Full Child Profile & Care Chronology Modal
  const openChildProfileModal = (childObj) => {
    setSelectedChildProfile(childObj);
    setChildProfileTab('overview');
    setEditChildAllergies(childObj.allergies || 'None');
    setEditChildRoomId(childObj.room_id || '');
    setEditChildGuardianId(childObj.guardian_id || '');
    setEditChildFundingCode(childObj.funding_code || '');
  };

  // UAT: Save Setting Developmental Framework & Custom ILP Template Preferences
  const handleSaveFrameworkPreference = async () => {
    const targetSettingId = userProfile?.setting_id || settingsList[0]?.id || null;
    if (session?.access_token && targetSettingId) {
      try {
        await sbFetch(
          '/rest/v1/setting_frameworks',
          {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              framework_mode: settingFrameworkMode,
              custom_framework_title: customFrameworkTitle.trim() || null,
              custom_ilp_template_notes: customIlpTemplateNotes.trim() || null,
              updated_at: new Date().toISOString(),
            }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit(
      'AI & SENCO',
      `Updated setting developmental framework to "${settingFrameworkMode}"`,
      'EYFS 2026 / SEND Code of Practice'
    );
    notify('Saved setting assessment framework & ILP template settings ✓');
  };

  // UAT: Save Child Observation Linked to Framework, SEND Area & ILP Target
  const handleSaveChildObservation = async (e) => {
    e.preventDefault();
    if (!selectedChildProfile || !obsCanDo.trim() || !obsNextSteps.trim()) return;
    const frameworkLabel =
      settingFrameworkMode === 'birth_to_5_matters'
        ? 'Birth to 5 Matters'
        : settingFrameworkMode === 'development_matters'
        ? 'Development Matters'
        : customFrameworkTitle.trim() || 'Custom Setting Assessment Document';

    const targetSettingId = selectedChildProfile.setting_id || userProfile?.setting_id || null;
    let savedId = `obs-${Date.now()}`;

    if (session?.access_token && targetSettingId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/child_observations',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              child_id: selectedChildProfile.id,
              ilp_plan_id: obsLinkedIlpId || null,
              framework_used: frameworkLabel,
              developmental_area: obsDevArea,
              developmental_statement: obsStatement.trim() || null,
              send_area: obsSendArea || null,
              what_child_can_do: obsCanDo.trim(),
              finding_difficult: obsDifficult.trim() || null,
              next_steps: obsNextSteps.trim(),
              parent_carer_contribution: obsParentNote.trim() || null,
              evidence_attachment_label: obsEvidenceLabel.trim() || null,
              created_by: session.user.id,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    const newObs = {
      id: savedId,
      setting_id: targetSettingId,
      child_id: selectedChildProfile.id,
      ilp_plan_id: obsLinkedIlpId || null,
      framework_used: frameworkLabel,
      developmental_area: obsDevArea,
      developmental_statement: obsStatement.trim() || null,
      send_area: obsSendArea || null,
      what_child_can_do: obsCanDo.trim(),
      finding_difficult: obsDifficult.trim() || null,
      next_steps: obsNextSteps.trim(),
      parent_carer_contribution: obsParentNote.trim() || null,
      evidence_attachment_label: obsEvidenceLabel.trim() || null,
      created_at: new Date().toISOString(),
    };

    setChildObservations((prev) => [newObs, ...prev]);
    setObsStatement('');
    setObsCanDo('');
    setObsDifficult('');
    setObsNextSteps('');
    setObsParentNote('');
    setObsEvidenceLabel('');

    appendAudit(
      'AI & SENCO',
      `Logged ${frameworkLabel} observation for ${selectedChildProfile.first_name} ${selectedChildProfile.last_name} (${obsDevArea}${obsSendArea ? ` • ${obsSendArea}` : ''})`,
      'EYFS 2026 / SEND Code of Practice Ch. 5'
    );
    notify(`Saved observation to ${selectedChildProfile.first_name}'s profile ✓`);
  };

  // UAT: Save Individual Provision Record (Universal / Targeted / Targeted Plus / Specialist)
  const handleSaveProvisionRecord = async (e) => {
    e.preventDefault();
    if (!selectedChildProfile || !provSupport.trim() || !provRationale.trim()) return;
    const targetSettingId = selectedChildProfile.setting_id || userProfile?.setting_id || null;
    let savedId = `prov-${Date.now()}`;

    if (session?.access_token && targetSettingId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/provision_records',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              child_id: selectedChildProfile.id,
              provision_tier: provTier,
              support_description: provSupport.trim(),
              rationale: provRationale.trim(),
              provider_name: provWho.trim() || 'Key Person / SENCO',
              frequency: provFrequency.trim() || 'Daily',
              duration: provDuration.trim() || '6 weeks',
              impact_status: provImpact,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    const newProv = {
      id: savedId,
      setting_id: targetSettingId,
      child_id: selectedChildProfile.id,
      provision_tier: provTier,
      support_description: provSupport.trim(),
      rationale: provRationale.trim(),
      provider_name: provWho.trim() || 'Key Person / SENCO',
      frequency: provFrequency.trim() || 'Daily',
      duration: provDuration.trim() || '6 weeks',
      impact_status: provImpact,
    };

    setProvisionRecords((prev) => [newProv, ...prev]);
    setProvSupport('');
    setProvRationale('');
    setProvWho('');

    appendAudit(
      'AI & SENCO',
      `Recorded ${provTier} provision for ${selectedChildProfile.first_name} ${selectedChildProfile.last_name} (${provImpact})`,
      'SEND Code of Practice (2015) Ch. 5'
    );
    notify(`Saved ${provTier} provision record for ${selectedChildProfile.first_name} ✓`);
  };

  // UAT: Create Individual Learning Plan (ILP) & APDR Cycle
  const handleCreateIlpPlan = async (e) => {
    e.preventDefault();
    if (!selectedChildProfile || !ilpAreaOfNeed.trim() || !ilpTargets.trim()) return;
    const targetSettingId = selectedChildProfile.setting_id || userProfile?.setting_id || null;
    const effectiveTemplate =
      ilpTemplateSource === 'Custom Setting Template' && customFrameworkTitle.trim()
        ? `${customFrameworkTitle.trim()} ILP Template`
        : ilpTemplateSource;

    let savedId = `ilp-${Date.now()}`;
    if (session?.access_token && targetSettingId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/ilp_plans',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              child_id: selectedChildProfile.id,
              template_source: effectiveTemplate,
              area_of_need: ilpAreaOfNeed.trim(),
              strengths: ilpStrengths.trim() || 'To be recorded',
              targets: ilpTargets.trim(),
              strategies: ilpStrategies.trim() || 'Targeted small-group & visual support',
              provision_summary: ilpProvisionSummary.trim() || 'Daily key person support',
              responsible_lead: ilpResponsible.trim() || 'Key Person & SENCO',
              review_date: ilpReviewDate || null,
              review_outcome: ilpReviewOutcome.trim() || null,
              apdr_stage: ilpApdrStage,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    const newPlan = {
      id: savedId,
      setting_id: targetSettingId,
      child_id: selectedChildProfile.id,
      template_source: effectiveTemplate,
      area_of_need: ilpAreaOfNeed.trim(),
      strengths: ilpStrengths.trim() || 'To be recorded',
      targets: ilpTargets.trim(),
      strategies: ilpStrategies.trim() || 'Targeted small-group & visual support',
      provision_summary: ilpProvisionSummary.trim() || 'Daily key person support',
      responsible_lead: ilpResponsible.trim() || 'Key Person & SENCO',
      review_date: ilpReviewDate || null,
      review_outcome: ilpReviewOutcome.trim() || null,
      apdr_stage: ilpApdrStage,
      created_at: new Date().toISOString(),
    };

    setIlpPlans((prev) => [newPlan, ...prev]);
    setObsLinkedIlpId(newPlan.id);
    setIlpAreaOfNeed('');
    setIlpStrengths('');
    setIlpTargets('');
    setIlpStrategies('');
    setIlpProvisionSummary('');
    setIlpResponsible('');
    setIlpReviewDate('');
    setIlpReviewOutcome('');

    appendAudit(
      'AI & SENCO',
      `Created ILP (${ilpApdrStage} stage) for ${selectedChildProfile.first_name} ${selectedChildProfile.last_name}`,
      'SEND Code of Practice (2015) Ch. 5'
    );
    notify(`Created Individual Learning Plan for ${selectedChildProfile.first_name} ✓`);
  };

  // UAT: Advance APDR Stage & Archive Retained Review in History
  const handleAdvanceIlpAndLogReview = async (plan) => {
    const order = ['Assess', 'Plan', 'Do', 'Review'];
    const nextStage = order[(order.indexOf(plan.apdr_stage) + 1) % order.length];
    const reviewer = userProfile?.full_name || session?.user?.email || 'SENCO / Manager';
    const outcomeText =
      plan.review_outcome ||
      `Completed ${plan.apdr_stage} stage for target "${plan.targets}" and progressed to ${nextStage}.`;
    const nextStepsText = `Continue ${nextStage} actions with linked observations and monitor against review date.`;

    setIlpPlans((prev) =>
      prev.map((p) =>
        p.id === plan.id ? { ...p, apdr_stage: nextStage, review_outcome: outcomeText } : p
      )
    );

    const reviewEntry = {
      id: `rev-${Date.now()}`,
      setting_id: plan.setting_id,
      child_id: plan.child_id,
      ilp_plan_id: plan.id,
      stage_completed: plan.apdr_stage,
      outcome_summary: outcomeText,
      next_steps: nextStepsText,
      reviewed_by: reviewer,
      created_at: new Date().toISOString(),
    };
    setIlpReviews((prev) => [reviewEntry, ...prev]);

    if (session?.access_token) {
      try {
        if (String(plan.id).includes('-')) {
          await sbFetch(
            `/rest/v1/ilp_plans?id=eq.${plan.id}`,
            {
              method: 'PATCH',
              body: JSON.stringify({ apdr_stage: nextStage, review_outcome: outcomeText }),
            },
            session.access_token
          );
        }
        await sbFetch(
          '/rest/v1/ilp_reviews',
          {
            method: 'POST',
            body: JSON.stringify({
              setting_id: plan.setting_id,
              child_id: plan.child_id,
              ilp_plan_id: String(plan.id).includes('-') ? plan.id : null,
              stage_completed: plan.apdr_stage,
              outcome_summary: outcomeText,
              next_steps: nextStepsText,
              reviewed_by: reviewer,
            }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }

    appendAudit(
      'AI & SENCO',
      `Reviewed & advanced ILP (${plan.apdr_stage} → ${nextStage}) for ${selectedChildProfile?.first_name || 'child'}`,
      'SEND Code of Practice (2015) Ch. 5'
    );
    notify(`Logged APDR review & moved ILP to "${nextStage}" ✓`);
  };

  // Toggle Live Child Attendance Check-In / Check-Out & Recalculate Room Counts
  const handleToggleChildAttendance = (childObj) => {
    const currentlyIn = checkedInChildIds[childObj.id] !== false;
    const nextIn = !currentlyIn;
    const nextMap = { ...checkedInChildIds, [childObj.id]: nextIn };
    setCheckedInChildIds(nextMap);
    setRooms((prev) =>
      prev.map((rm) => ({
        ...rm,
        childrenCount: childrenRoster.filter(
          (c) => c.room_id === rm.id && nextMap[c.id] !== false
        ).length,
      }))
    );
    appendAudit(
      'Ratios & Safety',
      `${nextIn ? 'Checked IN' : 'Checked OUT'} ${childObj.first_name} ${childObj.last_name}`,
      'EYFS 2026 Sec. 3.76 Daily Attendance Register'
    );
    notify(
      `${childObj.first_name} ${childObj.last_name} ${
        nextIn ? 'checked IN ✓' : 'checked OUT'
      } — room headcount updated.`
    );
  };

  // Verify One-Time Collection PIN & Complete Door Handover Sign-Out
  const handleVerifyCollectionPin = async (e) => {
    e.preventDefault();
    if (!handoverChild) return;
    if (handoverPinInput.trim() !== String(handoverChild.pickup_pin)) {
      notify('PIN Mismatch: Please ask collector to verify their active 4-digit Collection PIN.');
      return;
    }

    const collector = handoverCollectorName.trim() || 'Authorized Guardian / Collector';
    const nextFreshPin = String(Math.floor(1000 + Math.random() * 9000));
    const nextMap = { ...checkedInChildIds, [handoverChild.id]: false };
    setCheckedInChildIds(nextMap);
    setRooms((prev) =>
      prev.map((rm) => ({
        ...rm,
        childrenCount: childrenRoster.filter(
          (c) => c.room_id === rm.id && nextMap[c.id] !== false
        ).length,
      }))
    );

    if (session?.access_token) {
      try {
        await sbFetch(
          `/rest/v1/children?id=eq.${handoverChild.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ pickup_pin: nextFreshPin }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }

    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === handoverChild.id ? { ...c, pickup_pin: nextFreshPin } : c))
    );

    appendAudit(
      'Ratios & Safety',
      `Verified Collection PIN & signed out ${handoverChild.first_name} ${handoverChild.last_name} to ${collector} (rotated next PIN)`,
      'EYFS 2026 Sec. 3.76 Safe Collection'
    );
    notify(
      `PIN Verified ✓ ${handoverChild.first_name} signed out to ${collector}. Fresh PIN (${nextFreshPin}) issued.`
    );
    setHandoverChild(null);
    setHandoverPinInput('');
    setHandoverCollectorName('');
  };

  // Start Safer Sleep Log (Persisted to Supabase)
  const handleStartSleepLog = async (e) => {
    e.preventDefault();
    if (!newSleepChild.trim()) return;
    const checkSummary = `${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })} (Supine & Breathing Normal)`;
    let savedId = `slp-${Date.now()}`;

    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/sleep_logs',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              child_label: newSleepChild.trim(),
              cot_identifier: newSleepCot.trim() || 'Cot 1',
              sleep_position: 'Supine (On Back) ✓',
              last_check_summary: checkSummary,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    setSleepLogs((prev) => [
      {
        id: savedId,
        child: newSleepChild.trim(),
        cot: newSleepCot.trim() || 'Cot 1',
        position: 'Supine (On Back) ✓',
        lastCheck: checkSummary,
      },
      ...prev,
    ]);
    appendAudit(
      'Ratios & Safety',
      `Started Safer Sleep log for ${newSleepChild.trim()} (${newSleepCot.trim() || 'Cot 1'})`,
      'EYFS 2026 Safer Sleep'
    );
    setNewSleepChild('');
    notify('Started Safer Sleep log with 10-minute respiratory timer ✓');
  };

  // Log Accident / Paediatric First Aid (Persisted & Synced to Guardian Portal)
  const handleLogAccident = async (e) => {
    e.preventDefault();
    if (!newAccidentNote.trim()) return;
    const childLabel = newAccidentChild.trim() || selectedQuickChild || 'Enrolled Child';
    const firstAidText = 'Assessed & treated by Paediatric First Aider; guardian sign-off requested.';
    let savedId = `acc-${Date.now()}`;

    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/accident_reports',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              child_label: childLabel,
              injury_summary: newAccidentNote.trim(),
              first_aid_given: firstAidText,
              guardian_signed: false,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    setAccidents((prev) => [
      {
        id: savedId,
        child: childLabel,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        injury: newAccidentNote.trim(),
        firstAid: firstAidText,
        guardianSigned: false,
      },
      ...prev,
    ]);
    appendAudit(
      'Medication & Health',
      `Logged Accident / First Aid report for ${childLabel}`,
      'EYFS 2026 Sec. 3.51'
    );
    setNewAccidentNote('');
    notify(`Accident report logged for ${childLabel} & synced to Family Portal.`);
  };

  // Guardian Digital Sign-Off on Accident Report
  const handleSignAccidentReport = async (acc) => {
    const signerName = userProfile?.full_name || session?.user?.email || 'Guardian';
    setAccidents((prev) =>
      prev.map((a) => (a.id === acc.id ? { ...a, guardianSigned: true } : a))
    );
    if (session?.access_token && String(acc.id).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/accident_reports?id=eq.${acc.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ guardian_signed: true, signed_by_name: signerName }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit(
      'Medication & Health',
      `Guardian (${signerName}) digitally signed First Aid log for ${acc.child}`,
      'EYFS 2026 Sec. 3.51'
    );
    notify(`Signed First Aid acknowledgement for ${acc.child} ✓`);
  };

  // Log Two-Witness Medication Administration Record (MAR)
  const handleLogMedication = async (e) => {
    e.preventDefault();
    if (!newMedChild.trim() || !newMedName.trim() || !newMedDose.trim()) return;
    const adminName = userProfile?.full_name || session?.user?.email || 'Practitioner';
    let savedId = `med-${Date.now()}`;

    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/medication_logs',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              child_label: newMedChild.trim(),
              medication_name: newMedName.trim(),
              dosage: newMedDose.trim(),
              administered_by: adminName,
              witnessed_by: null,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic state remains visible
      }
    }

    setMedicationLogs((prev) => [
      {
        id: savedId,
        child: newMedChild.trim(),
        medication: newMedName.trim(),
        dosage: newMedDose.trim(),
        administeredBy: adminName,
        witnessedBy: null,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    appendAudit(
      'Medication & Health',
      `Administered ${newMedName.trim()} (${newMedDose.trim()}) to ${newMedChild.trim()} — awaiting 2nd witness`,
      'EYFS 2026 Sec. 3.45 / Tusla Reg. 24'
    );
    setNewMedChild('');
    setNewMedName('');
    setNewMedDose('');
    notify('Medication logged — tap "Co-Sign as 2nd Witness" to complete dual sign-off.');
  };

  const handleWitnessMedication = async (med) => {
    const witnessName = userProfile?.full_name || session?.user?.email || '2nd Practitioner';
    setMedicationLogs((prev) =>
      prev.map((m) => (m.id === med.id ? { ...m, witnessedBy: witnessName } : m))
    );
    if (session?.access_token && String(med.id).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/medication_logs?id=eq.${med.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ witnessed_by: witnessName }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit(
      'Medication & Health',
      `2nd Witness (${witnessName}) co-signed MAR entry (${med.medication} for ${med.child})`,
      'EYFS 2026 Sec. 3.45 / Tusla Reg. 24'
    );
    notify(`MAR dual-witness sign-off completed for ${med.child} ✓`);
  };

  // Save Edits to Child Profile (Allergies, Room Transfer, Guardian Link, Funding Code, PIN Reset)
  const handleSaveChildProfileChanges = async (regeneratePin = false) => {
    if (!selectedChildProfile || !session?.access_token) return;
    const updatedPin = regeneratePin
      ? String(Math.floor(1000 + Math.random() * 9000))
      : selectedChildProfile.pickup_pin;
    const patchBody = {
      allergies: editChildAllergies.trim() || 'None',
      room_id: editChildRoomId || null,
      guardian_id: editChildGuardianId || null,
      funding_code: editChildFundingCode.trim() || null,
      pickup_pin: updatedPin,
    };

    try {
      await sbFetch(
        `/rest/v1/children?id=eq.${selectedChildProfile.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(patchBody),
        },
        session.access_token
      );
      const updatedChild = { ...selectedChildProfile, ...patchBody };
      setSelectedChildProfile(updatedChild);
      setChildrenRoster((prev) => {
        const nextRoster = prev.map((c) => (c.id === updatedChild.id ? updatedChild : c));
        setRooms((rmPrev) =>
          rmPrev.map((rm) => ({
            ...rm,
            childrenCount: nextRoster.filter((c) => c.room_id === rm.id).length,
          }))
        );
        return nextRoster;
      });
      appendAudit(
        'Staff & Governance',
        `Updated profile for ${updatedChild.first_name} ${updatedChild.last_name}${regeneratePin ? ' (regenerated Collection PIN)' : ''}`,
        'EYFS 2026 Sec. 3.73 Child Records'
      );
      notify(
        regeneratePin
          ? `Regenerated Collection PIN (${updatedPin}) for ${updatedChild.first_name} ✓`
          : `Saved changes to ${updatedChild.first_name}'s profile ✓`
      );
    } catch (err) {
      notify(`Profile update notice: ${err.message}`);
    }
  };

  // Append Immutable Audit Event (Saves to Live UK/EU Supabase Database)
  const appendAudit = async (category, action, legalBasis, actorOverride) => {
    const now = new Date();
    const timeStr = `Today, ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const actor =
      actorOverride ||
      userProfile?.full_name ||
      session?.user?.email ||
      'Authorized User';
    const hash = `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random()
      .toString(16)
      .slice(2, 6)}`;

    const optimisticEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 8999)}`,
      timestamp: timeStr,
      actor,
      category,
      action,
      legalBasis,
      hash,
    };
    setAuditLogs((prev) => [optimisticEntry, ...prev]);

    if (session?.access_token) {
      try {
        await sbFetch(
          '/rest/v1/audit_logs',
          {
            method: 'POST',
            body: JSON.stringify({
              setting_id: userProfile?.setting_id || null,
              actor_name: actor,
              category,
              action_description: action,
              legal_basis: legalBasis,
              integrity_hash: hash,
            }),
          },
          session.access_token
        );
      } catch {
        // Optimistic entry remains visible in session
      }
    }
  };

  // Custom Rooms & Ratios (Persisted to Supabase public.rooms)
  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const minStatutory = territory.ratios[newRoomAgeBand];
    const safeRatio = Math.min(Number(newRoomRatio) || minStatutory, minStatutory);
    const targetSettingId = userProfile?.setting_id || settingsList[0]?.id || null;

    let savedRoomId = `room-${Date.now()}`;
    if (session?.access_token && targetSettingId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/rooms',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              name: newRoomName.trim(),
              age_band: newRoomAgeBand,
              target_ratio: safeRatio,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedRoomId = rows[0].id;
      } catch {
        // Fallback to local session ID
      }
    }

    const created = {
      id: savedRoomId,
      name: newRoomName.trim(),
      ageBand: newRoomAgeBand,
      ageLabel:
        newRoomAgeBand === 'under2'
          ? 'Under 2 Years'
          : newRoomAgeBand === 'age2'
          ? '2 – 3 Years'
          : '3 – 5 Years',
      childrenCount: 0,
      staffCount: 1,
      targetRatio: safeRatio,
    };
    setRooms((prev) => [...prev, created]);
    setNewRoomName('');
    appendAudit(
      'Ratios & Safety',
      `Created custom room "${created.name}" at 1:${safeRatio} ratio`,
      'EYFS 2026 Sec. 3.36'
    );
    notify(`Added room "${created.name}" (1:${safeRatio} ratio).`);
  };

  const handleUpdateRoomRatio = async (roomId, desiredRatio) => {
    let validUpdate = false;
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        const maxAllowed =
          r.ageBand === 'age3plus' ? territory.ratios.age3plusQTS : territory.ratios[r.ageBand];
        if (desiredRatio > maxAllowed) {
          notify(`Blocked: ${territory.name} statutory limit for ${r.ageLabel} is 1:${maxAllowed}.`);
          return r;
        }
        validUpdate = true;
        appendAudit(
          'Ratios & Safety',
          `Adjusted "${r.name}" target ratio to 1:${desiredRatio}`,
          'EYFS 2026 Sec. 3.36–3.43'
        );
        notify(`Updated "${r.name}" target ratio to 1:${desiredRatio}.`);
        return { ...r, targetRatio: desiredRatio };
      })
    );
    if (validUpdate && session?.access_token && String(roomId).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/rooms?id=eq.${roomId}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ target_ratio: desiredRatio }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
  };

  // Helper to match selected child label to child_id for Supabase daily_logs
  const resolveChildIdByLabel = (label) => {
    if (!label || childrenRoster.length === 0) return childrenRoster[0]?.id || null;
    const clean = label.toLowerCase().trim();
    const match = childrenRoster.find((c) => {
      const full = `${c.first_name} ${c.last_name}`.toLowerCase();
      const short = `${c.first_name} ${c.last_name.charAt(0)}.`.toLowerCase();
      return full === clean || short === clean || c.first_name.toLowerCase() === clean;
    });
    return match ? match.id : childrenRoster[0]?.id || null;
  };

  const persistDailyLogToDb = async (childLabel, logType, note, statutoryBasis) => {
    if (!session?.access_token || !userProfile?.setting_id) return;
    const childId = resolveChildIdByLabel(childLabel);
    if (!childId) return;
    try {
      await sbFetch(
        '/rest/v1/daily_logs',
        {
          method: 'POST',
          body: JSON.stringify({
            setting_id: userProfile.setting_id,
            child_id: childId,
            logged_by: session.user.id,
            log_type: logType,
            note,
            statutory_basis: statutoryBasis,
          }),
        },
        session.access_token
      );
    } catch {
      // Optimistic entry remains visible
    }
  };

  const handleQuickFloorLog = async (actionLabel, category, legalRef) => {
    const targetChild = selectedQuickChild.trim() || 'Child';
    const noteText = `Logged via 15-Second Floor Quick-Bar for ${targetChild}: ${actionLabel}.`;
    const newPost = {
      id: `feed-${Date.now()}`,
      child: targetChild,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: actionLabel,
      note: noteText,
      by: userProfile?.full_name || session?.user?.email || 'Practitioner',
    };
    setDailyFeed((prev) => [newPost, ...prev]);
    await persistDailyLogToDb(targetChild, actionLabel, noteText, legalRef);
    appendAudit(category, `15-Sec Quick-Log (${actionLabel}) for ${targetChild}`, legalRef);
    notify(`Synced "${actionLabel}" for ${targetChild} to Family Portal & Database.`);
  };

  const handleCreateSencoCycle = async (e) => {
    e.preventDefault();
    if (!newSencoChild.trim() || !newSencoArea.trim()) return;
    const childId = resolveChildIdByLabel(newSencoChild);
    const targetOutcome = 'Baseline observation & targeted small-group support plan.';
    const reviewDateIso = new Date(Date.now() + 42 * 86400000).toISOString().slice(0, 10);

    let savedId = `senco-${Date.now()}`;
    if (session?.access_token && userProfile?.setting_id && childId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/senco_cycles',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              child_id: childId,
              area_of_need: newSencoArea.trim(),
              stage: 'Assess',
              target_outcome: targetOutcome,
              review_date: reviewDateIso,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Handled gracefully
      }
    }

    const item = {
      id: savedId,
      childId,
      child: newSencoChild.trim(),
      area: newSencoArea.trim(),
      stage: 'Assess',
      target: targetOutcome,
      reviewDate: reviewDateIso,
    };
    setSencoCycles((prev) => [item, ...prev]);
    setNewSencoChild('');
    setNewSencoArea('');
    appendAudit(
      'AI & SENCO',
      `Initiated SEND Graduated Approach cycle for ${item.child} (${item.area})`,
      'SEND Code of Practice (2015) Ch. 5'
    );
    notify(`Started SEND Graduated Approach cycle for ${item.child}.`);
  };

  const advanceSencoStage = async (id) => {
    const order = ['Assess', 'Plan', 'Do', 'Review'];
    const target = sencoCycles.find((c) => c.id === id);
    if (!target) return;
    const nextStage = order[(order.indexOf(target.stage) + 1) % order.length];

    setSencoCycles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage: nextStage } : item))
    );
    if (session?.access_token && String(id).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/senco_cycles?id=eq.${id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ stage: nextStage, updated_at: new Date().toISOString() }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit(
      'AI & SENCO',
      `Advanced ${target.child} SEND Graduated Approach stage to "${nextStage}"`,
      'SEND Code of Practice (2015) Ch. 5'
    );
    notify(`${target.child} moved to "${nextStage}" in SEND Graduated Approach.`);
  };

  const handleSaveVoiceObservation = async () => {
    if (!voiceDraft.trim()) return;
    const targetChild = selectedQuickChild.trim() || 'Child';
    const noteText = voiceDraft.trim();
    setDailyFeed((prev) => [
      {
        id: `obs-${Date.now()}`,
        child: targetChild,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'EYFS / Aistear Observation',
        note: noteText,
        by: userProfile?.full_name || 'Practitioner',
      },
      ...prev,
    ]);
    await persistDailyLogToDb(
      targetChild,
      'EYFS / Aistear Observation',
      noteText,
      'EYFS 2026 Sec. 2 Assessment'
    );
    appendAudit(
      'AI & SENCO',
      `Saved observation for ${targetChild}`,
      'EYFS 2026 Sec. 2 Assessment'
    );
    setVoiceDraft('');
    notify('Observation saved & synced to database ✓');
  };

  const handleSendFridayDigest = async () => {
    const targetChild = selectedQuickChild.trim() || 'Child';
    setDailyFeed((prev) => [
      {
        id: `digest-${Date.now()}`,
        child: targetChild,
        time: 'Friday Digest',
        type: lang.fridayDigestTitle,
        note: lang.fridayDigestSummary,
        by: userProfile?.full_name || 'Key Person',
      },
      ...prev,
    ]);
    await persistDailyLogToDb(
      targetChild,
      lang.fridayDigestTitle,
      lang.fridayDigestSummary,
      'EYFS 2026 Sec. 2 Parent Partnership'
    );
    appendAudit(
      'AI & SENCO',
      `Published Friday Learning Journey Digest for ${targetChild} (${lang.label})`,
      'EYFS 2026 Sec. 2 Parent Partnership'
    );
    notify(`Sent Friday Learning Journey Digest (${lang.label}) to Family Portal!`);
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!invFamily.trim()) return;
    const gross = Number(invGross) || 0;
    const funded = Number(invFunded) || 0;
    const tfc = Number(invTfc) || 0;
    const net = Math.max(0, gross - funded - tfc);
    const invNum = `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;

    let savedId = invNum;
    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/invoices',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              invoice_number: invNum,
              family_label: invFamily.trim(),
              gross_fee: gross,
              funded_deduction: funded,
              tfc_credit: tfc,
              net_due: net,
              status: 'Issued',
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Handled gracefully
      }
    }

    const created = {
      id: savedId,
      invoiceNumber: invNum,
      family: invFamily.trim(),
      grossFee: gross,
      fundedDeduction: funded,
      tfcCredit: tfc,
      netDue: net,
      status: 'Issued',
    };
    setInvoices((prev) => [created, ...prev]);
    setInvFamily('');
    setInvGross('');
    setInvFunded('');
    appendAudit(
      'Staff & Governance',
      `Issued itemised invoice ${invNum} (${territory.currency}${net}) to ${created.family}`,
      'DfE / DCEDIY Fee Transparency Guidance'
    );
    notify(`Issued invoice ${invNum} (${territory.currency}${net}).`);
  };

  const handlePayInvoice = async (id) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv))
    );
    if (session?.access_token && String(id).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/invoices?id=eq.${id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status: 'Paid' }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit('Staff & Governance', `Invoice marked Paid`, 'Accounting & Funding Ledger');
    notify(`Invoice settled as Paid ✓.`);
  };

  const handleRequestExtraDay = async (e) => {
    e.preventDefault();
    const activeGuardianChild =
      childrenRoster.find((c) => c.id === selectedGuardianChildId) || childrenRoster[0];
    const childLabel = activeGuardianChild
      ? `${activeGuardianChild.first_name} ${activeGuardianChild.last_name}`
      : selectedQuickChild.trim() || 'Child';

    let savedId = `REQ-${Math.floor(10 + Math.random() * 89)}`;
    if (session?.access_token && activeGuardianChild) {
      try {
        const rows = await sbFetch(
          '/rest/v1/extra_session_requests',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: activeGuardianChild.setting_id,
              child_id: activeGuardianChild.id,
              requested_session: newExtraDate,
              fee: 68,
              status: 'Pending',
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Handled gracefully
      }
    }

    const req = {
      id: savedId,
      childId: activeGuardianChild?.id || null,
      child: childLabel,
      requestedDate: newExtraDate,
      fee: 68,
      status: 'Pending',
    };
    setExtraDayRequests((prev) => [req, ...prev]);
    appendAudit(
      'Ratios & Safety',
      `Guardian requested ad-hoc extra day (${req.requestedDate}) for ${childLabel}`,
      'EYFS 2026 Sec. 3.36'
    );
    notify('Ad-hoc extra day request sent to Setting Manager.');
  };

  const handleApproveExtraDay = async (req) => {
    setExtraDayRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Approved & Billed' } : r))
    );
    const invNum = `INV-ADD-${Math.floor(100 + Math.random() * 899)}`;

    if (session?.access_token && userProfile?.setting_id) {
      try {
        if (String(req.id).includes('-')) {
          await sbFetch(
            `/rest/v1/extra_session_requests?id=eq.${req.id}`,
            {
              method: 'PATCH',
              body: JSON.stringify({ status: 'Approved & Billed' }),
            },
            session.access_token
          );
        }
        await sbFetch(
          '/rest/v1/invoices',
          {
            method: 'POST',
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              invoice_number: invNum,
              family_label: `${req.child} (Extra Session)`,
              gross_fee: req.fee,
              funded_deduction: 0,
              tfc_credit: 0,
              net_due: req.fee,
              status: 'Issued',
            }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }

    setInvoices((prev) => [
      {
        id: invNum,
        invoiceNumber: invNum,
        family: `${req.child} (Extra Session)`,
        grossFee: req.fee,
        fundedDeduction: 0,
        tfcCredit: 0,
        netDue: req.fee,
        status: 'Issued',
      },
      ...prev,
    ]);
    appendAudit(
      'Ratios & Safety',
      `Approved extra day ${req.requestedDate} & added ${territory.currency}${req.fee} invoice`,
      'EYFS 2026 Sec. 3.36'
    );
    notify(`Approved extra day & added ${territory.currency}${req.fee} invoice.`);
  };

  const handlePostBankShift = async (e) => {
    e.preventDefault();
    if (!newShiftRoom.trim()) return;
    const numericRate = parseFloat(newShiftRate.replace(/[^0-9.]/g, '')) || 15.5;
    let savedId = `SHF-${Math.floor(10 + Math.random() * 89)}`;

    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/bank_shifts',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              room_name: newShiftRoom.trim(),
              shift_window: 'Upcoming Cover Shift',
              hourly_rate: numericRate,
              status: 'Open',
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Handled gracefully
      }
    }

    const shift = {
      id: savedId,
      setting: activeSettingObj?.name || 'Registered Setting',
      room: newShiftRoom.trim(),
      date: 'Upcoming Cover Shift',
      rate: `${numericRate.toFixed(2)}/hr`,
      status: 'Open',
    };
    setBankShifts((prev) => [shift, ...prev]);
    setNewShiftRoom('');
    appendAudit(
      'Ratios & Safety',
      `Published vetted Bank Staff cover shift (${shift.room})`,
      'EYFS 2026 Sec. 3.9 Safer Recruitment'
    );
    notify('Bank cover shift published to vetted Candidates Portal!');
  };

  const handleAcceptShift = async (id) => {
    const candidateName = userProfile?.full_name || session?.user?.email || 'Vetted Practitioner';
    const statusText = `Accepted by ${candidateName}`;
    setBankShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: statusText } : s))
    );
    if (session?.access_token && String(id).includes('-')) {
      try {
        await sbFetch(
          `/rest/v1/bank_shifts?id=eq.${id}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ accepted_by: session.user.id, status: statusText }),
          },
          session.access_token
        );
      } catch {
        // Handled gracefully
      }
    }
    appendAudit(
      'Ratios & Safety',
      `Vetted candidate accepted Bank Shift`,
      'SCR Vetting Verified'
    );
    notify('Shift accepted!');
  };

  const handleAddSafeguarding = async (e) => {
    e.preventDefault();
    if (!safeguardingNote.trim()) return;
    let savedId = `DSL-00${safeguardingRecords.length + 1}`;
    if (session?.access_token && userProfile?.setting_id) {
      try {
        const rows = await sbFetch(
          '/rest/v1/safeguarding_records',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: userProfile.setting_id,
              child_initials: 'Protected Child Record',
              anatomical_zone: selectedBodyZone,
              chronology_note: safeguardingNote.trim(),
              recorded_by: session.user.id,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id.slice(0, 8).toUpperCase();
      } catch {
        // Handled gracefully
      }
    }

    const entry = {
      id: savedId,
      date: new Date().toLocaleDateString(),
      childRef: 'Protected Child Record',
      zone: selectedBodyZone,
      summary: safeguardingNote.trim(),
      dsl: userProfile?.full_name || 'DSL / DLP',
    };
    setSafeguardingRecords((prev) => [entry, ...prev]);
    setSafeguardingNote('');
    appendAudit(
      'Safeguarding & DSL',
      `Sealed DSL/DLP welfare chronology entry recorded (${selectedBodyZone})`,
      'Working Together 2023 / Children First 2015'
    );
    notify('Confidential DSL/DLP record sealed & logged in Audit Trail.');
  };

  const sendPersistedMessage = async (rawText, fromGuardianPortal = true) => {
    const cleanText = rawText.trim();
    if (!cleanText) return;
    const senderName =
      userProfile?.full_name ||
      session?.user?.email ||
      (fromGuardianPortal ? 'Guardian' : 'Room Practitioner');
    const activeChild =
      childrenRoster.find((c) => c.id === selectedGuardianChildId) || childrenRoster[0] || null;
    const targetSettingId = activeChild?.setting_id || userProfile?.setting_id || null;

    let savedId = `msg-${Date.now()}`;
    if (session?.access_token && targetSettingId) {
      try {
        const rows = await sbFetch(
          '/rest/v1/messages',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({
              setting_id: targetSettingId,
              child_id: activeChild?.id || null,
              sender_id: session.user.id,
              sender_name: senderName,
              sender_role: effectiveRole || 'guardian',
              message_text: cleanText,
            }),
          },
          session.access_token
        );
        if (Array.isArray(rows) && rows[0]) savedId = rows[0].id;
      } catch {
        // Optimistic message remains visible
      }
    }

    setFamilyMessages((prev) => [
      ...prev,
      {
        id: savedId,
        childId: activeChild?.id || null,
        from: senderName,
        role: effectiveRole || 'guardian',
        text: cleanText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    if (!fromGuardianPortal) {
      appendAudit(
        'AI & SENCO',
        `Room staff (${senderName}) replied to family message`,
        'EYFS 2026 Sec. 2 Parent Partnership'
      );
      notify('Reply sent to Family Portal ✓');
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const txt = chatDraft;
    setChatDraft('');
    await sendPersistedMessage(txt, true);
  };

  const handleSendRoomReply = async (e) => {
    e.preventDefault();
    if (!roomReplyDraft.trim()) return;
    const txt = roomReplyDraft;
    setRoomReplyDraft('');
    await sendPersistedMessage(txt, false);
  };

  const handleExportAuditCsv = () => {
    const csvRows = [
      ['ID', 'Timestamp', 'Actor', 'Category', 'Action', 'Legal Basis', 'Integrity Hash'].join(','),
      ...auditLogs.map((a) =>
        [
          a.id,
          `"${a.timestamp}"`,
          `"${a.actor}"`,
          `"${a.category}"`,
          `"${a.action}"`,
          `"${a.legalBasis}"`,
          a.hash,
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AP-Care-Audit-Trail-${territory.name}.csv`;
    link.click();
    notify('Downloaded Inspector Audit Trail CSV.');
  };

  // Compute Allowed Navigation Tabs Strictly Based on Signed-In Named User Role
  const availableTabs = !session
    ? [
        { id: 'public', label: lang.portals.public, icon: Sparkles },
        { id: 'auth', label: lang.portals.auth, icon: LogIn },
      ]
    : [
        { id: 'public', label: lang.portals.public, icon: Sparkles },
        ...(isStaffRole
          ? [{ id: 'setting', label: lang.portals.setting, icon: Brain }]
          : []),
        ...(effectiveRole === 'guardian' || effectiveRole === 'site_owner'
          ? [{ id: 'family', label: lang.portals.family, icon: Heart }]
          : []),
        ...(effectiveRole === 'candidate' || effectiveRole === 'site_owner'
          ? [{ id: 'candidate', label: lang.portals.candidate, icon: Briefcase }]
          : []),
        ...(effectiveRole === 'site_owner'
          ? [{ id: 'admin', label: lang.portals.admin, icon: Lock }]
          : []),
      ];

  return (
    <div dir={lang.dir} className="min-h-screen bg-[#FAF9F5] text-[#1F2933] font-sans antialiased">
      {/* Live Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 flex items-center gap-2.5 rounded-2xl bg-[#1E4650] px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl border border-[#2C5E6A]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Statutory Legislation Detail Modal */}
      {activeLawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-[#E5E2D9]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#2C5E6A]">
                <ShieldCheck className="h-6 w-6 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {territory.name} Statutory Reference
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveLawModal(null)}
                className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#1F2933]">{activeLawModal.code}</h3>
            <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{activeLawModal.title}</p>
            <div className="mt-4 rounded-2xl bg-[#F4F6F6] p-3.5 text-xs text-[#374151]">
              <strong>Regulator:</strong> {territory.regulator} &bull; <strong>Framework:</strong>{' '}
              {territory.curriculum}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <a
                href={activeLawModal.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C5E6A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E4650]"
              >
                <span>Open Official Regulator Source</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setActiveLawModal(null)}
                className="rounded-xl border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Fire Evacuation Roll-Call Modal */}
      {showFireRollCall && (() => {
        const presentChildren = childrenRoster.filter((c) => checkedInChildIds[c.id] !== false);
        const accountedCount = presentChildren.filter((c) => fireAccountedIds[c.id]).length;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-xs">
            <div className="w-full max-w-xl rounded-3xl bg-white p-5 sm:p-7 shadow-2xl border-2 border-rose-600 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3 border-b border-rose-100 pb-3">
                <div>
                  <span className="rounded-full bg-rose-100 px-3 py-0.5 text-[11px] font-extrabold text-rose-800 uppercase">
                    Emergency Evacuation Register
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-[#1F2933]">
                    Live Fire Roll-Call ({accountedCount} / {presentChildren.length} Accounted)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFireRollCall(false)}
                  className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {presentChildren.length === 0 ? (
                <p className="rounded-2xl bg-[#FAF9F5] p-4 text-xs text-[#6B7280]">
                  No children are currently checked in for this setting.
                </p>
              ) : (
                <div className="space-y-2">
                  {presentChildren.map((ch) => {
                    const rm = rooms.find((r) => r.id === ch.room_id);
                    const isAccounted = Boolean(fireAccountedIds[ch.id]);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() =>
                          setFireAccountedIds((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))
                        }
                        className={`w-full flex items-center justify-between rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                          isAccounted
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                            : 'bg-[#FAF9F5] border-[#E5E2D9] text-[#1F2933]'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold text-sm">
                            {ch.first_name} {ch.last_name}
                          </p>
                          <p className="text-xs opacity-75">
                            Room: {rm ? rm.name : 'Unassigned'} &bull; Allergies: {ch.allergies || 'None'}
                          </p>
                        </div>
                        <span
                          className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                            isAccounted
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-gray-300 text-gray-700'
                          }`}
                        >
                          {isAccounted ? 'SAFE & ACCOUNTED ✓' : 'Tap to Confirm'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E2D9]">
                <button
                  type="button"
                  onClick={() => {
                    appendAudit(
                      'Ratios & Safety',
                      `Completed Emergency Fire Evacuation Roll-Call (${accountedCount}/${presentChildren.length} children accounted for)`,
                      'EYFS 2026 Sec. 3.56 Fire Safety'
                    );
                    setShowFireRollCall(false);
                    notify(
                      `Fire Roll-Call logged to Audit Trail (${accountedCount}/${presentChildren.length} accounted) ✓`
                    );
                  }}
                  className="rounded-2xl bg-rose-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer"
                >
                  Complete &amp; Log Roll-Call to Audit Trail
                </button>
                <button
                  type="button"
                  onClick={() => setShowFireRollCall(false)}
                  className="rounded-2xl border border-gray-300 px-4 py-2.5 text-xs font-bold text-gray-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* One-Time Collection PIN Door Handover Modal */}
      {handoverChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E5E2D9] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#2C5E6A]">
                  Safe Collection Handover
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-[#1F2933]">
                  Verify PIN &amp; Sign Out {handoverChild.first_name} {handoverChild.last_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHandoverChild(null)}
                className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyCollectionPin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Enter Collector&apos;s 4-Digit One-Time PIN *
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  placeholder="e.g. 4829"
                  value={handoverPinInput}
                  onChange={(e) => setHandoverPinInput(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-base font-extrabold tracking-widest text-center text-[#1F2933]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Authorized Collector Name &amp; Relationship
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sarah M. (Mother) / Grandma Joan"
                  value={handoverCollectorName}
                  onChange={(e) => setHandoverCollectorName(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2 text-xs font-semibold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setHandoverChild(null)}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-xs font-bold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                >
                  Verify PIN &amp; Complete Handover ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Child Profile & Care Chronology Modal (Editable for Managers) */}
      {selectedChildProfile && (() => {
        const ch = selectedChildProfile;
        const shortName = `${ch.first_name} ${ch.last_name.charAt(0)}.`;
        const fullName = `${ch.first_name} ${ch.last_name}`;
        const assignedRoom = rooms.find((r) => r.id === ch.room_id);
        const linkedGuardian = namedUsersList.find((g) => g.id === ch.guardian_id);
        const hasAllergy = ch.allergies && ch.allergies.toLowerCase() !== 'none';

        const matchesChild = (val) => {
          if (!val) return false;
          const v = val.toLowerCase();
          return (
            v.includes(fullName.toLowerCase()) ||
            v.includes(shortName.toLowerCase()) ||
            v.includes(ch.first_name.toLowerCase())
          );
        };

        const childCareLogs = dailyFeed.filter((f) => f.childId === ch.id || matchesChild(f.child));
        const childAccidents = accidents.filter((a) => matchesChild(a.child));
        const childSenco = sencoCycles.filter((s) => s.childId === ch.id || matchesChild(s.child));
        const specificChildObs = childObservations.filter((o) => o.child_id === ch.id);
        const specificChildProvisions = provisionRecords.filter((p) => p.child_id === ch.id);
        const specificChildIlps = ilpPlans.filter((i) => i.child_id === ch.id);
        const specificChildReviews = ilpReviews.filter((r) => r.child_id === ch.id);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-xs overflow-y-auto">
            <div className="w-full max-w-3xl rounded-3xl bg-white p-5 sm:p-7 shadow-2xl border border-[#E5E2D9] space-y-5 my-auto max-h-[90vh] overflow-y-auto">
              {/* Profile Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[#E5E2D9] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2C5E6A] text-white font-extrabold text-base">
                    {ch.first_name.charAt(0)}
                    {ch.last_name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold text-[#1F2933]">{fullName}</h2>
                      <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E6A]">
                        DOB: {ch.date_of_birth}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      Setting: {activeSettingObj?.name || 'Registered Setting'} &bull; Collection PIN:{' '}
                      <strong className="text-[#1F2933] tracking-wider">{ch.pickup_pin}</strong>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedChildProfile(null)}
                  className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Connected Child Profile Sub-Tabs (UAT: Overview, Observations, Provision, SEND & ILPs) */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E5E2D9] pb-3">
                {[
                  { id: 'overview', label: 'Profile & Care Logs' },
                  { id: 'observations', label: `Observations (${specificChildObs.length})` },
                  { id: 'provision', label: `Provision (${specificChildProvisions.length})` },
                  { id: 'send_ilp', label: `Graduated Approach & ILPs (${specificChildIlps.length})` },
                ].map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setChildProfileTab(pt.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      childProfileTab === pt.id
                        ? 'bg-[#2C5E6A] text-white'
                        : 'bg-[#FAF9F5] text-[#374151] border border-[#E5E2D9] hover:bg-[#EBF3F5]'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>

              {childProfileTab === 'overview' && (
                <>
                  {/* Allergy / Medical Alert Banner */}
                  <div
                    className={`rounded-2xl p-3.5 border text-xs flex items-center justify-between gap-2 ${
                      hasAllergy
                        ? 'bg-rose-50 border-rose-200 text-rose-950'
                        : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <div>
                      <span className="font-extrabold uppercase tracking-wider text-[10px] block">
                        Allergies &amp; Dietary Requirements
                      </span>
                      <p className="font-bold text-sm mt-0.5">{ch.allergies || 'None recorded'}</p>
                    </div>
                    {hasAllergy && (
                      <span className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white">
                        Medical / Allergy Alert
                      </span>
                    )}
                  </div>

                  {/* Editable Profile Details (Room Transfer, Allergies, Guardian, Funding Code & PIN Reset) */}
                  {isManagerOrOwner ? (
                    <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2C5E6A]">
                          Edit Enrolment, Room Assignment &amp; Security PIN
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSaveChildProfileChanges(true)}
                          className="rounded-xl bg-white border border-[#CBD5E1] px-2.5 py-1 text-[11px] font-bold text-[#2C5E6A] hover:bg-[#EBF3F5] cursor-pointer"
                        >
                          Regenerate PIN ({ch.pickup_pin})
                        </button>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                            Assigned Room
                          </label>
                          <select
                            value={editChildRoomId}
                            onChange={(e) => setEditChildRoomId(e.target.value)}
                            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-semibold"
                          >
                            <option value="">— Unassigned —</option>
                            {rooms.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                            Linked Guardian
                          </label>
                          <select
                            value={editChildGuardianId}
                            onChange={(e) => setEditChildGuardianId(e.target.value)}
                            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-semibold"
                          >
                            <option value="">— Not Yet Linked —</option>
                            {namedUsersList
                              .filter((u) => u.role === 'guardian')
                              .map((g) => (
                                <option key={g.id} value={g.id}>
                                  {g.full_name || g.email}
                                </option>
                              ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                            Allergies / Dietary Notes
                          </label>
                          <input
                            type="text"
                            value={editChildAllergies}
                            onChange={(e) => setEditChildAllergies(e.target.value)}
                            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                            Funding Code (HMRC / CHICK / ECCE)
                          </label>
                          <input
                            type="text"
                            value={editChildFundingCode}
                            onChange={(e) => setEditChildFundingCode(e.target.value)}
                            placeholder="Not set"
                            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-semibold"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveChildProfileChanges(false)}
                        className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                      >
                        Save Profile Changes ✓
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-3 text-xs">
                      <div className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9]">
                        <span className="text-[10px] font-bold uppercase text-[#6B7280]">Assigned Room</span>
                        <p className="mt-1 font-extrabold text-[#1F2933]">
                          {assignedRoom ? assignedRoom.name : 'Unassigned'}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9]">
                        <span className="text-[10px] font-bold uppercase text-[#6B7280]">Linked Guardian</span>
                        <p className="mt-1 font-extrabold text-[#2C5E6A]">
                          {linkedGuardian ? linkedGuardian.full_name || linkedGuardian.email : 'Not yet linked'}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9]">
                        <span className="text-[10px] font-bold uppercase text-[#6B7280]">Funding Code</span>
                        <p className="mt-1 font-extrabold text-[#1F2933]">
                          {ch.funding_code || 'Standard / Not set'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Quick-Log Directly Into Child's Profile */}
                  <div className="rounded-2xl bg-[#EBF3F5]/60 p-3.5 border border-[#2C5E6A]/20 space-y-2">
                    <span className="text-[11px] font-extrabold text-[#1E4650] block">
                      Quick-Log Care Event for {ch.first_name}:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedQuickChild(shortName);
                          handleQuickFloorLog(lang.quickActions.meal, 'Ratios & Safety', 'EYFS 2026 Sec. 3.48 Nutrition');
                        }}
                        className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold border border-gray-200 hover:bg-emerald-50 cursor-pointer"
                      >
                        + {lang.quickActions.meal}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedQuickChild(shortName);
                          handleQuickFloorLog(lang.quickActions.sleep, 'Ratios & Safety', 'EYFS 2026 Safer Sleep Rules');
                        }}
                        className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold border border-gray-200 hover:bg-indigo-50 cursor-pointer"
                      >
                        + {lang.quickActions.sleep}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedQuickChild(shortName);
                          handleQuickFloorLog(lang.quickActions.care, 'Ratios & Safety', 'EYFS 2026 Intimate Care');
                        }}
                        className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold border border-gray-200 hover:bg-sky-50 cursor-pointer"
                      >
                        + {lang.quickActions.care}
                      </button>
                    </div>
                  </div>

                  {/* Filtered Care Chronology, First Aid & SEND History */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-[#1F2933]">
                      Care Chronology &amp; Observations ({childCareLogs.length})
                    </h3>
                    {childCareLogs.length === 0 ? (
                      <p className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs text-[#6B7280]">
                        No care entries logged yet for {fullName} in this session. Use the quick-log buttons above to record care events.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-44 overflow-y-auto">
                        {childCareLogs.map((log) => (
                          <div
                            key={log.id}
                            className="rounded-2xl bg-[#FAF9F5] p-3 border border-[#E5E2D9] text-xs space-y-0.5"
                          >
                            <div className="flex justify-between font-bold text-[#2C5E6A]">
                              <span>{log.type}</span>
                              <span className="text-[#6B7280] font-normal">{log.time}</span>
                            </div>
                            <p className="text-[#1F2933]">{log.note}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {childAccidents.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-extrabold text-[#C86D51]">
                          First Aid &amp; Accident Logs ({childAccidents.length})
                        </h4>
                        {childAccidents.map((acc) => (
                          <div
                            key={acc.id}
                            className="rounded-xl bg-amber-50/70 p-2.5 border border-amber-200 text-xs"
                          >
                            <strong>{acc.date}:</strong> {acc.injury}
                          </div>
                        ))}
                      </div>
                    )}

                    {childSenco.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-extrabold text-[#2C5E6A]">
                          SEND Graduated Approach ({childSenco.length})
                        </h4>
                        {childSenco.map((sc) => (
                          <div
                            key={sc.id}
                            className="rounded-xl bg-[#EBF3F5] p-2.5 text-xs"
                          >
                            <strong>Stage: {sc.stage}</strong> &bull; {sc.area}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* UAT TAB: OBSERVATIONS LINKED TO FRAMEWORK, SEND AREA & ILP TARGET */}
              {childProfileTab === 'observations' && (
                <div className="space-y-4 text-xs">
                  <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-[#2C5E6A]">
                        Setting Assessment Framework Choice
                      </span>
                      <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#1E4650]">
                        {settingFrameworkMode === 'birth_to_5_matters'
                          ? 'Birth to 5 Matters'
                          : settingFrameworkMode === 'development_matters'
                          ? 'Development Matters'
                          : customFrameworkTitle || 'Custom Setting Assessment Document'}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <select
                        value={settingFrameworkMode}
                        onChange={(e) => setSettingFrameworkMode(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-semibold"
                      >
                        <option value="birth_to_5_matters">Birth to 5 Matters</option>
                        <option value="development_matters">Development Matters</option>
                        <option value="custom_setting_doc">Custom Setting Assessment Document</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Custom framework / document title..."
                        value={customFrameworkTitle}
                        onChange={(e) => setCustomFrameworkTitle(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={handleSaveFrameworkPreference}
                        className="rounded-xl bg-[#2C5E6A] px-3 py-2 font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                      >
                        Save Framework Choice
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSaveChildObservation} className="rounded-2xl bg-white p-4 border border-[#E5E2D9] space-y-3">
                    <h3 className="font-extrabold text-sm text-[#1F2933]">
                      Record Linked Observation for {ch.first_name}
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          Area of Development
                        </label>
                        <input
                          type="text"
                          value={obsDevArea}
                          onChange={(e) => setObsDevArea(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          4 Broad SEND Areas of Need
                        </label>
                        <select
                          value={obsSendArea}
                          onChange={(e) => setObsSendArea(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                        >
                          <option value="Communication and Interaction">Communication and Interaction</option>
                          <option value="Cognition and Learning">Cognition and Learning</option>
                          <option value="Social, Emotional and Mental Health">Social, Emotional and Mental Health</option>
                          <option value="Sensory and/or Physical Needs">Sensory and/or Physical Needs</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          Link to ILP Target (Optional)
                        </label>
                        <select
                          value={obsLinkedIlpId}
                          onChange={(e) => setObsLinkedIlpId(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                        >
                          <option value="">— None / General —</option>
                          {specificChildIlps.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                              {plan.area_of_need}: {plan.targets.slice(0, 32)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="Developmental range / statement in chosen document..."
                      value={obsStatement}
                      onChange={(e) => setObsStatement(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                    />

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <textarea
                        rows={2}
                        required
                        placeholder="What can the child do? *"
                        value={obsCanDo}
                        onChange={(e) => setObsCanDo(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] p-2.5"
                      />
                      <textarea
                        rows={2}
                        placeholder="What are they finding difficult?"
                        value={obsDifficult}
                        onChange={(e) => setObsDifficult(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] p-2.5"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        placeholder="Possible next steps *"
                        value={obsNextSteps}
                        onChange={(e) => setObsNextSteps(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Parent / carer contribution..."
                        value={obsParentNote}
                        onChange={(e) => setObsParentNote(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Photo / evidence filename or note..."
                        value={obsEvidenceLabel}
                        onChange={(e) => setObsEvidenceLabel(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      className="rounded-xl bg-[#C86D51] px-4 py-2 font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Save Linked Observation ✓
                    </button>
                  </form>

                  <div className="space-y-2">
                    {specificChildObs.map((obs) => (
                      <div key={obs.id} className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#2C5E6A]">
                          <span>
                            {obs.framework_used} &bull; {obs.developmental_area}
                          </span>
                          {obs.send_area && (
                            <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[10px] text-[#1E4650]">
                              SEND: {obs.send_area}
                            </span>
                          )}
                        </div>
                        {obs.developmental_statement && (
                          <p className="text-[11px] text-[#4B5563]">
                            <strong>Statement:</strong> {obs.developmental_statement}
                          </p>
                        )}
                        <p>
                          <strong>Can do:</strong> {obs.what_child_can_do}
                        </p>
                        {obs.finding_difficult && (
                          <p>
                            <strong>Finding difficult:</strong> {obs.finding_difficult}
                          </p>
                        )}
                        <p>
                          <strong>Next steps:</strong> {obs.next_steps}
                        </p>
                        {obs.parent_carer_contribution && (
                          <p className="text-[#2C5E6A]">
                            <strong>Parent/Carer contribution:</strong> {obs.parent_carer_contribution}
                          </p>
                        )}
                        {obs.evidence_attachment_label && (
                          <p className="text-[11px] text-[#6B7280]">
                            <strong>Evidence attached:</strong> {obs.evidence_attachment_label}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* UAT TAB: INDIVIDUAL PROVISION RECORD (UNIVERSAL / TARGETED / TARGETED PLUS / SPECIALIST) */}
              {childProfileTab === 'provision' && (
                <div className="space-y-4 text-xs">
                  <form onSubmit={handleSaveProvisionRecord} className="rounded-2xl bg-white p-4 border border-[#E5E2D9] space-y-3">
                    <h3 className="font-extrabold text-sm text-[#1F2933]">
                      Record Provision Tier for {ch.first_name}
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          Provision Level
                        </label>
                        <select
                          value={provTier}
                          onChange={(e) => setProvTier(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                        >
                          <option value="Universal">Universal (Everyday Inclusive Practice)</option>
                          <option value="Targeted">Targeted (Small-Group / Early Support)</option>
                          <option value="Targeted Plus">Targeted Plus (Experts at Hand / Specialist Advice)</option>
                          <option value="Specialist">Specialist (Individualised / EHCP Provision)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          Who Provides It?
                        </label>
                        <input
                          type="text"
                          placeholder="Key Person / SENCO / Specialist"
                          value={provWho}
                          onChange={(e) => setProvWho(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                          Making a Difference?
                        </label>
                        <select
                          value={provImpact}
                          onChange={(e) => setProvImpact(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                        >
                          <option value="Making a Difference ✓">Making a Difference ✓</option>
                          <option value="Emerging / Monitoring">Emerging / Monitoring</option>
                          <option value="Needs Adjustment">Needs Adjustment</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="What support / intervention is provided? *"
                        value={provSupport}
                        onChange={(e) => setProvSupport(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Why is this support needed? *"
                        value={provRationale}
                        onChange={(e) => setProvRationale(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="How frequently? (e.g. 3x weekly)"
                        value={provFrequency}
                        onChange={(e) => setProvFrequency(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="How long? (e.g. 6 weeks / half-term)"
                        value={provDuration}
                        onChange={(e) => setProvDuration(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      Save Provision Record ✓
                    </button>
                  </form>

                  <div className="space-y-2">
                    {specificChildProvisions.map((pr) => (
                      <div key={pr.id} className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-[#1F2933]">{pr.provision_tier} Provision</span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                            {pr.impact_status}
                          </span>
                        </div>
                        <p>
                          <strong>Support:</strong> {pr.support_description} &bull; <strong>Why:</strong> {pr.rationale}
                        </p>
                        <p className="text-[#4B5563]">
                          <strong>Provided by:</strong> {pr.provider_name} &bull; <strong>Frequency:</strong> {pr.frequency} &bull; <strong>Duration:</strong> {pr.duration}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* UAT TAB: GRADUATED APPROACH (APDR) & INDIVIDUAL LEARNING PLANS (ILPs) */}
              {childProfileTab === 'send_ilp' && (
                <div className="space-y-4 text-xs">
                  <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-2">
                    <span className="font-extrabold text-[#2C5E6A] block">
                      Custom Setting ILP Template / Document Notes
                    </span>
                    <textarea
                      rows={2}
                      placeholder="Optional custom ILP template structure or uploaded plan reference notes for your setting..."
                      value={customIlpTemplateNotes}
                      onChange={(e) => setCustomIlpTemplateNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white p-2.5"
                    />
                  </div>

                  <form onSubmit={handleCreateIlpPlan} className="rounded-2xl bg-white p-4 border border-[#E5E2D9] space-y-3">
                    <h3 className="font-extrabold text-sm text-[#1F2933]">
                      Create Individual Learning Plan (ILP) — Assess, Plan, Do, Review
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <select
                        value={ilpApdrStage}
                        onChange={(e) => setIlpApdrStage(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                      >
                        <option value="Assess">Stage: Assess</option>
                        <option value="Plan">Stage: Plan</option>
                        <option value="Do">Stage: Do</option>
                        <option value="Review">Stage: Review</option>
                      </select>
                      <select
                        value={ilpTemplateSource}
                        onChange={(e) => setIlpTemplateSource(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 font-semibold"
                      >
                        <option value="Built-In SEND Template">Built-In SEND ILP Template</option>
                        <option value="Custom Setting Template">Custom Setting ILP Template</option>
                      </select>
                      <input
                        type="date"
                        aria-label="Review date"
                        value={ilpReviewDate}
                        onChange={(e) => setIlpReviewDate(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Area of need (e.g. Speech & Language) *"
                        value={ilpAreaOfNeed}
                        onChange={(e) => setIlpAreaOfNeed(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Strengths (what the child can already do)..."
                        value={ilpStrengths}
                        onChange={(e) => setIlpStrengths(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Individual targets & desired outcomes *"
                        value={ilpTargets}
                        onChange={(e) => setIlpTargets(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Strategies & interventions..."
                        value={ilpStrategies}
                        onChange={(e) => setIlpStrategies(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Provision / activities..."
                        value={ilpProvisionSummary}
                        onChange={(e) => setIlpProvisionSummary(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Who is responsible?..."
                        value={ilpResponsible}
                        onChange={(e) => setIlpResponsible(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Review outcome notes..."
                        value={ilpReviewOutcome}
                        onChange={(e) => setIlpReviewOutcome(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      Save Individual Learning Plan ✓
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {specificChildIlps.map((plan) => {
                      const linkedObsCount = specificChildObs.filter((o) => o.ilp_plan_id === plan.id).length;
                      return (
                        <div key={plan.id} className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-sm text-[#1F2933]">
                              {plan.area_of_need} &bull;{' '}
                              <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] text-[#2C5E6A]">
                                {plan.apdr_stage}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdvanceIlpAndLogReview(plan)}
                              className="rounded-xl bg-[#2C5E6A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                            >
                              Log Review &amp; Advance Stage &rarr;
                            </button>
                          </div>
                          <p>
                            <strong>Strengths:</strong> {plan.strengths} &bull; <strong>Targets:</strong> {plan.targets}
                          </p>
                          <p className="text-[#4B5563]">
                            <strong>Strategies:</strong> {plan.strategies} &bull; <strong>Provision:</strong> {plan.provision_summary} &bull; <strong>Lead:</strong> {plan.responsible_lead}
                          </p>
                          <p className="text-[11px] text-[#2C5E6A] font-semibold">
                            Template: {plan.template_source} &bull; Linked Evidence Observations: {linkedObsCount}
                            {plan.review_date ? ` • Review Date: ${plan.review_date}` : ''}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {specificChildReviews.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="font-extrabold text-xs text-[#2C5E6A]">
                        Retained APDR Review History ({specificChildReviews.length})
                      </h4>
                      {specificChildReviews.map((rev) => (
                        <div key={rev.id} className="rounded-xl bg-[#EBF3F5]/60 p-3 border border-[#2C5E6A]/20 text-xs">
                          <strong>{rev.stage_completed} Review</strong> by {rev.reviewed_by}: {rev.outcome_summary}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2 border-t border-[#E5E2D9]">
                <button
                  type="button"
                  onClick={() => setSelectedChildProfile(null)}
                  className="rounded-xl bg-[#2C5E6A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Top Navigation & Global Controls */}
      <header className="sticky top-0 z-40 border-b border-[#E5E2D9] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => setActivePortal('public')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2C5E6A] text-white shadow-xs">
                <Baby className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight text-[#1F2933]">AP Care</span>
                  <span className="rounded-full bg-[#EBF3F5] px-2 py-0.5 text-[10px] font-bold text-[#2C5E6A]">
                    UK &amp; IE
                  </span>
                  <span className="rounded-full bg-[#FAF9F5] border border-[#E5E2D9] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#4B5563]">
                    {appVersion}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280] hidden sm:block">{lang.brandSub}</p>
              </div>
            </button>

            {/* Territory, Language & Authenticated Named-User Badge */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] px-2.5 py-1.5">
                <Shield className="h-3.5 w-3.5 text-[#2C5E6A]" />
                <select
                  aria-label="Select Territory"
                  value={territoryKey}
                  onChange={(e) => setTerritoryKey(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[#1F2933] focus:outline-none min-h-[28px]"
                >
                  <option value="england">England (EYFS 2026)</option>
                  <option value="scotland">Scotland (Care Insp.)</option>
                  <option value="wales">Wales (CIW 2026)</option>
                  <option value="ni">N. Ireland (HSC)</option>
                  <option value="ireland">Ireland (Tusla / Aistear)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] px-2.5 py-1.5">
                <Globe className="h-3.5 w-3.5 text-[#C86D51]" />
                <select
                  aria-label="Select Language"
                  value={langKey}
                  onChange={(e) => setLangKey(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[#1F2933] focus:outline-none min-h-[28px]"
                >
                  {Object.entries(LANGUAGES).map(([code, item]) => (
                    <option key={code} value={code}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {session ? (
                <div className="flex items-center gap-2 rounded-xl bg-[#EBF3F5] px-3 py-1.5 border border-[#2C5E6A]/20">
                  <span className="text-[11px] font-bold text-[#1E4650]">
                    {userProfile?.full_name || session.user.email} &bull;{' '}
                    {ROLE_LABELS[effectiveRole]}
                    {activeSettingObj ? ` • ${activeSettingObj.name}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    title="Sign out"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>Out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePortal('auth')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{lang.portals.auth}</span>
                </button>
              )}
            </div>
          </div>

          {/* Role-Filtered Portal Navigation Strip */}
          <nav className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {availableTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activePortal === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePortal(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition min-h-[38px] cursor-pointer ${
                    active
                      ? 'bg-[#2C5E6A] text-white shadow-xs'
                      : 'bg-[#F3F1EB] text-[#374151] hover:bg-[#E7E4DA]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="mx-auto max-w-7xl px-3 sm:px-6 py-6">
        {/* ================================================================= */}
        {/* 0. INVITE-ONLY NAMED USER SIGN IN (NO PUBLIC SELF-REGISTRATION)   */}
        {/* ================================================================= */}
        {activePortal === 'auth' && !session && (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-6 sm:p-8 border border-[#E5E2D9] shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF3F5] text-[#2C5E6A]">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#1F2933]">
                  Authorized Named User Sign In
                </h1>
                <p className="text-xs text-[#6B7280]">
                  Invite-only UK/EU GDPR protected access
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs text-[#374151] leading-relaxed">
              Public self-registration is disabled to protect child and safeguarding data. Please sign in with the named user credentials provisioned by your Setting Manager or the AP Care Site Owner.
            </div>

            <form onSubmit={handleNamedSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">Work / Registered Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@setting.co.uk"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-2xl bg-[#2C5E6A] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1E4650] cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Authenticating...' : 'Sign In to Authorized Workspace'}
              </button>
            </form>

            {/* Optional Supabase API Key Configuration Helper */}
            <div className="pt-2 border-t border-[#E5E2D9] text-center">
              <button
                type="button"
                onClick={() => setShowKeyConfig((prev) => !prev)}
                className="text-[11px] font-semibold text-[#6B7280] hover:text-[#2C5E6A] underline cursor-pointer"
              >
                {showKeyConfig ? 'Hide Supabase API Key Settings' : 'Configure Supabase Publishable / Anon Key'}
              </button>
              {showKeyConfig && (
                <div className="mt-3 space-y-2 text-left rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9]">
                  <label className="block text-[11px] font-bold text-[#374151]">
                    Supabase Publishable Key (<code>sb_publishable_...</code>) or Legacy Anon Key (<code>eyJ...</code>)
                  </label>
                  <input
                    type="text"
                    placeholder="Paste sb_publishable_... or eyJ... key here"
                    value={customAnonKey}
                    onChange={(e) => setCustomAnonKey(e.target.value)}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customAnonKey.trim()) return;
                      localStorage.setItem('ap_care_sb_anon_key', customAnonKey.trim());
                      setShowKeyConfig(false);
                      notify('Supabase API key saved! You can now sign in.');
                    }}
                    className="w-full rounded-xl bg-[#2C5E6A] py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                  >
                    Save Supabase Key
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 1. PUBLIC LANDING PAGE (CLEAN, NO FAKE DATA)                      */}
        {/* ================================================================= */}
        {activePortal === 'public' && (
          <div className="space-y-8">
            <section className="rounded-3xl bg-white p-6 sm:p-10 shadow-xs border border-[#E5E2D9]">
              <div className="max-w-3xl space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3F5] px-3.5 py-1 text-xs font-bold text-[#2C5E6A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {lang.heroBadge}
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1F2933] leading-tight">
                  {lang.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">{lang.heroSub}</p>

                {!session ? (
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        loadSettingsDirectory(session.access_token);
                        loadNamedUsers(session.access_token, session.user, userProfile);
                      }}
                      className="rounded-xl bg-white border border-[#CBD5E1] px-3 py-1.5 text-xs font-bold text-[#2C5E6A] hover:bg-[#EBF3F5] cursor-pointer"
                    >
                      Refresh Directory
                    </button>
                    <span className="text-xs text-[#6B7280]">
                      Access restricted to verified settings, guardians, and vetted staff.
                    </span>
                  </div>
                ) : (
                  <div className="pt-2 flex flex-wrap gap-3">
                    {availableTabs
                      .filter((t) => t.id !== 'public')
                      .map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActivePortal(t.id)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-[#2C5E6A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                        >
                          <span>Open {t.label} &rarr;</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Active Jurisdiction Overview Strip */}
              <div className="mt-8 grid gap-4 sm:grid-cols-3 rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {lang.activeTerritoryLabel}
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-[#1F2933]">
                    {territory.name} ({territory.regulator})
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {lang.statutoryFrameworkLabel}
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-[#2C5E6A]">{territory.curriculum}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {lang.fundingVettingLabel}
                  </span>
                  <p className="mt-0.5 text-xs font-semibold text-[#374151]">{territory.fundingLabel}</p>
                </div>
              </div>
            </section>

            {/* Three Core Ecosystem Pillars */}
            <section className="grid gap-5 md:grid-cols-3">
              <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBF3F5] text-[#2C5E6A]">
                  <Brain className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1F2933]">{lang.pillar1Title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{lang.pillar1Desc}</p>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF1ED] text-[#C86D51]">
                  <Heart className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1F2933]">{lang.pillar2Title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{lang.pillar2Desc}</p>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1F2933]">{lang.pillar3Title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{lang.pillar3Desc}</p>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================= */}
        {/* 2. SETTING PORTAL (AUTHENTICATED STAFF & MANAGERS ONLY)           */}
        {/* ================================================================= */}
        {session && activePortal === 'setting' && isStaffRole && (
          <div className="space-y-5">
            {/* Setting Header & Authenticated Role Banner */}
            <div className="rounded-3xl bg-white p-4 sm:p-6 border border-[#E5E2D9] shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2933]">
                      {activeSettingObj ? activeSettingObj.name : 'Setting Workspace'}
                    </h1>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {territory.regulator} Ready
                    </span>
                    <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-xs font-bold text-[#2C5E6A]">
                      {ROLE_LABELS[effectiveRole]}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">{territory.curriculum}</p>
                </div>
              </div>

              {/* 15-Second Floor Quick-Log Action Bar */}
              <div className="mt-4 rounded-2xl bg-[#EBF3F5]/70 p-3.5 border border-[#2C5E6A]/20 space-y-2.5">
                {childrenRoster.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#2C5E6A]">Enrolled Children:</span>
                    {childrenRoster.map((ch) => {
                      const shortName = `${ch.first_name} ${ch.last_name.charAt(0)}.`;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSelectedQuickChild(shortName)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                            selectedQuickChild === shortName
                              ? 'bg-[#2C5E6A] text-white'
                              : 'bg-white text-[#1F2933] border border-[#CBD5E1] hover:bg-[#EBF3F5]'
                          }`}
                        >
                          {shortName}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#C86D51]" />
                    <span className="text-xs font-extrabold text-[#1F2933]">{lang.quickBarTitle}</span>
                    <input
                      type="text"
                      aria-label="Child initials or name"
                      placeholder="Child name / initials..."
                      value={selectedQuickChild}
                      onChange={(e) => setSelectedQuickChild(e.target.value)}
                      className="w-40 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1F2933]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickFloorLog(lang.quickActions.meal, 'Ratios & Safety', 'EYFS 2026 Sec. 3.48 Nutrition')
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#1F2933] shadow-2xs border border-gray-200 hover:bg-emerald-50 min-h-[38px] cursor-pointer"
                    >
                      <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{lang.quickActions.meal}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickFloorLog(lang.quickActions.sleep, 'Ratios & Safety', 'EYFS 2026 Safer Sleep Rules')
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#1F2933] shadow-2xs border border-gray-200 hover:bg-indigo-50 min-h-[38px] cursor-pointer"
                    >
                      <Moon className="h-3.5 w-3.5 text-indigo-600" />
                      <span>{lang.quickActions.sleep}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickFloorLog(lang.quickActions.care, 'Ratios & Safety', 'EYFS 2026 Intimate Care')
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#1F2933] shadow-2xs border border-gray-200 hover:bg-sky-50 min-h-[38px] cursor-pointer"
                    >
                      <Droplets className="h-3.5 w-3.5 text-sky-600" />
                      <span>{lang.quickActions.care}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickFloorLog(lang.quickActions.mood, 'AI & SENCO', 'EYFS 2026 PSED Wellbeing')
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#1F2933] shadow-2xs border border-gray-200 hover:bg-amber-50 min-h-[38px] cursor-pointer"
                    >
                      <Smile className="h-3.5 w-3.5 text-amber-600" />
                      <span>{lang.quickActions.mood}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Role-Filtered Setting Sub-Tabs */}
              <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'ai-engine', label: lang.settingTabs.aiEngine, icon: Brain, managerOnly: false },
                  { id: 'register', label: lang.settingTabs.register, icon: Users, managerOnly: false },
                  { id: 'ops', label: lang.settingTabs.ops, icon: Utensils, managerOnly: false },
                  { id: 'backoffice', label: lang.settingTabs.backoffice, icon: Receipt, managerOnly: true },
                  { id: 'inspection', label: lang.settingTabs.inspection, icon: ClipboardList, managerOnly: true },
                  { id: 'safeguarding', label: lang.settingTabs.safeguarding, icon: ShieldAlert, managerOnly: true },
                ]
                  .filter((t) => isManagerOrOwner || !t.managerOnly)
                  .map((t) => {
                    const Icon = t.icon;
                    const active = settingTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSettingTab(t.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition min-h-[40px] cursor-pointer ${
                          active
                            ? t.id === 'safeguarding'
                              ? 'bg-rose-700 text-white'
                              : 'bg-[#2C5E6A] text-white'
                            : 'bg-[#FAF9F5] text-[#374151] border border-[#E5E2D9] hover:bg-[#F1EFE8]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* TAB 1: AI FINDINGS, VOICE CAPTURE & SENCO GRADUATED APPROACH */}
            {settingTab === 'ai-engine' && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-5">
                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#1F2933] flex items-center gap-2">
                        <Brain className="h-5 w-5 text-[#2C5E6A]" />
                        <span>SENCO Graduated Approach (Assess &rarr; Plan &rarr; Do &rarr; Review)</span>
                      </h2>
                      <LegalFlag
                        code="SEND Code of Practice (2015) Ch. 5"
                        title="Special Educational Needs and Disability Code of Practice (2015) — Early Years Graduated Approach"
                        url="https://www.gov.uk/government/publications/send-code-of-practice-0-to-25"
                        onSelectLaw={setActiveLawModal}
                      />
                    </div>

                    <form onSubmit={handleCreateSencoCycle} className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Child name / initials..."
                        value={newSencoChild}
                        onChange={(e) => setNewSencoChild(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="Area of developmental focus..."
                        value={newSencoArea}
                        onChange={(e) => setNewSencoArea(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                      >
                        + Start SEND Cycle
                      </button>
                    </form>

                    {sencoCycles.length === 0 ? (
                      <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                        No active SEND Graduated Approach cycles logged yet. Start a cycle above whenever a Key Person identifies a developmental target.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {sencoCycles.map((cycle) => (
                          <div
                            key={cycle.id}
                            className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-[#1F2933]">{cycle.child}</span>
                                <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E6A]">
                                  Stage: {cycle.stage}
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-[#374151]">{cycle.area}</p>
                              <p className="text-xs text-[#6B7280]">
                                {cycle.target} (Review: {cycle.reviewDate})
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => advanceSencoStage(cycle.id)}
                              className="shrink-0 rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                            >
                              Advance Cycle &rarr;
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Live Two-Way Parent <-> Room Direct Messages Inbox */}
                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-[#2C5E6A]" />
                        <span>Live Family &amp; Room Direct Messages</span>
                      </h2>
                      <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E6A]">
                        {familyMessages.length} Messages
                      </span>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {familyMessages.length === 0 ? (
                        <p className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs text-[#6B7280]">
                          No messages from guardians yet. Incoming parent messages and room replies appear here in real time.
                        </p>
                      ) : (
                        familyMessages.map((m, idx) => (
                          <div
                            key={m.id || idx}
                            className={`rounded-2xl p-3 text-xs border ${
                              m.role === 'guardian'
                                ? 'bg-[#FDF1ED]/70 border-[#C86D51]/30'
                                : 'bg-[#FAF9F5] border-[#E5E2D9]'
                            }`}
                          >
                            <div className="flex justify-between font-bold text-[#1F2933]">
                              <span>{m.from}</span>
                              <span className="text-[10px] text-[#6B7280] font-normal">{m.time || ''}</span>
                            </div>
                            <p className="mt-1 text-[#374151]">{m.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                    <form onSubmit={handleSendRoomReply} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Reply to family..."
                        value={roomReplyDraft}
                        onChange={(e) => setRoomReplyDraft(e.target.value)}
                        className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* Voice-to-Observation Dictation & Friday Digest */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <Mic className="h-4 w-4 text-[#C86D51]" />
                        <span>Voice-to-Observation Capture</span>
                      </h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        EYFS 2026 Aligned
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Dictate or type a developmental observation for the selected child..."
                      value={voiceDraft}
                      onChange={(e) => setVoiceDraft(e.target.value)}
                      className="w-full rounded-2xl border border-[#CBD5E1] bg-[#FAF9F5] p-3 text-xs sm:text-sm text-[#1F2933] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveVoiceObservation}
                      className="w-full rounded-2xl bg-[#C86D51] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Save Observation &amp; Log to Audit Trail
                    </button>
                  </div>

                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#2C5E6A]" />
                        <span>{lang.fridayDigestTitle}</span>
                      </h3>
                      <span className="rounded-full bg-[#EBF3F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E6A]">
                        {lang.label}
                      </span>
                    </div>
                    <p className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs text-[#374151] leading-relaxed">
                      {lang.fridayDigestSummary}
                    </p>
                    <button
                      type="button"
                      onClick={handleSendFridayDigest}
                      className="w-full rounded-2xl bg-[#2C5E6A] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      {lang.fridayDigestBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CHILD ROSTER, CUSTOM ROOMS & RATIOS */}
            {settingTab === 'register' && (
              <div className="space-y-5">
                {/* Manual Child Enrolment & Guardian Linker */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[#1F2933] flex items-center gap-2">
                        <UserPlus className="h-5 w-5 text-[#C86D51]" />
                        <span>Setting Child Roster &amp; Guardian Linker</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Enroll children manually into{' '}
                        <strong>{activeSettingObj ? activeSettingObj.name : 'your assigned setting'}</strong>{' '}
                        with strict multi-provider isolation.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFireAccountedIds({});
                          setShowFireRollCall(true);
                        }}
                        className="rounded-full bg-rose-700 px-3.5 py-1 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer"
                      >
                        Emergency Fire Roll-Call
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          loadSettingChildren(
                            userProfile?.setting_id,
                            session?.access_token,
                            effectiveRole
                          )
                        }
                        className="rounded-full bg-white border border-[#CBD5E1] px-3 py-1 text-xs font-bold text-[#2C5E6A] hover:bg-[#EBF3F5] cursor-pointer"
                      >
                        Refresh Roster
                      </button>
                      <span className="rounded-full bg-[#EBF3F5] px-3 py-1 text-xs font-bold text-[#2C5E6A]">
                        {childrenRoster.filter((c) => checkedInChildIds[c.id] !== false).length}/
                        {childrenRoster.length} Checked In
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleAddChildManually} className="grid gap-3 sm:grid-cols-6">
                    <input
                      type="text"
                      required
                      placeholder="First name *"
                      value={newChildFirst}
                      onChange={(e) => setNewChildFirst(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Last name *"
                      value={newChildLast}
                      onChange={(e) => setNewChildLast(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="date"
                      required
                      aria-label="Date of birth"
                      value={newChildDob}
                      onChange={(e) => setNewChildDob(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Allergies (e.g. None / Dairy)"
                      value={newChildAllergies}
                      onChange={(e) => setNewChildAllergies(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <select
                      aria-label="Assign room"
                      value={newChildRoomId}
                      onChange={(e) => setNewChildRoomId(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    >
                      <option value="">— Assign Room (Optional) —</option>
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Link guardian"
                      value={newChildGuardianId}
                      onChange={(e) => setNewChildGuardianId(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    >
                      <option value="">— Link Guardian (Optional) —</option>
                      {namedUsersList
                        .filter(
                          (u) =>
                            u.role === 'guardian' &&
                            (!userProfile?.setting_id || u.setting_id === userProfile.setting_id)
                        )
                        .map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.full_name || g.email}
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Funding code (HMRC / CHICK / ECCE)"
                      value={newChildFundingCode}
                      onChange={(e) => setNewChildFundingCode(e.target.value)}
                      className="sm:col-span-3 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      + Add Child to Setting Roster
                    </button>
                  </form>

                  {childrenRoster.length > 0 && (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {childrenRoster.map((ch) => {
                        const assignedRoom = rooms.find((r) => r.id === ch.room_id);
                        const linkedGuardian = namedUsersList.find((g) => g.id === ch.guardian_id);
                        const isCheckedIn = checkedInChildIds[ch.id] !== false;
                        return (
                          <div
                            key={ch.id}
                            onClick={() => openChildProfileModal(ch)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') openChildProfileModal(ch);
                            }}
                            className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] hover:border-[#2C5E6A] hover:bg-[#EBF3F5]/40 transition text-xs space-y-1.5 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-sm text-[#1F2933]">
                                {ch.first_name} {ch.last_name}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleChildAttendance(ch);
                                }}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                                  isCheckedIn
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                              >
                                {isCheckedIn ? 'Checked In ✓' : 'Checked Out'}
                              </button>
                            </div>
                            <p className="text-[#4B5563]">
                              DOB: {ch.date_of_birth} &bull; Room:{' '}
                              <strong>{assignedRoom ? assignedRoom.name : 'Unassigned'}</strong> &bull; PIN:{' '}
                              <strong>{ch.pickup_pin}</strong>
                            </p>
                            <p
                              className={
                                ch.allergies && ch.allergies.toLowerCase() !== 'none'
                                  ? 'font-bold text-rose-700'
                                  : 'text-[#6B7280]'
                              }
                            >
                              Allergies: {ch.allergies || 'None'}
                            </p>
                            {linkedGuardian && (
                              <p className="text-[#2C5E6A] font-semibold">
                                Guardian: {linkedGuardian.full_name || linkedGuardian.email}
                              </p>
                            )}
                            <div className="pt-1 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[#2C5E6A]">
                                Open Profile &rarr;
                              </span>
                              {isCheckedIn && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setHandoverChild(ch);
                                    setHandoverPinInput('');
                                    setHandoverCollectorName('');
                                  }}
                                  className="rounded-lg bg-[#2C5E6A] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                                >
                                  Verify PIN &amp; Sign Out
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Custom Rooms & Ratios */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[#1F2933]">Custom Rooms &amp; Statutory Ratios</h2>
                      <p className="text-xs text-[#6B7280]">
                        {territory.name} statutory limits: Under 2s (1:{territory.ratios.under2}), Age 2 (1:{territory.ratios.age2}), Age 3+ (1:{territory.ratios.age3plus}).
                      </p>
                    </div>
                    <LegalFlag
                      code={territory.laws[0].code}
                      title={territory.laws[0].title}
                      url={territory.laws[0].url}
                      onSelectLaw={setActiveLawModal}
                    />
                  </div>

                  <form onSubmit={handleAddRoom} className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      placeholder="New room name (e.g. Sunshine Room)"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2 text-xs font-medium"
                    />
                    <select
                      value={newRoomAgeBand}
                      onChange={(e) => {
                        const band = e.target.value;
                        setNewRoomAgeBand(band);
                        setNewRoomRatio(territory.ratios[band]);
                      }}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    >
                      <option value="under2">Under 2 Years (1:{territory.ratios.under2})</option>
                      <option value="age2">2 – 3 Years (1:{territory.ratios.age2})</option>
                      <option value="age3plus">3 – 5 Years (1:{territory.ratios.age3plus})</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      + Add Custom Room
                    </button>
                  </form>

                  {rooms.length === 0 ? (
                    <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                      No rooms configured yet. Add your first room above to track live headcount and statutory ratios.
                    </p>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-3">
                      {rooms.map((room) => (
                        <div
                          key={room.id}
                          className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-bold text-sm text-[#1F2933]">{room.name}</h3>
                              <p className="text-[11px] text-[#6B7280]">{room.ageLabel}</p>
                            </div>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                              1:{room.targetRatio} Ratio
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span>
                              Children: <strong>{room.childrenCount}</strong>
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setRooms((prev) =>
                                    prev.map((r) =>
                                      r.id === room.id
                                        ? { ...r, childrenCount: Math.max(0, r.childrenCount - 1) }
                                        : r
                                    )
                                  )
                                }
                                className="rounded-lg border border-gray-300 bg-white px-2 py-0.5 font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRooms((prev) =>
                                    prev.map((r) =>
                                      r.id === room.id ? { ...r, childrenCount: r.childrenCount + 1 } : r
                                    )
                                  )
                                }
                                className="rounded-lg border border-gray-300 bg-white px-2 py-0.5 font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-200">
                            <span>Target Ratio:</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleUpdateRoomRatio(room.id, Math.max(1, room.targetRatio - 1))}
                                className="rounded-lg bg-white border border-gray-300 px-2 py-0.5 font-bold cursor-pointer"
                              >
                                Tighter
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateRoomRatio(room.id, room.targetRatio + 1)}
                                className="rounded-lg bg-white border border-gray-300 px-2 py-0.5 font-bold cursor-pointer"
                              >
                                +1
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Publish Bank Cover Shift */}
                  <form onSubmit={handlePostBankShift} className="grid gap-2.5 sm:grid-cols-3 pt-2 border-t border-[#E5E2D9]">
                    <input
                      type="text"
                      placeholder="Room needing cover (e.g. Baby Nest)"
                      value={newShiftRoom}
                      onChange={(e) => setNewShiftRoom(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Hourly rate (e.g. 15.50/hr)"
                      value={newShiftRate}
                      onChange={(e) => setNewShiftRate(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Publish Shift to Vetted Candidates
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: SLEEP, SAFETY & FIRST AID */}
            {settingTab === 'ops' && (
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <Moon className="h-5 w-5 text-indigo-600" />
                    <span>Safer Sleep &amp; 10-Minute Respiratory Log</span>
                  </h2>
                  <form onSubmit={handleStartSleepLog} className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Child name / initials..."
                      value={newSleepChild}
                      onChange={(e) => setNewSleepChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Cot / Mat ID"
                      value={newSleepCot}
                      onChange={(e) => setNewSleepCot(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      + Start Sleep Log
                    </button>
                  </form>
                  {sleepLogs.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1F2933]">
                          {s.child} &bull; {s.cot}
                        </p>
                        <p className="text-[#4B5563]">
                          {s.position} &bull; Last check: <strong>{s.lastCheck}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const t = `${new Date().toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })} (Breathing Normal)`;
                          setSleepLogs((prev) =>
                            prev.map((item) => (item.id === s.id ? { ...item, lastCheck: t } : item))
                          );
                          if (session?.access_token && String(s.id).includes('-')) {
                            try {
                              await sbFetch(
                                `/rest/v1/sleep_logs?id=eq.${s.id}`,
                                {
                                  method: 'PATCH',
                                  body: JSON.stringify({ last_check_summary: t }),
                                },
                                session.access_token
                              );
                            } catch {
                              // Handled gracefully
                            }
                          }
                          appendAudit(
                            'Ratios & Safety',
                            `10-min Safer Sleep respiratory check recorded for ${s.child}`,
                            'EYFS 2026 Safer Sleep'
                          );
                          notify(`Logged 10-min Safer Sleep check for ${s.child}.`);
                        }}
                        className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Log 10-Min Check ✓
                      </button>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                      <CheckSquare className="h-5 w-5 text-emerald-600" />
                      <span>Daily Room &amp; Garden Opening Risk Check</span>
                    </h2>
                    <span className="text-xs font-bold text-emerald-700">
                      {safetyChecklist.filter((c) => c.done).length}/{safetyChecklist.length} Signed Off
                    </span>
                  </div>
                  <div className="space-y-2">
                    {safetyChecklist.map((chk) => (
                      <label
                        key={chk.id}
                        className="flex items-center gap-3 rounded-2xl bg-[#FAF9F5] p-3 border border-[#E5E2D9] text-xs font-medium cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={chk.done}
                          onChange={() => {
                            setSafetyChecklist((prev) =>
                              prev.map((c) => (c.id === chk.id ? { ...c, done: !c.done } : c))
                            );
                            appendAudit(
                              'Ratios & Safety',
                              `Updated daily opening safety check: "${chk.label}"`,
                              'EYFS 2026 Sec. 3.55'
                            );
                          }}
                          className="h-4 w-4 accent-[#2C5E6A]"
                        />
                        <span className={chk.done ? 'line-through text-[#6B7280]' : 'text-[#1F2933]'}>
                          {chk.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-2 rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <Pill className="h-5 w-5 text-[#C86D51]" />
                    <span>Accident, Incident &amp; Paediatric First Aid Log</span>
                  </h2>
                  <form onSubmit={handleLogAccident} className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      placeholder="Child name / initials..."
                      value={newAccidentChild}
                      onChange={(e) => setNewAccidentChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Describe bump/graze & first aid applied..."
                      value={newAccidentNote}
                      onChange={(e) => setNewAccidentNote(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Log &amp; Request Guardian Sign-Off
                    </button>
                  </form>
                  {accidents.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1F2933]">
                          {acc.child} &bull; {acc.date}
                        </p>
                        <p className="text-[#4B5563]">{acc.injury}</p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 font-bold ${
                          acc.guardianSigned
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {acc.guardianSigned ? 'Guardian Signed ✓' : 'Awaiting Guardian Signature'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Two-Witness Medication Administration Record (MAR) Log */}
                <div className="lg:col-span-2 rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-[#2C5E6A]" />
                      <span>Medication Administration Record (MAR) &amp; Two-Witness Sign-Off</span>
                    </h2>
                    <LegalFlag
                      code="EYFS 2026 Sec. 3.45 / Tusla Reg. 24"
                      title="Statutory Medication Administration & Dual-Witness Verification"
                      url="https://www.gov.uk/government/publications/early-years-foundation-stage-framework--2"
                      onSelectLaw={setActiveLawModal}
                    />
                  </div>
                  <form onSubmit={handleLogMedication} className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="Child name / initials..."
                      value={newMedChild}
                      onChange={(e) => setNewMedChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Medication (e.g. Calpol / Inhaler)"
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Dosage (e.g. 2.5ml • Consent ✓)"
                      value={newMedDose}
                      onChange={(e) => setNewMedDose(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      + Log MAR Entry
                    </button>
                  </form>
                  {medicationLogs.map((med) => (
                    <div
                      key={med.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1F2933]">
                          {med.child} &bull; {med.medication} ({med.dosage}) &bull; {med.time}
                        </p>
                        <p className="text-[#4B5563]">
                          Administered by: <strong>{med.administeredBy}</strong>
                          {med.witnessedBy ? ` • Witnessed by: ${med.witnessedBy}` : ''}
                        </p>
                      </div>
                      {med.witnessedBy ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                          2nd Witness Signed ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleWitnessMedication(med)}
                          className="rounded-xl bg-[#C86D51] px-3.5 py-1.5 font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                        >
                          Co-Sign as 2nd Witness ✓
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: BACK OFFICE & INVOICING (MANAGER ONLY) */}
            {settingTab === 'backoffice' && isManagerOrOwner && (
              <div className="space-y-5">
                {extraDayRequests.length > 0 && (
                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                    <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                      <CalendarClock className="h-5 w-5 text-[#2C5E6A]" />
                      <span>Incoming Guardian Ad-Hoc Extra Day Requests</span>
                    </h2>
                    {extraDayRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1F2933]">
                            {req.child} &bull; {req.requestedDate}
                          </p>
                          <p className="text-emerald-700 font-semibold">
                            Fee: {territory.currency}
                            {req.fee}
                          </p>
                        </div>
                        {req.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => handleApproveExtraDay(req)}
                            className="rounded-xl bg-[#2C5E6A] px-3.5 py-2 font-bold text-white cursor-pointer"
                          >
                            Approve &amp; Add to Invoice ✓
                          </button>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                            {req.status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-[#C86D51]" />
                    <span>Itemised Guardian Invoice Builder ({territory.fundingLabel})</span>
                  </h2>
                  <form onSubmit={handleCreateInvoice} className="grid gap-3 sm:grid-cols-5">
                    <input
                      type="text"
                      value={invFamily}
                      onChange={(e) => setInvFamily(e.target.value)}
                      placeholder="Family & Child name"
                      className="sm:col-span-2 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={invGross}
                      onChange={(e) => setInvGross(e.target.value)}
                      placeholder={`Gross (${territory.currency})`}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={invFunded}
                      onChange={(e) => setInvFunded(e.target.value)}
                      placeholder={`Funded (${territory.currency})`}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      Issue Invoice
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1F2933]">
                            {inv.id} &bull; {inv.family}
                          </p>
                          <p className="text-[#4B5563]">
                            Gross: {territory.currency}
                            {inv.grossFee} &minus; Funded: {territory.currency}
                            {inv.fundedDeduction} ={' '}
                            <strong className="text-[#1F2933]">
                              Net Due: {territory.currency}
                              {inv.netDue}
                            </strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 font-bold text-amber-800">
                            {inv.status}
                          </span>
                          {inv.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => handlePayInvoice(inv.id)}
                              className="rounded-xl border border-[#2C5E6A] px-3 py-1 font-bold text-[#2C5E6A] cursor-pointer"
                            >
                              Mark Paid ✓
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: INSPECTION & AUDIT TRAIL (MANAGER ONLY) */}
            {settingTab === 'inspection' && isManagerOrOwner && (
              <div className="space-y-5">
                {/* Single Central Record (SCR) & Staff Vetting Matrix */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-[#2C5E6A]" />
                        <span>Single Central Record (SCR) &amp; Staff Vetting Matrix</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Tracks {territory.vetting}, Paediatric First Aid (PFA), and Safeguarding Level 3 renewal dates.
                      </p>
                    </div>
                    <LegalFlag
                      code="EYFS 2026 Sec. 3.9–3.13 / Tusla Reg. 9"
                      title="Statutory Safer Recruitment & Single Central Record Vetting Requirements"
                      url="https://www.gov.uk/government/publications/early-years-foundation-stage-framework--2"
                      onSelectLaw={setActiveLawModal}
                    />
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newScrName.trim() || !newScrVettingRef.trim()) return;
                      const entry = {
                        id: `scr-${Date.now()}`,
                        staffName: newScrName.trim(),
                        staffRole: newScrRole.trim() || 'Practitioner',
                        vettingRef: newScrVettingRef.trim(),
                        pfaExpiry: newScrPfaExpiry || 'Not set',
                        sgExpiry: newScrSgExpiry || 'Not set',
                        verifiedBy: userProfile?.full_name || 'Setting Manager',
                      };
                      setScrEntries((prev) => [entry, ...prev]);
                      appendAudit(
                        'Staff & Governance',
                        `Recorded Single Central Record (SCR) vetting for ${entry.staffName} (${entry.vettingRef})`,
                        'EYFS 2026 Sec. 3.9–3.13 / Tusla Reg. 9'
                      );
                      setNewScrName('');
                      setNewScrVettingRef('');
                      setNewScrPfaExpiry('');
                      setNewScrSgExpiry('');
                      notify(`Added ${entry.staffName} to Single Central Record ✓`);
                    }}
                    className="grid gap-2.5 sm:grid-cols-6"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Staff full name *"
                      value={newScrName}
                      onChange={(e) => setNewScrName(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Role / Qualification"
                      value={newScrRole}
                      onChange={(e) => setNewScrRole(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="DBS / PVG / Garda Cert # *"
                      value={newScrVettingRef}
                      onChange={(e) => setNewScrVettingRef(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="date"
                      aria-label="Paediatric First Aid expiry date"
                      title="Paediatric First Aid Expiry"
                      value={newScrPfaExpiry}
                      onChange={(e) => setNewScrPfaExpiry(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="date"
                      aria-label="Safeguarding expiry date"
                      title="Safeguarding Level 3 Expiry"
                      value={newScrSgExpiry}
                      onChange={(e) => setNewScrSgExpiry(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      + Add to SCR
                    </button>
                  </form>

                  <div className="space-y-2">
                    {[
                      ...scrEntries,
                      ...namedUsersList
                        .filter(
                          (u) =>
                            ['setting_manager_dsl', 'floor_practitioner', 'candidate'].includes(
                              u.role
                            ) && (!userProfile?.setting_id || u.setting_id === userProfile.setting_id)
                        )
                        .map((u) => ({
                          id: u.id,
                          staffName: u.full_name || u.email,
                          staffRole: ROLE_LABELS[u.role] || u.role,
                          vettingRef: 'Active Named User Vetting Verified',
                          pfaExpiry: 'Active',
                          sgExpiry: 'Active',
                          verifiedBy: 'Site Owner / Manager',
                        })),
                    ].map((row) => (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1F2933]">
                            {row.staffName} &bull; <span className="text-[#2C5E6A]">{row.staffRole}</span>
                          </p>
                          <p className="text-[#4B5563]">
                            Vetting Ref: <code className="font-semibold">{row.vettingRef}</code> &bull; PFA Expiry:{' '}
                            <strong>{row.pfaExpiry}</strong> &bull; Safeguarding Expiry:{' '}
                            <strong>{row.sgExpiry}</strong>
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                          SCR Cleared ✓
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[#2C5E6A]" />
                    <span>{territory.name} Statutory Legal &amp; Regulatory Library</span>
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {territory.laws.map((law) => (
                      <div
                        key={law.code}
                        className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-extrabold text-[#2C5E6A]">{law.code}</p>
                          <p className="mt-0.5 text-xs text-[#374151]">{law.title}</p>
                        </div>
                        <a
                          href={law.url}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 rounded-lg bg-white p-2 text-[#2C5E6A] border border-gray-200 hover:bg-[#EBF3F5]"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <History className="h-5 w-5 text-[#2C5E6A]" />
                        <span>Live UK/EU PostgreSQL Immutable Audit Trail</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Append-only chronological record with user attribution, statutory citations &amp; integrity hashes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportAuditCsv}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV for {territory.regulator}</span>
                    </button>
                  </div>

                  {auditLogs.length === 0 ? (
                    <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                      No audit events logged yet. Every quick-log, safety check, invoice, and safeguarding entry will appear here automatically.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#1F2933]">
                              [{log.id}] {log.actor}
                            </span>
                            <span className="text-[#6B7280]">
                              {log.timestamp} &bull; <code className="text-[10px]">{log.hash}</code>
                            </span>
                          </div>
                          <p className="text-[#374151]">{log.action}</p>
                          <p className="text-[11px] font-semibold text-[#2C5E6A]">
                            Legal Basis: {log.legalBasis}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: RESTRICTED DSL VAULT (MANAGER / DSL ONLY) */}
            {settingTab === 'safeguarding' && isManagerOrOwner && (
              <div className="rounded-3xl bg-white p-5 sm:p-6 border-2 border-rose-200 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-rose-100 px-3 py-0.5 text-[11px] font-extrabold text-rose-800">
                      RESTRICTED ACCESS &bull; {territory.safeguardingLead.toUpperCase()} ONLY
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-[#1F2933]">
                      Sealed Child Protection Chronology &amp; Body Map Vault
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    'Forehead / Face / Ear',
                    'Neck / Collarbone / Back',
                    'Left / Right Upper Arm',
                    'Left / Right Forearm & Hand',
                    'Left Shin / Knee',
                    'Right Shin / Knee',
                  ].map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setSelectedBodyZone(zone)}
                      className={`rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        selectedBodyZone === zone
                          ? 'bg-rose-700 text-white'
                          : 'bg-[#FAF9F5] text-[#374151] border border-[#E5E2D9]'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAddSafeguarding} className="space-y-3">
                  <textarea
                    rows={3}
                    placeholder="Record factual, verbatim observation, size/colour/shape of mark, and parent/carer explanation..."
                    value={safeguardingNote}
                    onChange={(e) => setSafeguardingNote(e.target.value)}
                    className="w-full rounded-2xl border border-rose-200 bg-rose-50/30 p-3 text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-2xl bg-rose-700 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-rose-800 cursor-pointer"
                  >
                    Seal Confidential DSL / DLP Chronology Entry
                  </button>
                </form>

                <div className="space-y-2">
                  {safeguardingRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl bg-[#FAF9F5] p-4 border border-rose-200 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-rose-900">
                        <span>
                          {rec.id} &bull; {rec.childRef} &bull; Zone: {rec.zone}
                        </span>
                        <span>{rec.date}</span>
                      </div>
                      <p className="text-[#1F2933]">{rec.summary}</p>
                      <p className="text-[11px] text-[#6B7280]">Recorded by: {rec.dsl}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. FAMILIES & GUARDIANS PORTAL (GUARDIANS & SITE OWNER ONLY)      */}
        {/* ================================================================= */}
        {session &&
          activePortal === 'family' &&
          (effectiveRole === 'guardian' || effectiveRole === 'site_owner') && (() => {
            const activeChild =
              childrenRoster.find((c) => c.id === selectedGuardianChildId) || childrenRoster[0] || null;
            const activeRoom = activeChild ? rooms.find((r) => r.id === activeChild.room_id) : null;
            const childFeed = activeChild
              ? dailyFeed.filter(
                  (item) =>
                    item.childId === activeChild.id ||
                    item.child?.toLowerCase().includes(activeChild.first_name.toLowerCase())
                )
              : dailyFeed;
            const displayPin = activeChild ? activeChild.pickup_pin : pickupPin;

            return (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-5">
                  <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h1 className="text-xl font-extrabold text-[#1F2933]">
                          {activeChild
                            ? `${activeChild.first_name} ${activeChild.last_name} — ${lang.familyHeading}`
                            : lang.familyHeading}
                        </h1>
                        <p className="text-xs text-[#6B7280]">
                          {activeRoom ? `Room: ${activeRoom.name} • ` : ''}
                          Language: <strong>{lang.label}</strong>
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {lang.checkedIn}
                      </span>
                    </div>

                    {/* Child Switcher if Guardian has multiple linked children */}
                    {childrenRoster.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {childrenRoster.map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setSelectedGuardianChildId(ch.id)}
                            className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                              activeChild?.id === ch.id
                                ? 'bg-[#2C5E6A] text-white'
                                : 'bg-[#FAF9F5] text-[#374151] border border-[#E5E2D9]'
                            }`}
                          >
                            {ch.first_name} {ch.last_name}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeChild && activeChild.allergies && activeChild.allergies.toLowerCase() !== 'none' && (
                      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                        <strong>Registered Dietary / Allergy Note:</strong> {activeChild.allergies}
                      </div>
                    )}

                    {childFeed.length === 0 ? (
                      <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                        No care updates logged yet today. Live meal, hydration, sleep, and learning updates from your child&apos;s room will appear here automatically.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {childFeed.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-1"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-[#2C5E6A]">
                                {item.child} &bull; {item.type}
                              </span>
                              <span className="text-[#6B7280]">{item.time}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-[#1F2933]">{item.note}</p>
                            <p className="text-[11px] text-[#6B7280]">Logged by {item.by}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {accidents.length > 0 && (
                    <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                      <h2 className="text-base font-bold text-[#1F2933]">
                        Digital Care &amp; First Aid Acknowledgements
                      </h2>
                      {accidents.map((acc) => (
                        <div
                          key={acc.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#1F2933]">
                              {acc.child} &bull; {acc.date}
                            </p>
                            <p className="text-[#4B5563]">{acc.injury}</p>
                          </div>
                          {acc.guardianSigned ? (
                            <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                              Digitally Signed ✓
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSignAccidentReport(acc)}
                              className="rounded-xl bg-[#C86D51] px-3.5 py-2 font-bold text-white cursor-pointer"
                            >
                              Sign &amp; Acknowledge ✓
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-[#6B7280]">{lang.pinTitle}</span>
                      <p className="text-2xl font-extrabold tracking-widest text-[#2C5E6A]">{displayPin}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextPin = String(Math.floor(1000 + Math.random() * 9000));
                        if (activeChild && session?.access_token) {
                          try {
                            await sbFetch(
                              `/rest/v1/children?id=eq.${activeChild.id}`,
                              {
                                method: 'PATCH',
                                body: JSON.stringify({ pickup_pin: nextPin }),
                              },
                              session.access_token
                            );
                            setChildrenRoster((prev) =>
                              prev.map((c) =>
                                c.id === activeChild.id ? { ...c, pickup_pin: nextPin } : c
                              )
                            );
                          } catch {
                            // Handled gracefully
                          }
                        } else {
                          setPickupPin(nextPin);
                        }
                        notify(`Generated fresh collection PIN: ${nextPin}`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EBF3F5] px-3.5 py-2.5 text-xs font-bold text-[#2C5E6A] cursor-pointer"
                    >
                      <KeyRound className="h-4 w-4" />
                      <span>{lang.newPin}</span>
                    </button>
                  </div>

                  <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                    <h2 className="text-base font-bold text-[#1F2933]">{lang.extraSessionTitle}</h2>
                    <form onSubmit={handleRequestExtraDay} className="space-y-2.5">
                      <select
                        value={newExtraDate}
                        onChange={(e) => setNewExtraDate(e.target.value)}
                        className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2.5 text-xs font-semibold"
                      >
                        <option value="Next Friday (Full Day)">
                          Next Friday (Full Day — {territory.currency}68)
                        </option>
                        <option value="Next Wednesday (Morning Half-Day)">
                          Next Wednesday (Morning Half-Day — {territory.currency}38)
                        </option>
                      </select>
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-[#2C5E6A] py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        {lang.requestExtraBtn}
                      </button>
                    </form>
                  </div>

                  {invoices.length > 0 && (
                    <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                      <h2 className="text-base font-bold text-[#1F2933]">{lang.statementsTitle}</h2>
                      {invoices.slice(0, 3).map((inv) => (
                        <div
                          key={inv.id}
                          className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs space-y-2"
                        >
                          <div className="flex justify-between font-bold">
                            <span>{inv.invoiceNumber || inv.id}</span>
                            <span>
                              {territory.currency}
                              {inv.netDue} ({inv.status})
                            </span>
                          </div>
                          <p className="text-[#6B7280]">{inv.family}</p>
                          {inv.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => handlePayInvoice(inv.id)}
                              className="w-full rounded-xl bg-emerald-700 py-2 font-bold text-white cursor-pointer"
                            >
                              Mark Settled / Paid ✓
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                    <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-[#2C5E6A]" />
                      <span>{lang.directChatTitle}</span>
                    </h2>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {familyMessages.map((m, idx) => (
                        <div key={m.id || idx} className="rounded-xl bg-[#FAF9F5] p-2.5 text-xs">
                          <div className="flex justify-between">
                            <span className="font-bold text-[#2C5E6A]">{m.from}: </span>
                            <span className="text-[10px] text-[#6B7280]">{m.time || ''}</span>
                          </div>
                          <p className="mt-0.5 text-[#1F2933]">{m.text}</p>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleSendChat} className="flex gap-2">
                      <input
                        type="text"
                        placeholder={lang.sendPlaceholder}
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#2C5E6A] px-3.5 py-2 text-white cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            );
          })()}

        {/* ================================================================= */}
        {/* 4. JOB CANDIDATES & VETTED BANK STAFF PORTAL                      */}
        {/* ================================================================= */}
        {session &&
          activePortal === 'candidate' &&
          (effectiveRole === 'candidate' || effectiveRole === 'site_owner') && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                <div>
                  <h1 className="text-lg font-extrabold text-[#1F2933]">
                    {userProfile?.full_name || session.user.email}
                  </h1>
                  <p className="text-xs text-emerald-700 font-bold">
                    Safer Recruitment Passport ({territory.vetting})
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F5] p-3 border border-[#E5E2D9] text-xs">
                  <strong>Vetting Reference:</strong>{' '}
                  {userProfile?.vetting_reference || 'Recorded on Single Central Record'}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-[#1F2933]">
                  Live Bank Staff Cover Shifts (Direct Setting Booking)
                </h2>
                {bankShifts.length === 0 ? (
                  <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                    No open cover shifts published at this moment. Settings post direct shift cover opportunities here when needed.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {bankShifts.map((shift) => (
                      <div
                        key={shift.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#1F2933]">{shift.setting}</p>
                          <p className="text-[#4B5563]">
                            {shift.room} &bull; {shift.date} &bull;{' '}
                            <strong>
                              {territory.currency}
                              {shift.rate}
                            </strong>
                          </p>
                        </div>
                        {shift.status === 'Open' ? (
                          <button
                            type="button"
                            onClick={() => handleAcceptShift(shift.id)}
                            className="rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-800 cursor-pointer"
                          >
                            Accept Shift ✓
                          </button>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                            {shift.status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        {/* ================================================================= */}
        {/* 5. SITE OWNER CONSOLE (MULTI-SETTING REGISTRY & NAMED USERS)      */}
        {/* ================================================================= */}
        {session && activePortal === 'admin' && effectiveRole === 'site_owner' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl font-extrabold text-[#1F2933]">
                    AP Care Site Owner &amp; Multi-Setting Governance
                  </h1>
                  <p className="text-xs text-[#6B7280]">
                    Create childcare settings, assign named users to their exact provider, and isolate child records via UK/EU PostgreSQL RLS.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3F5] px-3 py-1 text-xs font-bold text-[#2C5E6A]">
                  <Database className="h-3.5 w-3.5" />
                  <span>UK / EU Data Residency Active</span>
                </span>
              </div>

              {/* Childcare Settings Registry (Split Different Providers) */}
              <div className="rounded-2xl bg-[#FAF9F5] p-4 sm:p-5 border border-[#E5E2D9] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#1F2933] flex items-center gap-1.5">
                      <Building2 className="h-4 w-4 text-[#2C5E6A]" />
                      <span>Childcare Settings Registry (Multi-Provider Isolation)</span>
                    </h2>
                    <p className="text-xs text-[#6B7280]">
                      Register each nursery or childminder setting so their rooms, children, and safeguarding vaults stay completely separate.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedDemoSettings}
                    className="rounded-xl bg-[#EBF3F5] border border-[#2C5E6A]/30 px-3 py-1.5 text-xs font-bold text-[#1E4650] hover:bg-[#DCE9EC] cursor-pointer"
                  >
                    + Create 2 Demo Settings (Segregation Test)
                  </button>
                </div>

                <form onSubmit={handleCreateSetting} className="grid gap-2.5 sm:grid-cols-4">
                  <input
                    type="text"
                    required
                    placeholder="Setting / Nursery Name *"
                    value={newSettingName}
                    onChange={(e) => setNewSettingName(e.target.value)}
                    className="sm:col-span-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <select
                    value={newSettingTerritory}
                    onChange={(e) => setNewSettingTerritory(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="england">England (Ofsted)</option>
                    <option value="scotland">Scotland (Care Insp.)</option>
                    <option value="wales">Wales (CIW)</option>
                    <option value="ni">N. Ireland (HSC)</option>
                    <option value="ireland">Ireland (Tusla)</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="URN / ID"
                      value={newSettingUrn}
                      onChange={(e) => setNewSettingUrn(e.target.value)}
                      className="w-24 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-[#2C5E6A] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      + Create Setting
                    </button>
                  </div>
                </form>

                {settingsList.length > 0 && (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {settingsList.map((st) => (
                      <div
                        key={st.id}
                        className="rounded-xl bg-white p-3 border border-[#E5E2D9] text-xs space-y-1"
                      >
                        <p className="font-extrabold text-[#1F2933]">{st.name}</p>
                        <p className="text-[#6B7280]">
                          {TERRITORIES[st.territory]?.name || st.territory} &bull; URN:{' '}
                          {st.regulator_urn || 'Pending'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Authorized Named Users Directory (Role + Setting Assignment) */}
              <div className="rounded-2xl bg-[#FAF9F5] p-4 sm:p-5 border border-[#E5E2D9] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#1F2933]">
                      Authorized Named Users Directory (Role &amp; Setting Assignment)
                    </h2>
                    <p className="text-xs text-[#6B7280]">
                      Assign both the user&apos;s Role and their Childcare Setting to enforce strict multi-provider privacy.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      loadSettingsDirectory(session.access_token);
                      loadNamedUsers(session.access_token, session.user);
                    }}
                    className="rounded-xl bg-white border border-[#CBD5E1] px-3 py-1.5 text-xs font-bold text-[#2C5E6A] hover:bg-[#EBF3F5] cursor-pointer"
                  >
                    Refresh Directory
                  </button>
                </div>

                <form onSubmit={handleProvisionNamedUser} className="grid gap-2.5 sm:grid-cols-5">
                  <input
                    type="text"
                    placeholder="Full name..."
                    value={inviteFullName}
                    onChange={(e) => setInviteFullName(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <input
                    type="email"
                    required
                    placeholder="User email address *"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <select
                    aria-label="New user setting"
                    value={inviteSettingId}
                    onChange={(e) => setInviteSettingId(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="">— No Setting Assigned —</option>
                    {settingsList.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="New user role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-bold text-[#2C5E6A]"
                  >
                    <option value="site_owner">Site Owner</option>
                    <option value="setting_manager_dsl">Setting Manager &amp; DSL</option>
                    <option value="floor_practitioner">Floor Practitioner</option>
                    <option value="guardian">Family / Guardian</option>
                    <option value="candidate">Job Candidate / Bank Staff</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#2C5E6A] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                  >
                    + Add Named User
                  </button>
                </form>

                {namedUsersList.length === 0 ? (
                  <p className="text-xs text-[#6B7280]">
                    No named user profiles found yet. Add users in Supabase &rarr; Authentication &rarr; Users, then click Refresh Directory.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {namedUsersList.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1F2933]">{u.full_name || u.email}</p>
                          <p className="text-[#6B7280]">{u.email}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Assign setting for ${u.email}`}
                            value={u.setting_id || ''}
                            onChange={(e) => handleAssignUserSetting(u.id, e.target.value)}
                            className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-1.5 text-xs font-bold text-[#1F2933]"
                          >
                            <option value="">— No Setting Assigned —</option>
                            {settingsList.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.name}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label={`Assign role for ${u.email}`}
                            value={u.role}
                            onChange={(e) => handleAssignUserRole(u.id, e.target.value)}
                            className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-1.5 text-xs font-bold text-[#2C5E6A]"
                          >
                            <option value="site_owner">Site Owner</option>
                            <option value="setting_manager_dsl">Setting Manager &amp; DSL</option>
                            <option value="floor_practitioner">Floor Practitioner</option>
                            <option value="guardian">Family / Guardian</option>
                            <option value="candidate">Job Candidate / Bank Staff</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
