// "How to read this" (owner, 11 Dec 2026: on the result page, an explanatory sentence longer than about ten words sits
// behind a small control beside its chart; headings, numbers and short labels stay). A <details> element: it works
// without script, the keyboard reaches it, and `npm run verify` opens it before reading the page.
import type { ReactNode } from "react";

export default function HowToRead({ children, label = "How to read this" }: { children: ReactNode; label?: string }) {
  return (
    <details className="howto">
      <summary className="howto-btn">
        <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false">
          <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M6.1 6.2a2 2 0 1 1 2.6 1.9c-.5.2-.7.5-.7 1v.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="8" cy="11.6" r="1" fill="currentColor" />
        </svg>
        {label}
      </summary>
      <div className="howto-body">{children}</div>
    </details>
  );
}
