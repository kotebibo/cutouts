import type { NextConfig } from "next";

// Static export: `npm run build` writes a plain static site to out/ (no server needed).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
