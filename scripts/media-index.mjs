// Lists every file under public/media into src/data/media.json so the site only
// requests media that exists (missing clips fall back to a crossfade, missing stills to a placeholder).
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = "public";
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else files.push("/" + relative(root, p).split(sep).join("/"));
  }
};
walk(join(root, "media"));
files.sort();
writeFileSync("src/data/media.json", JSON.stringify({ files }, null, 1) + "\n");
console.log(`media.json: ${files.length} files`);
