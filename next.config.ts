import type { NextConfig } from "next";

// PAGES=1 builds a static copy for GitHub Pages, served from /a-life-in-bloom-3d/.
// (scripts/pages-build.mjs runs it and prefixes /media and /images paths in the output.)
const pages = process.env.PAGES === "1";
const base = pages ? "/a-life-in-bloom-3d" : "";

const nextConfig: NextConfig = {
  devIndicators: false,
  env: { NEXT_PUBLIC_BASE_PATH: base },
  ...(pages && {
    output: "export",
    distDir: ".next-build",
    basePath: base,
    trailingSlash: true,
    images: { unoptimized: true },
    // Pages has no server: build only .tsx files, which leaves out the /api/lead route handler (a stub)
    pageExtensions: ["tsx"],
  }),
};

export default nextConfig;
