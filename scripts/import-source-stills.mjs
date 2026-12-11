// Interim stills: crop the developer's official renders to 16:9 for the scenes they match.
// AI keyframes from Higgsfield replace these later (same file names, so nothing else changes).
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";

const MAP = {
  "01-aerial": { src: "community.webp", y: 0.5 },
  "02-villa-front": { src: "hero.webp", y: 0.62 },
  "05-backyard": { src: "backyard.webp", y: 0.6 },
  "09-skydeck": { src: "skydeck.webp", y: 0.55 },
  "10-clubhouse": { src: "clubhouse.webp", y: 0.5 },
};
mkdirSync("public/media/scenes", { recursive: true });
for (const [id, { src, y }] of Object.entries(MAP)) {
  const out = `public/media/scenes/${id}.webp`;
  if (existsSync(out) && !process.argv.includes("--force")) continue;
  const img = sharp(`public/media/source/${src}`);
  const { width, height } = await img.metadata();
  const h = Math.round((width * 9) / 16);
  const top = Math.max(0, Math.min(height - h, Math.round(height * y - h / 2)));
  await img.extract({ left: 0, top, width, height: h }).webp({ quality: 84 }).toFile(out);
  console.log(id, "<-", src, `${width}x${h}`);
}
