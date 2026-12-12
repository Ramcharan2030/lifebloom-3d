"use client";

/* eslint-disable @next/next/no-img-element */
import type { Still, Tod } from "@/data/explore";
import { TODS } from "@/data/explore";
import { GRADE } from "./tod";

/** A still that changes with the time of day: real variants crossfade; otherwise the base is graded. */
export function TodImage({ still, tod, className = "", style }: { still: Still; tod: Tod; className?: string; style?: React.CSSProperties }) {
  const real = still.tod[tod];
  const g = GRADE[tod];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={style}>
      <img
        src={still.tod.day ?? still.base}
        alt=""
        className="absolute inset-0 size-full object-cover transition-[filter] duration-700"
        style={{ filter: real ? "none" : g.filter }}
        draggable={false}
      />
      {TODS.filter((t) => t !== "day" && still.tod[t]).map((t) => (
        <img
          key={t}
          src={still.tod[t]}
          alt=""
          loading={tod === t ? "eager" : "lazy"}
          fetchPriority={tod === t ? "high" : "low"}
          className="absolute inset-0 size-full object-cover transition-opacity duration-700"
          style={{ opacity: tod === t ? 1 : 0 }}
          draggable={false}
        />
      ))}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: g.tint, mixBlendMode: g.blend as React.CSSProperties["mixBlendMode"], opacity: real ? 0 : g.tintOpacity }}
      />
    </div>
  );
}
