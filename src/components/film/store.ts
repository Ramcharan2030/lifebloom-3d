"use client";

// Tiny global store for the cinematic site (scene, time of day, selected plot).
import { useSyncExternalStore } from "react";
import { project, SUNSET } from "@/data/project";
import { HERO_SCENE } from "@/data/scenes";

export type FilmState = {
  scene: string;
  /** scenes visited, for Back */
  history: string[];
  /** a transition (or chain) is playing */
  busy: boolean;
  /** minutes after midnight, 360..1320 */
  time: number;
  /** a plot picked on the master plan */
  plot: string | null;
  /** queue of scenes to travel through */
  queue: string[];
  /** direction of the current move: forward or back */
  back: boolean;
};

const DEFAULT_TIME: Record<string, number> = {
  morning: 8 * 60,
  sunset: SUNSET - 10,
  bluehour: SUNSET + 50,
  night: 21 * 60,
};

let state: FilmState = {
  scene: HERO_SCENE,
  history: [],
  busy: false,
  time: DEFAULT_TIME[project.defaultTime] ?? SUNSET,
  plot: null,
  queue: [],
  back: false,
};
const subs = new Set<() => void>();

export const film = {
  get: () => state,
  set(patch: Partial<FilmState>) {
    state = { ...state, ...patch };
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => subs.delete(f);
  },
};

export function useFilm<T>(pick: (s: FilmState) => T): T {
  return useSyncExternalStore(
    film.subscribe,
    () => pick(state),
    () => pick(state),
  );
}

export const TIME_PRESETS = DEFAULT_TIME;
