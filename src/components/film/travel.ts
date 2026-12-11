"use client";

// Navigation commands for the scene engine. Any component can call these.
import { route } from "@/data/scenes";
import { film } from "./store";

/** Travel to a scene, passing through connected scenes so every step has a clip. */
export function travel(target: string, opts: { plot?: string | null } = {}) {
  const s = film.get();
  if (opts.plot !== undefined) film.set({ plot: opts.plot });
  if (s.busy || s.queue.length) return;
  const chain = route(s.scene, target);
  if (chain.length) film.set({ queue: chain, back: false });
}

/** Go back to the previous scene (reverse clip if there is one). */
export function goBack() {
  const s = film.get();
  if (s.busy || !s.history.length) return;
  const prev = s.history[s.history.length - 1];
  film.set({ history: s.history.slice(0, -1), queue: [prev], back: true });
}

/** Scroll to the film stage at the top of the page. */
export function toStage() {
  const lenis = (window as unknown as { lenis?: { scrollTo: (y: number, o?: object) => void } }).lenis;
  if (lenis) lenis.scrollTo(0, { duration: 1.2 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}
