// AP Care — Production Build v5.0.1 (Live Supabase Legacy Column Compatibility & Working Multilingual Support)
import React, { useState, useEffect, useMemo } from "react";

const APP_VERSION = "5.0.1-SCHEMA-COMPAT-MULTILINGUAL";

const LANGUAGES = [
  { code: "en", label: "English (UK)", dir: "ltr" },
  { code: "pl", label: "Polski", dir: "ltr" },
  { code: "ur", label: "اردو (Urdu)", dir: "rtl" },
  { code: "cy", label: "Cymraeg", dir: "ltr" },
  { code: "ro", label: "Română", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
];

const TRANSLATIONS = {
  en: {
    floor: "Floor & Ratios",
    itmp: "Learning & ITMP",
    health: "Sleep & Health",
    send: "SEND & APDR",
    family: "Families & Billing",
    dsl: "DSL & SCR",
    parentPortal: "Parent Portal",
    staffView: "Staff View",
    lock: "Lock",
    dbLive: "DB Live · Sync",
    syncDb: "Sync DB",
    syncing: "Syncing...",
    saferSleep: "Safer Sleep Checks",
    startSleep: "Start Sleep Session",
    accidents: "Accidents & First Aid",
    logAccident: "Log Accident Record",
    medication: "Medication (Consent-Gated MAR)",
    apdrCyclesTitle: "Connected Assess → Plan → Do → Review Cycles",
    apdrCyclesSub: "Everyday ITMP observations feed directly into targets, strategies, and impact reviews.",
    stageAssess: "1. Assess",
    stagePlan: "2. Plan (ILP Target)",
    stageDo: "3. Do (Everyday Support)",
    stageReview: "4. Review (Impact)",
    completeReviewBtn: "Complete Review",
    feedNextCycleBtn: "Feed into Next Cycle →",
    viewAuditTrail: "View Stage Audit Trail",
    hideAuditTrail: "Hide Audit Trail",
    newApdrTitle: "Start New Assess → Plan → Do Cycle",
    assessPlaceholder: "1. ASSESS — Strengths, interests, observations and emerging needs...",
    apdrParentPlaceholder: "Parents' Voice informing this assessment...",
    planPlaceholder: "2. PLAN — Individual outcome / ILP target...",
    doPlaceholder: "3. DO — Everyday strategies, interactions and resources...",
    createApdrBtn: "Create Connected APDR Cycle ✓",
    layer1Title: "Layer 1: Everyday ITMP Evidence",
    openItmpBtn: "Open Learning & ITMP Workspace →",
    provisionsTitle: "Costed SEND Provisions",
    twoYearSectionTitle: "Progress Check at Age Two — Dedicated Parents' Voice & Prime Areas",
    twoYearSectionSub: "Parents' home knowledge informs the assessment across Communication & Language, Physical Development, and PSED.",
    saveTwoYearBtn: "Save Two-Year Progress Check ✓",
    homeVoiceTitle: "Everyday Home Voice (All Children)",
    homeVoiceSub: "Share interests, new words, gestures, what works well at home, or anything you've noticed.",
    shareHomeBtn: "Share Everyday Home Update ✓",
    twoYearTitle: "Two-Year Progress Check — Parents' Voice",
    twoYearSub: "Your answers directly inform your child's two-year check.",
    submitTwoYearBtn: "Submit Two-Year Parents' Voice ✓",
    prompts: {
      enjoysAtHome: "What does your child particularly enjoy doing at home?",
      communicates: "How does your child communicate their needs and interests?",
      independence: "How are they developing their independence?",
      playAndInteract: "How do they play and interact with family members and other children?",
      newSkills: "Have you noticed any new skills or milestones?",
      concerns: "Is there anything you are concerned or unsure about?",
      supportWanted: "Is there anything you would particularly like us to support?",
    },
  },
  pl: {
    floor: "Sale i proporcje",
    itmp: "Nauka i ITMP",
    health: "Sen i zdrowie",
    send: "SEND i APDR",
    family: "Rodziny i opłaty",
    dsl: "DSL i SCR",
    parentPortal: "Portal rodzica",
    staffView: "Widok personelu",
    lock: "Zablokuj",
    dbLive: "Baza aktywna · Synchronizuj",
    syncDb: "Synchronizuj",
    syncing: "Synchronizacja...",
    saferSleep: "Kontrola bezpiecznego snu",
    startSleep: "Rozpocznij drzemkę",
    accidents: "Wypadki i pierwsza pomoc",
    logAccident: "Zapisz wypadek",
    medication: "Leki (MAR za zgodą)",
    apdrCyclesTitle: "Połączone cykle Oceń → Zaplanuj → Działaj → Oceń (APDR)",
    apdrCyclesSub: "Codzienne obserwacje ITMP bezpośrednio wspierają cele, strategie i przeglądy efektów.",
    stageAssess: "1. Oceń (Assess)",
    stagePlan: "2. Zaplanuj (Cel ILP)",
    stageDo: "3. Działaj (Codzienne wsparcie)",
    stageReview: "4. Przegląd (Efekty)",
    completeReviewBtn: "Zakończ przegląd",
    feedNextCycleBtn: "Przenieś do kolejnego cyklu →",
    viewAuditTrail: "Pokaż historię zmian etapu",
    hideAuditTrail: "Ukryj historię zmian etapu",
    newApdrTitle: "Rozpocznij nowy cykl Oceń → Zaplanuj → Działaj",
    assessPlaceholder: "1. OCEŃ — Mocne strony, zainteresowania, obserwacje i potrzeby...",
    apdrParentPlaceholder: "Głos rodziców wspierający tę ocenę...",
    planPlaceholder: "2. ZAPLANUJ — Indywidualny rezultat / cel ILP...",
    doPlaceholder: "3. DZIAŁAJ — Codzienne strategie, interakcje i pomoce...",
    createApdrBtn: "Utwórz połączony cykl APDR ✓",
    layer1Title: "Warstwa 1: Codzienne dowody ITMP",
    openItmpBtn: "Otwórz obszar Nauka i ITMP →",
    provisionsTitle: "Kosztorysowane wsparcie SEND",
    twoYearSectionTitle: "Bilans dwulatka — Głos rodziców i obszary bazowe",
    twoYearSectionSub: "Wiedza rodziców z domu wspiera ocenę w obszarach komunikacji, rozwoju fizycznego i PSED.",
    saveTwoYearBtn: "Zapisz bilans dwulatka ✓",
    homeVoiceTitle: "Głos rodziców z domu (wszystkie dzieci)",
    homeVoiceSub: "Podziel się zainteresowaniami, nowymi słowami, gestami lub tym, co dobrze działa w domu.",
    shareHomeBtn: "Wyślij aktualizację z domu ✓",
    twoYearTitle: "Bilans dwulatka — Głos rodziców",
    twoYearSub: "Twoje odpowiedzi bezpośrednio wspierają ocenę rozwoju dziecka.",
    submitTwoYearBtn: "Wyślij głos rodziców ✓",
    prompts: {
      enjoysAtHome: "Co Twoje dziecko najbardziej lubi robić w domu?",
      communicates: "Jak dziecko komunikuje swoje potrzeby i zainteresowania?",
      independence: "Jak rozwija swoją samodzielność?",
      playAndInteract: "Jak bawi się i nawiązuje kontakty z rodziną oraz innymi dziećmi?",
      newSkills: "Czy zauważyłeś/aś nowe umiejętności lub kamienie milowe?",
      concerns: "Czy jest coś, co Cię niepokoi lub w czym nie masz pewności?",
      supportWanted: "W czym szczególnie chciałbyś/chciałabyś, abyśmy pomogli?",
    },
  },
  ur: {
    floor: "کمرے اور تناسب",
    itmp: "سیکھنا اور ITMP",
    health: "نیند اور صحت",
    send: "SEND اور APDR",
    family: "والدین اور بلنگ",
    dsl: "DSL اور SCR",
    parentPortal: "والدین پورٹل",
    staffView: "عملہ ویو",
    lock: "لاک کریں",
    dbLive: "ڈیٹا بیس لائیو · سنک",
    syncDb: "سنک کریں",
    syncing: "سنک ہو رہا ہے...",
    saferSleep: "محفوظ نیند کی جانچ",
    startSleep: "نیند کا وقت شروع کریں",
    accidents: "حادثات اور ابتدائی طبی امداد",
    logAccident: "حادثہ ریکارڈ کریں",
    medication: "ادویات (اجازت کے ساتھ MAR)",
    apdrCyclesTitle: "منسلک جائزہ → منصوبہ → عمل → نظرِ ثانی (APDR)",
    apdrCyclesSub: "روزمرہ ITMP مشاہدات براہِ راست اہداف، حکمتِ عملی اور نتائج سے جڑتے ہیں۔",
    stageAssess: "1. جائزہ (Assess)",
    stagePlan: "2. منصوبہ (ILP ہدف)",
    stageDo: "3. عمل (روزمرہ مدد)",
    stageReview: "4. نظرِ ثانی (اثر)",
    completeReviewBtn: "نظرِ ثانی مکمل کریں",
    feedNextCycleBtn: "اگلے مرحلے میں منتقل کریں →",
    viewAuditTrail: "مرحلے کی تاریخ دیکھیں",
    hideAuditTrail: "مرحلے کی تاریخ چھپائیں",
    newApdrTitle: "نیا جائزہ → منصوبہ → عمل مرحلہ شروع کریں",
    assessPlaceholder: "1. جائزہ — صلاحیتیں، دلچسپیاں، مشاہدات اور ابھرتی ضروریات...",
    apdrParentPlaceholder: "اس جائزے میں مدد دینے والی والدین کی رائے...",
    planPlaceholder: "2. منصوبہ — انفرادی نتیجہ / ILP ہدف...",
    doPlaceholder: "3. عمل — روزمرہ حکمتِ عملی، بات چیت اور وسائل...",
    createApdrBtn: "منسلک APDR مرحلہ بنائیں ✓",
    layer1Title: "پہلی پرت: روزمرہ ITMP شواہد",
    openItmpBtn: "سیکھنا اور ITMP صفحہ کھولیں →",
    provisionsTitle: "SEND معاون سہولیات",
    twoYearSectionTitle: "دو سالہ جائزہ — والدین کی رائے اور بنیادی شعبے",
    twoYearSectionSub: "گھر سے والدین کی معلومات بچے کے دو سالہ جائزے میں مدد دیتی ہیں۔",
    saveTwoYearBtn: "دو سالہ جائزہ محفوظ کریں ✓",
    homeVoiceTitle: "گھر سے والدین کی رائے (تمام بچے)",
    homeVoiceSub: "بچے کی دلچسپیاں، نئے الفاظ، اشارے یا گھر میں مفید طریقے شیئر کریں۔",
    shareHomeBtn: "گھر کی اپڈیٹ شیئر کریں ✓",
    twoYearTitle: "دو سالہ ترقی کا جائزہ — والدین کی رائے",
    twoYearSub: "آپ کے جوابات بچے کے دو سالہ جائزے میں براہِ راست مدد کرتے ہیں۔",
    submitTwoYearBtn: "والدین کی رائے جمع کریں ✓",
    prompts: {
      enjoysAtHome: "آپ کے بچے کو گھر میں کیا کرنا خاص طور پر پسند ہے؟",
      communicates: "آپ کا بچہ اپنی ضروریات اور دلچسپیاں کیسے بیان کرتا ہے؟",
      independence: "وہ خود مختاری میں کیسے ترقی کر رہے ہیں؟",
      playAndInteract: "وہ خاندان کے افراد اور دوسرے بچوں کے ساتھ کیسے کھیلتے ہیں؟",
      newSkills: "کیا آپ نے کوئی نئی مہارت یا پیش رفت دیکھی ہے؟",
      concerns: "کیا کوئی ایسی بات ہے جس کے بارے میں آپ فکرمند ہیں؟",
      supportWanted: "کیا کوئی خاص چیز ہے جس میں آپ ہماری مدد چاہتے ہیں؟",
    },
  },
  cy: {
    floor: "Ystafelloedd a Chymarebau",
    itmp: "Dysgu ac ITMP",
    health: "Cwsg ac Iechyd",
    send: "ADYaCh ac APDR",
    family: "Teuluoedd a Biliau",
    dsl: "DSL a SCR",
    parentPortal: "Porth Rhieni",
    staffView: "Golwg Staff",
    lock: "Cloi",
    dbLive: "Cronfa Fyw · Cysoni",
    syncDb: "Cysoni",
    syncing: "Yn cysoni...",
    saferSleep: "Gwiriadau Cwsg Diogel",
    startSleep: "Dechrau Sesiwn Gwsg",
    accidents: "Damweiniau a Chymorth Cyntaf",
    logAccident: "Cofnodi Damwain",
    medication: "Meddyginiaeth (MAR gyda Chaniatâd)",
    apdrCyclesTitle: "Cylchoedd Asesu → Cynllunio → Gweithredu → Adolygu Cysylltiedig",
    apdrCyclesSub: "Mae arsylwadau ITMP dyddiol yn bwydo'n uniongyrchol i dargedau, strategaethau ac adolygiadau.",
    stageAssess: "1. Asesu",
    stagePlan: "2. Cynllunio (Targed ILP)",
    stageDo: "3. Gweithredu (Cymorth Dyddiol)",
    stageReview: "4. Adolygu (Effaith)",
    completeReviewBtn: "Cwblhau Adolygiad",
    feedNextCycleBtn: "Bwydo i'r Cylch Nesaf →",
    viewAuditTrail: "Gweld Hanes y Cam",
    hideAuditTrail: "Cuddio Hanes y Cam",
    newApdrTitle: "Dechrau Cylch Asesu → Cynllunio → Gweithredu Newydd",
    assessPlaceholder: "1. ASESU — Cryfderau, diddordebau, arsylwadau ac anghenion...",
    apdrParentPlaceholder: "Llais rhieni yn llywio'r asesiad hwn...",
    planPlaceholder: "2. CYNLLUNIO — Canlyniad unigol / targed ILP...",
    doPlaceholder: "3. GWEITHREDU — Strategaethau dyddiol, rhyngweithio ac adnoddau...",
    createApdrBtn: "Creu Cylch APDR Cysylltiedig ✓",
    layer1Title: "Haen 1: Tystiolaeth ITMP Dyddiol",
    openItmpBtn: "Agor Gweithle Dysgu ac ITMP →",
    provisionsTitle: "Darpariaeth ADYaCh wedi'i Chostio",
    twoYearSectionTitle: "Gwiriad Dwy Flwydd — Llais Rhieni a Meysydd Craidd",
    twoYearSectionSub: "Mae gwybodaeth rhieni gartref yn llywio'r asesiad ar draws Cyfathrebu, Datblygiad Corfforol a PSED.",
    saveTwoYearBtn: "Cadw Gwiriad Cynnydd Dwy Flwydd ✓",
    homeVoiceTitle: "Llais Cartref Dyddiol (Pob Plentyn)",
    homeVoiceSub: "Rhannwch ddiddordebau, geiriau newydd, ystumiau, neu beth sy'n gweithio'n dda gartref.",
    shareHomeBtn: "Rhannu Diweddariad Cartref ✓",
    twoYearTitle: "Gwiriad Cynnydd Dwy Flwydd — Llais Rhieni",
    twoYearSub: "Mae eich atebion yn llywio gwiriad dwy flwydd eich plentyn yn uniongyrchol.",
    submitTwoYearBtn: "Cyflwyno Llais Rhieni ✓",
    prompts: {
      enjoysAtHome: "Beth mae eich plentyn yn ei fwynhau'n arbennig gartref?",
      communicates: "Sut mae eich plentyn yn cyfathrebu ei anghenion a'i ddiddordebau?",
      independence: "Sut maen nhw'n datblygu eu hannibyniaeth?",
      playAndInteract: "Sut maen nhw'n chwarae ac yn rhyngweithio â theulu a phlant eraill?",
      newSkills: "Ydych chi wedi sylwi ar unrhyw sgiliau newydd?",
      concerns: "A oes unrhyw beth rydych chi'n poeni amdano?",
      supportWanted: "A oes unrhyw beth yr hoffech i ni ei gefnogi'n arbennig?",
    },
  },
  ro: {
    floor: "Săli și proporții",
    itmp: "Învățare și ITMP",
    health: "Somn și sănătate",
    send: "SEND și APDR",
    family: "Familii și facturi",
    dsl: "DSL și SCR",
    parentPortal: "Portal părinți",
    staffView: "Vedere personal",
    lock: "Blochează",
    dbLive: "DB Activ · Sincronizare",
    syncDb: "Sincronizează",
    syncing: "Se sincronizează...",
    saferSleep: "Verificări somn sigur",
    startSleep: "Începe sesiunea de somn",
    accidents: "Accidente și prim ajutor",
    logAccident: "Înregistrează accident",
    medication: "Medicație (MAR cu acord)",
    apdrCyclesTitle: "Cicluri conectate Evaluează → Planifică → Aplică → Revizuiește",
    apdrCyclesSub: "Observațiile zilnice ITMP hrănesc direct obiectivele, strategiile și revizuirile.",
    stageAssess: "1. Evaluează",
    stagePlan: "2. Planifică (Obiectiv ILP)",
    stageDo: "3. Aplică (Sprijin zilnic)",
    stageReview: "4. Revizuiește (Impact)",
    completeReviewBtn: "Finalizează revizuirea",
    feedNextCycleBtn: "Transferă în ciclul următor →",
    viewAuditTrail: "Vezi istoricul etapei",
    hideAuditTrail: "Ascunde istoricul etapei",
    newApdrTitle: "Începe un nou ciclu Evaluează → Planifică → Aplică",
    assessPlaceholder: "1. EVALUEAZĂ — Puncte forte, interese, observații și nevoi...",
    apdrParentPlaceholder: "Vocea părinților care informează această evaluare...",
    planPlaceholder: "2. PLANIFICĂ — Rezultat individual / obiectiv ILP...",
    doPlaceholder: "3. APLICĂ — Strategii zilnice, interacțiuni și resurse...",
    createApdrBtn: "Creează ciclu APDR conectat ✓",
    layer1Title: "Nivelul 1: Dovezi zilnice ITMP",
    openItmpBtn: "Deschide Învățare și ITMP →",
    provisionsTitle: "Resurse SEND costificate",
    twoYearSectionTitle: "Evaluarea la 2 ani — Vocea părinților și domenii de bază",
    twoYearSectionSub: "Informațiile de acasă contribuie la evaluarea de Comunicare, Dezvoltare fizică și PSED.",
    saveTwoYearBtn: "Salvează evaluarea la 2 ani ✓",
    homeVoiceTitle: "Vocea părinților de acasă (toți copiii)",
    homeVoiceSub: "Împărtășește interese, cuvinte noi, gesturi sau strategii care funcționează acasă.",
    shareHomeBtn: "Trimite actualizare de acasă ✓",
    twoYearTitle: "Evaluarea la 2 ani — Vocea părinților",
    twoYearSub: "Răspunsurile tale contribuie direct la evaluarea copilului.",
    submitTwoYearBtn: "Trimite vocea părinților ✓",
    prompts: {
      enjoysAtHome: "Ce îi place cel mai mult copilului tău să facă acasă?",
      communicates: "Cum își comunică nevoile și interesele?",
      independence: "Cum își dezvoltă independența?",
      playAndInteract: "Cum se joacă și interacționează cu familia și alți copii?",
      newSkills: "Ai observat abilități sau etape noi?",
      concerns: "Există ceva care te îngrijorează sau despre care nu ești sigur(ă)?",
      supportWanted: "Există ceva anume cu care ai dori să vă sprijinim?",
    },
  },
  es: {
    floor: "Aulas y ratios",
    itmp: "Aprendizaje e ITMP",
    health: "Sueño y salud",
    send: "SEND y APDR",
    family: "Familias y facturación",
    dsl: "DSL y SCR",
    parentPortal: "Portal de padres",
    staffView: "Vista de personal",
    lock: "Bloquear",
    dbLive: "BD Activa · Sincronizar",
    syncDb: "Sincronizar",
    syncing: "Sincronizando...",
    saferSleep: "Control de sueño seguro",
    startSleep: "Iniciar sesión de sueño",
    accidents: "Accidentes y primeros auxilios",
    logAccident: "Registrar accidente",
    medication: "Medicación (MAR con consentimiento)",
    apdrCyclesTitle: "Ciclos conectados Evaluar → Planificar → Hacer → Revisar",
    apdrCyclesSub: "Las observaciones diarias ITMP alimentan directamente objetivos, estrategias y revisiones.",
    stageAssess: "1. Evaluar",
    stagePlan: "2. Planificar (Objetivo ILP)",
    stageDo: "3. Hacer (Apoyo diario)",
    stageReview: "4. Revisar (Impacto)",
    completeReviewBtn: "Completar revisión",
    feedNextCycleBtn: "Pasar al siguiente ciclo →",
    viewAuditTrail: "Ver historial de etapa",
    hideAuditTrail: "Ocultar historial de etapa",
    newApdrTitle: "Iniciar nuevo ciclo Evaluar → Planificar → Hacer",
    assessPlaceholder: "1. EVALUAR — Fortalezas, intereses, observaciones y necesidades...",
    apdrParentPlaceholder: "Voz de los padres que informa esta evaluación...",
    planPlaceholder: "2. PLANIFICAR — Resultado individual / objetivo ILP...",
    doPlaceholder: "3. HACER — Estrategias diarias, interacciones y recursos...",
    createApdrBtn: "Crear ciclo APDR conectado ✓",
    layer1Title: "Capa 1: Evidencia diaria ITMP",
    openItmpBtn: "Abrir Aprendizaje e ITMP →",
    provisionsTitle: "Apoyos SEND presupuestados",
    twoYearSectionTitle: "Revisión de los 2 años — Voz de los padres y áreas clave",
    twoYearSectionSub: "Lo que ocurre en casa informa la evaluación en Comunicación, Desarrollo físico y PSED.",
    saveTwoYearBtn: "Guardar revisión de los 2 años ✓",
    homeVoiceTitle: "Voz diaria desde casa (todos los niños)",
    homeVoiceSub: "Comparte intereses, nuevas palabras, gestos o lo que funciona bien en casa.",
    shareHomeBtn: "Compartir actualización ✓",
    twoYearTitle: "Revisión de los 2 años — Voz de los padres",
    twoYearSub: "Tus respuestas informan directamente la evaluación de tu hijo/a.",
    submitTwoYearBtn: "Enviar voz de los padres ✓",
    prompts: {
      enjoysAtHome: "¿Qué disfruta hacer especialmente tu hijo/a en casa?",
      communicates: "¿Cómo comunica sus necesidades e intereses?",
      independence: "¿Cómo está desarrollando su independencia?",
      playAndInteract: "¿Cómo juega e interactúa con la familia y otros niños?",
      newSkills: "¿Has notado nuevas habilidades o logros?",
      concerns: "¿Hay algo que te preocupe o sobre lo que tengas dudas?",
      supportWanted: "¿Hay algo en particular en lo que te gustaría que apoyemos?",
    },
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

const PRIME_DEVELOPMENTAL_AREAS = [
  "Communication & Language",
  "Physical Development",
  "Personal, Social & Emotional Development",
];

const PARENT_VOICE_CATEGORIES = [
  "What child enjoys at home",
  "Words, gestures & communication at home",
  "Interests, strengths & new skills",
  "Strategies that work well at home",
  "Concerns or changes noticed",
  "Views on targets, support & progress",
];

const PARENTS_VOICE_PROMPTS = [
  { key: "enjoysAtHome", label: "What does your child particularly enjoy doing at home?" },
  { key: "communicates", label: "How does your child communicate their needs and interests?" },
  { key: "independence", label: "How are they developing their independence?" },
  { key: "playAndInteract", label: "How do they play and interact with family members and other children?" },
  { key: "newSkills", label: "Have you noticed any new skills or milestones?" },
  { key: "concerns", label: "Is there anything you are concerned or unsure about?" },
  { key: "supportWanted", label: "Is there anything you would particularly like us to support?" },
];

const INITIAL_ROOMS = [
  { id: "room-babies", name: "Buttercups (Under 2s)", ageBand: "under_2", ratio: 3, childCount: 1, staffCount: 1 },
  { id: "room-toddlers", name: "Acorns (Age 2)", ageBand: "age_2", ratio: 5, childCount: 1, staffCount: 1 },
  { id: "room-preschool", name: "Oaks (3–4s)", ageBand: "age_3_plus", ratio: 8, childCount: 1, staffCount: 1 },
];

const INITIAL_SCR = [
  {
    id: "st-1",
    name: "Sarah Jenkins",
    role: "Nursery Manager & DSL",
    roomId: "room-preschool",
    qualification: "EYTS / Level 6",
    dbsRef: "DBS-0018492011",
    dbsCleared: true,
    pfaExpiry: "2027-08-15",
    sgExpiry: "2027-04-10",
    status: "Cleared",
  },
  {
    id: "st-2",
    name: "Emma Lee",
    role: "Deputy SENCO & Key Person",
    roomId: "room-toddlers",
    qualification: "Level 3 Early Years Educator",
    dbsRef: "DBS-0019283746",
    dbsCleared: true,
    pfaExpiry: "2027-01-20",
    sgExpiry: "2027-06-01",
    status: "Cleared",
  },
  {
    id: "st-3",
    name: "Priya Patel",
    role: "Baby Room Lead",
    roomId: "room-babies",
    qualification: "Level 3 Early Years Educator",
    dbsRef: "DBS-0017726152",
    dbsCleared: true,
    pfaExpiry: "2027-11-05",
    sgExpiry: "2027-09-18",
    status: "Cleared",
  },
];

const INITIAL_CHILDREN = [
  {
    id: "c-1",
    firstName: "Arthur",
    lastName: "Pendleton",
    dob: "2024-01-14",
    roomId: "room-toddlers",
    checkedIn: true,
    checkedInAt: "08:15",
    allergies: "None recorded",
    fundingCode: "50019283746",
    eypp: true,
    daf: false,
    expectedDays: ["Mon", "Tue", "Wed", "Thu"],
    guardianName: "Claire Pendleton",
    guardianPhone: "07700 900112",
    emergencyContact: "David Pendleton (Dad) · 07700 900113",
    collectionPin: "4821",
    archived: false,
  },
  {
    id: "c-2",
    firstName: "Maya",
    lastName: "Okafor",
    dob: "2026-07-02",
    roomId: "room-babies",
    checkedIn: true,
    checkedInAt: "08:30",
    allergies: "Dairy (mild intolerance)",
    fundingCode: "Pending",
    eypp: false,
    daf: false,
    expectedDays: ["Mon", "Wed", "Fri"],
    guardianName: "Amara Okafor",
    guardianPhone: "07700 900245",
    emergencyContact: "Tunde Okafor (Dad) · 07700 900246",
    collectionPin: "7390",
    archived: false,
  },
  {
    id: "c-3",
    firstName: "Leo",
    lastName: "Kowalski",
    dob: "2023-06-19",
    roomId: "room-preschool",
    checkedIn: true,
    checkedInAt: "08:40",
    allergies: "Peanuts (EpiPen on site)",
    fundingCode: "50088172635",
    eypp: false,
    daf: true,
    expectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    guardianName: "Anna Kowalski",
    guardianPhone: "07700 900399",
    emergencyContact: "Marek Kowalski (Dad) · 07700 900398",
    collectionPin: "1954",
    archived: false,
  },
];

const INITIAL_OBSERVATIONS = [
  {
    id: "obs-1",
    childId: "c-1",
    frameworkUsed: "EYFS 2026 — In-the-Moment Planning",
    developmentalArea: "Communication & Language",
    sendArea: null,
    notice: "Arthur plays with cars and enjoys lining them up by colour, but does not regularly communicate with other children.",
    recognise: "Showing sustained interest, concentration and early categorising skills. Opportunity to extend purposeful communication.",
    respond: "Joined play alongside Arthur, modelled simple words ('red car', 'more', 'go'), used clear gestures and paused 5 seconds for response.",
    reflect: "Arthur copied the word 'car' and made eye contact to request another car from the basket.",
    whatChildCanDo: "Lines up cars with sustained focus; copies single words with gesture.",
    findingDifficult: "Initiating interaction with peers during busy carpet/group times.",
    nextSteps: "Continue modelling simple 2-word phrases during car play and snack routines.",
    parentCarerContribution: "Claire (Mum): Says 'more' and 'bus' at home when pointing to favourite toys.",
    parentVoiceCategory: "Words, gestures & communication at home",
    flagForDiscussion: true,
    barrierNote: "Finds noisy group transitions overwhelming; responds much better 1:1 with visual cues.",
    linkedIlpId: "ilp-1",
    practitioner: "Emma Lee",
    createdAt: "2026-12-10",
  },
  {
    id: "obs-2",
    childId: "c-1",
    frameworkUsed: "EYFS 2026 — In-the-Moment Planning",
    developmentalArea: "Communication & Language",
    sendArea: null,
    notice: "During snack time Arthur reached for apple slices without using words or pointing to the snack board.",
    recognise: "Understands snack routine well; building confidence to use purposeful gestures or single words to request.",
    respond: "Offered two-choice visual snack card ('apple' / 'banana'), modelled 'apple please' and waited calmly.",
    reflect: "Arthur tapped the apple picture and smiled when handed the slice.",
    whatChildCanDo: "Follows familiar routines and uses picture choice cards effectively.",
    findingDifficult: "Verbal requesting in noisy dining room.",
    nextSteps: "Keep two-choice visual cards on table during snack and lunch.",
    parentCarerContribution: "Claire (Mum): Holding up two options at home helps him choose without frustration.",
    parentVoiceCategory: "Strategies that work well at home",
    flagForDiscussion: true,
    barrierNote: "Needs visual choice cards and extra processing time in group routines.",
    linkedIlpId: "ilp-1",
    practitioner: "Emma Lee",
    createdAt: "2026-12-14",
  },
  {
    id: "obs-3",
    childId: "c-2",
    frameworkUsed: "EYFS 2026 — In-the-Moment Planning",
    developmentalArea: "Physical Development",
    sendArea: null,
    notice: "Maya reached repeatedly for the wooden treasure basket rings and rolled onto her side to grasp the rattle.",
    recognise: "Developing core strength, hand-eye coordination and purposeful reaching.",
    respond: "Placed high-contrast textured rings slightly to her left and narrated softly as she gripped them.",
    reflect: "Maya transferred the ring between hands and babbled happily for 4 minutes.",
    whatChildCanDo: "Reaches, grasps and transfers sensory objects between hands.",
    findingDifficult: "",
    nextSteps: "Offer varied natural textures during daily tummy-time play.",
    parentCarerContribution: "Amara (Mum): Loves crinkly cloth books at home after her morning nap.",
    parentVoiceCategory: "What child enjoys at home",
    flagForDiscussion: false,
    barrierNote: "",
    linkedIlpId: null,
    practitioner: "Priya Patel",
    createdAt: "2026-12-16",
  },
];

const INITIAL_ILPS = [
  {
    id: "ilp-1",
    childId: "c-1",
    cycleNumber: 1,
    previousCycleId: null,
    areaOfNeed: "Communication & Language",
    apdrStage: "Do",
    reviewDate: "2026-12-22",
    assess: {
      summary: "Repeated everyday ITMP observations show strong concentration with cars and sorting, alongside emerging need for purposeful communication support during routines and peer play.",
      linkedObsId: "obs-1",
      parentVoice: "Claire (Mum) shared that Arthur uses 'more' and 'bus' at home and responds well to two-choice visual prompts.",
      date: "2026-12-11",
      practitioner: "Emma Lee",
    },
    plan: {
      targets: "Arthur will use a gesture, picture card, or single word to request a preferred toy or snack in 3 out of 4 daily routines.",
      date: "2026-12-11",
      practitioner: "Emma Lee",
    },
    doStage: {
      actions: "Embed modelling, Makaton/natural gestures, 5-second pause time, and two-choice visual cards during everyday car play and snack routines.",
      date: "2026-12-12",
      practitioner: "Emma Lee",
    },
    review: {
      impact: "",
      linkedObsId: "",
      parentFeedback: "",
      nextDecision: "",
      date: "",
      practitioner: "",
    },
    history: [
      {
        date: "2026-12-11",
        stage: "Assess & Plan",
        by: "Emma Lee",
        note: "Cycle #1 agreed with Claire Pendleton & SENCO following repeated ITMP observations.",
      },
      {
        date: "2026-12-14",
        stage: "Do (ITMP Evidence)",
        by: "Emma Lee",
        note: "Linked snack-time observation: tapped apple picture card independently.",
      },
    ],
  },
];

const INITIAL_TWO_YEAR_CHECKS = [
  {
    id: "tyc-1",
    childId: "c-1",
    completedDate: "2026-12-12",
    practitioner: "Emma Lee",
    parentsVoice: {
      contributed: true,
      parentName: "Claire Pendleton (Mum)",
      recordingMethod: "In-person key person chat",
      date: "2026-12-11",
      linkedAreas: PRIME_DEVELOPMENTAL_AREAS,
      influenceOnAssessment: "Home communication words ('more', 'bus') and two-choice strategy were built directly into Arthur's everyday ITMP and Cycle #1 ILP.",
      answers: {
        enjoysAtHome: "Lining up toy cars, buses and splashing in the bath.",
        communicates: "Points, pulls my hand, and says 'more' and 'bus'.",
        independence: "Feeds himself with a spoon and helps pull off socks.",
        playAndInteract: "Plays warmly alongside older cousin; shy in loud groups.",
        newSkills: "Started copying animal sounds during bedtime stories.",
        concerns: "Hoping to see more single words before starting preschool.",
        supportWanted: "Consistent visual choice cards between home and nursery.",
      },
      followUps: [],
    },
    primeAreas: {
      communication: "Understands simple instructions and familiar routines; building expressive vocabulary through gestures and single words.",
      physical: "Confident walker and climber; uses pincer grip accurately when lining up small vehicles.",
      psed: "Settled with key person; shows deep focus in self-chosen play and enjoys calm 1:1 interactions.",
    },
    areasLessThanExpected: "Expressive spoken vocabulary in group contexts.",
    delayConcerns: "Emerging communication support need — being supported via APDR Cycle #1 rather than waiting.",
    plannedStrategies: "Daily language modelling, gestures, 5-second pause time, and visual choice cards shared with home.",
    healthVisitorDate: "2027-01-18",
    linkedApdrId: "ilp-1",
    history: [
      {
        date: "2026-12-12",
        by: "Emma Lee",
        note: "Completed Two-Year Progress Check with Parents' Voice embedded.",
      },
    ],
  },
];

const INITIAL_SLEEP_LOGS = [
  {
    id: "slp-1",
    childId: "c-2",
    startedAt: "10:15",
    lastCheckAt: "10:25",
    endedAt: null,
    adultInRoomVerified: true,
    breathingNormal: true,
    position: "On back (Clear cot)",
    staffName: "Priya Patel",
  },
];

const INITIAL_ACCIDENTS = [
  {
    id: "acc-1",
    childId: "c-3",
    date: "2026-12-15",
    time: "11:10",
    location: "Outdoor Garden",
    description: "Tripped on grass edging while running; small graze on left knee.",
    firstAid: "Cleaned with sterile wipe; cold compress applied; comforted.",
    parentInformed: true,
    seriousOfsted: false,
    ofstedDeadline: null,
    staffName: "Sarah Jenkins",
  },
];

const INITIAL_MED_CONSENTS = [
  {
    id: "mc-1",
    childId: "c-3",
    medicineName: "Cetirizine Oral Solution (5ml)",
    authorisedDose: "2.5ml once daily if mild reaction",
    reason: "Allergy action plan",
    startDate: "2026-09-01",
    endDate: "2027-08-31",
    signedByParent: "Anna Kowalski",
    recordedAt: "2026-09-01",
  },
];

const INITIAL_MAR_LOGS = [];

const INITIAL_PROVISIONS = [
  {
    id: "prov-1",
    childId: "c-1",
    intervention: "Small-group Communication & Visual Support",
    frequency: "Daily 15 mins embedded in play",
    fundingSource: "EYPP",
    weeklyCost: 32.5,
  },
];

const INITIAL_INVOICES = [
  {
    id: "inv-1",
    childId: "c-1",
    period: "December 2026",
    fundedHours: 30,
    privateHours: 8,
    hourlyRate: 7.5,
    mealsAndConsumables: 24,
    tfcCredit: 0,
    status: "Issued",
  },
];

const INITIAL_MESSAGES = [
  {
    id: "msg-1",
    childId: "c-1",
    sender: "Emma Lee (Key Person)",
    text: "Arthur had a lovely morning with the blue cars and used his snack picture card independently!",
    timestamp: "11:45",
  },
];

const INITIAL_SAFEGUARDING = [
  {
    id: "sg-1",
    childId: "c-3",
    date: "2026-12-08",
    category: "Welfare / Attendance Follow-up",
    summary: "First-day absence call completed at 09:20; mum confirmed mild cold.",
    actionTaken: "Logged call; child returned well on 10 Dec.",
    dslName: "Sarah Jenkins (DSL)",
    status: "Closed",
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: "aud-1",
    timestamp: "2026-12-16 08:30",
    category: "System",
    action: "Zero-storage session initialized",
    actor: "System",
    legalBasis: "UK GDPR Security",
    hash: "a1b2c3d4",
  },
];

function getSupabaseConfig() {
  let rawUrl = "";
  let rawKey = "";
  try {
    rawUrl = import.meta.env.VITE_SUPABASE_URL || "";
    rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
  } catch (_err) {
    rawUrl = "";
    rawKey = "";
  }
  const url = String(rawUrl || "").trim().replace(/\/+$/, "");
  const anonKey = String(rawKey || "").trim();
  const isValidUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url);
  if (!isValidUrl || !anonKey) {
    return { url: "", anonKey: "" };
  }
  return { url, anonKey };
}

function wipeBrowserStorage() {
  try {
    window.localStorage?.clear();
  } catch (_err) {
    // Ignore sandbox restriction
  }
  try {
    window.sessionStorage?.clear();
  } catch (_err) {
    // Ignore sandbox restriction
  }
}

function calculateAgeInMonths(dobIso) {
  if (!dobIso) return 0;
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  return Math.max(
    0,
    (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth())
  );
}

function evaluateReviewReminder(reviewDateIso, isCompleted) {
  if (isCompleted) {
    return { status: "completed", label: "Review Completed", badge: "bg-emerald-100 text-emerald-900 border-emerald-200" };
  }
  if (!reviewDateIso) {
    return { status: "unscheduled", label: "Review Unscheduled", badge: "bg-stone-100 text-stone-700 border-stone-200" };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(reviewDateIso);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { status: "overdue", label: `Overdue (${Math.abs(diffDays)}d)`, badge: "bg-rose-100 text-rose-900 border-rose-300" };
  }
  if (diffDays <= 7) {
    return { status: "due_soon", label: `Review Due in ${diffDays}d`, badge: "bg-amber-100 text-amber-950 border-amber-300" };
  }
  return { status: "on_track", label: `Review Due ${reviewDateIso}`, badge: "bg-sky-50 text-sky-900 border-sky-200" };
}

function getExpiryTrafficLight(dateIso) {
  if (!dateIso) return { label: "Missing", cls: "bg-rose-100 text-rose-900 border-rose-200" };
  const today = new Date();
  const exp = new Date(dateIso);
  const days = Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { label: `Expired (${dateIso})`, cls: "bg-rose-100 text-rose-900 border-rose-200" };
  if (days <= 60) return { label: `Renew Soon (${dateIso})`, cls: "bg-amber-100 text-amber-950 border-amber-200" };
  return { label: `Valid (${dateIso})`, cls: "bg-emerald-100 text-emerald-900 border-emerald-200" };
}

function simpleHash(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function Icon({ name }) {
  const icons = {
    users: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-4-4h-1M9 20H4v-2a4 4 0 014-4h1m4-4a4 4 0 100-8 4 4 0 000 8z" />
      </svg>
    ),
    eye: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
    heart: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z" />
      </svg>
    ),
    sparkles: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
    home: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h3m10-11v10a1 1 0 01-1 1h-3m-6 0h6" />
      </svg>
    ),
    shield: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
      </svg>
    ),
  };
  return icons[name] || null;
}

export default function App() {
  const supabaseCfg = useMemo(() => getSupabaseConfig(), []);

  // Auth & Session (RAM-only)
  const [currentUser, setCurrentUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  // Active Setting & Workspace Navigation
  const [activeSetting, setActiveSetting] = useState({
    id: "setting-demo-1",
    name: "Meadowbrook Early Years",
    urn: "EY284910",
  });
  const [activeTab, setActiveTab] = useState("floor");
  const [language, setLanguage] = useState("en");
  const [statusBanner, setStatusBanner] = useState("");
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [dbSyncStatus, setDbSyncStatus] = useState("preview");

  const activeLangMeta = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
    [language]
  );
  const t = (key) =>
    (TRANSLATIONS[language] && TRANSLATIONS[language][key]) ||
    TRANSLATIONS.en[key] ||
    key;
  const tPrompt = (promptKey, fallback) =>
    (TRANSLATIONS[language]?.prompts && TRANSLATIONS[language].prompts[promptKey]) ||
    fallback;

  // Core Operational State
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [scrEntries, setScrEntries] = useState(INITIAL_SCR);
  const [childrenRoster, setChildrenRoster] = useState(INITIAL_CHILDREN);
  const [childObservations, setChildObservations] = useState(INITIAL_OBSERVATIONS);
  const [ilpPlans, setIlpPlans] = useState(INITIAL_ILPS);
  const [twoYearChecks, setTwoYearChecks] = useState(INITIAL_TWO_YEAR_CHECKS);
  const [sleepLogs, setSleepLogs] = useState(INITIAL_SLEEP_LOGS);
  const [accidentReports, setAccidentReports] = useState(INITIAL_ACCIDENTS);
  const [medConsents, setMedConsents] = useState(INITIAL_MED_CONSENTS);
  const [marLogs, setMarLogs] = useState(INITIAL_MAR_LOGS);
  const [provisions, setProvisions] = useState(INITIAL_PROVISIONS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [safeguardingRecords, setSafeguardingRecords] = useState(INITIAL_SAFEGUARDING);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // Floor & Enrolment Form State
  const [showAddChild, setShowAddChild] = useState(false);
  const [isSavingChild, setIsSavingChild] = useState(false);
  const [newChild, setNewChild] = useState({
    firstName: "",
    lastName: "",
    dob: "2024-05-01",
    roomId: "room-toddlers",
    allergies: "None recorded",
    guardianName: "",
    guardianPhone: "",
  });
  const [revealedInitialPin, setRevealedInitialPin] = useState(null);
  const [pinSignOutChildId, setPinSignOutChildId] = useState(null);
  const [pinSignOutInput, setPinSignOutInput] = useState("");

  // Layer 1: Universal ITMP Form & Filter State
  const [obsChildId, setObsChildId] = useState("c-1");
  const [obsArea, setObsArea] = useState("Communication & Language");
  const [obsNotice, setObsNotice] = useState("");
  const [obsRecognise, setObsRecognise] = useState("");
  const [obsRespond, setObsRespond] = useState("");
  const [obsReflect, setObsReflect] = useState("");
  const [obsParentVoiceCategory, setObsParentVoiceCategory] = useState(PARENT_VOICE_CATEGORIES[0]);
  const [obsParentVoice, setObsParentVoice] = useState("");
  const [obsLinkedIlpId, setObsLinkedIlpId] = useState("");
  const [obsFlagForDiscussion, setObsFlagForDiscussion] = useState(false);
  const [obsBarrierNote, setObsBarrierNote] = useState("");
  const [itmpFilterChildId, setItmpFilterChildId] = useState("all");
  const [itmpOnlyFlagged, setItmpOnlyFlagged] = useState(false);

  // Layer 2: APDR Cycle Form & Review State
  const [ilpChildId, setIlpChildId] = useState("c-1");
  const [ilpAreaOfNeed, setIlpAreaOfNeed] = useState("Communication & Language");
  const [ilpReviewDate, setIlpReviewDate] = useState("2027-01-30");
  const [ilpFromCycleId, setIlpFromCycleId] = useState(null);
  const [ilpLinkedObsId, setIlpLinkedObsId] = useState("");
  const [ilpAssessSummary, setIlpAssessSummary] = useState("");
  const [ilpParentVoice, setIlpParentVoice] = useState("");
  const [ilpTargets, setIlpTargets] = useState("");
  const [ilpDoActions, setIlpDoActions] = useState("");
  const [reviewingPlanId, setReviewingPlanId] = useState(null);
  const [reviewImpact, setReviewImpact] = useState("");
  const [reviewParentFeedback, setReviewParentFeedback] = useState("");
  const [reviewNextDecision, setReviewNextDecision] = useState("");
  const [reviewLinkedObsId, setReviewLinkedObsId] = useState("");
  const [expandedAuditPlanId, setExpandedAuditPlanId] = useState(null);

  // Layer 3: Two-Year Progress Check Form State
  const [tycChildId, setTycChildId] = useState("c-3");
  const [tycParentName, setTycParentName] = useState("");
  const [tycRecordingMethod] = useState("In-person key person chat");
  const [tycParentContributed, setTycParentContributed] = useState(true);
  const [tycLinkedAreas] = useState(PRIME_DEVELOPMENTAL_AREAS);
  const [tycInfluence, setTycInfluence] = useState("");
  const [tycParentAnswers, setTycParentAnswers] = useState({
    enjoysAtHome: "",
    communicates: "",
    independence: "",
    playAndInteract: "",
    newSkills: "",
    concerns: "",
    supportWanted: "",
  });
  const [tycComm, setTycComm] = useState("");
  const [tycPhys, setTycPhys] = useState("");
  const [tycPsed, setTycPsed] = useState("");
  const [tycLessThanExpected, setTycLessThanExpected] = useState("");
  const [tycDelayConcerns, setTycDelayConcerns] = useState("");
  const [tycStrategies, setTycStrategies] = useState("");
  const [tycHvDate, setTycHvDate] = useState("2027-02-01");

  // Sleep, Accident & MAR Form State
  const [sleepChildId, setSleepChildId] = useState("c-2");
  const [sleepAdultInRoom, setSleepAdultInRoom] = useState(true);
  const [accChildId, setAccChildId] = useState("c-3");
  const [accLocation, setAccLocation] = useState("Outdoor Garden");
  const [accDesc, setAccDesc] = useState("");
  const [accFirstAid, setAccFirstAid] = useState("");
  const [accSeriousOfsted, setAccSeriousOfsted] = useState(false);
  const [consentChildId, setConsentChildId] = useState("c-3");
  const [consentMedName, setConsentMedName] = useState("");
  const [consentDose, setConsentDose] = useState("");
  const [consentReason, setConsentReason] = useState("");
  const [consentParentSig, setConsentParentSig] = useState("");
  const [marChildId, setMarChildId] = useState("c-3");
  const [marConsentId, setMarConsentId] = useState("mc-1");
  const [marDoseGiven, setMarDoseGiven] = useState("");
  const [marWitness, setMarWitness] = useState("");
  const [isSavingMarDose, setIsSavingMarDose] = useState(false);

  // Families, Billing & DSL Form State
  const [msgChildId, setMsgChildId] = useState("c-1");
  const [msgText, setMsgText] = useState("");
  const [invChildId, setInvChildId] = useState("c-1");
  const [invPrivateHours, setInvPrivateHours] = useState(8);
  const [invMeals] = useState(24);
  const [sgChildId, setSgChildId] = useState("c-3");
  const [sgCategory, setSgCategory] = useState("Welfare / Attendance Follow-up");
  const [sgSummary, setSgSummary] = useState("");
  const [sgAction, setSgAction] = useState("");

  // Parent Portal Form State
  const [portalChildId, setPortalChildId] = useState("c-1");
  const [guardianHomeVoiceCategory, setGuardianHomeVoiceCategory] = useState(PARENT_VOICE_CATEGORIES[0]);
  const [guardianHomeVoiceArea, setGuardianHomeVoiceArea] = useState("Communication & Language");
  const [guardianHomeVoiceText, setGuardianHomeVoiceText] = useState("");
  const [guardianApdrPlanId, setGuardianApdrPlanId] = useState("");
  const [guardianApdrVoiceText, setGuardianApdrVoiceText] = useState("");
  const [guardianTwoYearAnswers, setGuardianTwoYearAnswers] = useState({
    enjoysAtHome: "",
    communicates: "",
    independence: "",
    playAndInteract: "",
    newSkills: "",
    concerns: "",
    supportWanted: "",
  });
  const [guardianPinInput, setGuardianPinInput] = useState("");

  // Modals State
  const [profileChildId, setProfileChildId] = useState(null);
  const [profileStaffId, setProfileStaffId] = useState(null);
  const [reportTwoYearId, setReportTwoYearId] = useState(null);
  const [expandedProfilePlanId, setExpandedProfilePlanId] = useState(null);
  const [editingChildId, setEditingChildId] = useState(null);
  const [editChildForm, setEditChildForm] = useState({
    allergies: "",
    guardianName: "",
    guardianPhone: "",
    emergencyContact: "",
  });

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

  async function supabaseFetch(path, options = {}, tokenOverride = null) {
    const token = tokenOverride || accessToken;
    if (!supabaseCfg.url || !supabaseCfg.anonKey || !token) return null;
    const res = await fetch(`${supabaseCfg.url}${path}`, {
      ...options,
      headers: {
        apikey: supabaseCfg.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch (_err) {
        parsed = null;
      }
    }
    if (!res.ok) {
      throw new Error(parsed?.message || `Supabase HTTP ${res.status}`);
    }
    return parsed;
  }

  async function persistSupabaseRecord(path, options, label) {
    if (!supabaseCfg.url || !supabaseCfg.anonKey || !accessToken) {
      return { synced: false, data: null };
    }
    try {
      const data = await supabaseFetch(path, options);
      return { synced: true, data };
    } catch (_err) {
      setStatusBanner(`Saved ${label} locally (Supabase sync pending).`);
      return { synced: false, data: null };
    }
  }

  function formatRoleLabel(role) {
    if (role === "site_owner") return "Site Owner & DSL";
    if (role === "setting_manager_dsl") return "Manager & DSL";
    if (role === "guardian") return "Parent / Carer";
    return "Early Years Practitioner";
  }

  async function loadTenantFromSupabase(token, userId, fallbackEmail, fallbackName) {
    if (!supabaseCfg.url || !supabaseCfg.anonKey || !token) return;
    setIsSyncingDb(true);
    try {
      let profile = null;
      try {
        const profRows = await supabaseFetch(
          `/rest/v1/profiles?id=eq.${userId}&select=*`,
          { method: "GET" },
          token
        );
        profile = Array.isArray(profRows) ? profRows[0] || null : null;
      } catch (_err) {
        profile = null;
      }

      const resolvedRole = profile?.role || "setting_manager_dsl";
      const resolvedSettingId = profile?.setting_id || activeSetting.id;

      setCurrentUser({
        id: userId || "live-user",
        name: profile?.full_name || fallbackName || fallbackEmail || "Staff Member",
        email: fallbackEmail || "",
        role: resolvedRole,
        roleLabel: formatRoleLabel(resolvedRole),
      });

      if (resolvedRole === "guardian") {
        setActiveTab("portal");
      }

      if (profile?.setting_id) {
        try {
          const settingRows = await supabaseFetch(
            `/rest/v1/settings?id=eq.${profile.setting_id}&select=*`,
            { method: "GET" },
            token
          );
          if (Array.isArray(settingRows) && settingRows[0]) {
            setActiveSetting({
              id: settingRows[0].id,
              name: settingRows[0].name || "AP Care Setting",
              urn: settingRows[0].urn || "",
            });
          }
        } catch (_err) {
          // Keep default setting label if settings table has no row
        }
      }

      const canViewDsl =
        resolvedRole === "setting_manager_dsl" || resolvedRole === "site_owner";

      const endpoints = [
        { key: "rooms", path: `/rest/v1/rooms?setting_id=eq.${resolvedSettingId}&order=created_at.asc` },
        { key: "children", path: `/rest/v1/children?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "observations", path: `/rest/v1/child_observations?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "ilps", path: `/rest/v1/ilp_plans?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "twoYear", path: `/rest/v1/two_year_checks?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "sleep", path: `/rest/v1/sleep_logs?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "accidents", path: `/rest/v1/accident_reports?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "consents", path: `/rest/v1/medication_consents?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "mar", path: `/rest/v1/medication_logs?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "provisions", path: `/rest/v1/provision_records?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "invoices", path: `/rest/v1/invoices?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "messages", path: `/rest/v1/messages?setting_id=eq.${resolvedSettingId}&order=created_at.desc` },
        { key: "audits", path: `/rest/v1/audit_logs?setting_id=eq.${resolvedSettingId}&order=created_at.desc&limit=100` },
      ];

      if (canViewDsl) {
        endpoints.push(
          { key: "scr", path: `/rest/v1/scr_entries?setting_id=eq.${resolvedSettingId}&order=created_at.asc` },
          { key: "safeguarding", path: `/rest/v1/safeguarding_records?setting_id=eq.${resolvedSettingId}&order=created_at.desc` }
        );
      } else {
        setSafeguardingRecords([]);
        setScrEntries([]);
      }

      const settled = await Promise.allSettled(
        endpoints.map((ep) => supabaseFetch(ep.path, { method: "GET" }, token))
      );

      const results = {};
      endpoints.forEach((ep, idx) => {
        if (settled[idx].status === "fulfilled" && Array.isArray(settled[idx].value)) {
          results[ep.key] = settled[idx].value;
        }
      });

      if (results.rooms && results.rooms.length > 0) {
        setRooms(
          results.rooms.map((r) => ({
            id: r.id,
            name: r.name,
            ageBand: r.age_band || "age_2",
            ratio: Number(r.ratio) || 5,
            childCount: 0,
            staffCount: 1,
          }))
        );
      }

      if (results.children && results.children.length > 0) {
        const mappedChildren = results.children.map((c) => ({
          id: c.id,
          firstName: c.first_name || "",
          lastName: c.last_name || "",
          dob: c.dob || "2024-01-01",
          roomId: c.room_id || (results.rooms?.[0]?.id || "room-toddlers"),
          checkedIn: Boolean(c.checked_in),
          checkedInAt: c.checked_in_at || null,
          allergies: c.allergies || "None recorded",
          fundingCode: c.funding_code || "Pending",
          eypp: Boolean(c.eypp),
          daf: Boolean(c.daf),
          expectedDays: Array.isArray(c.expected_days) ? c.expected_days : ["Mon", "Tue", "Wed"],
          guardianName: c.guardian_name || "Parent / Carer",
          guardianPhone: c.guardian_phone || "Not recorded",
          emergencyContact: c.emergency_contact || "To be confirmed",
          collectionPin: c.collection_pin || "0000",
          archived: Boolean(c.archived),
        }));
        setChildrenRoster(mappedChildren);
        const firstId = mappedChildren[0]?.id;
        if (firstId) {
          setObsChildId(firstId);
          setIlpChildId(firstId);
          setTycChildId(firstId);
          setSleepChildId(firstId);
          setAccChildId(firstId);
          setConsentChildId(firstId);
          setMarChildId(firstId);
          setMsgChildId(firstId);
          setInvChildId(firstId);
          setSgChildId(firstId);
          setPortalChildId(firstId);
        }
      }

      if (results.observations) {
        setChildObservations(
          results.observations.map((o) => ({
            id: o.id,
            childId: o.child_id,
            frameworkUsed: o.framework_used || "EYFS 2026 — In-the-Moment Planning",
            developmentalArea: o.developmental_area || "Communication & Language",
            sendArea: o.send_area || null,
            notice: o.notice || o.what_child_can_do || "",
            recognise: o.recognise || o.developmental_area || "",
            respond: o.respond || "",
            reflect: o.reflect || o.next_steps || "",
            whatChildCanDo: o.what_child_can_do || o.notice || "",
            findingDifficult: o.finding_difficult || o.barrier_note || "",
            nextSteps: o.next_steps || o.reflect || "",
            parentCarerContribution: o.parent_carer_contribution || "",
            parentVoiceCategory: o.parent_voice_category || null,
            flagForDiscussion: Boolean(o.flag_for_discussion),
            barrierNote: o.barrier_note || "",
            linkedIlpId: o.linked_ilp_id || null,
            practitioner: o.practitioner || "Staff",
            createdAt: String(o.created_at || "").slice(0, 10),
          }))
        );
      }

      if (results.ilps) {
        setIlpPlans(
          results.ilps.map((p) => {
            const assessObj =
              p.assess && typeof p.assess === "object"
                ? p.assess
                : {
                    summary: p.assess_summary || p.strengths || "",
                    parentVoice: p.parent_voice || "",
                    date: p.assess_date || "",
                    practitioner: p.assess_practitioner || p.practitioner || "",
                  };
            const planObj =
              p.plan && typeof p.plan === "object"
                ? p.plan
                : {
                    targets: p.targets || p.plan_targets || p.outcome || "",
                    date: p.plan_date || "",
                    practitioner: p.plan_practitioner || p.practitioner || "",
                  };
            const doObj =
              p.do_stage && typeof p.do_stage === "object"
                ? p.do_stage
                : {
                    actions: p.actions || p.do_actions || p.strategies || "",
                    date: p.do_date || "",
                    practitioner: p.do_practitioner || p.practitioner || "",
                  };
            const reviewObj =
              p.review && typeof p.review === "object"
                ? p.review
                : {
                    impact: p.review_impact || p.impact || "",
                    parentFeedback: p.review_parent_feedback || "",
                    nextDecision: p.review_next_decision || "",
                    date: p.review_date_completed || "",
                    practitioner: p.review_practitioner || "",
                  };
            return {
              id: p.id,
              childId: p.child_id,
              cycleNumber: Number(p.cycle_number) || 1,
              previousCycleId: p.previous_cycle_id || null,
              areaOfNeed: p.area_of_need || p.area || "Communication & Language",
              apdrStage: p.apdr_stage || "Assess",
              reviewDate: p.review_date || "",
              assess: assessObj,
              plan: planObj,
              doStage: doObj,
              review: reviewObj,
              history: Array.isArray(p.history) ? p.history : [],
            };
          })
        );
      }

      if (results.accidents) {
        setAccidentReports(
          results.accidents.map((a) => {
            const rawDate = a.date || a.incident_date || a.occurred_at || a.created_at || "";
            const dateStr = rawDate ? String(rawDate).slice(0, 10) : "—";
            const rawTime = a.time || a.incident_time || (a.occurred_at && String(a.occurred_at).includes("T") ? String(a.occurred_at).slice(11, 16) : "") || (a.created_at && String(a.created_at).includes("T") ? String(a.created_at).slice(11, 16) : "");
            return {
              id: a.id,
              childId: a.child_id,
              childNameFallback: a.child_name || null,
              date: dateStr,
              time: rawTime ? String(rawTime).slice(0, 5) : "",
              location: a.location || a.incident_location || "Nursery",
              description:
                a.description ||
                a.incident_description ||
                a.details ||
                a.summary ||
                a.injury_details ||
                a.body_part ||
                "Incident recorded in log",
              firstAid:
                a.first_aid ||
                a.first_aid_given ||
                a.treatment ||
                a.action_taken ||
                "Comforted & assessed by practitioner",
              parentInformed: Boolean(a.parent_informed ?? true),
              seriousOfsted: Boolean(a.serious_ofsted ?? a.ofsted_notifiable ?? false),
              ofstedDeadline: a.ofsted_deadline || null,
              staffName: a.staff_name || a.reported_by || "Staff",
            };
          })
        );
      }

      if (results.consents) {
        setMedConsents(
          results.consents.map((m) => ({
            id: m.id,
            childId: m.child_id,
            medicineName: m.medicine_name || m.medication_name || "Medicine",
            authorisedDose: m.authorised_dose || m.dosage || "As directed",
            reason: m.reason || "",
            startDate: m.start_date || "",
            endDate: m.end_date || "",
            signedByParent: m.signed_by_parent || "Parent / Carer",
            recordedAt: m.recorded_at || String(m.created_at || "").slice(0, 10),
          }))
        );
      }

      if (results.mar) {
        setMarLogs(
          results.mar.map((m) => ({
            id: m.id,
            childId: m.child_id,
            consentId: m.consent_id || "",
            medicineName: m.medicine_name || m.medication_name || "Medicine",
            doseGiven: m.dose_given || m.dosage || "—",
            timeGiven:
              m.time_given ||
              (m.administered_at ? String(m.administered_at).slice(11, 16) : "") ||
              String(m.created_at || "").slice(11, 16) ||
              "—",
            administeredBy: m.administered_by || "Staff",
            witnessedBy: m.witnessed_by || "Sole practitioner",
            parentInformedAt: m.parent_informed_at || null,
          }))
        );
      }

      if (results.provisions) {
        setProvisions(
          results.provisions.map((pr) => ({
            id: pr.id,
            childId: pr.child_id,
            intervention: pr.intervention,
            frequency: pr.frequency || "",
            fundingSource: pr.funding_source || "EYPP",
            weeklyCost: Number(pr.weekly_cost) || 0,
          }))
        );
      }

      if (results.invoices) {
        setInvoices(
          results.invoices.map((inv) => ({
            id: inv.id,
            childId: inv.child_id,
            period: inv.period,
            fundedHours: Number(inv.funded_hours) || 0,
            privateHours: Number(inv.private_hours) || 0,
            hourlyRate: Number(inv.hourly_rate) || 7.5,
            mealsAndConsumables: Number(inv.meals_and_consumables) || 0,
            tfcCredit: Number(inv.tfc_credit) || 0,
            status: inv.status || "Issued",
          }))
        );
      }

      if (results.messages) {
        setMessages(
          results.messages.map((m) => ({
            id: m.id,
            childId: m.child_id,
            sender: m.sender || m.sender_name || "Staff",
            text: m.text || m.body || m.content || m.message || "",
            timestamp: m.timestamp || String(m.created_at || "").slice(11, 16),
          }))
        );
      }

      if (results.scr && results.scr.length > 0) {
        setScrEntries(
          results.scr.map((st) => ({
            id: st.id,
            name: st.name || st.staff_name || st.full_name || "Staff Member",
            role: st.role || st.job_title || "Early Years Practitioner",
            roomId: st.room_id,
            qualification: st.qualification || "Early Years Qualified",
            dbsRef: st.dbs_ref || st.dbs_number || "On file",
            dbsCleared: Boolean(st.dbs_cleared ?? true),
            pfaExpiry: st.pfa_expiry || st.first_aid_expiry || "",
            sgExpiry: st.sg_expiry || st.safeguarding_expiry || "",
            status: st.status || "Cleared",
          }))
        );
      }

      if (results.safeguarding) {
        setSafeguardingRecords(
          results.safeguarding.map((sg) => ({
            id: sg.id,
            childId: sg.child_id,
            date: sg.date || String(sg.created_at || "").slice(0, 10),
            category: sg.category || sg.concern_type || "Safeguarding Note",
            summary: sg.summary || sg.details || sg.concern_details || "",
            actionTaken: sg.action_taken || sg.actions || "",
            dslName: sg.dsl_name || "DSL",
            status: sg.status || "Open",
          }))
        );
      }

      if (results.audits) {
        setAuditLogs(
          results.audits.map((a) => ({
            id: a.id,
            timestamp: a.timestamp || String(a.created_at || "").slice(0, 16).replace("T", " "),
            category: a.category,
            action: a.action,
            actor: a.actor || "Staff",
            legalBasis: a.legal_basis || "",
            hash: a.entry_hash || "live",
          }))
        );
      }

      setDbSyncStatus("live");
    } catch (_err) {
      setDbSyncStatus("partial");
      setStatusBanner("Signed in — some Supabase tables are awaiting the v5.0.0 SQL migration.");
    } finally {
      setIsSyncingDb(false);
    }
  }

  async function appendAudit(category, action, legalBasis) {
    const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
    const actor = currentUser?.name || "System";
    const hash = simpleHash(`${nowStr}|${category}|${action}|${actor}`);
    const entry = {
      id: `aud-${Date.now()}`,
      timestamp: nowStr,
      category,
      action,
      actor,
      legalBasis,
      hash,
    };
    setAuditLogs((prev) => [entry, ...prev]);

    if (supabaseCfg.url && supabaseCfg.anonKey && accessToken) {
      try {
        await supabaseFetch("/rest/v1/audit_logs", {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            timestamp: nowStr,
            category,
            action,
            actor,
            legal_basis: legalBasis,
            entry_hash: hash,
          }),
        });
      } catch (_err) {
        // Retain local audit entry if offline or restricted
      }
    }
  }

  async function handleLiveSignIn(e) {
    e.preventDefault();
    setLoginError("");
    if (!supabaseCfg.url || !supabaseCfg.anonKey) {
      setLoginError(
        "Supabase URL or Anon Key is missing in environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)."
      );
      return;
    }
    setIsSigningIn(true);
    try {
      const res = await fetch(
        `${supabaseCfg.url}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: supabaseCfg.anonKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: loginEmail.trim(),
            password: loginPassword,
          }),
        }
      );
      const rawText = await res.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch (_err) {
        throw new Error(`Unexpected response from auth endpoint (${res.status}).`);
      }
      if (!res.ok || !data?.access_token) {
        throw new Error(data?.error_description || data?.msg || "Invalid email or password.");
      }
      wipeBrowserStorage();
      setAccessToken(data.access_token);
      setCurrentUser({
        id: data.user?.id || "live-user",
        name: data.user?.user_metadata?.full_name || data.user?.email || "Sarah Jenkins",
        email: data.user?.email || loginEmail.trim(),
        role: "setting_manager_dsl",
        roleLabel: "Manager & DSL",
      });
      setLoginPassword("");
      await loadTenantFromSupabase(
        data.access_token,
        data.user?.id,
        data.user?.email || loginEmail.trim(),
        data.user?.user_metadata?.full_name
      );
    } catch (err) {
      setLoginError(err.message || "Sign-in failed.");
    } finally {
      setIsSigningIn(false);
    }
  }

  function handleEnterPreviewSession(role = "setting_manager_dsl") {
    wipeBrowserStorage();
    setAccessToken(null);
    if (role === "guardian") {
      setCurrentUser({
        id: "preview-guardian",
        name: "Claire Pendleton",
        email: "claire.pendleton@example.com",
        role: "guardian",
        roleLabel: "Parent / Carer",
      });
      setActiveTab("portal");
    } else {
      setCurrentUser({
        id: "preview-manager",
        name: "Sarah Jenkins",
        email: "sarah@meadowbrook.uk",
        role: "setting_manager_dsl",
        roleLabel: "Manager & DSL",
      });
      setActiveTab("floor");
    }
  }

  function handleLockAndWipe() {
    wipeBrowserStorage();
    setCurrentUser(null);
    setAccessToken(null);
    setLoginPassword("");
    setStatusBanner("");
    setProfileChildId(null);
    setProfileStaffId(null);
  }

  // Derived Metrics
  const activeChildrenRoster = useMemo(
    () => childrenRoster.filter((c) => !c.archived),
    [childrenRoster]
  );

  const apdrDueCount = useMemo(
    () =>
      ilpPlans.filter((p) => {
        const rem = evaluateReviewReminder(p.reviewDate, Boolean(p.review?.date));
        return rem.status === "overdue" || rem.status === "due_soon";
      }).length,
    [ilpPlans]
  );

  const itmpFlaggedCount = useMemo(
    () => childObservations.filter((o) => o.flagForDiscussion).length,
    [childObservations]
  );

  const itmpFilteredObservations = useMemo(() => {
    return childObservations.filter((o) => {
      if (itmpFilterChildId !== "all" && o.childId !== itmpFilterChildId) return false;
      if (itmpOnlyFlagged && !o.flagForDiscussion) return false;
      return true;
    });
  }, [childObservations, itmpFilterChildId, itmpOnlyFlagged]);

  const emergingPatterns = useMemo(() => {
    const groups = {};
    childObservations.forEach((o) => {
      if (!o.flagForDiscussion && !o.barrierNote) return;
      const key = `${o.childId}__${o.developmentalArea}`;
      if (!groups[key]) {
        groups[key] = { childId: o.childId, area: o.developmentalArea, observations: [] };
      }
      groups[key].observations.push(o);
    });
    return Object.values(groups).filter((g) => g.observations.length >= 2);
  }, [childObservations]);

  // Floor Handlers
  async function handleAddChild(e) {
    e.preventDefault();
    if (isSavingChild || !newChild.firstName.trim() || !newChild.lastName.trim()) return;
    setIsSavingChild(true);
    try {
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const nowTime = new Date().toTimeString().slice(0, 5);
      const childObj = {
        id: `c-${Date.now()}`,
        firstName: newChild.firstName.trim(),
        lastName: newChild.lastName.trim(),
        dob: newChild.dob,
        roomId: newChild.roomId,
        checkedIn: true,
        checkedInAt: nowTime,
        allergies: newChild.allergies.trim() || "None recorded",
        fundingCode: "Pending",
        eypp: false,
        daf: false,
        expectedDays: ["Mon", "Tue", "Wed"],
        guardianName: newChild.guardianName.trim() || "Parent / Carer",
        guardianPhone: newChild.guardianPhone.trim() || "Not recorded",
        emergencyContact: "To be confirmed",
        collectionPin: pin,
        archived: false,
      };
      const res = await persistSupabaseRecord(
        "/rest/v1/children",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            first_name: childObj.firstName,
            last_name: childObj.lastName,
            dob: childObj.dob,
            room_id: childObj.roomId,
            checked_in: true,
            checked_in_at: nowTime,
            allergies: childObj.allergies,
            guardian_name: childObj.guardianName,
            guardian_phone: childObj.guardianPhone,
            emergency_contact: childObj.emergencyContact,
            collection_pin: pin,
          }),
        },
        "child enrolment"
      );
      const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : childObj.id;
      setChildrenRoster((prev) => [{ ...childObj, id: savedId }, ...prev]);
      setRevealedInitialPin({
        childName: `${childObj.firstName} ${childObj.lastName}`,
        pin,
        visible: false,
      });
      setShowAddChild(false);
      setNewChild({
        firstName: "",
        lastName: "",
        dob: "2024-05-01",
        roomId: "room-toddlers",
        allergies: "None recorded",
        guardianName: "",
        guardianPhone: "",
      });
      setStatusBanner(`Enrolled & signed in ${childObj.firstName} ${childObj.lastName} ✓`);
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
    const nowTime = new Date().toTimeString().slice(0, 5);
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === child.id ? { ...c, checkedIn: true, checkedInAt: nowTime } : c))
    );
    await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${child.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ checked_in: true, checked_in_at: nowTime }),
      },
      "child sign-in"
    );
    setStatusBanner(`${child.firstName} signed in at ${nowTime} ✓`);
    await appendAudit(
      "Attendance",
      `Signed in ${child.firstName} ${child.lastName} at ${nowTime}`,
      "EYFS Fire Register"
    );
  }

  async function handleConfirmPinSignOut(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === pinSignOutChildId);
    if (!child) return;
    if (pinSignOutInput.trim() !== child.collectionPin) {
      setStatusBanner("Incorrect 4-digit Collection PIN.");
      return;
    }
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === child.id ? { ...c, checkedIn: false, checkedInAt: null } : c))
    );
    await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${child.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ checked_in: false, checked_in_at: null }),
      },
      "child sign-out"
    );
    setPinSignOutChildId(null);
    setPinSignOutInput("");
    setStatusBanner(`${child.firstName} signed out with verified Collection PIN ✓`);
    await appendAudit(
      "Attendance",
      `Verified Collection PIN sign-out for ${child.firstName} ${child.lastName}`,
      "EYFS Safeguarding Handover"
    );
  }

  function handleExportChildSarPack(child) {
    const childObs = childObservations.filter((o) => o.childId === child.id);
    const childPlans = ilpPlans.filter((p) => p.childId === child.id);
    const childChecks = twoYearChecks.filter((t) => t.childId === child.id);
    const lines = [
      `UK GDPR SUBJECT ACCESS REQUEST (SAR) PACK — ${activeSetting.name}`,
      `Generated: ${new Date().toISOString()}`,
      `Child: ${child.firstName} ${child.lastName} (DOB: ${child.dob})`,
      `Guardian: ${child.guardianName} (${child.guardianPhone})`,
      `Allergies: ${child.allergies}`,
      "",
      `--- IN-THE-MOMENT PLANNING OBSERVATIONS (${childObs.length}) ---`,
      ...childObs.map(
        (o) =>
          `[${o.createdAt}] ${o.developmentalArea} | Notice: ${o.notice} | Recognise: ${o.recognise} | Respond: ${o.respond} | Reflect: ${o.reflect}`
      ),
      "",
      `--- APDR / ILP CYCLES (${childPlans.length}) ---`,
      ...childPlans.map(
        (p) =>
          `Cycle #${p.cycleNumber} (${p.areaOfNeed}, Stage: ${p.apdrStage}) | Assess: ${p.assess?.summary} | Plan: ${p.plan?.targets} | Do: ${p.doStage?.actions} | Review: ${p.review?.impact || "Pending"}`
      ),
      "",
      `--- TWO-YEAR PROGRESS CHECKS (${childChecks.length}) ---`,
      ...childChecks.map(
        (t) =>
          `[${t.completedDate}] Parents' Voice: ${t.parentsVoice?.contributed ? t.parentsVoice.parentName : "Pending"} | Strategies: ${t.plannedStrategies}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SAR_${child.firstName}_${child.lastName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    appendAudit("UK GDPR SAR", `Exported SAR Pack for ${child.firstName} ${child.lastName}`, "UK GDPR Art. 15");
  }

  // Layer 1: Universal ITMP Handlers
  async function handleAddItmpObservation(e) {
    e.preventDefault();
    if (!obsNotice.trim() || !obsRecognise.trim()) return;
    const child = childrenRoster.find((c) => c.id === obsChildId);
    const childName = child ? `${child.firstName} ${child.lastName}` : "Child";
    const noticeText = obsNotice.trim();
    const recogniseText = obsRecognise.trim();
    const respondText = obsRespond.trim() || "Observed and allowed time to explore.";
    const reflectText = obsReflect.trim() || "Will revisit interest in upcoming play.";
    const parentText = obsParentVoice.trim();
    const barrierText = obsBarrierNote.trim();
    const linkedId = obsLinkedIlpId || null;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";

    const newObs = {
      id: `obs-${Date.now()}`,
      childId: obsChildId,
      frameworkUsed: "EYFS 2026 — In-the-Moment Planning",
      developmentalArea: obsArea,
      sendArea: null,
      notice: noticeText,
      recognise: recogniseText,
      respond: respondText,
      reflect: reflectText,
      whatChildCanDo: noticeText,
      findingDifficult: barrierText,
      nextSteps: reflectText,
      parentCarerContribution: parentText,
      parentVoiceCategory: parentText ? obsParentVoiceCategory : null,
      flagForDiscussion: obsFlagForDiscussion,
      barrierNote: barrierText,
      linkedIlpId: linkedId,
      practitioner,
      createdAt: todayIso,
    };

    setChildObservations((prev) => [newObs, ...prev]);

    if (linkedId) {
      const targetPlan = ilpPlans.find((p) => p.id === linkedId);
      const nextHistory = [
        ...(targetPlan?.history || []),
        {
          date: todayIso,
          stage: "Do (ITMP Evidence)",
          by: practitioner,
          note: `Linked ITMP (${obsArea}): ${reflectText.slice(0, 100)}`,
        },
      ];
      setIlpPlans((prev) =>
        prev.map((p) => (p.id === linkedId ? { ...p, history: nextHistory } : p))
      );
      await persistSupabaseRecord(
        `/rest/v1/ilp_plans?id=eq.${linkedId}`,
        { method: "PATCH", body: JSON.stringify({ history: nextHistory }) },
        "APDR history"
      );
    }

    const res = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: obsChildId,
          framework_used: "EYFS 2026 — In-the-Moment Planning",
          developmental_area: obsArea,
          notice: noticeText,
          recognise: recogniseText,
          respond: respondText,
          reflect: reflectText,
          what_child_can_do: noticeText,
          finding_difficult: barrierText,
          next_steps: reflectText,
          parent_carer_contribution: parentText || null,
          parent_voice_category: parentText ? obsParentVoiceCategory : null,
          flag_for_discussion: obsFlagForDiscussion,
          barrier_note: barrierText || null,
          linked_ilp_id: linkedId,
          practitioner,
        }),
      },
      "In-the-Moment Planning observation"
    );
    if (Array.isArray(res.data) && res.data[0]?.id) {
      const dbId = res.data[0].id;
      setChildObservations((prev) =>
        prev.map((o) => (o.id === newObs.id ? { ...o, id: dbId } : o))
      );
    }

    setObsNotice("");
    setObsRecognise("");
    setObsRespond("");
    setObsReflect("");
    setObsFlagForDiscussion(false);
    setObsBarrierNote("");
    setObsLinkedIlpId("");
    setObsParentVoice("");
    setStatusBanner(`Saved In-the-Moment observation for ${childName} ✓`);

    await appendAudit(
      "In-the-Moment Planning",
      `Recorded ITMP (${obsArea}) for ${childName}${obsFlagForDiscussion ? " [Flagged for Discussion]" : ""}${linkedId ? " [Linked to ILP]" : ""}`,
      "EYFS Everyday Learning & SEND Graduated Approach"
    );
  }

  async function handleQuickLinkObsToIlp(obsId, ilpId) {
    const targetObs = childObservations.find((o) => o.id === obsId);
    if (!targetObs) return;
    const cleanIlpId = ilpId || null;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";

    setChildObservations((prev) =>
      prev.map((o) => (o.id === obsId ? { ...o, linkedIlpId: cleanIlpId } : o))
    );

    await persistSupabaseRecord(
      `/rest/v1/child_observations?id=eq.${obsId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ linked_ilp_id: cleanIlpId }),
      },
      "observation ILP link"
    );

    if (cleanIlpId) {
      const targetPlan = ilpPlans.find((p) => p.id === cleanIlpId);
      const nextHistory = [
        ...(targetPlan?.history || []),
        {
          date: todayIso,
          stage: "Do (ITMP Evidence)",
          by: practitioner,
          note: `Linked observation (${targetObs.createdAt}, ${targetObs.developmentalArea}): ${(
            targetObs.reflect || targetObs.whatChildCanDo
          ).slice(0, 100)}`,
        },
      ];
      setIlpPlans((prev) =>
        prev.map((p) => (p.id === cleanIlpId ? { ...p, history: nextHistory } : p))
      );
      await persistSupabaseRecord(
        `/rest/v1/ilp_plans?id=eq.${cleanIlpId}`,
        { method: "PATCH", body: JSON.stringify({ history: nextHistory }) },
        "APDR history"
      );
      setStatusBanner("Linked everyday ITMP observation directly to ILP target ✓");
    } else {
      setStatusBanner("Unlinked observation from ILP target.");
    }
  }

  function handleStartApdrFromPattern(childId, area, flaggedObsList) {
    const child = childrenRoster.find((c) => c.id === childId);
    const summaryText = flaggedObsList
      .slice(0, 3)
      .map(
        (o) =>
          `[${o.createdAt}] ${o.notice || o.whatChildCanDo}${
            o.barrierNote ? ` (Barrier: ${o.barrierNote})` : ""
          }`
      )
      .join(" | ");
    const parentNotes = flaggedObsList
      .filter((o) => Boolean(o.parentCarerContribution))
      .map((o) => o.parentCarerContribution)
      .join(" | ");

    setIlpChildId(childId);
    setIlpAreaOfNeed(area);
    setIlpFromCycleId(null);
    setIlpLinkedObsId(flaggedObsList[0]?.id || "");
    setIlpAssessSummary(
      `Emerging pattern noticed across ${flaggedObsList.length} everyday ITMP observations in ${area}: ${summaryText}`
    );
    setIlpParentVoice(parentNotes);
    setIlpTargets("");
    setIlpDoActions(flaggedObsList[0]?.respond || "");
    setActiveTab("send");
    setProfileChildId(null);
    setStatusBanner(
      `Pre-filled APDR Assess from ${flaggedObsList.length} flagged ITMP observations for ${
        child?.firstName || "child"
      }.`
    );
  }

  // Layer 2: APDR Cycle Handlers
  async function handleCreateApdrCycle(e) {
    e.preventDefault();
    if (!ilpAssessSummary.trim() || !ilpTargets.trim()) return;
    const child = childrenRoster.find((c) => c.id === ilpChildId);
    const existingCycles = ilpPlans.filter((p) => p.childId === ilpChildId);
    const nextNum = existingCycles.length + 1;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const newId = `ilp-${Date.now()}`;

    const newPlan = {
      id: newId,
      childId: ilpChildId,
      cycleNumber: nextNum,
      previousCycleId: ilpFromCycleId,
      areaOfNeed: ilpAreaOfNeed,
      apdrStage: ilpDoActions.trim() ? "Do" : "Plan",
      reviewDate: ilpReviewDate,
      assess: {
        summary: ilpAssessSummary.trim(),
        linkedObsId: ilpLinkedObsId,
        parentVoice: ilpParentVoice.trim(),
        date: todayIso,
        practitioner,
      },
      plan: {
        targets: ilpTargets.trim(),
        date: todayIso,
        practitioner,
      },
      doStage: {
        actions: ilpDoActions.trim() || "Strategies embedded in daily play and routines.",
        date: ilpDoActions.trim() ? todayIso : "",
        practitioner: ilpDoActions.trim() ? practitioner : "",
      },
      review: {
        impact: "",
        linkedObsId: "",
        parentFeedback: "",
        nextDecision: "",
        date: "",
        practitioner: "",
      },
      history: [
        {
          date: todayIso,
          stage: ilpDoActions.trim() ? "Assess, Plan & Do" : "Assess & Plan",
          by: practitioner,
          note: `Cycle #${nextNum} created for ${ilpAreaOfNeed}.`,
        },
      ],
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/ilp_plans",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newPlan.childId,
          cycle_number: newPlan.cycleNumber,
          previous_cycle_id: newPlan.previousCycleId,
          area_of_need: newPlan.areaOfNeed,
          apdr_stage: newPlan.apdrStage,
          review_date: newPlan.reviewDate,
          assess: newPlan.assess,
          plan: newPlan.plan,
          do_stage: newPlan.doStage,
          review: newPlan.review,
          history: newPlan.history,
        }),
      },
      "APDR cycle"
    );
    const savedPlanId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : newId;

    setIlpPlans((prev) => [{ ...newPlan, id: savedPlanId }, ...prev]);
    if (ilpLinkedObsId) {
      setChildObservations((prev) =>
        prev.map((o) => (o.id === ilpLinkedObsId ? { ...o, linkedIlpId: savedPlanId } : o))
      );
      await persistSupabaseRecord(
        `/rest/v1/child_observations?id=eq.${ilpLinkedObsId}`,
        { method: "PATCH", body: JSON.stringify({ linked_ilp_id: savedPlanId }) },
        "linked observation"
      );
    }

    setIlpFromCycleId(null);
    setIlpLinkedObsId("");
    setIlpAssessSummary("");
    setIlpParentVoice("");
    setIlpTargets("");
    setIlpDoActions("");
    setStatusBanner(`Created APDR Cycle #${nextNum} for ${child?.firstName || "child"} ✓`);
    await appendAudit(
      "SEND APDR Cycle",
      `Opened Cycle #${nextNum} (${ilpAreaOfNeed}) for ${child?.firstName || "child"}`,
      "SEND Code of Practice Graduated Approach"
    );
  }

  async function handleCompleteApdrReview(e, plan) {
    e.preventDefault();
    if (!reviewImpact.trim() || !reviewNextDecision.trim()) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const updatedReview = {
      impact: reviewImpact.trim(),
      linkedObsId: reviewLinkedObsId,
      parentFeedback: reviewParentFeedback.trim(),
      nextDecision: reviewNextDecision.trim(),
      date: todayIso,
      practitioner,
    };
    const updatedHistory = [
      ...(plan.history || []),
      {
        date: todayIso,
        stage: "Review",
        by: practitioner,
        note: `Impact: ${reviewImpact.trim()} | Next: ${reviewNextDecision.trim()}`,
      },
    ];

    setIlpPlans((prev) =>
      prev.map((p) =>
        p.id === plan.id
          ? {
              ...p,
              apdrStage: "Review",
              review: updatedReview,
              history: updatedHistory,
            }
          : p
      )
    );
    await persistSupabaseRecord(
      `/rest/v1/ilp_plans?id=eq.${plan.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          apdr_stage: "Review",
          review: updatedReview,
          history: updatedHistory,
        }),
      },
      "APDR review"
    );

    setReviewingPlanId(null);
    setReviewImpact("");
    setReviewParentFeedback("");
    setReviewNextDecision("");
    setReviewLinkedObsId("");
    setStatusBanner(`Completed Review for Cycle #${plan.cycleNumber} ✓`);
    await appendAudit(
      "SEND APDR Review",
      `Reviewed Cycle #${plan.cycleNumber} (${plan.areaOfNeed})`,
      "SEND Graduated Approach"
    );
  }

  function handleFeedReviewIntoNextCycle(plan) {
    setIlpChildId(plan.childId);
    setIlpAreaOfNeed(plan.areaOfNeed);
    setIlpFromCycleId(plan.id);
    setIlpLinkedObsId(plan.review?.linkedObsId || "");
    setIlpAssessSummary(
      `Following Cycle #${plan.cycleNumber} Review (${plan.review?.date || "recent"}): ${
        plan.review?.impact || ""
      }`
    );
    setIlpParentVoice(plan.review?.parentFeedback || "");
    setIlpTargets(plan.review?.nextDecision || "");
    setIlpDoActions("");
    setActiveTab("send");
    setProfileChildId(null);
    setStatusBanner(`Pre-filled Cycle #${plan.cycleNumber + 1} from Cycle #${plan.cycleNumber} Review.`);
  }

  // Layer 3: Two-Year Progress Check Handlers
  async function handleSaveTwoYearCheck(e) {
    e.preventDefault();
    if (!tycComm.trim() || !tycPhys.trim() || !tycPsed.trim()) return;
    const child = childrenRoster.find((c) => c.id === tycChildId);
    const todayIso = new Date().toISOString().slice(0, 10);
    const practitioner = currentUser?.name || "Emma Lee";
    const checkObj = {
      id: `tyc-${Date.now()}`,
      childId: tycChildId,
      completedDate: todayIso,
      practitioner,
      parentsVoice: {
        contributed: tycParentContributed,
        parentName: tycParentName.trim() || child?.guardianName || "Parent / Carer",
        recordingMethod: tycRecordingMethod,
        date: tycParentContributed ? todayIso : "",
        linkedAreas: tycLinkedAreas,
        influenceOnAssessment: tycInfluence.trim(),
        answers: { ...tycParentAnswers },
        followUps: [],
      },
      primeAreas: {
        communication: tycComm.trim(),
        physical: tycPhys.trim(),
        psed: tycPsed.trim(),
      },
      areasLessThanExpected: tycLessThanExpected.trim() || "None identified at this time.",
      delayConcerns: tycDelayConcerns.trim() || "No developmental delay concerns identified.",
      plannedStrategies: tycStrategies.trim() || "Continue everyday ITMP and partnership with parents.",
      healthVisitorDate: tycHvDate,
      linkedApdrId: null,
      history: [
        {
          date: todayIso,
          by: practitioner,
          note: `Saved Two-Year Progress Check (${tycParentContributed ? "with Parents' Voice" : "Parents' Voice pending"}).`,
        },
      ],
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/two_year_checks",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: checkObj.childId,
          completed_date: checkObj.completedDate,
          practitioner: checkObj.practitioner,
          parents_voice: checkObj.parentsVoice,
          prime_areas: checkObj.primeAreas,
          areas_less_than_expected: checkObj.areasLessThanExpected,
          delay_concerns: checkObj.delayConcerns,
          planned_strategies: checkObj.plannedStrategies,
          health_visitor_date: checkObj.healthVisitorDate,
          linked_apdr_id: checkObj.linkedApdrId,
          history: checkObj.history,
        }),
      },
      "Two-Year Progress Check"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : checkObj.id;

    setTwoYearChecks((prev) => [{ ...checkObj, id: savedId }, ...prev]);
    setTycComm("");
    setTycPhys("");
    setTycPsed("");
    setTycLessThanExpected("");
    setTycDelayConcerns("");
    setTycStrategies("");
    setTycInfluence("");
    setTycParentAnswers({
      enjoysAtHome: "",
      communicates: "",
      independence: "",
      playAndInteract: "",
      newSkills: "",
      concerns: "",
      supportWanted: "",
    });
    setStatusBanner(`Saved Two-Year Progress Check for ${child?.firstName || "child"} ✓`);
    await appendAudit(
      "Two-Year Progress Check",
      `Completed Two-Year Check for ${child?.firstName || "child"}`,
      "EYFS Statutory Progress Check at Age Two"
    );
  }

  async function handleLogTwoYearFollowUp(checkId) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const actor = currentUser?.name || "Emma Lee";
    const target = twoYearChecks.find((c) => c.id === checkId);
    if (!target) return;
    const updatedPv = {
      ...target.parentsVoice,
      followUps: [
        ...(target.parentsVoice.followUps || []),
        { date: todayIso, by: actor, note: "Sent Parents' Voice reminder & offered 1:1 chat." },
      ],
    };
    const updatedHistory = [
      ...(target.history || []),
      { date: todayIso, by: actor, note: "Logged Parents' Voice follow-up reminder." },
    ];
    setTwoYearChecks((prev) =>
      prev.map((c) =>
        c.id === checkId
          ? { ...c, parentsVoice: updatedPv, history: updatedHistory }
          : c
      )
    );
    await persistSupabaseRecord(
      `/rest/v1/two_year_checks?id=eq.${checkId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ parents_voice: updatedPv, history: updatedHistory }),
      },
      "Two-Year Check follow-up"
    );
    setStatusBanner("Logged Parents' Voice follow-up ✓");
  }

  function handleDownloadTwoYearReport(check) {
    const child = childrenRoster.find((c) => c.id === check.childId);
    const lines = [
      `TWO-YEAR PROGRESS CHECK REPORT — ${activeSetting.name}`,
      `Child: ${child ? `${child.firstName} ${child.lastName}` : "Child"} (DOB: ${child?.dob || "—"})`,
      `Completed: ${check.completedDate} by ${check.practitioner}`,
      "",
      "=== PARENTS' VOICE ===",
      `Status: ${check.parentsVoice.contributed ? `Contributed by ${check.parentsVoice.parentName} (${check.parentsVoice.date})` : "Pending Follow-Up"}`,
      `How Parents' Views Influenced Assessment/ILP: ${check.parentsVoice.influenceOnAssessment || "—"}`,
      ...PARENTS_VOICE_PROMPTS.map(
        (p) => `- ${p.label}\n  ${check.parentsVoice.answers?.[p.key] || "Not recorded"}`
      ),
      "",
      "=== PRIME AREAS OF LEARNING ===",
      `Communication & Language: ${check.primeAreas.communication}`,
      `Physical Development: ${check.primeAreas.physical}`,
      `PSED: ${check.primeAreas.psed}`,
      "",
      `Areas where progress is less than expected: ${check.areasLessThanExpected}`,
      `Developmental delay concerns: ${check.delayConcerns}`,
      `Planned strategies & next steps: ${check.plannedStrategies}`,
      `Health Visitor Review Date: ${check.healthVisitorDate || "Not scheduled"}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TwoYearCheck_${child?.firstName || "Child"}_${check.completedDate}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Sleep, Accident & MAR Handlers
  async function handleStartSaferSleep(e) {
    e.preventDefault();
    const child = childrenRoster.find((c) => c.id === sleepChildId);
    if (!child) return;
    const ageMonths = calculateAgeInMonths(child.dob);
    if (ageMonths < 6 && !sleepAdultInRoom) {
      setStatusBanner("Safer Sleep: Adult-in-room check is required for babies under 6 months.");
      return;
    }
    const nowTime = new Date().toTimeString().slice(0, 5);
    const sleepObj = {
      id: `slp-${Date.now()}`,
      childId: child.id,
      startedAt: nowTime,
      lastCheckAt: nowTime,
      endedAt: null,
      adultInRoomVerified: sleepAdultInRoom,
      breathingNormal: true,
      position: "On back (Clear cot)",
      staffName: currentUser?.name || "Staff",
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/sleep_logs",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          started_at: nowTime,
          last_check_at: nowTime,
          adult_in_room_verified: sleepAdultInRoom,
          breathing_normal: true,
          position: sleepObj.position,
          staff_name: sleepObj.staffName,
        }),
      },
      "Safer Sleep session"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : sleepObj.id;
    setSleepLogs((prev) => [{ ...sleepObj, id: savedId }, ...prev]);
    setStatusBanner(`Started Safer Sleep session for ${child.firstName} at ${nowTime} ✓`);
  }

  async function handleLogSleepCheck(id) {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setSleepLogs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, lastCheckAt: nowTime } : s))
    );
    await persistSupabaseRecord(
      `/rest/v1/sleep_logs?id=eq.${id}`,
      { method: "PATCH", body: JSON.stringify({ last_check_at: nowTime }) },
      "sleep check"
    );
    setStatusBanner(`Logged breathing & temperature check at ${nowTime} ✓`);
  }

  async function handleEndSleep(id) {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setSleepLogs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, endedAt: nowTime } : s))
    );
    await persistSupabaseRecord(
      `/rest/v1/sleep_logs?id=eq.${id}`,
      { method: "PATCH", body: JSON.stringify({ ended_at: nowTime }) },
      "sleep wake-up"
    );
    setStatusBanner(`Ended sleep session at ${nowTime} ✓`);
  }

  async function handleLogAccident(e) {
    e.preventDefault();
    if (!accDesc.trim() || !accFirstAid.trim()) return;
    const today = new Date();
    const deadline = accSeriousOfsted
      ? new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10)
      : null;
    const accObj = {
      id: `acc-${Date.now()}`,
      childId: accChildId,
      date: today.toISOString().slice(0, 10),
      time: today.toTimeString().slice(0, 5),
      location: accLocation.trim() || "Nursery",
      description: accDesc.trim(),
      firstAid: accFirstAid.trim(),
      parentInformed: true,
      seriousOfsted: accSeriousOfsted,
      ofstedDeadline: deadline,
      staffName: currentUser?.name || "Staff",
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/accident_reports",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: accObj.childId,
          date: accObj.date,
          time: accObj.time,
          location: accObj.location,
          description: accObj.description,
          first_aid: accObj.firstAid,
          parent_informed: true,
          serious_ofsted: accObj.seriousOfsted,
          ofsted_deadline: accObj.ofstedDeadline,
          staff_name: accObj.staffName,
        }),
      },
      "accident report"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : accObj.id;
    setAccidentReports((prev) => [{ ...accObj, id: savedId }, ...prev]);
    setAccDesc("");
    setAccFirstAid("");
    setAccSeriousOfsted(false);
    setStatusBanner("Logged accident & first aid record ✓");
  }

  async function handleSaveMedConsent(e) {
    e.preventDefault();
    if (!consentMedName.trim() || !consentDose.trim() || !consentParentSig.trim()) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const newConsent = {
      id: `mc-${Date.now()}`,
      childId: consentChildId,
      medicineName: consentMedName.trim(),
      authorisedDose: consentDose.trim(),
      reason: consentReason.trim() || "As prescribed / agreed",
      startDate: todayIso,
      endDate: "2027-06-01",
      signedByParent: consentParentSig.trim(),
      recordedAt: todayIso,
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/medication_consents",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: newConsent.childId,
          medicine_name: newConsent.medicineName,
          authorised_dose: newConsent.authorisedDose,
          reason: newConsent.reason,
          start_date: newConsent.startDate,
          end_date: newConsent.endDate,
          signed_by_parent: newConsent.signedByParent,
          recorded_at: newConsent.recordedAt,
        }),
      },
      "medication consent"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : newConsent.id;
    setMedConsents((prev) => [{ ...newConsent, id: savedId }, ...prev]);
    setConsentMedName("");
    setConsentDose("");
    setConsentReason("");
    setConsentParentSig("");
    setStatusBanner("Recorded written parental medication consent ✓");
  }

  async function handleLogMarDose(e) {
    e.preventDefault();
    if (isSavingMarDose) return;
    const consent = medConsents.find(
      (m) => m.id === marConsentId && m.childId === marChildId
    );
    if (!consent) {
      setStatusBanner("Written parental consent is required before administering medicine.");
      return;
    }
    setIsSavingMarDose(true);
    try {
      const nowTime = new Date().toTimeString().slice(0, 5);
      const marObj = {
        id: `mar-${Date.now()}`,
        childId: marChildId,
        consentId: consent.id,
        medicineName: consent.medicineName,
        doseGiven: marDoseGiven.trim() || consent.authorisedDose,
        timeGiven: nowTime,
        administeredBy: currentUser?.name || "Staff",
        witnessedBy: marWitness.trim() || "Sole practitioner",
        parentInformedAt: null,
      };
      const res = await persistSupabaseRecord(
        "/rest/v1/medication_logs",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: marObj.childId,
            consent_id: marObj.consentId,
            medicine_name: marObj.medicineName,
            dose_given: marObj.doseGiven,
            time_given: marObj.timeGiven,
            administered_by: marObj.administeredBy,
            witnessed_by: marObj.witnessedBy,
          }),
        },
        "MAR dose"
      );
      const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : marObj.id;
      setMarLogs((prev) => [{ ...marObj, id: savedId }, ...prev]);
      setMarWitness("");
      setStatusBanner("Logged MAR dose — remember to inform parent today ✓");
    } finally {
      setIsSavingMarDose(false);
    }
  }

  async function handleMarkMarParentInformed(id) {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setMarLogs((prev) =>
      prev.map((m) => (m.id === id ? { ...m, parentInformedAt: nowTime } : m))
    );
    await persistSupabaseRecord(
      `/rest/v1/medication_logs?id=eq.${id}`,
      { method: "PATCH", body: JSON.stringify({ parent_informed_at: nowTime }) },
      "MAR parent notification"
    );
    setStatusBanner(`Marked parent informed at ${nowTime} ✓`);
  }

  // Families, Billing & DSL Handlers
  async function handleSendMessage(e) {
    e.preventDefault();
    if (!msgText.trim()) return;
    const msgObj = {
      id: `msg-${Date.now()}`,
      childId: msgChildId,
      sender: `${currentUser?.name || "Staff"} (Key Person)`,
      text: msgText.trim(),
      timestamp: new Date().toTimeString().slice(0, 5),
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/messages",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: msgObj.childId,
          sender: msgObj.sender,
          text: msgObj.text,
          timestamp: msgObj.timestamp,
        }),
      },
      "message"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : msgObj.id;
    setMessages((prev) => [{ ...msgObj, id: savedId }, ...prev]);
    setMsgText("");
  }

  async function handleCreateInvoice(e) {
    e.preventDefault();
    const invObj = {
      id: `inv-${Date.now()}`,
      childId: invChildId,
      period: "January 2027",
      fundedHours: 30,
      privateHours: Number(invPrivateHours) || 0,
      hourlyRate: 7.5,
      mealsAndConsumables: Number(invMeals) || 0,
      tfcCredit: 0,
      status: "Issued",
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/invoices",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: invObj.childId,
          period: invObj.period,
          funded_hours: invObj.fundedHours,
          private_hours: invObj.privateHours,
          hourly_rate: invObj.hourlyRate,
          meals_and_consumables: invObj.mealsAndConsumables,
          tfc_credit: invObj.tfcCredit,
          status: invObj.status,
        }),
      },
      "invoice"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : invObj.id;
    setInvoices((prev) => [{ ...invObj, id: savedId }, ...prev]);
    setStatusBanner("Generated itemised funded invoice ✓");
  }

  async function handleSaveSafeguarding(e) {
    e.preventDefault();
    if (!sgSummary.trim()) return;
    const sgObj = {
      id: `sg-${Date.now()}`,
      childId: sgChildId,
      date: new Date().toISOString().slice(0, 10),
      category: sgCategory,
      summary: sgSummary.trim(),
      actionTaken: sgAction.trim() || "Logged in DSL Vault for review.",
      dslName: `${currentUser?.name || "Sarah Jenkins"} (DSL)`,
      status: "Open",
    };
    const res = await persistSupabaseRecord(
      "/rest/v1/safeguarding_records",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: sgObj.childId,
          date: sgObj.date,
          category: sgObj.category,
          summary: sgObj.summary,
          action_taken: sgObj.actionTaken,
          dsl_name: sgObj.dslName,
          status: sgObj.status,
        }),
      },
      "DSL safeguarding record"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : sgObj.id;
    setSafeguardingRecords((prev) => [{ ...sgObj, id: savedId }, ...prev]);
    setSgSummary("");
    setSgAction("");
    setStatusBanner("Saved confidential record to DSL Vault ✓");
  }

  // Parent Portal Handlers
  async function handleGuardianSubmitHomeVoice(e, child) {
    e.preventDefault();
    const text = guardianHomeVoiceText.trim();
    if (!text || !child) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const actor = currentUser?.name || child.guardianName || "Parent / Carer";
    const newObs = {
      id: `obs-home-${Date.now()}`,
      childId: child.id,
      frameworkUsed: "Parent Portal — Everyday Parents' Voice",
      developmentalArea: guardianHomeVoiceArea,
      sendArea: null,
      notice: `Home update shared by ${actor} (${guardianHomeVoiceCategory}): ${text}`,
      recognise: `Parent insight linked to ${guardianHomeVoiceArea}.`,
      respond: "Key person to weave home insight into everyday nursery play.",
      reflect: "Shared with key person via Parent Portal.",
      whatChildCanDo: text,
      findingDifficult: "",
      nextSteps: "Discuss with key person & build into everyday play.",
      parentCarerContribution: `${actor} (${todayIso} · ${guardianHomeVoiceCategory}): ${text}`,
      parentVoiceCategory: guardianHomeVoiceCategory,
      flagForDiscussion: guardianHomeVoiceCategory === "Concerns or changes noticed",
      barrierNote: guardianHomeVoiceCategory === "Concerns or changes noticed" ? text : "",
      linkedIlpId: null,
      practitioner: `${actor} (Parent Portal)`,
      createdAt: todayIso,
    };

    const res = await persistSupabaseRecord(
      "/rest/v1/child_observations",
      {
        method: "POST",
        body: JSON.stringify({
          setting_id: activeSetting.id,
          child_id: child.id,
          framework_used: newObs.frameworkUsed,
          developmental_area: newObs.developmentalArea,
          notice: newObs.notice,
          recognise: newObs.recognise,
          respond: newObs.respond,
          reflect: newObs.reflect,
          what_child_can_do: newObs.whatChildCanDo,
          next_steps: newObs.nextSteps,
          parent_carer_contribution: newObs.parentCarerContribution,
          parent_voice_category: newObs.parentVoiceCategory,
          flag_for_discussion: newObs.flagForDiscussion,
          barrier_note: newObs.barrierNote || null,
          practitioner: newObs.practitioner,
        }),
      },
      "Parent Portal home voice"
    );
    const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : newObs.id;
    setChildObservations((prev) => [{ ...newObs, id: savedId }, ...prev]);
    setGuardianHomeVoiceText("");
    setStatusBanner(
      `Thank you! Your home update was added to ${child.firstName}'s Learning Journey ✓`
    );
    await appendAudit(
      "Parent Portal — Everyday Parents' Voice",
      `${actor} shared ${guardianHomeVoiceCategory} for ${child.firstName} ${child.lastName}`,
      "EYFS Partnership with Parents"
    );
  }

  async function handleGuardianSubmitApdrVoice(e, child) {
    e.preventDefault();
    const childPlans = ilpPlans.filter((p) => p.childId === child.id);
    const targetPlan = childPlans.find((p) => p.id === guardianApdrPlanId) || childPlans[0];
    const text = guardianApdrVoiceText.trim();
    if (!targetPlan || !text) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const actor = currentUser?.name || child.guardianName || "Parent / Carer";
    const updatedReview = {
      ...targetPlan.review,
      parentFeedback: targetPlan.review?.parentFeedback
        ? `${targetPlan.review.parentFeedback} | ${actor} (${todayIso}): ${text}`
        : `${actor} (${todayIso}): ${text}`,
    };
    const updatedHistory = [
      ...(targetPlan.history || []),
      {
        date: todayIso,
        stage: "Parents' Voice (Portal)",
        by: actor,
        note: text,
      },
    ];

    setIlpPlans((prev) =>
      prev.map((p) =>
        p.id === targetPlan.id
          ? { ...p, review: updatedReview, history: updatedHistory }
          : p
      )
    );
    await persistSupabaseRecord(
      `/rest/v1/ilp_plans?id=eq.${targetPlan.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ review: updatedReview, history: updatedHistory }),
      },
      "APDR Parents' Voice"
    );
    setGuardianApdrVoiceText("");
    setStatusBanner("Added Parents' Voice directly to active APDR cycle ✓");
    await appendAudit(
      "Parent Portal — APDR Voice",
      `${actor} updated APDR cycle for ${child.firstName}`,
      "SEND Partnership with Parents"
    );
  }

  async function handleGuardianSubmitTwoYearVoice(e, child) {
    e.preventDefault();
    const todayIso = new Date().toISOString().slice(0, 10);
    const actor = currentUser?.name || child.guardianName || "Parent / Carer";
    const existing = twoYearChecks.find((c) => c.childId === child.id);

    if (existing) {
      const updatedPv = {
        ...existing.parentsVoice,
        contributed: true,
        parentName: actor,
        recordingMethod: "Parent Portal direct submission",
        date: todayIso,
        answers: { ...existing.parentsVoice.answers, ...guardianTwoYearAnswers },
      };
      const updatedHistory = [
        ...(existing.history || []),
        { date: todayIso, by: actor, note: "Submitted Parents' Voice via Parent Portal." },
      ];
      setTwoYearChecks((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? { ...c, parentsVoice: updatedPv, history: updatedHistory }
            : c
        )
      );
      await persistSupabaseRecord(
        `/rest/v1/two_year_checks?id=eq.${existing.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ parents_voice: updatedPv, history: updatedHistory }),
        },
        "Two-Year Check Parents' Voice"
      );
    } else {
      const newCheck = {
        id: `tyc-${Date.now()}`,
        childId: child.id,
        completedDate: todayIso,
        practitioner: "Key Person (In Progress)",
        parentsVoice: {
          contributed: true,
          parentName: actor,
          recordingMethod: "Parent Portal direct submission",
          date: todayIso,
          linkedAreas: PRIME_DEVELOPMENTAL_AREAS,
          influenceOnAssessment: "Submitted by parent ahead of practitioner check.",
          answers: { ...guardianTwoYearAnswers },
          followUps: [],
        },
        primeAreas: {
          communication: "Pending practitioner completion.",
          physical: "Pending practitioner completion.",
          psed: "Pending practitioner completion.",
        },
        areasLessThanExpected: "Pending practitioner completion.",
        delayConcerns: "Pending practitioner completion.",
        plannedStrategies: "Pending practitioner completion.",
        healthVisitorDate: "",
        linkedApdrId: null,
        history: [
          { date: todayIso, by: actor, note: "Submitted Parents' Voice via Parent Portal." },
        ],
      };
      const res = await persistSupabaseRecord(
        "/rest/v1/two_year_checks",
        {
          method: "POST",
          body: JSON.stringify({
            setting_id: activeSetting.id,
            child_id: newCheck.childId,
            completed_date: newCheck.completedDate,
            practitioner: newCheck.practitioner,
            parents_voice: newCheck.parentsVoice,
            prime_areas: newCheck.primeAreas,
            areas_less_than_expected: newCheck.areasLessThanExpected,
            delay_concerns: newCheck.delayConcerns,
            planned_strategies: newCheck.plannedStrategies,
            health_visitor_date: newCheck.healthVisitorDate,
            history: newCheck.history,
          }),
        },
        "Two-Year Check Parents' Voice"
      );
      const savedId = Array.isArray(res.data) && res.data[0]?.id ? res.data[0].id : newCheck.id;
      setTwoYearChecks((prev) => [{ ...newCheck, id: savedId }, ...prev]);
    }
    setStatusBanner(`Saved Parents' Voice for ${child.firstName}'s Two-Year Check ✓`);
    await appendAudit(
      "Parent Portal — Two-Year Check",
      `${actor} submitted Two-Year Check Parents' Voice for ${child.firstName}`,
      "EYFS Progress Check at Age Two"
    );
  }

  async function handleGuardianRotatePin(e, childId) {
    e.preventDefault();
    if (!/^\d{4}$/.test(guardianPinInput.trim())) {
      setStatusBanner("Collection PIN must be exactly 4 digits.");
      return;
    }
    const newPin = guardianPinInput.trim();
    setChildrenRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, collectionPin: newPin } : c))
    );
    await persistSupabaseRecord(
      `/rest/v1/children?id=eq.${childId}`,
      { method: "PATCH", body: JSON.stringify({ collection_pin: newPin }) },
      "Collection PIN"
    );
    setGuardianPinInput("");
    setStatusBanner("Updated 4-digit Collection PIN ✓");
  }

  // LOGIN SCREEN
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-stone-100 via-emerald-50/40 to-stone-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-200/60 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-sm">
              AP
            </div>
            <div>
              <h1 className="text-lg font-bold text-stone-900 leading-tight">
                AP Care
              </h1>
              <p className="text-xs text-stone-500">
                Early Years Learning, SEND &amp; Safeguarding
              </p>
            </div>
          </div>

          <form onSubmit={handleLiveSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@setting.co.uk"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold py-2.5 transition shadow-xs"
            >
              {isSigningIn ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {(!supabaseCfg.url || !supabaseCfg.anonKey) && (
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <p className="text-[11px] text-center text-stone-400">
                Local preview mode (no Supabase env vars detected)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleEnterPreviewSession("setting_manager_dsl")}
                  className="rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-700 transition"
                >
                  Open Staff Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleEnterPreviewSession("guardian")}
                  className="rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-700 transition"
                >
                  Open Parent Preview
                </button>
              </div>
            </div>
          )}

          <p className="text-[11px] text-center text-stone-400">
            Zero browser storage · Session clears automatically on lock or reload · v{APP_VERSION}
          </p>
        </div>
      </div>
    );
  }

  // Active modals derived data
  const profChild = profileChildId
    ? childrenRoster.find((c) => c.id === profileChildId)
    : null;
  const profStaff = profileStaffId
    ? scrEntries.find((s) => s.id === profileStaffId)
    : null;
  const reportCheck = reportTwoYearId
    ? twoYearChecks.find((t) => t.id === reportTwoYearId)
    : null;

  return (
    <div dir={activeLangMeta.dir} className="min-h-screen bg-stone-50 text-stone-900 pb-12">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-xs">
              AP
            </div>
            <div>
              <p className="text-sm font-bold text-stone-900 leading-tight">
                {activeSetting.name}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isOnline ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {isOnline ? "Online" : "Offline"}
                </span>
                <span>·</span>
                <span>{currentUser.name}</span>
                <span>·</span>
                <span className="font-medium text-stone-700">{currentUser.roleLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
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
                className="rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-900"
              >
                {isSyncingDb
                  ? t("syncing")
                  : dbSyncStatus === "live"
                  ? t("dbLive")
                  : t("syncDb")}
              </button>
            )}
            {currentUser.role !== "guardian" && (
              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeTab === "portal" ? "floor" : "portal")
                }
                className="rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700"
              >
                {activeTab === "portal" ? t("staffView") : t("parentPortal")}
              </button>
            )}
            <button
              type="button"
              onClick={handleLockAndWipe}
              className="rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-3.5 py-1.5 text-xs font-semibold"
            >
              {t("lock")}
            </button>
          </div>
        </div>

        {/* NAVIGATION BAR */}
        {activeTab !== "portal" && currentUser.role !== "guardian" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3">
            <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-stone-100/90 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("floor")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "floor"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon name="users" />
                {t("floor")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("itmp")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "itmp"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon name="eye" />
                {t("itmp")}
                {itmpFlaggedCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-amber-300 text-stone-950 px-1.5 text-[10px] font-bold">
                    {itmpFlaggedCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("health")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "health"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon name="heart" />
                {t("health")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("send")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "send"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon name="sparkles" />
                {t("send")}
                {apdrDueCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-rose-200 text-rose-950 px-1.5 text-[10px] font-bold">
                    {apdrDueCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("family")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === "family"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                }`}
              >
                <Icon name="home" />
                {t("family")}
              </button>
              {(currentUser.role === "setting_manager_dsl" ||
                currentUser.role === "site_owner") && (
                <button
                  type="button"
                  onClick={() => setActiveTab("dsl")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    activeTab === "dsl"
                      ? "bg-emerald-800 text-white shadow-xs"
                      : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/50"
                  }`}
                >
                  <Icon name="shield" />
                  {t("dsl")}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {statusBanner && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-emerald-950">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner("")}
              className="text-emerald-800 hover:underline font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {revealedInitialPin && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-amber-950">
              Collection PIN generated for {revealedInitialPin.childName}:{" "}
              {revealedInitialPin.visible ? (
                <span className="font-mono text-sm tracking-widest bg-white px-2 py-0.5 rounded border border-amber-300">
                  {revealedInitialPin.pin}
                </span>
              ) : (
                <span className="text-amber-800">•••• (Hidden for privacy)</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              {!revealedInitialPin.visible && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedInitialPin((prev) => ({ ...prev, visible: true }))
                  }
                  className="rounded-lg bg-amber-800 text-white px-3 py-1 font-semibold"
                >
                  Reveal PIN Once
                </button>
              )}
              <button
                type="button"
                onClick={() => setRevealedInitialPin(null)}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1 font-semibold text-amber-950"
              >
                Hide / Done
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: FLOOR & RATIOS */}
        {activeTab === "floor" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rooms.map((room) => {
                const signedInChildren = activeChildrenRoster.filter(
                  (c) => c.roomId === room.id && c.checkedIn
                );
                const roomStaff = scrEntries.filter((s) => s.roomId === room.id);
                const capacity = roomStaff.length * room.ratio;
                const compliant = signedInChildren.length <= capacity && roomStaff.length > 0;
                return (
                  <div
                    key={room.id}
                    className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-stone-900">{room.name}</h2>
                        <p className="text-[11px] text-stone-500">
                          Ratio 1:{room.ratio} · Capacity {capacity}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                          compliant
                            ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                            : "bg-rose-50 text-rose-900 border-rose-200"
                        }`}
                      >
                        {signedInChildren.length} / {capacity} In
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {roomStaff.map((staff) => (
                        <button
                          key={staff.id}
                          type="button"
                          onClick={() => setProfileStaffId(staff.id)}
                          className="rounded-lg border border-stone-200 bg-stone-50 hover:bg-emerald-50 hover:border-emerald-300 px-2.5 py-1 text-[11px] font-semibold text-stone-800 transition"
                        >
                          {staff.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-stone-900">
                    Live Room &amp; Fire Register
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Click any child&apos;s name to open their consolidated profile &amp; continuous learning journey.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddChild((v) => !v)}
                  className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 text-xs font-semibold"
                >
                  {showAddChild ? "Cancel" : "+ Enrol Child"}
                </button>
              </div>

              {showAddChild && (
                <form
                  onSubmit={handleAddChild}
                  className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                >
                  <input
                    required
                    placeholder="First name"
                    value={newChild.firstName}
                    onChange={(e) => setNewChild({ ...newChild, firstName: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <input
                    required
                    placeholder="Last name"
                    value={newChild.lastName}
                    onChange={(e) => setNewChild({ ...newChild, lastName: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <input
                    type="date"
                    required
                    value={newChild.dob}
                    onChange={(e) => setNewChild({ ...newChild, dob: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <select
                    value={newChild.roomId}
                    onChange={(e) => setNewChild({ ...newChild, roomId: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Guardian name"
                    value={newChild.guardianName}
                    onChange={(e) => setNewChild({ ...newChild, guardianName: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <input
                    placeholder="Allergies (or None recorded)"
                    value={newChild.allergies}
                    onChange={(e) => setNewChild({ ...newChild, allergies: e.target.value })}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <button
                    type="submit"
                    disabled={isSavingChild}
                    className="sm:col-span-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold py-2"
                  >
                    {isSavingChild ? "Saving child..." : "Save & Sign In Child ✓"}
                  </button>
                </form>
              )}

              <div className="divide-y divide-stone-100">
                {activeChildrenRoster.map((child) => {
                  const room = rooms.find((r) => r.id === child.roomId);
                  const ageMonths = calculateAgeInMonths(child.dob);
                  return (
                    <div
                      key={child.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedProfilePlanId(null);
                              setProfileChildId(child.id);
                            }}
                            className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                          >
                            {child.firstName} {child.lastName}
                          </button>
                          <span className="text-[11px] text-stone-500">
                            {ageMonths}m · {room?.name}
                          </span>
                          {child.allergies && child.allergies !== "None recorded" && (
                            <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                              Allergy: {child.allergies}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500">
                          Guardian: {child.guardianName} ({child.guardianPhone})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {child.checkedIn ? (
                          pinSignOutChildId === child.id ? (
                            <form
                              onSubmit={handleConfirmPinSignOut}
                              className="flex items-center gap-1.5"
                            >
                              <input
                                type="password"
                                maxLength={4}
                                placeholder="4-digit PIN"
                                value={pinSignOutInput}
                                onChange={(e) => setPinSignOutInput(e.target.value)}
                                className="w-24 rounded-lg border border-stone-300 px-2 py-1 text-xs"
                              />
                              <button
                                type="submit"
                                className="rounded-lg bg-stone-900 text-white px-2.5 py-1 font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPinSignOutChildId(null);
                                  setPinSignOutInput("");
                                }}
                                className="text-stone-500 px-1"
                              >
                                ✕
                              </button>
                            </form>
                          ) : (
                            <>
                              <span className="rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-1 text-[11px] font-bold">
                                In since {child.checkedInAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPinSignOutChildId(child.id)}
                                className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 font-semibold text-stone-700"
                              >
                                Sign Out (PIN)
                              </button>
                            </>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleChildCheckIn(child)}
                            className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 font-semibold"
                          >
                            Sign In
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1B: LAYER 1 — UNIVERSAL IN-THE-MOMENT PLANNING (ALL CHILDREN) */}
        {activeTab === "itmp" && (
          <div className="space-y-6">
            {emergingPatterns.length > 0 && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-amber-950">
                    Emerging Patterns Noticed Across Everyday Observations ({emergingPatterns.length})
                  </p>
                  <span className="text-[11px] text-amber-900">
                    Prompts discussion with SENCO &amp; parents — does not automatically label a child as SEND
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {emergingPatterns.map((ep) => {
                    const child = childrenRoster.find((c) => c.id === ep.childId);
                    return (
                      <div
                        key={`${ep.childId}-${ep.area}`}
                        className="rounded-xl border border-amber-200 bg-white p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-stone-900">
                            {child ? `${child.firstName} ${child.lastName}` : "Child"} · {ep.area}
                          </p>
                          <p className="text-[11px] text-stone-600">
                            {ep.observations.length} observations flagged for discussion / barrier noticed
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleStartApdrFromPattern(ep.childId, ep.area, ep.observations)
                          }
                          className="rounded-lg bg-amber-800 hover:bg-amber-900 text-white px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          Discuss / Start APDR →
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3.5">
                <div>
                  <h2 className="text-sm font-bold text-stone-900">
                    In-the-Moment Planning (All Children)
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Notice → Recognise → Respond → Reflect. Everyday learning for every child.
                  </p>
                </div>

                <form onSubmit={handleAddItmpObservation} className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={obsChildId}
                      onChange={(e) => {
                        setObsChildId(e.target.value);
                        setObsLinkedIlpId("");
                      }}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <select
                      value={obsArea}
                      onChange={(e) => setObsArea(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {ALL_EYFS_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-0.5">
                      1. NOTICE — What caught the child&apos;s interest?
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={obsNotice}
                      onChange={(e) => setObsNotice(e.target.value)}
                      placeholder="What are they doing, saying, exploring or trying?"
                      className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-0.5">
                      2. RECOGNISE — What learning is taking place?
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={obsRecognise}
                      onChange={(e) => setObsRecognise(e.target.value)}
                      placeholder="Skills, interests, understanding or developmental progress..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-0.5">
                      3. RESPOND — Practitioner action in the moment
                    </label>
                    <textarea
                      rows={2}
                      value={obsRespond}
                      onChange={(e) => setObsRespond(e.target.value)}
                      placeholder="Joining play, modelling language, gestures, visuals or allowing time..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-0.5">
                      4. REFLECT — What happened next? (Child&apos;s response)
                    </label>
                    <textarea
                      rows={2}
                      value={obsReflect}
                      onChange={(e) => setObsReflect(e.target.value)}
                      placeholder="How did the child respond? Any new direction or impact?"
                      className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                    />
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 space-y-1.5">
                    <p className="font-bold text-stone-800 text-[11px]">
                      Parents&apos; Voice (Optional)
                    </p>
                    <select
                      value={obsParentVoiceCategory}
                      onChange={(e) => setObsParentVoiceCategory(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px]"
                    >
                      {PARENT_VOICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={obsParentVoice}
                      onChange={(e) => setObsParentVoice(e.target.value)}
                      placeholder="What have parents noticed or tried at home?"
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                    />
                  </div>

                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-2.5 space-y-2">
                    <p className="font-bold text-emerald-950 text-[11px]">
                      Connect to Support (Optional — Zero Double Entry)
                    </p>
                    {ilpPlans.filter((p) => p.childId === obsChildId).length > 0 ? (
                      <select
                        value={obsLinkedIlpId}
                        onChange={(e) => setObsLinkedIlpId(e.target.value)}
                        className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        <option value="">
                          Everyday learning only (Do not link to an ILP)
                        </option>
                        {ilpPlans
                          .filter((p) => p.childId === obsChildId)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              Link to ILP Cycle #{p.cycleNumber} ({p.areaOfNeed})
                            </option>
                          ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-stone-500">
                        No active ILP for this child — saves to their universal learning journey.
                      </p>
                    )}

                    <label className="flex items-start gap-2 text-[11px] font-semibold text-amber-950">
                      <input
                        type="checkbox"
                        checked={obsFlagForDiscussion}
                        onChange={(e) => setObsFlagForDiscussion(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        Flag for discussion with SENCO / parents{" "}
                        <span className="font-normal text-stone-600">
                          (does not label child as SEND)
                        </span>
                      </span>
                    </label>

                    {obsFlagForDiscussion && (
                      <input
                        type="text"
                        value={obsBarrierNote}
                        onChange={(e) => setObsBarrierNote(e.target.value)}
                        placeholder="What barrier or difficulty was noticed, and what helped?"
                        className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-[11px]"
                      />
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2"
                  >
                    Save In-the-Moment Observation ✓
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">
                      Everyday Learning Journey ({itmpFilteredObservations.length})
                    </h2>
                    <p className="text-[11px] text-stone-500">
                      One-click link any observation directly to an active ILP target.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={itmpFilterChildId}
                      onChange={(e) => setItmpFilterChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    >
                      <option value="all">All Children</option>
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700">
                      <input
                        type="checkbox"
                        checked={itmpOnlyFlagged}
                        onChange={(e) => setItmpOnlyFlagged(e.target.checked)}
                      />
                      Flagged Only ({itmpFlaggedCount})
                    </label>
                  </div>
                </div>

                <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                  {itmpFilteredObservations.map((obs) => {
                    const child = childrenRoster.find((c) => c.id === obs.childId);
                    const childActiveIlps = ilpPlans.filter((p) => p.childId === obs.childId);
                    const linkedPlan = obs.linkedIlpId
                      ? ilpPlans.find((p) => p.id === obs.linkedIlpId)
                      : null;

                    return (
                      <div
                        key={obs.id}
                        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 text-xs space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedProfilePlanId(null);
                                setProfileChildId(obs.childId);
                              }}
                              className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                            >
                              {child ? `${child.firstName} ${child.lastName}` : "Child"}
                            </button>
                            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-900">
                              {obs.developmentalArea}
                            </span>
                            {obs.flagForDiscussion && (
                              <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                                Flagged for Discussion
                              </span>
                            )}
                            {linkedPlan && (
                              <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                                Linked: ILP Cycle #{linkedPlan.cycleNumber} ✓
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-stone-500">
                            {obs.createdAt} · {obs.practitioner || "Staff"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5">
                            <p className="font-bold text-stone-900">1. Notice</p>
                            <p className="text-stone-700 mt-0.5">{obs.notice || obs.whatChildCanDo}</p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5">
                            <p className="font-bold text-stone-900">2. Recognise</p>
                            <p className="text-stone-700 mt-0.5">{obs.recognise || obs.developmentalArea}</p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5">
                            <p className="font-bold text-stone-900">3. Respond (Everyday Practice)</p>
                            <p className="text-stone-700 mt-0.5">{obs.respond || "—"}</p>
                          </div>
                          <div className="rounded-xl bg-white border border-stone-200 p-2.5">
                            <p className="font-bold text-stone-900">4. Reflect (Child&apos;s Response)</p>
                            <p className="text-stone-700 mt-0.5">{obs.reflect || obs.nextSteps}</p>
                          </div>
                        </div>

                        {obs.barrierNote && (
                          <p className="rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-1.5 text-[11px] text-amber-950">
                            <strong>Barrier / What Helped:</strong> {obs.barrierNote}
                          </p>
                        )}

                        {obs.parentCarerContribution && (
                          <p className="rounded-xl bg-emerald-50/60 border border-emerald-200/80 px-3 py-1.5 text-[11px] text-emerald-950">
                            <strong>
                              Parents&apos; Voice
                              {obs.parentVoiceCategory ? ` (${obs.parentVoiceCategory})` : ""}:
                            </strong>{" "}
                            {obs.parentCarerContribution}
                          </p>
                        )}

                        {childActiveIlps.length > 0 && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200/70">
                            <span className="text-[11px] font-semibold text-stone-600">
                              One-click ILP target link:
                            </span>
                            <select
                              value={obs.linkedIlpId || ""}
                              onChange={(e) => handleQuickLinkObsToIlp(obs.id, e.target.value)}
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800"
                            >
                              <option value="">Not linked to an ILP</option>
                              {childActiveIlps.map((p) => (
                                <option key={p.id} value={p.id}>
                                  Cycle #{p.cycleNumber} · {p.areaOfNeed}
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
          </div>
        )}

        {/* TAB 2: SLEEP, ACCIDENTS & CONSENT-GATED MAR */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4 text-xs">
              <h2 className="text-sm font-bold text-stone-900">{t("saferSleep")}</h2>
              <form onSubmit={handleStartSaferSleep} className="space-y-2.5">
                <select
                  value={sleepChildId}
                  onChange={(e) => setSleepChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({calculateAgeInMonths(c.dob)}m)
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-[11px] font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={sleepAdultInRoom}
                    onChange={(e) => setSleepAdultInRoom(e.target.checked)}
                  />
                  Adult physically in room (mandatory under 6 months)
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2"
                >
                  {t("startSleep")}
                </button>
              </form>

              <div className="space-y-2">
                {sleepLogs
                  .filter((s) => {
                    const matched = childrenRoster.some(
                      (c) => String(c.id) === String(s.childId)
                    );
                    return matched || Boolean(s.childNameFallback);
                  })
                  .map((s) => {
                    const child = childrenRoster.find(
                      (c) => String(c.id) === String(s.childId)
                    );
                    const displayName = child
                      ? `${child.firstName} ${child.lastName}`
                      : s.childNameFallback || "Archived Child";
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-bold text-stone-900">
                          <span>{displayName}</span>
                          <span className="text-[11px] text-emerald-800">
                            {s.endedAt
                              ? `Ended ${s.endedAt}`
                              : `Asleep since ${s.startedAt || "—"}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600">
                          Last check: <strong>{s.lastCheckAt || "—"}</strong> · {s.position}
                        </p>
                        {!s.endedAt && (
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleLogSleepCheck(s.id)}
                              className="rounded-lg bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Log 10m Check
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEndSleep(s.id)}
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700"
                            >
                              Wake Up
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4 text-xs">
              <h2 className="text-sm font-bold text-stone-900">{t("accidents")}</h2>
              <form onSubmit={handleLogAccident} className="space-y-2.5">
                <select
                  value={accChildId}
                  onChange={(e) => setAccChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  value={accLocation}
                  onChange={(e) => setAccLocation(e.target.value)}
                  placeholder="Location"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <textarea
                  rows={2}
                  required
                  value={accDesc}
                  onChange={(e) => setAccDesc(e.target.value)}
                  placeholder="What happened?"
                  className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                />
                <input
                  required
                  value={accFirstAid}
                  onChange={(e) => setAccFirstAid(e.target.value)}
                  placeholder="First aid given"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <label className="flex items-center gap-2 text-[11px] font-semibold text-rose-900">
                  <input
                    type="checkbox"
                    checked={accSeriousOfsted}
                    onChange={(e) => setAccSeriousOfsted(e.target.checked)}
                  />
                  Serious injury (track 14-day Ofsted notification)
                </label>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                >
                  {t("logAccident")}
                </button>
              </form>

              <div className="space-y-2">
                {accidentReports.map((a) => {
                  const child = childrenRoster.find(
                    (c) => String(c.id) === String(a.childId)
                  );
                  return (
                    <div key={a.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>
                          {child
                            ? `${child.firstName} ${child.lastName}`
                            : a.childNameFallback || "Child"}
                        </span>
                        <span className="text-stone-500">
                          {a.date} {a.time}
                        </span>
                      </div>
                      <p className="text-stone-700">{a.description}</p>
                      <p className="text-[11px] text-stone-500">First Aid: {a.firstAid}</p>
                      {a.ofstedDeadline && (
                        <p className="text-[11px] font-bold text-rose-800">
                          Ofsted 14-Day Notification Due: {a.ofstedDeadline}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4 text-xs">
              <h2 className="text-sm font-bold text-stone-900">{t("medication")}</h2>

              <form onSubmit={handleSaveMedConsent} className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2">
                <p className="font-bold text-stone-800 text-[11px]">
                  Step 1: Record Written Parental Consent
                </p>
                <select
                  value={consentChildId}
                  onChange={(e) => setConsentChildId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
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
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <input
                  required
                  placeholder="Authorised dose"
                  value={consentDose}
                  onChange={(e) => setConsentDose(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <input
                  required
                  placeholder="Parent signature name"
                  value={consentParentSig}
                  onChange={(e) => setConsentParentSig(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-800 text-white font-semibold py-1.5"
                >
                  Save Written Consent
                </button>
              </form>

              <form onSubmit={handleLogMarDose} className="space-y-2">
                <p className="font-bold text-stone-800 text-[11px]">
                  Step 2: Administer Dose (Consent Required)
                </p>
                <select
                  value={marChildId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setMarChildId(cid);
                    const first = medConsents.find((m) => m.childId === cid);
                    setMarConsentId(first?.id || "");
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                {medConsents.filter((m) => m.childId === marChildId).length > 0 ? (
                  <>
                    <select
                      value={marConsentId}
                      onChange={(e) => setMarConsentId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                    >
                      {medConsents
                        .filter((m) => m.childId === marChildId)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.medicineName} (Signed: {m.signedByParent})
                          </option>
                        ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={marDoseGiven}
                        onChange={(e) => setMarDoseGiven(e.target.value)}
                        placeholder="Dose given"
                        className="rounded-xl border border-stone-300 px-3 py-1.5"
                      />
                      <input
                        value={marWitness}
                        onChange={(e) => setMarWitness(e.target.value)}
                        placeholder="Witness (optional)"
                        className="rounded-xl border border-stone-300 px-3 py-1.5"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingMarDose}
                      className="w-full rounded-xl bg-stone-900 text-white font-semibold py-2"
                    >
                      Log Dose Given
                    </button>
                  </>
                ) : (
                  <p className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-950">
                    No valid written parental consent on file for this child. Record consent in Step 1 first.
                  </p>
                )}
              </form>

              <div className="space-y-2">
                {marLogs.map((m) => {
                  const child = childrenRoster.find((c) => c.id === m.childId);
                  return (
                    <div key={m.id} className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 space-y-1 text-[11px]">
                      <div className="flex justify-between font-bold">
                        <span>{child?.firstName} · {m.medicineName}</span>
                        <span>{m.timeGiven}</span>
                      </div>
                      <p className="text-stone-600">
                        Dose: {m.doseGiven} · By: {m.administeredBy}
                      </p>
                      {m.parentInformedAt ? (
                        <p className="text-emerald-800 font-semibold">
                          Parent informed at {m.parentInformedAt} ✓
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkMarParentInformed(m.id)}
                          className="rounded-md bg-amber-800 text-white px-2 py-0.5 font-semibold"
                        >
                          Mark Parent Informed Today ✓
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LAYER 2 & 3 — SEND, CONNECTED APDR CYCLES & TWO-YEAR PROGRESS CHECK */}
        {activeTab === "send" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-stone-900">
                        {t("apdrCyclesTitle")} ({ilpPlans.length})
                      </h2>
                      <p className="text-[11px] text-stone-500">
                        {t("apdrCyclesSub")}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {ilpPlans.map((plan) => {
                      const child = childrenRoster.find((c) => c.id === plan.childId);
                      const reminder = evaluateReviewReminder(
                        plan.reviewDate,
                        Boolean(plan.review?.date)
                      );
                      const linkedItmp = childObservations.filter(
                        (o) => o.linkedIlpId === plan.id
                      );
                      return (
                        <div
                          key={plan.id}
                          className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4 text-xs space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setExpandedProfilePlanId(plan.id);
                                  setProfileChildId(plan.childId);
                                }}
                                className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                              >
                                {child ? `${child.firstName} ${child.lastName}` : "Child"}
                              </button>
                              <span className="rounded-full bg-emerald-100 text-emerald-950 px-2 py-0.5 text-[10px] font-bold">
                                Cycle #{plan.cycleNumber} · {plan.areaOfNeed}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${reminder.badge}`}
                              >
                                {reminder.label}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold text-stone-600">
                              Stage: {plan.apdrStage}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                            <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                              <p className="font-bold text-stone-900">{t("stageAssess")}</p>
                              <p className="text-stone-700">{plan.assess?.summary || "—"}</p>
                              {plan.assess?.parentVoice && (
                                <p className="text-emerald-900 bg-emerald-50/70 rounded p-1.5">
                                  <strong>Parents&apos; Voice:</strong> {plan.assess.parentVoice}
                                </p>
                              )}
                              {(plan.assess?.date || plan.assess?.practitioner) && (
                                <p className="text-[10px] text-stone-400">
                                  {plan.assess?.date} {plan.assess?.practitioner ? `· ${plan.assess.practitioner}` : ""}
                                </p>
                              )}
                            </div>

                            <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                              <p className="font-bold text-stone-900">{t("stagePlan")}</p>
                              <p className="text-stone-700">{plan.plan?.targets || "—"}</p>
                              {(plan.plan?.date || plan.plan?.practitioner) && (
                                <p className="text-[10px] text-stone-400">
                                  {plan.plan?.date} {plan.plan?.practitioner ? `· ${plan.plan.practitioner}` : ""}
                                </p>
                              )}
                            </div>

                            <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                              <p className="font-bold text-stone-900">{t("stageDo")}</p>
                              <p className="text-stone-700">{plan.doStage?.actions || "—"}</p>
                              {(plan.doStage?.date || plan.doStage?.practitioner) && (
                                <p className="text-[10px] text-stone-400">
                                  {plan.doStage?.date} {plan.doStage?.practitioner ? `· ${plan.doStage.practitioner}` : ""}
                                </p>
                              )}
                            </div>

                            <div className="rounded-xl bg-white border border-stone-200 p-2.5 space-y-1">
                              <p className="font-bold text-stone-900">{t("stageReview")}</p>
                              <p className="text-stone-700">
                                {plan.review?.impact || (plan.reviewDate ? `Scheduled for ${plan.reviewDate}` : "—")}
                              </p>
                              {plan.review?.parentFeedback && (
                                <p className="text-emerald-900 bg-emerald-50/70 rounded p-1.5">
                                  <strong>Parent Feedback:</strong> {plan.review.parentFeedback}
                                </p>
                              )}
                              {(plan.review?.date || plan.reviewDate) && (
                                <p className="text-[10px] text-stone-400">
                                  {plan.review?.date || `Due ${plan.reviewDate}`}{" "}
                                  {plan.review?.practitioner ? `· ${plan.review.practitioner}` : ""}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedAuditPlanId(
                                  expandedAuditPlanId === plan.id ? null : plan.id
                                )
                              }
                              className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 underline"
                            >
                              {expandedAuditPlanId === plan.id
                                ? `${t("hideAuditTrail")} (${plan.history?.length || 0})`
                                : `${t("viewAuditTrail")} (${plan.history?.length || 0})`}
                            </button>

                            <div className="flex gap-2">
                              {!plan.review?.date ? (
                                <button
                                  type="button"
                                  onClick={() => setReviewingPlanId(plan.id)}
                                  className="rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1 text-[11px] font-semibold"
                                >
                                  {t("completeReviewBtn")}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleFeedReviewIntoNextCycle(plan)}
                                  className="rounded-lg bg-stone-900 hover:bg-stone-800 text-white px-3 py-1 text-[11px] font-semibold"
                                >
                                  {t("feedNextCycleBtn")}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={handleCreateApdrCycle}
                  className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3 text-xs"
                >
                  <h3 className="text-sm font-bold text-stone-900">
                    {t("newApdrTitle")}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={ilpChildId}
                      onChange={(e) => setIlpChildId(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                    <select
                      value={ilpAreaOfNeed}
                      onChange={(e) => setIlpAreaOfNeed(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {ALL_EYFS_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={ilpReviewDate}
                      onChange={(e) => setIlpReviewDate(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={ilpAssessSummary}
                    onChange={(e) => setIlpAssessSummary(e.target.value)}
                    placeholder={t("assessPlaceholder")}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <input
                    value={ilpParentVoice}
                    onChange={(e) => setIlpParentVoice(e.target.value)}
                    placeholder={t("apdrParentPlaceholder")}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={ilpTargets}
                    onChange={(e) => setIlpTargets(e.target.value)}
                    placeholder={t("planPlaceholder")}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    value={ilpDoActions}
                    onChange={(e) => setIlpDoActions(e.target.value)}
                    placeholder={t("doPlaceholder")}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2"
                  >
                    {t("createApdrBtn")}
                  </button>
                </form>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-stone-900">
                      {t("layer1Title")}
                    </h2>
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                      {childObservations.length} total
                    </span>
                  </div>
                  <p className="text-stone-600">
                    Everyday observations are recorded for <strong>all children</strong> in{" "}
                    <strong>Learning &amp; ITMP</strong> and linked directly to ILP targets with one click.
                  </p>
                  {emergingPatterns.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 space-y-1.5">
                      <p className="font-bold text-amber-950 text-[11px]">
                        Emerging Patterns ({emergingPatterns.length})
                      </p>
                      {emergingPatterns.map((ep) => {
                        const c = childrenRoster.find((ch) => ch.id === ep.childId);
                        return (
                          <div
                            key={`${ep.childId}-${ep.area}`}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="text-stone-800">
                              {c?.firstName} · {ep.area} ({ep.observations.length})
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleStartApdrFromPattern(ep.childId, ep.area, ep.observations)
                              }
                              className="rounded-md bg-amber-800 text-white px-2 py-0.5 font-semibold"
                            >
                              Pre-fill Assess
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab("itmp")}
                    className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                  >
                    {t("openItmpBtn")}
                  </button>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3 text-xs">
                  <h2 className="text-sm font-bold text-stone-900">{t("provisionsTitle")}</h2>
                  {provisions.map((pr) => {
                    const c = childrenRoster.find((ch) => ch.id === pr.childId);
                    return (
                      <div key={pr.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-0.5">
                        <p className="font-bold text-stone-900">{pr.intervention}</p>
                        <p className="text-[11px] text-stone-600">
                          {c?.firstName} · {pr.frequency} · {pr.fundingSource} (£{pr.weeklyCost.toFixed(2)}/wk)
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-5 text-xs">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  {t("twoYearSectionTitle")}
                </h2>
                <p className="text-[11px] text-stone-500">
                  {t("twoYearSectionSub")}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {twoYearChecks.map((chk) => {
                  const child = childrenRoster.find((c) => c.id === chk.childId);
                  return (
                    <div
                      key={chk.id}
                      className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-stone-900">
                          {child ? `${child.firstName} ${child.lastName}` : "Child"} · {chk.completedDate}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                            chk.parentsVoice.contributed
                              ? "bg-emerald-100 text-emerald-900 border-emerald-200"
                              : "bg-amber-100 text-amber-950 border-amber-300"
                          }`}
                        >
                          {chk.parentsVoice.contributed
                            ? "Parents' Voice Embedded ✓"
                            : "Parents' Voice Pending"}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600">
                        <strong>Influence on Assessment:</strong>{" "}
                        {chk.parentsVoice.influenceOnAssessment || "Not yet recorded"}
                      </p>
                      <p className="text-[11px] text-stone-600">
                        <strong>Planned Strategies:</strong> {chk.plannedStrategies}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setReportTwoYearId(chk.id)}
                          className="rounded-lg bg-emerald-800 text-white px-3 py-1 text-[11px] font-semibold"
                        >
                          View / Share Report
                        </button>
                        {!chk.parentsVoice.contributed && (
                          <button
                            type="button"
                            onClick={() => handleLogTwoYearFollowUp(chk.id)}
                            className="rounded-lg border border-amber-300 bg-amber-50 text-amber-950 px-3 py-1 text-[11px] font-semibold"
                          >
                            Log Follow-Up ({chk.parentsVoice.followUps?.length || 0})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSaveTwoYearCheck}
                className="rounded-2xl border border-stone-200 bg-stone-50/50 p-4 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-1">
                      Child (24–36 months recommended)
                    </label>
                    <select
                      value={tycChildId}
                      onChange={(e) => setTycChildId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    >
                      {activeChildrenRoster.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName} ({calculateAgeInMonths(c.dob)}m)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-1">
                      Parent / Carer Attribution
                    </label>
                    <input
                      value={tycParentName}
                      onChange={(e) => setTycParentName(e.target.value)}
                      placeholder="e.g. Anna Kowalski (Mum)"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 text-[11px] mb-1">
                      Health Visitor Review Date
                    </label>
                    <input
                      type="date"
                      value={tycHvDate}
                      onChange={(e) => setTycHvDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-emerald-950">
                      Section A — Parents&apos; Voice (Informing the Check)
                    </p>
                    <label className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <input
                        type="checkbox"
                        checked={tycParentContributed}
                        onChange={(e) => setTycParentContributed(e.target.checked)}
                      />
                      Parents have contributed
                    </label>
                  </div>

                  {tycParentContributed && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {PARENTS_VOICE_PROMPTS.map((prompt) => (
                        <div key={prompt.key}>
                          <label className="block text-[11px] font-medium text-stone-700 mb-0.5">
                            {prompt.label}
                          </label>
                          <input
                            value={tycParentAnswers[prompt.key]}
                            onChange={(e) =>
                              setTycParentAnswers((prev) => ({
                                ...prev,
                                [prompt.key]: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5"
                          />
                        </div>
                      ))}
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-semibold text-emerald-900 mb-0.5">
                          How have parents&apos; views influenced this assessment &amp; ILP?
                        </label>
                        <input
                          value={tycInfluence}
                          onChange={(e) => setTycInfluence(e.target.value)}
                          placeholder="e.g. Incorporated home interests and communication cues into daily play..."
                          className="w-full rounded-lg border border-emerald-300 px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <textarea
                    rows={2}
                    required
                    value={tycComm}
                    onChange={(e) => setTycComm(e.target.value)}
                    placeholder="Communication & Language summary..."
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={tycPhys}
                    onChange={(e) => setTycPhys(e.target.value)}
                    placeholder="Physical Development summary..."
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    required
                    value={tycPsed}
                    onChange={(e) => setTycPsed(e.target.value)}
                    placeholder="Personal, Social & Emotional Development..."
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <input
                    value={tycLessThanExpected}
                    onChange={(e) => setTycLessThanExpected(e.target.value)}
                    placeholder="Areas where progress is less than expected"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <input
                    value={tycDelayConcerns}
                    onChange={(e) => setTycDelayConcerns(e.target.value)}
                    placeholder="Any concerns about possible developmental delay"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                  <input
                    value={tycStrategies}
                    onChange={(e) => setTycStrategies(e.target.value)}
                    placeholder="Planned strategies to support progress"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-5 py-2"
                >
                  {t("saveTwoYearBtn")}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: FAMILIES & BILLING */}
        {activeTab === "family" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900">
                Parent &amp; Key Person Direct Feed
              </h2>
              <form onSubmit={handleSendMessage} className="space-y-2.5">
                <select
                  value={msgChildId}
                  onChange={(e) => setMsgChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.guardianName})
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    required
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Share a warm update with parents..."
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-800 text-white px-4 font-semibold"
                  >
                    Send
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {messages.map((m) => {
                  const child = childrenRoster.find((c) => c.id === m.childId);
                  return (
                    <div key={m.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{m.sender} · {child?.firstName}</span>
                        <span className="text-stone-400">{m.timestamp}</span>
                      </div>
                      <p className="text-stone-700 mt-1">{m.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900">Itemised Funded Invoices</h2>
              <form onSubmit={handleCreateInvoice} className="grid grid-cols-3 gap-2">
                <select
                  value={invChildId}
                  onChange={(e) => setInvChildId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={invPrivateHours}
                  onChange={(e) => setInvPrivateHours(e.target.value)}
                  placeholder="Private hrs"
                  className="rounded-xl border border-stone-300 px-2.5 py-2"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 text-white font-semibold"
                >
                  Generate
                </button>
              </form>

              <div className="space-y-2">
                {invoices.map((inv) => {
                  const child = childrenRoster.find((c) => c.id === inv.childId);
                  const total =
                    inv.privateHours * inv.hourlyRate +
                    inv.mealsAndConsumables -
                    inv.tfcCredit;
                  return (
                    <div key={inv.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{child?.firstName} {child?.lastName} · {inv.period}</span>
                        <span className="text-emerald-900">£{total.toFixed(2)}</span>
                      </div>
                      <p className="text-[11px] text-stone-600">
                        Free Funded Hours: {inv.fundedHours}h (£0.00) · Private: {inv.privateHours}h (£{(inv.privateHours * inv.hourlyRate).toFixed(2)}) · Meals: £{inv.mealsAndConsumables.toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DSL VAULT, SCR & AUDIT TRAIL */}
        {activeTab === "dsl" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-stone-900">DSL Safeguarding Vault</h2>
              <form onSubmit={handleSaveSafeguarding} className="space-y-2.5">
                <select
                  value={sgChildId}
                  onChange={(e) => setSgChildId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
                <input
                  value={sgCategory}
                  onChange={(e) => setSgCategory(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <textarea
                  rows={2}
                  required
                  value={sgSummary}
                  onChange={(e) => setSgSummary(e.target.value)}
                  placeholder="Confidential safeguarding concern / chronology..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-1.5"
                />
                <input
                  value={sgAction}
                  onChange={(e) => setSgAction(e.target.value)}
                  placeholder="Action taken by DSL"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-rose-800 hover:bg-rose-900 text-white font-semibold py-2"
                >
                  Save to DSL Vault
                </button>
              </form>

              <div className="space-y-2">
                {safeguardingRecords.map((sg) => {
                  const child = childrenRoster.find((c) => c.id === sg.childId);
                  return (
                    <div key={sg.id} className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 space-y-1">
                      <div className="flex justify-between font-bold text-rose-950">
                        <span>{child?.firstName} · {sg.category}</span>
                        <span>{sg.date}</span>
                      </div>
                      <p className="text-stone-700">{sg.summary}</p>
                      <p className="text-[11px] text-stone-500">Action: {sg.actionTaken}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Single Central Record (SCR)</h2>
              <p className="text-[11px] text-stone-500">
                Click any staff member to inspect DBS, qualifications, and training expiry dates.
              </p>
              <div className="space-y-2">
                {scrEntries.map((st) => {
                  const pfa = getExpiryTrafficLight(st.pfaExpiry);
                  return (
                    <div
                      key={st.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setProfileStaffId(st.id)}
                          className="font-bold text-stone-900 hover:text-emerald-800 underline decoration-stone-300"
                        >
                          {st.name}
                        </button>
                        <p className="text-[11px] text-stone-500">{st.qualification}</p>
                      </div>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${pfa.cls}`}>
                        PFA: {st.pfaExpiry}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-stone-900">Audit Trail</h2>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {auditLogs.map((a) => (
                  <div key={a.id} className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-[11px]">
                    <div className="flex justify-between font-bold text-stone-800">
                      <span>{a.category}</span>
                      <span className="text-stone-400">{a.timestamp}</span>
                    </div>
                    <p className="text-stone-700 mt-0.5">{a.action}</p>
                    <p className="text-[10px] text-stone-400 mt-0.5">
                      By {a.actor} · #{a.hash}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PARENT PORTAL VIEW */}
        {activeTab === "portal" && (() => {
          const gc = childrenRoster.find((c) => c.id === portalChildId) || activeChildrenRoster[0];
          if (!gc) return null;
          const childPlans = ilpPlans.filter((p) => p.childId === gc.id);
          return (
            <div className="space-y-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Parent Portal — {gc.firstName} {gc.lastName}
                  </h2>
                  <p className="text-xs text-stone-500">
                    Share everyday home moments, contribute to APDR learning plans, and complete your Two-Year Check Parents&apos; Voice.
                  </p>
                </div>
                <select
                  value={gc.id}
                  onChange={(e) => setPortalChildId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {activeChildrenRoster.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      {t("homeVoiceTitle")}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {t("homeVoiceSub")}
                    </p>
                  </div>
                  <form onSubmit={(e) => handleGuardianSubmitHomeVoice(e, gc)} className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={guardianHomeVoiceCategory}
                        onChange={(e) => setGuardianHomeVoiceCategory(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        {PARENT_VOICE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <select
                        value={guardianHomeVoiceArea}
                        onChange={(e) => setGuardianHomeVoiceArea(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        {ALL_EYFS_AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={guardianHomeVoiceText}
                      onChange={(e) => setGuardianHomeVoiceText(e.target.value)}
                      placeholder={`What has ${gc.firstName} enjoyed or communicated at home?`}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2"
                    >
                      {t("shareHomeBtn")}
                    </button>
                  </form>

                  {childPlans.length > 0 && (
                    <form
                      onSubmit={(e) => handleGuardianSubmitApdrVoice(e, gc)}
                      className="space-y-2 pt-3 border-t border-stone-100"
                    >
                      <p className="font-bold text-stone-900">
                        Update Active APDR Learning Plan
                      </p>
                      <select
                        value={guardianApdrPlanId || childPlans[0].id}
                        onChange={(e) => setGuardianApdrPlanId(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                      >
                        {childPlans.map((p) => (
                          <option key={p.id} value={p.id}>
                            Cycle #{p.cycleNumber} · {p.areaOfNeed} ({p.apdrStage})
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        required
                        value={guardianApdrVoiceText}
                        onChange={(e) => setGuardianApdrVoiceText(e.target.value)}
                        placeholder={`Share progress on ${gc.firstName}'s target at home...`}
                        className="w-full rounded-xl border border-stone-300 px-3 py-2"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2"
                      >
                        Submit APDR Parents&apos; Voice ✓
                      </button>
                    </form>
                  )}

                  <form
                    onSubmit={(e) => handleGuardianRotatePin(e, gc.id)}
                    className="pt-3 border-t border-stone-100 flex items-center gap-2"
                  >
                    <input
                      maxLength={4}
                      value={guardianPinInput}
                      onChange={(e) => setGuardianPinInput(e.target.value)}
                      placeholder="New 4-digit Collection PIN"
                      className="flex-1 rounded-xl border border-stone-300 px-3 py-1.5"
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 font-semibold"
                    >
                      Update PIN
                    </button>
                  </form>
                </div>

                <form
                  onSubmit={(e) => handleGuardianSubmitTwoYearVoice(e, gc)}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-2.5"
                >
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      {t("twoYearTitle")}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {t("twoYearSub")}
                    </p>
                  </div>
                  {PARENTS_VOICE_PROMPTS.map((p) => (
                    <div key={p.key}>
                      <label className="block text-[11px] font-medium text-stone-700 mb-0.5">
                        {tPrompt(p.key, p.label)}
                      </label>
                      <input
                        value={guardianTwoYearAnswers[p.key]}
                        onChange={(e) =>
                          setGuardianTwoYearAnswers((prev) => ({
                            ...prev,
                            [p.key]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5"
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2 mt-1"
                  >
                    {t("submitTwoYearBtn")}
                  </button>
                </form>
              </div>
            </div>
          );
        })()}
      </main>

      {/* MODAL 1: CONSOLIDATED CHILD PROFILE */}
      {profChild && (() => {
        const childObs = childObservations.filter((o) => o.childId === profChild.id);
        const childPlans = ilpPlans.filter((p) => p.childId === profChild.id);
        const latestPlan = childPlans[0] || null;
        const childChecks = twoYearChecks.filter((t) => t.childId === profChild.id);
        const parentsVoiceTimeline = [
          ...childObs
            .filter((o) => Boolean(o.parentCarerContribution))
            .map((o) => ({
              date: o.createdAt,
              source: `ITMP (${o.developmentalArea})`,
              text: o.parentCarerContribution,
            })),
          ...childChecks
            .filter((t) => t.parentsVoice?.contributed)
            .map((t) => ({
              date: t.parentsVoice.date || t.completedDate,
              source: "Two-Year Check",
              text: t.parentsVoice.influenceOnAssessment || "Contributed via 7-question Parents' Voice.",
            })),
        ];

        return (
          <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-5 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    {profChild.firstName} {profChild.lastName}
                  </h2>
                  <p className="text-stone-500">
                    {calculateAgeInMonths(profChild.dob)} months · DOB {profChild.dob} · Allergies:{" "}
                    <strong>{profChild.allergies}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportChildSarPack(profChild)}
                    className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 font-semibold text-stone-700"
                  >
                    Export SAR Pack
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingChildId(profChild.id);
                      setEditChildForm({
                        allergies: profChild.allergies,
                        guardianName: profChild.guardianName,
                        guardianPhone: profChild.guardianPhone,
                        emergencyContact: profChild.emergencyContact,
                      });
                    }}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-semibold text-stone-700"
                  >
                    Edit Contacts
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileChildId(null);
                      setEditingChildId(null);
                    }}
                    className="rounded-xl bg-stone-900 text-white px-3 py-1.5 font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>

              {editingChildId === profChild.id && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setChildrenRoster((prev) =>
                      prev.map((c) => (c.id === profChild.id ? { ...c, ...editChildForm } : c))
                    );
                    await persistSupabaseRecord(
                      `/rest/v1/children?id=eq.${profChild.id}`,
                      {
                        method: "PATCH",
                        body: JSON.stringify({
                          allergies: editChildForm.allergies,
                          guardian_name: editChildForm.guardianName,
                          guardian_phone: editChildForm.guardianPhone,
                          emergency_contact: editChildForm.emergencyContact,
                        }),
                      },
                      "child contacts"
                    );
                    setEditingChildId(null);
                    setStatusBanner("Updated child profile & contacts ✓");
                  }}
                  className="rounded-2xl border border-stone-200 bg-stone-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  <input
                    value={editChildForm.allergies}
                    onChange={(e) => setEditChildForm({ ...editChildForm, allergies: e.target.value })}
                    placeholder="Allergies"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                  />
                  <input
                    value={editChildForm.guardianName}
                    onChange={(e) => setEditChildForm({ ...editChildForm, guardianName: e.target.value })}
                    placeholder="Guardian name"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                  />
                  <input
                    value={editChildForm.guardianPhone}
                    onChange={(e) => setEditChildForm({ ...editChildForm, guardianPhone: e.target.value })}
                    placeholder="Guardian phone"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                  />
                  <input
                    value={editChildForm.emergencyContact}
                    onChange={(e) => setEditChildForm({ ...editChildForm, emergencyContact: e.target.value })}
                    placeholder="Emergency contact"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-xl bg-emerald-800 text-white font-semibold py-2"
                  >
                    Save Profile Changes ✓
                  </button>
                </form>
              )}

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-emerald-950">
                    Manager &amp; Inspector Snapshot — One Continuous Child Journey
                  </p>
                  <span className="text-[11px] font-medium text-emerald-800">
                    {childObs.length} ITMP observation(s) · {childPlans.length} APDR cycle(s) ·{" "}
                    {parentsVoiceTimeline.length} parent contribution(s)
                  </span>
                </div>

                {emergingPatterns
                  .filter((ep) => ep.childId === profChild.id)
                  .map((ep) => (
                    <div
                      key={`${ep.childId}-${ep.area}`}
                      className="rounded-xl border border-amber-300 bg-amber-50/90 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="text-amber-950">
                        <strong>Emerging Pattern ({ep.area}):</strong> {ep.observations.length}{" "}
                        everyday ITMP observations flagged for discussion with SENCO &amp; parents.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleStartApdrFromPattern(ep.childId, ep.area, ep.observations)
                        }
                        className="rounded-lg bg-amber-800 text-white px-2.5 py-1 font-semibold"
                      >
                        Open in APDR Assess →
                      </button>
                    </div>
                  ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">1. What did we identify?</p>
                    <p className="text-stone-600 mt-0.5">
                      {latestPlan?.assess?.summary || childObs[0]?.recognise || "Tracking universal EYFS progress."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">2. What did we decide to do?</p>
                    <p className="text-stone-600 mt-0.5">
                      {latestPlan?.plan?.targets || childObs[0]?.nextSteps || "Continue everyday ITMP support."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">3. What support did we provide?</p>
                    <p className="text-stone-600 mt-0.5">
                      {latestPlan?.doStage?.actions || childObs[0]?.respond || "Responsive interactions during play."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">4. What difference did it make?</p>
                    <p className="text-stone-600 mt-0.5">
                      {latestPlan?.review?.impact || childObs[0]?.reflect || "Review scheduled."}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">5. What do we need to do next?</p>
                    <p className="text-stone-600 mt-0.5">
                      {latestPlan?.review?.nextDecision ||
                        (latestPlan ? `Review due ${latestPlan.reviewDate}` : "Follow child's next interests.")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 p-2.5">
                    <p className="font-bold text-stone-900">6. How were parents involved?</p>
                    <p className="text-stone-600 mt-0.5">
                      {parentsVoiceTimeline[0]?.text || "Ongoing daily key person conversations."}
                    </p>
                  </div>
                </div>
              </div>

              {childPlans.length > 0 && (
                <div className="space-y-2">
                  <p className="font-bold text-stone-900">
                    Interactive ILP Targets &amp; Linked Everyday ITMP Evidence
                  </p>
                  {childPlans.map((plan) => {
                    const isOpen = expandedProfilePlanId === plan.id;
                    const linkedItmp = childObs.filter((o) => o.linkedIlpId === plan.id);
                    return (
                      <div key={plan.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-3 space-y-2">
                        <button
                          type="button"
                          onClick={() => setExpandedProfilePlanId(isOpen ? null : plan.id)}
                          className="w-full flex items-center justify-between text-left font-bold text-stone-900"
                        >
                          <span>
                            Cycle #{plan.cycleNumber} · {plan.areaOfNeed} ({plan.apdrStage})
                          </span>
                          <span className="text-emerald-800 text-[11px]">
                            {isOpen ? "Hide Evidence ▲" : "Inspect Evidence ▼"}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="space-y-2 pt-1">
                            <p className="text-stone-700">
                              <strong>Target:</strong> {plan.plan?.targets}
                            </p>
                            {linkedItmp.length > 0 && (
                              <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-2.5 space-y-1.5">
                                <p className="font-bold text-emerald-950 text-[11px]">
                                  Linked Everyday ITMP Observations ({linkedItmp.length})
                                </p>
                                {linkedItmp.map((lo) => (
                                  <div key={lo.id} className="rounded-lg bg-white border border-emerald-100 p-2 text-[11px]">
                                    <p className="font-semibold">{lo.createdAt} · {lo.developmentalArea}</p>
                                    <p className="text-stone-700"><strong>Respond:</strong> {lo.respond}</p>
                                    <p className="text-emerald-900"><strong>Reflect:</strong> {lo.reflect}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="space-y-2">
                <p className="font-bold text-stone-900">Parents&apos; Voice Timeline</p>
                {parentsVoiceTimeline.length > 0 ? (
                  parentsVoiceTimeline.map((pv, idx) => (
                    <div key={idx} className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-[11px]">
                      <span className="font-bold text-stone-900">{pv.date} · {pv.source}:</span>{" "}
                      <span className="text-stone-700">{pv.text}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-stone-500">No dated parent contributions logged yet.</p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 2: STAFF VETTING & QUALIFICATION PROFILE */}
      {profStaff && (() => {
        const room = rooms.find((r) => r.id === profStaff.roomId);
        const pfa = getExpiryTrafficLight(profStaff.pfaExpiry);
        const sg = getExpiryTrafficLight(profStaff.sgExpiry);
        return (
          <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-bold text-stone-900">{profStaff.name}</h2>
                  <p className="text-stone-500">{profStaff.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileStaffId(null)}
                  className="rounded-xl bg-stone-900 text-white px-3 py-1.5 font-semibold"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
                  <p className="text-[10px] text-stone-500 font-semibold">Qualification</p>
                  <p className="font-bold text-stone-900 mt-0.5">{profStaff.qualification}</p>
                </div>
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
                  <p className="text-[10px] text-stone-500 font-semibold">Assigned Room</p>
                  <p className="font-bold text-stone-900 mt-0.5">{room?.name || "Unassigned"}</p>
                </div>
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
                  <p className="text-[10px] text-stone-500 font-semibold">Enhanced DBS Ref</p>
                  <p className="font-bold text-stone-900 mt-0.5">{profStaff.dbsRef} ({profStaff.status})</p>
                </div>
                <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1">
                  <p className="text-[10px] text-stone-500 font-semibold">Training Traffic Lights</p>
                  <p className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${pfa.cls}`}>
                    PFA: {pfa.label}
                  </p>
                  <p className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${sg.cls}`}>
                    Safeguarding: {sg.label}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 3: TWO-YEAR PROGRESS CHECK REPORT */}
      {reportCheck && (() => {
        const child = childrenRoster.find((c) => c.id === reportCheck.childId);
        return (
          <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Two-Year Progress Check Report — {child?.firstName} {child?.lastName}
                  </h2>
                  <p className="text-stone-500">
                    Completed {reportCheck.completedDate} by {reportCheck.practitioner}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadTwoYearReport(reportCheck)}
                    className="rounded-xl bg-emerald-800 text-white px-3 py-1.5 font-semibold"
                  >
                    Download .txt
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-semibold"
                  >
                    Print / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportTwoYearId(null)}
                    className="rounded-xl bg-stone-900 text-white px-3 py-1.5 font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <p className="font-bold text-emerald-950">Parents&apos; Voice</p>
                <p className="text-stone-700">
                  <strong>Contributor:</strong> {reportCheck.parentsVoice.parentName} ({reportCheck.parentsVoice.date || "Pending"})
                </p>
                <p className="text-stone-700">
                  <strong>How it influenced the check:</strong> {reportCheck.parentsVoice.influenceOnAssessment || "—"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {PARENTS_VOICE_PROMPTS.map((p) => (
                    <div key={p.key} className="rounded-lg bg-white border border-emerald-100 p-2 text-[11px]">
                      <p className="font-semibold text-stone-800">{p.label}</p>
                      <p className="text-stone-600 mt-0.5">
                        {reportCheck.parentsVoice.answers?.[p.key] || "—"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-stone-900">Prime Areas of Learning</p>
                <p className="rounded-xl bg-stone-50 border border-stone-200 p-2.5">
                  <strong>Communication &amp; Language:</strong> {reportCheck.primeAreas.communication}
                </p>
                <p className="rounded-xl bg-stone-50 border border-stone-200 p-2.5">
                  <strong>Physical Development:</strong> {reportCheck.primeAreas.physical}
                </p>
                <p className="rounded-xl bg-stone-50 border border-stone-200 p-2.5">
                  <strong>PSED:</strong> {reportCheck.primeAreas.psed}
                </p>
                <p className="rounded-xl bg-stone-50 border border-stone-200 p-2.5">
                  <strong>Planned Strategies &amp; Next Steps:</strong> {reportCheck.plannedStrategies}
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
