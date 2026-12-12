"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Footprints, MapPin, X } from "lucide-react";
import { isVerified, logoSrc, project } from "@/data/project";
import { CLUB_SCENE, SCENES } from "@/data/scenes";
import { travel, toStage } from "./travel";
import { ArtistImpressionBadge } from "./ArtistImpressionBadge";
import { BASE } from "@/data/base";

gsap.registerPlugin(ScrollTrigger);

const PLAN_IMG: Record<string, string> = {
  carnation: "/media/source/plan-carnation.webp",
  bluebell: "/media/source/plan-bluebell.webp",
};
const AMENITY_IMG: Record<string, string> = {
  "The Whispering Club": "/media/source/clubhouse.webp",
  Outdoors: "/media/source/floral.webp",
  "Kids & Sports": "/media/source/community.webp",
};

const goScene = (id: string) => {
  toStage();
  setTimeout(() => travel(id), 500);
};

// --------------------------------------------------------------- top bar ----
export function FilmNav({ onLead }: { onLead: (cta: string) => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 [.proto_&]:top-7 flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
      <a href="#stage" className="flex items-center gap-3" aria-label={project.projectName}>
        {logoSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} alt={project.developer.name} className="size-9 rounded-md" />
        )}
        <span className="serif hidden text-xl text-f-text sm:inline">{project.projectName}</span>
      </a>
      <nav className="hidden items-center gap-6 text-sm text-f-text/80 lg:flex">
        <a href="#master-plan" className="hover:text-f-accent">Master plan</a>
        <a href="#floor-plans" className="hover:text-f-accent">Floor plans</a>
        <a href="#amenities" className="hover:text-f-accent">Amenities</a>
        <a href="#location" className="hover:text-f-accent">Location</a>
        <a href={`${BASE}/3d`} className="flex items-center gap-1.5 hover:text-f-accent">
          <Footprints className="size-4" /> Walk it in 3D
        </a>
      </nav>
      <button onClick={() => onLead(project.ctas[0])} className="min-h-10 rounded-full bg-f-accent px-5 text-sm font-medium text-f-bg">
        {project.ctas[0]}
      </button>
    </header>
  );
}

// ------------------------------------------------------------- overview ----
export function Overview() {
  const facts = [
    project.siteArea && { k: "Site", v: project.siteArea },
    { k: "Villas", v: `${project.inventory.totalVillas}${isVerified(project.inventory) ? "" : "*"}` },
    { k: "Phases", v: String(project.phases.length) },
    { k: "Homes", v: project.configurations.map((c) => `${c.bhk} BHK`).join(" & ") },
  ].filter(Boolean) as { k: string; v: string }[];
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="kicker text-f-accent">{project.status}</p>
          <h2 className="serif mt-4 text-[clamp(2.4rem,5vw,4.4rem)]">{project.tagline}</h2>
          <p className="mt-6 max-w-xl text-f-muted">
            {project.location.address}. Architecture: {project.style.architecture}, {project.style.materials}. Landscape:{" "}
            {project.style.landscape}.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-px self-end overflow-hidden rounded-2xl border border-white/10 bg-white/10">
          {facts.map((f) => (
            <div key={f.k} className="bg-f-bg p-6">
              <dt className="kicker text-f-muted">{f.k}</dt>
              <dd className="serif mt-2 text-4xl">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {!isVerified(project.inventory) && (
        <p className="mt-4 text-xs text-f-muted">* Villa count to be confirmed with the developer.</p>
      )}
      <ul className="mt-14 flex flex-wrap gap-2">
        {project.villaFeatures.map((f) => (
          <li key={f} className="rounded-full border border-white/10 px-4 py-2 text-sm text-f-text/85">{f}</li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------- floor plans ----
export function FloorPlans({ onLead }: { onLead: (cta: string) => void }) {
  const [tab, setTab] = useState(project.configurations[0].id);
  const c = project.configurations.find((x) => x.id === tab)!;
  const rooms = SCENES.filter((s) => s.floor && c.floors.includes(s.floor));
  return (
    <section id="floor-plans" className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <p className="kicker text-f-accent">Floor plans</p>
      <h2 className="serif mt-3 text-[clamp(2.4rem,5vw,4.2rem)]">Two ways to bloom</h2>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist">
        {project.configurations.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={tab === x.id}
            onClick={() => setTab(x.id)}
            className={`min-h-11 rounded-full border px-5 text-sm transition ${tab === x.id ? "border-f-accent bg-f-accent text-f-bg" : "border-white/10 text-f-muted hover:text-f-text"}`}
          >
            {x.name} · {x.bhk} BHK
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-[#f6f1e8] p-3">
          {/* The developer publishes these plans blurred and shares the detailed ones on request. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PLAN_IMG[c.id]} alt={`${c.name} villa floor plans, ground, first and second floor (preview)`} className="w-full opacity-80" />
          <div className="absolute inset-0 grid place-items-center bg-f-bg/25 p-6">
            <div className="glass max-w-sm bg-f-bg/80 p-6 text-center">
              <p className="serif text-2xl">{c.name} · Ground, first & second floor</p>
              <p className="mt-2 text-sm text-f-muted">The developer shares detailed floor plans on request.</p>
              <button onClick={() => onLead(`Get the ${c.name} floor plans`)} className="mt-4 min-h-11 rounded-full bg-f-accent px-5 text-sm font-medium text-f-bg">
                Request the floor plans
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-sm">
            {[
              ["Built-up", `${c.builtUpSqft.toLocaleString("en-IN")} sq.ft`],
              ["Plot", c.plot],
              ["Land", `${c.landSqft.toLocaleString("en-IN")} sq.ft`],
              ["Facing", c.facing.join(" / ")],
              ["Floors", c.floors.join(" + ")],
              ["Bedrooms", `${c.bhk}`],
            ].map(([k, v]) => (
              <div key={k} className="bg-f-bg p-5">
                <dt className="kicker text-f-muted">{k}</dt>
                <dd className="mt-1.5 text-lg">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="kicker text-f-muted">Step into a room</p>
            <div className="mt-3 flex flex-col gap-2">
              {rooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => goScene(r.id)}
                  className="flex min-h-12 items-center justify-between rounded-xl border border-white/10 px-4 text-left text-sm transition hover:border-f-accent hover:text-f-accent"
                >
                  {r.label}
                  <ArrowRight className="size-4" />
                </button>
              ))}
              <a
                href={`${BASE}/3d?explore=villa-${c.id === "carnation" ? "C2" : "F9"}`}
                className="flex min-h-12 items-center justify-between rounded-xl border border-white/10 px-4 text-sm transition hover:border-f-accent hover:text-f-accent"
              >
                Walk every room of a {c.name} villa in 3D
                <Footprints className="size-4" />
              </a>
            </div>
            <p className="mt-3 text-xs text-f-muted">Room scenes show a typical villa interior.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ amenities ----
export function Amenities() {
  return (
    <section id="amenities" className="py-24 sm:py-32">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <div>
          <p className="kicker text-f-accent">Amenities</p>
          <h2 className="serif mt-3 text-[clamp(2.4rem,5vw,4.2rem)]">Days that fill themselves</h2>
        </div>
        {CLUB_SCENE && (
          <button onClick={() => CLUB_SCENE && goScene(CLUB_SCENE)} className="glass flex min-h-11 items-center gap-2 px-5 text-sm hover:text-f-accent">
            Fly to the clubhouse <ArrowRight className="size-4" />
          </button>
        )}
      </div>
      {Object.entries(project.amenities).map(([group, items]) => (
        <div key={group} className="mt-12">
          <p className="kicker mx-auto max-w-7xl px-5 text-f-muted sm:px-8">{group}</p>
          <div className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8 [scrollbar-width:thin]">
            <figure className="relative h-72 w-[min(80vw,440px)] shrink-0 snap-start overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={AMENITY_IMG[group] ?? "/media/source/community.webp"} alt={group} className="size-full object-cover" loading="lazy" />
              <ArtistImpressionBadge className="absolute right-3 top-3" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-5">
                <p className="serif text-3xl">{group}</p>
                <p className="text-sm text-f-text/75">{items.length} spaces</p>
              </figcaption>
            </figure>
            {items.map((a, i) => (
              <div
                key={a}
                className="flex h-72 w-48 shrink-0 snap-start flex-col justify-between rounded-2xl border border-white/10 bg-f-surface p-5"
              >
                <span className="serif text-5xl text-f-accent/60">{String(i + 1).padStart(2, "0")}</span>
                <p className="serif text-2xl">{a}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

// ------------------------------------------------------------- location ----
export function Location() {
  const root = useRef<HTMLDivElement>(null);
  const pts = project.location.points;
  // schematic layout around the pin (not to scale)
  const spots = pts.map((_, i) => {
    const a = -Math.PI / 2 + (i / pts.length) * Math.PI * 2 + 0.5;
    return { x: 50 + Math.cos(a) * 34, y: 50 + Math.sin(a) * 30 };
  });
  useGSAP(
    () => {
      gsap.from(".loc-line", {
        strokeDashoffset: 100,
        duration: 1.4,
        ease: "power3.out",
        stagger: 0.2,
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      gsap.from(".loc-pt", { autoAlpha: 0, y: 10, duration: 0.8, stagger: 0.2, delay: 0.6, scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );
  return (
    <section id="location" ref={root} className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <p className="kicker text-f-accent">Location</p>
      <h2 className="serif mt-3 text-[clamp(2.4rem,5vw,4.2rem)]">{project.location.address}</h2>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#100f0c]">
          <svg viewBox="0 0 100 75" className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
                <path d="M5 0H0V5" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth=".2" />
              </pattern>
            </defs>
            <rect width="100" height="75" fill="url(#grid)" />
            <path d="M-5 60 C25 48 45 46 105 20" fill="none" stroke="rgba(200,169,106,.18)" strokeWidth="1.6" />
            <path d="M10 -5 C30 30 40 50 35 80" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="1" />
            {spots.map((s, i) => (
              <line
                key={i}
                className="loc-line"
                x1="50"
                y1="37.5"
                x2={s.x}
                y2={s.y * 0.75}
                stroke="#c8a96a"
                strokeWidth=".35"
                strokeDasharray="100"
                pathLength={100}
              />
            ))}
            {spots.map((s, i) => (
              <circle key={i} className="loc-pt" cx={s.x} cy={s.y * 0.75} r="1.1" fill="#f3ede1" />
            ))}
            <circle cx="50" cy="37.5" r="5" fill="rgba(200,169,106,.15)">
              <animate attributeName="r" values="2;7;2" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx="50" cy="37.5" r="1.8" fill="#c8a96a" />
          </svg>
          {spots.map((s, i) => (
            <div key={i} className="loc-pt absolute -translate-x-1/2 translate-y-2 text-center text-xs" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              <p className="text-f-text">{pts[i].name}</p>
              <p className="text-f-accent">{pts[i].distance}</p>
            </div>
          ))}
          <p className="absolute bottom-3 left-4 text-[0.65rem] text-f-muted">Schematic, not to scale</p>
        </div>
        <ul className="flex flex-col divide-y divide-white/10 self-center">
          {pts.map((p) => (
            <li key={p.name} className="flex items-center justify-between gap-4 py-5">
              <span className="flex items-center gap-3">
                <MapPin className="size-4 text-f-accent" />
                {p.name}
              </span>
              <span className="text-f-muted">{p.distance}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- leads ----
export function CtaBar({ onLead }: { onLead: (cta: string) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3 sm:pb-5">
      <div className="glass flex gap-1 bg-f-bg/70 p-1.5 shadow-2xl">
        {project.ctas.map((c, i) => (
          <button
            key={c}
            onClick={() => onLead(c)}
            className={`min-h-10 rounded-xl px-3 text-xs sm:px-5 sm:text-sm ${i === 0 ? "bg-f-accent text-f-bg" : "text-f-text hover:bg-white/10"}`}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LeadModal({ cta, onClose }: { cta: string; onClose: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState(project.configurations[0].id);
  const [err, setErr] = useState<string | null>(null);
  const [state, setState] = useState<"form" | "sending" | "done">("form");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (name.trim().length < 2) return setErr("Please enter your name.");
    if (!/^[6-9]\d{9}$/.test(digits)) return setErr("Please enter a valid 10-digit Indian mobile number.");
    setErr(null);
    setState("sending");
    const payload = { cta, name: name.trim(), phone: `+91${digits}`, interest, at: new Date().toISOString() };
    console.log("[lead]", payload);
    try {
      await fetch(`${BASE}/api/lead`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    } catch {
      /* stub: ignore */
    }
    setState("done");
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal aria-label={cta} onClick={onClose}>
      <div className="glass w-full max-w-md bg-f-bg/90 p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h3 className="serif text-3xl">{cta}</h3>
          <button onClick={onClose} className="-m-2 p-2 text-f-muted" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        {state === "done" ? (
          <div className="py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-f-accent/20 text-f-accent">
              <Check className="size-6" />
            </span>
            <p className="serif mt-4 text-2xl">Thank you, {name.split(" ")[0]}.</p>
            <p className="mt-2 text-sm text-f-muted">Our team will call you on +91 {phone.replace(/\D/g, "").slice(-10)} shortly.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
            <label className="text-sm">
              <span className="text-f-muted">Name</span>
              <input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-f-accent" />
            </label>
            <label className="text-sm">
              <span className="text-f-muted">Mobile</span>
              <span className="mt-1.5 flex items-center rounded-xl border border-white/10 bg-white/5 focus-within:border-f-accent">
                <span className="pl-4 text-f-muted">+91</span>
                <input aria-label="Mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel-national" className="w-full bg-transparent px-3 py-3 outline-none" />
              </span>
            </label>
            <label className="text-sm">
              <span className="text-f-muted">Interested in</span>
              <select aria-label="Interested in" value={interest} onChange={(e) => setInterest(e.target.value)} className="mt-1.5 w-full rounded-xl border border-white/10 bg-f-surface px-4 py-3 outline-none focus:border-f-accent">
                {project.configurations.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} · {c.bhk} BHK</option>
                ))}
                <option value="undecided">Not sure yet</option>
              </select>
            </label>
            {err && <p className="text-sm text-[#f0a3a3]">{err}</p>}
            <button disabled={state === "sending"} className="mt-2 min-h-12 rounded-xl bg-f-accent font-medium text-f-bg disabled:opacity-60">
              {state === "sending" ? "Sending…" : cta}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------------------- footer ----
export function FilmFooter() {
  return (
    <footer className="border-t border-white/10 px-5 pb-32 pt-16 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:justify-between">
        <div className="flex items-center gap-4">
          {logoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt={project.developer.name} className="size-12 rounded-md" />
          )}
          <div>
            <p className="serif text-2xl">{project.projectName}</p>
            <p className="text-sm text-f-muted">by {project.developer.name}</p>
          </div>
        </div>
        <div className="max-w-xl text-xs leading-relaxed text-f-muted">
          <p>{project.copy.disclaimer}</p>
          <p className="mt-2">All visuals are artist&apos;s impressions.</p>
          {isVerified(project.rera) && <p className="mt-2">RERA: {project.rera.number}</p>}
          <p className="mt-2">
            <a href={`${BASE}/3d`} className="underline-offset-4 hover:text-f-accent hover:underline">Walk the community in 3D</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
