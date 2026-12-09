"use client";

import { useEffect } from "react";
import { MAP_PATH } from "@/lib/copy";

/** The map used to sit on the landing, so older links carry its view in the landing's hash (/#c=3&age=all). Those links
 *  now open the same view on the map page. Only view keys move (lib/url.ts); other hashes stay on the landing. */
const VIEW_KEYS = /(^|&)(c|s|t|m|age|u|f|z|x|y)=/;

export default function LegacyMapRedirect() {
  useEffect(() => {
    const h = window.location.hash.replace(/^#/, "");
    if (h && VIEW_KEYS.test(h)) window.location.replace(`${MAP_PATH}#${h}`);
  }, []);
  return null;
}
