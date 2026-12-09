"use client";

import { useEffect } from "react";

/** Old /core/ links: opens the same place under /groups/ (any query and hash kept). The page also shows a plain link. */
export default function MovedTo({ href }: { href: string }) {
  useEffect(() => {
    window.location.replace(href + window.location.search + window.location.hash);
  }, [href]);
  return null;
}
