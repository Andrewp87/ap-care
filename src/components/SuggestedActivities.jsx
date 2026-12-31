import React, { useEffect, useMemo, useState } from "react";

// ============================================================================
// AP Care — Suggested Activities & Ideas Library (Standalone Component)
// - Zero extra npm dependencies (React + Tailwind CSS + inline SVG icons only)
// - Aligned with EYFS 2026 (7 areas of learning, CoETL, choking safety &
//   oral health), Development Matters, Montessori Practical Life, and
//   Elinor Goldschmied Heuristic Play principles
// - 48 curated, UK-authentic activities spanning:
//     * Under 2s (0–24m), 2-year-olds (24–35m), and 3–4 years (36–60m)
//     * In the Setting, At Home, and Setting & Home (with tailored tips!)
// - Features: instant search, context toggle, collection strip, multi-filter
//   bar, Spotlight card (The Coat Flip), "Suggest an idea" picker, Favourites
//   (safe localStorage), Print-to-Laminate modal, Copy-to-Parent text, and
//   optional integration hooks for tomorrow's placement review.
// ============================================================================

const STORAGE_KEY_SAVED = "apcare_saved_activities_v1";

// Matches AP Care canonical constants so future ITMP / Two-Year Check linking is seamless
export const EYFS_AREAS = [
  "Communication and Language",
  "Personal, Social and Emotional Development",
  "Physical Development",
  "Literacy",
  "Mathematics",
  "Understanding the World",
  "Expressive Arts and Design",
];

export const AGE_BAND_META = {
  under2: { label: "Under 2s", range: "0–24m", badge: "bg-rose-50 text-rose-900 border-rose-200" },
  age2: { label: "2-year-olds", range: "24–35m", badge: "bg-amber-50 text-amber-900 border-amber-200" },
  age3plus: { label: "3–4 years", range: "36–60m", badge: "bg-sky-50 text-sky-900 border-sky-200" },
};

const AREA_SHORT = {
  "Communication and Language": "Comm. & Language",
  "Personal, Social and Emotional Development": "PSED",
  "Physical Development": "Physical Dev.",
  Literacy: "Literacy",
  Mathematics: "Maths",
  "Understanding the World": "Understanding World",
  "Expressive Arts and Design": "Expressive Arts",
};

const AREA_BADGE = {
  "Communication and Language": "bg-teal-50 text-teal-900 border-teal-200",
  "Personal, Social and Emotional Development": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Physical Development": "bg-orange-50 text-orange-900 border-orange-200",
  Literacy: "bg-indigo-50 text-indigo-900 border-indigo-200",
  Mathematics: "bg-blue-50 text-blue-900 border-blue-200",
  "Understanding the World": "bg-lime-50 text-lime-900 border-lime-200",
  "Expressive Arts and Design": "bg-purple-50 text-purple-900 border-purple-200",
};

export const ACTIVITY_COLLECTIONS = [
  "Practical Life & Independence",
  "Heuristic & Treasure Basket",
  "Sensory & Messy Play",
  "Outdoor & Nature",
  "Early Language & Stories",
  "Movement & Motor",
  "Thinking & Early Maths",
  "Creative & Imaginative",
];

// ============================================================================
// CURATED LIBRARY — 48 UK EYFS 2026 & Practical Life Activities
// ============================================================================
export const SUGGESTED_ACTIVITIES = [
  // --- PERSONAL, SOCIAL & EMOTIONAL DEVELOPMENT (10) ---
  {
    id: "coat-flip",
    title: "The Coat Flip",
    summary: "The classic Montessori trick that helps toddlers put their own coat on independently in seconds.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Physical Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "2–5 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Either",
    materials: ["Child's own coat or jacket", "Clear patch of floor or bench space"],
    steps: [
      "Lay the coat flat on the floor with the lining facing up and the hood or collar nearest the child's feet.",
      "Ask the child to stand right behind the hood: 'Put your toes by the tag!'",
      "Bending down, the child slides both hands into the sleeves.",
      "Say the rhyme together: 'Flip it over your head!' and sweep both arms straight up and back.",
      "Give a gentle wiggle so the coat settles on their shoulders — ready to practise the zip next!",
    ],
    prompts: ["Toes by the tag, arms in the holes, flip!", "You did that all by yourself — how does that feel?", "Can you show teddy how to flip his coat?"],
    settingTip: "Leave a floor marker mat beneath the coat pegs and laminate the 4-step picture sequence at child height so children can self-cue during busy garden transitions.",
    homeTip: "Allow an extra two minutes before the nursery run or park trip; resist rescuing too early and celebrate the attempt even if a sleeve ends up half-on.",
    sendAdaptation: "Use a lightweight, slightly oversized jacket first so sleeves are easy to spot; pair each step with clear visual photo cards and model slowly from alongside the child.",
    safetyNote: null,
    whyItMatters: "Builds self-efficacy, pride, and independence while practising bilateral coordination, crossing the midline, and multi-step sequencing.",
  },
  {
    id: "water-pouring-snack",
    title: "Self-Service Snack & Water Pouring",
    summary: "Children pour their own water and serve snack foods using small, manageable jugs and tongs.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Physical Development", "Mathematics"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Small lightweight jug (half-filled)", "Sturdy child cup", "Serving tongs or spoon", "Small sponge or cloth for spills"],
    steps: [
      "Fill a small jug only half-way with water so it is easy for small wrists to lift with two hands.",
      "Invite the child to pour slowly into their cup, stopping at a simple sticker or 'fill line' mark.",
      "Offer a bowl of snack pieces to transfer using tongs or a serving spoon.",
      "Keep a small cloth nearby so spills become a calm, matter-of-fact wiping step.",
    ],
    prompts: ["Stop when the water kisses the line.", "Oops, a little spill — let's grab the cloth together.", "Is your cup full, half-full, or nearly empty?"],
    settingTip: "Set up a rolling snack station during free-flow so children learn to recognise hunger and thirst cues without waiting in long queues.",
    homeTip: "Start in the bath or at the kitchen sink with dry pasta or lentils before moving to real drinking water at meal times.",
    sendAdaptation: "Use a two-handled jug with a slow-flow spout, non-slip mat beneath the cup, and clear visual 'stop' line tape on the outside of the cup.",
    safetyNote: "Ensure all snack items follow EYFS 2026 choking-safe prep (grapes/cherry tomatoes quartered lengthways, soft textures, always seated while eating and supervised).",
    whyItMatters: "Develops wrist stability, portion awareness, cause-and-effect understanding, and a calm 'I can fix it' mindset around spills.",
  },
  {
    id: "calm-emotion-stones",
    title: "Calm-Down Emotion Stones & Mirror Faces",
    summary: "Exploring big feelings using hand-painted face pebbles and a safe unbreakable mirror.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Communication and Language"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "5–10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Unbreakable mirror", "Smooth large pebbles (or card discs) drawn with simple faces", "Optional soft cushion corner"],
    steps: [
      "Place the mirror beside 3–4 stones showing simple faces: happy, sad, cross, surprised, or tired.",
      "Make a face together in the mirror and match it to a stone.",
      "Wonder aloud about what makes that feeling happen ('What makes your face look surprised?').",
      "Practise one calming tool together, such as 'smell the flower, blow the candle' slow breaths.",
    ],
    prompts: ["Your eyebrows look scrunched — are you feeling frustrated?", "Which stone feels like you right now?", "Let's blow out five birthday candles slowly."],
    settingTip: "Keep the mirror and stones accessible in your cosy regulation corner — use them during calm moments, never only after a conflict.",
    homeTip: "Leave two simple emotion cards on the fridge or by the bed so children can point to how they feel before they have the words.",
    sendAdaptation: "Keep to two clear emotions first (happy/sad) with high-contrast photos of real familiar faces rather than abstract symbols.",
    safetyNote: "For under-3s, use large palm-sized stones or laminated thick card discs so nothing can fit through a choke-test tube.",
    whyItMatters: "Lays the foundation for emotional literacy, co-regulation, and self-regulation — noticing body cues before feelings overwhelm.",
  },
  {
    id: "tidy-up-shadow-baskets",
    title: "Tidy-Up Song & Shadow-Matched Baskets",
    summary: "Turning pack-away time into a calm matching puzzle with photo or outline labels.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Mathematics", "Literacy"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "5 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Toy baskets or low shelves", "Printed photos or drawn outlines of what lives inside", "A familiar tidy-up song or sand timer"],
    steps: [
      "Take a quick photo of each resource group (bricks, cars, animals) and tape it to the front of its basket.",
      "Give a gentle 2-minute visual warning before tidying up.",
      "Start a consistent tidy-up song and ask children to 'hunt for' one matching item at a time.",
      "Celebrate teamwork: 'Look how safe and clear our floor is now!'",
    ],
    prompts: ["Where do the wooden trains sleep?", "Can you find two red bricks before the timer runs out?", "Thank you for helping keep our room safe for walking."],
    settingTip: "Keep baskets light enough for a toddler to carry and avoid over-filling shelves so every object has a clear, calm 'home'.",
    homeTip: "Rotate toys so fewer are out at once — three simple labelled baskets are far easier for a toddler to tidy than one overflowing toy box.",
    sendAdaptation: "Pair the tidy-up song with a Now/Next visual board and hand the child one single object to place in a clearly highlighted basket right beside them.",
    safetyNote: null,
    whyItMatters: "Teaches sorting, classification, responsibility, and predictable transitions — lowering stress during routine changes.",
  },
  {
    id: "teddy-kindness-clinic",
    title: "Teddy Bear Kindness Clinic",
    summary: "Caring for soft toys with bandages, blankets, and pretend stethoscopes to nurture empathy.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Communication and Language", "Understanding the World"],
    category: "Creative & Imaginative",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "15–20 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["2–3 soft toys or dolls", "Cotton wool, clean flannel, crepe bandage or plasters", "Old clipboard & pencil", "Blanket"],
    steps: [
      "Lay out a cosy blanket bed and tell the child teddy bumped his knee or feels poorly.",
      "Invite them to check teddy gently, dab with a dry flannel, and wrap a soft bandage.",
      "Add a pretend clipboard to 'write' teddy's name and a reminder to rest and drink water.",
      "Model comforting phrases and gentle hands throughout the play.",
    ],
    prompts: ["How can we help teddy feel safe?", "Where does it hurt? Should we ask teddy first?", "Gentle strokes — listen to teddy's heartbeat."],
    settingTip: "Brilliant preparation for children welcoming a new sibling, visiting the GP/dentist, or practising gentle behaviour after biting/pushing phases.",
    homeTip: "Use real safe bath flannels and spare sticky notes as pretend bandages — zero cost and hugely absorbing.",
    sendAdaptation: "Incorporate real-object cues (blanket = sleepy, bandage = better) and model actions slowly alongside quieter children without forcing verbal role play.",
    safetyNote: "Always supervise crepe bandages around necks/faces and keep scissors and small plastic kit pieces out of reach of under-3s.",
    whyItMatters: "Deepens perspective-taking, nurturing care, and fine-motor wrapping skills while gently processing real-life medical experiences.",
  },
  {
    id: "turn-taking-rolling-game",
    title: "Turn-Taking Rolling Game & Talking Spoon",
    summary: "Predictable back-and-forth games that gently introduce waiting and sharing attention.",
    context: "setting",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Communication and Language", "Physical Development"],
    category: "Early Language & Stories",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "5–10 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Either",
    materials: ["Soft lightweight ball or car", "Wooden 'talking spoon' for circle time", "Optional 1-minute sand timer"],
    steps: [
      "Sit in a small circle of 2–4 children — smaller groups keep waiting short and joyful.",
      "Roll the ball to a child, saying their name clearly: 'Ready, steady, roll to Sam!'",
      "Celebrate waiting calmly as Sam rolls it back or chooses the next friend.",
      "For older groups, pass a wooden spoon around circle time so whoever holds it has the quiet turn to speak.",
    ],
    prompts: ["Whose turn is next?", "Thank you for waiting while Maya finished her roll.", "Look! Sam is ready — catch his eyes first!"],
    settingTip: "Start with 1 adult and 2 children for toddlers rather than whole-room circles; waiting for 12 peers is developmentally too long under 3.",
    homeTip: "Try rolling a soft ball down the hallway with siblings or grandparents using the same 'Ready, steady… go!' anticipation pause.",
    sendAdaptation: "Use a brightly coloured textured ball that rolls slowly, and hold up a simple 'My turn / Your turn' photo card.",
    safetyNote: null,
    whyItMatters: "Strengthens impulse control, eye contact, joint attention, and the conversational rhythm of turn-taking.",
  },
  {
    id: "table-wiping-sponge",
    title: "Table Wiping & Calm Spill Recovery",
    summary: "Showing babies and toddlers how to care for their table with a damp microfibre cloth.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Physical Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "3–5 mins",
    prepEffort: "No prep",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Small damp microfibre cloth or sponge", "Optional spray bottle of plain water (for 3+)"],
    steps: [
      "After painting, snack, or lunch, hand the child their own damp folded cloth.",
      "Model sweeping slowly in big left-to-right strokes across the table.",
      "Show how to squeeze excess water back into a small bowl or sink.",
      "Hang the cloth together on a low hook ready for next time.",
    ],
    prompts: ["Wipe across, across — look how shiny!", "Can we catch the crumbs together?", "Press hard with both hands to squeeze the drops out."],
    settingTip: "Keep a low basket of clean dry cloths beside the messy-play tray so children naturally clean up alongside practitioners.",
    homeTip: "Give your child a damp flannel after dinner while you load the dishwasher — toddlers love feeling genuinely helpful beside you.",
    sendAdaptation: "Use a flat palm sponge or textured mitt cloth for children still developing a pincer grip; keep instructions to one phrase ('wipe table').",
    safetyNote: "Use plain water only — never hand children cleaning sprays, wipes with harsh chemicals, or antibacterial solutions.",
    whyItMatters: "Encourages pride in shared spaces, shoulder rotation, wrist squeezing strength, and early pre-writing left-to-right sweep motion.",
  },
  {
    id: "zip-button-dressing-basket",
    title: "Zips, Toggles & Poppers Dressing Basket",
    summary: "Practising chunky zips, Velcro, and large buttons on relaxed clothes off the body first.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Physical Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "5–15 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Old cardigan with large buttons", "Zip-up hoodie or washbag", "Chunky Velcro sandals or strap"],
    steps: [
      "Place 3 real garments with different fastenings inside a shallow basket on the table.",
      "Let the child pull open Velcro flaps, pop snaps, and slide zips on their lap where they can clearly see both hands.",
      "When ready for buttons, teach 'poke it through, pinch the nose, pull it out!'",
      "Celebrate small wins — fastening one zip pull is huge progress.",
    ],
    prompts: ["Feed the pin into the tunnel, then zip up to the chin!", "One hand holds tight, the other pulls up.", "Listen for that loud Velcro rip!"],
    settingTip: "Much easier for children than commercial tiny frames — real charity-shop waistcoats and backpacks feel meaningful and authentic.",
    homeTip: "Add a keyring loop or chunky ribbon pull to your child's everyday coat zip to give small fingers an easier grip.",
    sendAdaptation: "Start with oversized Velcro straps and magnetic bag clasps before progressing to zip teeth and buttons; keep garments laid flat on a contrasting tray.",
    safetyNote: "Check donated garments for loose small buttons or detached zips before offering to under-3s.",
    whyItMatters: "Builds refined pincer grip, two-hand cooperation (one stabilises, one moves), persistence, and school-readiness dressing skills.",
  },
  {
    id: "toothbrushing-routine-game",
    title: "Supervised Toothbrushing & Teddy Smile",
    summary: "Building happy oral health habits aligned with EYFS 2026 through songs, mirrors, and timers.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Physical Development", "Understanding the World"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "3–5 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Named soft child toothbrushes & fluoride toothpaste (dry-play spare for teddy)", "2-minute sand timer", "Unbreakable mirror"],
    steps: [
      "Let younger children practise brushing a plastic toy horse's or teddy's teeth first with a spare dry brush.",
      "During real supervised brushing, use a smear (under 3) or pea-sized amount (3+) of fluoride toothpaste.",
      "Flip the 2-minute sand timer and sing a familiar brushing tune while brushing in gentle circles.",
      "Teach 'spit, don't rinse' so the fluoride stays protecting teeth.",
    ],
    prompts: ["Brush the bumpy back teeth — round and round!", "Spit the bubbles into the sink, leave the magic shield on.", "Can you show me your widest lion roar so we see the back?"],
    settingTip: "Follow NHS/PHE supervised toothbrushing rack hygiene standards (named brushes, air-dried upright, not touching, replaced termly).",
    homeTip: "Let your child hold a mirror and brush your teeth while you brush theirs — turn-taking removes bedtime tug-of-war.",
    sendAdaptation: "Offer a soft silicone finger brush or warm-water gentle wipe for sensory-sensitive mouths; build up seconds gradually with predictable counting.",
    safetyNote: "Always closely supervise toothpaste use (EYFS 2026 oral health promotion) so children do not swallow large amounts or walk while holding brushes.",
    whyItMatters: "Establishes lifelong oral health routines, self-care pride, and sensory tolerance around the mouth and face.",
  },
  {
    id: "flower-arranging-care",
    title: "Mini Flower Arranging & Plant Care",
    summary: "Placing stems into small safe vases and misting leaves to nurture gentle care for living things.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Personal, Social and Emotional Development",
    secondaryAreas: ["Understanding the World", "Physical Development", "Expressive Arts and Design"],
    category: "Practical Life & Independence",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Either",
    materials: ["Small sturdy bud vases or clean jam jars (plastic for under 3s)", "Non-toxic supermarket flowers or garden daisies/herbs", "Small funnel & watering jug", "Tray"],
    steps: [
      "Put a small funnel into the vase and let the child pour water gently to fill it halfway.",
      "Invite them to place one or two stems into each vase, testing which look tall or short.",
      "Wipe any tiny drips on the tray with a cloth.",
      "Walk together to place a vase on the snack table, windowsill, or bookshelf as a gift for everyone.",
    ],
    prompts: ["Which flower smells the sweetest?", "Does this tall stem fit better in the big pot or small pot?", "Plants need water just like we do — let's check the soil tomorrow."],
    settingTip: "A real centerpiece created by children immediately lifts the calm, homely feel of a room — teach them to notice when the water level drops.",
    homeTip: "Use rosemary sprigs, daisies, or dandelions gathered on a walk in little yoghurt pots on the kitchen table.",
    sendAdaptation: "Pre-cut stems safely and offer sturdy plastic cups weighted with clean pebbles so pots don't tip easily.",
    safetyNote: "Check all flowers/foliage are strictly non-toxic (avoid lilies, daffodils, sweet peas, ivy, or oleander) and supervise closely around any water.",
    whyItMatters: "Cultivates mindfulness, aesthetic care, empathy for living things, and fine-motor precision.",
  },

  // --- PHYSICAL DEVELOPMENT (7) ---
  {
    id: "dough-disco-finger-gym",
    title: "Dough Disco & Finger Gym",
    summary: "Pinching, squeezing, rolling, and poking playdough to music to build hand strength for mark-making.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Expressive Arts and Design"],
    category: "Movement & Motor",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "5–10 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Soft home-made or bought playdough (1 palm-sized ball each)", "Upbeat music playlist", "Optional blunt butter knives, garlic press, or pasta shapes"],
    steps: [
      "Warm up by rolling the dough into a ball between both palms.",
      "Follow fun 20-second actions to the music: squeeze tight, flatten into a pancake, poke each finger in ('piano fingers!'), and pinch little hedgehog spikes.",
      "Twist and roll long 'sausages' across the table with flat palms.",
      "End with a calm stretch and tuck the dough safely back into its airtight pot.",
    ],
    prompts: ["Pinch with your crab fingers!", "Can you make a long wriggly worm and a tiny snail?", "Squeeze as hard as a giant, then pat softly like a mouse."],
    settingTip: "No-cook salt-free oat or gluten-free cornflour dough recipes allow you to adapt easily for children with allergies — add calming lavender or lemon zest.",
    homeTip: "Use soft homemade playdough (2 cups plain flour, 1 cup salt, 2 tbsp oil, warm water + cream of tartar) stored in a fridge tub for weeks.",
    sendAdaptation: "Try extra-soft warm dough or therapy putty for low muscle tone; offer rollers and palm stampers if finger isolation is still emerging.",
    safetyNote: "Check wheat/gluten/essential-oil allergies before sharing communal dough; always supervise mouthing toddlers (use taste-safe flour-free options if needed).",
    whyItMatters: "Directly builds the tiny intrinsic hand muscles, palm arches, and finger isolation needed for scissors, buttons, and comfortable pencil grip later.",
  },
  {
    id: "tummy-time-mirror-track",
    title: "Tummy Time Mirror & High-Contrast Track",
    summary: "Inviting babies to lift their head, pivot, and reach using mirrors and bold visual patterns.",
    context: "both",
    ageBands: ["under2"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Communication and Language", "Personal, Social and Emotional Development"],
    category: "Movement & Motor",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "5–10 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Soft firm floor mat or blanket", "Rolled small towel (optional chest support)", "Unbreakable floor mirror", "High-contrast black/white cards or bright soft rattle"],
    steps: [
      "Lay the baby on a firm, clear mat on their tummy — get right down at eye level facing them.",
      "Pop a soft rolled towel under their chest if they need a little extra lift and comfort.",
      "Place the mirror or a bold black-and-white card slightly ahead so they lift their chin to look.",
      "Move a gentle rattle slowly side-to-side to encourage tracking and reaching; stop happily as soon as baby signals tiredness.",
    ],
    prompts: ["Who is that smiling baby in the mirror?", "You lifted your head so strong!", "Reach, reach… you got it!"],
    settingTip: "Little and often (3–5 minutes multiple times a day after nappy changes) is far better than one long session; log baby's comfort cues in handover notes.",
    homeTip: "Try tummy time on your chest while reclining on the sofa — skin-to-skin eye contact counts and feels extra reassuring for young babies.",
    sendAdaptation: "Offer side-lying play beside a mirror or supported upright lap time if tummy lying causes reflux discomfort.",
    safetyNote: "EYFS 2026 safer sleep rule: tummy time is strictly for AWAKE, closely supervised play only — always place babies on their back to sleep in a clear cot.",
    whyItMatters: "Strengthens neck, shoulder, back, and core muscles that underpin rolling, sitting, crawling, and visual tracking.",
  },
  {
    id: "washcloth-pegging-line",
    title: "Pegging Socks & Mini Washing Line",
    summary: "Hanging flannels, dolls' clothes, or odd socks with clothes pegs builds serious pincer power.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Mathematics", "Personal, Social and Emotional Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Either",
    materials: ["Low string line tied safely at child chest height (or edge of a cardboard box)", "Wooden or plastic clothes pegs", "Small flannels, ribbons, or dolls' socks"],
    steps: [
      "Stretch a short piece of washing line low across two chair legs — or clip pegs straight onto the rim of a shoebox.",
      "Show how to 'pinch the peg's tummy' using thumb and first two fingers to open its mouth.",
      "Peg up odd socks, flannels, or fabric squares side by side.",
      "Bonus maths: match pairs of socks together on the line or peg in a colour pattern!",
    ],
    prompts: ["Pinch, open, bite the sock!", "Can you hang all the stripy socks next to each other?", "The wind is drying our washing — feel if it's damp or dry."],
    settingTip: "Fix a permanent low line between two garden posts or fence brackets (supervising tension height carefully) with numbered cloths to sneak in numeral recognition.",
    homeTip: "Invite your child to peg small socks and tea towels onto the bottom bar of your real indoor clothes airer while you hang the laundry.",
    sendAdaptation: "Start with softer plastic jumbo pegs or pegging along a rigid plastic basket rim before tackling a moving string line.",
    safetyNote: "Ensure low washing lines are strictly supervised and tied off safely away from neck height — pack string away completely when the activity ends.",
    whyItMatters: "One of the very best pre-writing exercises: squeezing a peg builds thumb-index opposition and bilateral control (one hand holds, one clips).",
  },
  {
    id: "shoe-matching-doorway",
    title: "Shoe-Matching Doorway Tray & Welly Stomp",
    summary: "Turning chaotic hallway shoes into a fast matching game that teaches left from right.",
    context: "home",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Mathematics", "Personal, Social and Emotional Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "5 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Shallow tray or doorway mat", "Child's everyday shoes & wellies", "One cheap animal sticker cut cleanly in half (left/right clue)"],
    steps: [
      "Cut one simple sticker (like a smiley face or ladybird) in half and stick the left half inside the left shoe and the right half inside the right shoe.",
      "Set shoes neatly beside a low stool or step where the child can sit comfortably.",
      "Ask the child to park the shoes so the two halves 'kiss' and make a whole picture!",
      "Slide feet in — celebrate getting the sticker match right before tackling Velcro straps.",
    ],
    prompts: ["Make the two halves of the ladybird kiss!", "Big push with your heel — did it click in?", "Stamp, stamp like a dinosaur to test your wellies."],
    settingTip: "Works wonderfully beside cloakroom benches for muddy welly swaps — pop laminated sticker-half icons on the cubby shelf too.",
    homeTip: "Pop a simple hallway boot tray by the front door so your child knows their shoes have a predictable parking spot every day.",
    sendAdaptation: "Offer long-handled shoe horns, elastic laces, or slip-on boots with big pull-loops for children who find stiff cuffs tricky.",
    safetyNote: null,
    whyItMatters: "Transforms a rushed morning battle into a joyful visual puzzle while developing balance, spatial awareness, and dressing independence.",
  },
  {
    id: "garden-obstacle-heavy-work",
    title: "Garden Obstacle Course & Heavy Work",
    summary: "Safe balancing, stepping, crawling, and carrying watering cans to fuel gross motor confidence.",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Personal, Social and Emotional Development", "Understanding the World"],
    category: "Outdoor & Nature",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "20–30 mins",
    prepEffort: "Planned setup",
    messLevel: "Low mess",
    environment: "Outdoor",
    materials: ["Low wooden planks & sturdy milk crates", "Tyres or stepping stones", "Pop-up crawl tunnel", "Small watering cans or buckets for 'heavy work'"],
    steps: [
      "Arrange a simple low circuit: step over the rope, balance across the flat plank, crawl through the tunnel, jump into the hoop.",
      "Invite children to design or move parts safely with you ('Where should the stepping stones go?').",
      "Add 'heavy work' missions such as carrying half-filled watering cans to thirsty plants.",
      "Talk about how their body feels before and after — racing hearts, warm cheeks, strong legs.",
    ],
    prompts: ["Feel your heartbeat — is it fast like a drum?", "Arms out like an aeroplane to help you balance!", "How else could you cross the plank? Sideways? Backwards?"],
    settingTip: "Follow dynamic risk-benefit assessment: keep planks low and stable on flat grass or safety surface, checking wet timber for slip hazards.",
    homeTip: "Create a rainy-day living-room version using sofa cushions as stepping islands, tape balance lines, and a bedsheet over two chairs as a tunnel.",
    sendAdaptation: "Provide a wide floor-level route (flat stepping markers and wide ramp) and steady adult hand-hold support so wheelchair or walker users join every stage.",
    safetyNote: "Check crates and planks are completely stable with no splinters or pinch gaps; always supervise climbing height against EYFS safe-play guidelines.",
    whyItMatters: "Develops proprioception (body-in-space awareness), core strength, vestibular balance, and healthy risk assessment.",
  },
  {
    id: "safe-chopping-fruit-kebab",
    title: "Safe Chopping & Choking-Safe Snack Prep",
    summary: "Children slice soft fruits with wavy cutters and build rainbow snacks while learning safe food prep.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Personal, Social and Emotional Development", "Mathematics"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Child-safe nylon serrated or wavy veggie cutter", "Chopping board on a damp cloth (stops slipping)", "Soft fruits: ripe banana, strawberries, soft peach, cucumber", "Small blunt wooden skewers (3+ only) or bowls"],
    steps: [
      "Wash hands together with warm soapy water and sing 'Happy Birthday' twice.",
      "Show the 'bridge hold' or 'claw grip' so fingers stay safely behind the cutter.",
      "Slice soft fruits on a non-slip chopping board, halving or quartering round items lengthways.",
      "Arrange pieces into bowls (or count onto patterns on blunt sticks for 3+ seated children).",
    ],
    prompts: ["Keep your helper fingers curled like a little bear claw.", "Count how many soft pieces fit on your plate.", "Is the banana squashy or crunchy?"],
    settingTip: "Check children's allergy matrix before every food activity! Prepare allergy-safe fruit on a separate colour-coded chopping board first.",
    homeTip: "Let your child help slice mushrooms, bananas, or boiled potatoes alongside you while preparing tea — kids eat far more adventurously when they prep it.",
    sendAdaptation: "Offer loop-handle adaptive cutters, seated stable posture, and pre-halved flat fruit halves so they don't roll away on the board.",
    safetyNote: "EYFS 2026 para 3.67 choking safety: ALWAYS supervise seated eating, quarter grapes/strawberries/cherry tomatoes lengthways, avoid hard raw carrot/apple coins under 3, and check all family allergies.",
    whyItMatters: "Builds safe tool control, hand strength, food confidence, early hygiene habits, and real-world maths (halving, sharing, patterns).",
  },
  {
    id: "tong-spoon-transferring",
    title: "Transferring with Tongs, Spoons & Pipettes",
    summary: "Simple Montessori pouring and scooping trays that refine coordination and joyful focus.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Physical Development",
    secondaryAreas: ["Mathematics"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["2 small bowls placed on a tray", "Large pom-poms, giant rigatoni pasta, or corks", "Kitchen tongs, soup spoon, or large silicone pipette/baster"],
    steps: [
      "Place the tray with the filled bowl on the left and the empty bowl on the right (echoes left-to-right reading direction).",
      "Slowly demonstrate transferring one item at a time with tongs, pausing so the child watches the squeeze and release.",
      "Hand over the tray and let them repeat at their own calm pace without correcting.",
      "Swap tools weekly: soup ladle → tongs → teaspoon → water pipette for fresh challenge!",
    ],
    prompts: ["Squeeze to catch, open to drop!", "How many giant pasta tubes are left on the left?", "Can you transfer all of them without a runaway?"],
    settingTip: "Put just 8–10 objects in the starting bowl so the task feels peacefully achievable rather than overwhelming.",
    homeTip: "Use ice-cube trays and mini cupcake tongs from the kitchen drawer — sorting pom-poms into each hollow is pure toddler magic.",
    sendAdaptation: "Offer spring-loaded self-opening tongs or chunky silicone spoons for children building hand strength, and use high-contrast bowls.",
    safetyNote: "Use ONLY large objects that cannot pass a choke-test tube (e.g. jumbo pom-poms, big corks, giant pasta) if any under-3s share the space.",
    whyItMatters: "Develops deep concentration, hand-eye precision, palmar-to-pincer progression, and effortless self-directed calm.",
  },

  // --- COMMUNICATION & LANGUAGE (6) ---
  {
    id: "treasure-basket-discovery",
    title: "Treasure Basket Discovery (Heuristic Play)",
    summary: "Elinor Goldschmied's iconic basket of real natural, wooden, metal, and fabric treasures for babies.",
    context: "both",
    ageBands: ["under2"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Understanding the World", "Physical Development"],
    category: "Heuristic & Treasure Basket",
    coetl: ["Playing and exploring"],
    duration: "15–20 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Low sturdy flat wicker basket", "6–10 real non-plastic everyday objects: wooden honey dipper, metal whisk, citrus fruit, silk scarf, pastry brush, stainless egg cup, shell, wool ball"],
    steps: [
      "Choose a calm moment when baby is alert, fed, and able to sit securely (with cushions behind if still wobbling).",
      "Place the basket just within baby's reach and sit quietly nearby, offering warm smiles and eye contact.",
      "Resist naming every object rapidly or shaking them — let baby choose, mouth, bang, and investigate at their own pace.",
      "Quietly narrate just a few rich words when baby pauses to look at you ('Cold spoon! Shiny!').",
    ],
    prompts: ["Oh, you found the shiny whisk — listen to that ring!", "That brush feels soft and tickly on your hand.", "Warm wood… cold metal."],
    settingTip: "Wash metal and wooden objects in mild soapy water between groups, inspect closely for splinters or loose bristles, and avoid plastic toys completely in the basket.",
    homeTip: "Raid your kitchen utensil drawer once a week: clean wooden spoon, metal ladle, silicone spatula, whole lemon, and a soft velvet scrunchie make a zero-cost treasure basket.",
    sendAdaptation: "Include high-contrast metallic shiny pieces and softly rustling silk/crinkle textures for children with visual or auditory needs.",
    safetyNote: "Stay within arm's reach at ALL times; inspect every single item before play to ensure zero choking hazards, sharp edges, flaking paint, or long loose ribbons.",
    whyItMatters: "Stimulates all five senses with real-world properties (weight, temperature, texture, sound) and builds baby's first independent choices and focus.",
  },
  {
    id: "story-sack-retelling",
    title: "Story Sack & Props Retelling",
    summary: "Bringing a favourite picture book to life with 3–5 real tactile props tucked inside a cloth bag.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Literacy", "Expressive Arts and Design"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Cloth drawstring bag or pillowcase", "1 well-loved picture book (e.g. 'Owl Babies' or 'Dear Zoo')", "3–5 matching toy animals, scarves, or household props"],
    steps: [
      "Pull each prop out slowly before opening the book to build curiosity and predict what the story is about.",
      "Read expressively, leaving pauses so children wave the matching prop or shout the repeated line.",
      "After reading, leave the sack out so children can re-enact the story in their own order.",
      "Invite them to invent one silly new ending using an unexpected extra prop!",
    ],
    prompts: ["I wonder who is hiding inside the bag today?", "What happened FIRST… and then what came NEXT?", "What if the lion knocked on our nursery door instead?"],
    settingTip: "Offer a 'Lending Story Sack' bag families can borrow over the weekend to strengthen home-setting reading links.",
    homeTip: "Use a pillowcase and toys you already own — even a toy bus, a blanket, and a wooden spoon unlock endless storytelling.",
    sendAdaptation: "Keep to 2–3 bold, distinct props and repeat one simple Makaton sign or key phrase throughout the story.",
    safetyNote: "Check tiny plastic animal props or bag drawstrings when younger siblings or under-3s are nearby (remove drawstrings completely if unsupervised).",
    whyItMatters: "Deepens story comprehension, sequencing vocabulary (first, next, finally), expressive confidence, and joyful attachment to books.",
  },
  {
    id: "chatterbox-photo-talk",
    title: "Chatterbox & Weekend Photo Talk",
    summary: "A personalised box of family photos and small mementos that sparks rich back-and-forth conversation.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Personal, Social and Emotional Development", "Understanding the World"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "5–10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Decorated shoebox", "3–5 printed family photos, postcard, bus ticket, or favourite leaf from the weekend"],
    steps: [
      "Open the box together like a treasure chest and let the child pick one item to hold.",
      "Comment first instead of quizzing ('Ooh, I see Granny's garden!'), then pause for 5–10 full seconds.",
      "Build gently on whatever word or gesture they share (if they say 'dog', reply 'Yes, a bouncy brown dog in the park!').",
      "Add one note from the conversation to their Home Voice or observation log.",
    ],
    prompts: ["Tell me about who is sitting next to you here.", "Remember when we heard the loud duck on that walk?", "Look at your big smile — what were you doing?"],
    settingTip: "Wonderful bridge for children settling in, quiet talkers, or children learning English as an additional language — invite parents to include home-language words on the back of photos.",
    homeTip: "Scroll through 3 recent photos on your phone together *before* bedtime — keeping the brightness low and chatting warmly beats passive videos every time.",
    sendAdaptation: "Use thick laminated photo cards with key single words in the child's home language and English; give unhurried processing time after every comment.",
    safetyNote: null,
    whyItMatters: "Uses ShREC (Share attention, Respond, Expand, Conversation) principles to double vocabulary exposure and connect home life with nursery.",
  },
  {
    id: "listening-walk-ears",
    title: "Indoor & Garden Listening Walk",
    summary: "Cupping hands into 'big listening ears' to tune into everyday birds, wind, buses, and footsteps.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Literacy", "Understanding the World"],
    category: "Outdoor & Nature",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "10–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Either",
    materials: ["None required!", "Optional: cardboard listening ears headband or mini picture checklist"],
    steps: [
      "Stop together, cup hands softly behind ears, and whisper: 'Let's wake up our listening ears!'",
      "Count quietly to 10 in silence, then take turns sharing every tiny or loud sound you heard.",
      "Copy the sounds together using silly voices (whooshing wind, beep-beep bus, crunching gravel).",
      "Compare two places: loud hallway vs quiet corner, or garden tree vs kitchen kettle.",
    ],
    prompts: ["Shh… is that a tiny chirp or a giant rumble?", "Was that sound near to us or far away?", "Can you make the washing machine sound with your tongue?"],
    settingTip: "Ideal transition game when moving between rooms or calming an energetic group outside after lunch.",
    homeTip: "Try this right in the park or walking back from the shops — costs nothing and turns waiting at a bus stop into an adventure.",
    sendAdaptation: "Use gentle vibrations (touching a speaker box, stomping feet on timber) and simple picture cue cards (bird, car, wind) so children can point to what they noticed.",
    safetyNote: "Keep closely supervised near roads during outdoor walks and follow your setting's outing ratio and wrist-strap/walking-rope policy.",
    whyItMatters: "Crucial Phase 1 phonics skill — training the brain to isolate, distinguish, and imitate sounds long before seeing written letters.",
  },
  {
    id: "mystery-feely-bag",
    title: "What's in the Mystery Feely Bag?",
    summary: "Describing familiar objects using touch clues only — without peeking inside the bag!",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Literacy", "Mathematics"],
    category: "Heuristic & Treasure Basket",
    coetl: ["Creating and thinking critically", "Playing and exploring"],
    duration: "10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Opaque cloth bag or pillowcase", "5–6 familiar distinct items (pinecone, wooden spoon, sponge, toy brick, metal key ring, apple)"],
    steps: [
      "Place the items on a tray first so children can see the whole collection.",
      "Secretly slip one item inside the bag while children cover their eyes.",
      "One child slips a hand in and describes what their fingers feel: bumpy, smooth, flat, curved, soft, hard.",
      "Guess together before dramatically pulling it out for the big reveal!",
    ],
    prompts: ["Are the edges sharp or round?", "Does it feel heavy or light in your palm?", "What else do you know that feels prickly like that?"],
    settingTip: "Swap items weekly to match current interests or phonics focus (e.g. all objects beginning with 's': sock, spoon, shell, stone).",
    homeTip: "Pop a spoon, a toothbrush, and a sock inside a clean pillowcase for a brilliant 5-minute rainy-afternoon sofa game.",
    sendAdaptation: "Keep a duplicate matching photo set outside the bag so non-verbal children can point to their guess confidently.",
    safetyNote: "Avoid sharp edges or very small items when toddlers are in the group.",
    whyItMatters: "Expands descriptive adjective vocabulary, mental visualisation, turn-taking, and confidence speaking in a small group.",
  },
  {
    id: "kitchen-cupboard-singalong",
    title: "Kitchen Cupboard Serve & Return Singalong",
    summary: "Saucepans, wooden spoons, and beloved rhymes with playful pauses that invite babies to 'answer'.",
    context: "home",
    ageBands: ["under2", "age2"],
    eyfsArea: "Communication and Language",
    secondaryAreas: ["Expressive Arts and Design", "Physical Development"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "5–10 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["2 clean saucepans or upturned baking tins", "Wooden spoon", "Plastic colander & safe shaker bottle"],
    steps: [
      "Set two upturned pans on the kitchen floor while you sit facing your baby or toddler.",
      "Tap a steady beat while singing a familiar rhyme: 'Wind the Bobbin Up', 'Row Your Boat', or 'Pat-a-Cake'.",
      "Stop suddenly right before the final rhyming word ('Twinkle, twinkle, little…') and widen your eyes warmly.",
      "Celebrate every coo, bounce, tap, or word as their turn in the conversation!",
    ],
    prompts: ["Fast beat… slow beat… STOP!", "Twinkle, twinkle, little… (pause & smile!)", "You tapped twice — my turn to tap twice!"],
    settingTip: "Brilliant music-basket staple for under-2 rooms during early settling — familiar metallic sounds and eye contact soothe transitions.",
    homeTip: "Dedicate one low, child-safe cupboard in the kitchen to plastic bowls and spoons so little ones play happily right beside you while dinner cooks.",
    sendAdaptation: "Keep volume gentle for sound-sensitive children by drumming with soft whisks or palms on cushions instead of wooden spoons on metal.",
    safetyNote: "Ensure lids/tins have no sharp edges and supervise wooden spoons so toddlers do not walk or crawl around with handles in their mouths.",
    whyItMatters: "Pure 'serve and return' brain-building: builds phonological rhythm, anticipation, joint joy, and early speech attempts.",
  },

  // --- LITERACY (6) ---
  {
    id: "rhyme-alliteration-soup",
    title: "Silly Rhyme & Alliteration Soup",
    summary: "Stirring toy pairs into a big mixing bowl while singing silly rhyming and same-sound songs.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Communication and Language"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Big mixing bowl & wooden spoon", "Rhyming object pairs (cat/hat, log/frog, pan/man, star/car) OR same-initial-sound items (sock, spoon, shell)"],
    steps: [
      "Sit around the 'soup pot' and sing to the tune of Pop Goes the Weasel: 'I'm making lots of silly soup, I'm making soup that's silly…'",
      "Drop in items that rhyme (e.g. cat, hat, bat) or all start with the same sound ('s' sock, 's' shell, 's' spider).",
      "Stir wildly together and chant the rhyming words out loud, exaggerating the ending or first sound.",
      "Sneak in one 'odd one out' (like a banana!) and giggle together when the children catch it!",
    ],
    prompts: ["Cat… hat… do they sound the same at the end?", "Hear the snake sound — sss-ock, sss-poon!", "Hold on — does 'bus' belong in our silly rhyme soup?"],
    settingTip: "Use pure phoneme sounds ('mmm', 'sss', 't'), never letter names ('ess', 'tee'), so children transition smoothly to Reception phonics.",
    homeTip: "Play this verbally in the car or bath with zero props — making up silly rhyming names for family members gets endless laughs!",
    sendAdaptation: "Stick to 2 strong rhyming pairs at first with large clear picture cards so children aren't overloaded with auditory choices.",
    safetyNote: "Check small figurine sizes if under-3s are nearby.",
    whyItMatters: "Builds crucial phonological awareness — hearing rhyme and initial sounds in spoken words before ever meeting phonics worksheets.",
  },
  {
    id: "vertical-water-painting",
    title: "Vertical Chalk & Water Painting",
    summary: "Painting huge vanishing strokes on outdoor walls or fences with chunky brushes and plain water.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Physical Development", "Expressive Arts and Design"],
    category: "Creative & Imaginative",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "15–20 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Outdoor",
    materials: ["Bucket or jug half-full of plain water", "Real decorators' chunky paintbrush or paint roller", "Garden fence, brick wall, or dry paving slabs", "Optional jumbo playground chalk"],
    steps: [
      "Draw simple big chalk shapes, zig-zags, or letters on the wall or patio first (optional).",
      "Hand children a big brush dipped in plain water and invite them to 'paint' or 'wash away' the chalk!",
      "Watch the dark wet marks appear and magically fade dry in the breeze.",
      "Encourage big shoulder sweeps: up-down, circles, and giant waves.",
    ],
    prompts: ["Look how dark the bricks turned — where is your paint going as it dries?", "Big rainbow sweeps across the whole fence!", "Can you paint a straight road all the way to the drainpipe?"],
    settingTip: "Vertical surfaces naturally angle children's wrists into the exact extension position needed for neat mature pencil control later — huge win for reluctant writers!",
    homeTip: "Zero paint stains, zero washing up! Hand over a dry decorator's brush and a yoghurt pot of tap water on the patio while you hang washing or garden.",
    sendAdaptation: "Wrap a chunky foam grip around the brush handle if gripping feels slippery, or attach a sponge to a short dowel for easier palmar hold.",
    safetyNote: "Keep water buckets shallow (a few centimetres only) and supervise closely whenever water is present; avoid creating slippery puddles on smooth decking.",
    whyItMatters: "Develops whole-arm shoulder and elbow pivots — early mark-making begins on giant vertical planes long before small lined paper.",
  },
  {
    id: "environmental-print-walk",
    title: "Environmental Print Walk (Logo & Sign Spotting)",
    summary: "Spotting meaningful letters, numbers, and familiar signs on the walk to nursery or the shops.",
    context: "home",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Mathematics", "Understanding the World"],
    category: "Outdoor & Nature",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "10–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Outdoor",
    materials: ["None! (Optional mini clipboard with 4 simple photos: STOP sign, bus stop, house number, letterbox)"],
    steps: [
      "Point out familiar logos and everyday signs as you walk: 'P' for parking, red postbox, yellow school sign, shop initials.",
      "Play 'Number Detective' on front doors and wheelie bins — can you spot the number that matches your age?",
      "Hunt for the very first letter of your child's own name on cereal boxes or shop fronts.",
      "Let them read familiar logos back proudly ('That says Tesco!').",
    ],
    prompts: ["Look! That big red circle means STOP.", "I spy a '2' on that green door — whose door is 2?", "There's the 'A' from the start of your name!"],
    settingTip: "Build a real-world print wall in the role-play shop with clean empty cereal boxes, takeaway menus, and road signs donated by families.",
    homeTip: "Transforms the boring walk past parked cars or the supermarket queue into effortless reading motivation — zero flashcards needed.",
    sendAdaptation: "Create a laminated photo keyring of the 3 most familiar signs on your child's exact daily walk so they can match picture-to-world.",
    safetyNote: "Hold hands and practise safe kerbside awareness (Stop, Look, Listen) whenever walking near vehicles.",
    whyItMatters: "Helps children realise print carries real meaning everywhere around them — the huge 'lightbulb moment' behind wanting to read.",
  },
  {
    id: "name-peg-self-register",
    title: "Self-Registration Name Card Board",
    summary: "Children find their own photo-and-name card each morning to post into the 'In Today' basket.",
    context: "setting",
    ageBands: ["age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Personal, Social and Emotional Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning"],
    duration: "2 mins (arrival routine)",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Laminated child cards (clear photo + first name in lowercase print with capital initial)", "Magnetic board, Velcro board, or labelled arrival basket"],
    steps: [
      "Place cards at child height right near the room welcome door.",
      "Encourage each child to look for their photo and point to their name on arrival.",
      "Have them move their card onto the 'Here Today' house or tree board (and take it back off at home time).",
      "As confidence grows, make a matching name-only copy tucked behind the photo for children who spot their initial letter.",
    ],
    prompts: ["Look at the very first letter — whose special letter is that?", "Count how many friends are already on the board!", "You remembered to sign yourself in!"],
    settingTip: "Use clear, rounded lowercase script (never all-capitals) so children recognise the true shape of their name ahead of Reception.",
    homeTip: "Stick a simple lowercase name card above their coat peg or bedroom door so they see their name daily in print.",
    sendAdaptation: "Keep the child's photo large and high-contrast alongside a distinctive border colour; position the board low enough for seated access.",
    safetyNote: "Ensure self-registration boards never replace the setting's official live attendance register (use both together!).",
    whyItMatters: "Gives children daily ownership of belonging while effortlessly teaching name recognition and initial-letter awareness.",
  },
  {
    id: "salt-sand-finger-tracing",
    title: "Sensory Sand / Polenta Tray Tracing",
    summary: "Drawing swirls, pre-writing patterns, and letters in a thin tray of soft sand, semolina, or oats.",
    context: "both",
    ageBands: ["age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Physical Development", "Expressive Arts and Design"],
    category: "Sensory & Messy Play",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Shallow baking tray (dark colour underneath gives great contrast!)", "Thin layer of fine play sand, polenta, semolina, or dry ground oats", "Optional feather, thick paintbrush handle, or stick + pattern cards"],
    steps: [
      "Pour just enough sand or semolina to barely cover the bottom of the tray — about 3–5 mm deep.",
      "Show how a gentle side-to-side wobble magically wipes the tray clean like an Etch-a-Sketch!",
      "Trace big pre-writing shapes together: raindrops (down), waves, zig-zags, snails (spirals), and crosses.",
      "When ready, invite children to draw the first letter of their name or simply freestyle patterns.",
    ],
    prompts: ["Shake, shake — all gone! Ready for a new mountain?", "Can you make soft waves all the way across the tray?", "Draw with your tickly feather… now your pointer finger."],
    settingTip: "Place a bright sheet of coloured paper under a clear plastic tray so lines glow vividly underneath the sand!",
    homeTip: "Dry polenta or fine semolina sweeps up effortlessly and feels wonderfully silky; add a tiny pinch of cinnamon for a cosy winter scent.",
    sendAdaptation: "For children who dislike gritty textures on fingertips, offer a paintbrush or place coloured hair gel + glitter inside a double-sealed zip-lock bag taped to the table.",
    safetyNote: "Use food-safe semolina/polenta for younger explorers who might taste; check gluten allergies if using plain flour or oats.",
    whyItMatters: "Zero fear of making a 'mistake' — one wobble erases everything, inviting joyful repetition of pre-writing lines and shapes.",
  },
  {
    id: "cosy-dialogic-reading",
    title: "Cosy Book Nook & Shared Dialogic Reading",
    summary: "Snuggling up with board books and turning reading into a relaxed two-way chat, not a performance.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Literacy",
    secondaryAreas: ["Communication and Language", "Personal, Social and Emotional Development"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "5–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["2–4 engaging age-appropriate board or picture books (lift-the-flap, rhythmic, diverse families)", "Cosy cushions & soft throw"],
    steps: [
      "Sit close so the child can clearly see both your face and the pages.",
      "Let the child hold the book and turn the pages — even if they skip forward or revisit one favourite page ten times!",
      "Talk about the pictures as much as the words, pausing to wonder what a character is feeling or doing.",
      "Close with a cheerful chat linking the story to real life ('Remember when we wore big boots in the mud too?').",
    ],
    prompts: ["Oh look at his face — I wonder why he's hiding?", "Turn the page… let's see who's next!", "Can you spot the tiny mouse on this page?"],
    settingTip: "Face book covers outward on low racks (never spine-out!) and refresh with 6–8 inviting titles so the nook stays calm and treasured.",
    homeTip: "Ten minutes of daily shared reading is one of the single biggest predictors of later confidence — even the same book five nights in a row builds deep memory.",
    sendAdaptation: "Choose chunky cloth/board books with high-contrast photos, textured touch-and-feel patches, and bilingual stories matching family home languages.",
    safetyNote: "Check lift-the-flap or crinkle cloth books for loose torn pieces when shared with mouthing babies.",
    whyItMatters: "Builds book-handling awareness (front/back, page turning), print motivation, vocabulary depth, and secure warm bonding.",
  },

  // --- MATHEMATICS (6) ---
  {
    id: "sock-pairing-laundry-sort",
    title: "Sock Pairing & Laundry Sorting Basket",
    summary: "Sorting clean socks by colour, pattern, and size turns everyday laundry into brilliant early maths.",
    context: "home",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Physical Development", "Personal, Social and Emotional Development"],
    category: "Thinking & Early Maths",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "5–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Basket of clean family socks (stripy, plain, big, tiny!)", "Optional 2 sorting bowls"],
    steps: [
      "Tip a pile of clean odd socks onto the rug or sofa.",
      "For under-2s, simply hold up two and celebrate 'Same!' or 'More socks!'.",
      "For 2–4s, sort into groups (spots vs stripes, Daddy's big socks vs Baby's tiny socks) and match exact pairs.",
      "Count how many pairs you made, then roll them into little balls to toss safely into the laundry basket!",
    ],
    prompts: ["Are these two twins or are they different?", "Whose gigantic sock is this? Let's compare them side by side!", "Count the pairs: 1, 2, 3… did any sock lose its friend?"],
    settingTip: "Keep a dedicated 'odd sock treasure basket' in your maths area with 6 distinct patterned pairs for calm morning tabletop sorting.",
    homeTip: "Real housework beats bought plastic sorting toys every single time — and gets the clean laundry half-sorted!",
    sendAdaptation: "Pick socks with bold, unmistakably different colours and tactile textures (fluffy, ribbed, smooth) rather than subtle dark navy vs black.",
    safetyNote: null,
    whyItMatters: "Teaches core mathematical foundations: matching, classification, comparing size, pairs (early counting in 2s), and noticing odd ones out.",
  },
  {
    id: "posting-box-heuristic",
    title: "Homemade Posting Box & Container Play",
    summary: "Posting lids, silk scarves, and rings through cut slots satisfies the irresistible trajectory schema.",
    context: "both",
    ageBands: ["under2", "age2"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Physical Development", "Understanding the World"],
    category: "Heuristic & Treasure Basket",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "10–20 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Clean sturdy cardboard tub or shoebox with tight lid", "Safe wide slot or round hole cut smoothly with masking tape edges", "Large milk-bottle-free posting items: chunky jar lids (5cm+), wooden rings, silk scarves"],
    steps: [
      "Cut a clean slot or round hole in the box lid and tape over any rough cardboard edges.",
      "Offer 5–6 identical safe posting items beside the box — repetition is key for young toddlers!",
      "Watch them drop items in, listen for the 'clunk!', peek inside, lift the lid, and repeat joyfully.",
      "Try a horizontal slot vs vertical slot next week so children rotate shapes to fit!",
    ],
    prompts: ["In it goes… where did it hide?", "Turn it sideways — does it slide through now?", "Shake, shake — empty it out and start again!"],
    settingTip: "Heuristic play gold! Offer multiples of the *exact same* item (e.g. 10 wooden curtain rings) so toddlers explore volume, posting, and 'all gone' without fighting over one.",
    homeTip: "An empty sturdy wipes box stuffed with clean tied-together scarves makes an instant 'pull-and-stuff' toy for babies and early walkers.",
    sendAdaptation: "Enlarge slots generously so items drop effortlessly at first, then offer high-contrast rim tape around the hole to highlight where to aim.",
    safetyNote: "CRITICAL choke check: every posted lid, ring, or ball must be much larger than a standard 3.5cm choke-test cylinder. Never use standard plastic bottle caps or coin-sized items with under-3s.",
    whyItMatters: "Explores object permanence ('still there even when hidden!'), spatial rotation, containment schema, and pure calm repetition.",
  },
  {
    id: "bake-weigh-muffin-tin",
    title: "Bake, Weigh & Count Muffin Tin",
    summary: "Real scooping, levelling, and counting with kitchen scales and muffin cases brings maths alive.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Understanding the World", "Physical Development"],
    category: "Thinking & Early Maths",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "20–30 mins",
    prepEffort: "Planned setup",
    messLevel: "Messy",
    environment: "Indoor",
    materials: ["6- or 12-hole muffin tin & paper cases", "Mixing bowl, wooden spoon, tablespoons", "Simple recipe ingredients (e.g. banana oat muffins or fairy cakes)", "Balance scales or simple measuring cups"],
    steps: [
      "Count out one paper case into each hollow of the muffin tin (great one-to-one correspondence!).",
      "Use cup scoops or balance scales so children physically feel heavy vs light and full vs empty.",
      "Let everyone take turns counting 1, 2, 3 big stirs while observing the mixture transform from dry powder to smooth batter.",
      "Set a kitchen timer together and talk about how long it takes to bake and cool.",
    ],
    prompts: ["We need one case for every hole — any empty ones left?", "Which is heavier: the big apple or the flour spoon?", "What changed when we stirred the milk in?"],
    settingTip: "Check the setting allergy sheet strictly before baking — oat/banana/dairy-free recipes let the entire room safely cook and eat together.",
    homeTip: "Even a dry non-baking version with oats, spoons, and silicone muffin cases at the table gives huge scooping joy when you don't have time to heat the oven.",
    sendAdaptation: "Use pre-measured visual picture recipe cards (1 picture = 1 scoop!) so children follow steps independently with pride.",
    safetyNote: "Keep hot ovens, trays, raw egg residue, and sharp beaters strictly supervised away from children; check all food allergies.",
    whyItMatters: "Unlocks real-life capacity, weight, counting, sequencing, and irreversible changes in a delicious, memorable way.",
  },
  {
    id: "nature-five-frames-subitising",
    title: "Nature Treasure Five-Frames & Subitising",
    summary: "Collecting conkers, pebbles, or acorns into an egg-box five-frame builds instant number sense.",
    context: "setting",
    ageBands: ["age3plus"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Understanding the World", "Physical Development"],
    category: "Outdoor & Nature",
    coetl: ["Creating and thinking critically", "Playing and exploring"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Outdoor",
    materials: ["Empty egg carton cut to 5 cups (or 5-frame chalked on paving slabs)", "Natural treasures: large smooth pebbles, pine cones, leaves, shells, or conkers"],
    steps: [
      "Hunt outdoors together for 5 matching natural objects and pop one into each cup of the egg-box frame.",
      "Look together and practise 'fast eyes' (subitising): 'Ooh, 3 pebbles and 2 empty spaces!'",
      "Swap 2 pebbles for 2 leaves so children physically see that 3 + 2 still makes 5.",
      "Mix up the order in the frame and ask: 'Did the number change, or is it still 5?'",
    ],
    prompts: ["How many can you spot with your fast eyes — without counting one by one?", "How many more do we need to fill the whole box?", "Two here and three there — always five!"],
    settingTip: "Egg-box five-frames fit right into continuous provision baskets outdoors — progress to full ten-frames for confident 4-year-olds.",
    homeTip: "Snip off the extra cup of a 6-egg box and take it on a park walk to fill with five special acorns, feathers, or blossom petals.",
    sendAdaptation: "Tape a bright contrasting base inside each hollow and use chunky easy-grasp shells or painted wooden discs.",
    safetyNote: "Remember conkers, small stones, and acorns are choking hazards for under-3s — supervise closely and use palm-sized stones or pine cones with mixed ages.",
    whyItMatters: "Develops subitising (recognising quantities 1–5 at a glance) and number-bond composition (3 and 2 make 5) — core EYFS 2026 early maths.",
  },
  {
    id: "setting-table-one-to-one",
    title: "Setting the Table (One-to-One Matching)",
    summary: "Giving each chair, friend, or teddy exactly one plate, cup, and napkin.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Personal, Social and Emotional Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Creating and thinking critically"],
    duration: "5–10 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Unbreakable plates, cups, spoons, and napkins", "Option: laminated paper placemat showing outline of plate/cup/fork"],
    steps: [
      "Count the empty chairs or teddy guests together first: '1, 2, 3, 4 friends eating today.'",
      "Ask the child to fetch 'just enough' plates — one for each seat.",
      "Repeat for cups and spoons, noticing if there are too many or not enough.",
      "Match utensils onto a simple drawn placemat outline so they spot left vs right naturally.",
    ],
    prompts: ["We have 4 chairs — how many cups do we need?", "Uh-oh, teddy doesn't have a spoon yet! How many more?", "You matched every single plate!"],
    settingTip: "Assigning two rotating 'Table Helpers' before lunch fosters enormous responsibility and calm settling before food arrives.",
    homeTip: "Invite your child to carry the napkins and plastic cups to the dinner table every night — a daily 2-minute maths ritual.",
    sendAdaptation: "Place a high-contrast placemat showing exact outlines of where plate, cup, and spoon go so visual matching succeeds effortlessly.",
    safetyNote: "Use sturdy plastic/bamboo/melamine tableware — keep heavy glass and sharp cutlery strictly out of reach.",
    whyItMatters: "One-to-one correspondence (one object matches one person/count) is the vital bridge between reciting numbers and truly counting.",
  },
  {
    id: "pattern-kebabs-threading",
    title: "Repeating Pattern Kebabs & Threading",
    summary: "Making simple AB / ABC repeating patterns by threading beads onto pipe cleaners or soft fruit onto sticks.",
    context: "both",
    ageBands: ["age3plus"],
    eyfsArea: "Mathematics",
    secondaryAreas: ["Physical Development", "Expressive Arts and Design"],
    category: "Movement & Motor",
    coetl: ["Creating and thinking critically", "Active learning"],
    duration: "10–15 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Chenille pipe cleaners (ends tucked safely!) or thick shoelace with taped tip", "Large chunky wooden beads, painted rigatoni pasta, or cut soft fruit pieces", "Optional simple pattern strip card"],
    steps: [
      "Start a simple two-colour alternating pattern together: red, yellow, red, yellow…",
      "Say the pattern out loud in a sing-song rhythm to help children hear the repeat.",
      "Pause and ask: 'What comes next?' Let them hunt for the right colour and thread it on.",
      "Older 3–4s love inventing their own tricky ABC pattern (leaf, bead, pasta, leaf…) for an adult to continue!",
    ],
    prompts: ["Red, blue, red, blue… what's hiding next?", "Let's read your pattern out loud like a song!", "Can you spot the sneaky mistake I made?"],
    settingTip: "Stiff pipe cleaners or wooden dowels fixed into a ball of playdough are much easier for beginners than floppy string.",
    homeTip: "Thread dry hoop cereal or large rigatoni pasta onto a clean shoelace (knotted tightly at the bottom) — instant travel necklace!",
    sendAdaptation: "Offer jumbo wooden beads with wide holes and use only two bold, sharply contrasting colours to make the repeating rule crystal clear.",
    safetyNote: "Tuck in sharp wire ends of pipe cleaners; supervise closely so beads/pasta are never mouthed by younger children (avoid sharp wooden skewers under 3).",
    whyItMatters: "Builds algebraic thinking (spotting, predicting, and creating repeating rules) alongside bilateral pincer precision.",
  },

  // --- UNDERSTANDING THE WORLD (7) ---
  {
    id: "ice-rescue-melting-science",
    title: "Ice Rescue & Melting Science",
    summary: "Freezing toy animals inside shallow tubs of ice for curious warm-water rescue experiments.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Physical Development", "Communication and Language"],
    category: "Sensory & Messy Play",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "15–25 mins",
    prepEffort: "Planned setup",
    messLevel: "Low mess",
    environment: "Either",
    materials: ["Plastic animals/dinosaurs frozen overnight in a takeaway tub or yoghurt pot", "Shallow tray or towel", "Bowls of lukewarm water, droppers/pipettes, teaspoons, optional small pinch of salt"],
    steps: [
      "Pop the frozen ice block out into a shallow tray and invite children to touch it gently ('Cold! Slippery!').",
      "Wonder aloud how we could free the trapped polar bear or penguin.",
      "Offer lukewarm water, spoons, and droppers — watch tunnels melt and hear tiny cracks!",
      "Talk about how water started liquid, froze solid in the freezer, and melts back to liquid again.",
    ],
    prompts: ["I wonder what makes the ice melt faster — our warm hands or lukewarm water?", "Listen closely — can you hear it crackle?", "Where did all the ice go?"],
    settingTip: "Leave a small towel under the tray and let children wear thin waterproof gloves if their hands feel too cold — keeps curiosity going longer!",
    homeTip: "Pop two Lego figures or flowers into an old butter tub with water overnight and rescue them inside the kitchen sink or bath next afternoon.",
    sendAdaptation: "Offer warm water and long-handled basters/spoons so cold-sensitive children participate warmly without having to grip bare ice.",
    safetyNote: "Use strictly lukewarm water (never hot!) and check frozen toys are too large to be choking hazards; supervise closely around trays of water.",
    whyItMatters: "Introduces early science concepts (states of matter, melting, cause and effect, prediction) and rich sensory vocabulary.",
  },
  {
    id: "mud-kitchen-potion-lab",
    title: "Mud Kitchen & Herb Potion Lab",
    summary: "Mixing soil, rainwater, flower petals, and fresh herbs with real metal whisks and saucepans.",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Expressive Arts and Design", "Communication and Language", "Mathematics"],
    category: "Sensory & Messy Play",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "20–40 mins",
    prepEffort: "Planned setup",
    messLevel: "Messy",
    environment: "Outdoor",
    materials: ["Real metal saucepans, whisks, ladles, sieves, muffin tins", "Safe clean soil/compost (peat-free, toddler-safe)", "Water jug, rosemary/mint sprigs, daisy petals, leaves", "Waterproofs & wellies"],
    steps: [
      "Stock the kitchen area with genuine kitchenware (charity-shop pots cling and clang wonderfully!).",
      "Offer baskets of snipped mint, rosemary, lavender, and safe petals beside a jug of clean tap water.",
      "Stand back and let children stir soups, sieve gritty pebbles, scoop pies, and invent magical 'potions'.",
      "Introduce rich measuring and descriptive language as they serve up their creations.",
    ],
    prompts: ["Smell that minty stew — what else does your potion need?", "Does the water run through the sieve or stay inside the pot?", "Waiter, could I order two muddy cupcakes please?"],
    settingTip: "Place a low wash-hands bucket with warm soapy water and a nail brush right next to the exit so messy outdoor play stays stress-free!",
    homeTip: "No mud kitchen? A washing-up bowl with soil, dandelions, two spoons, and a cup of water on the back step or balcony gives identical wonder.",
    sendAdaptation: "Set one tray at standing/wheelchair height, and keep a dry sand/herb scooping bowl alongside for children reluctant to touch wet mud.",
    safetyNote: "Use clean, bagged horticultural-safe peat-free topsoil/compost (never animal-fouled garden soil), cover open cuts on hands, and remind children potions are for pretend tasting only — wash hands thoroughly afterwards.",
    whyItMatters: "Sparks imaginative collaboration, scientific mixing/sieving, sensory tolerance, connection to nature, and joyful outdoor stamina.",
  },
  {
    id: "cress-heads-seed-planting",
    title: "Windowsill Cress Heads & Seed Planting",
    summary: "Fast-growing cress or runner beans in recycled pots let children watch roots and shoots unfold daily.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Personal, Social and Emotional Development", "Communication and Language"],
    category: "Outdoor & Nature",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "10 mins setup + 2 mins daily",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["Clean yoghurt pots or eggshell halves", "Damp cotton wool balls", "Fast-germinating cress seeds (sprout in 3–5 days!)", "Marker pens/face stickers to draw a funny face", "Mini spray bottle or teaspoon"],
    steps: [
      "Decorate the yoghurt pot with silly eyes and a smile so the cress becomes 'green hair'.",
      "Tuck damp cotton wool firmly inside the pot and let children sprinkle cress seeds on top.",
      "Place on a sunny windowsill and mist gently each morning — notice tiny roots, stems, and green leaves popping up!",
      "After a week, snip the 'hair' together with child-safe scissors to sprinkle over egg/cheese sandwiches (allergy checked!).",
    ],
    prompts: ["What do our tiny seeds need to wake up and grow?", "Look with the magnifying glass — how tall is the hair today?", "Time for a haircut — snip, snip!"],
    settingTip: "Take one quick photo a day and line up 5 printed pictures beside the pot so children clearly see the magical timeline of growth.",
    homeTip: "Broad beans or runner beans tucked inside a clear jar against wet kitchen towel let children see roots growing *down* and shoots climbing *up*!",
    sendAdaptation: "Use larger easy-grasp sunflower or broad bean seeds alongside cress if tiny seeds are fiddly for small fingers.",
    safetyNote: "Check egg allergies before using eggshells (use yoghurt pots by default) and avoid treated/dyed decorative seeds — buy food-grade sprouting cress.",
    whyItMatters: "Teaches patience, daily caring responsibility, plant lifecycles, and curiosity about where real food comes from.",
  },
  {
    id: "bathtime-sink-or-float",
    title: "Bath-Time Sink or Float Science Lab",
    summary: "Testing whether everyday safe objects sink to the bottom or bob on top during warm bath play.",
    context: "home",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Communication and Language", "Mathematics"],
    category: "Sensory & Messy Play",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "10–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Warm bath or shallow washing-up bowl", "5–6 safe waterproof items: natural sponge, cork, wooden brick, metal spoon, empty plastic pot, heavy pebble"],
    steps: [
      "Hold up one object at a time before dropping it gently into the water.",
      "Ask 2–4s to predict first: 'Will this metal spoon sink down or float on top?'",
      "Drop it together and watch — splash, bob, or plop straight to the bottom!",
      "Try filling a floating empty plastic pot with water slowly to watch it turn from floater to sinker!",
    ],
    prompts: ["Splash — down to the bottom like a submarine!", "Whoa! Push the sponge under and see it pop right back up.", "Is the big wood heavy or light? What happened when we added water?"],
    settingTip: "Add two simple laminated sorting mats beside the water tray ('Sink' arrow down / 'Float' arrow up) so preschoolers record their discoveries.",
    homeTip: "Zero extra mess and no extra planning — turns nightly bath time into hands-on physics right before pyjamas!",
    sendAdaptation: "Offer long-handled kitchen slotted spoons to scoop sinking objects back up for children who prefer dry fingers or extra reach.",
    safetyNote: "EYFS safety rule: NEVER leave a baby or young child unattended near bath water or water trays for even a single second. Use large non-choking objects.",
    whyItMatters: "Builds scientific prediction, observation, testing hypotheses, and early concepts of density, weight, and buoyancy.",
  },
  {
    id: "minibeast-safari-hotel",
    title: "Minibeast Safari & Gentle Bug Hotel",
    summary: "Exploring under damp logs with magnifying glasses while practising gentle care for living habitats.",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Personal, Social and Emotional Development", "Communication and Language"],
    category: "Outdoor & Nature",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "15–25 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Outdoor",
    materials: ["Child-safe plastic magnifying glasses", "Simple laminated UK minibeast spotter sheet (woodlouse, snail, ladybird, earthworm, bee)", "Twigs, dry leaves & flowerpots to build a cosy corner"],
    steps: [
      "Talk briefly about being 'gentle nature detectives' — whisper voices, looking eyes, gentle fingers.",
      "Carefully lift a log or flower pot together and peek at who likes hiding in cool, dark, damp places.",
      "Count legs, notice curly snail shells, and check against the spotter card.",
      "Always gently lower the log right back over their home, then wash hands together indoors.",
    ],
    prompts: ["Count the wiggly legs — more than two?", "Why do woodlice love living under the damp dark bark?", "Carefully tuck their roof back down so they stay safe."],
    settingTip: "Stack spare untreated pallets, bamboo canes, and pinecones in a quiet shady corner to create a lasting bug hotel children revisit across every season.",
    homeTip: "Flip over a single damp flowerpot in the back garden or park after rain — worms and woodlice are guaranteed free entertainment.",
    sendAdaptation: "Pair real peering with large plastic bug models and simple counting/colour matching cards for children cautious around live insects.",
    safetyNote: "Teach look-don't-squeeze rules (never disturb bees/wasps!), check for stinging nettles/thorns before lifting logs, and ALWAYS wash hands thoroughly with soap after soil contact.",
    whyItMatters: "Cultivates respect for living creatures, habitats, counting legs/patterns, and lifelong curiosity about UK natural science.",
  },
  {
    id: "real-life-sweeping-square",
    title: "Sweeping & Dustpan Target Square",
    summary: "Using a child-sized brush to sweep pom-poms or cereal into a taped square on the floor.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Physical Development", "Personal, Social and Emotional Development"],
    category: "Practical Life & Independence",
    coetl: ["Active learning", "Playing and exploring"],
    duration: "5–10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Child-sized hand brush & dustpan (or small broom)", "Masking tape square stuck to the floor", "Large pom-poms, dry corks, or safe large oat hoops/pasta"],
    steps: [
      "Stick a simple square outline on the floor with masking tape (about 25cm wide).",
      "Scatter a handful of soft pom-poms or dry cereal around the square.",
      "Model sweeping them gently *inside* the square first — that clear visual target makes sweeping click immediately!",
      "Hold the dustpan flat against the floor together and sweep the pile neatly inside to tip into a bowl or bin.",
    ],
    prompts: ["Can you corral all the fluffy balls into the tape garage?", "Hold the pan flat on the floor — sweep, sweep, hop in!", "Not one left behind!"],
    settingTip: "Mount a low Velcro hook right beside the sand/craft zone so children naturally sweep up real sand spills independently.",
    homeTip: "Kids genuinely adore helping sweep toast crumbs after breakfast — start with a tiny cheap dustpan set just their size.",
    sendAdaptation: "Start with a sweeping brush alone into a bright taped square (removing the tricky two-hand dustpan balance step until confident).",
    safetyNote: "Remove masking tape cleanly once lifting so it doesn't become a trip or peel hazard on carpets.",
    whyItMatters: "Builds purposeful contribution to family/room care, visual targeting, crossing the midline, and two-handed coordination.",
  },
  {
    id: "family-photo-map-gallery",
    title: "Family Photo Gallery & Community Helpers",
    summary: "A low wall or fridge gallery celebrating familiar faces, homes, and the people who help us.",
    context: "home",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Understanding the World",
    secondaryAreas: ["Personal, Social and Emotional Development", "Communication and Language"],
    category: "Early Language & Stories",
    coetl: ["Playing and exploring"],
    duration: "5–10 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Laminated or sleeved photos of family, pets, favourite park, nursery key person, local library", "Fridge magnets, ribbon display, or cheap photo album"],
    steps: [
      "Place photos low at baby crawling or toddler standing height.",
      "Visit the gallery daily together, waving hello to family members and naming who lives near or far.",
      "Share simple stories about grandparents, home traditions, celebrations, and nursery key people.",
      "Add one photo of community helpers you met recently (postman, baker, bin lorry crew, GP).",
    ],
    prompts: ["There's Granny's house! Do we walk or take the train to visit?", "Wave hello to your key person ready for nursery tomorrow!", "How does the friendly postman help our street?"],
    settingTip: "Every nursery room shines with a low 'Our Families Wall' reflecting diverse cultures, languages, and family structures so every child instantly sees they belong.",
    homeTip: "Slip photos inside clear wipe-clean freezer bags taped safely to a low cupboard or stitched into a £2 mini photo album they carry around.",
    sendAdaptation: "Use simple clear captions in the family's home language and include nursery photos to gently preview drop-off routines for anxious transitions.",
    safetyNote: "Securely laminate or encase edges — avoid small loose fridge magnets anywhere near under-3s (magnet ingestion hazard!).",
    whyItMatters: "Strengthens identity, sense of belonging, talking about past/future events, and understanding families and communities.",
  },

  // --- EXPRESSIVE ARTS & DESIGN (6) ---
  {
    id: "cardboard-box-den-town",
    title: "Cardboard Box Den & Small-World Town",
    summary: "Turning delivery boxes into buses, shops, pirate ships, or cosy hideaways with tape and imagination.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Communication and Language", "Physical Development"],
    category: "Creative & Imaginative",
    coetl: ["Creating and thinking critically", "Playing and exploring"],
    duration: "20–45 mins",
    prepEffort: "Quick setup",
    messLevel: "Low mess",
    environment: "Indoor",
    materials: ["1 large empty delivery box (staples removed!)", "Easy-tear masking tape & chunky felt-tips/crayons", "Optional blanket/cushion inside or toy cars/animals"],
    steps: [
      "Check and remove all metal staples and packing tape strips first.",
      "Set the box down openly beside masking tape and chunky pens — don't tell them what it *must* be!",
      "Ask open questions: 'Does this look like a sleepy cave, a rocket, or a bus to the beach?'",
      "Draw doors, wheels, buttons, or chalk road tracks together — let their story steer the building.",
    ],
    prompts: ["Where are we driving your big box bus today?", "Do we need a secret ticket window here?", "Should we line a blanket inside so it feels cosy?"],
    settingTip: "Classic loose-parts magic! Pair big boxes with plain wooden blocks, milk crates, and old keyboards for deep, sustained child-led role play.",
    homeTip: "Next time an online delivery arrives, wait 2 days before flattening the box — often toddlers play longer with the box than whatever came inside!",
    sendAdaptation: "Offer a calm enclosed reading nook box lined with cushions for sensory-seeking children who love a quiet snug retreat.",
    safetyNote: "Remove every sharp metal staple, plastic strap, and bubble-wrap choking risk before handing boxes over; cut any viewing windows with rounded edges.",
    whyItMatters: "Pure divergent thinking: one plain object becomes anything the child imagines, growing storytelling, negotiation, and spatial engineering.",
  },
  {
    id: "natural-paintbrushes-leaf-print",
    title: "Natural Paintbrushes & Leaf Texture Printing",
    summary: "Bundling rosemary, grass, or twigs onto clothes pegs to make wonderfully textured botanical prints.",
    context: "both",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Understanding the World", "Physical Development"],
    category: "Creative & Imaginative",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "15–20 mins",
    prepEffort: "Quick setup",
    messLevel: "Messy",
    environment: "Either",
    materials: ["Fallen leaves, twigs, grass heads, or safe herbs (rosemary, mint)", "Wooden clothes pegs or small elastic bands", "Large scrap paper or flattened cereal box", "Washable child-safe paint (or mud!) on shallow tray"],
    steps: [
      "Gather 3–4 fallen leaves, soft pine needles, or herb sprigs on a walk together.",
      "Clip each sprig tightly inside a clothes peg — instant homemade botanical paintbrush!",
      "Dip gently into paint and dab, stamp, drag, and roll to notice every different mark.",
      "Try pressing the veiny back of a flat leaf onto paper for gorgeous surprise leaf-printing.",
    ],
    prompts: ["Look at the tickly lines the rosemary made — different from the big leaf!", "What happens if we stamp hard vs drag softly?", "Which leaf smells yummy while you paint?"],
    settingTip: "Focus on the *process* rather than copying a preset template — every child's sheet will look wonderfully unique and expressive!",
    homeTip: "Use clean flattened cereal boxes opened inside-out instead of buying expensive paper — sturdy and eco-friendly.",
    sendAdaptation: "Clip twigs onto thick foam-wrapped pegs or chunky rubber bands around fat short sticks for easy whole-palm grasp.",
    safetyNote: "Use strictly non-toxic washable paint and verified non-toxic garden leaves/herbs (avoid yew, ivy, laurel, daffodil, or foxglove).",
    whyItMatters: "Explores colour mixing, cause-and-effect mark-making, natural textures, and creative freedom with zero 'right or wrong' outcome.",
  },
  {
    id: "oobleck-gloop-sensory-tray",
    title: "Oobleck (Cornflour Gloop) Sensory Tray",
    summary: "Cornflour and water create a mesmerising mixture that feels solid when squeezed and melts like liquid.",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Understanding the World", "Communication and Language"],
    category: "Sensory & Messy Play",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "15–30 mins",
    prepEffort: "Quick setup",
    messLevel: "Messy",
    environment: "Either",
    materials: ["2 cups cornflour", "1 cup cold water (add slowly!)", "Optional drop of child-safe food colouring or cocoa powder", "Shallow tray, spoons, plastic scoops"],
    steps: [
      "Pour cornflour into a shallow tray and slowly drizzle in cold water while mixing gently with fingers.",
      "Stop right when a quick tap feels firm, yet resting fingers slowly sink right through!",
      "Let children scoop, poke, roll temporary balls, and watch them melt back into ribbons across their hands.",
      "For easy clean-up: let dried dust sweep straight up before wiping with warm water!",
    ],
    prompts: ["Tap it quick — hard like a rock! Now stop… where did it sink?", "Ooh, it's dripping off your fingers like a waterfall!", "How does it feel? Sticky? Silky? Cold?"],
    settingTip: "Add cocoa powder for yummy scent or tiny plastic sea creatures — NEVER pour excess gloop straight down the sink (bin it so pipes don't block!).",
    homeTip: "Play on an outdoor tray or spread an old towel under a baking tray on the kitchen floor — dried cornflour simply vacuums away.",
    sendAdaptation: "Offer wooden spoons, silicone spatulas, or place a small batch inside a sealed zip-lock bag so touch-sensitive children still feel the weird texture safely.",
    safetyNote: "Cornflour gloop is gluten-free and taste-safe, though discourage eating spoonfuls; check food-colouring allergies and supervise seated play.",
    whyItMatters: "Unforgettable sensory awe, scientific curiosity (non-Newtonian fluid), rich vocabulary, and calm grounding regulation.",
  },
  {
    id: "torch-shadow-puppets",
    title: "Torch Shadow Puppets & Bedtime Theatre",
    summary: "Casting dancing hand shapes, card cut-outs, or kitchen colander 'stars' across a dim bedroom wall.",
    context: "home",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Communication and Language", "Understanding the World"],
    category: "Creative & Imaginative",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "10–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Torch (or gentle low-beam phone torch)", "Clear wall or white sheet", "Hands, colander, whisk, or taped card animal silhouettes on sticks"],
    steps: [
      "Dim the room slightly and shine the torch steadily onto a blank wall or ceiling.",
      "Hold a hand or kitchen colander between the light and the wall — watch stars and giant fingers dance!",
      "Experiment moving the toy *closer* to the torch (giant monster!) vs *closer* to the wall (tiny mouse!).",
      "Make up a calm 2-minute goodnight story before switching off the light for sleep.",
    ],
    prompts: ["Watch my bunny grow as big as a giant!", "Where did the shadow hide when I turned the torch off?", "Look at the polka-dot stars from the colander!"],
    settingTip: "Turn a corner tent or under-table den with dark sheets into a daytime light-and-shadow provocation with translucent coloured scarves.",
    homeTip: "A cosy, calming screen-free wind-down that replaces bedtime tablet scrolling and helps toddlers who feel nervous about dark shadows feel *in charge* of them!",
    sendAdaptation: "Fascinating high-contrast visual play for children with visual needs; keep rooms softly lit rather than pitch black if darkness feels worrying.",
    safetyNote: "Teach children never to shine torch beams directly into anyone's eyes; use secure battery-screwed torches (button-cell safety!).",
    whyItMatters: "Explores light/dark science, size scaling, storytelling creativity, and gently demystifies shadows at bedtime.",
  },
  {
    id: "ribbon-scarf-movement",
    title: "Ribbon & Scarf Music Movement",
    summary: "Dancing with lightweight organza scarves to fast, slow, quiet, and soaring melodies.",
    context: "both",
    ageBands: ["under2", "age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Physical Development", "Communication and Language"],
    category: "Movement & Motor",
    coetl: ["Playing and exploring", "Active learning"],
    duration: "5–15 mins",
    prepEffort: "No prep",
    messLevel: "No mess",
    environment: "Either",
    materials: ["Lightweight colourful chiffon/organza scarves or tea towels", "Varied music (classical, upbeat pop, soft lullaby, drums)"],
    steps: [
      "Give each child one light floaty scarf to peek through (instant peek-a-boo joy for babies!).",
      "Play contrasting music: slow soaring swells (wave high like clouds!), bouncy drums (march & shake!), quiet tiptoe strings.",
      "Play joyful 'Musical Freeze' — hold scarves still like statues when the music pauses!",
      "Toss scarves up high and watch them float gently down to catch on heads, noses, or shoulders.",
    ],
    prompts: ["Wave up high… swoop down low to the carpet!", "Freeze like a butterfly!", "Can you catch the floating scarf on your knee?"],
    settingTip: "Wonderfully inclusive full-room energiser or rainy-day rhythm break — scarves invite even shy toddlers to express joy without needing words.",
    homeTip: "No play scarves? Clean soft muslins, pillowcases, or bright silk neckties work brilliantly.",
    sendAdaptation: "Tied softly onto a gentle scrunchie wristlet for children who struggle to grip fabric, or let seated dancers create huge swoops from their chair.",
    safetyNote: "EYFS safety rule: always supervise scarf/ribbon play closely — never tie fabric around necks and put away loose ribbons when finished.",
    whyItMatters: "Develops rhythm, expressive body movement, listening to tempo/dynamics, self-regulation ('freeze!'), and huge joyful arm mobility.",
  },
  {
    id: "pretend-cafe-corner-shop",
    title: "Pretend Café & Corner Shop Role Play",
    summary: "Setting up a bustling café with real menus, mark-making order pads, purses, and pretend pennies.",
    context: "setting",
    ageBands: ["age2", "age3plus"],
    eyfsArea: "Expressive Arts and Design",
    secondaryAreas: ["Mathematics", "Literacy", "Communication and Language"],
    category: "Creative & Imaginative",
    coetl: ["Playing and exploring", "Creating and thinking critically"],
    duration: "20–40 mins",
    prepEffort: "Quick setup",
    messLevel: "No mess",
    environment: "Indoor",
    materials: ["Small table & 2 chairs", "Clean recycled teapots, plastic mugs, menu cards, wooden food", "Notepads + pencils for 'orders'", "Purses, large pretend coins/buttons, old unplugged card machine or cardboard box till"],
    steps: [
      "Put up a chalkboard 'OPEN / CLOSED' sign and let children invent today's café name and special dish.",
      "Model simple café phrases: 'Hello, welcome in! What would you like today?'",
      "Encourage 'scribbling' orders on little pads — early marks become meaningful writing!",
      "Swap roles: chef, waiter, customer, and cleaner wiping down the table afterwards.",
    ],
    prompts: ["That will be three pennies please — let's count together!", "Write down my order so the chef remembers!", "Would you like warm tea or bumpy berry juice?"],
    settingTip: "Add authentic touches from children's real communities — e.g. chapati pans, chopsticks, takeaway bags, bilingual menus — to honour every family's home life!",
    homeTip: "A blanket on the living room carpet, two real mugs, and a scrap notepad transforms a Sunday morning into a hilarious toddler café.",
    sendAdaptation: "Print clear visual picture menus (apple, toast, milk, cake) so non-verbal or EAL children place orders confidently by pointing.",
    safetyNote: "Use large chunky pretend coins/wooden discs only — NEVER real small 1p/5p coins anywhere near under-3s.",
    whyItMatters: "Weaves together real-life literacy, counting/money, turn-taking, empathy, negotiation, and rich imaginative storytelling.",
  },
];

// ============================================================================
// SMALL INLINE SVG ICONS (Zero external icon-library dependency)
// ============================================================================
function IconSearch({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function IconBookmark({ filled = false, className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
    </svg>
  );
}

function IconSparkle({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z" />
    </svg>
  );
}

function IconPrint({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

function IconCopy({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconClose({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function IconClock({ className = "w-3.5 h-3.5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconAlert({ className = "w-3.5 h-3.5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function IconCheck({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ============================================================================
// HELPERS
// ============================================================================
function loadSavedIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SAVED);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatContextBadge(context) {
  if (context === "home") return { label: "At home", cls: "bg-amber-100 text-amber-950 border-amber-200" };
  if (context === "setting") return { label: "In setting", cls: "bg-emerald-100 text-emerald-950 border-emerald-200" };
  return { label: "Setting & home", cls: "bg-stone-100 text-stone-800 border-stone-200" };
}

function buildParentShareText(activity, childName) {
  const greeting = childName ? `Try this with ${childName}!` : "Idea to try at home:";
  const mats = activity.materials.join(", ");
  const stepsText = activity.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
  const lines = [
    `${greeting} ${activity.title}`,
    `${activity.summary}`,
    "",
    `You'll need: ${mats}`,
    `Time: ${activity.duration} · Mess: ${activity.messLevel}`,
    "",
    "How to do it:",
    stepsText,
    "",
    `At-home tip: ${activity.homeTip}`,
  ];
  if (activity.safetyNote) {
    lines.push("", `Safety reminder: ${activity.safetyNote}`);
  }
  return lines.join("\n");
}

function copyTextSafely(text) {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
  } catch {
    // fall through to legacy textarea copy
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "absolute";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return Promise.resolve(Boolean(ok));
  } catch {
    return Promise.resolve(false);
  }
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function SuggestedActivities({
  defaultContext = "all",     // "all" | "setting" | "home"
  defaultAgeBand = "all",     // "all" | "under2" | "age2" | "age3plus"
  lockContext = false,        // Set true when embedded in Parent Portal to keep view focused on home
  childName = "",             // Optional: personalises sharing message
  embedded = false,           // Set true inside an existing App.jsx shell to drop outer min-h-screen bg
  onShareToParent = null,     // Optional hook for tomorrow's placement review (e.g. Family Messages)
  onStartObservation = null,  // Optional hook for tomorrow's placement review (e.g. ITMP observation)
}) {
  const [contextFilter, setContextFilter] = useState(defaultContext);
  const [ageFilter, setAgeFilter] = useState(defaultAgeBand);
  const [areaFilter, setAreaFilter] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [messFilter, setMessFilter] = useState("all");
  const [prepFilter, setPrepFilter] = useState("all");
  const [envFilter, setEnvFilter] = useState("all");
  const [onlySaved, setOnlySaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  const [savedIds, setSavedIds] = useState(() => loadSavedIds());
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [checkedMaterials, setCheckedMaterials] = useState({});
  const [feedbackBanner, setFeedbackBanner] = useState("");

  // Persist saved favourites safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota or privacy-mode errors
    }
  }, [savedIds]);

  // Reset checklist and copy banner when opening a new activity modal
  useEffect(() => {
    setCheckedMaterials({});
    setFeedbackBanner("");
  }, [selectedActivity?.id]);

  // Support Escape key to close the activity guide modal cleanly
  useEffect(() => {
    if (!selectedActivity) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedActivity(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedActivity]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Counts for top context toggle tabs
  const countsByContext = useMemo(() => {
    const setting = SUGGESTED_ACTIVITIES.filter((a) => a.context === "setting" || a.context === "both").length;
    const home = SUGGESTED_ACTIVITIES.filter((a) => a.context === "home" || a.context === "both").length;
    return { all: SUGGESTED_ACTIVITIES.length, setting, home };
  }, []);

  // Filtered activity results
  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUGGESTED_ACTIVITIES.filter((act) => {
      if (contextFilter === "setting" && act.context === "home") return false;
      if (contextFilter === "home" && act.context === "setting") return false;
      if (ageFilter !== "all" && !act.ageBands.includes(ageFilter)) return false;
      if (areaFilter !== "all" && act.eyfsArea !== areaFilter && !act.secondaryAreas.includes(areaFilter)) {
        return false;
      }
      if (collectionFilter !== "all" && act.category !== collectionFilter) return false;
      if (messFilter !== "all" && act.messLevel !== messFilter) return false;
      if (prepFilter !== "all" && act.prepEffort !== prepFilter) return false;
      if (envFilter !== "all" && act.environment !== envFilter && act.environment !== "Either") return false;
      if (onlySaved && !savedIds.includes(act.id)) return false;

      if (q) {
        const haystack = [
          act.title,
          act.summary,
          act.eyfsArea,
          ...(act.secondaryAreas || []),
          act.category,
          ...(act.coetl || []),
          ...(act.materials || []),
          act.settingTip,
          act.homeTip,
          act.whyItMatters,
          act.messLevel,
          act.prepEffort,
          act.environment,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    contextFilter,
    ageFilter,
    areaFilter,
    collectionFilter,
    messFilter,
    prepFilter,
    envFilter,
    onlySaved,
    savedIds,
    searchQuery,
  ]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(12);
  }, [
    contextFilter,
    ageFilter,
    areaFilter,
    collectionFilter,
    messFilter,
    prepFilter,
    envFilter,
    onlySaved,
    searchQuery,
  ]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      ageFilter !== "all" ||
      areaFilter !== "all" ||
      collectionFilter !== "all" ||
      messFilter !== "all" ||
      prepFilter !== "all" ||
      envFilter !== "all" ||
      onlySaved ||
      (!lockContext && contextFilter !== "all")
  );

  const secondaryFilterCount = [
    areaFilter !== "all",
    messFilter !== "all",
    prepFilter !== "all",
    envFilter !== "all",
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearchQuery("");
    setAgeFilter("all");
    setAreaFilter("all");
    setCollectionFilter("all");
    setMessFilter("all");
    setPrepFilter("all");
    setEnvFilter("all");
    setOnlySaved(false);
    if (!lockContext) setContextFilter("all");
  };

  const handleSurpriseMe = () => {
    const pool = filteredActivities.length > 0 ? filteredActivities : SUGGESTED_ACTIVITIES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setSelectedActivity(pick);
  };

  const handleCopyForParent = async (activity) => {
    const text = buildParentShareText(activity, childName);
    const ok = await copyTextSafely(text);
    setFeedbackBanner(
      ok
        ? "Copied friendly parent guide to your clipboard — ready to paste!"
        : "Could not access clipboard automatically — use Print / Save PDF instead."
    );
    setTimeout(() => setFeedbackBanner(""), 4500);
  };

  const spotlightActivity = useMemo(
    () => SUGGESTED_ACTIVITIES.find((a) => a.id === "coat-flip") || SUGGESTED_ACTIVITIES[0],
    []
  );

  const displayedActivities = filteredActivities.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredActivities.length - displayedActivities.length);

  const containerClass = embedded
    ? "w-full space-y-5 font-sans text-stone-900"
    : "min-h-screen bg-[#F5F4F0] text-stone-900 font-sans py-6 px-4 sm:px-6";

  const innerClass = embedded ? "space-y-5" : "max-w-6xl mx-auto space-y-5";

  return (
    <div className={containerClass}>
      {/* Print styles: cleanly prints only the open activity guide card (ready to laminate!) */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #apcare-activity-print-card,
          #apcare-activity-print-card * {
            visibility: visible !important;
          }
          #apcare-activity-print-card {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            padding: 16px !important;
          }
          .print-hide { display: none !important; }
        }
      `}</style>

      <div className={innerClass}>
        {/* HEADER CARD */}
        <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B5D44]">
                  EYFS 2026 &amp; Practical Life
                </span>
                <span className="text-xs text-stone-500">
                  {SUGGESTED_ACTIVITIES.length} ideas · Screen-free play &amp; independence
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-900">
                Suggested Activities &amp; Ideas Library
              </h1>
              <p className="text-sm text-stone-600">
                Practical, zero-fluff play and independence ideas tailored for{" "}
                <strong className="font-medium text-stone-800">nursery continuous provision</strong>{" "}
                and <strong className="font-medium text-stone-800">everyday family life at home</strong>
                {childName ? ` — ready to try with ${childName}` : ""}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="min-h-[44px] px-4 rounded-xl bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <IconSparkle className="w-4 h-4" />
                Suggest an idea
              </button>
              <button
                type="button"
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved((v) => !v)}
                className={
                  "min-h-[44px] px-3.5 rounded-xl border text-sm font-medium inline-flex items-center gap-2 transition-colors " +
                  (onlySaved
                    ? "bg-amber-50 border-amber-400 text-amber-950"
                    : "bg-white border-stone-300 text-stone-700 hover:bg-stone-50")
                }
              >
                <IconBookmark filled={onlySaved} className="w-4 h-4" />
                Saved ({savedIds.length})
              </button>
            </div>
          </div>

          {/* CONTEXT SWITCHER: All / In the Setting / At Home */}
          {!lockContext && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { id: "all", label: `All ideas (${countsByContext.all})` },
                { id: "setting", label: `In the setting (${countsByContext.setting})` },
                { id: "home", label: `At home (${countsByContext.home})` },
              ].map((opt) => {
                const active = contextFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setContextFilter(opt.id)}
                    className={
                      "min-h-[44px] px-4 rounded-xl text-sm font-medium border transition-colors " +
                      (active
                        ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* SEARCH & CORE FILTER BAR */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-stone-400">
                  <IconSearch className="w-4 h-4" />
                </span>
                <input
                  type="search"
                  aria-label="Search activities"
                  placeholder="Search e.g. coat flip, pouring, no mess, phonics, tummy time..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D44]/30 focus:border-[#0B5D44]"
                />
              </div>

              <select
                aria-label="Filter by age band"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-800 sm:w-44"
              >
                <option value="all">All ages (0–5y)</option>
                <option value="under2">Under 2s (0–24m)</option>
                <option value="age2">2-year-olds (24–35m)</option>
                <option value="age3plus">3–4 years (36–60m)</option>
              </select>

              <button
                type="button"
                aria-expanded={showMoreFilters}
                onClick={() => setShowMoreFilters((v) => !v)}
                className={
                  "min-h-[44px] px-4 rounded-xl border text-sm font-medium whitespace-nowrap transition-colors " +
                  (showMoreFilters || secondaryFilterCount > 0
                    ? "border-[#0B5D44] bg-emerald-50 text-[#0B5D44]"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50")
                }
              >
                Filters{secondaryFilterCount > 0 ? ` (${secondaryFilterCount})` : ""}
              </button>
            </div>

            {/* EXPANDABLE SECONDARY FILTERS */}
            {showMoreFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl bg-stone-50 border border-stone-200 p-3.5">
                <div>
                  <label htmlFor="sa-area" className="block text-xs font-medium text-stone-600 mb-1">
                    EYFS 2026 area
                  </label>
                  <select
                    id="sa-area"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    <option value="all">All 7 areas</option>
                    {EYFS_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sa-mess" className="block text-xs font-medium text-stone-600 mb-1">
                    Mess level
                  </label>
                  <select
                    id="sa-mess"
                    value={messFilter}
                    onChange={(e) => setMessFilter(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    <option value="all">Any mess level</option>
                    <option value="No mess">No mess</option>
                    <option value="Low mess">Low mess</option>
                    <option value="Messy">Messy</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sa-prep" className="block text-xs font-medium text-stone-600 mb-1">
                    Preparation
                  </label>
                  <select
                    id="sa-prep"
                    value={prepFilter}
                    onChange={(e) => setPrepFilter(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    <option value="all">Any prep</option>
                    <option value="No prep">No prep</option>
                    <option value="Quick setup">Quick setup</option>
                    <option value="Planned setup">Planned setup</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sa-env" className="block text-xs font-medium text-stone-600 mb-1">
                    Space
                  </label>
                  <select
                    id="sa-env"
                    value={envFilter}
                    onChange={(e) => setEnvFilter(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    <option value="all">Indoor or outdoor</option>
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                  </select>
                </div>
              </div>
            )}

            {/* COLLECTION CHIPS (horizontally scrollable on narrow phones) */}
            <div className="overflow-x-auto -mx-1 px-1 pb-1">
              <div className="flex items-center gap-1.5 min-w-max">
                <button
                  type="button"
                  onClick={() => setCollectionFilter("all")}
                  className={
                    "min-h-[38px] px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap " +
                    (collectionFilter === "all"
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50")
                  }
                >
                  All collections
                </button>
                {ACTIVITY_COLLECTIONS.map((col) => {
                  const active = collectionFilter === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setCollectionFilter(active ? "all" : col)}
                      className={
                        "min-h-[38px] px-3 rounded-full text-xs font-medium border transition-colors whitespace-nowrap " +
                        (active
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50")
                      }
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SPOTLIGHT BANNER (shown when browsing unfiltered so Coat Flip is front & centre) */}
        {!hasActiveFilters && spotlightActivity && (
          <section className="rounded-2xl bg-gradient-to-br from-[#0B5D44] to-[#084532] text-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-50">
                Independence Spotlight · Practical Life
              </span>
              <h2 className="text-lg sm:text-xl font-semibold">
                {spotlightActivity.title}
              </h2>
              <p className="text-sm text-emerald-50/90">
                “Toes by the tag, arms in the holes, flip it over your head!” —{" "}
                {spotlightActivity.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedActivity(spotlightActivity)}
              className="min-h-[44px] px-5 rounded-xl bg-white text-[#0B5D44] text-sm font-semibold hover:bg-emerald-50 shrink-0 self-start sm:self-center transition-colors"
            >
              Open step-by-step guide
            </button>
          </section>
        )}

        {/* RESULTS META BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-sm text-stone-600">
            Showing <strong className="text-stone-900">{filteredActivities.length}</strong>{" "}
            {filteredActivities.length === 1 ? "idea" : "ideas"}
            {contextFilter === "home"
              ? " for home"
              : contextFilter === "setting"
              ? " for the setting"
              : ""}
            {onlySaved ? " (saved favourites)" : ""}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[38px] px-3 rounded-lg text-xs font-semibold text-[#0B5D44] hover:bg-emerald-50 underline underline-offset-2"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* ACTIVITY CARDS GRID */}
        {filteredActivities.length === 0 ? (
          <section className="rounded-2xl bg-white border border-stone-200 p-8 text-center space-y-3">
            <p className="text-base font-semibold text-stone-900">
              No activities match those filters
            </p>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Try loosening the mess or prep filter, or search a broader word like{" "}
              <span className="font-medium">water</span>,{" "}
              <span className="font-medium">sorting</span>, or{" "}
              <span className="font-medium">song</span>.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[44px] px-5 rounded-xl bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36]"
            >
              Show all {SUGGESTED_ACTIVITIES.length} ideas
            </button>
          </section>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedActivities.map((act) => {
                const isSaved = savedIds.includes(act.id);
                const ctxBadge = formatContextBadge(act.context);
                const areaCls = AREA_BADGE[act.eyfsArea] || "bg-stone-100 text-stone-800 border-stone-200";
                const tipPreview =
                  contextFilter === "home" ? act.homeTip : contextFilter === "setting" ? act.settingTip : null;

                return (
                  <article
                    key={act.id}
                    className="rounded-2xl bg-white border border-stone-200 hover:border-[#0B5D44]/50 hover:shadow-sm transition-all flex flex-col overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
                      {/* Top badges + Save toggle */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${areaCls}`}>
                            {AREA_SHORT[act.eyfsArea] || act.eyfsArea}
                          </span>
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${ctxBadge.cls}`}>
                            {ctxBadge.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSave(act.id)}
                          aria-label={isSaved ? `Remove ${act.title} from saved` : `Save ${act.title}`}
                          aria-pressed={isSaved}
                          className={
                            "h-10 w-10 -mr-2 -mt-2 rounded-xl flex items-center justify-center shrink-0 transition-colors " +
                            (isSaved
                              ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                              : "text-stone-400 hover:text-stone-700 hover:bg-stone-100")
                          }
                        >
                          <IconBookmark filled={isSaved} className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Title & Summary */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-stone-500 uppercase tracking-wide">
                          {act.category}
                        </p>
                        <h2 className="text-base font-semibold text-stone-900 leading-snug">
                          {act.title}
                        </h2>
                        <p className="text-sm text-stone-600 leading-relaxed">
                          {act.summary}
                        </p>
                      </div>

                      {/* Context-specific quick preview when filtered */}
                      {tipPreview && (
                        <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2 text-xs text-stone-700">
                          <strong className="text-stone-900">
                            {contextFilter === "home" ? "At home: " : "Floor tip: "}
                          </strong>
                          {tipPreview.length > 105 ? `${tipPreview.slice(0, 105)}…` : tipPreview}
                        </div>
                      )}

                      {/* Age bands & metadata */}
                      <div className="mt-auto pt-2 space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {act.ageBands.map((band) => (
                            <span
                              key={band}
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                                AGE_BAND_META[band]?.badge || "bg-stone-50 border-stone-200 text-stone-700"
                              }`}
                            >
                              {AGE_BAND_META[band]?.label || band}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                          <span className="inline-flex items-center gap-1">
                            <IconClock className="w-3.5 h-3.5" />
                            {act.duration}
                          </span>
                          <span>· {act.messLevel}</span>
                          <span>· {act.prepEffort}</span>
                          {act.safetyNote && (
                            <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                              <IconAlert className="w-3.5 h-3.5" />
                              Safety note
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card footer action */}
                    <div className="border-t border-stone-100 px-4 py-2.5 bg-stone-50/60 flex items-center justify-between gap-2">
                      <span className="text-xs text-stone-500">{act.environment === "Either" ? "Indoor / Outdoor" : act.environment}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedActivity(act)}
                        className="min-h-[40px] px-3.5 rounded-lg text-sm font-semibold text-[#0B5D44] hover:bg-emerald-100/70 transition-colors"
                      >
                        View steps →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Load more / Show all controls */}
            {remainingCount > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="min-h-[44px] px-5 rounded-xl bg-white border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-50 transition-colors"
                >
                  Show 12 more ({remainingCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredActivities.length)}
                  className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#0B5D44] hover:bg-emerald-50 underline underline-offset-2"
                >
                  Show all {filteredActivities.length}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ====================================================================
          ACTIVITY DETAIL & PRINT-TO-LAMINATE MODAL
          ==================================================================== */}
      {selectedActivity && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedActivity.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedActivity(null);
          }}
        >
          <div
            id="apcare-activity-print-card"
            className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-stone-200 flex flex-col max-h-[92vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-200 space-y-3 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                        AREA_BADGE[selectedActivity.eyfsArea] || "bg-stone-100 text-stone-800 border-stone-200"
                      }`}
                    >
                      {selectedActivity.eyfsArea}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                        formatContextBadge(selectedActivity.context).cls
                      }`}
                    >
                      {formatContextBadge(selectedActivity.context).label}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-stone-900 leading-tight">
                    {selectedActivity.title}
                  </h2>
                  <p className="text-sm text-stone-600">{selectedActivity.summary}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 print-hide">
                  <button
                    type="button"
                    onClick={() => toggleSave(selectedActivity.id)}
                    aria-label={
                      savedIds.includes(selectedActivity.id) ? "Remove from saved" : "Save activity"
                    }
                    className={
                      "h-11 w-11 rounded-xl border flex items-center justify-center transition-colors " +
                      (savedIds.includes(selectedActivity.id)
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-stone-200 text-stone-600 hover:bg-stone-50")
                    }
                  >
                    <IconBookmark filled={savedIds.includes(selectedActivity.id)} className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedActivity(null)}
                    aria-label="Close activity guide"
                    className="h-11 w-11 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 flex items-center justify-center"
                  >
                    <IconClose className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Quick facts row */}
              <div className="flex flex-wrap gap-2 text-xs">
                {selectedActivity.ageBands.map((b) => (
                  <span
                    key={b}
                    className={`px-2.5 py-1 rounded-lg border font-medium ${
                      AGE_BAND_META[b]?.badge || "bg-stone-50 border-stone-200"
                    }`}
                  >
                    {AGE_BAND_META[b]?.label} ({AGE_BAND_META[b]?.range})
                  </span>
                ))}
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                  {selectedActivity.duration}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                  {selectedActivity.prepEffort}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                  {selectedActivity.messLevel}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                  {selectedActivity.environment === "Either"
                    ? "Indoor or Outdoor"
                    : selectedActivity.environment}
                </span>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Safety Callout (always near the top when relevant!) */}
              {selectedActivity.safetyNote && (
                <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3.5 flex items-start gap-2.5 text-sm text-amber-950">
                  <IconAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-xs uppercase tracking-wide text-amber-900 mb-0.5">
                      Safety Reminder
                    </p>
                    <p className="text-xs leading-relaxed">{selectedActivity.safetyNote}</p>
                  </div>
                </div>
              )}

              {/* Materials (interactive tick list) */}
              <section className="space-y-2">
                <h3 className="text-sm font-semibold text-stone-900">What you need</h3>
                <ul className="space-y-1.5">
                  {selectedActivity.materials.map((item, idx) => {
                    const checked = Boolean(checkedMaterials[idx]);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedMaterials((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="w-full text-left flex items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-stone-50 transition-colors"
                        >
                          <span
                            className={
                              "h-5 w-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors " +
                              (checked
                                ? "bg-[#0B5D44] border-[#0B5D44] text-white"
                                : "border-stone-300 bg-white")
                            }
                          >
                            {checked && <IconCheck className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={
                              "text-sm " +
                              (checked ? "line-through text-stone-400" : "text-stone-700")
                            }
                          >
                            {item}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Step-by-step instructions */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">Step by step</h3>
                <ol className="space-y-2.5">
                  {selectedActivity.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="h-6 w-6 rounded-full bg-[#0B5D44] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-stone-700 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Ready-to-use Language Prompts */}
              <section className="rounded-xl bg-teal-50/70 border border-teal-200 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-teal-900">
                  Words &amp; prompts to try (Serve &amp; Return / ShREC)
                </h3>
                <ul className="space-y-1.5 text-sm text-teal-950 italic">
                  {selectedActivity.prompts.map((p, idx) => (
                    <li key={idx}>“{p}”</li>
                  ))}
                </ul>
              </section>

              {/* Tailored Setting vs Home Tips */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#0B5D44]">
                    In the setting
                  </h3>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {selectedActivity.settingTip}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                    At home
                  </h3>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {selectedActivity.homeTip}
                  </p>
                </div>
              </section>

              {/* SEND & Inclusion Adaptation */}
              <section className="rounded-xl bg-purple-50/60 border border-purple-200 p-3.5 space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-purple-900">
                  Inclusion &amp; SEND adaptation
                </h3>
                <p className="text-xs text-stone-800 leading-relaxed">
                  {selectedActivity.sendAdaptation}
                </p>
              </section>

              {/* Why it matters + EYFS links + CoETL */}
              <section className="rounded-xl bg-stone-50 border border-stone-200 p-3.5 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-700">
                  Why it matters (EYFS 2026)
                </h3>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {selectedActivity.whyItMatters}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedActivity.coetl.map((c) => (
                    <span
                      key={c}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-stone-300 text-stone-700"
                    >
                      CoETL: {c}
                    </span>
                  ))}
                  {selectedActivity.secondaryAreas.map((area) => (
                    <span
                      key={area}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600"
                    >
                      + {AREA_SHORT[area] || area}
                    </span>
                  ))}
                </div>
              </section>

              {/* Inline feedback message (replaces alert()) */}
              {feedbackBanner && (
                <div
                  role="status"
                  className="rounded-xl bg-emerald-900 text-white px-4 py-2.5 text-xs font-medium print-hide"
                >
                  {feedbackBanner}
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 border-t border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-2 shrink-0 print-hide">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyForParent(selectedActivity)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-stone-800 hover:bg-stone-100 inline-flex items-center gap-1.5"
                >
                  <IconCopy className="w-4 h-4" />
                  Copy for parent
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-stone-800 hover:bg-stone-100 inline-flex items-center gap-1.5"
                >
                  <IconPrint className="w-4 h-4" />
                  Print card
                </button>
                {typeof onShareToParent === "function" && (
                  <button
                    type="button"
                    onClick={() => onShareToParent(selectedActivity)}
                    className="min-h-[44px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                  >
                    Share in message
                  </button>
                )}
                {typeof onStartObservation === "function" && (
                  <button
                    type="button"
                    onClick={() => onStartObservation(selectedActivity)}
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#094a36]"
                  >
                    Link to ITMP obs
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="min-h-[44px] px-4 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
