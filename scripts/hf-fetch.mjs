// Download finished Higgsfield results and install them.
// usage: node scripts/hf-fetch.mjs still <name> <url> [still <name> <url> ...] | clip <name> <url> ...
//   still -> public/media/explore/stills/<name>.webp (1920x1080; map-* keeps the plan crop at 2688 wide)
//   clip  -> media/raw/clips/<name>.mp4 + scrub-encoded public/media/explore/clips/<name>.mp4
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import ffmpeg from "ffmpeg-static";

const args = process.argv.slice(2);
for (const d of ["media/raw/stills", "media/raw/clips", "public/media/explore/stills", "public/media/explore/clips"]) mkdirSync(d, { recursive: true });
for (let i = 0; i < args.length; i += 3) {
  const [kind, name, url] = args.slice(i, i + 3);
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  if (kind === "still") {
    writeFileSync(`media/raw/stills/${name}.png`, buf);
    let img = sharp(buf);
    if (name.startsWith("map-")) {
      const m = await img.metadata();
      const h = Math.round((m.height * 510) / 806);
      img = sharp(buf).extract({ left: 0, top: Math.round((m.height - h) / 2), width: m.width, height: h }).resize(2688);
    } else img = img.resize(1920, 1080, { fit: "cover" });
    await img.webp({ quality: 84 }).toFile(`public/media/explore/stills/${name}.webp`);
  } else {
    const raw = `media/raw/clips/${name}.mp4`;
    writeFileSync(raw, buf);
    execFileSync(ffmpeg, ["-y", "-v", "error", "-i", raw, "-an", "-vf", "scale=1280:-2:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-g", "4", "-keyint_min", "4", "-sc_threshold", "0", "-movflags", "+faststart", `public/media/explore/clips/${name}.mp4`]);
    // first/mid/last frames for QA
    for (const [tag, ss] of [["a", "0"], ["b", "2.5"], ["c", "4.9"]])
      execFileSync(ffmpeg, ["-y", "-v", "error", "-ss", ss, "-i", raw, "-frames:v", "1", "-vf", "scale=480:-2", `media/raw/clips/${name}-${tag}.jpg`]);
  }
  console.log(kind, name, "ok");
}
execFileSync(process.execPath, ["scripts/media-index.mjs"], { stdio: "inherit" });
