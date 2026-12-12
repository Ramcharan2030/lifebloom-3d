"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { project, logoSrc } from "@/data/project";
import { CLUB_SPOT, JOURNEYS, MAP_ASPECT, MAP_STILL, PLOTS, type Plot } from "@/data/explore";
import { Journey } from "./Journey";
import { Amenities, CtaBar, FilmFooter, FloorPlans, LeadModal, Location } from "@/components/film/Sections";
import { TodSwitch, useTod } from "./tod";
import { TodImage } from "./TodImage";
import { BASE } from "@/data/base";

const TYPE_COLOR: Record<string, string> = { bluebell: "#a9c1ff", carnation: "#ffc2d4" };

export function useBrand() {
  useEffect(() => {
    const r = document.documentElement.style;
    const b = project.brand;
    r.setProperty("--f-bg", b.bg);
    r.setProperty("--f-surface", b.surface);
    r.setProperty("--f-text", b.text);
    r.setProperty("--f-muted", b.muted);
    r.setProperty("--f-accent", b.accent);
    if (b.floralAccent) r.setProperty("--f-floral", b.floralAccent);
    document.body.style.background = "#000";
  }, []);
}

function MapSection() {
  const tod = useTod();
  const router = useRouter();
  const [hover, setHover] = useState<Plot | null>(null);
  const [type, setType] = useState("all");
  const cfg = (t: string) => project.configurations.find((c) => c.id === t);
  const go = (p: Plot) => p.status === "available" && router.push(`/villa/${p.id}`);

  return (
    <section id="map" className="relative flex min-h-[100svh] flex-col justify-center pb-24 pt-24">
      <div className="mx-auto flex w-full max-w-[1800px] flex-wrap items-end justify-between gap-4 px-5 sm:px-8">
        <div>
          <p className="kicker text-f-accent">{project.tagline ?? "NVT Quality Lifestyle"}</p>
          <h1 className="serif mt-2 text-[clamp(2.4rem,5vw,4.4rem)] leading-none">{project.projectName}</h1>
          <p className="mt-3 max-w-xl text-f-muted">
            Pick any villa on the map — or the clubhouse — and scroll to walk through it. Switch between day, sunset and night.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["all", ...project.configurations.map((c) => c.id)].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`h-9 rounded-full px-4 text-[13px] transition ${type === t ? "bg-white text-black" : "bg-white/[.06] text-white/70 hover:bg-white/10 hover:text-white"}`}
            >
              {t === "all" ? "All villas" : `${cfg(t)?.name} · ${cfg(t)?.bhk} BHK`}
            </button>
          ))}
          <TodSwitch />
        </div>
      </div>

      <div className="mt-6 overflow-x-auto px-0 sm:px-8">
        <div className="relative mx-auto w-full min-w-[1000px] max-w-[1800px] overflow-hidden rounded-none sm:rounded-2xl" style={{ aspectRatio: `${MAP_ASPECT}` }}>
          <TodImage still={MAP_STILL} tod={tod} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" role="group" aria-label="Plots">
            {PLOTS.map((p) => {
              const on = type === "all" || p.type === type;
              const avail = p.status === "available";
              const c = TYPE_COLOR[p.type] ?? "#fff";
              return (
                <polygon
                  key={p.id}
                  points={p.points.map((q) => q.join(",")).join(" ")}
                  fill={avail ? c : "#000"}
                  fillOpacity={hover?.id === p.id ? 0.55 : on ? (tod === "night" ? 0.26 : 0.16) : 0.03}
                  stroke={hover?.id === p.id ? "#fff" : c}
                  strokeOpacity={on ? 0.7 : 0.1}
                  strokeWidth={hover?.id === p.id ? 1.5 : 0.75}
                  vectorEffect="non-scaling-stroke"
                  className={avail && on ? "cursor-pointer" : "cursor-not-allowed"}
                  tabIndex={avail && on ? 0 : -1}
                  role="button"
                  aria-label={`Plot ${p.id}, ${cfg(p.type)?.name}, ${p.facing} facing, ${p.status}`}
                  onMouseEnter={() => setHover(p)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p)}
                  onClick={() => on && go(p)}
                  onKeyDown={(e) => e.key === "Enter" && on && go(p)}
                />
              );
            })}
          </svg>
          {/* clubhouse */}
          <button
            onClick={() => router.push("/clubhouse")}
            className="glass absolute flex h-8 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full! px-3 text-xs text-white transition hover:bg-white hover:text-black"
            style={{ left: `${CLUB_SPOT.x + 3}%`, top: `${CLUB_SPOT.y}%` }}
          >
            <span className="size-1.5 rounded-full bg-current" /> The Whispering Club
          </button>
          {/* tooltip */}
          {hover && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-xl bg-white px-3 py-2 text-[13px] text-black shadow-xl"
              style={{
                left: `${hover.points.reduce((s, q) => s + q[0], 0) / hover.points.length}%`,
                top: `${hover.points.reduce((s, q) => s + q[1], 0) / hover.points.length}%`,
              }}
            >
              <p className="font-medium">Plot {hover.id}</p>
              <p className="text-black/55">
                {cfg(hover.type)?.name} · {cfg(hover.type)?.bhk} BHK · {hover.facing}
              </p>
              <p className="mt-0.5 font-medium">{hover.status === "available" ? "Explore →" : hover.status}</p>
            </div>
          )}
          <span className="absolute bottom-2 right-3 text-[11px] text-white/50">
            {MAP_STILL.draft ? "Site plan" : "Artist's impression"}
          </span>
        </div>
      </div>
      <div className="mx-auto mt-4 flex w-full max-w-[1800px] flex-wrap gap-5 px-5 text-xs text-f-muted sm:px-8">
        {project.configurations.map((c) => (
          <span key={c.id} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ background: TYPE_COLOR[c.id] }} /> {c.name} · {c.bhk} BHK · {c.builtUpSqft.toLocaleString("en-IN")} sq ft
          </span>
        ))}
        <span className="sm:hidden">Swipe sideways to see the whole site.</span>
      </div>
    </section>
  );
}

export function ExploreHome() {
  useBrand();
  const [lead, setLead] = useState<string | null>(null);
  return (
    <div className="film mini min-h-screen">
      <header className="fixed inset-x-0 top-0 z-40 flex h-12 items-center justify-between gap-4 border-b border-white/[.06] bg-black/55 px-5 backdrop-blur-xl backdrop-saturate-150 sm:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label={project.projectName}>
          {logoSrc && <img src={logoSrc} alt={project.developer.name} className="size-6 rounded" />}
          <span className="hidden text-[15px] font-semibold tracking-tight sm:inline">{project.projectName}</span>
        </a>
        <nav className="hidden items-center gap-7 text-xs text-white/65 lg:flex">
          <a href="#map" className="transition hover:text-white">Pick a villa</a>
          <a href={`${BASE}/clubhouse`} className="transition hover:text-white">Clubhouse</a>
          <a href="#floor-plans" className="transition hover:text-white">Floor plans</a>
          <a href="#amenities" className="transition hover:text-white">Amenities</a>
          <a href="#location" className="transition hover:text-white">Location</a>
        </nav>
        <button onClick={() => setLead(project.ctas[0])} className="h-8 rounded-full bg-white px-4 text-[13px] font-medium text-black transition hover:bg-white/85">
          {project.ctas[0]}
        </button>
      </header>
      <main>
        <Journey journey={JOURNEYS.community} home />
        <MapSection />
        <FloorPlans onLead={setLead} />
        <Amenities />
        <Location />
      </main>
      <FilmFooter />
      <CtaBar onLead={setLead} />
      {lead && <LeadModal cta={lead} onClose={() => setLead(null)} />}
    </div>
  );
}
