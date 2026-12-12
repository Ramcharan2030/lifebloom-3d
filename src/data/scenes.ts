// Scenes and transitions, built from project.config.json plus two generated files:
//  - scene-meta.json: hotspot positions and portrait focal points (written by the capture tool)
//  - media.json: which media files really exist in /public/media (written by scripts/media-index.mjs)
import { project } from "./project";
import meta from "./scene-meta.json";
import metaProto from "./scene-meta-proto.json";
import media from "./media.json";

export type TimeOfDay = "morning" | "sunset" | "bluehour" | "night";
export const TODS: TimeOfDay[] = ["morning", "sunset", "bluehour", "night"];

export type Hotspot = { x: number; y: number; label: string; target: string };

export type Scene = {
  id: string;
  slug: string;
  label: string;
  timeOfDay: boolean;
  floor?: string;
  /** still per time of day (only when timeOfDay), else a single still */
  stills: Partial<Record<TimeOfDay, string>> & { base?: string };
  timelapse?: string;
  hotspots: Hotspot[];
  focal: { x: number; y: number };
  /** at least two time-of-day stills exist, so the slider does something */
  variants: boolean;
  /** no variants yet: the single daytime still is colour-graded by the clock instead */
  graded: boolean;
  /** true when no real image exists yet and a gradient placeholder is shown */
  placeholder: boolean;
};

type Meta = Record<string, { hotspots?: Record<string, { x: number; y: number }>; focal?: { x: number; y: number }; baseTime?: string }>;

/**
 * Media sets: "main" is the real site (/media), "proto" is the draft film rendered from the
 * 3D model (/media/proto), used by /prototype to review framing and flow before spending credits.
 */
export type MediaSet = "main" | "proto";
const SETS: Record<MediaSet, { root: string; meta: Meta }> = {
  main: { root: "/media", meta: meta as Meta },
  proto: { root: "/media/proto", meta: metaProto as Meta },
};
const FILES = new Set<string>((media as { files: string[] }).files);
export const has = (path: string) => FILES.has(path);

const slugOf = (id: string) => id.replace(/^\d+-/, "");

function build(set: MediaSet): Scene[] {
  const { root, meta: M } = SETS[set];
  return project.scenes.map((s) => {
  const out = project.transitions.filter((e) => e.split("-")[0] === s.id.slice(0, 2));
  const stills: Scene["stills"] = {};
  if (s.timeOfDay) {
    for (const t of TODS) {
      const p = `${root}/scenes/${s.id}-${t}.webp`;
      if (has(p)) stills[t] = p;
    }
  }
  // single still: used when there are no time-of-day variants (yet)
  const base = `${root}/scenes/${s.id}.webp`;
  if (has(base)) stills.base = base;
  const tl = `${root}/timelapse/${s.id}.mp4`;
  const hotspots: Hotspot[] = out.map((edge) => {
    const toPrefix = edge.split("-")[1];
    const target = project.scenes.find((q) => q.id.startsWith(toPrefix))!;
    const pos = M[s.id]?.hotspots?.[target.id] ?? { x: 50, y: 55 };
    return { x: pos.x, y: pos.y, label: target.label, target: target.id };
  });
  return {
    id: s.id,
    slug: slugOf(s.id),
    label: s.label,
    timeOfDay: s.timeOfDay,
    floor: s.floor,
    stills,
    timelapse: s.timelapse && has(tl) ? tl : undefined,
    hotspots,
    focal: M[s.id]?.focal ?? { x: 50, y: 50 },
    placeholder: Object.keys(stills).length === 0,
    variants: TODS.filter((t) => stills[t]).length >= 2,
    graded: s.timeOfDay && TODS.filter((t) => stills[t]).length < 2 && !!stills.base && M[s.id]?.baseTime !== "night",
  };
  });
}

let ROOT = SETS.main.root;
export let MEDIA_SET: MediaSet = "main";
export let SCENES: Scene[] = build("main");
/** Switch the media set (live binding: every importer sees the new SCENES). Idempotent. */
export function setMediaSet(set: MediaSet) {
  if (set === MEDIA_SET) return;
  MEDIA_SET = set;
  ROOT = SETS[set].root;
  SCENES = build(set);
}

export const sceneById = (id: string) => SCENES.find((s) => s.id === id)!;
export const sceneBySlug = (slug: string) => SCENES.find((s) => s.slug === slug);
const prefix = (id: string) => id.slice(0, 2);

/** Clip for a move from scene a to scene b, if it exists. */
export function clipFor(a: string, b: string): { src: string; src720?: string; poster?: string } | null {
  const name = `${prefix(a)}-${prefix(b)}`;
  const src = `${ROOT}/transitions/${name}.mp4`;
  if (!has(src)) return null;
  const src720 = `${ROOT}/transitions/${name}-720.mp4`;
  const poster = `${ROOT}/posters/${name}-first.jpg`;
  return { src, src720: has(src720) ? src720 : undefined, poster: has(poster) ? poster : undefined };
}

/** Graph of moves (config edges plus their reverses) for multi-step travel. */
const EDGES: [string, string][] = project.transitions.flatMap((e) => {
  const [a, b] = e.split("-");
  const A = project.scenes.find((s) => prefix(s.id) === a)?.id;
  const B = project.scenes.find((s) => prefix(s.id) === b)?.id;
  return A && B ? ([[A, B], [B, A]] as [string, string][]) : [];
});

/** Shortest chain of scenes from a to b (inclusive of b, exclusive of a). */
export function route(a: string, b: string): string[] {
  if (a === b) return [];
  const prev = new Map<string, string>();
  const q = [a];
  const seen = new Set([a]);
  while (q.length) {
    const cur = q.shift()!;
    for (const [x, y] of EDGES) {
      if (x !== cur || seen.has(y)) continue;
      seen.add(y);
      prev.set(y, cur);
      if (y === b) {
        const path = [b];
        let p = cur;
        while (p !== a) {
          path.unshift(p);
          p = prev.get(p)!;
        }
        return path;
      }
      q.push(y);
    }
  }
  return [b]; // not connected: go straight (crossfade)
}

/** Floor -> the main scene for that floor (first scene in config order with that floor). */
export const FLOOR_SCENES: { floor: string; scene: string; label: string }[] = (() => {
  const floors = project.configurations[0]?.floors ?? ["G"];
  return floors
    .map((f) => {
      const s = SCENES.find((q) => q.floor === f);
      return s ? { floor: f, scene: s.id, label: s.label } : null;
    })
    .filter((x): x is { floor: string; scene: string; label: string } => !!x);
})();

export const LIFT_SCENE = SCENES.find((s) => /lift/.test(s.slug))?.id;
/** Scenes where the lift panel is offered (inside the villa). */
export const INTERIOR = new Set(
  SCENES.filter((s) => s.floor || /lift|foyer|skydeck/.test(s.slug)).map((s) => s.id),
);
export const HERO_SCENE = SCENES[0].id;
export const VILLA_FRONT = SCENES.find((s) => /villa-front/.test(s.slug))?.id ?? SCENES[1].id;
export const CLUB_SCENE = SCENES.find((s) => /club/.test(s.slug))?.id;
