const s = require("sharp");
const [out, ...names] = process.argv.slice(2);
(async () => {
  const W = 400, H = 225; const N = require("../src/data/frames.json"); const picks0 = [0, .25, .5, .75, 1];
  const c = [];
  for (const [r, n] of names.entries()) for (const [k, q] of picks0.entries()) { const p = Math.max(1, Math.round(q * N[n].n));
    c.push({ input: await s(`public/media/explore/frames/${n}/${String(p).padStart(3, "0")}.webp`).resize(W, H).toBuffer(), left: k * W, top: r * H }); }
  await s({ create: { width: W * 5, height: H * names.length, channels: 3, background: "#000" } }).composite(c).jpeg({ quality: 70 }).toFile(out);
})();
