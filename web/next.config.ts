import type { NextConfig } from "next";

// Static export: `npm run build` writes a plain static site to out/ (no server needed).
const nextConfig: NextConfig = {
  output: "export",
  // pages export as <page>/index.html (/methods/), which every static host and scripts/serve.mjs serve as a folder index
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
