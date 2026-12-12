// Prototype film from the 3D model: one camera pose per scene in project.config.json,
// and a camera path for every transition edge. Rendered headlessly by scripts/render-proto.mjs.
import { HERO } from "../tour/layout";
import { L1, L2, LG, vwAt } from "../tour/walk";
import { villaSpec } from "../tour/villaSpec";

type V3 = [number, number, number];
export type Pose = { p: V3; look: V3; fov: number; dusk?: number };
export type Shot = { id: string; poses: Pose[]; seconds: number };

const s = villaSpec(HERO.type);
const V = (x: number, y: number, z: number) => vwAt(HERO, x, y, s.m(z)); // inside
const F = (x: number, y: number, dz: number) => vwAt(HERO, x, y, s.ZF + dz); // in front
const B = (x: number, y: number, dz: number) => vwAt(HERO, x, y, s.ZB + dz); // behind
const EG = LG + 1.6;
const E1 = L1 + 1.6;
const E2 = L2 + 1.6;

/** The still for each scene. */
export const SCENE_POSES: Record<string, Pose> = {
  "01-aerial": { p: [-205, 78, 120], look: [-60, 0, -2], fov: 46 },
  "02-villa-front": { p: F(1.4, 1.7, 12), look: V(1.0, 4.6, 2), fov: 60 },
  "03-foyer": { p: V(1.9, EG, 5.6), look: V(1.9, 1.8, -4), fov: 66 },
  "04-living": { p: V(0.3, EG, 5.6), look: V(4.2, 0.9, 2.0), fov: 72 },
  "05-backyard": { p: B(2.7, 1.8, -3.25), look: B(-0.8, 1.9, 0.65), fov: 70 },
  "06-lift": { p: V(0.1, EG, -0.6), look: V(4.2, 1.6, -0.6), fov: 62 },
  "07-bedroom": { p: V(-0.9, E1, 2.3), look: V(3.9, L1 + 0.9, 4.6), fov: 72 },
  "08-skylight": { p: V(1.9, E2, -0.8), look: V(-3, L2 + 3.1, -2.2), fov: 66 },
  "09-skydeck": { p: V(0.6, E2, 4.3), look: F(0, 4, 23.25), fov: 66, dusk: 0.75 },
  "10-clubhouse": { p: [-178, 22, 46], look: [-156, 1, -4], fov: 52 },
};
const P = SCENE_POSES;
const at = (p: V3, look: V3, fov = 64, dusk?: number): Pose => ({ p, look, fov, dusk });
// inside the lift cab on a given floor, facing out
const cab = (y: number) => at(V(3.575, y, -0.6), V(0, y, -0.6), 64);

const SHOTS_RAW: Record<string, [Pose[], number]> = {
  "01-02": [[P["01-aerial"], at([-150, 70, 110], vwAt(HERO, 0, 0, 0), 46), at(F(-12, 34, 40), V(0, 3, 0), 50), at(F(4, 9, 20), V(1.5, 4, 0), 58), P["02-villa-front"]], 7],
  "02-03": [[P["02-villa-front"], at(F(1.9, 1.8, 4.5), V(1.9, 2.4, 0), 66), at(F(1.9, 1.8, 2.2), V(1.9, 2.0, 0), 66), P["03-foyer"]], 5],
  "03-04": [[P["03-foyer"], at(V(1.2, EG, 5.6), V(3.4, 1.3, 0), 70), P["04-living"]], 4],
  "04-05": [[P["04-living"], at(V(1.6, EG, 2.6), V(1.9, 1.7, -4), 68), at(V(1.9, EG, -2.5), B(1.9, 1.9, -4.75), 66), at(B(1.9, 1.9, -0.6), B(1.9, 1.8, -4.5), 66), P["05-backyard"]], 6],
  "04-06": [[P["04-living"], at(V(0.4, EG, 3.4), V(2.4, 1.8, 0), 66), at(V(0.1, EG, 1.0), V(3.8, 1.7, -0.6), 62), P["06-lift"]], 5],
  "06-07": [[P["06-lift"], at(V(2.4, EG, -0.6), V(4.4, 1.7, -0.6), 62), at(V(3.575, EG, -0.6), V(3.575, 1.9, -3.5), 64), cab(EG), cab(E1), at(V(1.9, E1, -0.6), V(0, E1, 1.5), 66), at(V(1.4, E1, 2.0), V(-1.5, E1, 3.2), 70), P["07-bedroom"]], 7],
  "06-08": [[P["06-lift"], at(V(2.4, EG, -0.6), V(4.4, 1.7, -0.6), 62), at(V(3.575, EG, -0.6), V(3.575, 1.9, -3.5), 64), cab(EG), cab(E2), at(V(2.4, E2, -0.7), V(-1.5, L2 + 2.4, -1.6), 66), P["08-skylight"]], 7],
  "08-09": [[P["08-skylight"], at(V(1.9, E2, -0.3), V(1.6, E2 - 0.2, 4), 66, 0.15), at(V(1.4, E2, 2.4), V(-1, L2 + 1, 5), 66, 0.45), P["09-skydeck"]], 6],
  "01-10": [[P["01-aerial"], at([-215, 60, 90], [-160, 0, -3], 46), at([-205, 30, 62], [-160, 1, -2], 50), P["10-clubhouse"]], 6],
};

export const SHOTS: Shot[] = Object.entries(SHOTS_RAW).map(([id, [poses, seconds]]) => ({ id, poses, seconds }));
// reverse move (villa front back up to the aerial)
SHOTS.push({ id: "02-01", poses: [...SHOTS_RAW["01-02"][0]].reverse(), seconds: 6 });
