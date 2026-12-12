"use client";

// The cinematic stage: a full-bleed still (blended by time of day), hotspots that
// play a transition clip into the next scene, Back, a lift panel and the time slider.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ChevronRight, Footprints } from "lucide-react";
import { project } from "@/data/project";
import plotsData from "@/data/plots.json";
import {
  CLUB_SCENE,
  FLOOR_SCENES,
  HERO_SCENE,
  INTERIOR,
  SCENES,
  TODS,
  VILLA_FRONT,
  clipFor,
  sceneById,
  sceneBySlug,
  type Scene,
} from "@/data/scenes";
import { film, TIME_PRESETS, useFilm } from "./store";
import { goBack, travel } from "./travel";
import { TimeOfDayPanel, todWeights, tweenTime, T_MAX, T_MIN } from "./TimeOfDay";
import { ArtistImpressionBadge } from "./ArtistImpressionBadge";
import { BASE } from "@/data/base";

// stills are 16:9; hotspot positions are % of the still
const IMG_W = 16;
const IMG_H = 9;

// ------------------------------------------------------------------ stills ----
const GRADIENTS = [
  "radial-gradient(120% 90% at 30% 20%, #3a3326, #14130f 70%)",
  "radial-gradient(120% 90% at 70% 30%, #3b2a22, #14130f 70%)",
  "radial-gradient(120% 90% at 50% 80%, #2a3326, #14130f 70%)",
  "radial-gradient(120% 90% at 20% 60%, #33262f, #14130f 70%)",
];

function Still({ scene, time, portrait }: { scene: Scene; time: number; portrait: boolean }) {
  const pos = portrait ? `${scene.focal.x}% ${scene.focal.y}%` : "50% 50%";
  if (scene.placeholder) {
    const i = SCENES.findIndex((s) => s.id === scene.id);
    return (
      <div className="absolute inset-0 grid place-items-center" style={{ background: GRADIENTS[i % GRADIENTS.length] }}>
        <p className="kicker text-f-muted/70">{scene.label} · visual coming soon</p>
      </div>
    );
  }
  if (!scene.variants) {
    const g = scene.graded ? grade(time) : null;
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={scene.stills.base}
          alt={scene.label}
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: pos, filter: g?.filter }}
          draggable={false}
        />
        {g && (
          <>
            <div className="pointer-events-none absolute inset-0" style={{ background: g.sky, mixBlendMode: "multiply" }} />
            <div className="pointer-events-none absolute inset-0" style={{ background: g.glow, mixBlendMode: "screen" }} />
          </>
        )}
      </>
    );
  }
  const w = todWeights(time);
  // renormalise over the variants that exist
  const avail = TODS.filter((t) => scene.stills[t]);
  const sum = avail.reduce((a, t) => a + w[t], 0);
  // fall back to the nearest existing variant
  const order = avail.length ? avail : [];
  return (
    <>
      {order.map((t, k) => {
        const op = sum > 0 ? w[t] / sum : k === 0 ? 1 : 0;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={t}
            src={scene.stills[t]}
            alt={k === 0 ? scene.label : ""}
            aria-hidden={k > 0}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: pos, opacity: k === 0 ? 1 : op, transition: "opacity 120ms linear" }}
            draggable={false}
          />
        );
      })}
    </>
  );
}

/** Fallback time of day for a single daytime still: a colour grade driven by the clock. */
function grade(time: number) {
  const w = todWeights(time);
  const mix = (k: Record<string, number>) => w.morning * k.m + w.sunset * k.s + w.bluehour * k.b + w.night * k.n;
  const brightness = mix({ m: 1.03, s: 0.97, b: 0.62, n: 0.4 });
  const saturate = mix({ m: 1.05, s: 1.22, b: 0.75, n: 0.6 });
  const sepia = mix({ m: 0.02, s: 0.28, b: 0.05, n: 0.1 });
  const hue = mix({ m: 0, s: -8, b: 12, n: 18 });
  const contrast = mix({ m: 1, s: 1.04, b: 1.05, n: 1.12 });
  const blue = w.bluehour * 0.55 + w.night * 0.85;
  const warm = w.sunset * 0.5;
  return {
    filter: `brightness(${brightness}) saturate(${saturate}) sepia(${sepia}) hue-rotate(${hue}deg) contrast(${contrast})`,
    sky: `linear-gradient(180deg, rgba(40,58,120,${blue * 0.9}) 0%, rgba(30,40,90,${blue * 0.55}) 45%, rgba(20,24,50,${blue * 0.35}) 100%)`,
    glow: `radial-gradient(90% 70% at 72% 32%, rgba(255,150,70,${warm * 0.55}), transparent 70%), radial-gradient(60% 40% at 50% 70%, rgba(255,190,120,${w.night * 0.12}), transparent 70%)`,
  };
}

/** Mood overlays: warm tint near sunset, vignette and grain at night. */
function Mood({ time, enabled }: { time: number; enabled: boolean }) {
  if (!enabled) return null;
  const w = todWeights(time);
  const warm = w.sunset * 0.18;
  const night = w.night + w.bluehour * 0.5;
  return (
    <>
      <div className="pointer-events-none absolute inset-0" style={{ background: "#ff9a4a", mixBlendMode: "soft-light", opacity: warm }} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(120% 95% at 50% 45%, transparent 55%, rgba(0,0,0,.75))", opacity: 0.35 + night * 0.55 }}
      />
      <div className="film-grain pointer-events-none absolute inset-0" style={{ opacity: 0.05 + night * 0.12 }} />
    </>
  );
}

/** Map a hotspot (% of the 16:9 still) to % of the visible stage, given object-cover. */
function useCoverMap(el: React.RefObject<HTMLDivElement | null>, focal: { x: number; y: number }, portrait: boolean) {
  const [box, setBox] = useState({ w: 16, h: 9 });
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    if (el.current) ro.observe(el.current);
    return () => ro.disconnect();
  }, [el]);
  return (x: number, y: number) => {
    const s = Math.max(box.w / IMG_W, box.h / IMG_H);
    const dw = IMG_W * s;
    const dh = IMG_H * s;
    const fx = portrait ? focal.x / 100 : 0.5;
    const fy = portrait ? focal.y / 100 : 0.5;
    const ox = (box.w - dw) * fx;
    const oy = (box.h - dh) * fy;
    return { left: ((ox + (x / 100) * dw) / box.w) * 100, top: ((oy + (y / 100) * dh) / box.h) * 100 };
  };
}

// ------------------------------------------------------------------- stage ----
export function SceneEngine() {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fadeLayer = useRef<HTMLDivElement>(null);
  const hotLayer = useRef<HTMLDivElement>(null);
  const sceneId = useFilm((s) => s.scene);
  const time = useFilm((s) => s.time);
  const busy = useFilm((s) => s.busy);
  const queue = useFilm((s) => s.queue);
  const history = useFilm((s) => s.history);
  const plot = useFilm((s) => s.plot);
  const [clip, setClip] = useState<{ src: string; poster?: string } | null>(null);
  const [under, setUnder] = useState<string | null>(null); // previous scene shown under a crossfade
  const [portrait, setPortrait] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const cycled = useRef(false);
  const userTouched = useRef(false);
  const scene = sceneById(sceneId);
  const map = useCoverMap(stage, scene.focal, portrait);

  useEffect(() => {
    const f = () => {
      setPortrait(window.innerHeight > window.innerWidth);
      setNarrow(window.innerWidth < 900);
    };
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  // ---- deep link: #living etc. ----
  useEffect(() => {
    const fromHash = () => {
      const s = sceneBySlug(decodeURIComponent(location.hash.slice(1)));
      if (s && s.id !== film.get().scene && !film.get().busy) film.set({ scene: s.id, history: s.id === HERO_SCENE ? [] : [HERO_SCENE] });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  useEffect(() => {
    // read the live store, not this render's value: the #hash effect above may have just changed it
    const cur = film.get().scene;
    const want = cur === HERO_SCENE ? "" : `#${sceneById(cur).slug}`;
    if (location.hash !== want) window.history.replaceState(null, "", want || location.pathname + location.search);
  }, [sceneId]);

  // ---- hero auto-cycle: morning -> night once, then hand over ----
  useEffect(() => {
    if (cycled.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cycled.current = true;
    const o = { t: T_MIN + 30 };
    const tl = gsap.timeline({ delay: 0.6 });
    tl.to(o, { t: T_MAX - 60, duration: 8, ease: "sine.inOut", onUpdate: () => !userTouched.current && film.set({ time: o.t }) });
    tl.add(() => {
      if (!userTouched.current) tweenTime(TIME_PRESETS[project.defaultTime], 1.6);
    });
    return () => {
      tl.kill();
    };
  }, []);

  // ---- run the travel queue ----
  const finish = useCallback((from: string, next: string) => {
    const s = film.get();
    film.set({
      scene: next,
      history: s.back ? s.history : [...s.history, from],
      queue: s.queue.slice(1),
      busy: false,
      back: s.queue.length > 1 ? s.back : false,
    });
  }, []);

  useEffect(() => {
    if (busy || !queue.length) return;
    const next = queue[0];
    const from = film.get().scene;
    film.set({ busy: true });
    if (hotLayer.current) gsap.to(hotLayer.current, { autoAlpha: 0, duration: 0.3 });
    const c = clipFor(from, next);
    if (c) {
      setClip({ src: narrow && c.src720 ? c.src720 : c.src, poster: c.poster });
    } else {
      // crossfade with a slow push-in
      setUnder(from);
      film.set({ scene: next });
      requestAnimationFrame(() => {
        if (!fadeLayer.current) return;
        gsap.fromTo(
          fadeLayer.current,
          { opacity: 0, scale: 1.07 },
          {
            opacity: 1,
            scale: 1,
            // Back is quick; passing through a scene on the way somewhere is quicker than arriving
            duration: film.get().back ? 0.6 : film.get().queue.length > 1 ? 0.7 : 1.2,
            ease: "power3.out",
            onComplete: () => {
              setUnder(null);
              finish(from, next);
            },
          },
        );
      });
    }
  }, [busy, queue, narrow, finish]);

  // after a scene settles, bring hotspots back
  useEffect(() => {
    if (!busy && hotLayer.current) gsap.to(hotLayer.current, { autoAlpha: 1, duration: 0.6, delay: 0.15 });
  }, [busy, sceneId]);

  const clipDone = useRef<string | null>(null);
  const onClipEnd = (e?: React.SyntheticEvent<HTMLVideoElement>) => {
    const el = e?.currentTarget ?? video.current;
    const src = el?.getAttribute("src") ?? null;
    if (!src || clipDone.current === src) return; // already handled (ended + timeout, or error)
    clipDone.current = src;
    finish(film.get().scene, film.get().queue[0]);
    // keep the last frame up until the still is painted, then fade out *this* clip only,
    // so a click during the fade can't remove the next clip
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (el) gsap.to(el, { opacity: 0, duration: 0.35, onComplete: () => setClip((c) => (c?.src === src ? null : c)) });
        else setClip((c) => (c?.src === src ? null : c));
      }),
    );
  };

  // safety net: a clip that stalls or never fires "ended" must not lock the tour
  useEffect(() => {
    if (!clip) return;
    clipDone.current = null;
    const el = video.current;
    let timer = window.setTimeout(() => onClipEnd(), 15000);
    const onMeta = () => {
      if (!el || !isFinite(el.duration)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => onClipEnd(), (el.duration + 4) * 1000);
    };
    el?.addEventListener("loadedmetadata", onMeta);
    if (el && el.readyState >= 1) onMeta(); // metadata already loaded (cached clip)
    return () => {
      window.clearTimeout(timer);
      el?.removeEventListener("loadedmetadata", onMeta);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clip]);

  // ---- keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * 0.6) return;
      const t = e.target as HTMLElement;
      if (t && /input|select|textarea/i.test(t.tagName)) return;
      if (e.key === "Escape" || e.key === "ArrowLeft" || e.key === "Backspace") goBack();
      if (e.key === "ArrowRight") {
        const h = sceneById(film.get().scene).hotspots[0];
        if (h) travel(h.target);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // preload the clips leaving this scene
  const outgoing = scene.hotspots.map((h) => clipFor(scene.id, h.target)).filter(Boolean) as { src: string; src720?: string }[];

  const picked = plot ? (plotsData.plots as { id: string; type: string }[]).find((p) => p.id === plot) : null;
  const pickedCfg = picked ? project.configurations.find((c) => c.id === picked.type) : null;
  const floorOf = scene.floor;
  const inside = INTERIOR.has(scene.id);
  const isHero = scene.id === HERO_SCENE;

  return (
    <section id="stage" className="relative h-[100svh] w-full overflow-hidden bg-f-bg" aria-label="Cinematic tour">
      <div ref={stage} className="absolute inset-0">
        {under && <Still scene={sceneById(under)} time={time} portrait={portrait} />}
        <div ref={fadeLayer} className="absolute inset-0 will-change-transform">
          <Still scene={scene} time={time} portrait={portrait} />
          <Mood time={time} enabled={scene.variants || scene.graded} />
        </div>
        {clip && (
          <video
            ref={video}
            key={clip.src}
            src={clip.src}
            poster={clip.poster}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: portrait ? `${scene.focal.x}% ${scene.focal.y}%` : "50% 50%" }}
            muted
            playsInline
            autoPlay
            preload="auto"
            onEnded={onClipEnd}
            onError={onClipEnd}
          />
        )}
        <div className="hidden" aria-hidden>
          {outgoing.map((c) => (
            <video key={c.src} src={narrow && c.src720 ? c.src720 : c.src} preload="auto" muted />
          ))}
        </div>
      </div>

      {/* top & bottom shading for legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/55 to-transparent" />
      {!isHero && (
        <div className="pointer-events-none absolute left-0 top-0 h-[55%] w-[70%] bg-[radial-gradient(60%_60%_at_0%_20%,rgba(10,9,7,.7),transparent)]" />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/60 to-transparent" />

      {!scene.placeholder && <ArtistImpressionBadge />}

      {/* hotspots */}
      <div ref={hotLayer} className="absolute inset-0">
        {scene.hotspots.map((h) => {
          const at = map(h.x, h.y);
          const left = Math.min(95, Math.max(5, at.left));
          const top = Math.min(80, Math.max(18, at.top));
          return (
            <button
              key={h.target}
              onClick={() => travel(h.target)}
              disabled={busy}
              className={`group absolute flex min-h-11 min-w-11 -translate-y-1/2 items-center gap-2 ${left > 60 ? "flex-row-reverse" : ""}`}
              // the dot sits on the spot; the label opens toward the middle of the screen so it never clips
              style={{ left: `${left}%`, top: `${top}%`, transform: `translate(${left > 60 ? "calc(-100% + 22px)" : "-22px"}, -50%)` }}
            >
              <span className="relative grid size-11 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-f-accent/30 [animation-duration:2.4s]" />
                <span className="relative size-3.5 rounded-full bg-f-accent ring-4 ring-f-accent/25" />
              </span>
              <span className="whitespace-nowrap rounded-full border border-white/20 bg-black/50 px-3.5 py-1.5 text-sm text-f-text backdrop-blur-md transition group-hover:border-f-accent">
                {left > 60 && <ChevronRight className="mr-1 inline size-3.5 rotate-180 text-f-accent" />}
                {h.label}
                {left <= 60 && <ChevronRight className="ml-1 inline size-3.5 text-f-accent" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* hero title */}
      {isHero && (
        <div className="pointer-events-none absolute inset-x-0 top-[15%] isolate px-6 text-center sm:top-[13%]">
          <div className="absolute inset-x-0 -top-16 -bottom-16 -z-10 bg-[radial-gradient(50%_60%_at_50%_50%,rgba(10,9,7,.62),transparent)]" />
          <p className="kicker text-f-accent">{project.developer.name}</p>
          <h1 className="serif mt-4 text-[clamp(3.2rem,9vw,8rem)] [text-shadow:0_4px_40px_rgba(0,0,0,.6)]">{project.copy.heroTitle}</h1>
          <p className="mt-3 text-[1.02rem] text-f-text/85">{project.copy.heroSub}</p>
          <p className="mx-auto mt-1 max-w-xl text-sm text-f-muted">{project.tagline}</p>
        </div>
      )}

      {/* caption + back (top-left, under the nav) */}
      <div className="absolute left-5 top-20 flex max-w-[min(70vw,560px)] flex-col items-start gap-3 sm:left-8 sm:top-24">
        {history.length > 0 && (
          <button onClick={goBack} disabled={busy} className="glass flex min-h-11 items-center gap-2 px-4 text-sm" aria-label="Back">
            <ArrowLeft className="size-4" /> Back
          </button>
        )}
        {!isHero && (
          <div className="[text-shadow:0_2px_18px_rgba(0,0,0,.55)]">
            <p className="kicker text-f-accent">{floorOf ? `Floor ${floorOf}` : project.projectName}</p>
            <h2 className="serif mt-1 text-[clamp(2rem,4.4vw,3.4rem)]">{scene.label}</h2>
            {picked && scene.id === VILLA_FRONT && (
              <p className="mt-1 text-sm text-f-text/90">
                Plot {picked.id} · {pickedCfg?.name} {pickedCfg?.bhk} BHK · a typical villa is shown
                <a href={`${BASE}/3d?explore=villa-${picked.id}`} className="ml-3 inline-flex items-center gap-1 text-f-accent underline-offset-4 hover:underline">
                  <Footprints className="size-3.5" /> Walk this plot in 3D
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      {/* bottom-left: time of day · bottom-right: lift / clubhouse. Leaves room for the CTA bar. */}
      <div className="absolute bottom-20 left-5 sm:bottom-24 sm:left-8">
        {(scene.variants || scene.graded) && <TimeOfDayPanel onUserInput={() => (userTouched.current = true)} />}
      </div>
      <div className="absolute bottom-20 right-5 flex flex-col items-end gap-3 sm:bottom-24 sm:right-8">
        {inside && FLOOR_SCENES.length > 1 && (
          <div className="glass flex items-center gap-1 p-1.5" role="group" aria-label="Private lift">
            <span className="kicker px-2 text-f-muted">Lift</span>
            {FLOOR_SCENES.map((f) => (
              <button
                key={f.floor}
                onClick={() => travel(f.scene)}
                disabled={busy || f.scene === scene.id}
                title={f.label}
                className={`grid size-11 place-items-center rounded-xl text-sm transition ${floorOf === f.floor ? "bg-f-accent text-f-bg" : "hover:bg-white/10"}`}
              >
                {f.floor}
              </button>
            ))}
          </div>
        )}
        {isHero && CLUB_SCENE && (
          <button onClick={() => CLUB_SCENE && travel(CLUB_SCENE)} className="glass min-h-11 px-4 text-sm">
            Fly to the clubhouse
          </button>
        )}
      </div>
    </section>
  );
}
