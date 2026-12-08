"use client";

// X3: the launch timeline with a replay. Play runs seconds 0-60 in about 8 seconds (./useReplay.ts): dots appear in time
// order and a running count shows, per strip, the buyers so far and the buys under $0.01 so far. With
// prefers-reduced-motion there is no animation: the chart shows the final state and a step control moves the clock.
// Buyers so far come from each buyer's first second (the card's evidence for this token; the saved evidence file for the
// typical core 1 launch); without them the count falls back to buys so far.
import { useEffect, useMemo, useState, type ComponentType } from "react";
import LaunchTimeline, { type Strip } from "./LaunchTimeline";
import { useEvidence } from "./EvidenceLink";
import { tokenShardEntry } from "./evidence";
import { REPLAY_END_S, STEP_S, useReplay } from "./useReplay";
import { intText } from "./fmt";
import { SUB_CENT_USD } from "@/lib/rules";
import x from "./extras.module.css";

// LaunchTimeline draws only the dots at or before `upTo` (launch seconds) when it is set, plus a playhead.
const Timeline = LaunchTimeline as unknown as ComponentType<{ strips: Strip[]; upTo?: number | null }>;

/** First seconds of the typical launch's buyers, from its saved evidence (null when it does not match the strip). */
function useTypicalFirsts(token: string | null | undefined, n: number): number[] | null {
  const [got, setGot] = useState<{ token: string; firsts: number[] | null } | null>(null);
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    tokenShardEntry(token).then((e) => {
      if (cancelled) return;
      const f = e && e !== "failed" ? e.f : null;
      setGot({ token, firsts: f && f.n === n ? f.b.map((r) => r[3] as number) : null });
    });
    return () => {
      cancelled = true;
    };
  }, [token, n]);
  return token && got?.token === token ? got.firsts : null;
}

const label = (st: Strip) => st.title.split(":")[0];

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      {playing ? (
        <>
          <rect x="2" y="1.5" width="3" height="9" rx="0.5" fill="currentColor" />
          <rect x="7" y="1.5" width="3" height="9" rx="0.5" fill="currentColor" />
        </>
      ) : (
        <path d="M3 1.5 L10.5 6 L3 10.5 Z" fill="currentColor" />
      )}
    </svg>
  );
}

/**
 * The card's timeline with replay controls. `strips` as for LaunchTimeline; the strip keyed "token" is the looked-up token
 * (its buyers come from the card's evidence), the strip keyed "core1" the typical core 1 launch (`typicalToken`).
 */
export default function ReplayTimeline({ strips, typicalToken }: { strips: Strip[]; typicalToken?: string | null }) {
  const r = useReplay();
  const ctx = useEvidence();
  const tokenFirsts = useMemo(() => ctx?.ev?.buyers?.map((b) => b.firstS) ?? null, [ctx?.ev?.buyers]);
  const typical = strips.find((st) => st.key === "core1");
  const typicalFirsts = useTypicalFirsts(typicalToken, typical?.timeline.length ?? -1);
  const sec = Math.floor(r.clock + 1e-9);
  const counts = strips.map((st) => {
    const firsts = st.key === "token" ? tokenFirsts : st.key === "core1" ? typicalFirsts : null;
    const shown = st.timeline.filter((b) => b[0] <= sec);
    return {
      key: st.key,
      label: label(st),
      buyers: firsts ? firsts.filter((t) => t <= sec).length : null,
      buys: shown.length,
      sub: shown.filter((b) => b[1] !== null && b[1] < SUB_CENT_USD).length,
    };
  });
  const upTo = r.touched ? r.clock : null;
  const playLabel = r.playing ? "Pause" : r.touched && r.clock < REPLAY_END_S ? "Resume" : "Play the first minute";
  return (
    <div>
      <div className={x.replay} role="group" aria-label="Replay the first minute">
        {r.reduced ? (
          <>
            <button
              type="button"
              className={x.replayBtn}
              onClick={() => r.step(-1)}
              disabled={r.clock <= 0}
              aria-label={`Step back ${STEP_S} seconds`}
            >
              Step back
            </button>
            <button
              type="button"
              className={x.replayBtn}
              onClick={() => r.step(1)}
              disabled={r.clock >= REPLAY_END_S}
              aria-label={`Step forward ${STEP_S} seconds`}
            >
              Step forward
            </button>
          </>
        ) : (
          <button type="button" className={x.replayBtn} onClick={r.playing ? r.pause : r.play}>
            <PlayIcon playing={r.playing} />
            {playLabel}
          </button>
        )}
        <input
          type="range"
          className={x.range}
          min={0}
          max={REPLAY_END_S}
          step={1}
          value={sec}
          onChange={(e) => r.seek(Number(e.target.value))}
          aria-label="Launch second shown"
          aria-valuetext={`second ${sec} of ${REPLAY_END_S}`}
        />
        <span className={`${x.clock} ${x.num}`} aria-hidden="true">
          {sec} s
        </span>
      </div>
      <p className={x.counts} aria-live={r.playing ? "off" : "polite"}>
        <span className={x.srOnly}>By second {sec}: </span>
        {counts.map((c) => (
          <span key={c.key}>
            {c.label}:{" "}
            {c.buyers !== null ? (
              <>
                <strong className={x.num}>{intText(c.buyers)}</strong> {c.buyers === 1 ? "buyer" : "buyers"}
              </>
            ) : (
              <>
                <strong className={x.num}>{intText(c.buys)}</strong> {c.buys === 1 ? "buy" : "buys"}
              </>
            )}
            , <strong className={x.num}>{intText(c.sub)}</strong> {c.sub === 1 ? "buy" : "buys"} under $0.01
          </span>
        ))}
      </p>
      <Timeline strips={strips} upTo={upTo} />
    </div>
  );
}
