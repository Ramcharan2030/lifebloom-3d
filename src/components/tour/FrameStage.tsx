"use client";

import { useEffect, useRef } from "react";
import { chapterU, tourState } from "./layout";

export type FrameShot = { chapter: number; dir: string; count: number; ext: string };
export type FrameManifest = { shots: FrameShot[] };

const pad = (n: number) => String(n).padStart(4, "0");

/**
 * Scroll-scrubbed image sequence. Shot N plays while the tour travels from
 * stop N to stop N+1, so its first frame sits under chapter N's card and its
 * last frame under chapter N+1's.
 */
export default function FrameStage({ manifest, active }: { manifest: FrameManifest; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const shots = [...manifest.shots].sort((a, b) => a.chapter - b.chapter);
    const cache = new Map<number, HTMLImageElement[]>();

    const load = (s: FrameShot | undefined) => {
      if (!s || cache.has(s.chapter)) return;
      const list: HTMLImageElement[] = [];
      for (let i = 1; i <= s.count; i++) {
        const im = new Image();
        im.decoding = "async";
        im.src = `/frames/${s.dir}/${pad(i)}.${s.ext}`;
        list.push(im);
      }
      cache.set(s.chapter, list);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      last = null;
    };

    let last: HTMLImageElement | null = null;
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!activeRef.current) return;
      const u = chapterU(tourState.progress);
      tourState.u = u;

      // the shot whose travel segment contains u, else the closest earlier one
      let idx = 0;
      for (let i = 0; i < shots.length; i++) if (shots[i].chapter <= u) idx = i;
      const s = shots[idx];
      load(s);
      load(shots[idx + 1]);
      load(shots[idx - 1]);

      const f = Math.min(1, Math.max(0, u - s.chapter));
      const frames = cache.get(s.chapter)!;
      let n = Math.round(f * (s.count - 1));
      // fall back to the nearest frame that has finished loading
      let img: HTMLImageElement | null = null;
      for (let d = 0; d < s.count && !img; d++) {
        for (const k of [n - d, n + d]) {
          const c = frames[k];
          if (c && c.complete && c.naturalWidth) {
            img = c;
            n = k;
            break;
          }
        }
      }
      if (!img || img === last) return;
      last = img;

      // cover-fit
      const cw = cv.width;
      const ch = cv.height;
      const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * sc;
      const h = img.naturalHeight * sc;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      cache.forEach((l) => l.forEach((im) => (im.src = "")));
    };
  }, [manifest]);

  return <canvas ref={canvas} className="h-full w-full" aria-hidden />;
}
