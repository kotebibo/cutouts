import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// Social previews (og:image, twitter:image) need an absolute URL, so a production build needs the site's address:
//   SITE_URL=https://cutouts-henna.vercel.app npm run build
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL (set by Vercel at build time) is used when SITE_URL is not set. A production
// build with neither stops here instead of writing http://localhost:3000 into every page's share image. A local-only build
// can say so on purpose: SITE_URL=http://localhost:3000 (a loud warning is printed). `npm run verify` checks the built pages.
function siteUrl(): string {
  const raw = process.env.SITE_URL?.trim() || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  const bar = "=".repeat(100);
  if (!raw) {
    throw new Error(
      `\n${bar}\nSITE_URL is not set. Share images (og:image, twitter:image) must be absolute URLs, so a production build needs it:\n` +
        `  SITE_URL=https://cutouts-henna.vercel.app npm run build\n` +
        `For a build that will only be opened on this machine, set SITE_URL=http://localhost:3000 on purpose.\n${bar}`,
    );
  }
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`\n${bar}\nSITE_URL is not a URL: ${raw}\n${bar}`);
  }
  const local = u.hostname === "localhost" || u.hostname === "127.0.0.1" || u.hostname === "[::1]";
  if (!local && u.protocol !== "https:") throw new Error(`\n${bar}\nSITE_URL must be https:// for a public host (got ${raw}).\n${bar}`);
  if (local) {
    console.warn(
      `\n${bar}\nWARNING: SITE_URL=${raw}. Share images in this build point at ${u.host}: links shared from it show no image.\n` +
        `Use SITE_URL=https://cutouts-henna.vercel.app (or your host) for a build that goes online.\n${bar}\n`,
    );
  }
  return u.origin;
}

export default function config(phase: string): NextConfig {
  const site = phase === PHASE_PRODUCTION_BUILD ? siteUrl() : process.env.SITE_URL;
  return {
    // Static export: `npm run build` writes a plain static site to out/ (no server needed).
    output: "export",
    // pages export as <page>/index.html (/methods/), which every static host and scripts/serve.mjs serve as a folder index
    trailingSlash: true,
    images: { unoptimized: true },
    reactStrictMode: true,
    // app/layout.tsx sets metadataBase from it, so every og:image / twitter:image is absolute
    env: site ? { SITE_URL: site } : {},
  };
}
