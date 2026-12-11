"use client";

import { useEffect, useRef } from "react";
import { PARK1, PARK2, SITE, SLOTS, VILLA, FUTURE, px, pz, tourState } from "./layout";
import { L1, L2, toLocalAt, type Route } from "./walk";
import { villaSpec } from "./villaSpec";

/** Top-down site map with a "you are here" marker; north (+x) points right. */
export function MiniMap({ route }: { route: Route }) {
  const slot = route.villa;
  const path = route.points.filter((w) => w.p[1] < 5).map((w) => `${w.p[0]},${w.p[2]}`).join(" ");
  const dot = useRef<SVGGElement>(null);
  const floor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastFloor = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { x, y, z, yaw } = tourState.cam;
      if (dot.current) dot.current.setAttribute("transform", `translate(${x} ${z}) rotate(${(yaw * 180) / Math.PI})`);
      const l = toLocalAt(slot, x, z);
      const sp = villaSpec(slot.type);
      const inVilla = Math.abs(l.x) < 4.4 && l.z > sp.ZB - 0.05 && l.z < sp.ZF + 4.45 && y < 14;
      const f = !inVilla ? "" : y > L2 + 0.5 ? "Terrace floor" : y > L1 + 0.5 ? "First floor" : "Ground floor";
      if (f !== lastFloor && floor.current) {
        floor.current.textContent = f;
        floor.current.style.opacity = f ? "1" : "0";
        lastFloor = f;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [slot]);

  const rect = (r: { x0: number; x1: number; z0: number; z1: number }) => ({
    x: r.x0,
    y: r.z0,
    width: r.x1 - r.x0,
    height: r.z1 - r.z0,
  });

  return (
    <div className="pointer-events-none absolute bottom-5 right-5 z-20 hidden w-[300px] rounded-2xl bg-ink/55 p-3 text-white shadow-xl backdrop-blur-md sm:block">
      <div className="mb-2 flex items-center justify-between text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-white/75">
        <span>Site map</span>
        <span ref={floor} className="rounded-full bg-bloom px-2 py-0.5 text-white opacity-0 transition-opacity" />
      </div>
      <svg viewBox={`${px(20)} ${pz(150)} ${px(1290) - px(20)} ${pz(410) - pz(150)}`} className="block w-full">
        <rect {...rect(SITE)} fill="#efe0d2" opacity={0.9} rx={2} />
        <rect {...rect(FUTURE)} fill="#8fbe63" opacity={0.35} rx={2} />
        <rect {...rect(PARK1)} fill="#74b354" />
        <rect {...rect(PARK2)} fill="#74b354" />
        <rect x={-175.45} y={-17.19} width={27} height={27} fill="#f8f3ea" />
        <rect x={-144.3} y={-15.2} width={9} height={25.4} fill="#39b4dc" />
        {SLOTS.map((s) => {
          const v = VILLA[s.type];
          const along = Math.abs(Math.sin(s.rot)) > 0.5; // rotated 90deg
          const w = along ? v.d : v.w;
          const h = along ? v.w : v.d;
          return (
            <rect
              key={s.id}
              x={s.x - w / 2 + 0.6}
              y={s.z - h / 2 + 0.6}
              width={w - 1.2}
              height={h - 1.2}
              fill={s.id === slot.id && route.kind === "villa" ? "#ffffff" : s.type === "bluebell" ? "#2f8fd8" : "#f29ac0"}
              opacity={0.9}
            />
          );
        })}
        <polyline points={path} fill="none" stroke="#ffd3e2" strokeWidth={1.6} strokeDasharray="3 2" strokeLinejoin="round" opacity={0.9} />
        <g ref={dot}>
          <path d="M 0 -5 L 14 0 L 0 5 Z" fill="#ffffff" opacity={0.55} />
          <circle r={5} fill="#d92c66" stroke="#fff" strokeWidth={2} />
        </g>
      </svg>
    </div>
  );
}
