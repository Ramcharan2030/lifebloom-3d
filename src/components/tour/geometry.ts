import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { VILLA, type VillaType } from "./layout";

export type Mat =
  | "brick"
  | "cream"
  | "roof"
  | "glass"
  | "lawn"
  | "stone"
  | "wood"
  | "hedge";

export const MAT_COLORS: Record<Mat, string> = {
  brick: "#a8452f",
  cream: "#f3ead9",
  roof: "#6d5f58",
  glass: "#6f97ad",
  lawn: "#6fae4c",
  stone: "#d9c3b0",
  wood: "#7a4a2b",
  hedge: "#3f7d3a",
};

/** Box whose base sits at y (not centred), centred on x/z. */
export function box(
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y + h / 2, z);
  return g;
}

/** Gabled roof: triangle in the x/y plane, ridge running along z. */
export function gable(
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(x, y, z - d / 2);
  return g;
}

export type Parts = Partial<Record<Mat, THREE.BufferGeometry[]>>;

const add = (p: Parts, m: Mat, g: THREE.BufferGeometry) => {
  (p[m] ??= []).push(g.index ? g.toNonIndexed() : g);
};

/** Key dimensions shared by the instanced villas and the cut-away hero villa. */
export function villaDims(type: VillaType) {
  const { w, d } = VILLA[type];
  const zf = d / 2 - 4.5; // front wall (car porch + garden in front)
  const zb = -d / 2 + 4; // rear wall (private backyard behind)
  const L = zf - zb;
  const bw = w - 1; // building width
  return { w, d, zf, zb, L, bw, f1Front: zf - 1.5, f2Front: zb + L * 0.5 + 0.5 };
}

/** Exterior massing of one villa, front facing +Z, grouped by material. */
export function villaParts(type: VillaType): Parts {
  const p: Parts = {};
  const { w, d, zf, zb, L, bw, f1Front, f2Front } = villaDims(type);
  const cz = (zf + zb) / 2;

  // plot: lawn, driveway, backyard deck
  add(p, "lawn", box(w - 0.3, 0.12, d));
  add(p, "stone", box(5.2, 0.16, 4.6, -1.9, 0, zf + 2.2));
  add(p, "wood", box(bw - 1, 0.18, 1.6, 0, 0, zb - 0.8));
  add(p, "hedge", box(w - 0.4, 0.9, 0.35, 0, 0, -d / 2 + 0.25));

  // ground floor
  add(p, "brick", box(bw, 3.2, L, 0, 0, cz));
  add(p, "glass", box(2.6, 2.1, 0.12, 2.4, 0.5, zf + 0.02));
  add(p, "wood", box(1.2, 2.3, 0.12, -0.2, 0.1, zf + 0.02));
  add(p, "glass", box(4.6, 2.3, 0.12, 0.6, 0.2, zb - 0.02));
  // car porch
  add(p, "cream", box(5.4, 0.3, 4.4, -1.9, 2.9, zf + 2.2));
  add(p, "brick", box(0.45, 2.9, 0.45, -4.3, 0, zf + 4.1));
  add(p, "brick", box(0.45, 2.9, 0.45, 0.55, 0, zf + 4.1));
  add(p, "glass", box(5.2, 0.9, 0.06, -1.9, 3.2, zf + 4.3));
  add(p, "hedge", box(4.8, 0.4, 0.5, -1.9, 3.2, zf + 3.9));

  // first floor
  add(p, "cream", box(bw + 0.3, 0.25, L + 0.3, 0, 3.1, cz));
  add(p, "cream", box(bw, 3.1, L - 1.5, 0, 3.3, cz - 0.75));
  add(p, "brick", box(3.6, 3.1, 1.6, 2.4, 3.3, f1Front + 0.8));
  for (const dx of [-1.1, 0, 1.1])
    add(p, "glass", box(0.8, 2, 0.12, 2.4 + dx, 3.8, f1Front + 1.62));
  add(p, "glass", box(3.4, 2.3, 0.12, -2.1, 3.4, f1Front + 0.02));
  add(p, "glass", box(3.4, 1.6, 0.12, 0, 4, zb + 0.73));

  // second floor + terrace
  add(p, "cream", box(bw + 0.3, 0.25, L - 1.2, 0, 6.4, cz - 0.75));
  add(p, "brick", box(bw, 2.9, L * 0.5, 0, 6.6, zb + L * 0.25 + 0.5));
  add(p, "glass", box(3.6, 2.1, 0.12, -1.6, 6.7, f2Front + 0.02));
  add(p, "glass", box(1.4, 1.4, 0.12, 2.6, 7.3, f2Front + 0.02));
  add(p, "cream", box(bw, 0.9, 0.2, 0, 6.6, f1Front - 0.2));
  add(p, "hedge", box(bw - 1, 0.5, 0.5, 0, 6.6, f1Front - 0.7));

  // roofs
  add(p, "roof", gable(bw + 0.8, 2, L * 0.5 + 0.9, 0, 9.5, zb + L * 0.25 + 0.5));
  add(p, "roof", gable(4.2, 1.3, 2.2, 2.4, 6.4, f1Front + 0.8));
  add(p, "cream", box(1.1, 2.4, 1.1, -3.2, 9.5, zb + 1.4)); // chimney / lift head

  return p;
}

export function merged(parts: Parts): Partial<Record<Mat, THREE.BufferGeometry>> {
  const out: Partial<Record<Mat, THREE.BufferGeometry>> = {};
  for (const k of Object.keys(parts) as Mat[]) {
    const list = parts[k]!;
    const clean = list.map((g) => {
      const c = g.index ? g.toNonIndexed() : g;
      c.deleteAttribute("uv");
      return c;
    });
    out[k] = mergeGeometries(clean, false)!;
  }
  return out;
}
