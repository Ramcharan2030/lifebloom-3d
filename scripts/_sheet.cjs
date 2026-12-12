const s = require("sharp");
const [pre, out, ...names] = process.argv.slice(2);
(async () => {
  const W = 640, H = 360;
  const c = await Promise.all(names.map(async (x, i) => ({ input: await s(`public/media/explore/stills/${pre}${x}.webp`).resize(W, H).toBuffer(), left: (i % 4) * W, top: Math.floor(i / 4) * H })));
  await s({ create: { width: W * 4, height: H * Math.ceil(names.length / 4), channels: 3, background: "#000" } }).composite(c).jpeg().toFile(out);
})();
