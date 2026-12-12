// Static build for GitHub Pages (https://<user>.github.io/a-life-in-bloom-3d/).
//   node scripts/pages-build.mjs   -> ./.next-build (the exported site), ready to publish to the gh-pages branch
//   node scripts/pages-build.mjs --no-build   -> only redo the path fixes on an existing export
// Next adds the base path to routes and its own files; this script adds it to the many plain
// "/media/..." and "/images/..." strings (data files, <img>, canvas frames) and trims the upload.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "/a-life-in-bloom-3d";
const OUT = ".next-build"; // next.config distDir; with output "export" the site is written here
if (!process.argv.includes("--no-build")) {
rmSync(OUT, { recursive: true, force: true });
execSync("npx next build --turbopack", { stdio: "inherit", env: { ...process.env, PAGES: "1" } });
}

// not used by the site: source videos (frames are drawn instead) and the old doorway joins
for (const p of ["media/explore/clips", "media/explore/frames/front-living", "media/explore/frames/cfront-living"])
  rmSync(join(OUT, p), { recursive: true, force: true });

const re = /(["'`(]|\\")\/(media|images)(?=[/"'`\\])/g;
let files = 0, hits = 0;
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== "media" && n !== "images") walk(p); continue; }
    if (!/\.(html|js|css|json|txt)$/.test(n)) continue;
    const s = readFileSync(p, "utf8");
    let k = 0;
    const t = s.replace(re, (_m, q, dir) => (k++, `${q}${BASE}/${dir}`));
    if (k) { writeFileSync(p, t); files++; hits += k; }
  }
};
walk(OUT);
writeFileSync(join(OUT, ".nojekyll"), ""); // serve the _next folder as-is
console.log(`prefixed ${hits} media paths in ${files} files`);
