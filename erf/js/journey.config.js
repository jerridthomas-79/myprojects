/*
 * Find Your Flavor: everything you are likely to edit lives in this file.
 *
 *  - age gate wording and minimum age
 *  - landing copy, footer, zone panel copy, Lab Board cards
 *  - Flavor Wall shelves (which terpenes go where)
 *  - the journey: questions, answers, and the scoring weights behind each answer
 *
 * The logic in journey.js reads this file and never hard-codes copy or weights.
 * DRAFT: every question, answer and weight here is a first pass for the owner to review.
 *
 * How answer weights work (all optional on any answer):
 *   terpenes:   { Myrcene: 3 }    points × (product's level ÷ highest level on the menu)
 *   dominant:   { Limonene: 1.5 } points if that is the product's top terpene
 *   totalTerps: 1.5               points × (product's total terpenes ÷ menu max)
 *   types:      { Indica: 2 }     points if the product's type matches (negative = push down)
 *   thc:        { min, max, weight, soften }  full points inside the range, fading to 0
 *                                 over `soften` percentage points outside it
 *   price:      { min, max, weight, soften }  same idea, on the 3.5g price (sale price if on sale);
 *                                 outside the range it subtracts, down to −weight
 *   name:       { pattern: "regex", weight, label }  points if the product name matches
 *   group:      "relax" | "energize"   used for the "flip side" pick
 *   summary:    words used in the results summary sentence
 */
window.FYF_CONFIG = {
  /* ---------- Age gate ---------- */
  // Looks a visitor can pick from the Theme menu (palette button in the top bar). The colors
  // themselves live in css/themes.css; "swatch" is just the preview dots in the menu.
  // The default is data-theme on <html> in index.html.
  themes: [
    { id: "market", name: "Market", blurb: "Warm cream, terracotta, friendly", swatch: ["#fbf6ee", "#c4472c", "#6baa75", "#f2b134"] },
    { id: "prairie", name: "Prairie", blurb: "Big sky blue and sunflower", swatch: ["#f3f7fb", "#2563eb", "#f5b700", "#4caf6e"] },
    { id: "dusk", name: "Dusk", blurb: "Evening indigo with jewel tones", swatch: ["#17152b", "#ff7a66", "#b79cff", "#4fd1c5"] },
    { id: "pop", name: "Pop", blurb: "Bright, bold and playful", swatch: ["#fffaf0", "#ff3d7f", "#ffd23f", "#5b34f0"] },
    { id: "calm", name: "Calm", blurb: "Quiet, airy, soft pastels", swatch: ["#f6f7f5", "#3b6e8f", "#b7a7e0", "#8dbf9b"] },
    { id: "neon", name: "Neon", blurb: "Night mode, glowing color", swatch: ["#0f1014", "#b388ff", "#4de1ff", "#5cff9d"] },
    { id: "classic", name: "Classic", blurb: "The original green glow", swatch: ["#0e1512", "#e8c468", "#7fd9a8", "#142019"] },
  ],

  ageGate: {
    // Owner to confirm: SD medical patients can be 18+ with a card. Change minAge + wording here.
    minAge: 21,
    question: "Are you 21 or older?",
    yes: "Yes, I'm 21 or older",
    no: "No, I'm not",
    denied: "Sorry, you must be 21 or older to view this site.",
    finePrint:
      "East River Farms is a licensed medical cannabis dispensary in South Dakota. A valid medical cannabis card is required to purchase.",
  },

  /* ---------- Brand ---------- */
  brand: {
    name: "East River Farms",
    tagline: "Medical Dispensary",
    // The client's logo (white on transparent; themes tint it). Set to null to show a plain text wordmark instead.
    // An SVG version would look sharper; drop it in assets/ and point this at it.
    logo: "assets/logo.png",
    address: "3613 W Avera Dr · Suite 3",
    city: "Sioux Falls, SD",
    orderUrl: "https://www.eastriverfarms.com/order-now",
  },

  /* ---------- Landing ---------- */
  landing: {
    title: "Find Your Flavor.",
    body:
      "Not sure what to get for what ails you? Tell us how you want to feel, and we'll walk you to options worth asking about.",
    enter: "Step Inside",
    browse: "Just browse the shelves",
  },

  footer:
    "For use by registered South Dakota medical cannabis patients only. This tool offers general suggestions, not medical advice. Effects vary from person to person. Talk with our staff or your healthcare provider. Keep out of reach of children.",

  // {date} is filled in from "pulled" in data/flower.json
  priceNote: "Menu prices as of {date}, may have changed.",

  /* ---------- Flavor Wall shelves ----------
   * A product sits on a shelf if its top (dominant) terpene is in `dominant`,
   * or if it has at least `richAt` of a terpene. A product can sit on two shelves.
   * "*other" catches any top terpene not claimed by another shelf.
   */
  shelves: [
    { id: "mellow", name: "Mellow", terpene: "Myrcene", aroma: "earthy, musky, herbal", icon: "leaf",
      dominant: ["Myrcene"] },
    { id: "bright", name: "Bright", terpene: "Limonene", aroma: "citrus, zesty", icon: "citrus",
      dominant: ["Limonene"] },
    { id: "calm", name: "Calm", terpene: "Linalool", aroma: "floral, lavender", icon: "lavender",
      dominant: ["Linalool"], richAt: { Linalool: 0.25 } },
    { id: "clear", name: "Clear", terpene: "Pinene", aroma: "pine, fresh", icon: "pine",
      dominant: ["Pinene"], richAt: { Pinene: 0.5 } },
    { id: "spark", name: "Spark", terpene: "Terpinolene & others", aroma: "fruity, piney-floral, hoppy", icon: "spark",
      dominant: ["Terpinolene", "Humulene", "*other"], richAt: { Terpinolene: 0.01 } },
  ],

  /* ---------- Store zones (panel copy) ---------- */
  zones: {
    counter: {
      title: "Consult Counter",
      body: "Tell us how you want to feel. We'll ask a few quick questions and walk you to options worth asking about.",
      cta: "Find your flavor",
    },
    value: {
      title: "Value Shelf",
      body: "Ounce deals: everything here is $100 or less for 28g.",
    },
    shake: {
      title: "Shake Bin",
      body: "Shake is the smaller pieces that fall off buds. Same plant, lower price, great for rolling.",
    },
    sale: {
      title: "On Sale Rack",
      body: "Today's specials, with the sale price shown.",
    },
    lab: {
      title: "Lab Board",
      body: "What are terpenes? They're the natural compounds that give each strain its smell and taste. Every number on our cards comes from lab testing.",
    },
    board: {
      title: "Questions? Bulletin Board",
      body: "Quick, plain-language reads for anyone new or curious.",
    },
    order: {
      title: "Order Window",
      body: "Ready? Place your order online and pick it up at the counter. Bring your medical card and ID.",
      cta: "Order online",
    },
    exit: {
      title: "Exit to the front door",
    },
    // PLACEHOLDER: only promise free water if the shop really offers it. Delete this block to remove the stand.
    refresh: {
      title: "Refreshment Stand",
      body: "Free water, always. Cannabis can leave your mouth dry, so grab a cup on the way out and keep some water handy at home.",
      tips: [
        "Dry mouth (\"cottonmouth\") is common and harmless. Sip water before and after.",
        "Feeling too high? Water, a snack, and a calm spot help. It passes.",
        "Edibles can take up to 2 hours to kick in. Wait before taking more.",
        "Skip alcohol with cannabis, especially if you're new. They stack.",
      ],
    },
  },

  /* ---------- the staff behind the Consult Counter ----------
   * Tap a person in the store to get their help menu. PLACEHOLDER names and lines: swap in your
   * real team (or keep them generic). Keep the ids "staff-a" (left) and "staff-b" (right).
   * Each help item does one of:
   *   act: "journey" (the 6-question quiz) | "orbits" (Flavor Orbits)
   *   zone: a store zone id (walks you there)   note: a bulletin-board note id (opens that sheet)
   */
  staff: [
    {
      id: "staff-a",
      name: "Riley",
      role: "Flavor guide",
      hello: "Hey there! I can match you to a flower by taste, or point you at today's best deals.",
      help: [
        { label: "Find my flavor (6 quick questions)", act: "journey" },
        { label: "Explore the Flavor Orbits", act: "orbits" },
        { label: "What's on sale today?", zone: "sale" },
        { label: "Best value: $100 oz & under", zone: "value" },
        { label: "Shake for rolling, on a budget", zone: "shake" },
      ],
      tips: [
        "Smell is the best guide. If a jar smells great to you, that's a real clue.",
        "Terpenes, not just THC, shape how a strain tastes and feels.",
        "Write down what you liked. Next visit, we'll find its cousins.",
      ],
    },
    {
      id: "staff-b",
      name: "Sam",
      role: "Patient care",
      hello: "Hi! New, or looking for help with something specific? Let's take it slow together.",
      help: [
        { label: "I'm new to cannabis", note: "new" },
        { label: "Help with a symptom", note: "ailment" },
        { label: "Vaporizers 101", note: "vape" },
        { label: "Ways to use it", note: "methods" },
        { label: "What are terpenes?", zone: "lab" },
        { label: "Order ahead online", zone: "order" },
      ],
      tips: [
        "Start low, go slow. You can always take more; you can't take less.",
        "Bring your medical card and ID every visit.",
        "Tell your doctor or pharmacist what you use, especially with other medicines.",
      ],
    },
  ],

  /* ---------- Easter eggs hidden in the store (tap them) ---------- */
  eggs: {
    clock: "It's always 4:20 in here. (The clock's been stuck for years. We like it that way.)",
    cat: "Shh, the shop cat is napping. Take a page from her book: start low, go slow.",
    plant: "Just a houseplant. Honest. 🌿",
    lava: "Groovy. The lava lamp has been on since opening day.",
  },

  /* ---------- Questions? bulletin board ----------
   * The freestanding board by the store entrance with the pulsing "?". Each note opens a short
   * info sheet: keep every point one or two lines. DRAFT copy for the owner (and, ideally, your
   * pharmacist or medical lead) to review before launch.
   * art: newbie | ailment | vape | methods | label | safety (cartoon drawings in js/board.js)
   * color: which store-section color the sticky note uses (mellow, bright, calm, clear, spark, shake)
   * An "ailments" list turns a note into a picker; each ailment's ring links to that Flavor Orbit
   * (focus, uplift, stress, pain, sleep, appetite).
   */
  board: {
    title: "Questions? Start here.",
    sub: "Tap a note for the quick hits. Our staff are happy to go deeper.",
    fine: "General information, not medical advice. Talk with our staff or your healthcare provider, especially if you take other medications.",
    notes: [
      {
        id: "new",
        title: "I'm new here",
        teaser: "The basics before your first visit",
        art: "newbie",
        color: "mellow",
        points: [
          "Bring your South Dakota medical card and a photo ID every visit.",
          "Tell us how you want to feel, not what to buy. Helping you choose is our job.",
          "Start low, go slow: take a little, then wait before taking more.",
          "Smoking or vaping works in minutes. Edibles can take 30 minutes to 2 hours.",
          "Don't drive or run machinery after using.",
          "Keep it locked up, away from kids and pets.",
        ],
      },
      {
        id: "ailment",
        title: "Help for what ails me",
        teaser: "Pick what you're dealing with",
        art: "ailment",
        color: "spark",
        intro: "What do you want help with? These are general patterns people report, not promises.",
        ailments: [
          {
            id: "pain",
            name: "Aches & pain",
            ring: "pain",
            points: [
              "Many patients look for relaxing, myrcene-forward flower (our Mellow shelf).",
              "Topicals (lotions, balms) go right on one sore spot and usually don't make you high.",
              "Edibles last longer (4 to 8 hours), which some like for all-day aches.",
              "Ask us about balanced THC:CBD options if you want relief with less buzz.",
            ],
          },
          {
            id: "sleep",
            name: "Sleep",
            ring: "sleep",
            points: [
              "People often reach for indica-leaning flower in the evening.",
              "Linalool (Calm shelf) and myrcene (Mellow shelf) are common bedtime picks.",
              "An edible taken 1 to 2 hours before bed lasts through more of the night.",
              "Keep it consistent: same time, same small amount, then adjust slowly.",
            ],
          },
          {
            id: "stress",
            name: "Stress & anxiety",
            ring: "stress",
            points: [
              "Go easy: too much THC can make anxiety worse, not better.",
              "Lower-THC or CBD-rich products are a gentle place to start.",
              "Linalool (Calm shelf) has a soft, floral, relaxed reputation.",
              "If a racing heart or worry shows up, stop, breathe, and wait it out. It passes.",
            ],
          },
          {
            id: "appetite",
            name: "Nausea & appetite",
            ring: "appetite",
            points: [
              "Inhaling (smoke or vape) works fastest when nausea hits.",
              "A small amount is often enough; you can always add a little more.",
              "Have easy snacks nearby before you start.",
              "Ask us which flower patients choose when they want their appetite back.",
            ],
          },
          {
            id: "mood",
            name: "Low mood & energy",
            ring: "uplift",
            points: [
              "Limonene-forward flower (our Bright shelf) has a sunny, citrus reputation.",
              "Sativa-leaning, daytime picks are popular for getting up and going.",
              "Stay with small amounts; more isn't more uplifting.",
            ],
          },
          {
            id: "focus",
            name: "Focus",
            ring: "focus",
            points: [
              "Pinene-forward flower (our Clear shelf) smells like pine and is often chosen for clear-headed days.",
              "Lower THC tends to feel clearer than high THC.",
              "Try it on a day off first to see how it suits you.",
            ],
          },
        ],
      },
      {
        id: "vape",
        title: "Vaporizers 101",
        teaser: "Carts, batteries and how to puff",
        art: "vape",
        color: "calm",
        points: [
          "Two kinds: cartridges (oil on a battery) and dry-herb vaporizers (heat flower without burning it).",
          "Most carts screw onto a standard \"510\" battery.",
          "Take a short, gentle puff (2 to 3 seconds), then wait 10 to 15 minutes before another.",
          "Lower heat tastes better and feels gentler; higher heat hits harder.",
          "Store carts upright and out of hot cars.",
          "Only buy carts from a licensed dispensary.",
        ],
      },
      {
        id: "methods",
        title: "Ways to take it",
        teaser: "Smoke, vape, edibles and more",
        art: "methods",
        color: "bright",
        points: [
          "Flower (smoke): works in minutes, lasts about 1 to 3 hours.",
          "Vape: works in minutes, lasts about 1 to 3 hours, no smoke.",
          "Edibles: 30 minutes to 2 hours to start, lasts 4 to 8 hours. Don't take more early.",
          "Tinctures (drops under the tongue): usually 15 to 45 minutes.",
          "Topicals: on the skin for one spot, usually no high.",
          "Concentrates: very strong. Not a beginner's choice.",
          "Ask what we carry today; it changes.",
        ],
      },
      {
        id: "label",
        title: "Reading the label",
        teaser: "THC, terpenes and those numbers",
        art: "label",
        color: "clear",
        points: [
          "THC % is strength. Higher isn't always better, especially when you're new.",
          "Terpene % is aroma and character. About 2% or more is a loud, aromatic jar.",
          "Indica, sativa and hybrid are loose guides, not guarantees.",
          "Check the package date: fresher flower smells and tastes better.",
          "Our Lab Board explains each terpene in plain words.",
        ],
        link: { zone: "lab", label: "Open the Lab Board" },
      },
      {
        id: "safety",
        title: "Safety & storage",
        teaser: "Keep it safe at home",
        art: "safety",
        color: "shake",
        points: [
          "Store it locked, cool and dark, in its child-resistant package.",
          "Edibles look like candy. Label them and lock them up.",
          "Took too much? Stay calm, drink water, rest somewhere safe. It passes.",
          "If a child or pet eats some, call Poison Control at 1-800-222-1222. For an emergency, call 911.",
          "Don't mix with alcohol, and don't take it across state lines.",
        ],
      },
    ],
  },

  /* ---------- Flavor Orbits (the 3D view) ----------
   * Six orbit rings around a glowing core, one per effect. Every flower is a bead circling
   * the ring it fits, scored with the same weights as the journey's first question (the
   * answer with the same id), so editing those weights moves flowers between rings.
   * balance: true gives each ring an even share; the best fits are placed first, and a
   * flower whose favourite ring is full goes to its next-best ring (its card says "also fits").
   */
  flavorMap: {
    title: "Flavor Orbits",
    intro: "Every bead of light is a flower on our menu, circling the feeling its lab-tested terpenes and type fit. Tap a ring to line it up, or pinch into a flower to stop the orbit and meet it.",
    hint: "Drag to spin · tap a ring or a bead · pinch or scroll to zoom in",
    disclaimer: "Orbits follow general patterns people report for these terpenes and types, using the same draft rules as Find Your Flavor. They're not a promise of how a flower will feel for you.",
    notesLabel: "Flavor notes",
    notesFine: "Written from the lab data.",
    balance: true,
    effects: [
      { id: "focus",    name: "Focus",
        blurb: "People who want to stay sharp often choose pinene- and limonene-forward sativas and hybrids." },
      { id: "uplift",   name: "Uplifted",
        blurb: "For social, bright days, people often reach for limonene and terpinolene." },
      { id: "stress",   name: "Ease stress",
        blurb: "Linalool's floral notes, with a little myrcene, are a common pick for taking the edge off." },
      { id: "pain",     name: "Body ease",
        blurb: "People looking for body comfort often pick myrcene-rich, terpene-heavy indicas and hybrids." },
      { id: "sleep",    name: "Wind down",
        blurb: "For bedtime, people often choose myrcene and linalool with an indica lean." },
      { id: "appetite", name: "Appetite",
        blurb: "Myrcene and limonene together are a common pick for people who want an appetite nudge." },
    ],
  },

  /* ---------- Lab Board cards ---------- */
  terpeneInfo: {
    Myrcene: { aroma: "Earthy, musky, herbal", smell: "earthy, musky notes", oftenFor: "evenings and winding down", alsoIn: "mango, hops, lemongrass",
      note: "The most common terpene in cannabis. People often choose myrcene-rich flower for evenings and winding down." },
    Limonene: { aroma: "Citrus peel, zesty", smell: "a bright citrus-peel snap", oftenFor: "daytime and good moods", alsoIn: "lemon and orange rind",
      note: "People often reach for limonene-forward flower in the daytime or when they want something bright." },
    Linalool: { aroma: "Floral, lavender", smell: "soft lavender-floral notes", oftenFor: "relaxing", alsoIn: "lavender, coriander",
      note: "Often chosen by people looking to relax. It usually shows up as a supporting note rather than the lead." },
    Pinene: { aroma: "Pine needles, fresh", smell: "fresh pine-needle notes", oftenFor: "a clear-headed daytime", alsoIn: "rosemary, basil, pine",
      note: "Some people describe pinene-forward flower as clear-headed. On our menu this is alpha and beta pinene combined." },
    Terpinolene: { aroma: "Fruity, piney-floral, a little herbal", smell: "fruity, piney-floral notes", oftenFor: "creative daytime sessions", alsoIn: "lilac, apples, tea tree",
      note: "Less common. It often turns up in haze-style sativas." },
    Humulene: { aroma: "Woody, hoppy, earthy", smell: "dry, woody, hoppy notes", oftenFor: "an earthy, grounded session", alsoIn: "hops, sage, clove",
      note: "A dry, woody note that rounds out many strains." },
  },
  whyTerpenes: {
    title: "Why we show terpenes, not just indica / sativa",
    body:
      "Indica, sativa and hybrid describe how a plant grows more than how it will feel. Two indicas can smell and feel very different. Lab-tested terpenes give you more to go on. Effects still vary from person to person, so start low, go slow, and ask our staff.",
  },

  /* ---------- Journey ---------- */
  journey: {
    staffName: "Our staff",
    intro: "Hi! Let's find your flavor. A few quick questions, no wrong answers.",
    resultsTitle: "Your Flavor",
    // {feel} and {time} come from the answers' `summary` fields
    summary: "You're looking for something {feel} for {time}.",
    summaryFallbackFeel: "that fits you",
    summaryFallbackTime: "any time of day",
    topCount: 5,
    flipTitle: "Some people like you prefer…",
    flipNote:
      "Some people say strains can feel the opposite of what's expected for them. This pick comes from the other side of the menu. It's what some people report, not medical advice. Ask our staff.",
    noTerpTag: "terpene data not listed",

    questions: [
      {
        id: "goal",
        prompt: "What are you hoping for today?",
        sub: "Pick up to 2.",
        multi: true,
        max: 2,
        answers: [
          { id: "pain", label: "Easing aches & pain", group: "relax", summary: "soothing",
            terpenes: { Myrcene: 3, Linalool: 2 }, totalTerps: 1.5, types: { Indica: 1.5, Hybrid: 1 } },
          { id: "sleep", label: "Winding down / sleep", group: "relax", summary: "to help you wind down",
            terpenes: { Myrcene: 3, Linalool: 2.5 }, totalTerps: 1, types: { Indica: 2, Hybrid: 0.5 } },
          { id: "stress", label: "Taking the edge off stress", group: "relax", summary: "calming",
            terpenes: { Linalool: 3, Myrcene: 1.5, Limonene: 1 }, totalTerps: 1, types: { Indica: 1, Hybrid: 1.2 } },
          { id: "focus", label: "Focus & getting things done", group: "energize", summary: "clear & focused",
            terpenes: { Pinene: 3, Limonene: 2, Terpinolene: 2 }, types: { Sativa: 2, Hybrid: 1 } },
          { id: "uplift", label: "Feeling uplifted / social", group: "energize", summary: "bright & uplifting",
            terpenes: { Limonene: 3, Terpinolene: 2, Pinene: 1 }, types: { Sativa: 2, Hybrid: 1.2 } },
          { id: "appetite", label: "Appetite", summary: "to help with appetite",
            terpenes: { Myrcene: 2, Limonene: 2 }, types: { Hybrid: 1, Indica: 0.5 } },
        ],
      },
      {
        id: "time",
        prompt: "When do you usually use it?",
        answers: [
          { id: "day", label: "Daytime", summary: "the daytime", types: { Sativa: 1.5, Hybrid: 1, Indica: -0.5 } },
          { id: "evening", label: "Evening", summary: "evenings", types: { Indica: 1, Hybrid: 1 } },
          { id: "bed", label: "Bedtime", summary: "bedtime", types: { Indica: 2.5, Hybrid: 0.5, Sativa: -1 } },
          { id: "varies", label: "Varies", summary: "any time of day" },
        ],
      },
      {
        id: "experience",
        prompt: "How experienced are you?",
        answers: [
          { id: "new", label: "New / it's been a while",
            thc: { max: 22, weight: 2.5, soften: 6, label: "Gentler THC" },
            note: "Start low, go slow. Try a small amount, wait, and ask our staff anything." },
          { id: "comfortable", label: "Comfortable",
            thc: { min: 18, max: 30, weight: 0.5, soften: 5 } },
          { id: "expert", label: "Very experienced",
            thc: { min: 27, weight: 2.5, soften: 6, label: "Higher THC" } },
        ],
      },
      {
        id: "flip",
        prompt: "Some folks find certain strains hit them differently.",
        sub:
          "For example, some people with ADHD say energizing strains help them feel calmer and more focused, or that relaxing strains feel different than expected. Does that sound like you?",
        answers: [
          { id: "yes", label: "Yes, effects often flip for me", flip: true },
          { id: "unsure", label: "Not sure" },
          { id: "no", label: "No" },
        ],
      },
      {
        id: "flavor",
        prompt: "What flavors do you like?",
        sub: "Pick up to 2.",
        multi: true,
        max: 2,
        answers: [
          { id: "earthy", label: "Earthy", summary: "mellow & earthy", shelf: "mellow",
            terpenes: { Myrcene: 2 }, dominant: { Myrcene: 1.5 } },
          { id: "citrus", label: "Citrus", summary: "bright & citrusy", shelf: "bright",
            terpenes: { Limonene: 2 }, dominant: { Limonene: 1.5 } },
          { id: "sweet", label: "Sweet / fruity", summary: "sweet & fruity", shelf: "spark",
            terpenes: { Limonene: 1, Terpinolene: 1.5 },
            name: { pattern: "berry|candy|cake|cookie|banana|grape|pie|gelato|sherb|cream|fresa|dulce|guava|tang|apple|sundae|cherry|mimosa|lime|lemon|orange|strawberry|blizzard|toast", weight: 1, label: "Sweet / fruity name" } },
          { id: "floral", label: "Floral", summary: "soft & floral", shelf: "calm",
            terpenes: { Linalool: 2.5 }, dominant: { Linalool: 1 } },
          { id: "pine", label: "Pine / fresh", summary: "fresh & piney", shelf: "clear",
            terpenes: { Pinene: 2.5 }, dominant: { Pinene: 1.5 } },
          { id: "gas", label: "Gas / diesel", summary: "loud & gassy",
            totalTerps: 1.5,
            name: { pattern: "\\b(OG|Diesel|Fumez|Fumes|Gas|Skunk|Kush|Garlic)\\b", weight: 2, label: "Gassy lineage" } },
          { id: "surprise", label: "Surprise me", exclusive: true },
        ],
      },
      {
        id: "budget",
        prompt: "Budget?",
        sub: "Based on the 3.5g price.",
        answers: [
          { id: "value", label: "Value ($)", price: { max: 20, weight: 5, soften: 8 } },
          { id: "mid", label: "Mid ($$)", price: { min: 25, max: 35, weight: 5, soften: 8 } },
          { id: "top", label: "Top shelf ($$$)", price: { min: 40, weight: 5, soften: 8 } },
          { id: "all", label: "Show me everything" },
        ],
      },
    ],

    // Used for the "flip side" pick: the opposite of the customer's main goal group.
    flipProfiles: {
      relax: { terpenes: { Myrcene: 3, Linalool: 2 }, types: { Indica: 2, Hybrid: 1 } },
      energize: { terpenes: { Limonene: 2.5, Pinene: 2, Terpinolene: 2 }, types: { Sativa: 2, Hybrid: 1 } },
    },
    // Answers (by question id) that still count toward the flip pick.
    flipKeeps: ["experience", "budget"],

    // A terpene counts as "high in X" on the why-line at this level (%) or when it's the top terpene.
    notableTerpene: 0.5,
  },
};
