"use client";

import * as THREE from "three";

// The Whispering Club, hollow and furnished so the camera can walk through it.
// World coordinates; floor top at y = 0.35, roof underside at y = 4.3.
import { Art, Bx, Lamp, Plant, Slab, Wall } from "./primitives";
import { Chair, Counter, Sofa, Table } from "./furniture";

const X0 = -175.45;
const X1 = -148.45;
const Z0 = -17.19;
const Z1 = 9.81;
const FL = 0.35;
const H = 4.3 - FL;
const CREAM = "#f3ead9";
const PART = "#f6f1e8";
const WOOD = "#8a5a36";

export function ClubInterior() {
  return (
    <group>
      {/* floor: stone everywhere, rubber in the gym, sports floor on the court */}
      <Slab r={{ x0: X0, x1: X1, z0: Z0, z1: Z1 }} y={FL} c="#e7dccd" />
      <Bx s={[8.3, 0.02, 18]} p={[-152.8, FL, 0.6]} c="#3d4046" cast={false} />
      <Bx s={[26.8, 0.02, 8.5]} p={[-161.95, FL, -12.85]} c="#b98a5e" cast={false} />
      <Bx s={[13.4, 0.025, 6.1]} p={[-163, FL, -12.85]} c="#3e8a5a" cast={false} />

      {/* ---- exterior walls ---- */}
      <Wall along="x" at={Z1 - 0.1} from={X0} to={X1} y={FL} h={H} c={CREAM}
        holes={[
          { a: -164.5, b: -159.5, y0: FL, y1: 3.4 },
          { a: -174, b: -168, y0: 1, y1: 3.6, glass: true },
          { a: -156.5, b: -149.5, y0: 1, y1: 3.6, glass: true },
        ]} />
      <Wall along="z" at={X1 - 0.1} from={Z0} to={Z1} y={FL} h={H} c={CREAM}
        holes={[
          { a: -16.6, b: -14.2, y0: 0.6, y1: 3.9, glass: true },
          { a: -14, b: -11, y0: FL, y1: 3.2 },
          { a: -10.8, b: 9.3, y0: 0.6, y1: 3.9, glass: true },
        ]} />
      <Wall along="x" at={Z0 + 0.1} from={X0} to={X1} y={FL} h={H} c={CREAM}
        holes={[{ a: -173, b: -151, y0: 2.6, y1: 3.9, glass: true }]} />
      <Wall along="z" at={X0 + 0.1} from={Z0} to={Z1} y={FL} h={H} c={CREAM}
        holes={[{ a: -6, b: 8, y0: 1, y1: 3.6, glass: true }]} />

      {/* ---- partitions ---- */}
      <Wall along="z" at={-167} from={0} to={Z1 - 0.2} y={FL} h={H} t={0.12} c={PART}
        holes={[
          { a: 0.2, b: 5.8, y0: FL, y1: 3.2, glass: true },
          { a: 6, b: 7.6, y0: FL, y1: 2.6 },
        ]} />
      <Wall along="x" at={0} from={X0 + 0.2} to={-157} y={FL} h={H} t={0.15} c={PART}
        holes={[{ a: -164.2, b: -160.8, y0: FL, y1: 2.8 }]} />
      <Wall along="z" at={-157} from={-8.5} to={Z1 - 0.2} y={FL} h={H} t={0.15} c={PART}
        holes={[
          { a: -6.2, b: -3.4, y0: FL, y1: 2.8 },
          { a: 2, b: 4.5, y0: FL, y1: 2.8 },
        ]} />
      <Wall along="x" at={-8.5} from={X0 + 0.2} to={X1 - 0.2} y={FL} h={H} t={0.15} c={PART}
        holes={[
          { a: -170, b: -158, y0: 1.2, y1: 2.6, glass: true },
          { a: -155.4, b: -151.8, y0: FL, y1: 2.8 },
        ]} />

      <mesh position={[(X0 + X1) / 2, 4.14, (Z0 + Z1) / 2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[X1 - X0, Z1 - Z0]} />
        <meshStandardMaterial color="#f6efe2" emissive="#f6efe2" emissiveIntensity={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* ---- ceiling lights ---- */}
      {[
        [-162, 6], [-162, 2.5], [-171, 2.5], [-171, 7], [-153, 6], [-153, 1], [-153, -4],
        [-170, -4], [-162, -4], [-168, -12.8], [-158, -12.8], [-152, -12.8],
      ].map(([x, z], i) => (
        <Lamp key={i} p={[x, 4.27, z]} r={0.4} />
      ))}

      {/* ---- reception ---- */}
      <Counter p={[-159.5, 5.5]} y={FL} w={1.1} d={3} h={1.1} c={WOOD} top="#f3ead9" />
      <Bx s={[0.08, 2.6, 4.2]} p={[-157.12, FL + 0.3, 7]} c={WOOD} />
      <Art p={[-157.2, 2.2, 7]} rot={-Math.PI / 2} w={2.2} h={1.1} c="#e0356f" />
      <Sofa p={[-165, 2.4]} y={FL} c="#cdbda5" />
      <Table p={[-165, 3.6]} y={FL} w={1.2} d={0.6} h={0.4} />
      <Plant p={[-163.9, FL, 8.9]} s={1.3} />
      <Plant p={[-157.7, FL, 0.7]} s={1.2} />

      {/* ---- coworking ---- */}
      {[2.2, 4.8, 7.4].map((z) => (
        <group key={z}>
          <Table p={[-171.2, z]} y={FL} w={5.2} d={0.8} c="#d8b58c" />
          {[-173, -171.2, -169.4].map((x) => (
            <group key={x}>
              <Bx s={[0.6, 0.38, 0.05]} p={[x, FL + 0.82, z - 0.2]} c="#22262b" />
              <Chair p={[x, z + 0.75]} y={FL} rot={Math.PI} c="#2f8fd8" />
            </group>
          ))}
        </group>
      ))}
      <Bx s={[0.4, 2.3, 7]} p={[-175.05, FL, 4.8]} c={WOOD} />
      {[-0.3, 0.4, 1.1, 1.8].map((dy, i) => (
        <Bx key={i} s={[0.3, 0.32, 6.6]} p={[-174.98, FL + 0.6 + dy, 4.8]} c={["#e0356f", "#2f8fd8", "#f5c542", "#3f7d3a"][i]} />
      ))}

      {/* ---- indoor games ---- */}
      <group position={[-171, FL, -4.5]}>
        <Bx s={[2.74, 0.72, 1.525]} c="#1f4f8f" />
        <Bx s={[0.03, 0.16, 1.6]} p={[0, 0.72, 0]} c="#ffffff" />
      </group>
      <group position={[-163.5, FL, -5.6]}>
        <Bx s={[2.6, 0.78, 1.5]} c={WOOD} />
        <Bx s={[2.3, 0.03, 1.2]} p={[0, 0.78, 0]} c="#1f7a4a" />
      </group>
      <Bx s={[1.2, 0.9, 0.7]} p={[-172.5, FL, -1.4]} c="#c94fb5" />
      <Sofa p={[-160.2, -7.4]} y={FL} c="#8a5bd6" len={2} />
      <Art p={[-175.2, 2.2, -4.5]} rot={Math.PI / 2} w={2.4} h={1.2} c="#f5c542" />

      {/* ---- gym ---- */}
      {[0.5, 2.5, 4.5, 6.5].map((z) => (
        <group key={z} position={[-150.8, FL, z]}>
          <Bx s={[1.9, 0.25, 0.8]} c="#2a2d31" />
          <Bx s={[0.05, 1.2, 0.05]} p={[0.8, 0.25, -0.3]} c="#8d9499" />
          <Bx s={[0.05, 1.2, 0.05]} p={[0.8, 0.25, 0.3]} c="#8d9499" />
          <Bx s={[0.3, 0.35, 0.75]} p={[0.85, 1.35, 0]} c="#1b1e22" />
        </group>
      ))}
      <Bx s={[0.6, 0.9, 2.6]} p={[-156.5, FL, 7.6]} c="#5b6168" />
      {[6.6, 7.2, 7.8, 8.4].map((z) => (
        <Bx key={z} s={[0.35, 0.16, 0.16]} p={[-156.5, FL + 0.9, z]} c="#e0356f" />
      ))}
      <Bx s={[1.5, 0.45, 0.4]} p={[-154, FL, 7.4]} c="#22262b" />
      <group position={[-154.5, FL, -1.5]}>
        <Bx s={[1.2, 0.1, 1]} c="#22262b" />
        <Bx s={[0.1, 2.2, 0.1]} p={[-0.55, 0, -0.45]} c="#8d9499" />
        <Bx s={[0.1, 2.2, 0.1]} p={[0.55, 0, -0.45]} c="#8d9499" />
        <Bx s={[1.2, 0.1, 0.1]} p={[0, 2.2, -0.45]} c="#8d9499" />
        <Bx s={[0.6, 0.5, 0.6]} p={[0, 0.1, 0.1]} c="#e0356f" />
      </group>
      <Bx s={[2, 0.03, 1.2]} p={[-152.5, FL + 0.02, -6.5]} c="#f29ac0" cast={false} />
      <Bx s={[2, 0.03, 1.2]} p={[-152.5, FL + 0.02, -5]} c="#8a5bd6" cast={false} />
      <Bx s={[0.04, 2.2, 6]} p={[-156.86, FL + 0.4, 6]} c="#cfe3ec" rough={0.05} />

      {/* ---- badminton court ---- */}
      {[
        [13.4, 0.08, -163, -15.86],
        [13.4, 0.08, -163, -9.84],
      ].map(([w, d, x, z], i) => (
        <Bx key={i} s={[w, 0.03, d]} p={[x, FL + 0.01, z]} c="#ffffff" cast={false} />
      ))}
      {[-169.66, -156.34, -163].map((x) => (
        <Bx key={x} s={[0.08, 0.03, 6.1]} p={[x, FL + 0.01, -12.85]} c="#ffffff" cast={false} />
      ))}
      <Bx s={[0.08, 1.55, 0.08]} p={[-163, FL, -16.1]} c="#2a2d31" />
      <Bx s={[0.08, 1.55, 0.08]} p={[-163, FL, -9.6]} c="#2a2d31" />
      <Bx s={[0.02, 0.76, 6.4]} p={[-163, FL + 0.79, -12.85]} c="#f5f5f5" opacity={0.65} />
    </group>
  );
}
