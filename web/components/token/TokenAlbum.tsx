"use client";

// The checked token's own album page (sticker-album redesign; finish review fix 1): one slot per first-minute buyer in
// the order of their first buy, a regular's yellow sticker pressed into its slot, a new face's slot left empty. It sits
// beside the verdict and follows "Play the minute": at any second read below, only the buyers who had bought by then
// are stuck. Dataset tokens with a saved first minute only (the per-buyer rows ship in token_static); nothing otherwise.

import { AlbumGrid, useBuyerCells } from "@/components/home/AlbumPage";
import { LAUNCH_WINDOW_S } from "@/lib/rules";
import s from "./token.module.css";

export default function TokenAlbum({ token, upTo, label }: { token: string; upTo: number; label: string }) {
  const cells = useBuyerCells(token);
  if (!cells) return null;
  const cols = cells.length > 240 ? 22 : cells.length > 80 ? 16 : 10;
  return (
    <figure className={s.album} aria-label="This token's album page">
      <AlbumGrid cells={cells} label={label} upTo={upTo >= LAUNCH_WINDOW_S ? null : upTo} cols={cols} />
      <figcaption className={s.albumCap}>
        <span className={s.albumKey}>
          <span className={s.keyGot} aria-hidden="true" /> Regular <span className="scrawl">got</span>
        </span>
        <span className={s.albumKey}>
          <span className={s.keyNeed} aria-hidden="true" /> New face <span className="scrawl">need</span>
        </span>
        <span className={s.albumOrder}>one slot per first-minute buyer, in buy order</span>
      </figcaption>
    </figure>
  );
}
