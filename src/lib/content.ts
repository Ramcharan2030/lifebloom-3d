// All copy and figures are taken from the project brochure page.

export const PROJECT = {
  name: "A Life in Bloom",
  codename: "NVT Codename A Life in Bloom",
  developer: "NVT Quality Lifestyle",
  tagline:
    "A home should be more than just a roof over your head. It should provide the perfect environment for life to flourish.",
  rera: "PRM/KA/RERA/1251/308/PR/121026/009009",
  phone: "080-473-61786",
};

export const SPECS = [
  { k: "Project Area", v: "10 Acres", n: "Two phases" },
  { k: "Phase-wise Area", v: "7 + 3 Acres", n: "Phase 1 · Phase 2" },
  { k: "Configuration", v: "4 & 5 BHK Villas", n: "G + 2 floors with private lift provision" },
  { k: "Unit Sizes", v: "3,752 – 4,432 sq.ft.", n: "Super built-up area" },
  { k: "No. of Units", v: "100 Villas", n: "70 in Phase 1 · 30 in Phase 2" },
  { k: "Price", v: "₹5.73 Cr* – ₹7.05 Cr*", n: "Price locked at EOI" },
  { k: "Location", v: "Varthur–Sarjapur Road", n: "Near Greenwood High International School, East Bangalore" },
  { k: "Status", v: "Pre-Launch", n: "EOI open" },
];

export type Chapter = {
  id: string;
  rail: string;
  eyebrow: string;
  title: string;
  body: string;
  points?: string[];
  image?: { src: string; alt: string };
  side: "left" | "right";
};

export const CHAPTERS: Chapter[] = [
  {
    id: "aerial",
    rail: "Overview",
    eyebrow: "",
    title: "",
    body: "",
    side: "left",
  },
  {
    id: "arrival",
    rail: "Arrival",
    eyebrow: "01 — The Arrival",
    title: "A gateway that sets the tone",
    body: "The master plan centres on a welcoming Clubhouse and Arrival Plaza. An entry gateway with a security kiosk opens onto the plaza and its water feature, with visitor parking kept close to the gate.",
    points: ["Arrival Plaza", "Entry Gateway with Security Kiosk", "Water Feature", "Visitor Parking"],
    image: { src: "/images/community.webp", alt: "Low-density villa community streetscape" },
    side: "right",
  },
  {
    id: "club",
    rail: "Clubhouse",
    eyebrow: "02 — The Whispering Club",
    title: "The clubhouse at the heart of it",
    body: "Reception, a multi-purpose hall and a coworking area sit alongside indoor games, table tennis, badminton and squash courts, a gym and an activity room — finished with a landscaped terrace and a swimming pool.",
    points: ["Swimming Pool", "Gymnasium", "Coworking Space", "Badminton & Squash", "Landscaped Terrace"],
    image: { src: "/images/clubhouse.webp", alt: "The Whispering Club clubhouse" },
    side: "left",
  },
  {
    id: "gardens",
    rail: "Gardens",
    eyebrow: "03 — Leisure Zones",
    title: "Streets that open onto gardens",
    body: "Villa blocks are laid out in landscaped rows around a central green. A scenic walkway threads past the Floral Garden, a pavilion for readers, the Palm Swing Court, the Hammock Garden and a quiet gazebo.",
    points: ["Floral Garden", "Readers' Zone", "Palm Swing Court", "Hammock Garden", "Gazebo"],
    image: { src: "/images/floral.webp", alt: "Flower-themed gated community" },
    side: "right",
  },
  {
    id: "play",
    rail: "Playscapes",
    eyebrow: "04 — Playscapes, Parks & Wellness",
    title: "Room to play, pause and perform",
    body: "The second green holds the Kids' Play Area, tot-lot and sand pit, a yoga deck and outdoor gym, the Birds' Park and tree parks, an amphitheatre, the community lawn and a skating rink.",
    points: ["Kids' Play Area", "Yoga Deck", "Birds' Park", "Amphitheatre", "Community Lawn"],
    side: "left",
  },
  {
    id: "villa",
    rail: "The Villa",
    eyebrow: "05 — The Bluebell · 5 BHK",
    title: "Brick, bloom and three floors of home",
    body: "Bluebell villas sit on 32′ × 74′ plots facing East and West, with 4,432 sq.ft. of built-up area. Every villa has a private backyard, terrace, skylight and a personal lift.",
    points: ["4,432 sq.ft. built-up", "2,368 sq.ft. land", "G + 2 floors", "Private lift"],
    image: { src: "/images/hero.webp", alt: "Villa street elevation" },
    side: "right",
  },
  {
    id: "ground",
    rail: "Ground Floor",
    eyebrow: "06 — Ground Floor",
    title: "Living that spills into the backyard",
    body: "A private backyard opens from the dining and kitchen, with a dedicated kitchen yard, powder room and a servant room with its own toilet. Bedroom 1 has an attached bathroom and walk-in wardrobe. A living room, foyer, front garden and covered parking for two cars complete the floor.",
    image: { src: "/images/backyard.webp", alt: "Private backyard" },
    side: "left",
  },
  {
    id: "first",
    rail: "First Floor",
    eyebrow: "07 — First Floor",
    title: "Two suites and a family lounge",
    body: "Bedrooms 2 and 3 each come with an attached toilet, walk-in wardrobe and private balcony. A family lounge sits between them, with seamless lift access for everyone.",
    side: "right",
  },
  {
    id: "terrace",
    rail: "Terrace Floor",
    eyebrow: "08 — Terrace Floor",
    title: "A terrace made for evenings",
    body: "A fourth bedroom with its own balcony and bathroom, a media room, and a skylight above the staircase. The private terrace stretches 28′9″ × 10′11″ — one of the largest private outdoor spaces in any villa in the area.",
    image: { src: "/images/skydeck.webp", alt: "Private sky deck" },
    side: "left",
  },
  {
    id: "plan",
    rail: "Master Plan",
    eyebrow: "09 — The Master Plan",
    title: "A living canvas of homes and gardens",
    body: "Phase 1 spreads across 7 acres, with a dedicated 3-acre parcel alongside set aside for Phase 2 so the community grows as one.",
    points: ["Bluebell · 32′ × 74′ · East & West", "Carnation · 32′ × 62′ · North"],
    side: "right",
  },
];

export const HIGHLIGHTS = [
  { src: "/images/backyard.webp", t: "Private backyard", d: "Opens straight off the dining and kitchen in every villa." },
  { src: "/images/skydeck.webp", t: "Private sky deck", d: "A 28′9″ × 10′11″ terrace on the top floor." },
  { src: "/images/hero.webp", t: "Private lift", d: "A personal lift serving all three floors of every villa." },
  { src: "/images/community.webp", t: "Low-density living", d: "100 villas across 10 acres in a region of high-rises." },
  { src: "/images/clubhouse.webp", t: "The Whispering Club", d: "Pool, gym, coworking, courts and indoor games." },
  { src: "/images/floral.webp", t: "Flower-themed community", d: "Carnation and Bluebell villas around a Floral Garden." },
  { src: "/images/schools.webp", t: "Schools next door", d: "Right beside Greenwood High International School." },
  { src: "/images/metro.webp", t: "Metro at 3 minutes", d: "Upcoming Dommasandra Metro Station nearby." },
];

export const AMENITIES = [
  "Floral Garden", "Birds' Park", "Hammock Garden", "Readers' Zone", "Kids' Play Area",
  "Palm Swing Court", "Amphitheatre", "Party Lawn", "Squash Court", "Gymnasium",
  "Coworking Space", "Badminton Court", "Swimming Pool", "Indoor Games", "Landscaped Terrace",
];

export const ZONES = [
  { n: "Clubhouse", d: "Reception, Multi-Purpose Hall, Coworking Area, Indoor Games, Table Tennis, Badminton Court, Gym, Squash Court, Activity Room, Landscaped Terrace and Swimming Pool." },
  { n: "Leisure Zones", d: "Walkway, Community Lawn, Pavilion, Gazebo, Amphitheatre, Seating Niches and Palm Swing Court." },
  { n: "Wellness Area", d: "Outdoor Gym and Yoga Deck." },
  { n: "Parks", d: "Tree Parks and the Birds' Park." },
  { n: "Playscapes", d: "Play Lawn, Kids' Play Area, Tot-Lot, Sand Pit, Game Deck, Cricket Pitch, Half Basketball Court, Tennis Court and Skating Rink." },
];

export const VILLAS = [
  {
    name: "Carnation", bhk: "4 BHK", dim: "32′ × 62′", built: "3,752 sq.ft.", land: "1,924 sq.ft.",
    facing: "North", price: "₹5.73 – ₹5.98 Cr*", plan: "/images/plan-carnation.webp", color: "#f29ac0",
  },
  {
    name: "Bluebell", bhk: "5 BHK", dim: "32′ × 74′", built: "4,432 sq.ft.", land: "2,368 sq.ft.",
    facing: "East, West", price: "₹6.80 – ₹7.05 Cr*", plan: "/images/plan-bluebell.webp", color: "#2f8fd8",
  },
];

export const LOCATION: { group: string; items: [string, string][] }[] = [
  {
    group: "Schools",
    items: [
      ["Global Indian International School", "4 mins"], ["TISB", "5 mins"], ["Greenwood High School", "5 mins"],
      ["United World Academy", "6 mins"], ["Oakridge International", "6 mins"], ["TCIS Whitefield", "7 mins"],
      ["Inventure Academy", "7 mins"], ["The Foundation School, Gunjur", "8 mins"], ["Chrysalis High School", "9 mins"],
      ["NPS Varthur", "14 mins"], ["Vibgyor High School", "16 mins"], ["NPS East", "18 mins"],
      ["Ryan International", "20 mins"], ["DPS East", "22 mins"],
    ],
  },
  {
    group: "Hospitals",
    items: [
      ["The Eye Foundation, Whitefield", "10 mins"], ["Apollo Hospital, Sarjapur Road", "12 mins"],
      ["Manipal Hospital, Varthur Road", "22 mins"], ["Cloudnine Hospital, Sarjapur Road", "24 mins"],
      ["Manipal Hospital, Sarjapur Road", "28 mins"], ["Motherhood Hospital, Sarjapur", "30 mins"],
      ["Vydehi Hospital", "35 mins"],
    ],
  },
  {
    group: "IT Hubs",
    items: [
      ["Wipro, Sarjapur", "14 mins"], ["Sigma Soft Tech Park", "24 mins"], ["Microsoft Corporation (India)", "30 mins"],
      ["Brigade Tech Park", "38 mins"], ["Cessna Business Park", "38 mins"], ["Prestige Tech Park", "39 mins"],
      ["ITPL", "41 mins"], ["Embassy Tech Village", "41 mins"],
    ],
  },
  {
    group: "Malls",
    items: [
      ["Confident Square Mall", "12 mins"], ["Forum The Prestige City", "16 mins"], ["Nexus Whitefield", "28 mins"],
      ["VR Whitefield", "43 mins"], ["Phoenix Marketcity Whitefield", "45 mins"], ["Nexus Shantiniketan", "46 mins"],
    ],
  },
  {
    group: "Roads & Metro",
    items: [
      ["Whitefield–Sarjapur Road", "Direct access"], ["Varthur–Sarjapur Road", "Direct access"],
      ["Upcoming Dommasandra Metro", "3 mins"], ["Outer Ring Road (ORR)", "30 mins"],
      ["Kempegowda International Airport", "90 mins"],
    ],
  },
];

export const STEPS = [
  ["Submit an Enquiry", "Fill out the enquiry form if you are interested in a Carnation or Bluebell villa. The sales team will guide you through the next steps."],
  ["Site Visit", "Book a guided site visit to explore the location, layout and villa designs up close."],
  ["Register Your EOI", "The sales team assists you in completing your formal Expression of Interest registration."],
  ["Price Locked at EOI", "The price you confirm at EOI is guaranteed when formal bookings start."],
  ["Receive Project Details", "Floor plans, pricing and site specifics, with updates as the launch approaches."],
  ["Priority Allotment", "EOI registrants usually get first pick of units once formal bookings start."],
  ["Booking & Documentation", "Choose your villa, complete the booking and paperwork at the price you secured."],
];

export const FAQS: [string, string][] = [
  ["What is NVT Codename A Life in Bloom?", "A low-density villa community by NVT Quality Lifestyle on Varthur–Sarjapur Road, next to Greenwood High International School in East Bengaluru. It spans 10 acres with villas in two styles: the Carnation (4 BHK) and the Bluebell (5 BHK)."],
  ["Is it the same as NVT Whispering Hues?", "Yes. A Life in Bloom is the name used during the pre-launch phase, before the project officially launches as NVT Whispering Hues."],
  ["What are the villa prices?", "Villas range from ₹5.73 Cr to ₹7.05 Cr depending on the villa type."],
  ["What types and sizes are available?", "The Carnation is a 4 BHK with 3,752 sq.ft. of built-up area facing North. The Bluebell is a 5 BHK with 4,432 sq.ft. of built-up area in East and West orientations."],
  ["How many villas are there in total?", "100 villas — 70 in Phase 1 and 30 in Phase 2."],
  ["Do the villas have a private lift?", "Yes. Each villa has its own private lift, plus a backyard, terrace and skylight."],
  ["Is the project RERA approved?", "Yes, under PRM/KA/RERA/1251/308/PR/121026/009009."],
  ["Does registering an EOI lock in the price?", "Yes. The price at EOI is locked, so you can secure your unit at that same price when formal bookings open."],
  ["How close is the metro?", "The upcoming Dommasandra Metro Station is about 1 km away."],
  ["Who is the developer?", "NVT Quality Lifestyle, part of the NVT Group. With over 30 years of experience, they have delivered more than 3 million sq.ft. of residential space, with 5 million sq.ft. under development."],
];
