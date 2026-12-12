"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Maximize2, X } from "lucide-react";
import type { Frames, Journey as J, Place, Plot, Step, Tod } from "@/data/explore";
import { CLUB_SPOT, MAP_ASPECT, MAP_STILL, PLACES, PLOTS } from "@/data/explore";
import { project } from "@/data/project";
import { GRADE, TodSwitch, useTod } from "./tod";
import { TodImage } from "./TodImage";

// Scroll units (1 unit = one viewport height of scrolling).
const MOVE = 1.7; // a 5-second camera move
const FADE = 0.8; // a dissolve between two places
const HOLD = 0.9; // resting on a place, with its caption
const STOP = 1.0; // a stop (the gate, the villa map)
const ROOM_NOTE = "Artist's impression following the published plan layout; finishes and furniture are indicative.";

type Seg = { i: number; start: number; move: number; hold: number };

const centroid = (pts: [number, number][]) => {
  const n = pts.length;
  return { x: pts.reduce((s, p) => s + p[0], 0) / n, y: pts.reduce((s, p) => s + p[1], 0) / n };
};
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function buildSegs(steps: Step[]): Seg[] {
  let at = 0;
  return steps.map((s, i): Seg => {
    const move = s.map ? MOVE : s.frames ? MOVE * Math.max(1, s.frames.n / s.frames.fps / 5) : i === 0 ? 0 : FADE;
    const seg = { i, start: at, move, hold: s.stop ? STOP : HOLD };
    at += move + seg.hold;
    return seg;
  });
}

// ---- frame sequences (cached across pages, so going back is instant) ----
const cache = new Map<string, HTMLImageElement[]>();
function loadFrames(fr: Frames) {
  if (cache.has(fr.dir)) return;
  const arr: HTMLImageElement[] = new Array(fr.n);
  cache.set(fr.dir, arr);
  const add = (i: number, high = false) => {
    if (i < 0 || i >= fr.n || arr[i]) return;
    const img = new Image();
    img.decoding = "async";
    if (high) img.fetchPriority = "high";
    img.src = `${fr.dir}/${String(i + 1).padStart(3, "0")}.webp`;
    arr[i] = img;
  };
  // the ends first: a move must come to rest on its real last frame (the sharp photo), not a nearby one
  for (let d = 0; d < 6; d++) {
    add(fr.n - 1 - d, true);
    add(d, true);
  }
  for (const stride of [12, 4, 2, 1]) for (let i = 0; i < fr.n; i += stride) add(i);
}
/** is the frame a finished move rests on downloaded? */
function endReady(fr: Frames) {
  const img = cache.get(fr.dir)?.[fr.rev ? 0 : fr.n - 1];
  return !!img && img.complete && img.naturalWidth > 0;
}
function nearestFrame(fr: Frames, idx: number) {
  const arr = cache.get(fr.dir);
  if (!arr) return null;
  const ok = (k: number) => !!arr[k] && arr[k].complete && arr[k].naturalWidth > 0;
  for (let d = 0; d < fr.n; d++) {
    if (idx - d >= 0 && ok(idx - d)) return arr[idx - d];
    if (idx + d < fr.n && ok(idx + d)) return arr[idx + d];
  }
  return null;
}

export function Journey({ journey, plot, home = false }: { journey: J; plot?: Plot; home?: boolean }) {
  const tod = useTod();
  const day = tod === "day";
  const router = useRouter();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const steps = journey.steps;
  const segs = useMemo(() => buildSegs(steps), [steps]);
  const lastSeg = segs[segs.length - 1];
  const total = lastSeg.start + lastSeg.move + lastSeg.hold;
  const [u, setU] = useState(0);
  const [veil, setVeil] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  // where are we?
  const seg = segs.findLast((s) => u >= s.start) ?? segs[0];
  const local = u - seg.start;
  const moving = local < seg.move;
  const f = moving ? clamp(local / seg.move) : 1;
  const holdF = moving ? 0 : clamp((local - seg.move) / seg.hold);
  const step = steps[seg.i];
  const prev = steps[seg.i - 1];

  // live values for the animation loop
  const live = useRef({ segs, steps, total, snap: false, gliding: false, lastTarget: 0, autoFrom: -1, glide: (() => {}) as (i: number) => void });
  useEffect(() => {
    Object.assign(live.current, { segs, steps, total });
  }, [segs, steps, total]);

  // scroll -> smoothed progress -> canvas frame (daylight moves only)
  useEffect(() => {
    let raf = 0;
    let shown = 0;
    let last = performance.now();
    let drawn = "";
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const L = live.current;
      const el = wrap.current;
      if (el) {
        const target = clamp(-el.getBoundingClientRect().top / window.innerHeight, 0, L.total);
        shown = L.snap ? target : shown + (target - shown) * (1 - Math.exp(-dt * 7));
        L.snap = false;
        if (Math.abs(target - shown) < 0.0004) shown = target;
        setU((p) => (Math.abs(p - shown) > 0.0006 ? shown : p));

        // a move that plays by itself: once you scroll into it, it runs to the end in real time
        const ts = L.segs.findLast((x) => target >= x.start) ?? L.segs[0];
        const tl = target - ts.start;
        if (!L.gliding && L.steps[ts.i]?.auto && target > L.lastTarget && tl > 0.01 && tl < ts.move * 0.6 && L.autoFrom !== ts.i) {
          L.autoFrom = ts.i;
          L.glide(ts.i);
        }
        if (tl >= ts.move) L.autoFrom = -1;
        L.lastTarget = target;

        const s = L.segs.findLast((x) => shown >= x.start) ?? L.segs[0];
        const fr = L.steps[s.i]?.frames;
        const c = canvas.current;
        if (c && fr) {
          const fl = shown - s.start;
          const t = fl < s.move ? clamp(fl / s.move) : 1;
          const k0 = Math.round(t * (fr.n - 1));
          const idx = fr.rev ? fr.n - 1 - k0 : k0;
          const key = `${fr.dir}#${idx}#${c.width}x${c.height}`;
          if (key !== drawn) {
            const img = nearestFrame(fr, idx);
            const ctx = img && c.getContext("2d");
            if (img && ctx) {
              ctx.imageSmoothingQuality = "high";
              const k = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
              const w = img.naturalWidth * k;
              const h = img.naturalHeight * k;
              ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
              if (img === cache.get(fr.dir)?.[idx]) drawn = key;
            }
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const fit = () => {
      const c = canvas.current;
      if (!c) return;
      const k = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(window.innerWidth * k);
      c.height = Math.round(window.innerHeight * k);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    for (let k = seg.i - 1; k <= seg.i + 2; k++) {
      const fr = steps[k]?.frames;
      if (fr) loadFrames(fr);
    }
  }, [seg.i, steps]);

  // ---- moving around ----
  const yOf = useCallback((i: number) => {
    const s = segs[i];
    return (wrap.current?.offsetTop ?? 0) + (s.start + s.move + 0.05) * window.innerHeight;
  }, [segs]);
  // play a move by itself: scroll smoothly to the end of step i at the clip's own speed
  const glideTo = useCallback((toY: number, ms: number) => {
    const L = live.current;
    const fromY = window.scrollY;
    const t0 = performance.now();
    L.gliding = true;
    const stepF = (now: number) => {
      const p = clamp((now - t0) / ms);
      const e = p; // constant speed, like the video itself
      window.scrollTo(0, fromY + (toY - fromY) * Math.min(1, e));
      L.snap = true;
      if (p < 1) requestAnimationFrame(stepF);
      else window.setTimeout(() => (L.gliding = false), 60);
    };
    requestAnimationFrame(stepF);
  }, []);
  useEffect(() => {
    live.current.glide = (i: number) => {
      const sg = segs[i];
      const fr = steps[i].frames;
      const secs = fr ? fr.n / fr.fps : 4;
      const done = clamp((-(wrap.current?.getBoundingClientRect().top ?? 0) / window.innerHeight - sg.start) / sg.move);
      glideTo(yOf(i), Math.max(600, secs * 1000 * (1 - done)));
    };
  }, [segs, steps, yOf, glideTo]);
  // never rest mid-transition: stop scrolling inside one and it carries on to the nearest sharp photo —
  // forward to the next place when scrolling down, back to the previous one when scrolling up
  useEffect(() => {
    let timer = 0;
    let lastY = window.scrollY;
    let down = true;
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) down = y > lastY;
      lastY = y;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const L = live.current;
        if (L.gliding || !wrap.current) return;
        const pos = -wrap.current.getBoundingClientRect().top / window.innerHeight;
        const sg = L.segs.findLast((x) => pos >= x.start);
        if (!sg || sg.move <= 0) return;
        const p = (pos - sg.start) / sg.move;
        if (p <= 0.02 || p >= 1) return;
        const fr = L.steps[sg.i]?.frames;
        const secs = fr ? fr.n / fr.fps : 1.2;
        if (down || sg.i === 0) glideTo(down ? yOf(sg.i) : wrap.current.offsetTop, Math.max(350, secs * 1000 * (down ? 1 - p : p)));
        else glideTo(yOf(sg.i - 1), Math.max(350, secs * 1000 * p));
      }, 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [glideTo, yOf]);
  // no scrolling against a move that is playing by itself
  useEffect(() => {
    const block = (e: Event) => live.current.gliding && e.preventDefault();
    const keys = (e: KeyboardEvent) => live.current.gliding && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key) && e.preventDefault();
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", keys);
    };
  }, []);

  const jumpLocal = useCallback(
    (stepId: string) => {
      const i = Math.max(0, steps.findIndex((s) => s.id === stepId));
      setVeil(true);
      setMapOpen(false);
      window.setTimeout(() => {
        window.scrollTo(0, yOf(i));
        live.current.snap = true;
        window.setTimeout(() => setVeil(false), 120);
      }, 380);
    },
    [steps, yOf],
  );
  const go = useCallback(
    (href: string) => {
      setVeil(true);
      setMapOpen(false);
      window.setTimeout(() => router.push(href), 380);
    },
    [router],
  );
  const jump = (p: Place) => (p.fly ? go(p.href) : p.href === journey.href ? jumpLocal(p.step) : go(`${p.href}?at=${p.step}`));
  const pickPlot = (p: Plot) => go(`/villa/${p.id}`);

  // arriving with ?at=step
  useEffect(() => {
    const at = new URLSearchParams(window.location.search).get("at");
    if (!at) {
      if (!steps[0].map) return;
      const first = steps.findIndex((s) => s.auto);
      if (first < 0) return;
      const fr = steps[first].frames;
      const t = window.setTimeout(() => {
        if (window.scrollY > (wrap.current?.offsetTop ?? 0) + 20) return;
        live.current.autoFrom = first;
        glideTo(yOf(first), 2200 + (fr ? (fr.n / fr.fps) * 1000 : 3000));
      }, 700);
      return () => window.clearTimeout(t);
    }
    const i = steps.findIndex((s) => s.id === at);
    const t0 = window.setTimeout(() => setVeil(true), 0);
    const t1 = window.setTimeout(() => {
      if (i >= 0) window.scrollTo(0, yOf(i));
      live.current.snap = true;
      window.setTimeout(() => setVeil(false), 250);
    }, 80);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
    };
  }, [steps, yOf, glideTo]);

  // map zoom (villa / clubhouse journeys start on the map)
  const target = plot ? centroid(plot.points) : CLUB_SPOT;
  const zoomE = seg.i === 0 ? ease(f) : 1;
  const zoom = 1 + 3.5 * zoomE;
  const startsOnMap = !!steps[0].map;

  // which layers show
  const video = !!step.frames; // a camera move (video frames)
  const [, setEndTick] = useState(0);
  const endOk = !video || endReady(step.frames!);
  useEffect(() => {
    if (endOk || !video) return;
    const id = window.setInterval(() => endReady(step.frames!) && setEndTick((n) => n + 1), 100);
    return () => window.clearInterval(id);
  }, [endOk, video, step.frames]);
  const showCanvas = video && (moving || holdF < 0.6 || !endOk);
  // the sharp photo: the moment a video move ends it takes over from the last frame by itself (a short
  // timed fade, no extra scrolling), so every transition comes to rest on the full-quality picture.
  // Dissolves fade it in with the scroll.
  const stillOpacity = seg.i === 0 && !startsOnMap ? 1 : video ? (moving || !endOk ? 0 : 1) : moving ? ease(f) : 1;
  const stillFade = video && stillOpacity === 1 ? "opacity .45s ease-out" : "none";
  const stillScale = !video && moving && seg.i > 0 ? 1.05 - 0.05 * ease(f) : 1;
  // previous photo: under a dissolve (pushing gently forward), or handing over to the next video
  const prevOpacity = !prev || prev.map ? 0 : video ? (moving && f < 0.08 ? 1 - f / 0.08 : 0) : moving ? 1 : 0;
  const prevScale = !video && moving ? 1 + 0.04 * ease(f) : 1;
  const gateAt = steps.findIndex((s) => s.id === "gate");
  const showMini = gateAt >= 0 ? seg.i > gateAt && !step.picker : seg.i >= 1 && !(startsOnMap && seg.i === 1 && moving);

  return (
    <div ref={wrap} style={{ height: `${(total + 1) * 100}vh` }} className="relative">
      <div className="stage sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
        {/* map zoom */}
        {startsOnMap && (seg.i === 0 || (seg.i === 1 && moving && f < 0.15)) && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ opacity: seg.i === 1 ? 1 - f / 0.15 : 1 }}>
            <div
              className="relative w-full"
              style={{
                aspectRatio: `${MAP_ASPECT}`,
                transformOrigin: `${target.x}% ${target.y}%`,
                transform: `translate(${(50 - target.x) * zoomE}%, ${(50 - target.y) * zoomE}%) scale(${zoom})`,
              }}
            >
              <TodImage still={MAP_STILL} tod={tod} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
                {plot ? (
                  <polygon points={plot.points.map((p) => p.join(",")).join(" ")} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                ) : (
                  <circle cx={target.x} cy={target.y} r={1.2} fill="#fff" fillOpacity={0.6} />
                )}
              </svg>
            </div>
          </div>
        )}

        {/* previous place */}
        {prevOpacity > 0 && prev && (
          prev.picker ? (
            <PickerLayer tod={tod} onPick={pickPlot} style={{ opacity: prevOpacity }} />
          ) : (
            <TodImage still={prev.still} tod={tod} style={{ opacity: prevOpacity, transform: `scale(${prevScale})` }} />
          )
        )}

        {/* camera move (frame sequence) */}
        <canvas ref={canvas} className="absolute inset-0 size-full" style={{ opacity: showCanvas ? 1 : 0, filter: day ? "none" : GRADE[tod].filter }} />

        {/* this place: the sharp photo for the chosen time of day */}
        {!(startsOnMap && seg.i === 0) &&
          (step.picker ? (
            <PickerLayer tod={tod} onPick={pickPlot} style={{ opacity: stillOpacity, transition: stillFade }} />
          ) : (
            <TodImage still={step.still} tod={tod} style={{ opacity: stillOpacity, transition: stillFade, transform: `scale(${stillScale})` }} />
          ))}

        {/* scrims */}
        {!step.picker && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          </>
        )}

        {/* top bar */}
        <div className={`absolute inset-x-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-8 ${home ? "top-14 py-2" : "top-0 py-4"}`}>
          {home ? (
            <span />
          ) : (
            <Link href="/#map" className="glass flex h-9 items-center gap-1.5 rounded-full! px-3.5 text-[13px] text-white transition hover:bg-white hover:text-black">
              <ArrowLeft className="size-4" /> Map
            </Link>
          )}
          {!home && (
            <div className="hidden text-center sm:block">
              <p className="kicker">{plot ? `Plot ${plot.id}` : "Explore"}</p>
              <p className="text-[15px] font-semibold tracking-tight text-white">{journey.name}</p>
            </div>
          )}
          <TodSwitch />
        </div>

        {/* caption */}
        <div
          className={`absolute left-5 max-w-lg sm:left-12 ${step.picker ? "top-28 sm:top-32" : "bottom-36 sm:bottom-28"}`}
          style={{
            opacity: seg.i === 0 ? (startsOnMap ? 1 : 1 - clamp(u / 0.4)) : moving ? (video ? 0 : clamp((f - 0.5) * 2)) : 1,
            transform: `translateY(${moving && seg.i > 0 ? 12 : 0}px)`,
            transition: "transform .6s cubic-bezier(.2,.8,.2,1)",
            pointerEvents: "none",
          }}
        >
          <p className="kicker">{seg.i === 0 && plot ? `Plot ${plot.id} · ${plot.facing} facing` : step.kicker}</p>
          <h2 className="serif mt-1.5 text-[clamp(2rem,4.4vw,3.5rem)] text-white">{step.title}</h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-[17px]">{step.text}</p>
          {step.room && <p className="mt-3 max-w-md text-[11px] leading-snug text-white/40">{ROOM_NOTE}</p>}
          {step.stop && !step.picker && (
            <p className="mt-5 flex items-center gap-1.5 text-[13px] text-white/75" style={{ opacity: moving ? 0 : 1, transition: "opacity .5s" }}>
              {step.stop} <ChevronDown className="size-4 animate-bounce" />
            </p>
          )}
        </div>

        {/* progress rail */}
        <nav aria-label="Journey" className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-1 md:flex">
          {steps.map((s, i) => (
            <button
              key={`${s.id}-${i}`}
              onClick={() => jumpLocal(s.id)}
              className={`group flex items-center justify-end gap-3 rounded-full px-2 py-1 text-right text-xs transition ${i === seg.i ? "text-white" : "text-white/50 hover:text-white"}`}
            >
              <span className="opacity-0 transition group-hover:opacity-100">{s.title}</span>
              <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === seg.i ? "w-5 bg-white" : "w-1.5 bg-white/35"}`} />
            </button>
          ))}
        </nav>

        {showMini && <MiniMap open={mapOpen} setOpen={setMapOpen} here={step.place} plot={plot} onPick={jump} onPlot={pickPlot} tod={tod} />}

        <span className="sr-only" aria-live="polite">
          {step.title}
        </span>
        <span className="pointer-events-none absolute left-5 top-[calc(100%-2rem)] text-[11px] text-white/45 sm:left-auto sm:right-5 sm:top-auto sm:bottom-3">
          Artist&apos;s impression
        </span>

        <div className="pointer-events-none absolute inset-0 z-40 bg-black transition-opacity duration-[380ms]" style={{ opacity: veil ? 1 : 0 }} />
      </div>
    </div>
  );
}

// ---- the villa map: every plot, click one to walk through it ----
const TYPE_TINT: Record<string, string> = { bluebell: "#a9c1ff", carnation: "#ffc2d4" };
function PlotLayer({ onPick, current, labels = true }: { onPick: (p: Plot) => void; current?: string; labels?: boolean }) {
  const [hover, setHover] = useState<Plot | null>(null);
  const cfg = (t: string) => project.configurations.find((c) => c.id === t);
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" role="group" aria-label="Villas">
        {PLOTS.map((p) => {
          const avail = p.status === "available";
          const on = hover?.id === p.id || current === p.id;
          return (
            <polygon
              key={p.id}
              points={p.points.map((q) => q.join(",")).join(" ")}
              fill={on ? "#fff" : TYPE_TINT[p.type] ?? "#fff"}
              fillOpacity={on ? 0.55 : avail ? 0.18 : 0.03}
              stroke={on ? "#fff" : TYPE_TINT[p.type]}
              strokeOpacity={avail ? 0.75 : 0.15}
              strokeWidth={on ? 1.5 : 0.75}
              vectorEffect="non-scaling-stroke"
              className={avail ? "cursor-pointer" : "cursor-not-allowed"}
              tabIndex={avail ? 0 : -1}
              role="button"
              aria-label={`Plot ${p.id}, ${cfg(p.type)?.name} ${cfg(p.type)?.bhk} BHK, ${p.facing} facing`}
              onMouseEnter={() => setHover(p)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p)}
              onClick={() => avail && onPick(p)}
              onKeyDown={(e) => e.key === "Enter" && avail && onPick(p)}
            />
          );
        })}
      </svg>
      {labels && hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[125%] rounded-xl bg-white px-3 py-2 text-[13px] text-black shadow-xl"
          style={{ left: `${centroid(hover.points).x}%`, top: `${centroid(hover.points).y}%` }}
        >
          <p className="font-medium">Plot {hover.id}</p>
          <p className="text-black/55">
            {cfg(hover.type)?.name} · {cfg(hover.type)?.bhk} BHK · {hover.facing}
          </p>
          <p className="mt-0.5 font-medium">Walk through →</p>
        </div>
      )}
    </>
  );
}

function PickerLayer({ tod, onPick, style }: { tod: Tod; onPick: (p: Plot) => void; style?: React.CSSProperties }) {
  return (
    <div className="absolute inset-0 flex items-start justify-center bg-black px-3 pt-60 pb-24 sm:px-10 lg:items-center lg:pt-44" style={style}>
      <div className="w-full max-w-[1500px] overflow-x-auto">
        <div className="relative w-full min-w-[1250px] overflow-hidden rounded-2xl sm:min-w-[900px]" style={{ aspectRatio: `${MAP_ASPECT}` }}>
          <TodImage still={MAP_STILL} tod={tod} />
          <PlotLayer onPick={onPick} />
        </div>
        <p className="mt-2 text-xs text-white/50 sm:hidden">Swipe sideways to see all 62 villas →</p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/60">
          {project.configurations.map((c) => (
            <span key={c.id} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: TYPE_TINT[c.id] }} /> {c.name} · {c.bhk} BHK · {c.builtUpSqft.toLocaleString("en-IN")} sq ft
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniMap({
  open,
  setOpen,
  here,
  plot,
  onPick,
  onPlot,
  tod,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  here?: string;
  plot?: Plot;
  onPick: (p: Place) => void;
  onPlot: (p: Plot) => void;
  tod: Tod;
}) {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <>
      {open && <button aria-label="Close map" className="absolute inset-0 z-20 cursor-default bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />}
      <div
        className={`absolute z-30 overflow-hidden rounded-2xl border border-white/10 bg-[#111112]/85 shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "bottom-1/2 right-1/2 w-[min(94vw,1300px)] translate-x-1/2 translate-y-1/2" : "bottom-16 right-4 w-[180px] sm:bottom-12 sm:right-5 sm:w-[260px]"
        }`}
      >
        <div className={open ? "overflow-x-auto" : ""}>
        <div className={`relative ${open ? "w-[1150px] sm:w-full" : "w-full"}`} style={{ aspectRatio: `${MAP_ASPECT}` }}>
          <TodImage still={MAP_STILL} tod={tod} />
          {open && <PlotLayer onPick={onPlot} current={plot?.id} />}
          {PLACES.map((p) => {
            const on = p.id === here;
            if (!open && !on) return null;
            return (
              <button
                key={p.id}
                tabIndex={open ? 0 : -1}
                onClick={() => (open ? onPick(p) : setOpen(true))}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2 p-1"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                aria-label={`Go to ${p.label}`}
              >
                <span className={`block rounded-full bg-white ${on ? "size-3 ring-4 ring-white/30" : "size-2.5 opacity-90"}`} />
                {open && (
                  <span
                    className={`pointer-events-none absolute top-full mt-0.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${p.x < 15 ? "left-0" : p.x > 85 ? "right-0" : "left-1/2 -translate-x-1/2"} ${
                      hover === p.id || on ? "bg-white text-black" : "bg-black/70 text-white/90 backdrop-blur"
                    }`}
                  >
                    {on ? `You are here · ${p.label}` : p.label}
                  </span>
                )}
              </button>
            );
          })}
          {!open && (
            <button aria-label="Enlarge the map" className="absolute inset-0 z-20 flex items-start justify-end p-1.5" onClick={() => setOpen(true)}>
              <span className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] text-white/90 backdrop-blur">
                <Maximize2 className="size-3" /> Map
              </span>
            </button>
          )}
        </div>
        </div>
        {open && (
          <div className="flex items-center justify-between gap-3 px-5 py-3 text-[13px]">
            <span className="text-white/55">Tap a place — or any villa — to go straight there.<span className="sm:hidden"> Swipe sideways for more.</span></span>
            <button onClick={() => setOpen(false)} className="flex h-8 items-center gap-1 rounded-full bg-white/10 px-3 text-white transition hover:bg-white/20">
              <X className="size-4" /> Close
            </button>
          </div>
        )}
      </div>
    </>
  );
}
