// Builds src/data/plots.json from the villa rows traced off the brochure master plan
// (same layout the 3D model uses). Polygons are stored as % of the master-plan image,
// so they stay responsive. Edit them later at /admin/plot-editor.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

// Crop of the brochure master plan around the villa site (source image is 1371 x 970).
const CROP = { left: 20, top: 140, width: 940, height: 255 };
const IMG = { w: CROP.width, h: CROP.height };
await sharp("public/media/source/masterplan.webp").extract(CROP).resize({ width: CROP.width * 2, kernel: "lanczos3" }).webp({ quality: 88 }).toFile("public/media/plans/masterplan-site.webp");
const S = 0.41; // metres per master-plan pixel
const DIMS = { bluebell: { w: 9.75, d: 22.5 }, carnation: { w: 9.75, d: 18.9 } };
const names = (p, n) => Array.from({ length: n }, (_, i) => (i === 12 ? `${p}12A` : `${p}${i + 1}`));
const row = (p, n, x0, x1, y, rot) => {
  const step = (x1 - x0) / n;
  return names(p, n).map((id, i) => ({ id, type: "bluebell", cx: x0 + (i + 0.5) * step, cy: y, rot }));
};
const col = (p, n, x, y0, y1, start = 1) => {
  const step = (y1 - y0) / n;
  return Array.from({ length: n }, (_, i) => ({ id: `${p}${i + start}`, type: "carnation", cx: x, cy: y0 + (i + 0.5) * step, rot: 90 }));
};
const slots = [
  ...row("A", 13, 185, 495, 215, 0),
  ...row("B", 11, 232, 495, 338, 180),
  ...row("E", 13, 562, 872, 215, 0),
  ...row("F", 13, 562, 872, 338, 180),
  ...col("C", 4, 524, 188, 288),
  ...col("D", 2, 524, 308, 358),
  ...col("G", 4, 905, 180, 280),
  ...col("G", 2, 905, 316, 366, 5),
];
const pct = (x, y) => [+(((x - CROP.left) / IMG.w) * 100).toFixed(3), +(((y - CROP.top) / IMG.h) * 100).toFixed(3)];
const plots = slots.map((s) => {
  const d = DIMS[s.type];
  const along = s.rot === 90;
  const hw = ((along ? d.d : d.w) / S) / 2 - 1;
  const hh = ((along ? d.w : d.d) / S) / 2 - 1;
  return {
    id: s.id,
    type: s.type,
    phase: "P1",
    facing: s.type === "carnation" ? "North" : "East / West",
    status: "available",
    points: [pct(s.cx - hw, s.cy - hh), pct(s.cx + hw, s.cy - hh), pct(s.cx + hw, s.cy + hh), pct(s.cx - hw, s.cy + hh)],
  };
});
writeFileSync(
  "src/data/plots.json",
  JSON.stringify({ image: "/media/plans/masterplan-site.webp", width: IMG.w * 2, height: IMG.h * 2, generated: true, plots }, null, 1) + "\n",
);
console.log(`plots.json: ${plots.length} plots`);
