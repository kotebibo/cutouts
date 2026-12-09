import type { ReactNode } from "react";
import Logo from "@/components/ui/Logo";
import { SITE_NAME } from "@/lib/dataset";

export type PageKey = "map" | "groups" | "methods" | null;

const NAV: { key: Exclude<PageKey, null>; href: string; label: string }[] = [
  { key: "map", href: "/map/", label: "Map" },
  { key: "groups", href: "/groups/", label: "Groups" },
  { key: "methods", href: "/methods/", label: "How it works" },
];

/** Masthead on every page: the mark and the name (home), three pages, and an optional action (the result page's
 *  "Check another token"). */
export default function SiteHeader({ current = null, action }: { current?: PageKey; action?: ReactNode }) {
  return (
    <header className="site-header">
      <div className="site-header-in">
        <a href="/" className="brand" aria-label={`${SITE_NAME}, home`}>
          <Logo className="brand-mark" />
          <span className="brand-name">{SITE_NAME}</span>
        </a>
        <nav aria-label="Pages" className="site-nav">
          {NAV.map((n) => (
            <a key={n.key} href={n.href} aria-current={current === n.key ? "page" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        {action && <div className="site-action">{action}</div>}
      </div>
    </header>
  );
}
