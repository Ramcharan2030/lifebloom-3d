// Site layout traced from the brochure master plan (1371px-wide image).
// World units are metres. Image X -> world X (north), image Y -> world Z.

export const S = 0.41; // metres per master-plan pixel
export const px = (x: number) => (x - 490) * S;
export const pz = (y: number) => (y - 275) * S;

export type VillaType = "bluebell" | "carnation";
export type VillaSlot = {
  id: string;
  type: VillaType;
  x: number;
  z: number;
  rot: number;
};

export const VILLA = {
  bluebell: { w: 9.75, d: 22.5 }, // 32' x 74'
  carnation: { w: 9.75, d: 18.9 }, // 32' x 62'
} as const;

const names = (prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) =>
    i === 12 ? `${prefix}12A` : `${prefix}${i + 1}`,
  );

function row(
  prefix: string,
  n: number,
  x0: number,
  x1: number,
  y: number,
  rot: number,
): VillaSlot[] {
  const step = (x1 - x0) / n;
  return names(prefix, n).map((id, i) => ({
    id,
    type: "bluebell" as const,
    x: px(x0 + (i + 0.5) * step),
    z: pz(y),
    rot,
  }));
}

function column(
  prefix: string,
  n: number,
  x: number,
  y0: number,
  y1: number,
  start = 1,
): VillaSlot[] {
  const step = (y1 - y0) / n;
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefix}${i + start}`,
    type: "carnation" as const,
    x: px(x),
    z: pz(y0 + (i + 0.5) * step),
    rot: Math.PI / 2, // faces north (+X)
  }));
}

export const HERO_ID = "F9";

export const SLOTS: VillaSlot[] = [
  ...row("A", 13, 185, 495, 215, 0),
  ...row("B", 11, 232, 495, 338, Math.PI),
  ...row("E", 13, 562, 872, 215, 0),
  ...row("F", 13, 562, 872, 338, Math.PI),
  ...column("C", 4, 524, 188, 288),
  ...column("D", 2, 524, 308, 358),
  ...column("G", 4, 905, 180, 280),
  ...column("G", 2, 905, 316, 366, 5),
];

export const HERO = SLOTS.find((s) => s.id === HERO_ID)!;

export const SITE = { x0: px(36), x1: px(944), z0: pz(166), z1: pz(368) };
export const PARK1 = { x0: px(196), x1: px(482), z0: pz(255), z1: pz(299) };
export const PARK2 = { x0: px(568), x1: px(864), z0: pz(255), z1: pz(299) };
export const FUTURE = { x0: px(952), x1: px(1275), z0: pz(170), z1: pz(366) };

export const BLOOMS = [
  "#e0356f",
  "#f29ac0",
  "#8a5bd6",
  "#f5c542",
  "#ff7a3d",
  "#fff4f8",
  "#c94fb5",
];
export const GREENS = ["#3f7a3a", "#4f8f3f", "#5fa046", "#2f6a36", "#6aa84f"];

// Deterministic RNG so the scene is identical on every load.
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Tour timing -----------------------------------------------------------
export const CHAPTER_COUNT = 10;
export const CHAPTER_VH = 1.4; // each chapter is 140vh tall

/** Scroll progress (0..1) -> fractional chapter index, eased to dwell on stops. */
export function chapterU(progress: number) {
  const K = CHAPTER_COUNT;
  const H = CHAPTER_VH;
  const total = H * K - 1;
  const t = (i: number) => (H * i + (H - 1) / 2) / total;
  if (progress <= t(0)) return 0;
  if (progress >= t(K - 1)) return K - 1;
  const raw = (progress * total - (H - 1) / 2) / H;
  const i = Math.floor(raw);
  const f = raw - i;
  const e = f * f * f * (f * (f * 6 - 15) + 10); // smootherstep
  return i + e;
}

/** Sample a per-chapter keyframe array at fractional index u. */
export function sample(keys: number[], u: number) {
  const i = Math.min(keys.length - 2, Math.max(0, Math.floor(u)));
  const f = Math.min(1, Math.max(0, u - i));
  return keys[i] + (keys[i + 1] - keys[i]) * f;
}

export const tourState = { progress: 0, u: 0, dusk: 0, cam: { x: 0, y: 0, z: 0, yaw: 0 } };
