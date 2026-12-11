"use client";

import { useMemo, useState } from "react";
import { project } from "@/data/project";
import plotsData from "@/data/plots.json";
import { VILLA_FRONT } from "@/data/scenes";
import { travel, toStage } from "./travel";

type Plot = {
  id: string;
  type: string;
  phase: string;
  facing: string;
  status: "available" | "sold" | "blocked" | string;
  points: [number, number][];
};

const PLOTS = plotsData.plots as unknown as Plot[];

export function MasterPlan() {
  const [phase, setPhase] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [hover, setHover] = useState<{ plot: Plot; x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);

  const shown = useMemo(
    () =>
      PLOTS.filter(
        (p) => (phase === "all" || p.phase === phase) && (type === "all" || p.type === type) && (status === "all" || p.status === status),
      ),
    [phase, type, status],
  );
  const shownIds = new Set(shown.map((p) => p.id));
  const cfg = (t: string) => project.configurations.find((c) => c.id === t);

  const pick = (p: Plot) => {
    if (p.status !== "available") return;
    toStage();
    setTimeout(() => travel(VILLA_FRONT, { plot: p.id }), 500);
  };

  const Chip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`min-h-9 rounded-full border px-4 text-sm transition ${on ? "border-f-accent bg-f-accent/15 text-f-accent" : "border-white/10 text-f-muted hover:text-f-text"}`}
    >
      {children}
    </button>
  );

  return (
    <section id="master-plan" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <p className="kicker text-f-accent">Master plan</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h2 className="serif max-w-2xl text-[clamp(2.4rem,5vw,4.2rem)]">Choose your plot</h2>
        <p className="max-w-md text-sm text-f-muted">
          {project.siteArea} · {project.phases.map((p) => `${p.name}: ${p.acres} acres`).join(" · ")}. Hover a plot for details; pick an
          available one to step up to its front door.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Chip on={phase === "all"} onClick={() => setPhase("all")}>All phases</Chip>
        {project.phases.map((p) => (
          <Chip key={p.id} on={phase === p.id} onClick={() => setPhase(p.id)}>{p.name}</Chip>
        ))}
        <span className="mx-2 w-px bg-white/10" />
        <Chip on={type === "all"} onClick={() => setType("all")}>All villas</Chip>
        {project.configurations.map((c) => (
          <Chip key={c.id} on={type === c.id} onClick={() => setType(c.id)}>{c.name} · {c.bhk} BHK</Chip>
        ))}
        <span className="mx-2 w-px bg-white/10" />
        {["all", "available", "sold"].map((s) => (
          <Chip key={s} on={status === s} onClick={() => setStatus(s)}>{s === "all" ? "Any status" : s[0].toUpperCase() + s.slice(1)}</Chip>
        ))}
      </div>

      <div className="glass relative mt-6 overflow-auto p-2" style={{ touchAction: "pan-x pan-y pinch-zoom" }}>
        <div className="relative origin-top-left transition-[width] duration-500" style={{ width: `${zoom * 100}%`, minWidth: 720 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={plotsData.image} alt={`${project.projectName} master plan`} className="block w-full rounded-xl opacity-90" draggable={false} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {PLOTS.map((p) => {
              const on = shownIds.has(p.id);
              const sold = p.status !== "available";
              const hot = hover?.plot.id === p.id;
              return (
                <polygon
                  key={p.id}
                  points={p.points.map((q) => q.join(",")).join(" ")}
                  vectorEffect="non-scaling-stroke"
                  className={`transition-all duration-300 ${sold ? "cursor-not-allowed" : "cursor-pointer"}`}
                  style={{
                    fill: sold ? "rgba(20,19,15,.55)" : hot ? "rgba(200,169,106,.42)" : on ? "rgba(200,169,106,.1)" : "transparent",
                    stroke: hot ? "#c8a96a" : on ? "rgba(243,237,225,.55)" : "transparent",
                    strokeWidth: hot ? 2.2 : 1,
                    opacity: on ? 1 : 0.25,
                  }}
                  onMouseMove={(e) => {
                    const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                    setHover({ plot: p, x: e.clientX - r.left, y: e.clientY - r.top });
                  }}
                  onMouseLeave={() => setHover(null)}
                  onClick={(e) => {
                    // tap: first tap shows details, second opens it
                    if (window.matchMedia("(hover: none)").matches && hover?.plot.id !== p.id) {
                      const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                      setHover({ plot: p, x: e.clientX - r.left, y: e.clientY - r.top });
                      return;
                    }
                    pick(p);
                  }}
                >
                  <title>{`Villa ${p.id}`}</title>
                </polygon>
              );
            })}
          </svg>
          {hover && (
            <div
              className="glass pointer-events-none absolute z-10 w-56 -translate-x-1/2 p-3 text-sm shadow-2xl"
              style={{ left: hover.x, top: hover.y + 18 }}
            >
              <p className="serif text-2xl">Villa {hover.plot.id}</p>
              <p className="mt-1 text-f-muted">
                {cfg(hover.plot.type)?.name} · {cfg(hover.plot.type)?.bhk} BHK · {cfg(hover.plot.type)?.builtUpSqft.toLocaleString("en-IN")} sq.ft
              </p>
              <p className="text-f-muted">Facing {hover.plot.facing}</p>
              <p className={`mt-1 ${hover.plot.status === "available" ? "text-f-accent" : "text-f-muted"}`}>
                {hover.plot.status === "available" ? "Available · tap again to visit" : hover.plot.status}
              </p>
            </div>
          )}
        </div>
        <div className="absolute right-4 top-4 flex gap-1">
          {[1, 1.6, 2.4].map((z) => (
            <button key={z} onClick={() => setZoom(z)} className={`glass size-9 text-xs ${zoom === z ? "text-f-accent" : "text-f-muted"}`}>
              {z}×
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-f-muted">
        Plot outlines are traced from the brochure master plan for orientation; plot status here is illustrative until the sales team publishes
        live availability.
      </p>
    </section>
  );
}
