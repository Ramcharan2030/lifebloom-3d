// Scroll journeys, driven by scroll: the community walk (aerial -> gate -> club -> park -> a villa),
// each villa, and the clubhouse. Final media lives in /media/explore (Higgsfield). Until a file
// exists, the 3D draft (/media/proto) or an official render stands in, so the site always works.
import { has } from "./scenes";
import plotsData from "./plots.json";
import framesData from "./frames.json";

export type Tod = "day" | "sunset" | "night";
export const TODS: Tod[] = ["day", "sunset", "night"];

export type Plot = { id: string; type: string; phase: string; facing: string; status: string; points: [number, number][] };
export const PLOTS = plotsData.plots as unknown as Plot[];
export const plotById = (id: string) => PLOTS.find((p) => p.id.toLowerCase() === id.toLowerCase());

const X = "/media/explore";
const P = "/media/proto";

/** First existing path wins. */
const pick = (...paths: (string | undefined)[]) => paths.find((p) => p && has(p));

export type Still = {
  /** a real still for each time of day, when it exists */
  tod: Partial<Record<Tod, string>>;
  /** fallback still for any time of day (graded in CSS) */
  base: string;
  draft: boolean;
};

function still(name: string, ...fallbacks: string[]): Still {
  const tod: Still["tod"] = {};
  for (const t of TODS) {
    const p = pick(`${X}/stills/${name}-${t}.webp`);
    if (p) tod[t] = p;
  }
  const final = pick(`${X}/stills/${name}-day.webp`);
  const base = final ?? pick(...fallbacks) ?? fallbacks[fallbacks.length - 1];
  return { tod, base, draft: !final };
}

/** A camera move as a frame sequence (drawn on a canvas: far smoother than seeking a video). */
export type Frames = { dir: string; n: number; fps: number; rev?: boolean };
const FRAMES = framesData as Record<string, { n: number; fps: number }>;

/** One camera move: the frame sequence when built, else the video (or the 3D draft). */
function move(name: string, fallback?: string): { clip?: string; frames?: Frames } {
  const m = FRAMES[name];
  const frames = m && has(`${X}/frames/${name}/001.webp`) ? { dir: `${X}/frames/${name}`, n: m.n, fps: m.fps } : undefined;
  return { clip: pick(`${X}/clips/${name}.mp4`, fallback ? `${P}/scrub/${fallback}.mp4` : undefined), frames };
}
/** The same camera move played backwards (e.g. park -> pool from the pool -> park shot). */
function moveBack(name: string): { frames?: Frames } {
  const m = move(name);
  return m.frames ? { frames: { ...m.frames, rev: true } } : {};
}

export type Step = {
  id: string;
  kicker: string;
  title: string;
  text: string;
  still: Still;
  /** scroll-scrubbed camera move that arrives at this step */
  clip?: string;
  frames?: Frames;
  /** the first step zooms into the map instead */
  map?: boolean;
  /** where this is on the map (minimap "you are here") */
  place?: string;
  /** a stop: a longer rest with this scroll prompt */
  stop?: string;
  /** shows the clickable villa map */
  picker?: boolean;
  /** an interior (shows the "indicative" note) */
  room?: boolean;
  /** the move plays by itself once you scroll into it */
  auto?: boolean;
};

export type Journey = { id: string; name: string; href: string; steps: Step[] };

export const MAP_STILL = still("map", "/media/plans/masterplan-site.webp");
/** the map image is the master plan crop (same aspect), so plot polygons line up */
export const MAP_ASPECT = 1880 / 510;


type RoomDef = { id: string; kicker: string; title: string; b: string; c: string; fallback: string };
const ROOMS: RoomDef[] = [
  { id: "living", kicker: "Ground floor", title: "Living & dining", fallback: "living",
    b: "A long living and dining hall down one side of the plot, with full-height glass to the garden at the back.",
    c: "The living and dining hall runs front to back, with the stair and lift core along one wall and glass to the garden." },
  { id: "kitchen", kicker: "Ground floor", title: "Kitchen", fallback: "living",
    b: "The kitchen sits beside the dining area at the back, close to the garden.",
    c: "A kitchen at the back of the house, beside the dining table." },
  { id: "garden", kicker: "Ground floor", title: "Private garden", fallback: "backyard",
    b: "Your own lawn at the back of the 74-foot-deep plot.",
    c: "Your own lawn at the back of the plot, off the living room." },
  { id: "gbed", kicker: "Ground floor", title: "Ground-floor bedroom", fallback: "bedroom",
    b: "A bedroom on the ground floor — for parents or guests.",
    c: "A bedroom on the ground floor — for parents or guests." },
  { id: "lounge", kicker: "First floor · private lift", title: "Family lounge", fallback: "skylight",
    b: "Up the stairs — or your own private lift, which serves every floor — to a family lounge between the bedrooms.",
    c: "Up the stairs — or your own private lift, which serves every floor — to a family lounge between the bedrooms." },
  { id: "master", kicker: "First floor", title: "Master suite", fallback: "bedroom",
    b: "The master suite, with a balcony over the street-side garden.",
    c: "The master suite, with a balcony at the front of the house." },
  { id: "terrace", kicker: "Top floor", title: "Top floor & terrace", fallback: "skydeck",
    b: "The top floor: another bedroom and a lounge opening to a private terrace.",
    c: "The top floor opens onto a large private terrace with a pergola." },
];
const villaRooms = (b: boolean): Step[] =>
  ROOMS.map((r, i) => ({
    id: r.id,
    kicker: r.kicker,
    title: r.title,
    text: b ? r.b : r.c,
    still: still(`${b ? "bb" : "cn"}-${r.id}`, `${X}/stills/${r.fallback}-day.webp`),
    ...move(`${b ? "bb" : "cn"}-${i === 0 ? "front" : ROOMS[i - 1].id}-${r.id}`),
    place: b ? "bluebell" : "carnation",
    room: true,
  }));

const front = (b: boolean, mv: string, fallback?: string): Step => ({
  id: "front",
  kicker: b ? "Bluebell · 5 BHK" : "Carnation · 4 BHK",
  title: b ? "A Bluebell villa" : "A Carnation villa",
  text: b ? "4,432 sq ft on a 32' × 74' plot, east and west facing." : "3,752 sq ft on a 32' × 62' plot, north facing.",
  still: still(b ? "b-front" : "c-front", "/media/scenes/02-villa-front.webp", `${P}/scenes/02-villa-front.webp`),
  ...move(mv, fallback),
  place: b ? "bluebell" : "carnation",
});

const CLUB_STEP: Step = {
  id: "club",
  kicker: "Arrival plaza",
  title: "The Whispering Club",
  text: "Just inside the gate: the arrival plaza, water feature and the clubhouse — reception, gym, co-working, games and the pool.",
  still: still("club", "/media/scenes/10-clubhouse.webp", `${P}/scenes/10-clubhouse.webp`),
  place: "club",
};
const POOL_STEP: Step = {
  id: "pool",
  kicker: "Clubhouse",
  title: "Swimming pool",
  text: "A sunlit pool deck with loungers and shade.",
  still: still("pool", "/media/source/clubhouse.webp"),
  ...move("club-pool"),
  place: "pool",
};
const PARK_STILL = still("park", "/media/source/floral.webp");

/** The community walk: fly over the villas, stop at the gate, then walk in. */
export const COMMUNITY: Journey = {
  id: "community",
  name: "A Life in Bloom",
  href: "/",
  steps: [
    {
      id: "aerial",
      kicker: "NVT · East Bangalore",
      title: "A Life in Bloom",
      text: "62 villas around two long central parks. Scroll to fly in.",
      still: still("drone", "/media/source/hero.webp"),
      place: "park",
    },
    {
      id: "gate",
      kicker: "Entry gateway",
      title: "Welcome home",
      text: "The gated entrance, with a security kiosk at the gate and the arrival plaza just inside.",
      still: still("gate", "/media/source/community.webp"),
      ...move("drone-gate"),
      place: "gate",
      stop: "Scroll to enter",
    },
    {
      id: "park",
      kicker: "Central park",
      title: "Gardens & walkways",
      text: "Footpaths, flower borders, the community lawn, gazebo, amphitheatre and play areas run down the middle of the community.",
      still: PARK_STILL,
      ...move("gate-park"),
      auto: true,
      place: "park",
    },
    { ...POOL_STEP, ...moveBack("pool-park") },
    { ...CLUB_STEP, ...moveBack("club-pool") },
    { ...front(true, "club-bfront"), id: "villa", kicker: "The villas", text: "62 villas in two designs — Bluebell 5 BHK and Carnation 4 BHK — each with a private garden and lift." },
    {
      id: "villas",
      kicker: "62 villas · Carnation 4 BHK and Bluebell 5 BHK",
      title: "Choose your villa",
      text: "Tap or click any villa to fly down to it and walk through.",
      still: MAP_STILL,
      picker: true,
      stop: "Click a villa",
    },
  ],
};

function villa(type: "bluebell" | "carnation"): Journey {
  const b = type === "bluebell";
  return {
    id: type,
    name: b ? "Bluebell · 5 BHK" : "Carnation · 4 BHK",
    href: "",
    steps: [
      { id: "plot", kicker: "Your plot", title: "Your plot", text: "Scroll to fly down to your villa.", still: MAP_STILL, map: true },
      { ...front(b, b ? "drone-bfront" : "drone-cfront", "01-02"), auto: true },
      ...villaRooms(b),
    ],
  };
}

export const CLUB: Journey = {
  id: "clubhouse",
  name: "The Whispering Club",
  href: "/clubhouse",
  steps: [
    { id: "plot", kicker: "The Whispering Club", title: "The clubhouse", text: "Scroll to fly over to the club.", still: MAP_STILL, map: true },
    { ...CLUB_STEP, ...move("drone-club", "01-10"), auto: true },
    POOL_STEP,
    { id: "gym", kicker: "Clubhouse", title: "Gym", text: "A fully equipped gym looking out over the greens.", still: still("gym", "/media/source/clubhouse.webp"), ...move("pool-gym"), place: "club" },
    { id: "cowork", kicker: "Clubhouse", title: "Co-working", text: "Quiet desks and a meeting room, steps from home.", still: still("cowork", "/media/source/clubhouse.webp"), ...move("gym-cowork"), place: "club" },
    { id: "terrace", kicker: "Clubhouse", title: "Club terrace", text: "Badminton, squash and indoor games below — and this terrace above.", still: still("terrace", "/media/source/clubhouse.webp"), ...move("cowork-terrace"), place: "club" },
  ],
};

export const JOURNEYS = { bluebell: villa("bluebell"), carnation: villa("carnation"), clubhouse: CLUB, community: COMMUNITY };

/** Clubhouse position on the master plan crop (% of the image). */
export const CLUB_SPOT = { x: 4.5, y: 58 };

/** Places on the minimap (% of the map image) and where a click takes you. */
/** fly: open that page and play its drone shot in */
export type Place = { id: string; label: string; x: number; y: number; href: string; step: string; fly?: boolean };
export const PLACES: Place[] = [
  { id: "gate", label: "Entry gate & security", x: 3, y: 72, href: "/", step: "gate" },
  { id: "club", label: "Clubhouse", x: 8, y: 47, href: "/clubhouse", step: "club", fly: true },
  { id: "pool", label: "Swimming pool", x: 13.5, y: 54, href: "/", step: "pool" },
  { id: "clubin", label: "Gym · co-working · terrace", x: 6, y: 33, href: "/clubhouse", step: "gym" },
  { id: "park", label: "Central park & gardens", x: 70, y: 50, href: "/", step: "park" },
  { id: "bluebell", label: "Bluebell villa · 5 BHK", x: 40, y: 79, href: "/villa/A1", step: "front", fly: true },
  { id: "carnation", label: "Carnation villa · 4 BHK", x: 53, y: 43, href: "/villa/C1", step: "front", fly: true },
];

