"use client";

// Day / sunset / night, shared by the map and every journey (kept for the session).
import { useSyncExternalStore } from "react";
import { Moon, Sun, Sunset } from "lucide-react";
import type { Tod } from "@/data/explore";

let tod: Tod = "sunset";
const subs = new Set<() => void>();
if (typeof window !== "undefined") {
  const saved = sessionStorage.getItem("tod") as Tod | null;
  const q = new URLSearchParams(location.search).get("t") as Tod | null;
  tod = q ?? saved ?? tod;
}
export function setTod(t: Tod) {
  tod = t;
  sessionStorage.setItem("tod", t);
  subs.forEach((f) => f());
}
export function useTod() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => tod,
    () => "sunset" as Tod,
  );
}

/** CSS grade used when no real still exists for that time (and over the moving clips). */
export const GRADE: Record<Tod, { filter: string; tint: string; tintOpacity: number; blend: string }> = {
  day: { filter: "none", tint: "transparent", tintOpacity: 0, blend: "normal" },
  sunset: { filter: "saturate(1.15) contrast(1.05) brightness(0.95)", tint: "#ff8a3d", tintOpacity: 0.28, blend: "soft-light" },
  night: { filter: "brightness(0.62) saturate(0.85) contrast(1.1)", tint: "#1a2a5c", tintOpacity: 0.38, blend: "multiply" },
};

const OPTS: { t: Tod; label: string; Icon: typeof Sun }[] = [
  { t: "day", label: "Day", Icon: Sun },
  { t: "sunset", label: "Sunset", Icon: Sunset },
  { t: "night", label: "Night", Icon: Moon },
];

export function TodSwitch({ className = "" }: { className?: string }) {
  const cur = useTod();
  return (
    <div role="radiogroup" aria-label="Time of day" className={`flex gap-0.5 rounded-full border border-white/10 bg-black/40 p-0.5 backdrop-blur-xl backdrop-saturate-150 ${className}`}>
      {OPTS.map(({ t, label, Icon }) => (
        <button
          key={t}
          role="radio"
          aria-checked={cur === t}
          onClick={() => setTod(t)}
          className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition duration-300 ${cur === t ? "bg-white text-black" : "text-white/75 hover:text-white"}`}
        >
          <Icon className="size-3.5" /> <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
