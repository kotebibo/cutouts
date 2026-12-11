"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = { open: boolean; onToggle: () => void; onClose: () => void; children: ReactNode };

/**
 * "More" (owner, 11 Dec: "the other colour modes move under one More control"): a sticker button that opens a small
 * panel over the map. A press outside closes it; Escape is handled by the map (it closes this panel before the card).
 */
export default function MorePanel({ open, onToggle, onClose, children }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onClose]);
  return (
    <div className="mx-more" ref={ref}>
      <button type="button" className={`mx-btn mx-more-btn${open ? " on" : ""}`} aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span>More</span>
        <svg className="mx-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <div id={id} className="mx-more-panel" role="group" aria-label="More map options" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
