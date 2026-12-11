// Walking routes. Scroll moves the camera along a route's points.
// World units are metres; eye height is ~1.6 m above whatever floor you stand on.
import { HERO, PARK1, PARK2, SLOTS, type VillaSlot } from "./layout";
import { VILLA_INFO, villaSpec } from "./villaSpec";

type V3 = [number, number, number];

export type WP = {
  p: V3;
  look?: V3;
  fov?: number;
  /** scroll spent standing still at this point (in "weight" units) */
  hold?: number;
  /** override scroll spent moving from this point to the next */
  w?: number;
  place?: string;
  sub?: string;
  chapter?: string;
};

// Villa floor levels (top of each slab, local y)
export const LG = 0.35;
export const L1 = 3.65;
export const L2 = 6.95;
const EG = LG + 1.6;
const E1 = L1 + 1.6;
const E2 = L2 + 1.6;

/** Villa-local -> world (local +z is the villa's front). */
export const vwAt = (s: VillaSlot, x: number, y: number, z: number): V3 => {
  const c = Math.cos(s.rot);
  const n = Math.sin(s.rot);
  return [s.x + x * c + z * n, y, s.z - x * n + z * c];
};
export const toLocalAt = (s: VillaSlot, wx: number, wz: number) => {
  const c = Math.cos(s.rot);
  const n = Math.sin(s.rot);
  const dx = wx - s.x;
  const dz = wz - s.z;
  return { x: dx * c - dz * n, z: dx * n + dz * c };
};

// ------------------------------------------------------------- segments ----
const ARRIVAL: WP[] = [
  { p: [-250, 150, 240], look: [-10, 0, 0], fov: 42, hold: 1.4, chapter: "Arrival" },
  { p: [-232, 55, 95], look: [-185, 0, 30], fov: 48, w: 2.6 },
  { p: [-205, 9, 38], look: [-185, 3, 25], fov: 56, w: 1.6 },
];
const GATE: WP[] = [
  {
    p: [-212, 1.8, 25], look: [-180, 2.8, 25], fov: 58, hold: 0.8,
    place: "Entry Gateway", sub: "Gated entry with a security kiosk, straight off Varthur–Sarjapur Road.",
  },
  { p: [-181, 1.75, 24.5], look: [-165, 1.8, 22] },
  {
    p: [-170, 1.8, 21.5], look: [-151.7, 1.2, 25], hold: 0.7,
    place: "Arrival Plaza", sub: "A water feature welcomes you, with visitor parking close to the gate.",
  },
];
const CLUB: WP[] = [
  {
    p: [-163, 1.8, 15.5], look: [-162, 2.6, 5], hold: 0.6, chapter: "Clubhouse",
    place: "The Whispering Club", sub: "The clubhouse at the heart of the community.",
  },
  { p: [-162, 1.9, 11], look: [-162, 1.8, 0] },
  { p: [-162, 1.95, 6.6], look: [-159, 1.4, 4], hold: 0.7, place: "Reception", sub: "Arrival lounge and concierge desk." },
  { p: [-163, 1.95, 4.6], look: [-172, 1.2, 5.5], hold: 0.8, place: "Coworking Lounge", sub: "Work from home, a short walk from home." },
  { p: [-162.5, 1.95, 1.6], look: [-163, 1.7, -6] },
  { p: [-163, 1.95, -2.6], look: [-170, 1.0, -4.5], hold: 0.8, place: "Indoor Games", sub: "Table tennis, pool and foosball." },
  { p: [-159, 1.95, -4.7], look: [-150, 1.7, -4.7] },
  { p: [-154, 1.95, -3.4], look: [-148.4, 1.4, 2], hold: 0.9, place: "Gymnasium", sub: "Cardio and strength floor looking out over the pool." },
  { p: [-153.5, 1.95, -7], look: [-153.5, 1.9, -12] },
  { p: [-155, 1.95, -11], look: [-166, 2.4, -13], hold: 0.9, place: "Badminton Court", sub: "An indoor court with squash alongside." },
  { p: [-150.5, 1.95, -12.6], look: [-140, 1.6, -12.6] },
  { p: [-146.2, 1.8, -12.5], look: [-138, 0.3, 2], hold: 0.9, place: "Swimming Pool", sub: "Main pool and kids' pool on a sun deck." },
];
const POOL_TO_PARK: WP[] = [
  { p: [-146.2, 1.8, 3], look: [-146, 1.8, 12] },
  { p: [-145, 1.8, 11.6], look: [-125, 1.8, 11.5] },
  { p: [-127, 1.8, 11.5], look: [-112, 1.8, 6] },
];
const GARDENS: WP[] = [
  {
    p: [-116, 2.7, 8.8], look: [-107.4, 0, 0.8], hold: 0.9, chapter: "Gardens",
    place: "Floral Garden", sub: "Flower beds in concentric rings — the heart of the theme.",
  },
  { p: [-97, 1.85, 3.2], look: [-85, 1.2, -2.9], hold: 0.8, place: "Readers' Zone", sub: "A shaded pavilion for slow afternoons." },
  { p: [-70, 1.85, 2], look: [-59, 1.6, 0], hold: 0.8, place: "Palm Swing Court", sub: "Swings under a grove of palms." },
  { p: [-47, 1.85, 2.3], look: [-37, 0.8, 6.2], hold: 0.8, place: "Hammock Garden" },
  { p: [-30, 1.85, 2.2], look: [-23.8, 2, -3.7], hold: 0.7, place: "Gazebo" },
  { p: [-17, 1.85, 0.9], look: [-6, 1.8, 1] },
  { p: [-5, 1.85, 1.5], look: [5, 1.8, 9] },
  { p: [4, 1.75, 9.4], look: [20, 1.8, 9.4] },
  { p: [27, 1.75, 10.6], look: [40, 1.8, 11.8] },
];
const PLAY: WP[] = [
  {
    p: [44, 1.75, 11.9], look: [46.7, 0.4, 0.8], hold: 0.8, chapter: "Playscapes",
    place: "Kids' Play Area", sub: "Play lawn, tot-lot and sand pit.",
  },
  { p: [63, 1.75, 11.9], look: [65.6, 0.4, -4], hold: 0.7, place: "Yoga Deck", sub: "With the outdoor gym beside it." },
  { p: [84, 1.75, 11.9], look: [88.6, 2.8, 4.6], hold: 0.7, place: "Birds' Park" },
  { p: [100, 1.75, 13.4], look: [112, 1.8, 13.4] },
  { p: [119.5, 1.75, 7.5], look: [106, 1.4, 0.8], hold: 0.8, place: "Amphitheatre", sub: "Tiered seating for open-air evenings." },
];

// ---------------------------------------------------------------- villa ----
/** Walk through one villa, on its own plot. Works for Bluebell and Carnation. */
export function villaWalk(slot: VillaSlot, opts: { intro: boolean; chapter: string }): WP[] {
  const s = villaSpec(slot.type);
  const info = VILLA_INFO[slot.type];
  const V = (x: number, y: number, z: number) => vwAt(slot, x, y, s.m(z)); // inside the house
  const F = (x: number, y: number, dz: number) => vwAt(slot, x, y, s.ZF + dz); // in front of it
  const B = (x: number, y: number, dz: number) => vwAt(slot, x, y, s.ZB + dz); // behind it
  const intro: WP[] = opts.intro
    ? [
        {
          p: F(-12, 34, 40), look: V(0, 3, 0), fov: 46, hold: 1.2, chapter: "Street",
          place: `Villa ${slot.id} · ${info.name}`, sub: info.sub,
        },
        { p: F(4, 9, 20), look: V(1.5, 4, 0), fov: 58, w: 2 },
      ]
    : [];
  return [
    ...intro,
    {
      p: F(1.9, 1.75, 8.85), look: V(1.2, 4.8, 0), fov: 66, hold: 1,
      chapter: opts.intro ? "Ground Floor" : opts.chapter,
      place: opts.intro ? "Arriving home" : `Your Villa · ${info.name}`, sub: info.sub,
    },
    { p: F(1.9, 1.8, 2.45), look: V(1.9, 2.2, 0) },
    { p: V(1.9, EG, 5.6), look: V(1.9, 1.8, -4), hold: 0.5, place: "Foyer" },
    { p: V(0.3, EG, 5.6), look: V(4.2, 0.9, 2.0), fov: 70, hold: 0.8, place: "Living Room" },
    { p: V(1.9, EG, 0.6), look: V(-0.4, 0.9, -3.6), hold: 0.8, place: "Dining & Kitchen", sub: "Open plan, opening onto the backyard." },
    { p: V(1.9, EG, -4.4), look: B(1.9, 1.9, -4.75) },
    { p: B(1.9, 1.9, -0.45) },
    { p: B(2.7, 1.8, -3.25), look: B(-0.8, 1.9, 0.65), fov: 70, hold: 0.9, place: "Private Backyard" },
    { p: B(1.6, 1.85, -1.65), look: B(4, 1.9, 1.25), w: 0.5 },
    { p: V(1.9, EG, -5), look: V(1.9, 1.9, 3) },
    { p: V(1.9, EG, 2), look: V(-2, 1.9, 2.9) },
    { p: V(0.4, EG, 2.9), look: V(-3, 1.9, 2.9), w: 0.4 },
    { p: V(-0.95, EG, 3.0), look: V(-3.9, 0.9, 5.1), fov: 72, hold: 0.8, place: "Bedroom 1", sub: "Ground-floor suite with walk-in wardrobe." },
    { p: V(-0.1, EG, 2.9), look: V(2.4, 1.9, 0) },
    { p: V(0.1, EG, -0.6), look: V(4.2, 1.6, -0.6), fov: 60, hold: 0.5, place: "Private Lift", sub: "Serving all three floors." },
    { p: V(3.575, EG, -0.6), look: V(3.575, 1.9, -4), w: 0.45 },
    { p: V(3.575, EG, -0.6), look: V(0, EG, -0.6), w: 0.4 },

    { p: V(3.575, E1, -0.6), look: V(0, E1, -0.6), w: 1 },
    { p: V(1.9, E1, -0.6), look: V(-1.4, L1 + 0.8, -2.4), hold: 0.8, chapter: "First Floor", place: "Family Lounge" },
    { p: V(1.9, E1, 0.9), look: V(1.9, E1, 4), w: 0.4 },
    { p: V(1.9, E1, 2.1), look: V(0, E1, 3), w: 0.35 },
    { p: V(-0.9, E1, 2.3), look: V(3.9, L1 + 0.9, 4.6), fov: 72, hold: 0.8, place: "Bedroom 2", sub: "With a bay window and walk-in wardrobe." },
    { p: V(0.2, E1, 4.4), look: F(-0.5, E1, 3.25) },
    { p: F(-0.5, E1, -0.55) },
    { p: F(-1.8, E1, 2.65), look: F(-1.8, 3.4, 19.25), hold: 0.9, place: "Private Balcony", sub: "Looking over the street." },
    { p: F(-0.5, E1, -0.95), look: V(1.9, E1, 0) },
    { p: V(1.9, E1, 2.2), look: V(1.9, E1, -3) },
    { p: V(1.9, E1, -0.6), look: V(4.2, E1, -0.6), w: 0.5 },
    { p: V(3.575, E1, -0.6), look: V(3.575, E1, -4), w: 0.45 },
    { p: V(3.575, E1, -0.6), look: V(0, E1, -0.6), w: 0.4 },

    { p: V(3.575, E2, -0.6), look: V(0, E2, -0.6), w: 1 },
    { p: V(1.9, E2, -0.8), look: V(-3, L2 + 3.1, -2.2), hold: 0.8, chapter: "Terrace Floor", place: "Skylight Landing" },
    { p: V(1.9, E2, -2.2), look: V(1.9, L2 + 1.4, -6), w: 0.4 },
    { p: V(1.6, E2, -3.1), look: V(2.8, L2 + 1.3, -7.1), fov: 76, hold: 0.8, place: "Media Room" },
    { p: V(1.6, E2, -2.4), look: V(1, E2, 2), w: 0.5 },
    { p: V(1.9, E2, -0.3), look: V(1.6, E2 - 0.2, 4) },
    {
      p: V(1.4, E2, 2.4), look: V(-2.6, L2 + 0.5, 2.2), hold: 0.9,
      place: "Private Terrace", sub: "An open-air terrace on the top floor.",
    },
    {
      p: V(0.6, E2, 4.3), look: F(0, 4, 23.25), hold: 1.8,
      place: "Evening on the Terrace", sub: "Your home in bloom. Register your EOI to visit.",
    },
  ];
}

// ----------------------------------------------------------------- roads ----
export type Road = { id: string; name: string; sub: string; a: [number, number]; b: [number, number] };

export const ROADS: Road[] = [
  { id: "boulevard", name: "Bloom Boulevard", sub: "The main street — Bluebell villas on one side, the parks on the other.", a: [-118, 12.2], b: [156, 12.2] },
  { id: "park-lane-west", name: "Park Lane West", sub: "Bluebell villas looking onto the first park.", a: [-118, -10.8], b: [0, -10.8] },
  { id: "park-lane-east", name: "Park Lane East", sub: "Bluebell villas looking onto the second park.", a: [31, -10.8], b: [157, -10.8] },
  { id: "carnation-avenue", name: "Carnation Avenue", sub: "The north–south avenue through the middle of the site.", a: [26.4, -41], b: [26.4, 36] },
  { id: "east-lane", name: "East Lane", sub: "Carnation villas along the eastern edge.", a: [182.9, -41], b: [182.9, 36] },
];

const inRect = (x: number, z: number, r: { x0: number; x1: number; z0: number; z1: number }, pad = 0) =>
  x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;

/** Villas whose plot fronts are close to a point on the road. */
function villasNear(x: number, z: number, r = 13) {
  return SLOTS.filter((s) => Math.hypot(s.x - x, s.z - z) < r + 9).sort(
    (p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z),
  );
}

export function roadWalk(road: Road): WP[] {
  const [ax, az] = road.a;
  const [bx, bz] = road.b;
  const len = Math.hypot(bx - ax, bz - az);
  const dx = (bx - ax) / len;
  const dz = (bz - az) / len;
  const n = Math.max(4, Math.round(len / 16));
  const pts: WP[] = [
    {
      p: [ax - dx * 34, 18, az - dz * 34], look: [ax + dx * 30, 1.5, az + dz * 30], fov: 50, hold: 1.1,
      chapter: road.name, place: road.name, sub: road.sub,
    },
    { p: [ax, 1.75, az], look: [ax + dx * 10, 1.75, az + dz * 10], fov: 64, w: 2.2 },
  ];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    const near = villasNear(x, z);
    const stop = i % 2 === 0 && i < n && near.length > 0;
    const wp: WP = { p: [x, 1.75, z], w: (len / n) / 6 };
    if (stop) {
      const v = near[0];
      const ids = near.slice(0, 3).map((s) => s.id).sort((p, q) => p.localeCompare(q, undefined, { numeric: true }));
      const types = [...new Set(near.slice(0, 3).map((s) => VILLA_INFO[s.type].name))].join(" & ");
      // turn the head toward the villa side, looking a little way ahead so the facades line up
      const vx = v.x - x;
      const vz = v.z - z;
      const side = Math.sign(vx * -dz + vz * dx) || 1;
      const nx = -dz * side;
      const nz = dx * side;
      wp.look = [x + dx * 12 + nx * 8, 3.4, z + dz * 12 + nz * 8];
      wp.hold = 0.55;
      wp.fov = 66;
      wp.place = `${types} villas`;
      wp.sub = ids.join(" · ");
    } else if (i % 2 === 0 && (inRect(x, z, PARK1, 6) || inRect(x, z, PARK2, 6))) {
      const park = inRect(x, z, PARK1, 6) ? PARK1 : PARK2;
      wp.look = [x, 1.4, (park.z0 + park.z1) / 2];
      wp.hold = 0.45;
      wp.place = park === PARK1 ? "Park 1" : "Park 2";
      wp.sub = "Open green right across the street.";
    }
    if (i === n) {
      wp.hold = 1;
      wp.place = `End of ${road.name}`;
      wp.sub = "Pick another road, a villa or the clubhouse to keep exploring.";
    }
    pts.push(wp);
  }
  return pts;
}

// ------------------------------------------------------------------ routes ----
export type RouteKind = "full" | "clubhouse" | "parks" | "villa" | "road";
export type Route = {
  id: string;
  kind: RouteKind;
  title: string;
  points: WP[];
  /** fade to evening on the last stops */
  dusk: boolean;
  /** the villa whose interior is built into the scene */
  villa: VillaSlot;
  tl: Timeline;
};

export function parseRouteId(id: string | null | undefined): string {
  if (!id) return "full";
  if (id === "clubhouse" || id === "parks") return id;
  if (id.startsWith("villa-") && SLOTS.some((s) => s.id === id.slice(6))) return id;
  if (id.startsWith("road-") && ROADS.some((r) => r.id === id.slice(5))) return id;
  return "full";
}

export function buildRoute(rawId: string, keepVilla: VillaSlot = HERO): Route {
  const id = parseRouteId(rawId);
  const mk = (kind: RouteKind, title: string, points: WP[], villa: VillaSlot, dusk = false): Route => ({
    id, kind, title, points, villa, dusk, tl: makeTimeline(points),
  });
  if (id === "clubhouse")
    return mk("clubhouse", "The Clubhouse", [
      { p: [-215, 48, 58], look: [-160, 0, -3], fov: 46, hold: 1.1, chapter: "Arrival", place: "The Whispering Club", sub: "Pool, gym, coworking, courts and indoor games." },
      { p: [-222, 8, 30], look: [-185, 3, 25], fov: 56, w: 1.8 },
      ...GATE,
      ...CLUB,
    ], keepVilla);
  if (id === "parks")
    return mk("parks", "Gardens & Play", [
      { p: [-150, 46, 52], look: [-80, 0, 0], fov: 46, hold: 1.1, chapter: "Overview", place: "Gardens & Play", sub: "Two landscaped parks running through the middle of the community." },
      { p: [-127, 6, 14], look: [-112, 1.8, 6], fov: 58, w: 1.8 },
      ...GARDENS,
      ...PLAY,
    ], keepVilla);
  if (id.startsWith("villa-")) {
    const slot = SLOTS.find((s) => s.id === id.slice(6))!;
    return mk("villa", `Villa ${slot.id} · ${VILLA_INFO[slot.type].name}`, villaWalk(slot, { intro: true, chapter: "Street" }), slot, true);
  }
  if (id.startsWith("road-")) {
    const road = ROADS.find((r) => r.id === id.slice(5))!;
    return mk("road", road.name, roadWalk(road), keepVilla);
  }
  return mk("full", "Full tour", FULL, HERO, true);
}

const FULL: WP[] = [
  ...ARRIVAL,
  ...GATE,
  ...CLUB,
  ...POOL_TO_PARK,
  ...GARDENS,
  ...PLAY,
  { p: [116, 1.75, 13], look: [111, 2.5, 18] },
  ...villaWalk(HERO, { intro: false, chapter: "The Villa" }),
];

// -------------------------------------------------------------- timeline ----
export type Timeline = ReturnType<typeof makeTimeline>;

/** Scroll mapping for a route: progress (0..1) -> fractional point index. */
export function makeTimeline(points: WP[]) {
  const N = points.length;
  const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  type Span = { kind: "hold" | "move"; i: number; w: number; start: number };
  const spans: Span[] = [];
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const h = points[i].hold ?? 0;
    if (h > 0) {
      spans.push({ kind: "hold", i, w: h, start: acc });
      acc += h;
    }
    if (i < N - 1) {
      const w = points[i].w ?? Math.min(3, Math.max(0.3, dist(points[i].p, points[i + 1].p) / 5));
      spans.push({ kind: "move", i, w, start: acc });
      acc += w;
    }
  }

  const walkU = (progress: number) => {
    const x = Math.min(1, Math.max(0, progress)) * acc;
    let sp = spans[spans.length - 1];
    for (const s2 of spans) {
      if (x < s2.start + s2.w) {
        sp = s2;
        break;
      }
    }
    if (sp.kind === "hold") return sp.i;
    const f = Math.min(1, Math.max(0, (x - sp.start) / sp.w));
    // Hermite ease: slow down only where the walk stops.
    const m0 = (points[sp.i].hold ?? 0) > 0 ? 0 : 1;
    const m1 = (points[sp.i + 1].hold ?? 0) > 0 ? 0 : 1;
    const f2 = f * f;
    const f3 = f2 * f;
    return sp.i + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) + (f3 - f2) * m1;
  };

  /** Scroll progress that lands on point i (centre of its hold). */
  const progressFor = (i: number) => {
    for (const s2 of spans) {
      if (s2.i === i && s2.kind === "hold") return (s2.start + s2.w / 2) / acc;
      if (s2.i === i && s2.kind === "move") return s2.start / acc;
    }
    return 1;
  };

  const chapters = points
    .map((w, i) => ({ name: w.chapter, i }))
    .filter((c): c is { name: string; i: number } => !!c.name);

  /** The place you are in at fractional index u. */
  const placeAt = (u: number) => {
    const k = Math.floor(u + 0.35);
    for (let i = Math.min(k, N - 1); i >= 0; i--) {
      if (points[i].place) return { ...points[i], i };
      if (points[i].chapter && !points[i].place) return null;
    }
    return null;
  };

  return { weight: acc, walkU, progressFor, chapters, placeAt, count: N };
}

// ------------------------------------------------------- tree clearance ----
/** Ground-level paths (full tour + every road), used to keep trees off them. */
const segs: [V3, V3][] = [];
{
  const g = FULL.filter((w) => w.p[1] < 5).map((w) => w.p);
  for (let i = 0; i < g.length - 1; i++) segs.push([g[i], g[i + 1]]);
  for (const r of ROADS) segs.push([[r.a[0], 0, r.a[1]], [r.b[0], 0, r.b[1]]]);
}
export function distToPath(x: number, z: number) {
  let best = Infinity;
  for (const [[ax, , az], [bx, , bz]] of segs) {
    const vx = bx - ax;
    const vz = bz - az;
    const L = vx * vx + vz * vz || 1;
    const t = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / L));
    best = Math.min(best, Math.hypot(ax + vx * t - x, az + vz * t - z));
  }
  return best;
}
