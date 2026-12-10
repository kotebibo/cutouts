"use client";

// One token's answer, for the result page (app/token/[address]): the saved example when the token is one of the three,
// else the live route (local server or the hosted function) when there is one, else the saved snapshot (lookup_static).
// Same order and rules as LookupBox's run(); the card's own figures are unchanged.

import { useCallback, useEffect, useRef, useState } from "react";
import { CORE1_LAUNCHES, type Core1Launches } from "./Core1Range";
import { isAddress, staticLookup } from "./static";
import type { ExamplesFile, LookupError, LookupResult, RandomFile } from "./types";
import { fact } from "@/lib/facts";
import { PULL_DATE_TEXT } from "@/lib/rules";

const ROUTE = "/api/lookup";
const STATUS_ROUTE = "/api/lookup/status.json";
export const EXAMPLES = "/data/lookup_examples.json";
export const RANDOM = "/data/lookup_random.json";
const CLIENT_TIMEOUT_MS = 45_000;
export const STATIC_MISSING = "This token is not in the dataset, and this copy of the site has no live read for other tokens.";
export const STATIC_STATUS = `This copy of the site answers the ${fact("dataset_tokens")} tokens in the dataset from the snapshot of ${PULL_DATE_TEXT}.`;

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

/** The examples file and the random list (Home's "Or try one" and "Surprise me"). */
export function useExamples() {
  const [examples, setExamples] = useState<ExamplesFile | null>(null);
  const [random, setRandom] = useState<string[] | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch(EXAMPLES, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<ExamplesFile>) : null))
      .then((d) => setExamples(d && Array.isArray(d.examples) ? d : null))
      .catch(() => undefined);
    fetch(RANDOM, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<RandomFile>) : null))
      .then((d) => setRandom(d && Array.isArray(d.tokens) && d.tokens.length ? d.tokens : null))
      .catch(() => undefined);
    return () => ctl.abort();
  }, []);
  return { examples, random };
}

export type TokenState =
  | { kind: "loading"; started: number }
  | { kind: "result"; result: LookupResult; snapshot: boolean }
  | { kind: "error"; message: string; retry: boolean };

/** The answer for one address (null while the address is not known yet). */
export function useTokenLookup(address: string | null) {
  const [state, setState] = useState<TokenState>({ kind: "loading", started: 0 });
  const [core1, setCore1] = useState<Core1Launches | null>(null);
  const [attempt, setAttempt] = useState(0);
  const ref = useRef<AbortController | null>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetch(CORE1_LAUNCHES, { signal: ctl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Core1Launches>) : null))
      .then((d) => setCore1(d && Array.isArray(d.tokens) && d.tokens.length ? d : null))
      .catch(() => undefined);
    return () => ctl.abort();
  }, []);

  useEffect(() => {
    if (address === null) return;
    ref.current?.abort();
    const ctl = new AbortController();
    ref.current = ctl;
    const timer = window.setTimeout(() => ctl.abort(), CLIENT_TIMEOUT_MS);
    const set = (s: TokenState) => {
      if (ref.current === ctl) setState(s);
    };
    (async () => {
      if (!isAddress(address)) {
        set({ kind: "error", message: "This is not a Solana address: base58, 32 to 44 characters.", retry: false });
        return;
      }
      set({ kind: "loading", started: Date.now() });
      try {
        const ex = await fetch(EXAMPLES, { signal: ctl.signal })
          .then((r) => (r.ok ? (r.json() as Promise<ExamplesFile>) : null))
          .catch(() => null);
        const e = ex?.examples.find((x) => x.token === address);
        if (e) {
          set({ kind: "result", result: { ...e.result, origin: "example" }, snapshot: true });
          return;
        }
        // a dataset token whose first minute is saved: the saved answer at once (no live read; "Surprise me" lands here)
        const st = await staticLookup(address);
        if (st && st.first_minute.status === "ok") {
          set({ kind: "result", result: st, snapshot: true });
          return;
        }
        const status = await callRoute(null, ctl.signal);
        const live = status.route && (status.body as { live?: unknown } | null)?.live === true;
        if (live) {
          const r = await callRoute(address, ctl.signal);
          if (r.route && r.body) {
            if (r.body.ok) set({ kind: "result", result: { ...r.body, origin: "live" }, snapshot: false });
            else set({ kind: "error", message: r.body.message || "The lookup failed.", retry: r.status === 429 || r.status >= 500 });
            return;
          }
        }
        if (st) set({ kind: "result", result: st, snapshot: true });
        else set({ kind: "error", message: STATIC_MISSING, retry: false });
      } catch {
        set({ kind: "error", message: "The lookup took too long and was stopped. Try again in a minute.", retry: true });
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => {
      window.clearTimeout(timer);
      ctl.abort();
    };
  }, [address, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { state, core1, retry };
}
