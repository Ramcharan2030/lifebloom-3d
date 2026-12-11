"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Moon, Sun, SlidersHorizontal, X } from "lucide-react";
import { project, SUNRISE, SUNSET } from "@/data/project";
import type { TimeOfDay } from "@/data/scenes";
import { film, TIME_PRESETS, useFilm } from "./store";

export const T_MIN = 6 * 60;
export const T_MAX = 22 * 60;

export function clock(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Blend weights for the four stills at a given time (spec ranges). */
export function todWeights(min: number): Record<TimeOfDay, number> {
  const w: Record<TimeOfDay, number> = { morning: 0, sunset: 0, bluehour: 0, night: 0 };
  const H = (h: number, m = 0) => h * 60 + m;
  if (min < H(10)) w.morning = 1;
  else if (min < H(16)) {
    const t = smooth(H(10), H(16), min);
    w.morning = 1 - t;
    w.sunset = t;
  } else if (min < H(18)) w.sunset = 1;
  else if (min < H(19, 15)) {
    const t = smooth(H(18), H(19, 15), min);
    w.sunset = 1 - t;
    w.bluehour = t;
  } else if (min < H(20)) {
    const t = smooth(H(19, 15), H(20), min);
    w.bluehour = 1 - t;
    w.night = t;
  } else w.night = 1;
  return w;
}

/** Tween the shared clock. */
export function tweenTime(to: number, duration = 1.2) {
  const o = { t: film.get().time };
  gsap.killTweensOf(o);
  return gsap.to(o, {
    t: to,
    duration,
    ease: "power3.inOut",
    onUpdate: () => film.set({ time: o.t }),
  });
}

/** Glass panel: clock, slider and quick buttons. Collapses to a pill on phones. */
export function TimeOfDayPanel({ onUserInput }: { onUserInput?: () => void }) {
  const time = useFilm((s) => s.time);
  const [open, setOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const isNight = time > SUNSET + 45 || time < SUNRISE;
  const frac = (time - T_MIN) / (T_MAX - T_MIN);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const f = () => setOpen(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const quick: { k: TimeOfDay; label: string }[] = [
    { k: "morning", label: "Morning" },
    { k: "sunset", label: "Sunset" },
    { k: "night", label: "Night" },
  ];

  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="glass flex min-h-11 items-center gap-2 px-4 text-sm text-f-text"
        aria-label="Change the time of day"
      >
        {isNight ? <Moon className="size-4 text-f-accent" /> : <Sun className="size-4 text-f-accent" />}
        {clock(time)}
        <SlidersHorizontal className="size-4 text-f-muted" />
      </button>
    );

  return (
    <div className="glass w-[min(92vw,360px)] p-5 text-f-text shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <p className="kicker text-f-muted">{project.copy.timeOfDayTitle ?? "Your evening, before you buy"}</p>
        <button onClick={() => setOpen(false)} className="-m-1 p-1 text-f-muted md:hidden" aria-label="Close">
          <X className="size-4" />
        </button>
      </div>
      <p className="serif mt-2 text-[2.6rem] tabular-nums">{clock(time)}</p>
      <div ref={track} className="relative mt-4 h-8">
        <input
          type="range"
          className="tod absolute inset-0 h-8 cursor-pointer"
          min={T_MIN}
          max={T_MAX}
          step={1}
          value={time}
          aria-label="Time of day"
          onChange={(e) => {
            onUserInput?.();
            film.set({ time: Number(e.target.value) });
          }}
        />
        <span
          className="pointer-events-none absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-f-bg/80 ring-1 ring-f-accent/60"
          style={{ left: `${frac * 100}%` }}
        >
          {isNight ? <Moon className="size-3.5 text-[#c9d4ff]" /> : <Sun className="size-3.5 text-f-accent" />}
        </span>
      </div>
      <div className="mt-1 flex justify-between text-[0.68rem] text-f-muted">
        <span>6:00 am</span>
        <span>
          Sunrise {project.sun.sunrise} · Sunset {project.sun.sunset}
        </span>
        <span>10:00 pm</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {quick.map((q) => (
          <button
            key={q.k}
            onClick={() => {
              onUserInput?.();
              tweenTime(TIME_PRESETS[q.k]);
            }}
            className="min-h-10 rounded-xl border border-white/10 text-sm transition hover:border-f-accent hover:text-f-accent"
          >
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}
