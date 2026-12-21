window.villaConfig = {
  brand: {
    name: "Nature Side Villa",
    nameLines: ["Nature Side", "Villa"],
    tagline: "Private pool villas in the hills of Karjat",
    est: "Karjat, Maharashtra",
    kicker: "Welcome to"
  },
  contact: {
    display: "+91 83839 79700",
    tel: "+918383979700",
    whatsappIntl: "918383979700",
    ownerName: "the owner"
  },
  location: {
    addressLine1: "Savele Village",
    addressLine2: "Karjat-Murbad Road",
    addressLine3: "Karjat - 410201, Maharashtra, India",
    mapQuery: "Savele Village, Karjat Murbad Road, Karjat, Maharashtra 410201",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Savele+Village%2C+Karjat-Murbad+Road%2C+Karjat+-+410201%2C+Maharashtra%2C+India",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Savele+Village+Karjat+Murbad+Road+Karjat+Maharashtra+410201",
    mapEmbedUrl: "https://www.google.com/maps?q=Savele+Village%2C+Karjat+Murbad+Road%2C+Karjat%2C+Maharashtra+410201&z=13&output=embed",
    distanceNotes: [
      { from: "Mumbai", value: "~2 hr drive" },
      { from: "Pune", value: "~1 hr 45 min" },
      { from: "Navi Mumbai", value: "~1 hr 30 min" }
    ]
  },
  timings: {
    checkIn: "1:00 PM",
    checkOut: "11:00 AM"
  },
  // Optional: paste your Google Apps Script / Sheet webhook here to log every enquiry.
  // Leave empty and the form simply opens WhatsApp.
  googleSheetWebhookUrl: "",
  hero: {
    videoUrl: "https://videos.pexels.com/video-files/8960469/8960469-hd_1920_1080_30fps.mp4",
    posterUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1800&q=75",
    posterFallback: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1800&q=75",
    captionLine: "Aerial view of the estate and its private pools",
    stats: ["6 private villas", "Pool + jacuzzi", "Bonfire nights", "Home-style food"]
  },
  story: {
    eyebrow: "The Estate",
    heading: "A weekend that slows the clock down",
    paragraphs: [
      "Savele Village, off the Karjat-Murbad road. Six private villas, a pool each, and nothing but green around you.",
      "One owner, one WhatsApp number, one honest rate. No aggregator, no broker, no shared lead."
    ],
    stats: [
      { k: "6", v: "Villas on the property" },
      { k: "24×7", v: "Owner on call" },
      { k: "0", v: "Brokers in the middle" }
    ]
  },
  amenities: [
    { id: "pool", icon: "◎", t: "Private Pool", d: "Every villa has its own pool, cleaned each morning." },
    { id: "jacuzzi", icon: "◉", t: "Jacuzzi", d: "Heated bubble tubs in our Signature and Sunset villas." },
    { id: "bonfire", icon: "✦", t: "Bonfire", d: "Dry wood, warm light, and a sky full of stars." },
    { id: "food", icon: "✿", t: "Home Food", d: "Pure veg, non-veg or both. Cooked in-house." },
    { id: "ac", icon: "❄", t: "Air-conditioned", d: "All bedrooms, with backup power at night." },
    { id: "lawn", icon: "❦", t: "Big Lawns", d: "Space for cricket, yoga, mehndi or a family shoot." },
    { id: "parking", icon: "⌂", t: "Parking", d: "Gated parking for up to 8 cars, right at the gate." },
    { id: "music", icon: "♫", t: "Music & DJ", d: "Bluetooth sound available. DJ on request." },
    { id: "wifi", icon: "≋", t: "Wi-Fi", d: "Works through the property, thin walls and all." },
    { id: "hotwater", icon: "≈", t: "Hot Water", d: "Geysers in every bathroom, 24 hours." },
    { id: "caretaker", icon: "☗", t: "Caretaker", d: "On the property through the night, not a call away." },
    { id: "games", icon: "♟", t: "Indoor Games", d: "Carrom, cards, board games, table tennis in two villas." }
  ],
  /* ------------------------------------------------------------------------
     "WHAT'S INCLUDED": the amenities array above is the single source of
     truth for the wording. Each group below just names a category, a photo
     and which amenity ids belong to it, so nothing is retyped and nothing
     is invented. Reorder or edit the ids and the carousel follows.
     ------------------------------------------------------------------------ */
  included: {
    eyebrow: "What's included",
    headingLine1: "Small things,",
    headingLine2: "done properly",
    intro: "Three things every stay here gets, without asking twice. Nothing vanishes into a resort-charges line at checkout.",
    note: "What comes with your villa depends on the villa and the dates. Confirm on WhatsApp before you plan around it.",
    fixturesCta: "Villa fixtures & optional add-ons",
    fixturesHref: "#fixtures",
    groups: [
      {
        id: "water",
        t: "Pools & water",
        d: "Cold water at seven in the morning, warm bubbles once the fire has died down.",
        img: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=72",
        ids: ["pool", "jacuzzi"]
      },
      {
        id: "inside",
        t: "Inside the villa",
        d: "Cool rooms, hot showers at midnight, and food cooked in the same kitchen all day.",
        img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=72",
        ids: ["ac", "hotwater", "food", "wifi"]
      },
      {
        id: "outside",
        t: "Lawns & evenings",
        d: "Cricket at sunrise, a bonfire after dark, and someone awake all night if you need them.",
        img: "https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=1200&q=72",
        ids: ["lawn", "bonfire", "music", "games", "parking", "caretaker"]
      }
    ]
  },
  /* ------------------------------------------------------------------------
     VILLA LISTING CARDS: rate + rating are display-only and never show a
     number unless you fill them in. Leave rate as "" and the card says
     "on request" and pushes the guest to WhatsApp, which is the safe default
     for a new property. Paste the owner's real nightly rate to show an amount.
     ------------------------------------------------------------------------ */
  rates: {
    currency: "₹",
    suffix: "/ night",
    onRequestLabel: "Rate on request",
    negotiableLabel: "Negotiable on WhatsApp",
    note: "Rates move with the season and the nights you book. Ask and the owner negotiates.",
    showRating: true
  },
  listing: {
    eyebrow: "Top 6 Villas in Karjat",
    headingLine1: "Featured",
    headingLine2: "Stays",
    intro: "Six private pool villas on one property, all booked direct with the owner. No platform rate, no broker, no shared lead.",
    cardCta: "Ask for a rate",
    locationSuffix: "Karjat"
  },
  /* ------------------------------------------------------------------------
     VILLA DETAIL PAGE copy. Edit any label here and it changes everywhere.
     ------------------------------------------------------------------------ */
  detail: {
    aboutTitle: "About this villa",
    aboutEyebrow: "The villa",
    amenitiesTitle: "Amenities",
    amenitiesEyebrow: "What's inside",
    metaLabels: { bedrooms: "Bedrooms", capacity: "Capacity", food: "Food", timing: "Check-in / out" },
    foodValue: "Veg / Non-Veg",
    bookDirect: {
      eyebrow: "Book direct",
      title: "Book direct. Pay less.",
      points: [
        "No platform booking fee, ever",
        "No broker in the middle, no shared lead",
        "The owner negotiates, so ask for a deal",
        "Final rate quoted on WhatsApp, in writing"
      ],
      note: "Fill the form and it lands straight in the owner's WhatsApp with your dates, headcount and any add-ons. Nothing is charged here."
    },
    addonHint: "Optional add-ons are listed in the form. Nothing is bundled into the rate, the owner quotes what is available for your dates.",
    fixturesLink: "See the full fixtures list",
    availabilityLabel: "Availability",
    carouselHint: "Swipe to explore the villa"
  },
  /* ------------------------------------------------------------------------
     FIXTURES: the in-villa fittings list. Every group and item is editable.
     Set demoNote to "" to hide the template disclaimer once it's verified.
     ------------------------------------------------------------------------ */
  fixtures: {
    eyebrow: "Villa fixtures",
    heading: "Fitted out before you arrive",
    intro: "Beyond the pools and lawns, this is what is already inside the villa. Name anything specific on WhatsApp and the owner confirms it for the villa you pick.",
    demoNote: "",
    footnote: "Fixtures differ slightly villa to villa. Mention one on WhatsApp and it is confirmed before you pay anything.",
    groups: [
      {
        id: "comfort", icon: "☾", t: "Bedrooms & comfort",
        items: [
          "Split air-conditioning in every bedroom",
          "Fresh linen, quilts and pillows per bed",
          "Bath towel and hand towel per guest",
          "Hot water geyser in every bathroom",
          "Extra mattress and floor bedding on request",
          "Bedside charging points and reading lamps"
        ]
      },
      {
        id: "dining", icon: "❋", t: "Kitchen & dining",
        items: [
          "Refrigerator with freezer space",
          "Gas hob, basic utensils and crockery",
          "Water purifier plus 20L drinking water cans",
          "Dining table for 8, extra seating on request",
          "Electric kettle, chai and coffee kit",
          "Barbecue grill with coal and tools"
        ]
      },
      {
        id: "outdoors", icon: "☼", t: "Pools & outdoors",
        items: [
          "Private pool cleaned each morning",
          "Pool floats, noodles and a step ladder",
          "Sun loungers, umbrellas and a covered sit-out",
          "Bonfire pit with seating and dry wood",
          "String lights and garden lighting",
          "Cricket set, frisbee and carrom board"
        ]
      },
      {
        id: "media", icon: "♫", t: "Sound, screen & games",
        items: [
          "Bluetooth speaker for the lawn and poolside",
          "Table tennis in the Signature and Emerald villas",
          "Projector and mic for offsites and screenings",
          "Television with streaming apps",
          "Board games, playing cards and a chess set",
          "Wi-Fi across the villa and garden"
        ]
      },
      {
        id: "safety", icon: "▣", t: "Safety & service",
        items: [
          "Caretaker on the property overnight",
          "CCTV at the gate and parking area",
          "First-aid kit and basic medicines",
          "Backup power for lights and fans",
          "Gated on-site parking for 8 cars",
          "Torches and umbrellas through monsoon"
        ]
      },
      {
        id: "asked", icon: "◇", t: "Often asked for",
        items: [
          "Travel cot and high chair for infants",
          "Iron and ironing board",
          "Yoga mats for morning sessions",
          "Hair dryers in every bathroom",
          "Extra pool towels and bath towels",
          "Ice, soft drinks and dessert storage"
        ]
      }
    ]
  },
  /* ------------------------------------------------------------------------
     OPTIONAL ADD-ONS: rendered as selectable cards and pushed into the
     WhatsApp booking message. quoteOnly items never show a number. demoPrice
     items are labelled as indicative demo rates. Edit freely.
     ------------------------------------------------------------------------ */
  addons: {
    eyebrow: "Optional add-ons",
    heading: "Build the stay you actually want",
    intro: "Nothing below is bundled into the villa rate. Pick what you will use, send it with your enquiry, and the owner confirms which ones are free for your dates.",
    demoNote: "Optional extras, not part of the villa rate. Availability and every amount are quoted by the owner for your dates on WhatsApp, in writing, before anything is confirmed.",
    quoteLabel: "Quoted on WhatsApp",
    demoPriceLabel: "indicative demo",
    selectedLabel: "selected",
    emptyHint: "Tap a card and it gets added to your WhatsApp enquiry.",
    ctaLabel: "Send selected",
    clearLabel: "Clear",
    items: [
      { id: "candlelight", t: "Candlelight dinner", d: "Table for two by the pool, candles, florals and a set menu.", tag: "Couples", quoteOnly: true },
      { id: "decor", t: "Birthday decor & cake", d: "Balloon arch, name banner and a half-kilo cake of your choice.", tag: "Celebration", quoteOnly: true },
      { id: "dj", t: "DJ & sound system", d: "DJ with speakers and lights on the lawn, usually a four-hour set.", tag: "Popular", quoteOnly: true },
      { id: "bbq", t: "Barbecue night", d: "Grill, coal and a veg or non-veg skewer platter for the group.", tag: "Food", quoteOnly: true },
      { id: "pickup", t: "Station or airport pickup", d: "Cab from Karjat station, Panvel or Mumbai, timed to your check-in.", tag: "Travel", quoteOnly: true },
      { id: "chef", t: "Private chef / live counter", d: "A cook doing chaat, pasta or tandoor live in front of your group.", tag: "Food", quoteOnly: true },
      { id: "shoot", t: "Photographer for a shoot", d: "Two-hour pre-wedding, maternity or family shoot on the property.", tag: "Photos", quoteOnly: true },
      { id: "haldi", t: "Haldi or mehndi setup", d: "Marigold backdrop, low seating and a mehndi artist for the afternoon.", tag: "Functions", quoteOnly: true },
      { id: "early", t: "Early check-in / late check-out", d: "Often possible on weekdays. Needs a free night on either side.", tag: "Timing", quoteOnly: true },
      { id: "breakfast", t: "Poolside breakfast", d: "Poha, upma, eggs, fruit and chai served by the pool at 8.", tag: "Food", quoteOnly: true },
      { id: "cabs", t: "Local sightseeing cab", d: "Half-day cab to Bhimashankar, Kondana or the nearby dams.", tag: "Travel", quoteOnly: true }
    ]
  },
  gallery: [
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=70",
    "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=70"
  ],
  galleryFallback: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=70",
  villaFallback: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=70",
  villas: [
    {
      id: "signature",
      name: "Signature Pool & Jacuzzi Villa",
      tag: "Our flagship",
      rating: 4.9,
      rate: "",
      amenityIds: ["pool", "jacuzzi", "bonfire", "food", "ac", "lawn", "parking", "music"],
      blurb: "The one people rebook. A deep blue pool, a jacuzzi under a pergola, and a terrace that opens to the valley.",
      bedrooms: 4, capacity: 16, pool: "Pool + jacuzzi", lawn: "2 lawns",
      image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1400&q=72",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1587985064135-0366536eab42?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Jacuzzi, hot water refill on request", "Poolside bar counter", "Indoor games: carrom, cards, table tennis"]
    },
    {
      id: "mist-ridge",
      name: "Mist Ridge Pool Farmhouse",
      tag: "Best for groups",
      rating: 4.8,
      rate: "",
      amenityIds: ["pool", "bonfire", "food", "ac", "lawn", "parking", "wifi", "caretaker"],
      blurb: "A farmhouse footprint on the higher plot. Mornings arrive as fog rolling over the ridge.",
      bedrooms: 3, capacity: 12, pool: "Private pool", lawn: "1 large lawn",
      image: "https://images.unsplash.com/photo-1587985064135-0366536eab42?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1587985064135-0366536eab42?auto=format&fit=crop&w=1400&q=72",
        "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Ridge-facing sunrise deck", "Bonfire pit with seating for 20", "Farm-style kitchen, cook included"]
    },
    {
      id: "palm-courtyard",
      name: "Palm Courtyard Retreat",
      tag: "Quietest corner",
      rating: 4.7,
      rate: "",
      amenityIds: ["pool", "food", "ac", "lawn", "parking", "wifi", "hotwater", "caretaker"],
      blurb: "A walled courtyard of palms, a small reflecting pool, and rooms that stay cool all afternoon.",
      bedrooms: 2, capacity: 8, pool: "Courtyard pool", lawn: "Paved courtyard",
      image: "https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?auto=format&fit=crop&w=1400&q=72",
        "https://images.unsplash.com/photo-1615880484746-a134be9a6ecf?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Couples and small families", "Private sit-out with swing", "Closest to the village trail"]
    },
    {
      id: "emerald-lawn",
      name: "Emerald Lawn & Pool Estate",
      tag: "Biggest lawn",
      rating: 4.8,
      rate: "",
      amenityIds: ["pool", "bonfire", "food", "ac", "lawn", "parking", "music", "games"],
      blurb: "Built for the loud ones. A wide lawn, a long pool, and enough space for a sangeet or a reunion dinner.",
      bedrooms: 5, capacity: 20, pool: "Long private pool", lawn: "Event lawn for 60",
      image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=72",
        "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Corporate offsites and reunions", "Projector and mic on request", "Dining for 24 under one roof"]
    },
    {
      id: "river-breeze",
      name: "River Breeze Bungalow",
      tag: "Entry price",
      rating: 4.7,
      rate: "",
      amenityIds: ["pool", "food", "ac", "lawn", "parking", "hotwater", "wifi", "caretaker"],
      blurb: "The easy one. Two rooms, a plunge pool, and the sound of water somewhere below the property.",
      bedrooms: 2, capacity: 6, pool: "Plunge pool", lawn: "Shared garden",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=72",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Most affordable of the six", "Great for a first Karjat trip", "Walk to the village trail"]
    },
    {
      id: "sunset-terrace",
      name: "Sunset Terrace Pool Villa",
      tag: "Best views",
      rating: 4.9,
      rate: "",
      amenityIds: ["pool", "jacuzzi", "bonfire", "food", "ac", "lawn", "music", "wifi"],
      blurb: "An upper deck, daybeds under canvas, and the whole western sky every evening at 6:40.",
      bedrooms: 3, capacity: 10, pool: "Private pool", lawn: "Terrace + lawn",
      image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1400&q=72",
      images: [
        "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=70",
        "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=70"
      ],
      highlights: ["Sunset-facing terrace", "Anniversary and proposal favourite", "Candlelight dinner setup on request"]
    }
  ],
  occasions: ["Family Getaway", "Friends Reunion", "Birthday Party", "Corporate Outing", "Anniversary / Celebration"],
  foodTypes: ["Pure Veg", "Non-Veg", "Veg & Non-Veg"],

  /* ------------------------------------------------------------------------
     LIMITED-TIME OFFERS.
     Nothing here invents a discount, a percentage or an expiry date. Each card
     is a booking *prompt*: it tells the guest what kind of deal the owner is
     usually open to, and the real number comes back on WhatsApp. When the owner
     confirms a live offer for a month, put the exact terms in that item's
     `terms` field and they show on the card. Leave `terms` empty and the card
     honestly says "quoted per enquiry".
     ------------------------------------------------------------------------ */
  offers: {
    eyebrow: "Limited-time offers",
    headingLine1: "Weekday",
    headingLine2: "escapes",
    intro: "The owner holds a few weekday slots back each month and prices those directly, without a platform in the middle. Ask for this month's rate and you get the exact number in writing, not a countdown timer.",
    confirmedLabel: "Owner-confirmed",
    quoteOnlyLabel: "Quoted per enquiry",
    disclaimer: "No discount and no expiry date is published here until the owner confirms it for your dates. Every card below is a quote request, not a live price.",
    cta: "Ask about offers on WhatsApp",
    items: [
      {
        id: "weekday-escape",
        tag: "Weekday escape",
        title: "Midweek, straight from the owner",
        desc: "Monday to Thursday arrivals are the easiest to negotiate. One owner, one number, no broker adding a cut on top of the rate.",
        chips: ["0% broker fee", "Mon to Thu", "Direct from owner"],
        cta: "Ask for this month",
        terms: ""
      },
      {
        id: "group-stay",
        tag: "Group stay",
        title: "One group, one clean rate",
        desc: "Six villas sleeping 6 to 20 guests each. On a multi-night group booking the owner would rather agree one combined rate than six separate ones, so ask.",
        chips: ["2+ nights", "Up to 20 guests", "6 villas"],
        cta: "Check my dates",
        terms: ""
      },
      {
        id: "gap-week",
        tag: "Last-minute",
        title: "Filling a gap week",
        desc: "When a villa sits empty this week the owner would rather talk than sit on it. Send the dates you have and ask what is still open.",
        chips: ["This week", "Any villa", "Owner's call"],
        cta: "Ask what's open",
        terms: ""
      }
    ],
    direct: {
      eyebrow: "Why guests book direct",
      stats: [
        { k: "6", v: "Handpicked villas", icon: "home" },
        { k: "0", v: "Brokers or shared leads", icon: "shield" },
        { k: "24×7", v: "Owner + villa concierge", icon: "chat" },
        { k: "1", v: "Owner, one direct price", icon: "phone" }
      ],
      note: "Every enquiry lands in the owner's own WhatsApp. No aggregator, no call centre, no commission added on top of the rate."
    }
  },

  /* ------------------------------------------------------------------------
     VILLA FILMS: the video experience block for the top featured villas.
     The default clips are illustrative resort footage standing in for the
     property's own film, so `illustrative: true` shows the preview label.
     Paste the villa's real clip into `src` and set illustrative:false.
     ------------------------------------------------------------------------ */
  films: {
    eyebrow: "Experience it first",
    headingLine1: "Walk the villa",
    headingLine2: "before you book",
    intro: "A short clip beats twenty photos. Pick a villa, watch the pool deck and the rooms in motion, then ask for the rate.",
    hint: "Tap a villa to change the film",
    previewLabel: "Preview footage",
    disclaimer: "Preview footage, not shot at this specific villa. Ask on WhatsApp and the owner sends the real walkthrough clip, filmed on the property.",
    fallbackNote: "Video could not load on this connection. The photos in the gallery below still show the property.",
    items: [
      {
        id: "signature-film",
        villaId: "signature",
        title: "Signature Pool & Jacuzzi Villa",
        meta: "Pool + jacuzzi · 4 bedrooms · sleeps 16",
        src: "https://videos.pexels.com/video-files/8960469/8960469-hd_1920_1080_30fps.mp4",
        poster: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=75",
        illustrative: true
      },
      {
        id: "mist-film",
        villaId: "mist-ridge",
        title: "Mist Ridge Pool Farmhouse",
        meta: "Private pool · 3 bedrooms · sleeps 12",
        src: "https://videos.pexels.com/video-files/8960469/8960469-hd_1920_1080_30fps.mp4",
        poster: "https://images.unsplash.com/photo-1587985064135-0366536eab42?auto=format&fit=crop&w=1600&q=75",
        illustrative: true
      },
      {
        id: "emerald-film",
        villaId: "emerald-lawn",
        title: "Emerald Lawn & Pool Estate",
        meta: "Long private pool · 5 bedrooms · sleeps 20",
        src: "https://videos.pexels.com/video-files/8960469/8960469-hd_1920_1080_30fps.mp4",
        poster: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1600&q=75",
        illustrative: true
      }
    ]
  },

  /* ------------------------------------------------------------------------
     GOOGLE REVIEWS / TESTIMONIALS.
     Reviews cannot legally or honestly be invented. Paste the property's
     verified Google Business review link into `googleUrl` (and the real rating
     and count) and the section becomes a real link-out to the live feed.
     Leave it empty and the section shows a labelled placeholder instead of
     fake quotes. `guestNotes` is only for quotes the owner can actually source.
     ------------------------------------------------------------------------ */
  reviews: {
    eyebrow: "Guest reviews",
    headingLine1: "What guests",
    headingLine2: "say",
    intro: "Ratings and reviews come from the property's own Google Business profile, once that profile is confirmed. Nothing on this page is a made-up quote.",
    googleUrl: "",
    googleLabel: "Read reviews on Google",
    googleRating: "",
    googleCount: "",
    placeholderTitle: "Google reviews not connected yet",
    placeholderBody: "This block is wired for the owner's Google Business review link. Paste it into villaConfig.reviews.googleUrl and the verified star rating, review count and a button through to the live review feed appear here.",
    placeholderHint: "Owner to confirm: Google Business Profile review URL",
    placeholderAction: "Ask the owner for review links",
    guestNotesTitle: "Guest notes",
    guestNotesHint: "Only quotes the owner can source are listed here. Add them in villaConfig.reviews.guestNotes.",
    guestNotes: []
  },

  /* ------------------------------------------------------------------------
     ALSO LIKE: the horizontal "more villas you may like" rail on a villa page.
     ------------------------------------------------------------------------ */
  alsoLike: {
    heading: "More villas you may like",
    hint: "Swipe for more",
    cta: "View this villa"
  },

  /* ------------------------------------------------------------------------
     RESORT EXPERIENCES: the three or four things guests actually do here.
     Availability differs villa to villa, so the note stays visible.
     ------------------------------------------------------------------------ */
  experiences: {
    eyebrow: "Resort experiences",
    headingLine1: "Made for",
    headingLine2: "slow weekends",
    intro: "Four things guests actually do here, roughly in the order a weekend takes them.",
    cta: "Explore all experiences",
    note: "Which of these comes with your villa depends on the villa and the date. Confirm on WhatsApp before you plan around it.",
    items: [
      { t: "Private pool", img: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=900&q=70", d: "Every villa has its own pool, cleaned each morning. No shared deck, no other guests in your water.", meta: "All six villas" },
      { t: "Jacuzzi nights", img: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=70", d: "Heated bubble tubs in the Signature and Sunset villas, best after the bonfire has died down.", meta: "Signature · Sunset" },
      { t: "Lawn & bonfire", img: "https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=900&q=70", d: "Dry wood, string lights, and enough lawn for cricket at sunrise or a mehndi in the afternoon.", meta: "Evenings, weather permitting" },
      { t: "Fresh meals", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=70", d: "Poha and chai in the morning, a Maharashtrian thali at lunch, barbecue or chicken curry at night. Pure veg, non-veg or both.", meta: "In-house kitchen" }
    ]
  },

  concierge: {
    greeting: "Hi! I'm the Nature Side Villa concierge. Ask me about rates, food, timings, the pool or how to reach us.",
    quickReplies: ["Rates & negotiation", "Veg / Non-veg food", "Check-in timings", "Add-ons & extras", "What's inside?", "Pool & jacuzzi", "Where is it?", "Talk to owner"],
    rules: [
      { k: ["rate", "price", "cost", "tariff", "charge", "kitna", "rent", "negotiat", "discount", "deal", "budget"], a: "Rates change with the season, the villa and how many nights you stay. Because the owner handles every enquiry personally, there's real room to negotiate on a direct call. Tell me your dates on WhatsApp and you'll get a number straight from him, not a broker markup." },
      { k: ["veg", "non-veg", "nonveg", "food", "khana", "meal", "breakfast", "dinner", "lunch", "menu"], a: "We cook in-house. Choose Pure Veg, Non-Veg, or Veg & Non-Veg when you book. Typical spread: poha and chai in the morning, a full Maharashtrian thali for lunch, and barbecue or chicken curry at night. Tell us about allergies when you message." },
      { k: ["check-in", "checkin", "check in", "check-out", "checkout", "check out", "time", "timing", "kab"], a: "Check-in is 1:00 PM and check-out is 11:00 AM. Early check-in or a late check-out is often possible on weekdays, just ask the owner when you message." },
      { k: ["where", "location", "address", "reach", "directions", "map", "kaha", "distance", "how far"], a: "Savele Village, on the Karjat-Murbad Road, Karjat 410201. Roughly 2 hours from Mumbai, 1 hr 45 from Pune and 1 hr 30 from Navi Mumbai. The map on this page opens straight into Google Maps for turn-by-turn." },
      { k: ["pool", "jacuzzi", "swim", "tub", "water"], a: "Every villa has its own private pool, cleaned each morning. The Signature and Sunset villas also have a jacuzzi. Pools are for guests only, no outside visitors, which is why they stay clean." },
      { k: ["owner", "call", "talk", "whatsapp", "contact", "number", "book"], a: "You're one tap away. The number at the top and bottom of this page is the owner's own WhatsApp and phone, answered 24×7. No call centre in between." },
      { k: ["bonfire", "campfire", "dj", "music", "party", "birthday", "decor"], a: "Bonfire is on the house for evening stays (dry wood, subject to weather). DJ, decor, cake and candlelight dinner are arranged on request, usually at cost. Mention it while booking so it's ready when you arrive." },
      { k: ["add-on", "addon", "add on", "extra", "extras", "candlelight", "candle", "cake", "pickup", "chef", "cook", "photo", "shoot", "haldi", "mehndi", "breakfast", "sightseeing"], a: "Optional add-ons are on this page in the Add-ons section: candlelight dinner, decor and cake, DJ, barbecue, station pickup, live counters, a photographer, haldi or mehndi setup, early check-in, poolside breakfast and sightseeing cabs. Tap what you want there and it lands in your WhatsApp message. Prices are quoted by the owner for your dates, any number shown is indicative only." },
      { k: ["fixture", "fixtures", "inside", "what's there", "furnish", "linen", "towel", "wifi", "wi-fi", "internet", "geyser", "hot water", "kitchen", "utensil", "crockery", "fridge", "projector", "carrom", "table tennis", "ac ", "air condition", "cctv", "safety", "caretaker"], a: "The Fixtures section lists what's already inside: AC bedrooms with linen and towels, geyser in every bathroom, fridge, hob and crockery, purifier and water cans, barbecue grill, pool floats and loungers, Bluetooth speaker, games and projector, plus caretaker, CCTV and backup power. Slight differences villa to villa, so name the one you need on WhatsApp and it is confirmed." }
    ],
    fallback: "I can help with rates, food, check-in and check-out timings, the pools, bonfire, fixtures inside the villa, optional add-ons and directions. For anything else, the owner answers directly on WhatsApp, usually within minutes.",
    escalateLabel: "Ask the owner on WhatsApp"
  }
};