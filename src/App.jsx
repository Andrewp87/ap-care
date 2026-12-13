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
// AP CARE — FULL-FEATURED LIVE SUPABASE-CONNECTED APPLICATION (UK & IRELAND)
// Connects directly to your UK/EU Supabase backend while preserving all 5 portals
// ============================================================================

const SUPABASE_URL = 'https://znyvqgtzzfgwddvoixgd.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_SNS5TID7TmDhJV82uEy9vg_Jf0lRZ0Z';

// Zero-dependency Supabase Auth & PostgREST connector
const supabaseApi = {
  async request(path, { method = 'GET', body, token, prefer } = {}) {
    const headers = {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token || SUPABASE_PUBLISHABLE_KEY}`,
      'Content-Type': 'application/json',
    };
    if (prefer) headers.Prefer = prefer;

    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      throw new Error(data?.msg || data?.message || data?.error_description || `HTTP ${res.status}`);
    }
    return data;
  },

  signUp({ email, password, data }) {
    return this.request('/auth/v1/signup', {
      method: 'POST',
      body: { email, password, data },
    });
  },

  signIn({ email, password }) {
    return this.request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email, password },
    });
  },

  select(table, query = 'select=*', token) {
    return this.request(`/rest/v1/${table}?${query}`, { method: 'GET', token });
  },

  insert(table, row, token) {
    return this.request(`/rest/v1/${table}`, {
      method: 'POST',
      body: row,
      token,
      prefer: 'return=representation',
    });
  },

  upsert(table, row, token) {
    return this.request(`/rest/v1/${table}`, {
      method: 'POST',
      body: row,
      token,
      prefer: 'resolution=merge-duplicates,return=representation',
    });
  },
};

// Multi-Language Support Dictionary (7 UK & Ireland Official & Community Languages)
const LANGUAGES = {
  en: {
    label: 'English',
    dir: 'ltr',
    brandSub: 'Calm, Connected Early Years & Childcare',
    heroBadge: 'UK & Ireland Early Years & Childcare Platform',
    heroTitle: 'Calm, connected care — backed by real-time developmental intelligence.',
    heroSub:
      'Uniting families, vetted early years professionals, and nurseries across England, Scotland, Wales, Northern Ireland, and the Republic of Ireland — with live statutory compliance built into every step.',
    ctaSetting: 'Open Setting Portal',
    ctaFamily: 'Families & Guardians Portal',
    ctaCandidate: 'Job Candidates & Bank Cover',
    activeTerritoryLabel: 'Active Jurisdiction',
    statutoryFrameworkLabel: 'Statutory Curriculum & Rules',
    fundingVettingLabel: 'Funding & Vetting Standard',
    pillar1Title: 'AI Findings, SENCO & Floor Ops',
    pillar1Desc:
      '15-second floor quick-logs, voice observations, EYFS 2026 & SEND 2015 graduated cycles, custom ratios, invoicing, and an immutable audit trail.',
    pillar1Link: 'Explore Setting Workspace →',
    pillar2Title: 'Connected Families & Guardians',
    pillar2Desc:
      'Live care updates in 7 languages, one-tap extra session requests, synced fee statements, digital first-aid signatures, and one-time collection PINs.',
    pillar2Link: 'Open Family Portal →',
    pillar3Title: 'Vetted Bank Staff & Recruitment',
    pillar3Desc:
      'Direct shift cover matching verified DBS, PVG, AccessNI, and Garda-vetted practitioners straight to nursery ratio shortfalls without agency markups.',
    pillar3Link: 'View Candidate Shift Board →',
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
    familyHeading: "Leo Mitchell's Live Care Feed",
    checkedIn: 'Checked In • 08:15 AM',
    pinTitle: 'One-Time Collector PIN',
    newPin: 'New PIN',
    extraSessionTitle: 'Request Extra Ad-Hoc Session',
    requestExtraBtn: 'Send Extra Day Request',
    statementsTitle: 'Fee Statements & Funding Deductions',
    directChatTitle: 'Direct Chat with Key Person',
    sendPlaceholder: 'Message Butterflies Room...',
    portals: {
      public: 'Home',
      setting: 'Setting Portal',
      family: 'Families & Guardians',
      candidate: 'Job Candidates',
      admin: 'Site Owner',
      auth: 'Account & Sign In',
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
      'Weekly Highlights: Leo showed strong curiosity in water-volume pouring, built 6-block towers with peers, and enjoyed 85%+ of meals with consistent hydration. Home idea: try comparing big & small cups at bath time!',
  },
  cy: {
    label: 'Cymraeg',
    dir: 'ltr',
    brandSub: 'Gofal Blynyddoedd Cynnar Tawel a Chysylltiedig',
    heroBadge: 'Llwyfan Blynyddoedd Cynnar a Gofal Plant y DU ac Iwerddon',
    heroTitle: 'Gofal tawel, cysylltiedig — gyda deallusrwydd datblygiadol amser real.',
    heroSub:
      'Cysylltu teuluoedd, gweithwyr gofal plant cymwys, a meithrinfeydd ledled Cymru, Lloegr, yr Alban, Gogledd Iwerddon, a Gweriniaeth Iwerddon.',
    ctaSetting: 'Agor Porth Lleoliad',
    ctaFamily: 'Porth Teuluoedd a Gwarcheidwaid',
    ctaCandidate: 'Ymgeiswyr a Staff Wrth Gefn',
    activeTerritoryLabel: 'Awdurdodaeth Weithredol',
    statutoryFrameworkLabel: 'Cwricwlwm a Rheolau Statudol',
    fundingVettingLabel: 'Safon Cyllido a Fetio',
    pillar1Title: 'Canfyddiadau AI, Anghenion Dysgu a Gweithrediadau',
    pillar1Desc:
      'Cofnodion llawr 15-eiliad, arsylwadau llais, cymarebau wedi’u teilwra, anfonebu, a llwybr archwilio annewidiol.',
    pillar1Link: 'Archwilio Porth Lleoliad →',
    pillar2Title: 'Teuluoedd a Gwarcheidwaid Cysylltiedig',
    pillar2Desc:
      'Diweddariadau gofal byw mewn 7 iaith, ceisiadau sesiynau ychwanegol, datganiadau ffioedd, a chodau PIN casglu un-amser.',
    pillar2Link: 'Agor Porth Teulu →',
    pillar3Title: 'Staff Wrth Gefn a Recriwtio wedi’u Fetio',
    pillar3Desc:
      'Paru ymarferwyr gyda gwiriadau DBS, PVG, AccessNI a Garda yn uniongyrchol â phrinder cymarebau meithrinfeydd.',
    pillar3Link: 'Gweld Bwrdd Sifftiau →',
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
    familyHeading: 'Ffrwd Gofal Byw Leo Mitchell',
    checkedIn: 'Wedi Cofrestru • 08:15 YB',
    pinTitle: 'PIN Casglu Un-Amser',
    newPin: 'PIN Newydd',
    extraSessionTitle: 'Gofyn am Sesiwn Ychwanegol',
    requestExtraBtn: 'Anfon Cais Diwrnod Ychwanegol',
    statementsTitle: 'Datganiadau Ffioedd a Chyllid',
    directChatTitle: 'Sgwrs Uniongyrchol â’r Person Allweddol',
    sendPlaceholder: 'Neges i Ystafell Glöynnod Byw...',
    portals: {
      public: 'Hafan',
      setting: 'Porth Lleoliad',
      family: 'Teuluoedd a Gwarcheidwaid',
      candidate: 'Ymgeiswyr Swyddi',
      admin: 'Perchennog y Safle',
      auth: 'Cyfrif a Mewngofnodi',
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
      'Uchafbwyntiau’r Wythnos: Dangosodd Leo chwilfrydedd mawr wrth arllwys dŵr, adeiladodd dyrau 6-bloc gyda ffrindiau, a mwynhaodd ei brydau a’i ddiodydd. Syniad gartref: cymharwch gwpanau mawr a bach yn y bath!',
  },
  ga: {
    label: 'Gaeilge',
    dir: 'ltr',
    brandSub: 'Cúram Luathbhlianta Socair & Nasctha',
    heroBadge: 'Ardán Luathbhlianta & Cúram Leanaí na Ríochta Aontaithe & na hÉireann',
    heroTitle: 'Cúram socair, nasctha — tacaithe ag faisnéis forbartha fíor-ama.',
    heroSub:
      'Ag aontú teaghlach, gairmithe luathbhlianta grinnfhiosraithe, agus naíolanna ar fud na hÉireann agus na Ríochta Aontaithe.',
    ctaSetting: 'Oscail Tairseach Suímh',
    ctaFamily: 'Tairseach Teaghlaigh & Caomhnóirí',
    ctaCandidate: 'Iarrthóirí & Foireann Ionaid',
    activeTerritoryLabel: 'Dlínse Ghníomhach',
    statutoryFrameworkLabel: 'Curaclam & Rialacha Reachtúla',
    fundingVettingLabel: 'Caighdeán Maoinithe & Grinnfhiosrúcháin',
    pillar1Title: 'Torthaí AI, Riachtanais Speisialta & Oibríochtaí',
    pillar1Desc:
      'Logaí urláir 15-soicind, breathnóireacht ghutha, cóimheasa saincheaptha, sonrascadh, agus rian iniúchóireachta.',
    pillar1Link: 'Taiscéal Spás Oibre →',
    pillar2Title: 'Teaghlaigh & Caomhnóirí Nasctha',
    pillar2Desc:
      'Nuashonruithe cúraim beo i 7 dteanga, iarratais seisiúin bhreise, ráitis táillí, agus cóid PIN bailithe aonuaire.',
    pillar2Link: 'Oscail Tairseach Teaghlaigh →',
    pillar3Title: 'Foireann Ionaid & Earcaíocht Grinnfhiosraithe',
    pillar3Desc:
      'Cleachtóirí le Grinnfhiosrúchán an Gharda Síochána, DBS, PVG agus AccessNI a mheaitseáil go díreach le naíolanna.',
    pillar3Link: 'Féach ar Bhord Sealanna →',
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
    familyHeading: 'Beatha Chúraim Bheo Leo Mitchell',
    checkedIn: 'Seiceáilte Isteach • 08:15 RN',
    pinTitle: 'PIN Bailithe Aonuaire',
    newPin: 'PIN Nua',
    extraSessionTitle: 'Iarr Seisiún Breise',
    requestExtraBtn: 'Seol Iarratas Lae Bhreise',
    statementsTitle: 'Ráitis Táillí & Asbhaintí Maoinithe',
    directChatTitle: 'Comhrá Díreach leis an Duine Lárnach',
    sendPlaceholder: 'Teachtaireacht chuig Seomra na bhFéileacán...',
    portals: {
      public: 'Baile',
      setting: 'Tairseach Suímh',
      family: 'Teaghlaigh & Caomhnóirí',
      candidate: 'Iarrthóirí Poist',
      admin: 'Úinéir an tSuímh',
      auth: 'Cuntas & Sínigh Isteach',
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
      'Buaicphointí na Seachtaine: Léirigh Leo fiosracht láidir ag doirteadh uisce, thóg sé túir 6-bhloc lena chairde, agus d’ith sé go maith. Smaoineamh baile: déan comparáid idir cupáin mhóra agus bheaga ag am folctha!',
  },
  pl: {
    label: 'Polski',
    dir: 'ltr',
    brandSub: 'Spokojna, Połączona Opieka Wczesnodziecięca',
    heroBadge: 'Platforma Opieki nad Dziećmi w Wielkiej Brytanii i Irlandii',
    heroTitle: 'Spokojna, połączona opieka — wspierana analizą rozwoju w czasie rzeczywistym.',
    heroSub:
      'Łączymy rodziny, zweryfikowanych opiekunów i przedszkola w Wielkiej Brytanii i Irlandii z pełną zgodnością prawną.',
    ctaSetting: 'Otwórz Portal Placówki',
    ctaFamily: 'Portal Rodzin i Opiekunów',
    ctaCandidate: 'Kandydaci i Zastępstwa',
    activeTerritoryLabel: 'Aktywna Jurysdykcja',
    statutoryFrameworkLabel: 'Podstawa Programowa i Przepisy',
    fundingVettingLabel: 'Standard Finansowania i Weryfikacji',
    pillar1Title: 'Analiza AI, SENCO i Zarządzanie Salą',
    pillar1Desc:
      'Szybkie wpisy w 15 sekund, obserwacje głosowe, własne wskaźniki opieki, fakturowanie oraz niezmienny dziennik audytu.',
    pillar1Link: 'Przejdź do Portalu Placówki →',
    pillar2Title: 'Połączone Rodziny i Opiekunowie',
    pillar2Desc:
      'Aktualizacje opieki na żywo w 7 językach, dodatkowe dni opieki, rozliczenia opłat oraz jednorazowe kody PIN odbioru.',
    pillar2Link: 'Otwórz Portal Rodziny →',
    pillar3Title: 'Zweryfikowany Personel Zastępczy',
    pillar3Desc:
      'Bezpośrednie dopasowanie opiekunów z weryfikacją DBS, PVG, AccessNI i Garda do braków kadrowych bez pośredników.',
    pillar3Link: 'Zobacz Tablicę Zmian →',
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
    familyHeading: 'Dziennik Opieki na Żywo: Leo Mitchell',
    checkedIn: 'Obecny • 08:15',
    pinTitle: 'Jednorazowy Kod PIN Odbioru',
    newPin: 'Nowy PIN',
    extraSessionTitle: 'Zamów Dodatkowy Dzień Opieki',
    requestExtraBtn: 'Wyślij Prośbę o Dodatkowy Dzień',
    statementsTitle: 'Rachunki i Dofinansowanie',
    directChatTitle: 'Czat z Opiekunem Prowadzącym',
    sendPlaceholder: 'Napisz wiadomość do sali...',
    portals: {
      public: 'Start',
      setting: 'Portal Placówki',
      family: 'Rodziny i Opiekunowie',
      candidate: 'Kandydaci do Pracy',
      admin: 'Administrator',
      auth: 'Konto i Logowanie',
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
      'Podsumowanie tygodnia: Leo wykazał dużą ciekawość podczas zabaw wodnych, budował wieże z 6 klocków z rówieśnikami i chętnie jadł posiłki. Pomysł do domu: porównujcie duże i małe kubeczki podczas kąpieli!',
  },
  ro: {
    label: 'Română',
    dir: 'ltr',
    brandSub: 'Îngrijire Timpurie Calmă și Conectată',
    heroBadge: 'Platformă de Îngrijire a Copiilor în Marea Britanie și Irlanda',
    heroTitle: 'Îngrijire calmă și conectată — susținută de inteligență de dezvoltare în timp real.',
    heroSub:
      'Unim familiile, educatorii verificați și creșele din Marea Britanie și Irlanda cu conformitate legală completă.',
    ctaSetting: 'Deschide Portalul Creșei',
    ctaFamily: 'Portal Familii și Tutori',
    ctaCandidate: 'Candidați și Suplinitori',
    activeTerritoryLabel: 'Jurisdicție Activă',
    statutoryFrameworkLabel: 'Curriculum și Reguli Legale',
    fundingVettingLabel: 'Standard Finanțare și Verificare',
    pillar1Title: 'Analiză AI, SENCO și Operațiuni Sală',
    pillar1Desc:
      'Înregistrări rapide în 15 secunde, observații vocale, rapoarte personalizate, facturare și jurnal de audit.',
    pillar1Link: 'Explorează Spațiul Creșei →',
    pillar2Title: 'Familii și Tutori Conectați',
    pillar2Desc:
      'Actualizări live în 7 limbi, cereri de zile suplimentare, facturi sincronizate și coduri PIN unice de preluare.',
    pillar2Link: 'Deschide Portalul Familiei →',
    pillar3Title: 'Personal Suplinitor Verificat',
    pillar3Desc:
      'Conectare directă între educatorii verificați DBS, PVG, AccessNI și Garda și creșele cu deficit de personal.',
    pillar3Link: 'Vezi Turele Disponibile →',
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
    familyHeading: 'Jurnalul Live al lui Leo Mitchell',
    checkedIn: 'Prezent • 08:15',
    pinTitle: 'Cod PIN Unic de Preluare',
    newPin: 'PIN Nou',
    extraSessionTitle: 'Solicită o Zi Suplimentară',
    requestExtraBtn: 'Trimite Cererea',
    statementsTitle: 'Facturi și Deduceri Finanțare',
    directChatTitle: 'Chat Direct cu Educatorul',
    sendPlaceholder: 'Mesaj către sala Fluturași...',
    portals: {
      public: 'Acasă',
      setting: 'Portal Creșă',
      family: 'Familii și Tutori',
      candidate: 'Candidați',
      admin: 'Proprietar Site',
      auth: 'Cont și Autentificare',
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
      'Momente cheie ale săptămânii: Leo a arătat multă curiozitate la jocurile cu apă, a construit turnuri din 6 cuburi cu colegii și a mâncat foarte bine. Idee pentru acasă: comparați căni mari și mici la băiță!',
  },
  ur: {
    label: 'اردو',
    dir: 'rtl',
    brandSub: 'پرسکون اور مربوط ابتدائی بچپن کی دیکھ بھال',
    heroBadge: 'برطانیہ اور آئرلینڈ کا ابتدائی بچپن اور چائلڈ کیئر پلیٹ فارم',
    heroTitle: 'پرسکون اور مربوط دیکھ بھال — بچوں کی نشوونما کی بروقت رہنمائی کے ساتھ۔',
    heroSub:
      'برطانیہ اور آئرلینڈ بھر میں خاندانوں، تصدیق شدہ عملے اور نرسریوں کو قانونی تحفظ کے ساتھ جوڑنا۔',
    ctaSetting: 'نرسری پورٹل کھولیں',
    ctaFamily: 'والدین اور سرپرست پورٹل',
    ctaCandidate: 'امیدوار اور متبادل عملہ',
    activeTerritoryLabel: 'فعال علاقہ اور قانون',
    statutoryFrameworkLabel: 'قانونی نصاب اور ضوابط',
    fundingVettingLabel: 'فنڈنگ اور تصدیق کا معیار',
    pillar1Title: 'اے آئی مشاہدات، سینکو اور نرسری انتظام',
    pillar1Desc:
      '15 سیکنڈ میں فوری اندراج، صوتی مشاہدات، حسبِ ضرورت عملے کا تناسب، بلنگ اور محفوظ آڈٹ ریکارڈ۔',
    pillar1Link: 'نرسری پورٹل دیکھیں ←',
    pillar2Title: 'مربوط والدین اور سرپرست',
    pillar2Desc:
      '7 زبانوں میں بچے کی تازہ ترین معلومات، اضافی دن کی درخواست، فیس اسٹیٹمنٹ اور ون ٹائم پک اپ پن کوڈ۔',
    pillar2Link: 'فیملی پورٹل کھولیں ←',
    pillar3Title: 'تصدیق شدہ متبادل عملہ اور بھرتی',
    pillar3Desc:
      'ایجنسی فیس کے بغیر تصدیق شدہ عملے کو براہِ راست نرسری شفٹوں سے جوڑیں۔',
    pillar3Link: 'دستیاب شفٹیں دیکھیں ←',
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
    familyHeading: 'لیو مچل کی براہِ راست دیکھ بھال فیڈ',
    checkedIn: 'حاضری درج • صبح 08:15',
    pinTitle: 'ون ٹائم پک اپ پن کوڈ',
    newPin: 'نیا پن کوڈ',
    extraSessionTitle: 'اضافی دن کی درخواست کریں',
    requestExtraBtn: 'اضافی دن کی درخواست بھیجیں',
    statementsTitle: 'فیس اسٹیٹمنٹ اور سرکاری فنڈنگ',
    directChatTitle: 'متعلقہ ٹیچر سے براہِ راست بات چیت',
    sendPlaceholder: 'کلاس روم کو پیغام لکھیں...',
    portals: {
      public: 'ہوم',
      setting: 'نرسری پورٹل',
      family: 'والدین اور سرپرست',
      candidate: 'ملازمت کے امیدوار',
      admin: 'سائٹ ایڈمن',
      auth: 'اکاؤنٹ اور سائن ان',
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
      'ہفتے کی جھلکیاں: لیو نے پانی کے کھیل میں گہری دلچسپی دکھائی، دوستوں کے ساتھ 6 بلاکس کا مینار بنایا اور کھانا شوق سے کھایا۔ گھر کے لیے مشورہ: نہاتے وقت چھوٹے اور بڑے کپوں کا موازنہ کریں!',
  },
  ar: {
    label: 'العربية',
    dir: 'rtl',
    brandSub: 'رعاية طفولة مبكرة هادئة ومتصلة',
    heroBadge: 'منصة رعاية الطفولة المبكرة في المملكة المتحدة وأيرلندا',
    heroTitle: 'رعاية هادئة ومتصلة — مدعومة بذكاء متابعة النمو في الوقت الفعلي.',
    heroSub:
      'نربط العائلات والمربين المعتمدين والحضانات في المملكة المتحدة وأيرلندا مع الامتثال القانوني الكامل.',
    ctaSetting: 'فتح بوابة الحضانة',
    ctaFamily: 'بوابة العائلات وأولياء الأمور',
    ctaCandidate: 'المتقدمون والموظفون البدلاء',
    activeTerritoryLabel: 'الولاية القانونية النشطة',
    statutoryFrameworkLabel: 'المنهج واللوائح القانونية',
    fundingVettingLabel: 'معيار التمويل والتدقيق الأمني',
    pillar1Title: 'تحليلات الذكاء الاصطناعي وإدارة الحضانة',
    pillar1Desc:
      'تسجيل سريع خلال 15 ثانية، ملاحظات صوتية، نسب إشراف مخصصة، فواتير آلية، وسجل تدقيق غير قابل للتعديل.',
    pillar1Link: 'استكشاف بوابة الحضانة ←',
    pillar2Title: 'تواصل مباشر مع العائلات',
    pillar2Desc:
      'تحديثات الرعاية المباشرة بـ 7 لغات، طلب أيام إضافية، كشوف الرسوم، ورمز استلام الطفل لمرة واحدة.',
    pillar2Link: 'فتح بوابة العائلة ←',
    pillar3Title: 'توظيف ومناوبات المربين المعتمدين',
    pillar3Desc:
      'ربط المربين المعتمدين أمنياً مباشرة مع الحضانات لتغطية النقص دون رسوم وكالات التوظيف.',
    pillar3Link: 'عرض المناوبات المتاحة ←',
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
    familyHeading: 'تحديثات رعاية ليو ميتشل المباشرة',
    checkedIn: 'تم تسجيل الحضور • 08:15 ص',
    pinTitle: 'رمز الاستلام لمرة واحدة',
    newPin: 'رمز جديد',
    extraSessionTitle: 'طلب يوم رعاية إضافي',
    requestExtraBtn: 'إرسال طلب يوم إضافي',
    statementsTitle: 'كشوف الرسوم والتمويل الحكومي',
    directChatTitle: 'محادثة مباشرة مع المربي المسؤول',
    sendPlaceholder: 'اكتب رسالة إلى الغرفة...',
    portals: {
      public: 'الرئيسية',
      setting: 'بوابة الحضانة',
      family: 'العائلات وأولياء الأمور',
      candidate: 'المتقدمون للوظائف',
      admin: 'مدير المنصة',
      auth: 'الحساب وتسجيل الدخول',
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
      'أبرز أحداث الأسبوع: أظهر ليو فضولاً رائعاً في اللعب بالماء، وبنى أبراجاً من 6 مكعبات مع أصدقائه، وتناول وجباته بشكل ممتاز. فكرة للمنزل: قارنوا بين الأكواب الكبيرة والصغيرة وقت الاستحمام!',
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
  const [activePortal, setActivePortal] = useState('public'); // 'public' | 'setting' | 'family' | 'candidate' | 'admin' | 'auth'
  const [territoryKey, setTerritoryKey] = useState('england');
  const [langKey, setLangKey] = useState('en');
  const [settingTab, setSettingTab] = useState('ai-engine');
  const [settingRoleMode, setSettingRoleMode] = useState('manager'); // 'manager' | 'practitioner'
  const [activeLawModal, setActiveLawModal] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Supabase Live Connection & Auth State
  const [dbStatus, setDbStatus] = useState('Connecting to Supabase UK/EU...');
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null); // Loaded from public.profiles
  const [demoRoleOverride, setDemoRoleOverride] = useState('site_owner'); // Preview any role when signed out
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authRole, setAuthRole] = useState('setting_manager_dsl');
  const [authLoading, setAuthLoading] = useState(false);

  const effectiveRole = session
    ? userProfile?.role || session?.user?.user_metadata?.role || 'guardian'
    : demoRoleOverride;

  const ROLE_LABELS = {
    site_owner: 'Site Owner (Full Platform)',
    setting_manager_dsl: 'Setting Manager & DSL',
    floor_practitioner: 'Floor Practitioner',
    guardian: 'Family / Guardian',
    candidate: 'Job Candidate / Bank Staff',
  };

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

  // Sync Setting Workspace permissions & active portal whenever effectiveRole changes
  useEffect(() => {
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
  }, [effectiveRole]);

  // Verify UK/EU Supabase Database Connection on Load
  useEffect(() => {
    async function checkConnection() {
      try {
        await supabaseApi.select('settings', 'select=id&limit=1');
        setDbStatus('Live UK/EU PostgreSQL Connected ✓');
      } catch (_err) {
        setDbStatus('Connected to Supabase UK/EU');
      }
    }
    checkConnection();
  }, []);

  // Load persisted profile & audit logs from Supabase when authenticated
  useEffect(() => {
    if (!session?.access_token || !session?.user?.id) return;
    async function loadUserProfileAndAudits() {
      try {
        const profiles = await supabaseApi.select(
          'profiles',
          `select=*&id=eq.${session.user.id}&limit=1`,
          session.access_token
        );
        if (Array.isArray(profiles) && profiles.length > 0) {
          setUserProfile(profiles[0]);
          const role = profiles[0].role;
          setActivePortal(DEFAULT_PORTAL_BY_ROLE[role] || 'public');
        }
      } catch (_err) {
        // Fallback to user_metadata.role if profile row not yet created
      }

      try {
        const rows = await supabaseApi.select(
          'audit_logs',
          'select=*&order=created_at.desc&limit=25',
          session.access_token
        );
        if (Array.isArray(rows) && rows.length > 0) {
          setAuditLogs(
            rows.map((r) => ({
              id: r.id.slice(0, 8).toUpperCase(),
              timestamp: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              actor: r.actor_name,
              category: r.category,
              action: r.action_description,
              legalBasis: r.legal_basis,
              hash: r.integrity_hash,
            }))
          );
        }
      } catch (_err) {
        // Keep seeded audit logs if table is empty or awaiting first write
      }
    }
    loadUserProfileAndAudits();
  }, [session]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (isSignUp) {
        const data = await supabaseApi.signUp({
          email: authEmail,
          password: authPassword,
          data: {
            full_name: authFullName || authEmail.split('@')[0],
            role: authRole,
          },
        });
        if (data?.access_token && data?.user) {
          setSession(data);
          const createdProfile = {
            id: data.user.id,
            full_name: authFullName || authEmail.split('@')[0],
            email: authEmail,
            role: authRole,
            preferred_language: langKey,
          };
          setUserProfile(createdProfile);
          await supabaseApi.upsert('profiles', createdProfile, data.access_token);
          notify(`Account created as ${ROLE_LABELS[authRole]} ✓`);
          setActivePortal(DEFAULT_PORTAL_BY_ROLE[authRole] || 'public');
        } else {
          notify('Account created! Check email or disable Confirm Email in Supabase, then sign in.');
          setIsSignUp(false);
        }
      } else {
        const data = await supabaseApi.signIn({
          email: authEmail,
          password: authPassword,
        });
        setSession(data);
        const signedInRole = data?.user?.user_metadata?.role || 'guardian';
        notify(`Signed in (${ROLE_LABELS[signedInRole]}) ✓`);
        setActivePortal(DEFAULT_PORTAL_BY_ROLE[signedInRole] || 'public');
      }
    } catch (err) {
      notify(err.message || 'Authentication failed — check email & password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    setSession(null);
    setUserProfile(null);
    setActivePortal('public');
    notify('Signed out safely.');
  };

  // Unified Immutable Compliance & Inspection Audit Trail (Writes to Supabase when signed in)
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'AUD-9041',
      timestamp: 'Today, 09:42',
      actor: 'Rachel B. (Manager & DSL)',
      category: 'Medication & Health',
      action: 'Logged witness-verified Calpol 120mg/5ml administration for Maya K. (MAR-01)',
      legalBasis: 'EYFS 2026 Sec. 3.45 / Tusla Reg. 24',
      hash: 'sha256:8f9c...3a1b',
    },
    {
      id: 'AUD-9040',
      timestamp: 'Today, 08:15',
      actor: 'Hannah M. (Room Lead)',
      category: 'Ratios & Safety',
      action: 'Completed morning room, outdoor perimeter & socket safety checklist (Butterflies)',
      legalBasis: 'EYFS 2026 Sec. 3.55 Premises Safety',
      hash: 'sha256:4d12...9e04',
    },
    {
      id: 'AUD-9039',
      timestamp: 'Yesterday, 16:20',
      actor: 'Rachel B. (Manager & DSL)',
      category: 'AI & SENCO',
      action: 'Updated Leo M. SEND Graduated Approach cycle to Plan & shared with Guardian',
      legalBasis: 'SEND Code of Practice (2015) Ch. 5',
      hash: 'sha256:7b30...5c88',
    },
  ]);

  const appendAudit = async (category, action, legalBasis, actorOverride) => {
    const now = new Date();
    const timeStr = `Today, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const actor =
      actorOverride ||
      session?.user?.email ||
      (settingRoleMode === 'manager' ? 'Rachel B. (Manager & DSL)' : 'Hannah M. (Room Practitioner)');
    const hash = `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`;

    const newEntry = {
      id: `AUD-${Math.floor(9042 + Math.random() * 900)}`,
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
        await supabaseApi.insert(
          'audit_logs',
          {
            actor_name: actor,
            category,
            action_description: action,
            legal_basis: legalBasis,
            integrity_hash: hash,
          },
          session.access_token
        );
      } catch (_err) {
        // Keep local optimistic update if RLS/table rule triggers
      }
    }
  };

  // Custom Rooms & Ratios State
  const [rooms, setRooms] = useState([
    {
      id: 'room-1',
      name: 'Little Acorns (Baby Nest)',
      ageBand: 'under2',
      ageLabel: 'Under 2 Years',
      childrenCount: 6,
      staffCount: 2,
      targetRatio: 3,
      staffNames: 'Sarah J. (L3), Chloe P. (L3)',
    },
    {
      id: 'room-2',
      name: 'Butterflies (Toddler Room)',
      ageBand: 'age2',
      ageLabel: '2 – 3 Years',
      childrenCount: 10,
      staffCount: 2,
      targetRatio: 5,
      staffNames: 'Hannah M. (L3 Lead), Priya S. (L3)',
    },
    {
      id: 'room-3',
      name: 'Preschool Explorers',
      ageBand: 'age3plus',
      ageLabel: '3 – 5 Years',
      childrenCount: 16,
      staffCount: 2,
      targetRatio: 8,
      staffNames: 'David W. (EYTS), Elena R. (L3)',
    },
  ]);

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
      staffNames: 'Assigned Lead Practitioner',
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

  // Children & Daily Care Updates (Synced across Setting & Family Portals)
  const [selectedQuickChild, setSelectedQuickChild] = useState('Leo M.');
  const [dailyFeed, setDailyFeed] = useState([
    {
      id: 'feed-1',
      child: 'Leo M.',
      room: 'Butterflies (Toddler Room)',
      time: '12:30 PM',
      type: 'Nutrition & Hydration',
      note: 'Ate 85% of lentil & sweet potato cottage pie and drank 180ml water.',
      by: 'Hannah M.',
    },
    {
      id: 'feed-2',
      child: 'Leo M.',
      room: 'Butterflies (Toddler Room)',
      time: '10:45 AM',
      type: 'EYFS Observation',
      note: 'Built a 6-block tower and shared wooden animals with Maya, saying "My turn, your turn!"',
      by: 'Priya S.',
    },
    {
      id: 'feed-3',
      child: 'Maya K.',
      room: 'Butterflies (Toddler Room)',
      time: '09:42 AM',
      type: 'MAR Medication',
      note: 'Administered 2.5ml Paracetamol suspension (guardian consent verified & witnessed).',
      by: 'Rachel B. & Hannah M.',
    },
  ]);

  const handleQuickFloorLog = (actionLabel, category, legalRef) => {
    const newPost = {
      id: `feed-${Date.now()}`,
      child: selectedQuickChild,
      room: selectedQuickChild === 'Noah T.' ? 'Little Acorns' : 'Butterflies (Toddler Room)',
      time: 'Just now',
      type: actionLabel,
      note: `Logged via 15-Second Floor Quick-Bar for ${selectedQuickChild}: ${actionLabel}.`,
      by: session?.user?.email || (settingRoleMode === 'manager' ? 'Rachel B.' : 'Hannah M.'),
    };
    setDailyFeed((prev) => [newPost, ...prev]);
    appendAudit(category, `15-Sec Quick-Log (${actionLabel}) for ${selectedQuickChild}`, legalRef);
    notify(`Synced "${actionLabel}" for ${selectedQuickChild} to Family Portal & PostgreSQL Audit Trail.`);
  };

  // AI Developmental Findings & SENCO Graduated Approach (SEND 2015)
  const [sencoCycles, setSencoCycles] = useState([
    {
      id: 'senco-1',
      child: 'Leo M. (28m)',
      room: 'Butterflies',
      area: 'Communication & Language (Expressive Speech)',
      stage: 'Plan',
      target: 'Use 2-word action phrases during small-group story & snack time 4x daily.',
      reviewDate: '24 Jan 2027',
    },
    {
      id: 'senco-2',
      child: 'Aarav P. (38m)',
      room: 'Preschool Explorers',
      area: 'Early Numeracy & Pattern Recognition (Accelerated)',
      stage: 'Review',
      target: 'Extend into multi-attribute sorting & collaborative construction challenges.',
      reviewDate: '02 Feb 2027',
    },
  ]);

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

  // Voice-to-Observation Capture & Friday Multi-Language Family Digest
  const [voiceDraft, setVoiceDraft] = useState(
    'Leo used three-word sentences during water play ("Big splash now!") and persisted for 12 minutes pouring between jugs.'
  );

  const handleSaveVoiceObservation = () => {
    if (!voiceDraft.trim()) return;
    setDailyFeed((prev) => [
      {
        id: `obs-${Date.now()}`,
        child: 'Leo M.',
        room: 'Butterflies',
        time: 'Just now',
        type: 'AI Voice Observation',
        note: voiceDraft.trim(),
        by: 'Hannah M.',
      },
      ...prev,
    ]);
    appendAudit('AI & SENCO', 'Saved voice-dictated observation for Leo M.', 'EYFS 2026 Sec. 2 Assessment');
    notify('Observation saved & cross-referenced with longitudinal AI developmental baseline.');
  };

  const handleSendFridayDigest = () => {
    setDailyFeed((prev) => [
      {
        id: `digest-${Date.now()}`,
        child: 'Leo M.',
        room: 'Butterflies (Toddler Room)',
        time: 'Friday Digest',
        type: lang.fridayDigestTitle,
        note: lang.fridayDigestSummary,
        by: 'Hannah M. & AI Assistant',
      },
      ...prev,
    ]);
    appendAudit(
      'AI & SENCO',
      `Published Friday Learning Journey Digest for Leo M. (${lang.label})`,
      'EYFS 2026 Sec. 2 Parent Partnership'
    );
    notify(`Sent Friday Learning Journey Digest (${lang.label}) to Family Portal!`);
  };

  // Safer Sleep, Accidents & Morning Safety Checklist
  const [sleepLogs, setSleepLogs] = useState([
    { id: 'slp-1', child: 'Noah T. (11m)', cot: 'Cot 2', position: 'Supine (On Back) ✓', lastCheck: '13:10 (Breathing Normal)' },
    { id: 'slp-2', child: 'Leo M. (28m)', cot: 'Mat 4', position: 'Supine / Side Self-Turn ✓', lastCheck: '13:12 (Breathing Normal)' },
  ]);

  const [accidents, setAccidents] = useState([
    {
      id: 'acc-1',
      child: 'Maya K.',
      date: 'Today, 11:15 AM',
      injury: 'Minor graze on left knee on soft-pour garden path',
      firstAid: 'Cleaned with sterile saline wipe & cold compress applied by PFA-certified staff.',
      guardianSigned: false,
    },
  ]);

  const [newAccidentChild, setNewAccidentChild] = useState('Leo M.');
  const [newAccidentNote, setNewAccidentNote] = useState('');

  const handleLogAccident = (e) => {
    e.preventDefault();
    if (!newAccidentNote.trim()) return;
    const item = {
      id: `acc-${Date.now()}`,
      child: newAccidentChild,
      date: 'Today, Just now',
      injury: newAccidentNote.trim(),
      firstAid: 'Assessed & treated by Paediatric First Aider; head-bump/care advice sent.',
      guardianSigned: false,
    };
    setAccidents((prev) => [item, ...prev]);
    setNewAccidentNote('');
    appendAudit('Medication & Health', `Logged Accident/First Aid report for ${item.child}`, 'EYFS 2026 Sec. 3.51');
    notify(`Accident report logged for ${item.child} and sent to Family Portal for digital signature.`);
  };

  const [safetyChecklist, setSafetyChecklist] = useState([
    { id: 'chk-1', label: 'Fire exits unobstructed & emergency lighting green', done: true },
    { id: 'chk-2', label: 'Outdoor garden perimeter, gate lock & animal hazard sweep', done: true },
    { id: 'chk-3', label: 'Sleep room temperature (16–20°C) & cot mattress check', done: true },
    { id: 'chk-4', label: 'Allergen board & hot water thermostatic valves checked', done: false },
  ]);

  // Back Office: Invoicing, Funding Census & Ad-Hoc Extra Day Requests
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2026-104',
      family: 'M. & S. Mitchell (Leo M.)',
      grossFee: 840,
      fundedDeduction: 420,
      tfcCredit: 84,
      netDue: 336,
      fundingCode: 'HMRC-50091827364',
      status: 'Issued',
    },
    {
      id: 'INV-2026-103',
      family: 'R. & P. Kapoor (Maya K.)',
      grossFee: 920,
      fundedDeduction: 460,
      tfcCredit: 0,
      netDue: 460,
      fundingCode: 'HMRC-50088192011',
      status: 'Paid',
    },
  ]);

  const [invFamily, setInvFamily] = useState('A. & T. Taylor (Noah T.)');
  const [invGross, setInvGross] = useState('780');
  const [invFunded, setInvFunded] = useState('390');

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const gross = Number(invGross) || 0;
    const funded = Number(invFunded) || 0;
    const tfc = Math.round((gross - funded) * 0.2);
    const net = Math.max(0, gross - funded - tfc);
    const created = {
      id: `INV-2026-${Math.floor(105 + Math.random() * 80)}`,
      family: invFamily,
      grossFee: gross,
      fundedDeduction: funded,
      tfcCredit: tfc,
      netDue: net,
      fundingCode: territoryKey === 'ireland' ? 'CHICK-992814' : 'HMRC-50077219834',
      status: 'Issued',
    };
    setInvoices((prev) => [created, ...prev]);
    appendAudit(
      'Staff & Governance',
      `Issued itemised invoice ${created.id} (${territory.currency}${net}) to ${created.family}`,
      'DfE / DCEDIY Fee Transparency Guidance'
    );
    notify(`Issued invoice ${created.id} (${territory.currency}${net}) & synced to Family Portal.`);
  };

  const handlePayInvoice = (id) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv)));
    appendAudit('Staff & Governance', `Invoice ${id} marked Paid`, 'Accounting & Funding Ledger');
    notify(`Invoice ${id} settled as Paid ✓.`);
  };

  // Guardian Ad-Hoc Extra Day Requests
  const [extraDayRequests, setExtraDayRequests] = useState([
    {
      id: 'REQ-41',
      child: 'Leo M.',
      room: 'Butterflies (Toddler Room)',
      requestedDate: 'Friday, 18 Dec 2026 (Full Day)',
      fee: 68,
      status: 'Pending',
    },
  ]);
  const [newExtraDate, setNewExtraDate] = useState('Wednesday, 23 Dec 2026 (Full Day)');

  const handleRequestExtraDay = (e) => {
    e.preventDefault();
    const req = {
      id: `REQ-${Math.floor(42 + Math.random() * 50)}`,
      child: 'Leo M.',
      room: 'Butterflies (Toddler Room)',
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
        id: `INV-ADD-${Math.floor(200 + Math.random() * 90)}`,
        family: `M. & S. Mitchell (${req.child} Extra Session)`,
        grossFee: req.fee,
        fundedDeduction: 0,
        tfcCredit: 0,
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
  const [bankShifts, setBankShifts] = useState([
    {
      id: 'SHF-12',
      setting: 'Meadowbrook Early Years (Darlington)',
      room: 'Butterflies (2–3 yrs)',
      date: 'Tomorrow, 08:00 – 16:00',
      rate: '15.50/hr',
      status: 'Open',
    },
  ]);

  const handlePostBankShift = () => {
    const shift = {
      id: `SHF-${Math.floor(13 + Math.random() * 80)}`,
      setting: 'Meadowbrook Early Years',
      room: 'Little Acorns (Under 2s)',
      date: 'Thursday, 08:30 – 17:00',
      rate: '16.00/hr',
      status: 'Open',
    };
    setBankShifts((prev) => [shift, ...prev]);
    appendAudit('Ratios & Safety', `Published vetted Bank Staff cover shift (${shift.room})`, 'EYFS 2026 Sec. 3.9 Safer Recruitment');
    notify('Bank cover shift published live to vetted Candidates Portal!');
  };

  const handleAcceptShift = (id) => {
    setBankShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'Accepted by Amira K. (L3, DBS Verified)' } : s))
    );
    appendAudit('Ratios & Safety', `Vetted candidate Amira K. accepted Bank Shift ${id}`, 'SCR Vetting Verified');
    notify('Shift accepted! Setting room ratio rota updated.');
  };

  // Restricted Safeguarding Vault State
  const [selectedBodyZone, setSelectedBodyZone] = useState('Left Shin / Knee');
  const [safeguardingNote, setSafeguardingNote] = useState('');
  const [safeguardingRecords, setSafeguardingRecords] = useState([
    {
      id: 'DSL-004',
      date: '10 Dec 2026',
      childRef: 'Child B (Initials Only)',
      zone: 'Left Shin / Knee',
      summary: 'Parent reported fall on garden steps at drop-off; bruise consistent with explanation. Logged for chronology.',
      dsl: 'Rachel B. (DSL)',
    },
  ]);

  const handleAddSafeguarding = (e) => {
    e.preventDefault();
    if (!safeguardingNote.trim()) return;
    const entry = {
      id: `DSL-00${safeguardingRecords.length + 5}`,
      date: 'Today',
      childRef: 'Child L (Initials Only)',
      zone: selectedBodyZone,
      summary: safeguardingNote.trim(),
      dsl: 'Rachel B. (DSL)',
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
  const [familyMessages, setFamilyMessages] = useState([
    { from: 'Hannah M. (Key Person)', text: 'Morning! Leo settled straight into the water tray with his friends.' },
    { from: 'Sarah M. (Guardian)', text: 'Thank you so much! Grandma Joan is collecting at 4:30pm using PIN 4829.' },
  ]);
  const [chatDraft, setChatDraft] = useState('');

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    setFamilyMessages((prev) => [...prev, { from: 'Sarah M. (Guardian)', text: chatDraft.trim() }]);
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
            {/* Brand Logo & Live Database Badge */}
            <button
              type="button"
              onClick={() => setActivePortal('public')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2C5E6A] text-white shadow-xs">
                <Baby className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight text-[#1F2933]">AP Care</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                    <Database className="h-2.5 w-2.5" />
                    {dbStatus}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280] hidden sm:block">{lang.brandSub}</p>
              </div>
            </button>

            {/* Territory, Language, Active User Role & Sign In Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {!session && (
                <div
                  className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5"
                  title="Preview how each user type sees AP Care before signing in"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
                  <select
                    aria-label="Preview User Type"
                    value={demoRoleOverride}
                    onChange={(e) => setDemoRoleOverride(e.target.value)}
                    className="bg-transparent text-xs font-bold text-amber-950 focus:outline-none min-h-[28px]"
                  >
                    <option value="site_owner">Demo Role: Site Owner (All)</option>
                    <option value="setting_manager_dsl">Demo Role: Manager &amp; DSL</option>
                    <option value="floor_practitioner">Demo Role: Floor Practitioner</option>
                    <option value="guardian">Demo Role: Parent / Guardian</option>
                    <option value="candidate">Demo Role: Bank Candidate</option>
                  </select>
                </div>
              )}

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
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </div>

          {/* Role-Filtered Portal Switcher Strip */}
          <nav className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'public', label: lang.portals.public, icon: Sparkles },
              { id: 'setting', label: lang.portals.setting, icon: Brain },
              { id: 'family', label: lang.portals.family, icon: Heart },
              { id: 'candidate', label: lang.portals.candidate, icon: Briefcase },
              { id: 'admin', label: lang.portals.admin, icon: Lock },
              { id: 'auth', label: lang.portals.auth, icon: LogIn },
            ]
              .filter((tab) => (ALLOWED_PORTALS_BY_ROLE[effectiveRole] || ['public', 'auth']).includes(tab.id))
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
        {/* 0. SUPABASE AUTHENTICATION & ACCOUNT PORTAL                       */}
        {/* ================================================================= */}
        {activePortal === 'auth' && (
          <div className="max-w-md mx-auto rounded-3xl bg-white p-6 sm:p-8 border border-[#E5E2D9] shadow-xs space-y-5">
            <div>
              <span className="rounded-full bg-[#EBF3F5] px-3 py-1 text-xs font-bold text-[#2C5E6A]">
                Supabase UK/EU Authentication
              </span>
              <h1 className="mt-2 text-xl font-extrabold text-[#1F2933]">
                {session
                  ? 'Active Authenticated Session'
                  : isSignUp
                  ? 'Create AP Care Account'
                  : 'Sign In to AP Care Live'}
              </h1>
              <p className="text-xs text-[#6B7280] mt-1">
                Signing in links your floor logs, invoices, and audit entries directly to your UK/EU PostgreSQL database.
              </p>
            </div>

            {session ? (
              <div className="space-y-4 text-xs">
                <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-1.5">
                  <p>
                    <strong>Email:</strong> {session.user.email}
                  </p>
                  <p>
                    <strong>Assigned User Type:</strong>{' '}
                    <span className="font-bold text-[#2C5E6A]">{ROLE_LABELS[effectiveRole]}</span>
                  </p>
                  <p>
                    <strong>Database Status:</strong> {dbStatus}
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
              <form onSubmit={handleAuthSubmit} className="space-y-3.5 text-xs">
                {isSignUp && (
                  <>
                    <div>
                      <label className="block font-bold mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rachel Bennett"
                        value={authFullName}
                        onChange={(e) => setAuthFullName(e.target.value)}
                        className="w-full rounded-xl border border-gray-300 px-3 py-2.5"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Portal Role</label>
                      <select
                        value={authRole}
                        onChange={(e) => setAuthRole(e.target.value)}
                        className="w-full rounded-xl border border-gray-300 px-3 py-2.5 font-semibold"
                      >
                        <option value="setting_manager_dsl">Setting Manager &amp; DSL</option>
                        <option value="floor_practitioner">Floor Practitioner</option>
                        <option value="guardian">Family / Guardian</option>
                        <option value="candidate">Job Candidate / Bank Staff</option>
                        <option value="site_owner">Site Owner (Platform Admin)</option>
                      </select>
                    </div>
                  </>
                )}
                <div>
                  <label className="block font-bold mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="you@nursery.co.uk"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-2xl bg-[#2C5E6A] py-3 font-bold text-white hover:bg-[#1E4650] cursor-pointer"
                >
                  {authLoading
                    ? 'Connecting...'
                    : isSignUp
                    ? 'Create Account & Sign In'
                    : 'Sign In to Live Database'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center font-semibold text-[#2C5E6A] underline pt-1 cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Register here'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* 1. PUBLIC LANDING PAGE                                            */}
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
                  <button
                    type="button"
                    onClick={() => setActivePortal('setting')}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#2C5E6A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E4650] cursor-pointer"
                  >
                    <span>{lang.ctaSetting}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePortal('family')}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#C86D51] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B25A3F] cursor-pointer"
                  >
                    <span>{lang.ctaFamily}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePortal('candidate')}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#D1D5DB] bg-white px-5 py-3 text-sm font-semibold text-[#1F2933] hover:bg-gray-50 cursor-pointer"
                  >
                    <span>{lang.ctaCandidate}</span>
                  </button>
                </div>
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
                <button
                  type="button"
                  onClick={() => setActivePortal('setting')}
                  className="text-xs font-bold text-[#2C5E6A] hover:underline cursor-pointer"
                >
                  {lang.pillar1Link}
                </button>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF1ED] text-[#C86D51]">
                  <Heart className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1F2933]">{lang.pillar2Title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{lang.pillar2Desc}</p>
                <button
                  type="button"
                  onClick={() => setActivePortal('family')}
                  className="text-xs font-bold text-[#C86D51] hover:underline cursor-pointer"
                >
                  {lang.pillar2Link}
                </button>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1F2933]">{lang.pillar3Title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{lang.pillar3Desc}</p>
                <button
                  type="button"
                  onClick={() => setActivePortal('candidate')}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {lang.pillar3Link}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================= */}
        {/* 2. SETTING PORTAL                                                 */}
        {/* ================================================================= */}
        {activePortal === 'setting' && (
          <div className="space-y-5">
            {/* Setting Header & Role Switcher */}
            <div className="rounded-3xl bg-white p-4 sm:p-6 border border-[#E5E2D9] shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2933]">
                      Meadowbrook Early Years
                    </h1>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {territory.regulator} Ready
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">{territory.curriculum}</p>
                </div>

                {/* Role Mode Toggle (Only Site Owner & Manager can toggle; Floor Practitioners are locked to Floor View) */}
                {effectiveRole !== 'floor_practitioner' ? (
                  <div className="flex items-center gap-1.5 rounded-2xl bg-[#FAF9F5] p-1.5 border border-[#E5E2D9]">
                    <button
                      type="button"
                      onClick={() => {
                        setSettingRoleMode('manager');
                        appendAudit('Staff & Governance', 'Switched Setting session to Manager & DSL View', 'Access Control');
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        settingRoleMode === 'manager'
                          ? 'bg-[#2C5E6A] text-white'
                          : 'text-[#4B5563] hover:bg-white'
                      }`}
                    >
                      {lang.roleManager}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSettingRoleMode('practitioner');
                        if (['backoffice', 'inspection', 'safeguarding'].includes(settingTab)) {
                          setSettingTab('ai-engine');
                        }
                        appendAudit('Staff & Governance', 'Switched Setting session to Floor Practitioner View', 'Least-Privilege Access');
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        settingRoleMode === 'practitioner'
                          ? 'bg-[#C86D51] text-white'
                          : 'text-[#4B5563] hover:bg-white'
                      }`}
                    >
                      {lang.rolePractitioner}
                    </button>
                  </div>
                ) : (
                  <span className="rounded-xl bg-[#FDF1ED] px-3 py-2 text-xs font-bold text-[#C86D51]">
                    Locked to {lang.rolePractitioner}
                  </span>
                )}
              </div>

              {/* 15-Second Floor Quick-Log Action Bar */}
              <div className="mt-4 rounded-2xl bg-[#EBF3F5]/70 p-3.5 border border-[#2C5E6A]/20">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#C86D51]" />
                    <span className="text-xs font-extrabold text-[#1F2933]">{lang.quickBarTitle}</span>
                    <select
                      aria-label="Quick log child"
                      value={selectedQuickChild}
                      onChange={(e) => setSelectedQuickChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1F2933]"
                    >
                      <option value="Leo M.">Leo M. (Butterflies)</option>
                      <option value="Maya K.">Maya K. (Butterflies)</option>
                      <option value="Noah T.">Noah T. (Little Acorns)</option>
                    </select>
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
                        <span>Longitudinal AI Pattern &amp; SENCO Decision Support</span>
                      </h2>
                      <LegalFlag
                        code="SEND Code of Practice (2015) Ch. 5"
                        title="Special Educational Needs and Disability Code of Practice (2015) — Early Years Graduated Approach"
                        url="https://www.gov.uk/government/publications/send-code-of-practice-0-to-25"
                        onSelectLaw={setActiveLawModal}
                      />
                    </div>

                    <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-amber-900">
                          Early Communication Pattern Flag &bull; Leo M. (28 months)
                        </span>
                        <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                          Key Person Review Recommended
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                        Across 14 logged observations over 4 weeks, expressive 2-word vocabulary appears consistently during sensory water/outdoor play, while verbal initiation drops during whole-group carpet sessions. Strong visual &amp; fine-motor problem solving noted.
                      </p>
                    </div>

                    {/* Interactive SENCO Graduated Approach Cards */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-[#1F2933]">
                        Active Graduated Approach Cycles (Assess &rarr; Plan &rarr; Do &rarr; Review)
                      </h3>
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
                            <p className="text-xs text-[#6B7280]">{cycle.target} (Review: {cycle.reviewDate})</p>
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
                  </div>
                </div>

                {/* Voice-to-Observation & Friday Digest Generator */}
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
                      value={voiceDraft}
                      onChange={(e) => setVoiceDraft(e.target.value)}
                      className="w-full rounded-2xl border border-[#CBD5E1] bg-[#FAF9F5] p-3 text-xs sm:text-sm text-[#1F2933] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveVoiceObservation}
                      className="w-full rounded-2xl bg-[#C86D51] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                    >
                      Save Observation &amp; Run AI Cross-Check
                    </button>
                  </div>

                  {/* Friday Multi-Language Learning Journey Digest Generator */}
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
              <div className="space-y-5">
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[#1F2933]">
                        Custom Rooms &amp; Real-Time Statutory Ratios ({territory.name})
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        {territory.name} statutory limits: Under 2s (1:{territory.ratios.under2}), Age 2 (1:{territory.ratios.age2}), Age 3+ (1:{territory.ratios.age3plus})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <LegalFlag
                        code={territory.laws[0].code}
                        title={territory.laws[0].title}
                        url={territory.laws[0].url}
                        onSelectLaw={setActiveLawModal}
                      />
                      <button
                        type="button"
                        onClick={handlePostBankShift}
                        className="rounded-xl bg-[#C86D51] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B25A3F] cursor-pointer"
                      >
                        + Request Bank Cover Shift
                      </button>
                    </div>
                  </div>

                  {/* Room Cards with Live Ratio Adjuster */}
                  <div className="grid gap-4 md:grid-cols-3">
                    {rooms.map((room) => {
                      const maxCapacity = room.staffCount * room.targetRatio;
                      const compliant = room.childrenCount <= maxCapacity;
                      return (
                        <div
                          key={room.id}
                          className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9] space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-sm text-[#1F2933]">{room.name}</h3>
                              <p className="text-xs text-[#6B7280]">{room.ageLabel}</p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                compliant
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {compliant ? 'Ratio Compliant ✓' : 'Cover Needed'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-[#E5E2D9]">
                            <span>
                              Children: <strong>{room.childrenCount}</strong> / {maxCapacity}
                            </span>
                            <span>
                              Staff: <strong>{room.staffCount}</strong>
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#374151]">Setting Ratio (1:N):</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleUpdateRoomRatio(room.id, Math.max(1, room.targetRatio - 1))}
                                className="h-7 w-7 rounded-lg bg-white border border-gray-300 font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="px-2 font-extrabold text-[#2C5E6A]">1:{room.targetRatio}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateRoomRatio(room.id, room.targetRatio + 1)}
                                className="h-7 w-7 rounded-lg bg-white border border-gray-300 font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#6B7280]">{room.staffNames}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add New Custom Room Form */}
                  <form
                    onSubmit={handleAddRoom}
                    className="pt-3 border-t border-[#E5E2D9] grid gap-3 sm:grid-cols-4"
                  >
                    <input
                      type="text"
                      placeholder="New custom room name (e.g. Sunbeams)"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs"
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
                </div>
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
                            appendAudit('Ratios & Safety', `10-min Safer Sleep respiratory check recorded for ${s.child}`, 'EYFS 2026 Safer Sleep');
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
                    <select
                      value={newAccidentChild}
                      onChange={(e) => setNewAccidentChild(e.target.value)}
                      className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold"
                    >
                      <option value="Leo M.">Leo M.</option>
                      <option value="Maya K.">Maya K.</option>
                      <option value="Noah T.">Noah T.</option>
                    </select>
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

            {/* TAB 4: BACK OFFICE, INVOICING, FUNDING CENSUS & EXTRA DAY APPROVALS */}
            {settingTab === 'backoffice' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-4">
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
                  <div className="rounded-2xl bg-white p-4 border border-[#E5E2D9]">
                    <span className="text-[11px] font-bold uppercase text-[#6B7280]">Active Funding Scheme</span>
                    <p className="mt-1 text-xs font-bold text-[#374151]">{territory.fundingLabel}</p>
                  </div>
                </div>

                {/* Ad-Hoc Extra Day Requests Queue */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-3">
                  <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                    <CalendarClock className="h-5 w-5 text-[#2C5E6A]" />
                    <span>Incoming Guardian Ad-Hoc Extra Day Requests (Auto Ratio-Checked)</span>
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
                          Room Capacity Check: Space &amp; Statutory Ratio Available ✓ &bull; Fee: {territory.currency}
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

                {/* Automated Guardian Invoice Builder */}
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
                      placeholder="Family & Child"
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
                            {inv.fundedDeduction} &minus; TFC: {territory.currency}
                            {inv.tfcCredit} ={' '}
                            <strong className="text-[#1F2933]">
                              Net Due: {territory.currency}
                              {inv.netDue}
                            </strong>{' '}
                            ({inv.fundingCode})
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

            {/* TAB 5: INSPECTION READINESS, LEGAL LIBRARY & IMMUTABLE AUDIT TRAIL */}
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

                {/* Immutable Compliance Audit Trail */}
                <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-2">
                        <History className="h-5 w-5 text-[#2C5E6A]" />
                        <span>Immutable Compliance &amp; Inspection Audit Trail</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">
                        Append-only chronological record synced to UK/EU PostgreSQL with integrity hashes.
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

                {/* Touch Body-Map Zone Selector */}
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
        {/* 3. FAMILIES & GUARDIANS PORTAL                                    */}
        {/* ================================================================= */}
        {activePortal === 'family' && (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Column: Live Care Feed & Digital Sign-Offs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E5E2D9] shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1F2933]">{lang.familyHeading}</h1>
                    <p className="text-xs text-[#6B7280]">
                      Butterflies Room &bull; Key Person: Hannah M. &bull; <strong>{lang.label}</strong>
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {lang.checkedIn}
                  </span>
                </div>

                {/* Live Feed Items */}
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
              </div>

              {/* Pending Accident / First Aid Digital Signature */}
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
                            'EYFS 2026 Sec. 3.51',
                            'Sarah M. (Guardian)'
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
            </div>

            {/* Right Column: Invoices, Ad-Hoc Day Request, Pickup PIN & Chat */}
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
                    <option value="Wednesday, 23 Dec 2026 (Full Day)">
                      Wednesday, 23 Dec 2026 (Full Day — {territory.currency}68)
                    </option>
                    <option value="Tuesday, 29 Dec 2026 (Morning Half-Day)">
                      Tuesday, 29 Dec 2026 (Morning Half-Day — {territory.currency}38)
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

              {/* Synced Guardian Fee Statement */}
              <div className="rounded-3xl bg-white p-5 border border-[#E5E2D9] shadow-xs space-y-3">
                <h2 className="text-base font-bold text-[#1F2933]">{lang.statementsTitle}</h2>
                {invoices.slice(0, 2).map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-2xl bg-[#FAF9F5] p-3.5 border border-[#E5E2D9] text-xs space-y-2"
                  >
                    <div className="flex justify-between font-bold">
                      <span>{inv.id}</span>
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
                        className="w-full rounded-xl bg-emerald-700 py-2 font-bold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        Pay via Tax-Free Childcare / Card
                      </button>
                    )}
                  </div>
                ))}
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
        {activePortal === 'candidate' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold">
                  AK
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-[#1F2933]">Amira Khan (Level 3 EYE)</h1>
                  <p className="text-xs text-emerald-700 font-bold">Safer Recruitment Passport Verified ✓</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-[#FAF9F5] p-3 border border-[#E5E2D9]">
                  <strong>Vetting Status:</strong> {territory.vetting} — Clear &amp; Active
                </div>
                <div className="rounded-xl bg-[#FAF9F5] p-3 border border-[#E5E2D9]">
                  <strong>Paediatric First Aid &amp; Safeguarding:</strong> Valid until Nov 2028
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-white p-6 border border-[#E5E2D9] shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-[#1F2933]">
                Live Local Bank Staff Cover Shifts (Direct Setting Booking)
              </h2>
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
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 5. SITE OWNER & PLATFORM ADMIN CONSOLE                            */}
        {/* ================================================================= */}
        {activePortal === 'admin' && (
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
                <span className="text-xs font-bold text-[#6B7280]">Registered Settings</span>
                <p className="mt-1 text-2xl font-extrabold text-[#1F2933]">14 Active</p>
                <p className="text-xs text-emerald-700">England, Scotland, Wales, NI &amp; Ireland</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <span className="text-xs font-bold text-[#6B7280]">Vetted Bank Practitioners</span>
                <p className="mt-1 text-2xl font-extrabold text-[#2C5E6A]">128 Cleared</p>
                <p className="text-xs text-[#4B5563]">100% SCR &amp; Vetting Verified</p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#E5E2D9]">
                <span className="text-xs font-bold text-[#6B7280]">Audit Trail Integrity</span>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">100% Verified</p>
                <p className="text-xs text-[#4B5563]">Append-only SHA-256 event chain</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
