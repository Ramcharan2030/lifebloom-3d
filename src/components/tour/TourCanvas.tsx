"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sample, tourState } from "./layout";
import type { Route, WP } from "./walk";
import { Site } from "./Site";
import { Clubhouse, Parks } from "./Amenities";
import { HeroVilla } from "./HeroVilla";

type V3 = [number, number, number];

/** Where each point looks: its own target, or straight ahead toward the next point. */
function resolveLooks(points: WP[]): V3[] {
  return points.map((w, i) => {
    if (w.look) return w.look;
    const a = w.p;
    const b = points[Math.min(i + 1, points.length - 1)].p;
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const L = Math.hypot(dx, dz) || 1;
    return [a[0] + (dx / L) * 6, a[1], a[2] + (dz / L) * 6];
  });
}

function CameraRig({ route }: { route: Route }) {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const curves = useMemo(() => {
    const v = (a: V3) => new THREE.Vector3(...a);
    return {
      pos: new THREE.CatmullRomCurve3(route.points.map((w) => v(w.p)), false, "centripetal"),
      look: new THREE.CatmullRomCurve3(resolveLooks(route.points).map(v), false, "centripetal"),
      fov: route.points.map((w) => w.fov ?? 64),
    };
  }, [route]);
  const look = useRef(new THREE.Vector3());
  const tp = useRef(new THREE.Vector3());
  const tl = useRef(new THREE.Vector3());
  const snapFor = useRef<Route | null>(null);

  useFrame((_, dt) => {
    const n = route.points.length;
    const u = route.tl.walkU(tourState.progress);
    tourState.u = u;
    const t = u / (n - 1);
    curves.pos.getPoint(t, tp.current);
    curves.look.getPoint(t, tl.current);

    // snap when a new route starts; otherwise smooth, tight enough not to cut corners indoors
    const snap = snapFor.current !== route;
    snapFor.current = route;
    const k = snap ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 10);
    camera.position.lerp(tp.current, k);
    look.current.lerp(tl.current, k);
    camera.lookAt(look.current);

    const aspect = size.width / size.height;
    const fov = Math.min(88, sample(curves.fov, u) * (aspect < 1 ? 1.3 : 1));
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const dk = Math.min(1, Math.max(0, (u - (n - 3)) / 2));
    tourState.dusk = route.dusk ? dk * dk * (3 - 2 * dk) : 0;
    tourState.cam.x = camera.position.x;
    tourState.cam.y = camera.position.y;
    tourState.cam.z = camera.position.z;
    tourState.cam.yaw = Math.atan2(look.current.z - camera.position.z, look.current.x - camera.position.x);
  });
  return null;
}

export default function TourCanvas({ active, low, route }: { active: boolean; low: boolean; route: Route }) {
  return (
    <Canvas
      shadows={!low}
      dpr={[1, low ? 1.5 : 2]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 42, near: 0.05, far: 4000, position: route.points[0].p }}
      gl={{ antialias: true, powerPreference: "high-performance", logarithmicDepthBuffer: true }}
    >
      <Suspense fallback={null}>
        <CameraRig route={route} />
        <Site low={low} hide={route.villa.id} />
        <Clubhouse />
        <Parks />
        <HeroVilla key={route.villa.id} slot={route.villa} />
      </Suspense>
    </Canvas>
  );
}
