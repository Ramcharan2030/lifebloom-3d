"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { tourState } from "./layout";

type V3 = [number, number, number];

/** Box mesh whose base sits at p.y. */
export function Bx({
  s,
  p = [0, 0, 0],
  c,
  rot = 0,
  cast = true,
  rough = 0.85,
  opacity,
}: {
  s: V3;
  p?: V3;
  c: string;
  rot?: number;
  cast?: boolean;
  rough?: number;
  opacity?: number;
}) {
  return (
    <mesh
      position={[p[0], p[1] + s[1] / 2, p[2]]}
      rotation-y={rot}
      castShadow={cast}
      receiveShadow
    >
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={c}
        roughness={rough}
        transparent={opacity !== undefined}
        opacity={opacity ?? 1}
      />
    </mesh>
  );
}

/** Flat rectangle from plan bounds. */
export function Rect({
  r,
  y = 0,
  h = 0.1,
  c,
  rough = 0.95,
}: {
  r: { x0: number; x1: number; z0: number; z1: number };
  y?: number;
  h?: number;
  c: string;
  rough?: number;
}) {
  return (
    <Bx
      s={[r.x1 - r.x0, h, r.z1 - r.z0]}
      p={[(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2]}
      c={c}
      cast={false}
      rough={rough}
    />
  );
}

export type Blob = {
  p: V3;
  s: V3;
  c: string;
  ry?: number;
};

/** One instanced mesh for many coloured blobs / props. */
export function Blobs({
  items,
  geometry,
  cast = true,
  rough = 0.9,
  flat = false,
}: {
  items: Blob[];
  geometry: THREE.BufferGeometry;
  cast?: boolean;
  rough?: number;
  flat?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.rotation.set(0, it.ry ?? 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  if (!items.length) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, undefined, items.length]}
      castShadow={cast}
      receiveShadow
    >
      <meshStandardMaterial roughness={rough} flatShading={flat} />
    </instancedMesh>
  );
}

export function useGeo<T extends THREE.BufferGeometry>(make: () => T) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(make, []);
}

// ---- Labels that fade in for a range of the tour ---------------------------
type TagEntry = { el: HTMLElement; from: number; to: number };
const tags = new Set<TagEntry>();

export function updateTags() {
  const u = tourState.u;
  tags.forEach((t) => {
    const on = u >= t.from && u <= t.to;
    t.el.style.opacity = on ? "1" : "0";
  });
}

/** In-scene labels belonged to the fly-over tour; the walk uses screen captions instead. */
export function Tag(_props: {
  at: V3;
  show: [number, number];
  children: React.ReactNode;
  tone?: "light" | "pink" | "blue";
}) {
  return null;
}
// keep the old label API importable
void Html;

// ---- Shared materials -----------------------------------------------------
export const GLASS_MAT = new THREE.MeshStandardMaterial({
  color: "#a9cfe0",
  roughness: 0.05,
  metalness: 0.1,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
});
/** Warm ceiling lamps; Site brightens them at dusk. */
export const LAMP_MAT = new THREE.MeshStandardMaterial({
  color: "#fff6e3",
  emissive: new THREE.Color("#ffe2ad"),
  emissiveIntensity: 0.6,
});

export type Hole = { a: number; b: number; y0: number; y1: number; glass?: boolean };

/**
 * Straight wall with door / window openings. along="x" runs along x at z=at,
 * along="z" runs along z at x=at. `lining` adds a thin inner face in another
 * colour (brick outside, plaster inside); side = which way the room is.
 */
export function Wall({
  along,
  at,
  from,
  to,
  y,
  h,
  t = 0.2,
  c,
  holes = [],
  lining,
}: {
  along: "x" | "z";
  at: number;
  from: number;
  to: number;
  y: number;
  h: number;
  t?: number;
  c: string;
  holes?: Hole[];
  lining?: { c: string; side: 1 | -1 };
}) {
  const pieces: { a: number; b: number; y0: number; y1: number; glass?: boolean }[] = [];
  let cur = from;
  // holes sharing the same horizontal span (e.g. a lift door on every floor) are cut together
  const groups = new Map<string, Hole[]>();
  for (const ho of holes) {
    const k = `${ho.a}|${ho.b}`;
    groups.set(k, [...(groups.get(k) ?? []), ho]);
  }
  for (const g of [...groups.values()].sort((p, q) => p[0].a - q[0].a)) {
    const { a, b } = g[0];
    if (a > cur) pieces.push({ a: cur, b: a, y0: y, y1: y + h });
    let yc = y;
    for (const ho of g.sort((p, q) => p.y0 - q.y0)) {
      if (ho.y0 > yc) pieces.push({ a, b, y0: yc, y1: ho.y0 });
      if (ho.glass) pieces.push({ a, b, y0: ho.y0, y1: ho.y1, glass: true });
      yc = Math.max(yc, ho.y1);
    }
    if (yc < y + h) pieces.push({ a, b, y0: yc, y1: y + h });
    cur = Math.max(cur, b);
  }
  if (to > cur) pieces.push({ a: cur, b: to, y0: y, y1: y + h });

  const box = (p: (typeof pieces)[number], off: number, th: number, col: string | null, k: string) => {
    const len = p.b - p.a;
    const mid = (p.a + p.b) / 2;
    const hh = p.y1 - p.y0;
    const pos: V3 = along === "x" ? [mid, p.y0 + hh / 2, at + off] : [at + off, p.y0 + hh / 2, mid];
    const size: V3 = along === "x" ? [len, hh, th] : [th, hh, len];
    return (
      <mesh key={k} position={pos} castShadow={!p.glass} receiveShadow material={p.glass ? GLASS_MAT : undefined}>
        <boxGeometry args={size} />
        {!p.glass && <meshStandardMaterial color={col!} roughness={0.85} />}
      </mesh>
    );
  };

  return (
    <>
      {pieces.map((p, i) =>
        p.glass ? box(p, 0, 0.04, null, `g${i}`) : box(p, 0, t, c, `w${i}`),
      )}
      {lining &&
        pieces
          .filter((p) => !p.glass)
          .map((p, i) => box(p, lining.side * (t / 2 + 0.011), 0.02, lining.c, `l${i}`))}
    </>
  );
}

type R4 = { x0: number; x1: number; z0: number; z1: number };

/** Floor / ceiling slab with rectangular openings (stairs, lift shafts, skylights). */
export function Slab({ r, holes = [], y, t = 0.25, c, cast = false, glow = 0 }: { r: R4; holes?: R4[]; y: number; t?: number; c: string; cast?: boolean; glow?: number }) {
  const xs = [...new Set([r.x0, r.x1, ...holes.flatMap((h) => [h.x0, h.x1])])].filter((v) => v >= r.x0 && v <= r.x1).sort((a, b) => a - b);
  const zs = [...new Set([r.z0, r.z1, ...holes.flatMap((h) => [h.z0, h.z1])])].filter((v) => v >= r.z0 && v <= r.z1).sort((a, b) => a - b);
  const cells: R4[] = [];
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < zs.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      const cz = (zs[j] + zs[j + 1]) / 2;
      if (holes.some((h) => cx > h.x0 && cx < h.x1 && cz > h.z0 && cz < h.z1)) continue;
      cells.push({ x0: xs[i], x1: xs[i + 1], z0: zs[j], z1: zs[j + 1] });
    }
  return (
    <>
      {cells.map((q, i) => (
        <mesh key={i} position={[(q.x0 + q.x1) / 2, y - t / 2, (q.z0 + q.z1) / 2]} castShadow={cast} receiveShadow>
          <boxGeometry args={[q.x1 - q.x0, t, q.z1 - q.z0]} />
          <meshStandardMaterial color={c} roughness={0.8} emissive={c} emissiveIntensity={glow} />
        </mesh>
      ))}
    </>
  );
}

/** Round ceiling lamp; underside of a ceiling at y. */
export function Lamp({ p, r = 0.28 }: { p: V3; r?: number }) {
  return (
    <mesh position={p} material={LAMP_MAT}>
      <cylinderGeometry args={[r, r, 0.04, 20]} />
    </mesh>
  );
}

export function Plant({ p, s = 1 }: { p: V3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <mesh position-y={0.25} castShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.5, 12]} />
        <meshStandardMaterial color="#e9e2d6" />
      </mesh>
      <mesh position-y={0.95} scale={[0.55, 0.7, 0.55]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#3f7d3a" flatShading />
      </mesh>
    </group>
  );
}

/** Framed painting on a wall; rot turns it to face the room. */
export function Art({ p, w = 1.2, h = 0.9, c = "#d97a8f", rot = 0 }: { p: V3; w?: number; h?: number; c?: string; rot?: number }) {
  return (
    <group position={p} rotation-y={rot}>
      <mesh>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.04]} />
        <meshStandardMaterial color="#2b2522" />
      </mesh>
      <mesh position-z={0.025}>
        <boxGeometry args={[w, h, 0.01]} />
        <meshStandardMaterial color={c} roughness={0.6} />
      </mesh>
    </group>
  );
}
