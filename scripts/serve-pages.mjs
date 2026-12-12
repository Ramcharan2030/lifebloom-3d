// Serve the GitHub Pages export locally, under the same sub-path: http://localhost:3211/a-life-in-bloom-3d/
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const ROOT = ".next-build", BASE = "/a-life-in-bloom-3d", PORT = 3211;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp4": "video/mp4", ".glb": "model/gltf-binary", ".woff2": "font/woff2" };
createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (url === "/") { res.writeHead(302, { location: BASE + "/" }); return res.end(); }
  if (!url.startsWith(BASE + "/")) { res.writeHead(404); return res.end("not under " + BASE); }
  let p = normalize(join(ROOT, url.slice(BASE.length)));
  if (!p.startsWith(normalize(ROOT))) { res.writeHead(403); return res.end(); }
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, "index.html");
  if (!existsSync(p)) { res.writeHead(404, { "content-type": "text/html" }); return res.end(existsSync(join(ROOT, "404.html")) ? readFileSync(join(ROOT, "404.html")) : "404"); }
  res.writeHead(200, { "content-type": TYPES[extname(p)] ?? "application/octet-stream" });
  res.end(readFileSync(p));
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}/`));
