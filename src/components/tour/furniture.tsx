"use client";

import { Bx } from "./primitives";

type P2 = [number, number];
const WOOD = "#8a5a36";

/** Sofa: seat faces +z before rotation. rot = -PI/2 faces -x, PI/2 faces +x, PI faces -z. */
export function Sofa({ p, y = 0, rot = 0, c = "#cdbda5", len = 2.4 }: { p: P2; y?: number; rot?: number; c?: string; len?: number }) {
  return (
    <group position={[p[0], y, p[1]]} rotation-y={rot}>
      <Bx s={[len, 0.42, 0.95]} c={c} />
      <Bx s={[len, 0.85, 0.22]} p={[0, 0, -0.38]} c={c} />
      <Bx s={[0.22, 0.62, 0.95]} p={[-len / 2 + 0.11, 0, 0]} c={c} />
      <Bx s={[0.22, 0.62, 0.95]} p={[len / 2 - 0.11, 0, 0]} c={c} />
      <Bx s={[0.5, 0.35, 0.12]} p={[-len / 4, 0.42, -0.2]} c="#e07a96" />
      <Bx s={[0.5, 0.35, 0.12]} p={[len / 4, 0.42, -0.2]} c="#f2d38a" />
    </group>
  );
}

export function Armchair({ p, y = 0, rot = 0, c = "#e8dcc8" }: { p: P2; y?: number; rot?: number; c?: string }) {
  return <Sofa p={p} y={y} rot={rot} c={c} len={0.9} />;
}

/** Bed: headboard at -z before rotation. rot = PI/2 puts the headboard at -x. */
export function Bed({ p, y = 0, rot = 0, c = "#f29ac0", stands = true }: { p: P2; y?: number; rot?: number; c?: string; stands?: boolean }) {
  return (
    <group position={[p[0], y, p[1]]} rotation-y={rot}>
      <Bx s={[1.9, 0.32, 2.1]} c={WOOD} />
      <Bx s={[1.85, 0.22, 2.0]} p={[0, 0.32, 0.02]} c="#ffffff" />
      <Bx s={[1.9, 1.15, 0.12]} p={[0, 0, -1.05]} c="#d9c8b4" />
      <Bx s={[1.88, 0.06, 0.95]} p={[0, 0.54, 0.5]} c={c} />
      <Bx s={[0.6, 0.15, 0.35]} p={[-0.45, 0.54, -0.7]} c="#fbf6ee" />
      <Bx s={[0.6, 0.15, 0.35]} p={[0.45, 0.54, -0.7]} c="#fbf6ee" />
      {stands && (
        <>
          <Bx s={[0.45, 0.5, 0.4]} p={[-1.25, 0, -0.8]} c={WOOD} />
          <Bx s={[0.45, 0.5, 0.4]} p={[1.25, 0, -0.8]} c={WOOD} />
          <Bx s={[0.14, 0.45, 0.14]} p={[-1.25, 0.5, -0.8]} c="#f5c542" />
          <Bx s={[0.14, 0.45, 0.14]} p={[1.25, 0.5, -0.8]} c="#f5c542" />
        </>
      )}
    </group>
  );
}

export function Table({ p, y = 0, w = 2, d = 0.95, h = 0.75, c = WOOD }: { p: P2; y?: number; w?: number; d?: number; h?: number; c?: string }) {
  return (
    <group position={[p[0], y, p[1]]}>
      <Bx s={[w, 0.06, d]} p={[0, h - 0.06, 0]} c={c} />
      {[
        [-w / 2 + 0.08, -d / 2 + 0.08],
        [w / 2 - 0.08, -d / 2 + 0.08],
        [-w / 2 + 0.08, d / 2 - 0.08],
        [w / 2 - 0.08, d / 2 - 0.08],
      ].map(([x, z], i) => (
        <Bx key={i} s={[0.07, h - 0.06, 0.07]} p={[x, 0, z]} c="#3a2e27" cast={false} />
      ))}
    </group>
  );
}

export function Chair({ p, y = 0, rot = 0, c = "#e9dccb" }: { p: P2; y?: number; rot?: number; c?: string }) {
  return (
    <group position={[p[0], y, p[1]]} rotation-y={rot}>
      <Bx s={[0.46, 0.46, 0.46]} c={c} />
      <Bx s={[0.46, 0.5, 0.08]} p={[0, 0.46, -0.2]} c={c} />
    </group>
  );
}

/** Kitchen / reception counter with a contrasting top. */
export function Counter({ p, y = 0, w, d = 0.65, h = 0.9, c = "#4a4f55", top = "#efe6d8" }: { p: P2; y?: number; w: number; d?: number; h?: number; c?: string; top?: string }) {
  return (
    <group position={[p[0], y, p[1]]}>
      <Bx s={[w, h - 0.05, d]} c={c} />
      <Bx s={[w + 0.04, 0.05, d + 0.04]} p={[0, h - 0.05, 0]} c={top} />
    </group>
  );
}

export function Rug({ p, y = 0, w, d, c = "#d9c3b0" }: { p: P2; y?: number; w: number; d: number; c?: string }) {
  return <Bx s={[w, 0.015, d]} p={[p[0], y, p[1]]} c={c} cast={false} />;
}
