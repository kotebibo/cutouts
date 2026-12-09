"use client";

// The landing's first example before any click: its summary sentence (the card's own, from the saved example result
// already loaded for the chips, so no extra request) and a button that opens the full card in the check above. Shown by
// LookupBox in the slot the landing gives it (components/Intro.tsx) while no result is open.
import { Summary } from "./LookupCard";
import type { ExampleToken } from "./types";
import s from "./lookup.module.css";

export default function ExamplePreview({ ex, name, onOpen }: { ex: ExampleToken; name: string; onOpen: () => void }) {
  const r = { ...ex.result, origin: "example" as const };
  return (
    <section className={s.preview} aria-labelledby="lk-prev-h">
      <div className={s.previewHead}>
        <h2 id="lk-prev-h">
          Example: {name}
          {ex.tag && <span className={s.previewTag}> · {ex.tag}</span>}
        </h2>
        <span className={s.source}>Saved data, read from the Solana chain</span>
      </div>
      <Summary r={r} headingId="lk-prev-sum" />
      <div className={s.previewFoot}>
        <button type="button" className={s.retry} onClick={onOpen}>
          Show the full result
        </button>
        <span className={s.status}>Every number on the full card links to its evidence.</span>
      </div>
    </section>
  );
}
