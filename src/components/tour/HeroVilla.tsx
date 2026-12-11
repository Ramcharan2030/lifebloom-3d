"use client";

// The villa you can walk into, built on whichever plot is selected.
// Local coordinates: front of the house is +z, width runs along x.
// Interior z values are written for the 14 m Bluebell house and passed through
// m() so the same rooms fit the shorter Carnation house.
import { createContext, useContext, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { VillaSlot } from "./layout";
import { gable } from "./geometry";
import { L1, L2, LG, toLocalAt } from "./walk";
import { villaSpec, type VillaSpec } from "./villaSpec";
import { Art, Bx, Lamp, Plant, Slab, Wall, type Hole } from "./primitives";
import { Armchair, Bed, Chair, Counter, Rug, Sofa, Table } from "./furniture";

const BRICK = "#a8452f";
const CREAM = "#f3ead9";
const PLASTER = "#f8f3ea";
const WOOD = "#7a4a2b";
const OAK = "#d6a874";
const TILE = "#ece3d4";

const X0 = -4.375;
const X1 = 4.375;
const FH = 3.3; // floor to floor
const WH = FH - 0.25; // wall height up to the next slab
const LR = L2 + FH; // roof slab top
const LEVELS = [LG, L1, L2];

const Ctx = createContext<VillaSpec>(villaSpec("bluebell"));
const useSpec = () => useContext(Ctx);

function Stair({ y }: { y: number }) {
  const { m, k } = useSpec();
  const rise = FH / 18;
  const tread = 2.8 / 9;
  return (
    <group position-z={m(0)} scale-z={k}>
      {Array.from({ length: 9 }, (_, i) => (
        <Bx key={`a${i}`} s={[1.1, rise * (i + 1), tread]} p={[-3.55, y, -0.6 - tread * (i + 0.5)]} c="#e2d3bd" />
      ))}
      <Bx s={[2.3, FH / 2, 0.6]} p={[-3, y, -3.7]} c="#e2d3bd" />
      {Array.from({ length: 9 }, (_, i) => (
        <Bx key={`b${i}`} s={[1.1, FH / 2 + rise * (i + 1), tread]} p={[-2.4, y, -3.4 + tread * (i + 0.5)]} c="#e2d3bd" />
      ))}
      <Bx s={[0.04, 1, 2.8]} p={[-2.98, y + FH / 2 + 0.2, -2]} c="#cfe3ec" opacity={0.35} />
    </group>
  );
}

function LiftShaft() {
  const { LIFT, CAB } = useSpec();
  const door = (L: number): Hole => ({ a: CAB.z - 0.55, b: CAB.z + 0.55, y0: L, y1: L + 2.3 });
  const top = LR - LG;
  return (
    <group>
      <Wall along="z" at={LIFT.x0 + 0.075} from={LIFT.z0} to={LIFT.z1} y={LG} h={top} t={0.15} c="#d9d4cc" holes={LEVELS.map(door)} />
      <Wall along="z" at={LIFT.x1 - 0.075} from={LIFT.z0} to={LIFT.z1} y={LG} h={top} t={0.15} c="#d9d4cc" />
      <Wall along="x" at={LIFT.z0 + 0.075} from={LIFT.x0} to={LIFT.x1} y={LG} h={top} t={0.15} c="#d9d4cc" />
      <Wall along="x" at={LIFT.z1 - 0.075} from={LIFT.x0} to={LIFT.x1} y={LG} h={top} t={0.15} c="#d9d4cc" />
    </group>
  );
}

/** Lift cab follows the camera when you ride it and waits on your floor otherwise. */
function LiftCab({ slot }: { slot: VillaSlot }) {
  const { LIFT, CAB } = useSpec();
  const cab = useRef<THREE.Group>(null);
  const doorA = useRef<THREE.Mesh>(null);
  const doorB = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const y = useRef(LG);
  useFrame(() => {
    const l = toLocalAt(slot, camera.position.x, camera.position.z);
    const inside = l.x > LIFT.x0 + 0.1 && l.x < LIFT.x1 - 0.1 && l.z > LIFT.z0 + 0.1 && l.z < LIFT.z1 - 0.1;
    const fy = camera.position.y - 1.6;
    if (inside) y.current = Math.min(L2, Math.max(LG, fy));
    else y.current = LEVELS.reduce((b, L) => (Math.abs(L - fy) < Math.abs(b - fy) ? L : b), LG);
    if (cab.current) cab.current.position.y = y.current;
    const off = Math.min(...LEVELS.map((L) => Math.abs(y.current - L)));
    const open = Math.max(0, 1 - off / 0.5);
    if (doorA.current) doorA.current.position.z = -0.32 - 0.5 * open;
    if (doorB.current) doorB.current.position.z = 0.32 + 0.5 * open;
  });
  return (
    <group ref={cab} position={[CAB.x, LG, CAB.z]}>
      <Bx s={[1.3, 0.06, 1.3]} c="#3a3330" cast={false} />
      <Bx s={[1.3, 0.06, 1.3]} p={[0, 2.45, 0]} c="#efe9df" cast={false} />
      <Bx s={[0.04, 2.45, 1.3]} p={[0.63, 0, 0]} c="#c8a27a" cast={false} />
      <Bx s={[1.3, 2.45, 0.04]} p={[0, 0, -0.63]} c="#c8a27a" cast={false} />
      <Bx s={[1.3, 2.45, 0.04]} p={[0, 0, 0.63]} c="#c8a27a" cast={false} />
      <Bx s={[0.02, 1.2, 0.6]} p={[0.6, 0.9, 0]} c="#dfe9ee" rough={0.05} cast={false} />
      <Lamp p={[0, 2.42, 0]} r={0.3} />
      <mesh ref={doorA} position={[-0.63, 1.2, -0.32]}>
        <boxGeometry args={[0.04, 2.4, 0.62]} />
        <meshStandardMaterial color="#b8bcc2" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh ref={doorB} position={[-0.63, 1.2, 0.32]}>
        <boxGeometry args={[0.04, 2.4, 0.62]} />
        <meshStandardMaterial color="#b8bcc2" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

function GroundFloor() {
  const { m, k, ZF, ZB, type } = useSpec();
  const y = LG;
  const consoleLen = 1.6 * k;
  return (
    <group>
      <Slab r={{ x0: X0, x1: X1, z0: ZB, z1: ZF }} y={y} c={TILE} />
      {/* outer walls: brick outside, plaster inside */}
      <Wall along="x" at={ZF - 0.1} from={X0} to={X1} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: -1 }}
        holes={[
          { a: 1.3, b: 2.5, y0: y, y1: y + 2.5 },
          { a: -3.8, b: -1.4, y0: y + 0.8, y1: y + 2.6, glass: true },
          { a: 2.9, b: 4.0, y0: y + 0.8, y1: y + 2.6, glass: true },
        ]} />
      <Wall along="x" at={ZB + 0.1} from={X0} to={X1} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: 1 }}
        holes={[
          { a: 1.1, b: 4.1, y0: y, y1: y + 2.6 },
          { a: -3.6, b: -1.8, y0: y + 1.1, y1: y + 2.3, glass: true },
        ]} />
      <Wall along="z" at={X0 + 0.1} from={ZB} to={ZF} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: 1 }} />
      <Wall along="z" at={X1 - 0.1} from={ZB} to={ZF} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: -1 }}
        holes={[{ a: m(3.4), b: m(5.2), y0: y + 1.4, y1: y + 2.6, glass: true }]} />
      {/* partitions */}
      <Wall along="z" at={-0.6} from={m(2.2)} to={ZF - 0.2} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: m(2.4), b: m(2.4) + 0.95, y0: y, y1: y + 2.3 }]} />
      <Wall along="x" at={m(2.2)} from={X0 + 0.2} to={-0.6} y={y} h={WH} t={0.14} c={PLASTER} />
      <Wall along="z" at={-1.6} from={m(-4.2)} to={m(2.2)} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: m(-0.9) - 0.45, b: m(-0.9) + 0.45, y0: y, y1: y + 2.3 }]} />
      <Wall along="x" at={m(-4.2)} from={X0 + 0.2} to={-1.6} y={y} h={WH} t={0.14} c={PLASTER} />
      <Wall along="x" at={m(-0.2)} from={X0 + 0.2} to={-1.6} y={y} h={WH} t={0.14} c={PLASTER} />
      <Stair y={y} />

      {/* foyer + living */}
      <Bx s={[0.45, 0.85, consoleLen]} p={[4.0, y, ZF - 0.2 - consoleLen / 2]} c={WOOD} />
      <Art p={[4.26, y + 1.8, ZF - 0.2 - consoleLen / 2]} rot={-Math.PI / 2} w={1.2 * k} h={0.8} c="#2f8fd8" />
      <Rug p={[3.0, m(3.2)]} y={y} w={2.6} d={3.4 * k} c="#d9c3b0" />
      <Sofa p={[3.85, m(3.2)]} y={y} rot={-Math.PI / 2} c="#cdbda5" />
      <Table p={[3.0, m(3.2)]} y={y} w={0.7} d={1.2} h={0.38} c="#3a2e27" />
      <Armchair p={[2.95, m(4.75)]} y={y} rot={Math.PI} c="#e8dcc8" />
      <Armchair p={[2.95, m(1.65)]} y={y} c="#e8dcc8" />
      <Art p={[-0.51, y + 1.7, m(4.5)]} rot={Math.PI / 2} w={1.8 * k} h={1.1} c="#e07a96" />
      <Bx s={[0.4, 0.8, 1.8 * k]} p={[-0.3, y, m(4.5)]} c={WOOD} />
      <Plant p={[0.0, y, ZF - 0.55]} s={1.1} />
      {/* dining */}
      <Table p={[-0.1, m(-2.3)]} y={y} w={2.0} d={0.95} c={OAK} />
      {[-0.7, -0.1, 0.5].map((x) => (
        <group key={x}>
          <Chair p={[x, m(-2.3) + 0.72]} y={y} rot={Math.PI} />
          <Chair p={[x, m(-2.3) - 0.72]} y={y} />
        </group>
      ))}
      <Lamp p={[-0.1, y + 2.1, m(-2.3)]} r={0.35} />
      {/* kitchen */}
      <Counter p={[-1.65, ZB + 0.55]} y={y} w={4.9} c="#3f4a52" />
      <Bx s={[4.9, 0.8, 0.4]} p={[-1.65, y + 1.75, ZB + 0.42]} c="#e9e0d2" />
      <Counter p={[-0.6, m(-5.4)]} y={y} w={2.2} d={0.9} h={0.95} c="#3f4a52" />
      {[-1.3, -0.6, 0.1].map((x) => (
        <Bx key={x} s={[0.4, 0.75, 0.4]} p={[x, y, m(-5.4) + 0.8]} c="#c8a27a" />
      ))}
      <Bx s={[0.65, 2.3, 2.0 * k]} p={[3.9, y, ZB + 0.25 + k]} c="#d9d4cc" />
      {/* bedroom 1 */}
      <Bed p={[-3.2, m(4.4)]} y={y} rot={Math.PI / 2} c="#f29ac0" />
      {type === "bluebell" ? (
        <Bx s={[2.6, 2.3, 0.6]} p={[-2.3, y, m(2.2) + 0.37]} c="#d7c3a8" />
      ) : (
        <Bx s={[1.5, 2.3, 0.6]} p={[-2.75, y, m(2.2) + 0.37]} c="#d7c3a8" />
      )}
      <Rug p={[-2.2, m(4.4)]} y={y} w={1.8} d={2.6 * k} c="#f4e3d3" />
      <Art p={[-4.16, y + 1.75, m(4.4)]} rot={Math.PI / 2} w={1.4} h={0.7} c="#8a5bd6" />

      {[[2.6, 4.6], [2.6, 0.8], [-0.1, -5.4], [-2.5, 4.4], [1.9, -3.6]].map(([x, z], i) => (
        <Lamp key={i} p={[x, y + WH - 0.02, m(z)]} />
      ))}
    </group>
  );
}

function FirstFloor() {
  const { m, k, ZF, ZB, F1F, LIFT, HALL, type } = useSpec();
  const y = L1;
  const roomy = type === "bluebell";
  return (
    <group>
      <Slab r={{ x0: X0, x1: X1, z0: ZB, z1: ZF }} holes={[HALL, LIFT]} y={y} c={OAK} glow={0.3} />
      <Wall along="x" at={F1F - 0.1} from={X0} to={0.6} y={y} h={WH} c={CREAM} lining={{ c: PLASTER, side: -1 }}
        holes={[
          { a: -1.3, b: 0.3, y0: y, y1: y + 2.5 },
          { a: -3.8, b: -2.2, y0: y + 0.9, y1: y + 2.5, glass: true },
        ]} />
      {/* brick bay window of bedroom 2 */}
      <Wall along="z" at={0.7} from={F1F} to={ZF + 0.1} y={y} h={WH} c={BRICK} />
      <Wall along="z" at={4.1} from={F1F} to={ZF + 0.1} y={y} h={WH} c={BRICK} />
      <Bx s={[0.3, WH, 0.2]} p={[4.25, y, F1F - 0.1]} c={CREAM} />
      <Wall along="x" at={ZF} from={0.6} to={4.2} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: -1 }}
        holes={[
          { a: 0.95, b: 1.85, y0: y + 0.5, y1: y + 2.6, glass: true },
          { a: 2.05, b: 2.95, y0: y + 0.5, y1: y + 2.6, glass: true },
          { a: 3.15, b: 3.95, y0: y + 0.5, y1: y + 2.6, glass: true },
        ]} />
      <Wall along="x" at={ZB + 0.1} from={X0} to={X1} y={y} h={WH} c={CREAM} lining={{ c: PLASTER, side: 1 }}
        holes={[
          { a: -3.4, b: -0.6, y0: y + 0.8, y1: y + 2.5, glass: true },
          { a: 0.8, b: 3.6, y0: y + 0.8, y1: y + 2.5, glass: true },
        ]} />
      <Wall along="z" at={X0 + 0.1} from={ZB} to={F1F} y={y} h={WH} c={CREAM} lining={{ c: PLASTER, side: 1 }} />
      <Wall along="z" at={X1 - 0.1} from={ZB} to={F1F} y={y} h={WH} c={CREAM} lining={{ c: PLASTER, side: -1 }} />
      {/* partitions */}
      <Wall along="x" at={m(1.5)} from={X0 + 0.2} to={X1 - 0.2} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: 1.3, b: 2.5, y0: y, y1: y + 2.3 }]} />
      <Wall along="z" at={-1.6} from={m(1.5)} to={F1F - 0.2} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: m(3.5) - 0.45, b: m(3.5) + 0.45, y0: y, y1: y + 2.3 }]} />
      <Wall along="z" at={-1.6} from={m(-4.2)} to={m(1.5)} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: m(-0.9) - 0.45, b: m(-0.9) + 0.45, y0: y, y1: y + 2.3 }]} />
      <Wall along="x" at={m(-4.2)} from={X0 + 0.2} to={X1 - 0.2} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: 1.3, b: 2.3, y0: y, y1: y + 2.2 }]} />
      <Bx s={[1.0, 2.2, 0.05]} p={[1.8, y, m(-4.2) + 0.07]} c={WOOD} />
      <Stair y={y} />

      {/* family lounge */}
      <Rug p={[-0.2, m(-2.5)]} y={y} w={2.4} d={3 * k} c="#e9d9c4" />
      <Sofa p={[0.6, m(-2.5)]} y={y} rot={-Math.PI / 2} c="#9fb7c9" len={roomy ? 2.4 : 2} />
      <Table p={[-0.4, m(-2.5)]} y={y} w={0.6} d={1.1} h={0.38} c="#3a2e27" />
      <Bx s={[0.4, 0.5, 2 * k]} p={[-1.33, y, m(-2.5)]} c={WOOD} />
      <Bx s={[0.06, 0.9, 1.5 * k]} p={[-1.5, y + 1.1, m(-2.5)]} c="#15171a" rough={0.2} />
      <Plant p={[2.4, y, m(-3.7)]} />
      {/* bedroom 2 */}
      <Bed p={[3.3, m(3.4)]} y={y} rot={-Math.PI / 2} c="#8a5bd6" stands={roomy} />
      <Armchair p={[2.4, (F1F + ZF) / 2 + 0.1]} y={y} rot={Math.PI} c="#f2d38a" />
      <Rug p={[2.4, m(3.4)]} y={y} w={1.6} d={2.6 * k} c="#f4e3d3" />
      {/* bedroom 3 (behind the door) */}
      <Bed p={[-2.2, ZB + 1.35]} y={y} rot={Math.PI / 2} c="#2f8fd8" stands={roomy} />

      {/* balcony over the car porch */}
      <Bx s={[5.4, 0.3, 4.45]} p={[-1.9, y - 0.3, ZF + 2.2]} c={CREAM} cast={false} />
      <Bx s={[5.3, 0.02, ZF + 4.4 - F1F]} p={[-1.9, y + 0.0, (F1F + ZF + 4.4) / 2]} c="#c9a27a" cast={false} />
      <Bx s={[5.4, 1.05, 0.05]} p={[-1.9, y, ZF + 4.4]} c="#cfe3ec" opacity={0.35} />
      <Bx s={[0.05, 1.05, 4.4]} p={[-4.6, y, ZF + 2.2]} c="#cfe3ec" opacity={0.35} />
      <Bx s={[0.05, 1.05, 4.4]} p={[0.8, y, ZF + 2.2]} c="#cfe3ec" opacity={0.35} />
      <Bx s={[4.8, 0.45, 0.45]} p={[-1.9, y, ZF + 4.0]} c="#3f7d3a" />
      {[-3.6, -2.4, -1.2, 0].map((x, i) => (
        <mesh key={x} position={[x, y + 0.7, ZF + 4.0]} scale={[0.5, 0.4, 0.4]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={["#e0356f", "#c94fb5", "#f29ac0", "#e0356f"][i]} flatShading />
        </mesh>
      ))}
      <Chair p={[-3.4, ZF + 1.65]} y={y} rot={Math.PI / 4} c="#ffffff" />
      <Chair p={[-2.3, ZF + 1.85]} y={y} rot={-Math.PI / 6} c="#ffffff" />
      <Table p={[-2.85, ZF + 0.85]} y={y} w={0.6} d={0.6} h={0.5} c="#3a2e27" />

      {[[0.6, -2.5], [2.4, 3.4], [1.9, 0.3], [-2.2, -5.9]].map(([x, z], i) => (
        <Lamp key={i} p={[x, y + WH - 0.02, m(z)]} />
      ))}
    </group>
  );
}

function TerraceFloor({ type }: { type: VillaSpec["type"] }) {
  const { m, k, ZF, ZB, F1F, F2F, LIFT, HALL } = useSpec();
  const y = L2;
  const skylight = { x0: -4.0, x1: -1.9, z0: m(-3.6), z1: m(-1.0) };
  const roofGeo = useMemo(() => gable(X1 - X0 + 0.8, 2, F2F - ZB + 0.9, 0, 0, (ZB + F2F) / 2), [F2F, ZB]);
  const bayRoof = useMemo(() => gable(3.8, 1.2, ZF + 0.4 - F1F, 2.4, 0, (F1F + ZF + 0.1) / 2), [F1F, ZF]);
  const roof = type === "bluebell" ? "#5d6b80" : "#9c6068";
  return (
    <group>
      <Slab r={{ x0: X0, x1: X1, z0: ZB, z1: F1F }} holes={[HALL, LIFT]} y={y} c={OAK} glow={0.3} />
      <mesh geometry={bayRoof} position-y={y - 0.25} castShadow>
        <meshStandardMaterial color={roof} />
      </mesh>
      {/* enclosed rear half */}
      <Wall along="x" at={F2F - 0.1} from={X0} to={X1} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: -1 }}
        holes={[
          { a: 1.0, b: 2.8, y0: y, y1: y + 2.5 },
          { a: -1.4, b: 0.6, y0: y + 0.5, y1: y + 2.5, glass: true },
          { a: -3.9, b: -2.2, y0: y + 0.9, y1: y + 2.5, glass: true },
        ]} />
      <Wall along="x" at={ZB + 0.1} from={X0} to={X1} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: 1 }}
        holes={[{ a: -3.4, b: -0.8, y0: y + 0.9, y1: y + 2.4, glass: true }]} />
      <Wall along="z" at={X0 + 0.1} from={ZB} to={F2F} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: 1 }} />
      <Wall along="z" at={X1 - 0.1} from={ZB} to={F2F} y={y} h={WH} c={BRICK} lining={{ c: PLASTER, side: -1 }} />
      <Wall along="x" at={m(-2.8)} from={0.4} to={X1 - 0.2} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: 1.3, b: 2.5, y0: y, y1: y + 2.3 }]} />
      <Wall along="z" at={0.4} from={ZB + 0.2} to={m(-2.8)} y={y} h={WH} t={0.14} c={PLASTER} />
      <Wall along="x" at={m(-4.2)} from={X0 + 0.2} to={0.4} y={y} h={WH} t={0.14} c={PLASTER}
        holes={[{ a: -1.4, b: -0.6, y0: y, y1: y + 2.2 }]} />
      <Wall along="z" at={-1.6} from={m(-4.2)} to={m(-2.6)} y={y} h={WH} t={0.14} c={PLASTER} />
      <Bx s={[0.04, 1, 3.4 * k]} p={[-1.6, y, m(-2.3)]} c="#cfe3ec" opacity={0.35} />

      {/* media room */}
      <Bx s={[3.2, 1.7, 0.06]} p={[2.6, y + 0.6, ZB + 0.25]} c="#14161a" rough={0.15} />
      <Bx s={[3.0, 1.5, 0.02]} p={[2.6, y + 0.7, ZB + 0.29]} c="#2b3f63" rough={0.15} />
      <Sofa p={[2.6, m(-5.0)]} y={y} rot={Math.PI} c="#5b3f7a" len={2.6} />
      <Rug p={[2.6, m(-5.6)]} y={y} w={3.2} d={2.4 * k} c="#3d3550" />
      <Bx s={[3.6, 0.04, 4.2 * k]} p={[2.55, y + WH - 0.03, m(-5)]} c="#2b2a33" cast={false} />
      {[1.6, 3.6].map((x) => (
        <Lamp key={x} p={[x, y + WH - 0.06, m(-4.6)]} r={0.16} />
      ))}
      {/* bedroom 4 */}
      <Bed p={[-2.2, ZB + 1.35]} y={y} rot={Math.PI / 2} c="#f5c542" stands={type === "bluebell"} />
      <Lamp p={[1.9, y + WH - 0.02, m(-1.2)]} />

      {/* roof slab with skylight over the stair hall */}
      <Slab r={{ x0: X0, x1: X1, z0: ZB, z1: F2F }} holes={[skylight]} y={LR} c={CREAM} glow={0.3} />
      <mesh position={[(skylight.x0 + skylight.x1) / 2, LR - 0.02, (skylight.z0 + skylight.z1) / 2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[skylight.x1 - skylight.x0, skylight.z1 - skylight.z0]} />
        <meshBasicMaterial color="#e6f4ff" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={roofGeo} position-y={LR} castShadow>
        <meshStandardMaterial color={roof} />
      </mesh>

      {/* open terrace */}
      <Bx s={[X1 - X0, 0.03, F1F - F2F]} p={[0, y, (F1F + F2F) / 2]} c="#b98a5e" cast={false} />
      <Bx s={[X1 - X0, 1.0, 0.2]} p={[0, y, F1F - 0.1]} c={CREAM} />
      <Bx s={[0.2, 1.0, F1F - F2F]} p={[X0 + 0.1, y, (F1F + F2F) / 2]} c={CREAM} />
      <Bx s={[0.2, 1.0, F1F - F2F]} p={[X1 - 0.1, y, (F1F + F2F) / 2]} c={CREAM} />
      <Bx s={[X1 - X0 - 1, 0.5, 0.45]} p={[0, y, F1F - 0.5]} c="#3f7d3a" />
      {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((x, i) => (
        <mesh key={x} position={[x, y + 0.75, F1F - 0.5]} scale={[0.5, 0.4, 0.45]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={["#f29ac0", "#e0356f", "#f5c542", "#c94fb5", "#e0356f", "#f29ac0"][i]} flatShading />
        </mesh>
      ))}
      <Sofa p={[-2.6, m(2.0)]} y={y} c="#ffffff" />
      <Table p={[-2.6, m(3.2)]} y={y} w={1.0} d={0.6} h={0.4} c="#3a2e27" />
      <Bx s={[0.7, 0.35, 1.9]} p={[3.1, y, m(2.9)]} c="#f3ead9" />
      <Bx s={[0.7, 0.35, 1.9]} p={[2.1, y, m(2.9)]} c="#f3ead9" />
      {/* pergola */}
      {[[-4.1, 1.0], [-4.1, 4.6], [-1.1, 1.0], [-1.1, 4.6]].map(([x, z], i) => (
        <Bx key={i} s={[0.14, 2.6, 0.14]} p={[x, y, m(z)]} c={WOOD} />
      ))}
      {[1.0, 1.6, 2.2, 2.8, 3.4, 4.0, 4.6].map((z) => (
        <Bx key={z} s={[3.2, 0.1, 0.08]} p={[-2.6, y + 2.6, m(z)]} c={WOOD} />
      ))}
      <Lamp p={[-2.6, y + 2.55, m(2.8)]} r={0.22} />
    </group>
  );
}

export function HeroVilla({ slot }: { slot: VillaSlot }) {
  const spec = useMemo(() => villaSpec(slot.type), [slot.type]);
  const { ZF, ZB, D } = spec;
  return (
    <Ctx.Provider value={spec}>
      <group position={[slot.x, 0, slot.z]} rotation-y={slot.rot}>
        {/* plot */}
        <Bx s={[9.45, 0.12, D]} p={[0, 0.1, 0]} c="#6fae4c" cast={false} />
        <Bx s={[5.2, 0.16, 4.6]} p={[-1.9, 0.1, ZF + 2.2]} c="#d9c3b0" cast={false} />
        {[0.65, 1.65, 2.65, 3.65].map((dz) => (
          <Bx key={dz} s={[1.1, 0.14, 0.7]} p={[1.9, 0.1, ZF + dz]} c="#e7d6c4" cast={false} />
        ))}
        <Bx s={[7.75, 0.18, 2.4]} p={[0, 0.1, ZB - 1.2]} c={WOOD} cast={false} />
        <Bx s={[9.35, 0.9, 0.35]} p={[0, 0.1, -D / 2 + 0.25]} c="#3f7d3a" />
        <Bx s={[0.6, 0.12, 0.6]} p={[2.6, 0.22, ZB - 2.95]} c="#d9c3b0" cast={false} />
        {/* backyard: loungers and a flowering tree */}
        <Bx s={[0.7, 0.35, 1.9]} p={[-2.6, 0.22, ZB - 2.45]} c="#ffffff" />
        <Bx s={[0.7, 0.35, 1.9]} p={[-1.5, 0.22, ZB - 2.45]} c="#ffffff" />
        <mesh position={[3.4, 1.6, ZB - 2.95]}>
          <cylinderGeometry args={[0.12, 0.16, 3, 6]} />
          <meshStandardMaterial color="#6b4a33" />
        </mesh>
        <mesh position={[3.4, 3.6, ZB - 2.95]} scale={[1.7, 1.4, 1.7]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#c94fb5" flatShading />
        </mesh>
        {/* car porch */}
        <Bx s={[1.6, 0.7, 4]} p={[-3.1, 0.2, ZF + 2.2]} c="#e9e9ea" rough={0.3} />
        <Bx s={[1.6, 0.7, 4]} p={[-0.9, 0.2, ZF + 2.2]} c="#1f3f8f" rough={0.3} />
        <Bx s={[0.45, L1 - 0.4, 0.45]} p={[-4.3, 0.1, ZF + 4.1]} c={BRICK} />
        <Bx s={[0.45, L1 - 0.4, 0.45]} p={[0.55, 0.1, ZF + 4.1]} c={BRICK} />

        <GroundFloor />
        <FirstFloor />
        <TerraceFloor type={slot.type} />
        <LiftShaft />
        <LiftCab slot={slot} />
      </group>
    </Ctx.Provider>
  );
}
