// The walkable villa interior is drawn in Bluebell coordinates (14 m deep house).
// A Carnation house is shorter (10.4 m), so room positions along the depth are
// remapped with m(z) while furniture keeps its real size.
import { villaDims } from "./geometry";
import { VILLA, type VillaType } from "./layout";

export type VillaSpec = ReturnType<typeof villaSpec>;

export function villaSpec(type: VillaType) {
  const b = villaDims("bluebell");
  const d = villaDims(type);
  const k = d.L / b.L;
  const cb = (b.zf + b.zb) / 2;
  const cd = (d.zf + d.zb) / 2;
  const m = (z: number) => cd + (z - cb) * k;
  const cabZ = m(-0.6);
  return {
    type,
    k,
    m,
    /** real ground-floor front / rear wall */
    ZF: d.zf,
    ZB: d.zb,
    /** plot depth */
    D: VILLA[type].d,
    F1F: m(5.25),
    F2F: m(0.25),
    LIFT: { x0: 2.775, x1: 4.375, z0: cabZ - 0.8, z1: cabZ + 0.8 },
    CAB: { x: 3.575, z: cabZ },
    HALL: { x0: -4.175, x1: -1.8, z0: m(-4), z1: m(-0.4) },
  };
}

export const VILLA_INFO = {
  bluebell: { name: "Bluebell", sub: "5 BHK · 4,432 sq.ft · private lift, backyard and terrace." },
  carnation: { name: "Carnation", sub: "4 BHK · 3,752 sq.ft · private lift, backyard and terrace." },
} as const;
