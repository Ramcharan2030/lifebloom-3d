"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { BLOOMS, px, pz, rng } from "./layout";
import { Blobs, Bx, Rect, Tag, useGeo, type Blob } from "./primitives";
import { ClubInterior } from "./ClubInterior";

const CREAM = "#f3ead9";
const BRICK = "#a8452f";
const WOOD = "#8a5a36";
const WATER = "#39b4dc";
const STONE = "#e7d6c4";

function Water({ r, y = 0.14 }: { r: { x0: number; x1: number; z0: number; z1: number }; y?: number }) {
  return (
    <mesh position={[(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[r.x1 - r.x0, r.z1 - r.z0]} />
      <meshStandardMaterial color={WATER} roughness={0.08} metalness={0.25} />
    </mesh>
  );
}

function Car({ p, c, rot = 0 }: { p: [number, number, number]; c: string; rot?: number }) {
  return (
    <group position={p} rotation-y={rot}>
      <Bx s={[1.8, 0.7, 4.3]} p={[0, 0.3, 0]} c={c} rough={0.35} />
      <Bx s={[1.6, 0.6, 2.2]} p={[0, 1, -0.2]} c="#2a3b47" rough={0.2} />
    </group>
  );
}

// -------------------------------------------------- clubhouse & arrival -----
export function Clubhouse() {
  const cx = px(95);
  const terrace = useMemo(() => {
    const r = rng(21);
    const out: Blob[] = [];
    for (let i = 0; i < 26; i++) {
      const s = 0.6 + r() * 0.5;
      out.push({
        p: [px(66) + r() * 24, 8.3, pz(238) + r() * 9],
        s: [s, s * 0.8, s],
        c: BLOOMS[Math.floor(r() * BLOOMS.length)],
      });
    }
    return out;
  }, []);
  const geo = useGeo(() => new THREE.IcosahedronGeometry(1, 0));

  return (
    <group>
      {/* arrival plaza, water feature, gateway */}
      <Rect r={{ x0: px(40), x1: px(218), z0: pz(316), z1: pz(356) }} y={0.1} h={0.08} c={STONE} />
      <mesh position={[px(120), 0.24, pz(336)]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[4.2, 32]} />
        <meshStandardMaterial color={WATER} roughness={0.08} metalness={0.25} />
      </mesh>
      <mesh position={[px(120), 0.1, pz(336)]}>
        <cylinderGeometry args={[4.9, 4.9, 0.5, 32]} />
        <meshStandardMaterial color={CREAM} />
      </mesh>
      <Bx s={[1.6, 6.2, 1.6]} p={[px(38), 0, pz(322)]} c={BRICK} />
      <Bx s={[1.6, 6.2, 1.6]} p={[px(38), 0, pz(350)]} c={BRICK} />
      <Bx s={[2.2, 1.1, 14.5]} p={[px(38), 6.2, pz(336)]} c={CREAM} />
      <Bx s={[2.6, 0.25, 15.5]} p={[px(38), 7.3, pz(336)]} c="#6d5f58" />
      <Bx s={[3, 3, 3]} p={[px(48), 0, pz(319)]} c={CREAM} />
      <Bx s={[3.6, 0.25, 3.6]} p={[px(48), 3, pz(319)]} c="#6d5f58" />
      {/* visitor parking */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Car
          key={i}
          p={[px(166) + i * 3.4, 0.18, pz(349)]}
          c={["#e9e9ea", "#1f3f8f", "#b9bcc2", "#8d1f2a", "#f4f1ea"][i]}
        />
      ))}
      <Car p={[px(75), 0.18, pz(349)]} c="#c9ccd2" rot={Math.PI / 2} />

      {/* The Whispering Club */}
      <ClubInterior />
      <Bx s={[18, 3.8, 15]} p={[cx - 4, 4.3, pz(280)]} c={BRICK} />
      <Bx s={[28, 0.3, 28]} p={[cx, 4.3, pz(266)]} c={CREAM} cast={false} />
      <Bx s={[19, 0.3, 16]} p={[cx - 4, 8.1, pz(280)]} c={CREAM} />
      <Bx s={[0.15, 2.6, 11]} p={[cx + 5.05, 4.9, pz(280)]} c="#6f97ad" rough={0.1} />
      {/* landscaped terrace on the lower roof */}
      <Bx s={[25, 0.2, 11]} p={[cx, 4.6, pz(244)]} c="#74b354" cast={false} />
      <Blobs items={terrace} geometry={geo} flat cast={false} />
      {/* pergola */}
      {[-9, -3, 3, 9].map((dx) => (
        <Bx key={dx} s={[0.25, 2.6, 0.25]} p={[cx + dx, 4.6, pz(250)]} c={WOOD} />
      ))}
      <Bx s={[20, 0.2, 3]} p={[cx, 7.2, pz(250)]} c={WOOD} />

      {/* pool deck + swimming pool + kids' pool */}
      <Rect r={{ x0: px(131), x1: px(180), z0: pz(232), z1: pz(306) }} y={0.1} h={0.1} c="#c9a27a" />
      <Water r={{ x0: px(138), x1: px(160), z0: pz(238), z1: pz(300) }} y={0.24} />
      <Water r={{ x0: px(160), x1: px(175), z0: pz(272), z1: pz(300) }} y={0.24} />
      {[0, 1, 2, 3].map((i) => (
        <Bx key={i} s={[0.8, 0.35, 2]} p={[px(168), 0.2, pz(240) + i * 2.6]} c="#ffffff" />
      ))}
      {/* tennis court + half basketball court */}
      <Rect r={{ x0: px(70), x1: px(134), z0: pz(184), z1: pz(218) }} y={0.1} h={0.06} c="#4f8f3f" />
      <Rect r={{ x0: px(76), x1: px(128), z0: pz(189), z1: pz(213) }} y={0.14} h={0.05} c="#2f7fd1" />
      <Bx s={[0.1, 1, 10]} p={[px(102), 0.2, pz(201)]} c="#ffffff" cast={false} />
      <Rect r={{ x0: px(148), x1: px(178), z0: pz(194), z1: pz(220) }} y={0.1} h={0.08} c="#d9784a" />
      <Bx s={[0.2, 3.2, 0.2]} p={[px(151), 0.1, pz(207)]} c="#444" />
      <Bx s={[0.1, 1, 1.6]} p={[px(152), 2.9, pz(207)]} c="#fff" />

      <Tag at={[px(38), 11, pz(336)]} show={[0.55, 1.5]}>Entry Gateway</Tag>
      <Tag at={[px(120), 4, pz(336)]} show={[0.55, 1.5]}>Arrival Plaza</Tag>
      <Tag at={[cx - 4, 14, pz(280)]} show={[1.5, 2.5]} tone="pink">The Whispering Club</Tag>
      <Tag at={[px(150), 3, pz(266)]} show={[1.5, 2.5]} tone="blue">Swimming Pool</Tag>
      <Tag at={[px(102), 5, pz(201)]} show={[1.5, 2.5]}>Tennis Court</Tag>
    </group>
  );
}

// ------------------------------------------------------------------ parks ---
function Gazebo({ p }: { p: [number, number] }) {
  return (
    <group position={[p[0], 0.2, p[1]]}>
      <mesh position-y={0.15} receiveShadow>
        <cylinderGeometry args={[3.4, 3.4, 0.3, 8]} />
        <meshStandardMaterial color={STONE} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Bx key={i} s={[0.2, 2.8, 0.2]} p={[Math.cos(a) * 2.9, 0.3, Math.sin(a) * 2.9]} c={CREAM} />;
      })}
      <mesh position-y={4} castShadow>
        <coneGeometry args={[4, 1.9, 8]} />
        <meshStandardMaterial color="#6d5f58" flatShading />
      </mesh>
    </group>
  );
}

function Pavilion({ p }: { p: [number, number] }) {
  return (
    <group position={[p[0], 0.2, p[1]]}>
      <Bx s={[8, 0.25, 5]} c={WOOD} />
      {[
        [-3.6, -2.1],
        [3.6, -2.1],
        [-3.6, 2.1],
        [3.6, 2.1],
      ].map(([x, z], i) => (
        <Bx key={i} s={[0.25, 2.9, 0.25]} p={[x, 0.25, z]} c={CREAM} />
      ))}
      <Bx s={[8.8, 0.3, 5.8]} p={[0, 3.1, 0]} c={CREAM} />
      <Bx s={[2.4, 0.5, 0.7]} p={[-1.5, 0.25, 0]} c="#e0356f" />
      <Bx s={[2.4, 0.5, 0.7]} p={[1.8, 0.25, 0.8]} c="#f5c542" />
    </group>
  );
}

function Palm({ p }: { p: [number, number] }) {
  return (
    <group position={[p[0], 0.2, p[1]]}>
      <mesh position-y={3.5} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 7, 6]} />
        <meshStandardMaterial color="#8a6a4a" />
      </mesh>
      <mesh position-y={7.2} scale={[2.6, 0.5, 2.6]} castShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#3f8a3a" flatShading />
      </mesh>
    </group>
  );
}

function Swing({ p }: { p: [number, number] }) {
  return (
    <group position={[p[0], 0.2, p[1]]}>
      <Bx s={[0.15, 2.6, 0.15]} p={[-1.2, 0, 0]} c={WOOD} />
      <Bx s={[0.15, 2.6, 0.15]} p={[1.2, 0, 0]} c={WOOD} />
      <Bx s={[2.7, 0.15, 0.15]} p={[0, 2.6, 0]} c={WOOD} />
      <Bx s={[1.3, 0.12, 0.5]} p={[0, 0.7, 0]} c="#f29ac0" />
    </group>
  );
}

function Amphitheatre({ p }: { p: [number, number] }) {
  const steps = useMemo(
    () =>
      [0, 1, 2, 3].map((k) => {
        const ri = 4.5 + k * 1.8;
        const ro = ri + 1.8;
        const s = new THREE.Shape();
        s.absarc(0, 0, ro, 0, Math.PI, false);
        s.absarc(0, 0, ri, Math.PI, 0, true);
        const g = new THREE.ExtrudeGeometry(s, {
          depth: 0.45 * (k + 1),
          bevelEnabled: false,
          curveSegments: 20,
        });
        g.rotateX(-Math.PI / 2);
        return g;
      }),
    [],
  );
  return (
    <group position={[p[0], 0.2, p[1]]} rotation-y={Math.PI / 2}>
      <mesh position-y={0.1} receiveShadow>
        <cylinderGeometry args={[4.5, 4.5, 0.2, 32]} />
        <meshStandardMaterial color={WOOD} />
      </mesh>
      {steps.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color={i % 2 ? "#e9dccb" : "#d9c8b4"} />
        </mesh>
      ))}
    </group>
  );
}

function PlayArea({ p }: { p: [number, number] }) {
  return (
    <group position={[p[0], 0.2, p[1]]}>
      <mesh position-y={0.06} receiveShadow>
        <cylinderGeometry args={[7, 7, 0.12, 24]} />
        <meshStandardMaterial color="#f0c98c" />
      </mesh>
      <Bx s={[2.4, 0.3, 2.4]} p={[-2, 1.6, 0]} c="#f5c542" />
      {[
        [-3, -1],
        [-1, -1],
        [-3, 1],
        [-1, 1],
      ].map(([x, z], i) => (
        <Bx key={i} s={[0.18, 1.6, 0.18]} p={[x, 0, z]} c="#2f7fd1" />
      ))}
      <mesh position={[0.9, 1, 0]} rotation-z={-0.5} castShadow>
        <boxGeometry args={[4, 0.15, 1.1]} />
        <meshStandardMaterial color="#e0356f" />
      </mesh>
      <Bx s={[0.2, 2.4, 0.2]} p={[3.5, 0, -3]} c="#8a5bd6" />
      <Bx s={[0.2, 2.4, 0.2]} p={[3.5, 0, 3]} c="#8a5bd6" />
      <Bx s={[0.2, 0.2, 6.2]} p={[3.5, 2.4, 0]} c="#8a5bd6" />
      <Bx s={[0.5, 0.1, 1]} p={[3.5, 0.7, -1.2]} c="#ff7a3d" />
      <Bx s={[0.5, 0.1, 1]} p={[3.5, 0.7, 1.2]} c="#ff7a3d" />
    </group>
  );
}

export function Parks() {
  // meandering walkway of stepping discs through each park
  const stones = useMemo(() => {
    const out: Blob[] = [];
    for (const [x0, x1] of [
      [px(204), px(476)],
      [px(576), px(858)],
    ]) {
      for (let x = x0; x < x1; x += 1.9) {
        const z = pz(277) + Math.sin((x - x0) / 9) * 4.6;
        out.push({ p: [x, 0.22, z], s: [1.15, 0.08, 1.15], c: STONE });
      }
    }
    return out;
  }, []);
  const disc = useGeo(() => new THREE.CylinderGeometry(1, 1, 1, 12));

  return (
    <group>
      <Blobs items={stones} geometry={disc} cast={false} />

      {/* Park 1 — floral garden, readers' zone, palm swing court, hammocks, gazebo */}
      <Pavilion p={[px(283), pz(268)]} />
      {[
        [px(332), pz(262)],
        [px(358), pz(262)],
        [px(332), pz(284)],
        [px(358), pz(284)],
        [px(345), pz(292)],
      ].map((q, i) => (
        <Palm key={i} p={q as [number, number]} />
      ))}
      <Swing p={[px(340), pz(272)]} />
      <Swing p={[px(351), pz(275)]} />
      {[0, 1, 2].map((i) => (
        <group key={i} position={[px(388) + i * 5, 0.2, pz(290)]}>
          <Bx s={[0.15, 1.5, 0.15]} p={[-1.6, 0, 0]} c={WOOD} />
          <Bx s={[0.15, 1.5, 0.15]} p={[1.6, 0, 0]} c={WOOD} />
          <Bx s={[3, 0.08, 0.9]} p={[0, 0.8, 0]} c={["#e0356f", "#2f7fd1", "#f5c542"][i]} />
        </group>
      ))}
      <Gazebo p={[px(432), pz(266)]} />
      <mesh position={[px(462), 0.24, pz(286)]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[3, 24]} />
        <meshStandardMaterial color={WATER} roughness={0.08} metalness={0.25} />
      </mesh>

      {/* Park 2 — playscapes, yoga deck, birds' park, amphitheatre, community lawn */}
      <PlayArea p={[px(604), pz(277)]} />
      <Bx s={[9, 0.3, 6]} p={[px(650), 0.2, pz(265)]} c={WOOD} cast={false} />
      <Rect r={{ x0: px(630), x1: px(676), z0: pz(289), z1: pz(294) }} y={0.2} h={0.05} c="#d9b98a" />
      {[0, 1, 2].map((i) => (
        <group key={i} position={[px(694) + i * 5, 0.2, pz(290) - i * 1.5]}>
          <Bx s={[0.12, 3, 0.12]} c={WOOD} />
          <Bx s={[0.7, 0.6, 0.7]} p={[0, 3, 0]} c="#ffffff" />
          <Bx s={[0.9, 0.12, 0.9]} p={[0, 3.6, 0]} c="#e0356f" />
        </group>
      ))}
      <Amphitheatre p={[px(758), pz(277)]} />
      <Gazebo p={[px(800), pz(266)]} />
      <mesh position={[px(838), 0.26, pz(280)]} rotation-x={-Math.PI / 2} scale={[1.5, 1, 1]}>
        <circleGeometry args={[5, 32]} />
        <meshStandardMaterial color="#b9bcc2" roughness={0.5} />
      </mesh>

      <Tag at={[px(228), 4, pz(277)]} show={[2.5, 3.5]} tone="pink">Floral Garden</Tag>
      <Tag at={[px(283), 6, pz(268)]} show={[2.5, 3.5]}>Readers&apos; Zone</Tag>
      <Tag at={[px(345), 10, pz(274)]} show={[2.5, 3.5]}>Palm Swing Court</Tag>
      <Tag at={[px(393), 4, pz(290)]} show={[2.5, 3.5]}>Hammock Garden</Tag>
      <Tag at={[px(604), 5, pz(277)]} show={[3.5, 4.5]} tone="pink">Kids&apos; Play Area</Tag>
      <Tag at={[px(650), 3, pz(265)]} show={[3.5, 4.5]}>Yoga Deck</Tag>
      <Tag at={[px(700), 7, pz(288)]} show={[3.5, 4.5]}>Birds&apos; Park</Tag>
      <Tag at={[px(758), 5, pz(277)]} show={[3.5, 4.5]} tone="blue">Amphitheatre</Tag>
      <Tag at={[px(838), 3, pz(280)]} show={[3.5, 4.5]}>Skating Rink</Tag>
    </group>
  );
}
