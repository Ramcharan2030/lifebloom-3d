"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Phone, Check, Footprints } from "lucide-react";

/** Opens a walk in the 3D tour at the top of the page ("clubhouse", "villa-F9", "road-boulevard", or "picker"). */
function WalkButton({ to, children, tone = "dark" }: { to: string; children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new CustomEvent(to === "picker" ? "tour:picker" : "tour:explore", { detail: to }))}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-[0.72rem] font-bold uppercase tracking-[0.14em] transition hover:scale-[1.03] ${
        tone === "dark" ? "bg-bloom text-white" : "border border-white/40 text-white hover:bg-white hover:text-ink"
      }`}
    >
      <Footprints className="size-4" /> {children}
    </button>
  );
}
import {
  AMENITIES,
  FAQS,
  HIGHLIGHTS,
  LOCATION,
  PROJECT,
  SPECS,
  STEPS,
  VILLAS,
  ZONES,
} from "@/lib/content";

const NAV = [
  ["Tour", "#tour"],
  ["Overview", "#overview"],
  ["Highlights", "#highlights"],
  ["Amenities", "#amenities"],
  ["Master Plan", "#masterplan"],
  ["Villas", "#villas"],
  ["Location", "#location"],
];

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Heading({ eyebrow, children, sub }: { eyebrow: string; children: React.ReactNode; sub?: string }) {
  return (
    <Reveal className="max-w-3xl">
      <p className="eyebrow text-bloom">{eyebrow}</p>
      <h2 className="display mt-4 text-[clamp(2.4rem,6vw,4.6rem)] text-ink">{children}</h2>
      {sub && <p className="mt-5 text-[1.02rem] leading-relaxed text-muted">{sub}</p>}
    </Reveal>
  );
}

const WRAP = "mx-auto w-full max-w-7xl px-5 sm:px-10";

// ------------------------------------------------------------------ nav -----
export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => {
      const t = document.getElementById("tour");
      setSolid(!!t && t.getBoundingClientRect().bottom < 90);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        solid ? "bg-cream/90 text-ink shadow-[0_1px_0_#e7ddd0] backdrop-blur-md" : "text-white"
      }`}
    >
      <div className={`${WRAP} flex h-16 items-center justify-between gap-6`}>
        <a href="#tour" className="flex items-baseline gap-2">
          <span className="text-[1.35rem] font-extrabold tracking-[0.04em]">NVT</span>
          <span className="display hidden text-[1.15rem] italic sm:inline">A Life in Bloom</span>
        </a>
        <nav className="hidden items-center gap-6 text-[0.72rem] font-semibold uppercase tracking-[0.16em] lg:flex">
          {NAV.map(([l, h]) => (
            <a key={h} href={h} className="opacity-80 transition-opacity hover:opacity-100">
              {l}
            </a>
          ))}
        </nav>
        <a
          href="#enquire"
          className="rounded-full bg-bloom px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white transition-transform hover:scale-[1.03]"
        >
          Register EOI
        </a>
      </div>
    </header>
  );
}

// ------------------------------------------------------------- overview -----
export function Overview() {
  return (
    <section id="overview" className="bg-cream py-24 sm:py-32">
      <div className={WRAP}>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <Heading eyebrow="Overview">
            East Bangalore&apos;s newest <em className="italic text-bloom">flower-themed</em> villa address
          </Heading>
          <Reveal delay={0.1} className="space-y-5 text-[1rem] leading-relaxed text-muted lg:pt-10">
            <p>
              A Life in Bloom is a low-density villa community by {PROJECT.developer} on Varthur–Sarjapur Road, right
              beside Greenwood High International School. It spans 10 acres across two phases and offers 100 villas in
              two styles — the 4 BHK Carnation and the 5 BHK Bluebell — each with a private backyard, terrace,
              skylight and a personal lift.
            </p>
            <p>
              Set within the Whitefield–Sarjapur–Varthur growth triangle, it keeps top schools, IT hubs and hospitals
              close while offering a rare lower-density way of living in a region of high-rise apartments.
            </p>
            <p className="rounded-xl border border-line bg-paper px-4 py-3 text-[0.82rem] text-ink">
              <span className="font-semibold">RERA approved</span> · {PROJECT.rera}
            </p>
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-line gap-px lg:grid-cols-4">
          {SPECS.map((s, i) => (
            <Reveal key={s.k} delay={(i % 4) * 0.05} className="bg-paper p-5 sm:p-7">
              <dt className="eyebrow text-muted">{s.k}</dt>
              <dd className="display mt-3 text-[1.5rem] text-ink sm:text-[1.9rem]">{s.v}</dd>
              <dd className="mt-2 text-[0.8rem] leading-snug text-muted">{s.n}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

// ----------------------------------------------------------- highlights -----
export function Highlights() {
  return (
    <section id="highlights" className="bg-paper py-24 sm:py-32">
      <div className={WRAP}>
        <Heading eyebrow="Why A Life in Bloom" sub="Renders from the project brochure.">
          Eight reasons it stands apart
        </Heading>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal key={h.t} delay={(i % 4) * 0.06}>
              <figure className="group overflow-hidden rounded-2xl bg-cream">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={h.src}
                    alt={h.t}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="display text-[1.55rem]">{h.t}</p>
                    <p className="mt-1.5 text-[0.82rem] leading-snug text-white/85">{h.d}</p>
                  </figcaption>
                </div>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ amenities -----
export function Amenities() {
  return (
    <section id="amenities" className="bg-ink py-24 text-white sm:py-32">
      <div className={WRAP}>
        <Reveal className="max-w-3xl">
          <p className="eyebrow text-carnation">Amenities</p>
          <h2 className="display mt-4 text-[clamp(2.4rem,6vw,4.6rem)]">
            Five zones, <em className="italic text-carnation">one garden</em> of things to do
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <WalkButton to="clubhouse">Walk through the clubhouse</WalkButton>
            <WalkButton to="parks" tone="light">Walk the gardens</WalkButton>
          </div>
        </Reveal>
        <ul className="mt-12 flex flex-wrap gap-2.5">
          {AMENITIES.map((a, i) => (
            <motion.li
              key={a}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.5 }}
              className="rounded-full border border-white/20 px-4 py-2 text-[0.85rem] transition-colors hover:border-carnation hover:bg-carnation hover:text-ink"
            >
              {a}
            </motion.li>
          ))}
        </ul>
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl bg-white/15 md:grid-cols-2 lg:grid-cols-5">
          {ZONES.map((z, i) => (
            <Reveal key={z.n} delay={i * 0.05} className="bg-ink p-6">
              <p className="eyebrow text-carnation">0{i + 1}</p>
              <h3 className="display mt-3 text-[1.7rem]">{z.n}</h3>
              <p className="mt-3 text-[0.85rem] leading-relaxed text-white/70">{z.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------- master plan -----
export function MasterPlan() {
  return (
    <section id="masterplan" className="bg-cream py-24 sm:py-32">
      <div className={WRAP}>
        <Heading
          eyebrow="Master Plan"
          sub="Villa blocks are laid out in landscaped rows from the Clubhouse and Arrival Plaza across the 7-acre Phase 1, with a dedicated 3-acre section set aside for Phase 2. Villas sit along tree-lined internal roads, with visitor parking close to the entry gateway."
        >
          The plan you just flew over
        </Heading>
        <Reveal delay={0.1} className="mt-12 overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_30px_80px_-40px_rgba(31,26,23,0.4)]">
          <Image
            src="/images/masterplan.webp"
            alt="A Life in Bloom master plan"
            width={1371}
            height={970}
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="h-auto w-full"
          />
        </Reveal>
        <div className="mt-6 flex flex-wrap gap-6 text-[0.85rem] text-ink">
          <span className="flex items-center gap-2">
            <i className="h-3.5 w-3.5 rounded-full bg-bluebell" /> Bluebell · 32′ × 74′ · East & West
          </span>
          <span className="flex items-center gap-2">
            <i className="h-3.5 w-3.5 rounded-full bg-carnation" /> Carnation · 32′ × 62′ · North
          </span>
          <span className="ml-auto">
            <WalkButton to="picker">Pick any villa or road to walk</WalkButton>
          </span>
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------------------- villas -----
export function Villas() {
  return (
    <section id="villas" className="bg-paper py-24 sm:py-32">
      <div className={WRAP}>
        <Heading
          eyebrow="Floor Plans & Price"
          sub="Every villa follows the same three-floor layout, scaled to its plot. Prices are locked at EOI."
        >
          Two villas, named for flowers
        </Heading>
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {VILLAS.map((v, i) => (
            <Reveal key={v.name} delay={i * 0.08}>
              <article className="overflow-hidden rounded-2xl border border-line bg-cream">
                <div className="relative aspect-[16/11] bg-white">
                  <Image
                    src={v.plan}
                    alt={`${v.name} ${v.bhk} floor plan preview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4"
                  />
                  <a
                    href="#enquire"
                    className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white shadow-xl transition-transform hover:scale-105"
                  >
                    Request floor plan <ArrowUpRight className="size-4" />
                  </a>
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="eyebrow" style={{ color: v.color === "#f29ac0" ? "#d92c66" : v.color }}>
                        {v.bhk} Villa
                      </p>
                      <h3 className="display mt-2 text-[2.8rem] text-ink">{v.name}</h3>
                    </div>
                    <p className="display text-right text-[1.5rem] text-ink">{v.price}</p>
                  </div>
                  <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 text-[0.9rem] sm:grid-cols-4">
                    {[
                      ["Dimension", v.dim],
                      ["Built-up", v.built],
                      ["Land", v.land],
                      ["Facing", v.facing],
                    ].map(([k, val]) => (
                      <div key={k}>
                        <dt className="eyebrow text-muted">{k}</dt>
                        <dd className="mt-1.5 font-semibold text-ink">{val}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-6">
                    <WalkButton to={v.name === "Bluebell" ? "villa-F9" : "villa-C2"}>Walk through a {v.name} villa</WalkButton>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-5 text-[0.75rem] text-muted">*Indicative prices. Detailed floor plans and cost sheets are shared on request.</p>
      </div>
    </section>
  );
}

// ------------------------------------------------------------- location -----
export function Location() {
  const [tab, setTab] = useState(0);
  return (
    <section id="location" className="bg-cream py-24 sm:py-32">
      <div className={WRAP}>
        <Heading
          eyebrow="Location"
          sub="Off Whitefield–Varthur–Sarjapur Road, next to Greenwood High International School — inside the Whitefield–Sarjapur–Varthur employment triangle."
        >
          Minutes from what matters
        </Heading>
        <div className="mt-14 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          <Reveal className="overflow-hidden rounded-2xl border border-line bg-paper">
            <Image
              src="/images/location-map.webp"
              alt="Location map"
              width={1650}
              height={1179}
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="h-auto w-full"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap gap-2" role="tablist">
              {LOCATION.map((g, i) => (
                <button
                  key={g.group}
                  role="tab"
                  aria-selected={tab === i}
                  onClick={() => setTab(i)}
                  className={`rounded-full px-4 py-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    tab === i ? "bg-ink text-white" : "border border-line bg-paper text-ink hover:border-ink"
                  }`}
                >
                  {g.group}
                </button>
              ))}
            </div>
            <ul className="mt-6 divide-y divide-line border-y border-line" data-lenis-prevent>
              {LOCATION[tab].items.map(([n, t]) => (
                <li key={n} className="flex items-center justify-between gap-4 py-3 text-[0.92rem]">
                  <span className="text-ink">{n}</span>
                  <span className="shrink-0 font-semibold text-bloom">{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ eoi steps -----
export function Steps() {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className={WRAP}>
        <Heading eyebrow="How to pre-book">Seven steps to your villa</Heading>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <Reveal key={t} delay={(i % 4) * 0.05} className="bg-paper p-6">
              <p className="display text-[2.6rem] text-bloom">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-[1.02rem] font-bold text-ink">{t}</h3>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-muted">{d}</p>
            </Reveal>
          ))}
          <div className="flex items-center bg-bloom p-6 text-white">
            <a href="#enquire" className="display flex items-center gap-2 text-[1.8rem]">
              Begin your pre-booking <ArrowUpRight className="size-6" />
            </a>
          </div>
        </ol>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ faq -----
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-cream py-24 sm:py-32">
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
        <Heading eyebrow="FAQ">Questions, answered</Heading>
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map(([q, a], i) => (
            <div key={q}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1rem] font-semibold text-ink"
              >
                {q}
                <ChevronDown className={`size-5 shrink-0 transition-transform duration-300 ${open === i ? "rotate-180 text-bloom" : ""}`} />
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <p className="overflow-hidden text-[0.92rem] leading-relaxed text-muted">
                  <span className="block pb-5">{a}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------------------------------------------------------------- enquire -----
export function Enquire() {
  const [sent, setSent] = useState(false);
  const field =
    "w-full rounded-xl border border-white/25 bg-white/10 px-4 py-3.5 text-[0.95rem] text-white placeholder:text-white/55 outline-none transition-colors focus:border-white focus:bg-white/15";
  return (
    <section id="enquire" className="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
      <Image src="/images/floral.webp" alt="" fill sizes="100vw" className="object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
      <div className={`${WRAP} relative grid gap-12 lg:grid-cols-2 lg:gap-20`}>
        <Reveal>
          <p className="eyebrow text-carnation">EOI Open</p>
          <h2 className="display mt-4 text-[clamp(2.6rem,6.5vw,5rem)]">
            Register your EOI or book a <em className="italic text-carnation">site visit</em>
          </h2>
          <p className="mt-6 max-w-md text-[1rem] leading-relaxed text-white/75">
            Register for personalised project insights or to set up a guided tour of the site. The price you confirm
            at EOI is locked for formal booking.
          </p>
          <a href={`tel:${PROJECT.phone.replace(/-/g, "")}`} className="mt-8 inline-flex items-center gap-3 text-[1.1rem] font-semibold">
            <span className="grid size-11 place-items-center rounded-full bg-bloom">
              <Phone className="size-5" />
            </span>
            {PROJECT.phone}
          </a>
        </Reveal>
        <Reveal delay={0.1}>
          {sent ? (
            <div className="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md">
              <span className="grid size-12 place-items-center rounded-full bg-bloom">
                <Check className="size-6" />
              </span>
              <h3 className="display mt-5 text-[2.2rem]">Thank you</h3>
              <p className="mt-2 text-white/75">Your enquiry has been noted. The sales team will reach out to you shortly.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md sm:p-8"
            >
              <label className="block">
                <span className="eyebrow text-white/70">Name</span>
                <input required name="name" autoComplete="name" placeholder="Your full name" className={`${field} mt-2`} />
              </label>
              <label className="block">
                <span className="eyebrow text-white/70">Phone</span>
                <input required name="phone" type="tel" autoComplete="tel" placeholder="+91" className={`${field} mt-2`} />
              </label>
              <label className="block">
                <span className="eyebrow text-white/70">Email</span>
                <input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className={`${field} mt-2`} />
              </label>
              <button className="w-full rounded-xl bg-bloom py-4 text-[0.8rem] font-bold uppercase tracking-[0.16em] transition-transform hover:scale-[1.01]">
                Submit Enquiry
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// --------------------------------------------------------------- footer -----
export function Footer() {
  return (
    <footer className="bg-[#161210] py-14 text-white/60">
      <div className={`${WRAP} space-y-6 text-[0.78rem] leading-relaxed`}>
        <div className="flex flex-wrap items-baseline justify-between gap-4 text-white">
          <p>
            <span className="text-[1.4rem] font-extrabold tracking-[0.04em]">NVT</span>{" "}
            <span className="display text-[1.2rem] italic">A Life in Bloom</span>
          </p>
          <p className="text-[0.8rem] text-white/70">RERA: {PROJECT.rera}</p>
        </div>
        <p>
          About the developer — {PROJECT.developer} has completed over 1,000 villas and more than 3 million sq.ft. of
          living space in Bangalore, known for villa communities that blend modern amenities with landscaped
          surroundings.
        </p>
        <p>
          All information, images, plans and other details on this website are for general guidance only and are
          subject to change as permitted under applicable laws, including the Real Estate (Regulation and Development)
          Act, 2016. Nothing here is a legal offer or contractual commitment. The 3D tour is an artistic massing model
          based on the master plan and is not to scale in every detail. *Prices are indicative.
        </p>
      </div>
    </footer>
  );
}
