"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Compass, X } from "lucide-react";
import { PROJECT } from "@/lib/content";
import { HERO, tourState, type VillaSlot } from "./layout";
import { buildRoute, parseRouteId, type Route } from "./walk";
import { MiniMap } from "./MiniMap";
import { Explorer } from "./Explorer";

gsap.registerPlugin(ScrollTrigger);

const TourCanvas = dynamic(() => import("./TourCanvas"), { ssr: false });
const FrameStage = dynamic(() => import("./FrameStage"), { ssr: false });
type Manifest = import("./FrameStage").FrameManifest;

/** Scroll length of a walk: each unit of route weight is this much viewport height. */
const VH_PER_WEIGHT = 55;

type Place = NonNullable<ReturnType<Route["tl"]["placeAt"]>>;

const QUICK = [
  { id: "clubhouse", label: "Clubhouse" },
  { id: "parks", label: "Gardens & play" },
  { id: "villa-F9", label: "A Bluebell villa" },
  { id: "villa-C2", label: "A Carnation villa" },
  { id: "road-boulevard", label: "Bloom Boulevard" },
];

/** Open a specific walk from anywhere on the page: window.dispatchEvent(new CustomEvent("tour:explore", { detail: "clubhouse" })) */
export const exploreEvent = (id: string) => new CustomEvent("tour:explore", { detail: id });

export function Tour() {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [place, setPlace] = useState<Place | null>(null);
  const [chapter, setChapter] = useState(0);
  const [low, setLow] = useState(false);
  const [ready, setReady] = useState(false);
  const [picker, setPicker] = useState(false);
  const reduced = useReducedMotion();
  // null = still checking, false = no frames (use the live 3D model)
  const [frames, setFrames] = useState<Manifest | false | null>(null);

  // ---- which walk is playing ----
  const [routeId, setRouteId] = useState("full");
  const lastVilla = useRef<VillaSlot>(HERO);
  const route = useMemo(() => {
    const r = buildRoute(routeId, lastVilla.current);
    lastVilla.current = r.villa;
    return r;
  }, [routeId]);
  const routeRef = useRef(route);
  routeRef.current = route;
  const restart = useRef(false);
  const tourVh = Math.round(route.tl.weight * VH_PER_WEIGHT) + 100;

  const lenis = () => (window as unknown as { lenis?: { scrollTo: (y: number, o?: object) => void } }).lenis;
  const scrollToY = (y: number, instant: boolean) => {
    const l = lenis();
    if (l) l.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 2.2 });
    else window.scrollTo({ top: y, behavior: instant ? "instant" : "smooth" });
  };

  const pick = useCallback((raw: string) => {
    const id = parseRouteId(raw);
    restart.current = true;
    setPicker(false);
    setRouteId(id);
    const url = new URL(window.location.href);
    if (id === "full") url.searchParams.delete("explore");
    else url.searchParams.set("explore", id);
    window.history.replaceState(null, "", url);
  }, []);

  useEffect(() => {
    setLow(window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4);
    setReady(true);
    const q = new URLSearchParams(window.location.search).get("explore");
    if (q) {
      restart.current = true;
      setRouteId(parseRouteId(q));
    }
    fetch("/frames/manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((m: Manifest | null) => setFrames(m && m.shots?.length ? m : false))
      .catch(() => setFrames(false));
    const onExplore = (e: Event) => pick(String((e as CustomEvent).detail));
    const onPicker = () => {
      if (root.current) scrollToY(root.current.getBoundingClientRect().top + window.scrollY, true);
      setPicker(true);
    };
    window.addEventListener("tour:explore", onExplore);
    window.addEventListener("tour:picker", onPicker);
    return () => {
      window.removeEventListener("tour:explore", onExplore);
      window.removeEventListener("tour:picker", onPicker);
    };
  }, [pick]);

  const update = useCallback((progress: number) => {
    const r = routeRef.current;
    tourState.progress = progress;
    const u = r.tl.walkU(progress);
    if (intro.current) {
      const o = r.kind === "full" ? Math.max(0, 1 - u * 1.6) : 0;
      intro.current.style.opacity = String(o);
      intro.current.style.transform = `translateY(${(1 - o) * -40}px)`;
      intro.current.style.visibility = o < 0.01 ? "hidden" : "visible";
    }
    const pl = r.tl.placeAt(u);
    setPlace((prev) => (prev?.i === pl?.i && prev?.place === pl?.place ? prev : pl));
    let ch = 0;
    r.tl.chapters.forEach((c, k) => {
      if (u >= c.i - 0.5) ch = k;
    });
    setChapter((prev) => (prev === ch ? prev : ch));
  }, []);

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => update(self.progress),
        onToggle: (self) => setActive(self.isActive),
      });
      setActive(st.isActive || window.scrollY < window.innerHeight);
    },
    { scope: root },
  );

  // a new walk: re-measure the section and start at its first step
  useEffect(() => {
    ScrollTrigger.refresh();
    if (restart.current && root.current) {
      restart.current = false;
      const top = root.current.getBoundingClientRect().top + window.scrollY;
      scrollToY(top, true);
      setActive(true);
    }
    update(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, update]);

  const jump = (i: number, instant = false) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + route.tl.progressFor(i) * (el.offsetHeight - window.innerHeight), instant);
  };

  // dev helpers: window.__walkTo(i) jumps to a point, window.__explore(id) opens a walk
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const w = window as unknown as Record<string, unknown>;
      w.__walkTo = (i: number) => jump(i, true);
      w.__explore = pick;
      w.__tour = tourState;
    }
  });

  const chapters = route.tl.chapters;
  const useFrames = frames && route.kind === "full";

  return (
    <section ref={root} id="tour" className="relative bg-[#bfe2f7]" style={{ height: `${tourVh}svh` }} aria-label="Walk-through tour">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <Image src="/images/hero.webp" alt="Villa street at A Life in Bloom" fill priority sizes="100vw" className="object-cover" />
        {ready && !reduced && frames !== null && (
          <div className="absolute inset-0">
            {useFrames ? <FrameStage manifest={frames} active={active} /> : <TourCanvas active={active} low={low} route={route} />}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_45%,transparent_60%,rgba(31,26,23,0.38)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/45 to-transparent" />

        {/* opening title (full tour only) */}
        <div ref={intro} className="absolute inset-0 z-10 flex items-center px-5 sm:px-10 lg:px-20" style={{ pointerEvents: "none" }}>
          <div className="mx-auto w-full max-w-6xl text-white">
            <p className="eyebrow drop-shadow">{PROJECT.developer} · Codename</p>
            <h1 className="display mt-4 text-[clamp(3.6rem,13vw,11rem)] drop-shadow-[0_6px_30px_rgba(31,26,23,0.45)]">
              A Life in <em className="font-normal italic text-[#ffd3e2]">Bloom</em>
            </h1>
            <p className="mt-5 max-w-xl text-[1rem] leading-relaxed drop-shadow sm:text-[1.15rem]">
              Walk through a flower-themed community of 100 villas, from the gate to your own terrace.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] drop-shadow">Or go straight to</span>
              {QUICK.map((q) => (
                <button
                  key={q.id}
                  onClick={() => pick(q.id)}
                  className="rounded-full border border-white/50 bg-white/15 px-3.5 py-1.5 text-sm font-medium backdrop-blur-md transition hover:bg-white hover:text-ink"
                >
                  {q.label}
                </button>
              ))}
              <button
                onClick={() => setPicker(true)}
                className="rounded-full bg-bloom px-3.5 py-1.5 text-sm font-semibold transition hover:brightness-110"
              >
                Pick on the site plan
              </button>
            </div>
            <div className="mt-8 flex items-center gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.22em]">
              <span className="scroll-cue relative block h-12 w-px overflow-hidden bg-white/30" />
              Scroll to walk in · scroll up to walk back
            </div>
          </div>
        </div>

        {/* explore controls */}
        <div className="absolute right-5 top-20 z-30 flex flex-row-reverse flex-wrap items-center gap-2 sm:right-8 lg:top-24">
          <button
            onClick={() => setPicker(true)}
            className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-ink shadow-lg backdrop-blur transition hover:bg-white"
          >
            <Compass className="h-4 w-4 text-bloom" /> Explore
          </button>
          {route.kind !== "full" && (
            <span className="flex items-center gap-1 rounded-full bg-ink/60 py-1 pl-4 pr-1 text-sm text-white backdrop-blur">
              Now walking: <b className="ml-1 font-semibold">{route.title}</b>
              <button onClick={() => pick("full")} className="ml-1 rounded-full p-1.5 hover:bg-white/20" aria-label="Back to the full tour">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>

        {/* place caption */}
        <div className="pointer-events-none absolute bottom-6 left-5 z-20 max-w-[min(30rem,calc(100vw-2.5rem))] sm:bottom-8 sm:left-8">
          <AnimatePresence mode="wait">
            {place && (
              <motion.div
                key={`${route.id}-${place.i}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="text-white drop-shadow-[0_2px_14px_rgba(31,26,23,0.65)]"
              >
                <p className="eyebrow text-[#ffd3e2]">{chapters[chapter]?.name}</p>
                <h2 className="display mt-2 text-[clamp(2.2rem,5vw,3.6rem)]">{place.place}</h2>
                {place.sub && <p className="mt-2 text-[0.95rem] leading-relaxed text-white/90">{place.sub}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* chapter menu */}
        {chapters.length > 1 && (
          <nav className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex" aria-label="Tour chapters">
            {chapters.map((c, k) => (
              <button
                key={`${c.name}-${c.i}`}
                onClick={() => jump(c.i)}
                className="group flex items-center justify-end gap-3"
                aria-current={k === chapter ? "step" : undefined}
              >
                <span
                  className={`text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white drop-shadow transition-opacity ${
                    k === chapter ? "opacity-100" : "opacity-0 group-hover:opacity-80"
                  }`}
                >
                  {c.name}
                </span>
                <span
                  className={`block h-[2px] rounded-full bg-white transition-all duration-500 ${
                    k === chapter ? "w-9 opacity-100" : "w-4 opacity-50"
                  }`}
                />
              </button>
            ))}
          </nav>
        )}

        <MiniMap route={route} />
      </div>

      <AnimatePresence>
        {picker && <Explorer current={route.id} onPick={pick} onClose={() => setPicker(false)} />}
      </AnimatePresence>
    </section>
  );
}
