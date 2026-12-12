// Renders the prototype film from the 3D model: one still per scene and one clip per transition.
// Usage: node scripts/render-proto.mjs [stills|clips|all] [only-ids,comma,separated] [--fps=24] [--test]
// Needs the dev server on :3210. Output: public/media/proto/{scenes,transitions,posters}
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const args = process.argv.slice(2);
const mode = args.find((a) => !a.startsWith("--") && ["stills", "clips", "all"].includes(a)) ?? "all";
const only = args.find((a) => !a.startsWith("--") && !["stills", "clips", "all"].includes(a))?.split(",");
const fps = Number(args.find((a) => a.startsWith("--fps="))?.slice(6) ?? 24);
const test = args.includes("--test");
const ROOT = "public/media/proto";
for (const d of ["scenes", "transitions", "posters"]) mkdirSync(join(ROOT, d), { recursive: true });

const SCENES = ["01-aerial", "02-villa-front", "03-foyer", "04-living", "05-backyard", "06-lift", "07-bedroom", "08-skylight", "09-skydeck", "10-clubhouse"];
const SHOTS = { "01-02": 7, "02-01": 6, "02-03": 5, "03-04": 4, "04-05": 6, "04-06": 5, "06-07": 7, "06-08": 7, "08-09": 6, "01-10": 6 };

const exe = join(homedir(), "AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe");
const browser = await chromium.launch({
  executablePath: exe,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto("http://localhost:3210/capture", { waitUntil: "networkidle", timeout: 180000 });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
const renderer = await page.evaluate(() => {
  const gl = document.querySelector("canvas").getContext("webgl2");
  const d = gl && gl.getExtension("WEBGL_debug_renderer_info");
  return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : "unknown";
});
console.log("renderer:", renderer);

const grab = async (id, t) => {
  const url = await page.evaluate(([i, tt]) => window.__frame(i, tt), [id, t]);
  return Buffer.from(url.split(",")[1], "base64");
};

if (mode !== "clips") {
  for (const id of SCENES) {
    if (only && !only.includes(id)) continue;
    await grab(id, 0); // warm-up (textures, shadows)
    const buf = await grab(id, 0);
    await sharp(buf).webp({ quality: 86 }).toFile(join(ROOT, "scenes", `${id}.webp`));
    console.log("still", id);
  }
}

if (mode !== "stills") {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(500);
  for (const [id, secs] of Object.entries(SHOTS)) {
    if (only && !only.includes(id)) continue;
    const n = Math.round(secs * fps) + 1;
    const dir = join(ROOT, "_frames", id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const t0 = Date.now();
    const count = test ? 3 : n;
    for (let i = 0; i < count; i++) {
      const t = test ? i / 2 : i / (n - 1);
      writeFileSync(join(dir, `f${String(i).padStart(4, "0")}.jpg`), await grab(id, t));
    }
    console.log(`clip ${id}: ${count} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    if (test) continue;
    const out = join(ROOT, "transitions", `${id}.mp4`);
    execFileSync(ffmpeg, ["-y", "-v", "error", "-framerate", String(fps), "-i", join(dir, "f%04d.jpg"), "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    execFileSync(ffmpeg, ["-y", "-v", "error", "-i", join(dir, "f0000.jpg"), "-q:v", "3", join(ROOT, "posters", `${id}-first.jpg`)]);
    rmSync(dir, { recursive: true, force: true });
  }
  if (existsSync(join(ROOT, "_frames"))) rmSync(join(ROOT, "_frames"), { recursive: true, force: true });
}
await browser.close();
