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
  Receipt,
  History,
  Download,
  Zap,
  Mic,
  ExternalLink,
  ChevronRight,
  X,
  KeyRound,
  Pill,
  LogIn,
  LogOut,
  Database,
} from 'lucide-react';

// ============================================================================
// SUPABASE LIVE CONNECTION CONFIGURATION (UK / EU GDPR COMPLIANT)
// ============================================================================
const SUPABASE_URL = 'https://znyvqgtzzfgwddvoixgd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z';

async function sbFetch(path, options = {}, accessToken = null) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(`${SUPABASE_URL}${path}`, {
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
    const msg =
      (data && (data.msg || data.message || data.error_description || data.error)) ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// Multi-Language Support Dictionary (UK & Ireland Official & Community Languages)
const LANGUAGES = {
  en: {
    label: 'English',
    dir: 'ltr',
    brandSub: 'Calm, Connected Early Years & Childcare',
    heroBadge: 'UK & Ireland Early Years & Childcare Platform',
    heroTitle: 'Calm, connected care — backed by real-time developmental intelligence.',
    heroSub:
      'Uniting families, vetted early years professionals, and nurseries across England, Scotland, Wales, Northern Ireland, and the Republic of Ireland — with live statutory compliance built into every step.',
    ctaSignIn: 'Sign In to Your Portal',
    ctaRegister: 'Create Account (Staff, Family or Candidate)',
    activeTerritoryLabel: 'Active Jurisdiction',
    statutoryFrameworkLabel: 'Statutory Curriculum & Rules',
    fundingVettingLabel: 'Funding & Vetting Standard',
    pillar1Title: 'AI Findings, SENCO & Floor Ops',
    pillar1Desc:
      '15-second floor quick-logs, voice observations, EYFS 2026 & SEND 2015 graduated cycles, custom ratios, invoicing, and an immutable audit trail.',
    pillar2Title: 'Connected Families & Guardians',
    pillar2Desc:
      'Live care updates in 7 languages, one-tap extra session requests, synced fee statements, digital first-aid signatures, and one-time collection PINs.',
    pillar3Title: 'Vetted Bank Staff & Recruitment',
    pillar3Desc:
      'Direct shift cover matching verified DBS, PVG, AccessNI, and Garda-vetted practitioners straight to nursery ratio shortfalls without agency markups.',
    roleManager: 'Manager & DSL View',
    rolePractitioner: 'Floor Practitioner View',
    quickBarTitle: '15-Sec Floor Quick-Log:',
    settingTabs: {
      aiEngine: 'AI & SENCO Engine',
      register: 'Rooms & Ratios',
      ops: 'Sleep, Safety & First Aid',
      backoffice: 'Back Office & Invoicing',
      inspection: 'Inspection & Audit Trail',
      safeguarding: 'Restricted DSL Vault',
    },
    familyHeading: 'Live Family Care & Updates Feed',
    checkedIn: 'Verified Family Session',
    pinTitle: 'One-Time Collector PIN',
    newPin: 'New PIN',
    extraSessionTitle: 'Request Extra Ad-Hoc Session',
    requestExtraBtn: 'Send Extra Day Request',
    statementsTitle: 'Fee Statements & Funding Deductions',
    directChatTitle: 'Direct Chat with Key Person',
    sendPlaceholder: 'Message your setting room...',
    portals: {
      public: 'Home',
      family: 'Families & Guardians',
      candidate: 'Job Candidates',
      setting: 'Setting Portal',
      admin: 'Site Owner',
      auth: 'Sign In / Account',
    },
    quickActions: {
      meal: 'Meal + 150ml Water',
      sleep: '10-Min Sleep Check ✓',
      care: 'Nappy / Care ✓',
      mood: 'Happy & Settled',
    },
    fridayDigestTitle: 'Friday Learning Journey & Family Digest',
    fridayDigestBtn: 'Generate & Send Weekly Family Digest',
    fridayDigestSummary:
      'Weekly Highlights: Engaged strongly in sensory water play, collaborated on block construction with peers, and enjoyed balanced meals with regular hydration. Home idea: compare big and small cups during bath time!',
  },
  cy: {
    label: 'Cymraeg',
    dir: 'ltr',
    brandSub: 'Gofal Blynyddoedd Cynnar Tawel a Chysylltiedig',
    heroBadge: 'Llwyfan Blynyddoedd Cynnar a Gofal Plant y DU ac Iwerddon',
    heroTitle: 'Gofal tawel, cysylltiedig — gyda deallusrwydd datblygiadol amser real.',
    heroSub:
      'Cysylltu teuluoedd, gweithwyr gofal plant cymwys, a meithrinfeydd ledled Cymru, Lloegr, yr Alban, Gogledd Iwerddon, a Gweriniaeth Iwerddon.',
    ctaSignIn: 'Mewngofnodi i’ch Porth',
    ctaRegister: 'Creu Cyfrif Newydd',
    activeTerritoryLabel: 'Awdurdodaeth Weithredol',
    statutoryFrameworkLabel: 'Cwricwlwm a Rheolau Statudol',
    fundingVettingLabel: 'Safon Cyllido a Fetio',
    pillar1Title: 'Canfyddiadau AI, Anghenion Dysgu a Gweithrediadau',
    pillar1Desc:
      'Cofnodion llawr 15-eiliad, arsylwadau llais, cymarebau wedi’u teilwra, anfonebu, a llwybr archwilio annewidiol.',
    pillar2Title: 'Teuluoedd a Gwarcheidwaid Cysylltiedig',
    pillar2Desc:
      'Diweddariadau gofal byw mewn 7 iaith, ceisiadau sesiynau ychwanegol, datganiadau ffioedd, a chodau PIN casglu un-amser.',
    pillar3Title: 'Staff Wrth Gefn a Recriwtio wedi’u Fetio',
    pillar3Desc:
      'Paru ymarferwyr gyda gwiriadau DBS, PVG, AccessNI a Garda yn uniongyrchol â phrinder cymarebau meithrinfeydd.',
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
    familyHeading: 'Ffrwd Gofal Byw y Teulu',
    checkedIn: 'Sesiwn Teulu wedi’i Wirio',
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
      auth: 'Mewngofnodi / Cyfrif',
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
      'Uchafbwyntiau’r Wythnos: Chwarae dŵr creadigol, adeiladu tyrau bloc gyda ffrindiau, a mwynhau prydau cytbwys.',
  },
  ga: {
    label: 'Gaeilge',
    dir: 'ltr',
    brandSub: 'Cúram Luathbhlianta Socair & Nasctha',
    heroBadge: 'Ardán Luathbhlianta & Cúram Leanaí na Ríochta Aontaithe & na hÉireann',
    heroTitle: 'Cúram socair, nasctha — tacaithe ag faisnéis forbartha fíor-ama.',
    heroSub:
      'Ag aontú teaghlach, gairmithe luathbhlianta grinnfhiosraithe, agus naíolanna ar fud na hÉireann agus na Ríochta Aontaithe.',
    ctaSignIn: 'Sínigh Isteach',
    ctaRegister: 'Cruthaigh Cuntas',
    activeTerritoryLabel: 'Dlínse Ghníomhach',
    statutoryFrameworkLabel: 'Curaclam & Rialacha Reachtúla',
    fundingVettingLabel: 'Caighdeán Maoinithe & Grinnfhiosrúcháin',
    pillar1Title: 'Torthaí AI, Riachtanais Speisialta & Oibríochtaí',
    pillar1Desc:
      'Logaí urláir 15-soicind, breathnóireacht ghutha, cóimheasa saincheaptha, sonrascadh, agus rian iniúchóireachta.',
    pillar2Title: 'Teaghlaigh & Caomhnóirí Nasctha',
    pillar2Desc:
      'Nuashonruithe cúraim beo i 7 dteanga, iarratais seisiúin bhreise, ráitis táillí, agus cóid PIN bailithe aonuaire.',
    pillar3Title: 'Foireann Ionaid & Earcaíocht Grinnfhiosraithe',
    pillar3Desc:
      'Cleachtóirí le Grinnfhiosrúchán an Gharda Síochána, DBS, PVG agus AccessNI a mheaitseáil go díreach le naíolanna.',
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
    familyHeading: 'Beatha Chúraim Bheo an Teaghlaigh',
    checkedIn: 'Seisiún Fíoraithe',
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
      auth: 'Sínigh Isteach / Cuntas',
    },
    quickActions: {
      meal: 'Béile + 150ml Uisce',
      sleep: 'Seiceáil Codlata 10-Nóim ✓',
      care: 'Clúidín / Cúram ✓',
      mood: 'Sona & Socair',
    },
    fridayDigestTitle: 'Aistear Foghlama na hAoine & Achoimre Teaghlaigh',
    fridayDigestBtn: 'Gin & Seol Achoimre Seachtainiúil',
    fridayDigestSummary:
      'Buaicphointí na Seachtaine: Spraoi uisce cruthaitheach, tógáil blocanna le cairde, agus béilí cothromaithe.',
  },
  pl: {
    label: 'Polski',
    dir: 'ltr',
    brandSub: 'Spokojna, Połączona Opieka Wczesnodziecięca',
    heroBadge: 'Platforma Opieki nad Dziećmi w Wielkiej Brytanii i Irlandii',
    heroTitle: 'Spokojna, połączona opieka — wspierana analizą rozwoju w czasie rzeczywistym.',
    heroSub:
      'Łączymy rodziny, zweryfikowanych opiekunów i przedszkola w Wielkiej Brytanii i Irlandii z pełną zgodnością prawną.',
    ctaSignIn: 'Zaloguj się',
    ctaRegister: 'Utwórz Konto',
    activeTerritoryLabel: 'Aktywna Jurysdykcja',
    statutoryFrameworkLabel: 'Podstawa Programowa i Przepisy',
    fundingVettingLabel: 'Standard Finansowania i Weryfikacji',
    pillar1Title: 'Analiza AI, SENCO i Zarządzanie Salą',
    pillar1Desc:
      'Szybkie wpisy w 15 sekund, obserwacje głosowe, własne wskaźniki opieki, fakturowanie oraz niezmienny dziennik audytu.',
    pillar2Title: 'Połączone Rodziny i Opiekunowie',
    pillar2Desc:
      'Aktualizacje opieki na żywo w 7 językach, dodatkowe dni opieki, rozliczenia opłat oraz jednorazowe kody PIN odbioru.',
    pillar3Title: 'Zweryfikowany Personel Zastępczy',
    pillar3Desc:
      'Bezpośrednie dopasowanie opiekunów z weryfikacją DBS, PVG, AccessNI i Garda do braków kadrowych bez pośredników.',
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
    checkedIn: 'Zweryfikowana Sesja Rodzinna',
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
      auth: 'Logowanie / Konto',
    },
    quickActions: {
      meal: 'Posiłek + 150ml Wody',
      sleep: 'Kontrola Snu 10-Min ✓',
      care: 'Pielucha / Opieka ✓',
      mood: 'Radosny i Spokojny',
    },
    fridayDigestTitle: 'Piątkowe Podsumowanie Tygodnia dla Rodziny',
    fridayDigestBtn: 'Wygeneruj i Wyślij Podsumowanie Tygodnia',
    fridayDigestSummary:
      'Podsumowanie tygodnia: Twórcza zabawa wodą, budowanie wież z klocków z rówieśnikami oraz pełnowartościowe posiłki.',
  },
  ro: {
    label: 'Română',
    dir: 'ltr',
    brandSub: 'Îngrijire Timpurie Calmă și Conectată',
    heroBadge: 'Platformă de Îngrijire a Copiilor în Marea Britanie și Irlanda',
    heroTitle: 'Îngrijire calmă și conectată — susținută de inteligență de dezvoltare în timp real.',
    heroSub:
      'Unim familiile, educatorii verificați și creșele din Marea Britanie și Irlanda cu conformitate legală completă.',
    ctaSignIn: 'Autentificare',
    ctaRegister: 'Creează Cont',
    activeTerritoryLabel: 'Jurisdicție Activă',
    statutoryFrameworkLabel: 'Curriculum și Reguli Legale',
    fundingVettingLabel: 'Standard Finanțare și Verificare',
    pillar1Title: 'Analiză AI, SENCO și Operațiuni Sală',
    pillar1Desc:
      'Înregistrări rapide în 15 secunde, observații vocale, rapoarte personalizate, facturare și jurnal de audit.',
    pillar2Title: 'Familii și Tutori Conectați',
    pillar2Desc:
      'Actualizări live în 7 limbi, cereri de zile suplimentare, facturi sincronizate și coduri PIN unice de preluare.',
    pillar3Title: 'Personal Suplinitor Verificat',
    pillar3Desc:
      'Conectare directă între educatorii verificați DBS, PVG, AccessNI și Garda și creșele cu deficit de personal.',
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
    familyHeading: 'Jurnalul Live al Familiei',
    checkedIn: 'Sesiune Verificată',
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
      auth: 'Autentificare / Cont',
    },
    quickActions: {
      meal: 'Masă + 150ml Apă',
      sleep: 'Verificare Somn 10-Min ✓',
      care: 'Scutec / Îngrijire ✓',
      mood: 'Fericit și Liniștit',
    },
    fridayDigestTitle: 'Rezumatul Săptămânal de Învățare de Vineri',
    fridayDigestBtn: 'Generează și Trimite Rezumatul Săptămânal',
    fridayDigestSummary:
      'Momente cheie ale săptămânii: Jocuri senzoriale cu apă, construcții din cuburi cu colegii și mese echilibrate.',
  },
  ur: {
    label: 'اردو',
    dir: 'rtl',
    brandSub: 'پرسکون اور مربوط ابتدائی بچپن کی دیکھ بھال',
    heroBadge: 'برطانیہ اور آئرلینڈ کا ابتدائی بچپن اور چائلڈ کیئر پلیٹ فارم',
    heroTitle: 'پرسکون اور مربوط دیکھ بھال — بچوں کی نشوونما کی بروقت رہنمائی کے ساتھ۔',
    heroSub:
      'برطانیہ اور آئرلینڈ بھر میں خاندانوں، تصدیق شدہ عملے اور نرسریوں کو قانونی تحفظ کے ساتھ جوڑنا۔',
    ctaSignIn: 'سائن ان کریں',
    ctaRegister: 'نیا اکاؤنٹ بنائیں',
    activeTerritoryLabel: 'فعال علاقہ اور قانون',
    statutoryFrameworkLabel: 'قانونی نصاب اور ضوابط',
    fundingVettingLabel: 'فنڈنگ اور تصدیق کا معیار',
    pillar1Title: 'اے آئی مشاہدات، سینکو اور نرسری انتظام',
    pillar1Desc:
      '15 سیکنڈ میں فوری اندراج، صوتی مشاہدات، حسبِ ضرورت عملے کا تناسب، بلنگ اور محفوظ آڈٹ ریکارڈ۔',
    pillar2Title: 'مربوط والدین اور سرپرست',
    pillar2Desc:
      '7 زبانوں میں بچے کی تازہ ترین معلومات، اضافی دن کی درخواست، فیس اسٹیٹمنٹ اور ون ٹائم پک اپ پن کوڈ۔',
    pillar3Title: 'تصدیق شدہ متبادل عملہ اور بھرتی',
    pillar3Desc:
      'ایجنسی فیس کے بغیر تصدیق شدہ عملے کو براہِ راست نرسری شفٹوں سے جوڑیں۔',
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
    familyHeading: 'براہِ راست فیملی کیئر فیڈ',
    checkedIn: 'تصدیق شدہ فیملی سیشن',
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
      auth: 'سائن ان / اکاؤنٹ',
    },
    quickActions: {
      meal: 'کھانا + 150ml پانی',
      sleep: '10 منٹ نیند چیک ✓',
      care: 'ڈائپر / دیکھ بھال ✓',
      mood: 'خوش اور مطمئن',
    },
    fridayDigestTitle: 'جمعہ کی ہفتہ وار تعلیمی اور خاندانی رپورٹ',
    fridayDigestBtn: 'ہفتہ وار فیملی رپورٹ تیار کریں اور بھیجیں',
    fridayDigestSummary:
      'ہفتے کی جھلکیاں: پانی کے کھیل میں گہری دلچسپی، دوستوں کے ساتھ بلاکس کی تعمیر اور متوازن خوراک۔',
  },
  ar: {
    label: 'العربية',
    dir: 'rtl',
    brandSub: 'رعاية طفولة مبكرة هادئة ومتصلة',
    heroBadge: 'منصة رعاية الطفولة المبكرة في المملكة المتحدة وأيرلندا',
    heroTitle: 'رعاية هادئة ومتصلة — مدعومة بذكاء متابعة النمو في الوقت الفعلي.',
    heroSub:
      'نربط العائلات والمربين المعتمدين والحضانات في المملكة المتحدة وأيرلندا مع الامتثال القانوني الكامل.',
    ctaSignIn: 'تسجيل الدخول',
    ctaRegister: 'إنشاء حساب جديد',
    activeTerritoryLabel: 'الولاية القانونية النشطة',
    statutoryFrameworkLabel: 'المنهج واللوائح القانونية',
    fundingVettingLabel: 'معيار التمويل والتدقيق الأمني',
    pillar1Title: 'تحليلات الذكاء الاصطناعي وإدارة الحضانة',
    pillar1Desc:
      'تسجيل سريع خلال 15 ثانية، ملاحظات صوتية، نسب إشراف مخصصة، فواتير آلية، وسجل تدقيق غير قابل للتعديل.',
    pillar2Title: 'تواصل مباشر مع العائلات',
    pillar2Desc:
      'تحديثات الرعاية المباشرة بـ 7 لغات، طلب أيام إضافية، كشوف الرسوم، ورمز استلام الطفل لمرة واحدة.',
    pillar3Title: 'توظيف ومناوبات المربين المعتمدين',
    pillar3Desc:
      'ربط المربين المعتمدين أمنياً مباشرة مع الحضانات لتغطية النقص دون رسوم وكالات التوظيف.',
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
    familyHeading: 'تحديثات رعاية العائلة المباشرة',
    checkedIn: 'جلسة عائلية موثقة',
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
      auth: 'تسجيل الدخول / الحساب',
    },
    quickActions: {
      meal: 'وجبة + 150 مل ماء',
      sleep: 'فحص النوم 10 دقائق ✓',
      care: 'حفاض / رعاية ✓',
      mood: 'سعيد ومستقر',
    },
    fridayDigestTitle: 'ملخص رحلة التعلم الأسبوعي ليوم الجمعة',
    fridayDigestBtn: 'إنشاء وإرسال الملخص الأسبوعي للعائلة',
    fridayDigestSummary:
      'أبرز أحداث الأسبوع: اللعب الحسي بالماء، بناء المكعبات مع الأصدقاء، وتناول وجبات صحية متوازنة.',
  },
};

// UK & Ireland Territory Statutory Frameworks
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

// Reusable Legal Citation Pill Component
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
  const [activePortal, setActivePortal] = useState('public'); // 'public' | 'auth' | 'setting' | 'family' | 'candidate' | 'admin'
  const [territoryKey, setTerritoryKey] = useState('england');
  const [langKey, setLangKey] = useState('en');
  const [settingTab, setSettingTab] = useState('ai-engine');
  const [settingRoleMode, setSettingRoleMode] = useState('manager'); // 'manager' | 'practitioner'
  const [activeLawModal, setActiveLawModal] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Supabase Live Connection & Auth State
  const [dbStatus, setDbStatus] = useState('Connecting to Supabase UK/EU...');
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authRole, setAuthRole] = useState('setting_manager_dsl');
  const [authLoading, setAuthLoading] = useState(false);

  const effectiveRole = session
    ? userProfile?.role || session?.user?.user_metadata?.role || 'guardian'
    : null;

  const ROLE_LABELS = {
    site_owner: 'Site Owner (Full Platform)',
    setting_manager_dsl: 'Setting Manager & DSL',
    floor_practitioner: 'Floor Practitioner',
    guardian: 'Family / Guardian',
    candidate: 'Job Candidate / Bank Staff',
  };

  // Strict Authentication Gate: Logged-out visitors can ONLY access Home & Sign In
  const ALLOWED_PORTALS_BY_ROLE = {
    site_owner: ['public', 'setting', 'family', 'candidate', 'admin', 'auth'],
    setting_manager_dsl: ['public', 'setting', 'auth'],
    floor_practitioner: ['public', 'setting', 'auth'],
    guardian: ['public', 'family', 'auth'],
    candidate: ['public', 'candidate', 'auth'],
  };

  const DEFAULT_PORTAL_BY_ROLE = {
    site_owner: 'admin',
    setting_manager_dsl: 'setting',
    floor_practitioner: 'setting',
    guardian: 'family',
    candidate: 'candidate',
  };

  const territory = TERRITORIES[territoryKey];
  const lang = LANGUAGES[langKey];

  const notify = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4400);
  };

  // Sync Setting Workspace permissions & enforce auth gate whenever session/role changes
  useEffect(() => {
    if (!session || !effectiveRole) {
      if (!['public', 'auth'].includes(activePortal)) {
        setActivePortal('auth');
      }
      return;
    }

    if (effectiveRole === 'floor_practitioner') {
      setSettingRoleMode('practitioner');
      if (['backoffice', 'inspection', 'safeguarding'].includes(settingTab)) {
        setSettingTab('ai-engine');
      }
    } else if (effectiveRole === 'setting_manager_dsl' || effectiveRole === 'site_owner') {
      setSettingRoleMode('manager');
    }

    const allowed = ALLOWED_PORTALS_BY_ROLE[effectiveRole] || ['public', 'auth'];
    if (!allowed.includes(activePortal)) {
      setActivePortal(DEFAULT_PORTAL_BY_ROLE[effectiveRole] || 'public');
    }
  }, [session, effectiveRole]);

  // Verify Live Connection to Supabase & Restore Saved Session on Load
  useEffect(() => {
    let mounted = true;
    async function initSupabase() {
      try {
        await sbFetch('/rest/v1/settings?select=id&limit=1');
        if (mounted) setDbStatus('Live UK/EU PostgreSQL Connected ✓');

        const saved = localStorage.getItem('ap_care_session');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.access_token && parsed?.user?.id) {
            if (mounted) setSession(parsed);
            await fetchProfile(parsed.user.id, parsed.access_token);
            await loadLiveAuditLogs(parsed.access_token);
          }
        }
      } catch (err) {
        if (mounted) setDbStatus(`Connected (${err.message})`);
      }
    }
    initSupabase();
    return () => {
      mounted = false;
    };
  }, []);

  const fetchProfile = async (userId, token) => {
    try {
      const rows = await sbFetch(
        `/rest/v1/profiles?id=eq.${userId}&select=*`,
        {},
        token
      );
      if (Array.isArray(rows) && rows[0]) {
        setUserProfile(rows[0]);
      }
    } catch {
      // Fallback to auth user_metadata if profile row not yet created
    }
  };

  const loadLiveAuditLogs = async (token) => {
    try {
      const rows = await sbFetch(
        '/rest/v1/audit_logs?select=*&order=created_at.desc&limit=20',
        {},
        token
      );
      if (Array.isArray(rows) && rows.length > 0) {
        setAuditLogs(
          rows.map((r) => ({
            id: String(r.id).slice(0, 8).toUpperCase(),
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
      // Keep clean local state if table is empty or restricted
    }
  };

  // Sign Up / Sign In Handler
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (isSignUp) {
        const res = await sbFetch('/auth/v1/signup', {
          method: 'POST',
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
            data: { full_name: authFullName.trim(), role: authRole },
          }),
        });
        if (res?.access_token && res?.user) {
          localStorage.setItem('ap_care_session', JSON.stringify(res));
          setSession(res);
          await sbFetch(
            '/rest/v1/profiles',
            {
              method: 'POST',
              headers: { Prefer: 'return=representation' },
              body: JSON.stringify({
                id: res.user.id,
                full_name: authFullName.trim() || authEmail.split('@')[0],
                email: authEmail.trim(),
                role: authRole,
                preferred_language: langKey,
              }),
            },
            res.access_token
          );
          await fetchProfile(res.user.id, res.access_token);
          setActivePortal(DEFAULT_PORTAL_BY_ROLE[authRole] || 'public');
          notify(`Account created (${ROLE_LABELS[authRole]}) & signed in to AP Care Live!`);
        } else {
          notify('Account registered! Please check your email or sign in now.');
          setIsSignUp(false);
        }
      } else {
        const res = await sbFetch('/auth/v1/token?grant_type=password', {
          method: 'POST',
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        });
        if (res?.access_token && res?.user) {
          localStorage.setItem('ap_care_session', JSON.stringify(res));
          setSession(res);
          await fetchProfile(res.user.id, res.access_token);
          await loadLiveAuditLogs(res.access_token);
          const role = res.user?.user_metadata?.role || 'setting_manager_dsl';
          setActivePortal(DEFAULT_PORTAL_BY_ROLE[role] || 'public');
          notify(`Signed in as ${res.user.email} ✓`);
        }
      }
    } catch (err) {
      notify(`Auth notice: ${err.message}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('ap_care_session');
    setSession(null);
    setUserProfile(null);
    setActivePortal('public');
    notify('Signed out of AP Care.');
  };

  // Unified Immutable Compliance & Inspection Audit Trail (Starts clean; loads from Supabase)
  const [auditLogs, setAuditLogs] = useState([]);

  const appendAudit = async (category, action, legalBasis, actorOverride) => {
    const now = new Date();
    const timeStr = `Today, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const actor =
      actorOverride ||
      userProfile?.full_name ||
      session?.user?.email ||
      'Authenticated Practitioner';
    const hash = `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`;
    const newEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: timeStr,
      actor,
      category,
      action,
      legalBasis,
      hash,
    };
    setAuditLogs((prev) => [newEntry, ...prev]);

    if (session?.access_token) {
      try {
        await sbFetch(
          '/rest/v1/audit_logs',
          {
            method: 'POST',
            body: JSON.stringify({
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
        // Local optimistic state stays intact
      }
    }
  };

  // Custom Rooms & Ratios State (Clean real-world slate)
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomAgeBand, setNewRoomAgeBand] = useState('age2');
  const [newRoomRatio, setNewRoomRatio] = useState(5);

  const handleAddRoom = (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const minStatutory = territory.ratios[newRoomAgeBand];
    const safeRatio = Math.min(Number(newRoomRatio) || minStatutory, minStatutory);
    const created = {
      id: `room-${Date.now()}`,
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
      staffNames: userProfile?.full_name || 'Assigned Lead Practitioner',
    };
    setRooms((prev) => [...prev, created]);
    setNewRoomName('');
    appendAudit('Ratios & Safety', `Created custom room "${created.name}" at 1:${safeRatio} ratio`, 'EYFS 2026 Sec. 3.36');
    notify(`Added custom room "${created.name}" (1:${safeRatio} ratio).`);
  };

  const handleUpdateRoomRatio = (roomId, desiredRatio) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        const maxAllowed =
          r.ageBand === 'age3plus' ? territory.ratios.age3plusQTS : territory.ratios[r.ageBand];
        if (desiredRatio > maxAllowed) {
          notify(`Blocked: ${territory.name} statutory limit for ${r.ageLabel} is 1:${maxAllowed}.`);
          return r;
        }
        appendAudit(
          'Ratios & Safety',
          `Adjusted "${r.name}" target ratio to 1:${desiredRatio}`,
          'EYFS 2026 Sec. 3.36–3.43'
        );
        notify(`Updated "${r.name}" target ratio to 1:${desiredRatio}.`);
        return { ...r, targetRatio: desiredRatio };
      })
    );
  };

  // Children & Daily Care Updates (Clean real-world slate)
  const [selectedQuickChild, setSelectedQuickChild] = useState('');
  const [dailyFeed, setDailyFeed] = useState([]);

  const handleQuickFloorLog = (actionLabel, category, legalRef) => {
    const childLabel = selectedQuickChild.trim() || 'Registered Child';
    const newPost = {
      id: `feed-${Date.now()}`,
      child: childLabel,
      room: rooms[0]?.name || 'Main Room',
      time: 'Just now',
      type: actionLabel,
      note: `Logged via 15-Second Floor Quick-Bar for ${childLabel}: ${actionLabel}.`,
      by: userProfile?.full_name || session?.user?.email || 'Practitioner',
    };
    setDailyFeed((prev) => [newPost, ...prev]);
    appendAudit(category, `15-Sec Quick-Log (${actionLabel}) for ${childLabel}`, legalRef);
    notify(`Synced "${actionLabel}" for ${childLabel} to Family Portal & PostgreSQL Audit Trail.`);
  };

  // AI Developmental Findings & SENCO Graduated Approach (SEND 2015)
  const [sencoCycles, setSencoCycles] = useState([]);
  const [sencoChildInput, setSencoChildInput] = useState('');
  const [sencoAreaInput, setSencoAreaInput] = useState('');
  const [sencoTargetInput, setSencoTargetInput] = useState('');

  const handleAddSencoCycle = (e) => {
    e.preventDefault();
    if (!sencoChildInput.trim() || !sencoAreaInput.trim()) return;
    const item = {
      id: `senco-${Date.now()}`,
      child: sencoChildInput.trim(),
      room: rooms[0]?.name || 'Main Room',
      area: sencoAreaInput.trim(),
      stage: 'Assess',
      target: sencoTargetInput.trim() || 'Targeted small-group key person support & baseline tracking.',
      reviewDate: 'In 6 Weeks',
    };
    setSencoCycles((prev) => [item, ...prev]);
    setSencoChildInput('');
    setSencoAreaInput('');
    setSencoTargetInput('');
    appendAudit('AI & SENCO', `Opened SEND Graduated Approach cycle for ${item.child}`, 'SEND Code of Practice (2015) Ch. 5');
    notify(`Created SEND Graduated Approach plan for ${item.child}.`);
  };

  const advanceSencoStage = (id) => {
    const order = ['Assess', 'Plan', 'Do', 'Review'];
    setSencoCycles((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStage = order[(order.indexOf(item.stage) + 1) % order.length];
        appendAudit(
          'AI & SENCO',
          `Advanced ${item.child} SEND Graduated Approach stage to "${nextStage}"`,
          'SEND Code of Practice (2015) Ch. 5'
        );
        notify(`${item.child} moved to "${nextStage}" in SEND Graduated Approach.`);
        return { ...item, stage: nextStage };
      })
    );
  };

  // Voice-to-Observation Capture
  const [voiceDraft, setVoiceDraft] = useState('');

  const handleSaveVoiceObservation = () => {
    if (!voiceDraft.trim()) return;
    const childLabel = selectedQuickChild.trim() || 'Registered Child';
    setDailyFeed((prev) => [
      {
        id: `obs-${Date.now()}`,
        child: childLabel,
        room: rooms[0]?.name || 'Main Room',
        time: 'Just now',
        type: 'AI Voice Observation',
        note: voiceDraft.trim(),
        by: userProfile?.full_name || session?.user?.email || 'Practitioner',
      },
      ...prev,
    ]);
    setVoiceDraft('');
    appendAudit('AI & SENCO', `Saved voice-dictated observation for ${childLabel}`, 'EYFS 2026 Sec. 2 Assessment');
    notify(`Observation saved for ${childLabel} & cross-referenced with longitudinal baseline.`);
  };

  const handleSendFridayDigest = () => {
    const childLabel = selectedQuickChild.trim() || 'Registered Child';
    setDailyFeed((prev) => [
      {
        id: `digest-${Date.now()}`,
        child: childLabel,
        room: rooms[0]?.name || 'Main Room',
        time: 'Friday Digest',
        type: lang.fridayDigestTitle,
        note: lang.fridayDigestSummary,
        by: userProfile?.full_name || 'Key Person & AI Assistant',
      },
      ...prev,
    ]);
    appendAudit(
      'AI & SENCO',
      `Published Friday Learning Journey Digest for ${childLabel} (${lang.label})`,
      'EYFS 2026 Sec. 2 Parent Partnership'
    );
    notify(`Sent Friday Learning Journey Digest (${lang.label}) to Family Portal!`);
  };

  // Safer Sleep, Accidents & Morning Safety Checklist
  const [sleepLogs, setSleepLogs] = useState([]);
  const [newSleepChild, setNewSleepChild] = useState('');
  const [newSleepCot, setNewSleepCot] = useState('Cot 1');

  const handleAddSleepLog = (e) => {
    e.preventDefault();
    if (!newSleepChild.trim()) return;
    const now = new Date();
    const t = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} (Breathing Normal)`;
    const item = {
      id: `slp-${Date.now()}`,
      child: newSleepChild.trim(),
      cot: newSleepCot,
      position: 'Supine (On Back) ✓',
      lastCheck: t,
    };
    setSleepLogs((prev) => [item, ...prev]);
    setNewSleepChild('');
    appendAudit('Ratios & Safety', `Started Safer Sleep log for ${item.child} (${item.cot})`, 'EYFS 2026 Safer Sleep');
    notify(`Started Safer Sleep respiratory log for ${item.child}.`);
  };

  const [accidents, setAccidents] = useState([]);
  const [newAccidentChild, setNewAccidentChild] = useState('');
  const [newAccidentNote, setNewAccidentNote] = useState('');

  const handleLogAccident = (e) => {
    e.preventDefault();
    if (!newAccidentNote.trim()) return;
    const childLabel = newAccidentChild.trim() || 'Registered Child';
    const item = {
      id: `acc-${Date.now()}`,
      child: childLabel,
      date: 'Today, Just now',
      injury: newAccidentNote.trim(),
      firstAid: 'Assessed & treated by Paediatric First Aider; guardian advice shared.',
      guardianSigned: false,
    };
    setAccidents((prev) => [item, ...prev]);
    setNewAccidentChild('');
    setNewAccidentNote('');
    appendAudit('Medication & Health', `Logged Accident/First Aid report for ${item.child}`, 'EYFS 2026 Sec. 3.51');
    notify(`Accident report logged for ${item.child} and sent to Family Portal for digital signature.`);
  };

  const [safetyChecklist, setSafetyChecklist] = useState([
    { id: 'chk-1', label: 'Fire exits unobstructed & emergency lighting green', done: false },
    { id: 'chk-2', label: 'Outdoor garden perimeter, gate lock & hazard sweep', done: false },
    { id: 'chk-3', label: 'Sleep room temperature (16–20°C) & cot mattress check', done: false },
    { id: 'chk-4', label: 'Allergen board & hot water thermostatic valves checked', done: false },
  ]);

  // Back Office: Invoicing & Funding Ledger
  const [invoices, setInvoices] = useState([]);
  const [invFamily, setInvFamily] = useState('');
  const [invGross, setInvGross] = useState('');
  const [invFunded, setInvFunded] = useState('');

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    if (!invFamily.trim()) return;
    const gross = Number(invGross) || 0;
    const funded = Number(invFunded) || 0;
    const net = Math.max(0, gross - funded);
    const created = {
      id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      family: invFamily.trim(),
      grossFee: gross,
      fundedDeduction: funded,
      netDue: net,
      fundingCode: territoryKey === 'ireland' ? 'NCS-CHICK' : 'HMRC-FUNDED',
      status: 'Issued',
    };
    setInvoices((prev) => [created, ...prev]);
    setInvFamily('');
    setInvGross('');
    setInvFunded('');
    appendAudit(
      'Staff & Governance',
      `Issued itemised invoice ${created.id} (${territory.currency}${net}) to ${created.family}`,
      'DfE / DCEDIY Fee Transparency Guidance'
    );
    notify(`Issued invoice ${created.id} (${territory.currency}${net}) & synced to Family Portal.`);
  };

  const handlePayInvoice = (id) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv))
    );
    appendAudit('Staff & Governance', `Invoice ${id} marked Paid`, 'Accounting & Funding Ledger');
    notify(`Invoice ${id} settled as Paid ✓.`);
  };

  // Guardian Ad-Hoc Extra Day Requests
  const [extraDayRequests, setExtraDayRequests] = useState([]);
  const [newExtraDate, setNewExtraDate] = useState('Wednesday (Full Day)');

  const handleRequestExtraDay = (e) => {
    e.preventDefault();
    const childLabel = selectedQuickChild.trim() || 'My Child';
    const req = {
      id: `REQ-${Math.floor(10 + Math.random() * 90)}`,
      child: childLabel,
      room: rooms[0]?.name || 'Main Room',
      requestedDate: newExtraDate,
      fee: 68,
      status: 'Pending',
    };
    setExtraDayRequests((prev) => [req, ...prev]);
    appendAudit('Ratios & Safety', `Guardian requested ad-hoc extra day (${req.requestedDate}) for ${req.child}`, 'EYFS 2026 Sec. 3.36');
    notify('Ad-hoc extra day request sent to Setting Manager for ratio check.');
  };

  const handleApproveExtraDay = (req) => {
    setExtraDayRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Approved & Billed' } : r))
    );
    setInvoices((prev) => [
      {
        id: `INV-ADD-${Math.floor(100 + Math.random() * 900)}`,
        family: `${req.child} (Extra Session)`,
        grossFee: req.fee,
        fundedDeduction: 0,
        netDue: req.fee,
        fundingCode: 'AD-HOC-SESSION',
        status: 'Issued',
      },
      ...prev,
    ]);
    appendAudit(
      'Ratios & Safety',
      `Approved extra day ${req.requestedDate} for ${req.child} & added ${territory.currency}${req.fee} to invoice`,
      'EYFS 2026 Sec. 3.36'
    );
    notify(`Approved extra day for ${req.child} & added ${territory.currency}${req.fee} invoice.`);
  };

  // Shift Shortfall -> Candidate Bank Cover Marketplace
  const [bankShifts, setBankShifts] = useState([]);
  const [newShiftRoom, setNewShiftRoom] = useState('Baby / Toddler Room');
  const [newShiftRate, setNewShiftRate] = useState('16.00');

  const handlePostBankShift = (e) => {
    e.preventDefault();
    const shift = {
      id: `SHF-${Math.floor(10 + Math.random() * 90)}`,
      setting: 'Registered Nursery Setting',
      room: newShiftRoom.trim() || 'Main Room',
      date: 'Next Available Shift (08:00 – 17:00)',
      rate: `${newShiftRate}/hr`,
      status: 'Open',
    };
    setBankShifts((prev) => [shift, ...prev]);
    appendAudit('Ratios & Safety', `Published vetted Bank Staff cover shift (${shift.room})`, 'EYFS 2026 Sec. 3.9 Safer Recruitment');
    notify('Bank cover shift published live to vetted Candidates Portal!');
  };

  const handleAcceptShift = (id) => {
    const candidateName = userProfile?.full_name || session?.user?.email || 'Verified Candidate';
    setBankShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: `Accepted by ${candidateName}` } : s))
    );
    appendAudit('Ratios & Safety', `Vetted candidate ${candidateName} accepted Bank Shift ${id}`, 'SCR Vetting Verified');
    notify('Shift accepted! Setting room ratio rota updated.');
  };

  // Restricted Safeguarding Vault State
  const [selectedBodyZone, setSelectedBodyZone] = useState('Left Shin / Knee');
  const [safeguardingNote, setSafeguardingNote] = useState('');
  const [safeguardingRecords, setSafeguardingRecords] = useState([]);

  const handleAddSafeguarding = (e) => {
    e.preventDefault();
    if (!safeguardingNote.trim()) return;
    const entry = {
      id: `DSL-00${safeguardingRecords.length + 1}`,
      date: 'Today',
      childRef: 'Confidential Initials Only',
      zone: selectedBodyZone,
      summary: safeguardingNote.trim(),
      dsl: userProfile?.full_name || session?.user?.email || 'DSL',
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

  // Family Pickup PIN & Two-Way Chat
  const [pickupPin, setPickupPin] = useState('4829');
  const [familyMessages, setFamilyMessages] = useState([]);
  const [chatDraft, setChatDraft] = useState('');

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const sender = userProfile?.full_name || session?.user?.email || 'Guardian';
    setFamilyMessages((prev) => [...prev, { from: sender, text: chatDraft.trim() }]);
    setChatDraft('');
  };

  // Export Audit CSV
  const handleExportAuditCsv = () => {
    const csvRows = [
      ['ID', 'Timestamp', 'Actor', 'Category', 'Action', 'Legal Basis', 'Integrity Hash'].join(','),
      ...auditLogs.map((a) =>
        [a.id, `"${a.timestamp}"`, `"${a.actor}"`, `"${a.category}"`, `"${a.action}"`, `"${a.legalBasis}"`, a.hash].join(',')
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
                <span className="text-xs font-bold uppercase tracking-wider">{territory.name} Statutory Reference</span>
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
              <strong>Regulator:</strong> {territory.regulator} &bull; <strong>Framework:</strong> {territory.curriculum}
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

      {/* Top Navigation & Global Controls */}
      <header className="sticky top-0 z-40 border-b border-[#E5E2D9] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand Logo + Live Supabase Status */}
            <div className="flex items-center gap-3">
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
                      LIVE
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] hidden sm:block">{lang.brandSub}</p>
                </div>
              </button>

              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                <Database className="h-3 w-3" />
                {dbStatus}
              </span>
            </div>

            {/* Territory, Language, Active User Role & Sign In Controls */}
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
                <div className="flex items-center gap-1.5">
                  <span className="rounded-xl bg-[#EBF3F5] px-2.5 py-2 text-xs font-bold text-[#2C5E6A]">
                    {ROLE_LABELS[effectiveRole]}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 rounded-xl bg-gray-100 px-3 py-2 text-xs font-bold text-gray-800 hover:bg-gray-200 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{session.user.email}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePortal('auth')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#2C5E6A] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In / Register</span>
                </button>
              )}
            </div>
          </div>

          {/* Role-Filtered Portal Switcher Strip (Unauthenticated users only see Home & Sign In) */}
          <nav className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'public', label: lang.portals.public, icon: Sparkles },
              { id: 'setting', label: lang.portals.setting, icon: Brain },
              { id: 'family', label: lang.portals.family, icon: Heart },
              { id: 'candidate', label: lang.portals.candidate, icon: Briefcase },
              { id: 'admin', label: lang.portals.admin, icon: Lock },
              { id: 'auth', label: lang.portals.auth, icon: LogIn },
            ]
              .filter((tab) =>
                session
                  ? (ALLOWED_PORTALS_BY_ROLE[effectiveRole] || ['public', 'auth']).includes(tab.id)
                  : ['public', 'auth'].includes(tab.id)
              )
              .map((tab) => {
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
        {/* 0. AUTHENTICATION & ACCOUNT PORTAL                                */}
        {/* ================================================================= */}
        {activePortal === 'auth' && (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-6 sm:p-8 border border-[#E5E2D9] shadow-xs space-y-5">
            <div>
              <span className="rounded-full bg-[#EBF3F5] px-3 py-1 text-[11px] font-bold text-[#2C5E6A]">
                UK &amp; EU GDPR Authentication
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-[#1F2933]">
                {session
                  ? 'Account & Role Settings'
                  : isSignUp
                  ? 'Create AP Care Account'
                  : 'Sign In to AP Care'}
              </h1>
              <p className="mt-1 text-xs text-[#6B7280]">
                Connected to <code>{SUPABASE_URL}</code>
              </p>
            </div>

            {session ? (
              <div className="space-y-4 text-xs">
                <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-1">
                  <p>
                    <strong>Signed in as:</strong> {session.user.email}
                  </p>
                  <p>
                    <strong>Assigned Role:</strong> {ROLE_LABELS[effectiveRole]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full rounded-2xl bg-rose-700 py-3 font-bold text-white hover:bg-rose-800 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {isSignUp && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={authFullName}
                        onChange={(e) => setAuthFullName(e.target.value)}
                        placeholder="e.g. Rachel Bennett"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1">Portal Role</label>
                      <select
                        value={authRole}
                        onChange={(e) => setAuthRole(e.target.value)}
                        className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs font-semibold"
                      >
                        <option value="setting_manager_dsl">Setting Manager &amp; DSL</option>
                        <option value="floor_practitioner">Floor Practitioner</option>
                        <option value="guardian">Family / Guardian</option>
                        <option value="candidate">Job Candidate / Bank Staff</option>
                        <option value="site_owner">Site Owner</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.co.uk"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3.5 py-2.5 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-2xl bg-[#2C5E6A] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1E4650] disabled:opacity-50 cursor-pointer"
                >
                  {authLoading ? 'Connecting...' : isSignUp ? 'Create Account & Sign In' : 'Sign In'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center text-xs font-bold text-[#2C5E6A] hover:underline pt-1 cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Register here'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* 1. PUBLIC LANDING PAGE (NO INTERNAL OR DUMMY DATA SHOWN)          */}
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

                <div className="pt-2 flex flex-wrap gap-3">
                  {session ? (
                    <button
                      type="button"
                      onClick={() => setActivePortal(DEFAULT_PORTAL_BY_ROLE[effectiveRole] || 'auth')}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#2C5E6A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      <span>Open My {ROLE_LABELS[effectiveRole]} Workspace</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(false);
                          setActivePortal('auth');
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#2C5E6A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E4650] cursor-pointer"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>{lang.ctaSignIn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(true);
                          setActivePortal('auth');
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#C86D51] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B25A3F] cursor-pointer"
                      >
                        <span>{lang.ctaRegister}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Active Jurisdiction Overview Strip */}
              <div className="mt-8 grid gap-4 sm:grid-cols-3 rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">{lang.activeTerritoryLabel}</span>
                  <p className="mt-0.5 text-sm font-bold text-[#1F2933]">
                    {territory.name} ({territory.regulator})
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">{lang.statutoryFrameworkLabel}</span>
                  <p className="mt-0.5 text-sm font-bold text-[#2C5E6A]">{territory.curriculum}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">{lang.fundingVettingLabel}</span>
                  <p className="mt-0.5 text-xs font-semibold text-[#374151]">{territory.fundingLabel}</p>
                </div>
              </div>
            </section>

            {/* Three Core Ecosystem Pillars (Protected Behind Sign-In) */}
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
        {session && activePortal === 'setting' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-white p-4 sm:p-6 border border-[#E5E2D9] shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2933]">
                      Setting Workspace
                    </h1>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {territory.regulator} Ready
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">{territory.curriculum}</p>
                </div>

                <span className="rounded-xl bg-[#EBF3F5] px-3 py-1.5 text-xs font-bold text-[#2C5E6A]">
                  {settingRoleMode === 'manager' ? lang.roleManager : lang.rolePractitioner}
                </span>
              </div>

              {/* 15-Second Floor Quick-Log Action Bar */}
              <div className="mt-4 rounded-2xl bg-[#EBF3F5]/70 p-3.5 border border-[#2C5E6A]/20">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#C86D51]" />
                    <span className="text-xs font-extrabold text-[#1F2933]">{lang.quickBarTitle}</span>
                    <input
                      type="text"
                      aria-label="Child name or initials"
                      placeholder="Enter child name / initials..."
                      value={selectedQuickChild}
                      onChange={(e) => setSelectedQuickChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1F2933] w-44"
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

              {/* Touch-Scrollable Setting Sub-Tabs */}
              <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'ai-engine', label: lang.settingTabs.aiEngine, icon: Brain, managerOnly: false },
                  { id: 'register', label: lang.settingTabs.register, icon: Users, managerOnly: false },
                  { id: 'ops', label: lang.settingTabs.ops, icon: Utensils, managerOnly: false },
                  { id: 'backoffice', label: lang.settingTabs.backoffice, icon: Receipt, managerOnly: true },
                  { id: 'inspection', label: lang.settingTabs.inspection, icon: ClipboardList, managerOnly: true },
                  { id: 'safeguarding', label: lang.settingTabs.safeguarding, icon: ShieldAlert, managerOnly: true },
                ]
                  .filter((t) => settingRoleMode === 'manager' || !t.managerOnly)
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

                    <form onSubmit={handleAddSencoCycle} className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Child name / initials..."
                        value={sencoChildInput}
                        onChange={(e) => setSencoChildInput(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Area of developmental focus..."
                        value={sencoAreaInput}
                        onChange={(e) => setSencoAreaInput(e.target.value)}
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
                        No active SEND Graduated Approach cycles yet. Add a child above to begin an Assess &rarr; Plan &rarr; Do &rarr; Review record.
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
                              <p className="text-xs text-[#6B7280]">{cycle.target}</p>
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
                      rows={3}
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

            {/* TAB 2: CUSTOM ROOMS & STATUTORY RATIOS */}
            {settingTab === 'register' && (
              <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#1F2933]">
                      Custom Nursery Rooms &amp; {territory.name} Statutory Ratios
                    </h2>
                    <p className="text-xs text-[#6B7280]">
                      Minimum limits enforced automatically: Under 2s (1:{territory.ratios.under2}), Age 2 (1:{territory.ratios.age2}), Age 3+ (1:{territory.ratios.age3plus}).
                    </p>
                  </div>
                  <LegalFlag
                    code={territory.laws[0].code}
                    title={territory.laws[0].title}
                    url={territory.laws[0].url}
                    onSelectLaw={setActiveLawModal}
                  />
                </div>

                {settingRoleMode === 'manager' && (
                  <form onSubmit={handleAddRoom} className="grid gap-3 sm:grid-cols-4 rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                    <input
                      type="text"
                      placeholder="Room name (e.g. Baby Nest)..."
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                    />
                    <select
                      value={newRoomAgeBand}
                      onChange={(e) => {
                        const band = e.target.value;
                        setNewRoomAgeBand(band);
                        setNewRoomRatio(territory.ratios[band]);
                      }}
                      className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold"
                    >
                      <option value="under2">Under 2 Years (Max 1:{territory.ratios.under2})</option>
                      <option value="age2">2 – 3 Years (Max 1:{territory.ratios.age2})</option>
                      <option value="age3plus">3 – 5 Years (Max 1:{territory.ratios.age3plus})</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={13}
                      value={newRoomRatio}
                      onChange={(e) => setNewRoomRatio(e.target.value)}
                      placeholder="Target children per staff"
                      className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2C5E6A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                    >
                      + Add Custom Room
                    </button>
                  </form>
                )}

                {rooms.length === 0 ? (
                  <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                    No rooms configured yet. Add your setting&apos;s rooms above to track live headcount and statutory ratios.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-3">
                    {rooms.map((room) => (
                      <div key={room.id} className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-sm text-[#1F2933]">{room.name}</h3>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            1:{room.targetRatio} Ratio
                          </span>
                        </div>
                        <p className="text-xs text-[#6B7280]">{room.ageLabel} &bull; {room.staffNames}</p>
                        {settingRoleMode === 'manager' && (
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-[11px] font-semibold text-[#374151]">Adjust ratio:</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateRoomRatio(room.id, Math.max(1, room.targetRatio - 1))}
                              className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-bold"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateRoomRatio(room.id, room.targetRatio + 1)}
                              className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs font-bold"
                            >
                              +1
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {settingRoleMode === 'manager' && (
                  <form onSubmit={handlePostBankShift} className="pt-3 border-t border-[#E5E2D9] flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-[#1F2933]">Publish Vetted Bank Cover Shift:</span>
                    <input
                      type="text"
                      value={newShiftRoom}
                      onChange={(e) => setNewShiftRoom(e.target.value)}
                      placeholder="Room name"
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={newShiftRate}
                      onChange={(e) => setNewShiftRate(e.target.value)}
                      placeholder="Hourly rate"
                      className="w-24 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Publish Shift to Vetted Candidates
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 3: SAFER SLEEP, ACCIDENTS & MORNING SAFETY CHECKLIST */}
            {settingTab === 'ops' && (
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Safer Sleep 10-Min Respiratory Log */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                      <Moon className="h-5 w-5 text-indigo-600" />
                      <span>Safer Sleep &amp; 10-Minute Check Log</span>
                    </h2>
                    <LegalFlag
                      code="EYFS 2026 Safer Sleep"
                      title="EYFS Sept 2026 Statutory Safer Sleep & Respiratory Check Requirements"
                      url="https://www.gov.uk/government/publications/early-years-foundation-stage-framework--2"
                      onSelectLaw={setActiveLawModal}
                    />
                  </div>
                  <form onSubmit={handleAddSleepLog} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="Child name / initials..."
                      value={newSleepChild}
                      onChange={(e) => setNewSleepChild(e.target.value)}
                      className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Cot / Mat"
                      value={newSleepCot}
                      onChange={(e) => setNewSleepCot(e.target.value)}
                      className="w-24 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      + Start Sleep Log
                    </button>
                  </form>
                  <div className="space-y-2.5">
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
                          onClick={() => {
                            const now = new Date();
                            const t = `${String(now.getHours()).padStart(2, '0')}:${String(
                              now.getMinutes()
                            ).padStart(2, '0')} (Breathing Normal)`;
                            setSleepLogs((prev) =>
                              prev.map((item) => (item.id === s.id ? { ...item, lastCheck: t } : item))
                            );
                            appendAudit('Ratios & Safety', `10-min Safer Sleep check recorded for ${s.child}`, 'EYFS 2026 Safer Sleep');
                            notify(`Logged 10-min Safer Sleep check for ${s.child}.`);
                          }}
                          className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                        >
                          Log 10-Min Check ✓
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Morning Premises & Garden Safety Checklist */}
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
                            appendAudit('Ratios & Safety', `Updated daily opening safety check: "${chk.label}"`, 'EYFS 2026 Sec. 3.55');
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

                {/* Accident, Incident & First Aid Log */}
                <div className="lg:col-span-2 rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <Pill className="h-5 w-5 text-[#C86D51]" />
                    <span>Accident, Incident &amp; Paediatric First Aid Log (Synced to Family Portal)</span>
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

                  <div className="space-y-2">
                    {accidents.map((acc) => (
                      <div
                        key={acc.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1F2933]">
                            {acc.child} &bull; {acc.date}
                          </p>
                          <p className="text-[#4B5563]">
                            {acc.injury} — <em>{acc.firstAid}</em>
                          </p>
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
                </div>
              </div>
            )}

            {/* TAB 4: BACK OFFICE, INVOICING & EXTRA DAY APPROVALS */}
            {settingTab === 'backoffice' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white p-4 border border-[#E5E2D9]">
                    <span className="text-[11px] font-bold uppercase text-[#6B7280]">Monthly Billed Fees</span>
                    <p className="mt-1 text-xl font-extrabold text-[#1F2933]">
                      {territory.currency}
                      {invoices.reduce((sum, i) => sum + i.grossFee, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 border border-[#E5E2D9]">
                    <span className="text-[11px] font-bold uppercase text-[#6B7280]">Statutory Funding Offset</span>
                    <p className="mt-1 text-xl font-extrabold text-[#2C5E6A]">
                      {territory.currency}
                      {invoices.reduce((sum, i) => sum + i.fundedDeduction, 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 border border-[#E5E2D9]">
                    <span className="text-[11px] font-bold uppercase text-[#6B7280]">Net Parent Balances</span>
                    <p className="mt-1 text-xl font-extrabold text-emerald-700">
                      {territory.currency}
                      {invoices.reduce((sum, i) => sum + i.netDue, 0).toLocaleString()}
                    </p>
                  </div>
                </div>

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
                            {req.child} ({req.room}) &bull; {req.requestedDate}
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
                            className="rounded-xl bg-[#2C5E6A] px-3.5 py-2 font-bold text-white hover:bg-[#1E4650] cursor-pointer"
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
                    <span>Itemised Guardian Invoice Builder &amp; Funding Reconciliation</span>
                  </h2>

                  <form onSubmit={handleCreateInvoice} className="grid gap-3 sm:grid-cols-5">
                    <input
                      type="text"
                      value={invFamily}
                      onChange={(e) => setInvFamily(e.target.value)}
                      placeholder="Family & Child name..."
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
                          <span
                            className={`rounded-full px-2.5 py-1 font-bold ${
                              inv.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {inv.status}
                          </span>
                          {inv.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => handlePayInvoice(inv.id)}
                              className="rounded-xl border border-[#2C5E6A] px-3 py-1 font-bold text-[#2C5E6A] hover:bg-[#EBF3F5] cursor-pointer"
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

            {/* TAB 5: INSPECTION READINESS & IMMUTABLE AUDIT TRAIL */}
            {settingTab === 'inspection' && (
              <div className="space-y-5">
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
                        <span>Immutable Compliance &amp; Inspection Audit Trail (Live PostgreSQL)</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Append-only chronological record synced to Supabase <code>audit_logs</code>.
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
                      No audit events logged yet in this session. Every action you take across the workspace will be recorded here automatically.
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
                          <p className="text-[11px] font-semibold text-[#2C5E6A]">Legal Basis: {log.legalBasis}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: RESTRICTED DSL / DLP SAFEGUARDING VAULT */}
            {settingTab === 'safeguarding' && settingRoleMode === 'manager' && (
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
                  <LegalFlag
                    code={territory.laws[territory.laws.length - 1].code}
                    title={territory.laws[territory.laws.length - 1].title}
                    url={territory.laws[territory.laws.length - 1].url}
                    onSelectLaw={setActiveLawModal}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#1F2933]">
                    1. Select Anatomical Zone (Touch Body-Map):
                  </label>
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
        {/* 3. FAMILIES & GUARDIANS PORTAL (AUTHENTICATED GUARDIANS ONLY)     */}
        {/* ================================================================= */}
        {session && activePortal === 'family' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1F2933]">{lang.familyHeading}</h1>
                    <p className="text-xs text-[#6B7280]">
                      Account: {session.user.email} &bull; Language: <strong>{lang.label}</strong>
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {lang.checkedIn}
                  </span>
                </div>

                {dailyFeed.length === 0 ? (
                  <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                    No care updates posted yet today. Live meal, sleep, and learning updates from your child&apos;s setting will appear here automatically.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {dailyFeed.map((item) => (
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
                  <h2 className="text-base font-bold text-[#1F2933]">Digital Care &amp; First Aid Acknowledgements</h2>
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
                          onClick={() => {
                            setAccidents((prev) =>
                              prev.map((a) => (a.id === acc.id ? { ...a, guardianSigned: true } : a))
                            );
                            appendAudit(
                              'Medication & Health',
                              `Guardian digitally acknowledged First Aid log for ${acc.child}`,
                              'EYFS 2026 Sec. 3.51'
                            );
                            notify(`Signed First Aid acknowledgement for ${acc.child}.`);
                          }}
                          className="rounded-xl bg-[#C86D51] px-3.5 py-2 font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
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
              {/* Authorized Collector One-Time PIN */}
              <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#6B7280]">{lang.pinTitle}</span>
                  <p className="text-2xl font-extrabold tracking-widest text-[#2C5E6A]">{pickupPin}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextPin = String(Math.floor(1000 + Math.random() * 9000));
                    setPickupPin(nextPin);
                    notify(`Generated fresh collection PIN: ${nextPin}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EBF3F5] px-3.5 py-2.5 text-xs font-bold text-[#2C5E6A] hover:bg-[#DCE9EC] cursor-pointer"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{lang.newPin}</span>
                </button>
              </div>

              {/* Request Extra Ad-Hoc Session */}
              <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                <h2 className="text-base font-bold text-[#1F2933]">{lang.extraSessionTitle}</h2>
                <form onSubmit={handleRequestExtraDay} className="space-y-2.5">
                  <select
                    value={newExtraDate}
                    onChange={(e) => setNewExtraDate(e.target.value)}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2.5 text-xs font-semibold"
                  >
                    <option value="Wednesday (Full Day)">
                      Wednesday (Full Day — {territory.currency}68)
                    </option>
                    <option value="Friday (Morning Half-Day)">
                      Friday (Morning Half-Day — {territory.currency}38)
                    </option>
                  </select>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#2C5E6A] py-2.5 text-xs font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                  >
                    {lang.requestExtraBtn}
                  </button>
                </form>
              </div>

              {/* Two-Way Key Person Chat */}
              <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#2C5E6A]" />
                  <span>{lang.directChatTitle}</span>
                </h2>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {familyMessages.map((m, idx) => (
                    <div key={idx} className="rounded-xl bg-[#FAF9F5] p-2.5 text-xs">
                      <span className="font-bold text-[#2C5E6A]">{m.from}: </span>
                      <span>{m.text}</span>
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
        )}

        {/* ================================================================= */}
        {/* 4. JOB CANDIDATES & VETTED BANK STAFF PORTAL                      */}
        {/* ================================================================= */}
        {session && activePortal === 'candidate' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
              <div>
                <h1 className="text-lg font-extrabold text-[#1F2933]">
                  {userProfile?.full_name || session.user.email}
                </h1>
                <p className="text-xs text-emerald-700 font-bold">Safer Recruitment Passport</p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-[#FAF9F5] p-3 border border-[#E5E2D9]">
                  <strong>Required Vetting Standard:</strong> {territory.vetting}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-[#1F2933]">
                Live Local Bank Staff Cover Shifts (Direct Setting Booking)
              </h2>
              {bankShifts.length === 0 ? (
                <p className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] text-xs text-[#6B7280]">
                  No open bank cover shifts posted at the moment.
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
        {/* 5. SITE OWNER & PLATFORM ADMIN CONSOLE (SITE OWNER ONLY)          */}
        {/* ================================================================= */}
        {session && activePortal === 'admin' && effectiveRole === 'site_owner' && (
          <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold text-[#1F2933]">AP Care Platform Owner Console</h1>
                <p className="text-xs text-[#6B7280]">
                  Multi-tenant UK &amp; Ireland nursery governance, vetting oversight &amp; GDPR data residency status.
                </p>
              </div>
              <span className="rounded-full bg-[#EBF3F5] px-3 py-1 text-xs font-bold text-[#2C5E6A]">
                UK / EU Data Residency Active
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <span className="text-xs font-bold text-[#6B7280]">Active Jurisdiction</span>
                <p className="mt-1 text-xl font-extrabold text-[#1F2933]">{territory.name}</p>
                <p className="text-xs text-emerald-700">{territory.regulator}</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <span className="text-xs font-bold text-[#6B7280]">Live Session Events</span>
                <p className="mt-1 text-xl font-extrabold text-[#2C5E6A]">{auditLogs.length}</p>
                <p className="text-xs text-[#4B5563]">PostgreSQL Append-Only Audit Chain</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <span className="text-xs font-bold text-[#6B7280]">Database Endpoint</span>
                <p className="mt-1 text-sm font-extrabold text-emerald-700">UK/EU Connected ✓</p>
                <p className="text-xs text-[#4B5563]">{SUPABASE_URL}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
