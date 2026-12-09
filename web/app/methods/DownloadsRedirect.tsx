"use client";

import { useEffect } from "react";

/** The old downloads page (/data/) forwards to How it works with this (hosts that read public/vercel.json, and
 *  scripts/serve.mjs, redirect before the page loads). */
export default function DownloadsRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
}
