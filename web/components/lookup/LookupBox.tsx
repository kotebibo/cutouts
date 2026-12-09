"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import LookupCard from "./LookupCard";
import ExamplePreview from "./ExamplePreview";
import { CORE1_LAUNCHES, type Core1Launches } from "./Core1Range";
import { isAddress, staticLookup } from "./static";
import type { ExampleToken, ExamplesFile, LookupError, LookupResult, RandomFile } from "./types";
import { fact } from "@/lib/facts";
import { decodeEntities } from "@/lib/format";
import { PULL_DATE_TEXT } from "@/lib/rules";
import s from "./lookup.module.css";

// Token lookup box: address input, three precomputed example chips, and the result card.
// Live answers come from GET /api/lookup (web/scripts/serve.mjs, local server only). When that route is missing (the
// static site on a plain host), dataset tokens are answered from web/public/data/lookup_static/ (./static.ts).

const ROUTE = "/api/lookup";
// The local server answers this path itself with {ok: true, live: true}. The export also ships public/api/lookup/status.json
// ({live: false}), so a static host answers it too, without a 404 in every visitor's console.
const STATUS_ROUTE = "/api/lookup/status.json";
const EXAMPLES = "/data/lookup_examples.json";
// dataset tokens whose first minute was read from the chain, with at least one buyer other than the creator
// (analysis/lookup_index.py), so every pick shows a first minute
const RANDOM = "/data/lookup_random.json";
const RANDOM_NOTE = "Random pick: a dataset token whose first minute was read from the chain.";
const CLIENT_TIMEOUT_MS = 45_000;
// Visitors of a static copy (no live route) read these; how to run the live route is in the README and /lookup/.
const STATIC_STATUS = `This copy of the site answers the ${fact("dataset_tokens")} tokens in the dataset from the snapshot of ${PULL_DATE_TEXT}; it has no live read for other tokens.`;
const STATIC_NOTICE = `Answered from the saved snapshot of ${PULL_DATE_TEXT}: this copy of the site has no live read.`;
const STATIC_MISSING = "This token is not in the dataset, and this copy of the site has no live read for other tokens.";

type Live = "checking" | "available" | "missing";
type View =
  | { kind: "idle" }
  | { kind: "loading"; token: string; started: number }
  | { kind: "result"; result: LookupResult; notice?: string }
  | { kind: "error"; message: string; retryToken?: string; mapHint?: boolean };

type RouteReply = { route: boolean; status: number; body: LookupResult | LookupError | null };

async function callRoute(token: string | null, signal: AbortSignal): Promise<RouteReply> {
  let res: Response;
  try {
    res = await fetch(token ? `${ROUTE}?token=${encodeURIComponent(token)}` : STATUS_ROUTE, {
      signal,
      cache: "no-store",
      headers: { accept: "application/json" },
    });
  } catch (e) {
    if (signal.aborted) throw e;
    return { route: false, status: 0, body: null };
  }
  const ct = res.headers.get("content-type") ?? "";
  if (res.status === 404 || !ct.includes("application/json")) return { route: false, status: res.status, body: null };
  try {
    const body = (await res.json()) as LookupResult | LookupError;
    if (!body || typeof body !== "object" || !("ok" in body)) return { route: false, status: res.status, body: null };
    return { route: true, status: res.status, body };
  } catch {
    return { route: false, status: res.status, body: null };
  }
}

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

/** Chip text for an example: its name (or symbol) as the map ships it, else a plain stand-in. */
function chipName(e: ExampleToken): string {
  const n = e.name || e.symbol;
  if (n) return decodeEntities(n);
  return e.name_masked ? "Name hidden" : short(e.token);
}

/**
 * Paste any Solana token address and see what was observed: first-minute buyers and regulars, top lists, the name,
 * sellable liquidity and the last trading day. `compact` (for the landing) tightens spacing and leaves the URL alone.
 * `previewSlot` (the landing): an element elsewhere on the page that shows the first example's summary while no result
 * is open, so a visitor sees a result before any click; its button opens the full card.
 * `resultSlot` (the landing): where the answer opens (full width under the hero) instead of under the form; the page
 * scrolls to it. On the landing the check also answers the `cutouts:check` event (a click on a helicorder row).
 */
export const CHECK_EVENT = "cutouts:check";

export default function LookupBox({
  compact = false,
  previewSlot = null,
  resultSlot = null,
}: {
  compact?: boolean;
  previewSlot?: HTMLElement | null;
  resultSlot?: HTMLElement | null;
}) {
  const inputId = useId();
  const errId = useId();
  const [input, setInput] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [live, setLive] = useState<Live>("checking");
  const [examples, setExamples] = useState<ExamplesFile | null>(null);
  const [examplesDone, setExamplesDone] = useState(false);
  const [randomList, setRandomList] = useState<string[] | null>(null);
  const [core1, setCore1] = useState<Core1Launches | null>(null);
  const [view, setView] = useState<View>({ kind: "idle" });
  // seconds since the running lookup started (tagged with its start time, so a new lookup starts from 0)
  const [elapsed, setElapsed] = useState({ started: 0, s: 0 });
  const abortRef = useRef<AbortController | null>(null);
  const firstChipRef = useRef<HTMLButtonElement | null>(null);
  const liveRef = useRef<Live>("checking");
  const autoRan = useRef(false);

  const setLiveBoth = (v: Live) => {
    liveRef.current = v;
    setLive(v);
  };

  useEffect(() => {
    const ctl = new AbortController();
    callRoute(null, ctl.signal)
      .then((r) => setLiveBoth(r.route && (r.body as { live?: unknown } | null)?.live === true ? "available" : "missing"))
      .catch(() => undefined);
    fetch(EXAMPLES, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<ExamplesFile>) : null))
      .then((d) => setExamples(d && Array.isArray(d.examples) ? d : null))
      .catch(() => undefined)
      .finally(() => setExamplesDone(true));
    fetch(CORE1_LAUNCHES, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Core1Launches>) : null))
      .then((d) => setCore1(d && Array.isArray(d.tokens) && d.tokens.length ? d : null))
      .catch(() => undefined);
    fetch(RANDOM, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<RandomFile>) : null))
      .then((d) => setRandomList(d && Array.isArray(d.tokens) && d.tokens.length ? d.tokens : null))
      .catch(() => undefined);
    return () => ctl.abort();
  }, []);

  // elapsed-seconds counter while a live read runs
  const startedAt = view.kind === "loading" ? view.started : null;
  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => setElapsed({ started: startedAt, s: Math.floor((Date.now() - startedAt) / 1000) }), 1000);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const run = useCallback(
    async (raw: string, note?: string) => {
      const a = raw.trim();
      setFieldError(null);
      if (!a) {
        setFieldError("Paste a Solana token address.");
        return;
      }
      if (!isAddress(a)) {
        setFieldError("This is not a Solana address: base58, 32 to 44 characters.");
        return;
      }
      if (!compact && typeof window !== "undefined") {
        window.history.replaceState(null, "", `${window.location.pathname}?token=${encodeURIComponent(a)}`);
      }
      const ex = examples?.examples.find((e) => e.token === a);
      if (ex) {
        abortRef.current?.abort();
        setView({ kind: "result", result: { ...ex.result, origin: "example" }, notice: note });
        return;
      }
      abortRef.current?.abort();
      const ctl = new AbortController();
      abortRef.current = ctl;
      const timer = window.setTimeout(() => ctl.abort(), CLIENT_TIMEOUT_MS);
      setView({ kind: "loading", token: a, started: Date.now() });
      try {
        const r: RouteReply =
          liveRef.current === "missing" ? { route: false, status: 0, body: null } : await callRoute(a, ctl.signal);
        if (abortRef.current !== ctl) return;
        if (r.route && r.body) {
          setLiveBoth("available");
          if (r.body.ok) setView({ kind: "result", result: { ...r.body, origin: "live" }, notice: note });
          else
            setView({
              kind: "error",
              message: r.body.message || "The lookup failed.",
              retryToken: r.status === 429 || r.status >= 500 ? a : undefined,
            });
          return;
        }
        setLiveBoth("missing");
        const st = await staticLookup(a);
        if (abortRef.current !== ctl) return;
        if (st) setView({ kind: "result", result: st, notice: note ? `${note} ${STATIC_NOTICE}` : STATIC_NOTICE });
        else
          setView({ kind: "error", message: STATIC_MISSING, mapHint: true });
      } catch {
        if (abortRef.current !== ctl) return; // replaced by a newer lookup
        setView({ kind: "error", message: "The lookup took too long and was stopped. Try again in a minute.", retryToken: a });
      } finally {
        window.clearTimeout(timer);
      }
    },
    [examples, compact],
  );

  // /lookup?token=<address> opens that lookup (full page only; the landing's hash belongs to the map)
  useEffect(() => {
    if (compact || autoRan.current || !examplesDone) return;
    autoRan.current = true;
    const t = new URLSearchParams(window.location.search).get("token");
    if (t) {
      // the query string exists only in the browser (the page is prerendered without it), so it is read after hydration
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInput(t);
      void run(t);
    }
  }, [compact, examplesDone, run]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // landing: a helicorder row asks for its token
  useEffect(() => {
    if (!compact) return;
    const onCheck = (e: Event) => {
      const t = (e as CustomEvent<string>).detail;
      if (typeof t !== "string") return;
      setInput(t);
      void run(t);
    };
    window.addEventListener(CHECK_EVENT, onCheck);
    return () => window.removeEventListener(CHECK_EVENT, onCheck);
  }, [compact, run]);

  // landing: bring the answer into view when it opens below the fold (a lookup started, or its result arrived)
  const viewKey = view.kind === "result" ? `r:${view.result.token}` : view.kind === "loading" ? `l:${view.token}` : view.kind;
  useEffect(() => {
    if (!resultSlot || view.kind === "idle") return;
    const top = resultSlot.getBoundingClientRect().top;
    if (top > window.innerHeight * 0.72 || top < 0) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      resultSlot.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey, resultSlot]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(input);
  };

  const loading = view.kind === "loading";
  const activeToken = view.kind === "result" ? view.result.token : null;
  const typical = examples?.core1_typical ?? null;

  return (
    <div className={`${s.box} ${compact ? s.compact : ""}`}>
      <form className={s.form} onSubmit={onSubmit} noValidate>
        <label htmlFor={inputId} className={s.label}>
          Token address
        </label>
        <div className={s.inputRow}>
          <input
            id={inputId}
            className={s.input}
            type="text"
            name="token"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Paste a Solana token (mint) address"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? errId : undefined}
          />
          <button type="submit" className={s.submit} disabled={loading}>
            {loading ? "Reading…" : "Look up"}
          </button>
        </div>
        {fieldError && (
          <p id={errId} className={s.fieldError} role="alert">
            {fieldError}
          </p>
        )}
        <p className={s.status}>
          {live === "checking" && "Checking for the live lookup…"}
          {live === "available" &&
            "Live lookup is on: any token is read from the Solana chain and CoinGecko."}
          {live === "missing" && STATIC_STATUS}
        </p>
      </form>

      {examples && examples.examples.length > 0 && (
        <div className={s.examples} role="group" aria-label="Example tokens">
          <span className={s.exampleLabel}>Examples:</span>
          {examples.examples.map((e, i) => (
            <button
              key={e.token}
              ref={i === 0 ? firstChipRef : undefined}
              type="button"
              className={s.exampleChip}
              aria-pressed={activeToken === e.token}
              title={`${chipName(e)} · ${e.token}`}
              onClick={() => {
                setInput(e.token);
                void run(e.token);
              }}
            >
              <span className={s.exampleName} data-name="">
                {chipName(e)}
              </span>
              <span className={s.exampleTag}>{e.tag ?? e.label}</span>
            </button>
          ))}
        </div>
      )}
      {randomList && (
        <div className={s.randomRow}>
          <button
            type="button"
            className={s.randomBtn}
            disabled={loading}
            onClick={() => {
              const skip = new Set([activeToken, ...(examples?.examples.map((e) => e.token) ?? [])]);
              const others = randomList.filter((t) => !skip.has(t));
              const t = others[Math.floor(Math.random() * others.length)];
              if (!t) return;
              setInput(t);
              void run(t, RANDOM_NOTE);
            }}
          >
            Try a random token read from the chain
          </button>
          <span className={s.randomNote}>
            Picks a dataset token whose first minute was read from the chain and had buyers besides the creator, other than
            the examples.
          </span>
        </div>
      )}
      {previewSlot && view.kind === "idle" && examples?.examples[0] &&
        createPortal(
          <ExamplePreview
            ex={examples.examples[0]}
            name={chipName(examples.examples[0])}
            core1={core1}
            onOpen={() => {
              const t = examples.examples[0].token;
              // the preview goes away with its button: keyboard focus moves to the example's chip, next to the card
              firstChipRef.current?.focus({ preventScroll: true });
              setInput(t);
              void run(t);
            }}
          />,
          previewSlot,
        )}

      {(() => {
        const answer = (
      <div aria-live="polite" aria-busy={loading} className={resultSlot ? s.answer : undefined}>
        {view.kind === "loading" && (
          <div className={s.skeleton}>
            <p>
              Reading the first minute from the Solana chain…{" "}
              <span className={s.num}>{elapsed.started === view.started ? elapsed.s : 0} s</span>
            </p>
            <p className={s.status}>A live read takes up to about 15 seconds.</p>
            <div className={s.skLine} />
            <div className={s.skLine} />
            <div className={s.skBlock} />
          </div>
        )}
        {view.kind === "error" && (
          <div className={`${s.message} ${s.messageError}`} role="alert">
            <p>{view.message}</p>
            {view.mapHint && (
              <p>
                Tokens in the dataset can also be found with the search on the <a href="/">map</a>.
              </p>
            )}
            {view.retryToken && (
              <div>
                <button type="button" className={s.retry} onClick={() => void run(view.retryToken ?? "")}>
                  Try again
                </button>
              </div>
            )}
          </div>
        )}
        {view.kind === "result" && (
          <div className={s.form}>
            {view.notice && <p className={s.notice}>{view.notice}</p>}
            <LookupCard result={view.result} typical={typical} core1={core1} />
          </div>
        )}
      </div>
        );
        return resultSlot ? createPortal(answer, resultSlot) : answer;
      })()}
    </div>
  );
}
