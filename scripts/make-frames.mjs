// Turn scroll clips into frame sequences (drawn on a canvas, which scrubs far smoother than seeking a video).
// node scripts/make-frames.mjs            -> every clip in public/media/explore/clips
// node scripts/make-frames.mjs name ...   -> only those
// Also builds the joined "front-living"/"cfront-living" moves (doorway cut, so the hallway no longer changes).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import ff from "ffmpeg-static";

const RAW = "media/raw/clips", CLIPS = "public/media/explore/clips", OUT = "public/media/explore/frames";
const MAN = "src/data/frames.json";
const FPS = 20;

// joins: [name, first clip, cut at (s), second clip, dissolve (s)]
// (empty: the old front-living doorway joins showed two hallways at once; each villa type now has its own clips)
const JOINS = [];

const run = (a) => execFileSync(ff, ["-v", "error", "-y", ...a], { stdio: "inherit" });
mkdirSync(OUT, { recursive: true });
for (const [name, a, cut, b, d] of JOINS) {
  const src = (n) => (existsSync(`${RAW}/${n}.mp4`) ? `${RAW}/${n}.mp4` : `${CLIPS}/${n}.mp4`);
  if (!existsSync(src(a)) || !existsSync(src(b))) continue;
  run(["-i", src(a), "-i", src(b), "-filter_complex",
    `[0:v]trim=0:${cut},setpts=PTS-STARTPTS,scale=1280:720,fps=24,format=yuv420p[a];[1:v]scale=1280:720,fps=24,format=yuv420p[b];[a][b]xfade=transition=fade:duration=${d}:offset=${(cut - d).toFixed(2)}[v]`,
    "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "20", "-g", "4", "-pix_fmt", "yuv420p", `${CLIPS}/${name}.mp4`]);
}

const man = existsSync(MAN) ? JSON.parse(readFileSync(MAN, "utf8")) : {};
const only = process.argv.slice(2);
const names = (only.length ? only : readdirSync(CLIPS).filter((f) => f.endsWith(".mp4")).map((f) => f.slice(0, -4)));
for (const n of names) {
  const dir = `${OUT}/${n}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  run(["-i", `${CLIPS}/${n}.mp4`, "-vf", `fps=${FPS},scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720`, "-c:v", "libwebp", "-quality", "72", "-compression_level", "4", `${dir}/%03d.webp`]);
  const count = readdirSync(dir).length;
  man[n] = { n: count, fps: FPS };
  console.log(n, count);
}
writeFileSync(MAN, JSON.stringify(man, null, 1));
