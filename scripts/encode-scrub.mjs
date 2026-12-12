// Re-encode clips for scroll scrubbing: short keyframe interval so any frame can be
// shown instantly, no audio, 1280 wide, faststart.
// usage: node scripts/encode-scrub.mjs <inDir> <outDir> [--map=a:b,c:d]   (map renames in->out)
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import ffmpeg from "ffmpeg-static";

const [inDir, outDir, ...rest] = process.argv.slice(2);
const mapArg = rest.find((a) => a.startsWith("--map="));
const rename = Object.fromEntries((mapArg ? mapArg.slice(6).split(",") : []).map((p) => p.split(":")));
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(inDir).filter((f) => f.endsWith(".mp4"))) {
  const name = rename[basename(f, ".mp4")] ?? basename(f, ".mp4");
  const out = join(outDir, `${name}.mp4`);
  execFileSync(ffmpeg, [
    "-y", "-v", "error", "-i", join(inDir, f), "-an",
    "-vf", "scale=1280:-2:flags=lanczos,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-g", "4", "-keyint_min", "4", "-sc_threshold", "0",
    "-movflags", "+faststart", out,
  ]);
  console.log("scrub", out);
}
