// Turns the clips in /clips into scroll frames in /public/frames.
//
//   clips/00-aerial-to-gate.mp4   -> public/frames/00/0001.webp ...
//   clips/01-gate-to-club.mp4     -> public/frames/01/0001.webp ...
//
// The two-digit prefix is the tour stop the clip STARTS at (00-08).
// Run with:  npm run frames
// Needs ffmpeg: on PATH, or FFMPEG=<path to ffmpeg.exe>, or `npm i -D ffmpeg-static`.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const clipsDir = join(root, "clips");
const outDir = join(root, "public", "frames");
const FPS = Number(process.env.FPS ?? 24);
const WIDTH = Number(process.env.WIDTH ?? 1280);
const QUALITY = Number(process.env.QUALITY ?? 62);

async function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  if (spawnSync("ffmpeg", ["-version"]).status === 0) return "ffmpeg";
  try {
    return (await import("ffmpeg-static")).default;
  } catch {
    return null;
  }
}

const ffmpeg = await findFfmpeg();
if (!ffmpeg) {
  console.error("ffmpeg not found. Install it, set FFMPEG=<path>, or run: npm i -D ffmpeg-static");
  process.exit(1);
}

const clips = existsSync(clipsDir)
  ? readdirSync(clipsDir)
      .filter((f) => /^\d{2}.*\.(mp4|mov|webm)$/i.test(f))
      .sort()
  : [];
if (!clips.length) {
  console.error("No clips found. Put files named like 00-aerial-to-gate.mp4 in /clips.");
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
const shots = [];
for (const file of clips) {
  const dir = file.slice(0, 2);
  const dest = join(outDir, dir);
  mkdirSync(dest, { recursive: true });
  const r = spawnSync(
    ffmpeg,
    [
      "-y", "-loglevel", "error", "-i", join(clipsDir, file),
      "-vf", `fps=${FPS},scale=${WIDTH}:-2:flags=lanczos`,
      "-c:v", "libwebp", "-q:v", String(QUALITY),
      join(dest, "%04d.webp"),
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  if (r.status !== 0) {
    console.error(`ffmpeg failed on ${file}`);
    process.exit(1);
  }
  const count = readdirSync(dest).filter((f) => f.endsWith(".webp")).length;
  shots.push({ chapter: Number(dir), dir, count, ext: "webp" });
  console.log(`${file} -> ${count} frames`);
}
writeFileSync(join(outDir, "manifest.json"), JSON.stringify({ shots }, null, 2));
console.log(`Wrote ${shots.length} shots. Reload the site: the tour now plays these frames.`);
