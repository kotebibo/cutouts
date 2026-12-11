"use client";

import type { ColorMode, LegendItem } from "@/lib/colors";
import { css } from "@/lib/colors";
import { BADGE_LABEL } from "@/lib/launch";
import { int } from "@/lib/format";

type Props = {
  mode: ColorMode;
  /** there are confirmed groups (their outlines are drawn in every colouring) */
  hasConfirmed: boolean;
  focusConfirmed: boolean;
  onToggleConfirmed: () => void;
  /** colours of the confirmed groups' dots, and of a few other groups, for the key's little tiles */
  confirmedRun: string[];
  otherRun: string[];
  largestTone: string;
  largestActive: boolean;
  onPickLargest: (() => void) | null;
  /** the other colourings: their own key */
  title: string;
  items: LegendItem[];
  onPick?: (id: number) => void;
  active: number | null;
  onBackToGroups: () => void;
};

/** A little piece of the night pitch with a few dots on it, as the map draws them; a foil outline for the confirmed. */
function Tile({ dots, outline = false }: { dots: string[]; outline?: boolean }) {
  const at: [number, number][] = [
    [8, 9],
    [13, 7],
    [18, 10],
    [11, 12.5],
    [16, 13],
  ];
  return (
    <svg className="mx-tile" viewBox="0 0 26 20" width="26" height="20" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="26" height="20" rx="3" fill="var(--cover)" />
      {outline && <rect x="3.2" y="3.2" width="19.6" height="13.6" rx="6.8" fill="none" stroke="var(--foil)" strokeWidth="1.6" />}
      {at.slice(0, Math.max(3, dots.length)).map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="2.1" fill={dots[k % dots.length]} />
      ))}
    </svg>
  );
}

/**
 * The map's key, bottom left (owner, 11 Dec): "Pattern confirmed" (the foil outline), "Largest group" (the dim tone) and
 * "Other groups" (a run of the palette). The first two are buttons: the first highlights the nine confirmed groups, the
 * second opens the largest group's card. Under another colouring (More) the key lists that colouring's values.
 */
export default function MapLegend(p: Props) {
  const confirmedRow = p.hasConfirmed && (
    <li>
      <button type="button" className="mx-key-row" aria-pressed={p.focusConfirmed} onClick={p.onToggleConfirmed}>
        <Tile dots={p.confirmedRun} outline />
        <span className="mx-key-label">{BADGE_LABEL.confirmed}</span>
      </button>
    </li>
  );
  if (p.mode === "core") {
    return (
      <section className="mx-legend" aria-label="Key">
        <ul className="mx-key">
          {confirmedRow}
          <li>
            {p.onPickLargest ? (
              <button type="button" className="mx-key-row" aria-pressed={p.largestActive} onClick={p.onPickLargest}>
                <Tile dots={[p.largestTone]} />
                <span className="mx-key-label">Largest group</span>
              </button>
            ) : (
              <div className="mx-key-row">
                <Tile dots={[p.largestTone]} />
                <span className="mx-key-label">Largest group</span>
              </div>
            )}
          </li>
          <li>
            <div className="mx-key-row mx-key-quiet">
              <Tile dots={p.otherRun} />
              <span className="mx-key-label">Other groups</span>
            </div>
          </li>
        </ul>
      </section>
    );
  }
  return (
    <section className="mx-legend mx-legend-list" aria-labelledby="mx-key-title">
      <div className="mx-key-head">
        <h2 id="mx-key-title" className="mx-key-title">
          {p.title}
        </h2>
        <button type="button" className="mx-key-back" onClick={p.onBackToGroups}>
          Colour by group
        </button>
      </div>
      {confirmedRow && <ul className="mx-key">{confirmedRow}</ul>}
      <ul className="mx-key mx-key-items">
        {p.items.map((it, k) => {
          const body = (
            <>
              <span className="mx-dot" style={{ background: css(it.color) }} aria-hidden="true" />
              <span className="mx-key-label">{it.label}</span>
              <span className="mx-key-num">{int(it.count)}</span>
            </>
          );
          return (
            <li key={k}>
              {p.onPick && it.id !== undefined ? (
                <button type="button" className="mx-key-row mx-key-item" aria-pressed={it.id === p.active} onClick={() => p.onPick!(it.id!)}>
                  {body}
                </button>
              ) : (
                <div className="mx-key-row mx-key-item">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
