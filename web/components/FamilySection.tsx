"use client";

import type { Dataset, GroupRow } from "@/lib/data";
import { int } from "@/lib/format";
import { groupName } from "@/lib/groups";
import { familyOf } from "@/lib/launch";
import { css, hex, SLOTS } from "@/lib/colors";

type Props = {
  ds: Dataset;
  g: GroupRow;
  onSelectCore: (id: number) => void;
  /** highlighted family (null = none) and the toggle */
  family: number | null;
  onSelectFamily: (id: number | null) => void;
};

/** The core's family: number, size, and the other cores in it (clickable). */
export default function FamilySection({ ds, g, onSelectCore, family, onSelectFamily }: Props) {
  const f = familyOf(g);
  if (!ds.cores.some((c) => familyOf(c))) return null;
  if (!f) {
    return (
      <div className="family-block">
        <div className="sub-title">Family</div>
        <p className="dim small">
          In no family: no name pair or first-minute buyer pair ties this group to another.{" "}
          <a href="/methods/#families">How families are made</a>
        </p>
      </div>
    );
  }
  const others = f.members.filter((id) => id !== g.id);
  const on = family === f.id;
  return (
    <div className="family-block">
      <div className="sub-title">Family</div>
      <div className="fam-line">
        {f.id <= SLOTS.length && <span className="swatch" style={{ background: css(hex(SLOTS[f.id - 1])) }} aria-hidden="true" />}
        <b>Family {f.id}</b>
        <span className="dim">
          {int(f.cores)} groups · {int(f.tokens)} tokens
        </span>
      </div>
      <div className="row-actions">
        <button className={on ? "on" : ""} aria-pressed={on} onClick={() => onSelectFamily(on ? null : f.id)}>
          {on ? "Family highlighted (click to clear)" : "Highlight family on map"}
        </button>
      </div>
      {others.length > 0 && (
        <p className="fam-members">
          <span className="dim">Other groups in it: </span>
          {others.map((id, k) => (
            <span key={id}>
              {k > 0 ? ", " : ""}
              <button className="link inline" onClick={() => onSelectCore(id)}>
                {groupName(ds.coreById.get(id), "core", id)}
              </button>
            </span>
          ))}
        </p>
      )}
      <p className="dim small">
        Groups tied by shared token names beyond chance or by shared first-minute buyers.{" "}
        <a href="/methods/#families">How families are made</a>
      </p>
    </div>
  );
}
