import { MEDIA_SET } from "@/data/scenes";

export function ArtistImpressionBadge({ className = "absolute right-4 top-20 sm:right-8 sm:top-24" }: { className?: string }) {
  return (
    <span className={`${className} pointer-events-none z-10 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-white/80 backdrop-blur`}>
      {MEDIA_SET === "proto" ? "3D draft" : "Artist’s impression"}
    </span>
  );
}
