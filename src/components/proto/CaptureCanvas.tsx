"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HERO, tourState } from "../tour/layout";
import { Site } from "../tour/Site";
import { Clubhouse, Parks } from "../tour/Amenities";
import { HeroVilla } from "../tour/HeroVilla";
import { SCENE_POSES, SHOTS, type Pose } from "./shots";

type Curves = { pos: THREE.CatmullRomCurve3; look: THREE.CatmullRomCurve3; poses: Pose[] };
const cache = new Map<string, Curves>();
const v = (a: [number, number, number]) => new THREE.Vector3(...a);

function curvesFor(id: string): Curves | null {
  if (cache.has(id)) return cache.get(id)!;
  const shot = SHOTS.find((s) => s.id === id);
  if (!shot) return null;
  const c = {
    pos: new THREE.CatmullRomCurve3(shot.poses.map((p) => v(p.p)), false, "centripetal"),
    look: new THREE.CatmullRomCurve3(shot.poses.map((p) => v(p.look)), false, "centripetal"),
    poses: shot.poses,
  };
  cache.set(id, c);
  return c;
}

/** slow in, slow out */
const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

function Driver() {
  const { camera, gl, scene, invalidate, advance } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  useEffect(() => {
    const apply = (pose: { p: THREE.Vector3; look: THREE.Vector3; fov: number; dusk: number }) => {
      camera.position.copy(pose.p);
      camera.lookAt(pose.look);
      cam.fov = pose.fov;
      cam.updateProjectionMatrix();
      tourState.dusk = pose.dusk;
      tourState.cam.x = pose.p.x;
      tourState.cam.y = pose.p.y;
      tourState.cam.z = pose.p.z;
    };
    const w = window as unknown as Record<string, unknown>;
    w.__frame = async (id: string, t = 0) => {
      const still = SCENE_POSES[id];
      if (still) {
        apply({ p: v(still.p), look: v(still.look), fov: still.fov, dusk: still.dusk ?? 0 });
      } else {
        const c = curvesFor(id);
        if (!c) throw new Error(`unknown shot ${id}`);
        const e = ease(Math.min(1, Math.max(0, t)));
        const u = c.pos.getUtoTmapping(e, 0); // even speed along the path
        const n = c.poses.length - 1;
        const k = Math.min(n - 1, Math.floor(u * n));
        const f = u * n - k;
        const a = c.poses[k];
        const b = c.poses[k + 1];
        apply({
          p: c.pos.getPoint(u),
          look: c.look.getPoint(u),
          fov: a.fov + (b.fov - a.fov) * f,
          dusk: (a.dusk ?? 0) + ((b.dusk ?? 0) - (a.dusk ?? 0)) * f,
        });
      }
      // two ticks: the first lets useFrame hooks (lift cab, daylight) react, the second draws it
      advance(performance.now());
      advance(performance.now() + 16);
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/jpeg", 0.9);
    };
    w.__ready = true;
    invalidate();
  }, [camera, cam, gl, scene, invalidate, advance]);
  return null;
}

export default function CaptureCanvas() {
  return (
    <Canvas
      shadows
      dpr={1}
      frameloop="never"
      camera={{ fov: 60, near: 0.05, far: 4000, position: [0, 50, 100] }}
      gl={{ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }}
    >
      <Suspense fallback={null}>
        <Driver />
        <Site low={false} hide={HERO.id} />
        <Clubhouse />
        <Parks />
        <HeroVilla slot={HERO} />
      </Suspense>
    </Canvas>
  );
}
