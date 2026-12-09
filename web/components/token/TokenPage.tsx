"use client";

// /token/<address>/: the address comes from the built page (the three examples are prebuilt) or, for any other address,
// from the URL (the host serves the /token/_/ shell for every /token/<address>/; web/public/vercel.json, scripts/serve.mjs).

import { useSyncExternalStore } from "react";
import { useTokenLookup } from "@/components/lookup/useLookup";
import TokenResult from "./TokenResult";
import s from "./token.module.css";

const noop = () => () => {};
const fromPath = () => {
  const m = window.location.pathname.match(/\/token\/([^/]+)/);
  return m ? decodeURIComponent(m[1]) : "";
};

export default function TokenPage({ built }: { built: string }) {
  const pathAddr = useSyncExternalStore(noop, fromPath, () => null);
  const address = built !== "_" ? built : pathAddr === "_" ? "" : pathAddr;
  const { state, core1, retry } = useTokenLookup(address);

  if (address === "") {
    return (
      <div className={`panel ${s.message}`}>
        <h1 className={s.verdict}>Paste a token on the home page.</h1>
        <a className="btn btn-amber" href="/">
          Check a token
        </a>
      </div>
    );
  }
  if (state.kind === "loading" || address === null) {
    return (
      <div className={s.loading} aria-busy="true" aria-live="polite">
        <div className={s.skelName} />
        <p className={s.loadingText}>Reading the first minute…</p>
        <div className={s.skelNums}>
          <div />
          <div />
          <div />
        </div>
        <div className="chart-skel" />
      </div>
    );
  }
  if (state.kind === "error") {
    return (
      <div className={`panel ${s.message}`} role="alert">
        <h1 className={s.verdict}>No answer for this token.</h1>
        <p>{state.message}</p>
        <div className={s.messageActions}>
          {state.retry && (
            <button type="button" className="btn btn-quiet" onClick={retry}>
              Try again
            </button>
          )}
          <a className="btn btn-amber" href="/">
            Check another token
          </a>
        </div>
      </div>
    );
  }
  return <TokenResult r={state.result} core1={core1} />;
}
