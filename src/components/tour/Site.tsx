"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  BLOOMS,
  FUTURE,
  GREENS,
  HERO,
  PARK1,
  PARK2,
  SITE,
  SLOTS,
  px,
  pz,
  rng,
  type VillaSlot,
  type VillaType,
} from "./layout";
import { MAT_COLORS, merged, villaDims, villaParts, type Mat } from "./geometry";
import { Blobs, Bx, LAMP_MAT, Rect, Tag, useGeo, type Blob } from "./primitives";
import { distToPath } from "./walk";
import { tourState } from "./layout";

// ---------------------------------------------------------------- villas ----
function VillaInstances({ type, hide }: { type: VillaType; hide: string }) {
  const slots = useMemo(
    () => SLOTS.filter((s) => s.type === type && s.id !== hide),
    [type, hide],
  );
  const geos = useMemo(() => merged(villaParts(type)), [type]);
  const refs = useRef<Partial<Record<Mat, THREE.InstancedMesh | null>>>({});

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (const m of Object.values(refs.current)) {
      if (!m) continue;
      slots.forEach((s, i) => {
        o.position.set(s.x, 0.1, s.z);
        o.rotation.set(0, s.rot, 0);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    }
  }, [slots]);

  return (
    <>
      {(Object.keys(geos) as Mat[]).map((k) => (
        <instancedMesh
          ref={(m) => {
            refs.current[k] = m;
          }}
          key={`${k}-${slots.length}`}
          args={[geos[k], undefined, slots.length]}
          castShadow={k !== "lawn" && k !== "stone"}
          receiveShadow
        >
          <meshStandardMaterial
            color={k === "roof" ? (type === "bluebell" ? "#5d6b80" : "#9c6068") : MAT_COLORS[k]}
            roughness={k === "glass" ? 0.12 : 0.85}
            metalness={k === "glass" ? 0.15 : 0}
          />
        </instancedMesh>
      ))}
    </>
  );
}

const toWorld = (s: VillaSlot, lx: number, lz: number): [number, number] => [
  s.x + lx * Math.cos(s.rot) + lz * Math.sin(s.rot),
  s.z - lx * Math.sin(s.rot) + lz * Math.cos(s.rot),
];

// ------------------------------------------------------------ vegetation ----
function useVegetation(low: boolean) {
  return useMemo(() => {
    const r = rng(11);
    const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
    const trunks: Blob[] = [];
    const crowns: Blob[] = [];
    const flowers: Blob[] = [];

    const tree = (x: number, z: number, size = 1, bloom = 0.1) => {
      if (distToPath(x, z) < 3.4) return; // keep the walking route clear
      const h = (2.4 + r() * 1.6) * size;
      const rad = (2 + r() * 1.4) * size;
      trunks.push({ p: [x, 0, z], s: [0.28 * size, h, 0.28 * size], c: "#6b4a33" });
      const c = r() < bloom ? pick(BLOOMS) : pick(GREENS);
      crowns.push({
        p: [x, h + rad * 0.55, z],
        s: [rad, rad * (0.8 + r() * 0.3), rad],
        c,
        ry: r() * 6,
      });
      if (r() < 0.5)
        crowns.push({
          p: [x + (r() - 0.5) * rad, h + rad * 0.2, z + (r() - 0.5) * rad],
          s: [rad * 0.7, rad * 0.6, rad * 0.7],
          c,
          ry: r() * 6,
        });
    };

    // avenue trees along both park edges
    for (const park of [PARK1, PARK2]) {
      for (let x = park.x0 + 2; x < park.x1; x += 9.78) {
        tree(x, park.z0 + 1.6, 0.8, 0.6);
        if (!(park === PARK2 && Math.abs(x - HERO.x) < 16))
          tree(x, park.z1 - 1.6, 0.8, 0.6);
      }
    }
    // loose trees inside the parks, keeping feature areas clear
    const clear: [number, number][] = [
      [px(228), pz(277)],
      [px(760), pz(277)],
      [px(604), pz(277)],
      [px(345), pz(272)],
      [px(815), pz(277)],
    ];
    for (const park of [PARK1, PARK2]) {
      for (let i = 0; i < (low ? 8 : 16); i++) {
        const x = park.x0 + 6 + r() * (park.x1 - park.x0 - 12);
        const z = park.z0 + 5 + r() * (park.z1 - park.z0 - 10);
        if (clear.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 11)) continue;
        if (park === PARK2 && Math.abs(x - HERO.x) < 14) continue;
        tree(x, z, 0.75, 0.45);
      }
    }
    // birds' park grove
    for (let i = 0; i < 7; i++)
      tree(px(700) + (r() - 0.5) * 12, pz(286) + (r() - 0.5) * 7, 0.7, 0.3);

    // boundary planting
    for (let x = SITE.x0 + 4; x < SITE.x1; x += 8.5) {
      tree(x, SITE.z0 - 3.5, 1, 0.12);
      tree(x, SITE.z1 + 3.2, 0.9, 0.3);
    }
    for (let z = SITE.z0; z < SITE.z1; z += 9) tree(SITE.x1 + 3.5, z, 1, 0.1);

    // surrounding hedgerows
    const inRect = (
      x: number,
      z: number,
      q: { x0: number; x1: number; z0: number; z1: number },
      pad: number,
    ) => x > q.x0 - pad && x < q.x1 + pad && z > q.z0 - pad && z < q.z1 + pad;
    const road = { x0: px(0), x1: px(1500), z0: pz(368), z1: pz(402) };
    const main = { x0: px(0), x1: px(36), z0: -900, z1: 900 };
    const segs = low ? 26 : 60;
    for (let i = 0; i < segs; i++) {
      let x = -520 + r() * 1040;
      let z = -360 + r() * 720;
      const a = r() < 0.5 ? 0 : Math.PI / 2;
      const n = 8 + Math.floor(r() * 14);
      for (let j = 0; j < n; j++) {
        x += Math.cos(a) * (6 + r() * 3) + (r() - 0.5) * 3;
        z += Math.sin(a) * (6 + r() * 3) + (r() - 0.5) * 3;
        if (
          inRect(x, z, SITE, 8) ||
          inRect(x, z, FUTURE, -3) ||
          inRect(x, z, road, 3) ||
          inRect(x, z, main, 4) ||
          (x < SITE.x0 && x > -300 && z > -15 && z < 85) // keep the gateway approach open
        )
          continue;
        tree(x, z, 1.1 + r() * 0.5, 0.04);
      }
    }
    // hedge of trees around the future-development parcel
    for (let x = FUTURE.x0; x < FUTURE.x1; x += 7) {
      tree(x, FUTURE.z0 - 1, 1.1, 0.05);
      tree(x, FUTURE.z1 + 1, 1.1, 0.05);
    }

    // ---- flowers
    const bloomAt = (x: number, y: number, z: number, s: number, c?: string) =>
      flowers.push({
        p: [x, y, z],
        s: [s, s * 0.75, s],
        c: c ?? pick(BLOOMS),
        ry: r() * 6,
      });

    // the Floral Garden: a flower-shaped bed in concentric rings
    const fx = px(228);
    const fz = pz(277);
    const ringCols = ["#f5c542", "#e0356f", "#f29ac0", "#8a5bd6", "#fff4f8"];
    for (let k = 0; k < 5; k++) {
      const n = k === 0 ? 5 : k * 11;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * 0.4;
        const rad = k * 1.7 * (1 + 0.14 * Math.cos(a * 6));
        bloomAt(fx + Math.cos(a) * rad, 0.45, fz + Math.sin(a) * rad, 0.62, ringCols[k]);
      }
    }
    // loose beds scattered through both parks
    for (const park of [PARK1, PARK2]) {
      for (let i = 0; i < (low ? 30 : 70); i++) {
        const cx = park.x0 + 3 + r() * (park.x1 - park.x0 - 6);
        const cz = r() < 0.5 ? park.z0 + 3 + r() * 3 : park.z1 - 3 - r() * 3;
        const c = pick(BLOOMS);
        for (let j = 0; j < 3; j++)
          bloomAt(cx + (r() - 0.5) * 2.4, 0.4, cz + (r() - 0.5) * 2.4, 0.5, c);
      }
    }
    return { trunks, crowns, flowers };
  }, [low]);
}

/** Bougainvillea on every villa except the one you can walk into. */
function useVillaBlooms(hide: string) {
  return useMemo(() => {
    const out: Blob[] = [];
    for (const sl of SLOTS) {
      const r = rng(sl.id.split("").reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
      if (sl.id === hide) continue;
      const { zf, f1Front } = villaDims(sl.type);
      const c = BLOOMS[Math.floor(r() * BLOOMS.length)];
      for (const [lx, y, lz, s] of [
        [-3.4 + r() * 3, 3.8, zf + 3.9, 0.75],
        [-2.5 + r() * 5, 7.25, f1Front - 0.7, 0.7],
        [3.2, 0.5, zf + 2.2 + r(), 0.8],
        [-4.3, 1.6 + r(), zf + 4.1, 0.6],
      ] as const) {
        const [wx, wz] = toWorld(sl, lx, lz);
        out.push({
          p: [wx, y, wz],
          s: [s, s * 0.75, s],
          c: r() < 0.7 ? c : BLOOMS[Math.floor(r() * BLOOMS.length)],
          ry: r() * 6,
        });
      }
    }
    return out;
  }, [hide]);
}

function Vegetation({ low, hide }: { low: boolean; hide: string }) {
  const { trunks, crowns, flowers } = useVegetation(low);
  const blooms = useVillaBlooms(hide);
  const trunkGeo = useGeo(() => {
    const g = new THREE.CylinderGeometry(0.7, 1, 1, 6);
    g.translate(0, 0.5, 0);
    return g;
  });
  const crownGeo = useGeo(() => new THREE.IcosahedronGeometry(1, 1));
  const flowerGeo = useGeo(() => new THREE.IcosahedronGeometry(1, 0));
  return (
    <>
      <Blobs items={trunks} geometry={trunkGeo} cast={false} />
      <Blobs items={crowns} geometry={crownGeo} flat cast={!low} />
      <Blobs items={flowers} geometry={flowerGeo} flat cast={false} rough={0.7} />
      <Blobs key={hide} items={blooms} geometry={flowerGeo} flat cast={false} rough={0.7} />
    </>
  );
}

// ----------------------------------------------------------------- ground ---
function Ground() {
  const fields = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 22 }, () => ({
      x: -600 + r() * 1200,
      z: -420 + r() * 840,
      w: 60 + r() * 120,
      d: 40 + r() * 90,
      c: ["#86b35a", "#79a652", "#93bd66", "#6f9c4b"][Math.floor(r() * 4)],
    }));
  }, []);
  const PAVER = "#dcbcab";
  const ASPHALT = "#5b5c61";
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.2} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color="#7dab55" roughness={1} />
      </mesh>
      {fields.map((f, i) => (
        <Bx key={i} s={[f.w, 0.1, f.d]} p={[f.x, -0.2, f.z]} c={f.c} cast={false} rough={1} />
      ))}
      {/* public roads */}
      <Rect r={{ x0: px(4), x1: px(34), z0: -900, z1: 900 }} y={-0.08} c={ASPHALT} />
      <Rect r={{ x0: px(34), x1: px(1500), z0: pz(372), z1: pz(398) }} y={-0.08} c={ASPHALT} />
      {/* community paving: internal streets are the gaps between plots and parks */}
      <Rect r={SITE} y={0} c={PAVER} />
      <Rect r={PARK1} y={0.1} h={0.12} c="#74b354" />
      <Rect r={PARK2} y={0.1} h={0.12} c="#74b354" />
      {/* future development parcel */}
      <Rect r={FUTURE} y={-0.1} h={0.12} c="#8fbe63" />
      <Tag at={[(FUTURE.x0 + FUTURE.x1) / 2, 6, 0]} show={[8.6, 9.5]}>
        Future Development · Phase 2
      </Tag>
      {/* compound wall with a gap at the entry gateway */}
      <Bx s={[SITE.x1 - SITE.x0, 1.7, 0.3]} p={[0, 0, SITE.z0]} c="#efe4d2" />
      <Bx s={[SITE.x1 - SITE.x0, 1.7, 0.3]} p={[0, 0, SITE.z1]} c="#efe4d2" />
      <Bx s={[0.3, 1.7, SITE.z1 - SITE.z0]} p={[SITE.x1, 0, (SITE.z0 + SITE.z1) / 2]} c="#efe4d2" />
      <Bx s={[0.3, 1.7, pz(322) - SITE.z0]} p={[SITE.x0, 0, (SITE.z0 + pz(322)) / 2]} c="#efe4d2" />
      <Bx s={[0.3, 1.7, SITE.z1 - pz(350)]} p={[SITE.x0, 0, (SITE.z1 + pz(350)) / 2]} c="#efe4d2" />
    </>
  );
}

const SKY = {
  top: new THREE.Color("#4f9fe0"),
  mid: new THREE.Color("#bfe2f7"),
  low: new THREE.Color("#f6ead9"),
};
const DUSK = {
  top: new THREE.Color("#2b2f63"),
  mid: new THREE.Color("#f2a07b"),
  low: new THREE.Color("#ffcf9a"),
};
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    top: { value: SKY.top.clone() },
    mid: { value: SKY.mid.clone() },
    low: { value: SKY.low.clone() },
  },
  vertexShader:
    "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader:
    "uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(low, mid, smoothstep(0.0,0.18,h)); c = mix(c, top, smoothstep(0.15,0.9,h)); gl_FragColor = vec4(c,1.0); }",
});

function SkyDome() {
  return (
    <mesh material={skyMat} renderOrder={-1}>
      <sphereGeometry args={[1800, 24, 16]} />
    </mesh>
  );
}

/** Daylight for the walk, easing into dusk on the final terrace stops. */
function DayCycle({ low }: { low: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const { scene } = useThree();
  const sunDay = useMemo(() => new THREE.Color("#fff1dc"), []);
  const sunDusk = useMemo(() => new THREE.Color("#ff9a5c"), []);
  const fogDay = useMemo(() => new THREE.Color("#dcebf2"), []);
  const fogDusk = useMemo(() => new THREE.Color("#e9b89c"), []);
  useFrame(() => {
    const d = tourState.dusk;
    if (sun.current) {
      sun.current.color.copy(sunDay).lerp(sunDusk, d);
      sun.current.intensity = 2.6 - 1.5 * d;
    }
    if (hemi.current) hemi.current.intensity = 1.15 - 0.55 * d;
    if (amb.current) amb.current.intensity = 0.55 - 0.3 * d;
    skyMat.uniforms.top.value.copy(SKY.top).lerp(DUSK.top, d);
    skyMat.uniforms.mid.value.copy(SKY.mid).lerp(DUSK.mid, d);
    skyMat.uniforms.low.value.copy(SKY.low).lerp(DUSK.low, d);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(fogDay).lerp(fogDusk, d);
    LAMP_MAT.emissiveIntensity = 0.6 + 2.2 * d;
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#e6f3ff", "#b9ae8c", 1.15]} />
      <ambientLight ref={amb} intensity={0.55} color="#fff4e6" />
      <directionalLight
        ref={sun}
        position={[-140, 190, 110]}
        intensity={2.6}
        color="#fff1dc"
        castShadow={!low}
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      >
        <orthographicCamera attach="shadow-camera" args={[-240, 240, 110, -110, 10, 600]} />
      </directionalLight>
    </>
  );
}

export function Site({ low, hide }: { low: boolean; hide: string }) {
  return (
    <>
      <SkyDome />
      <fog attach="fog" args={["#dcebf2", 260, 1500]} />
      <DayCycle low={low} />
      <Ground />
      <VillaInstances type="bluebell" hide={hide} />
      <VillaInstances type="carnation" hide={hide} />
      <Vegetation low={low} hide={hide} />
    </>
  );
}
