"use client";

// The wallet page (/wallet/?address=<address>): for any Solana address, how many dataset tokens list it in their saved
// top-trader or top-holder lists, its wallet pools (confirmed groups), and its first-minute buys among the launches read
// from the chain. Static files only (web/public/data/wallet_static/, analysis/wallet_index.py), so it works on any host.
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { fact } from "@/lib/facts";
import { checkPage, isAddress, loadWallet, mapCore, solscanAccount, type WalletRecord } from "./evidence";
import { Int, Money, intText } from "./fmt";
import s from "./lookup.module.css";
import x from "./extras.module.css";

type View =
  | { kind: "idle" }
  | { kind: "loading"; address: string }
  | { kind: "done"; address: string; rec: WalletRecord }
  | { kind: "error"; address: string };

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

type FoundWallet = Extract<WalletRecord, { found: true }>;

/**
 * The wallet's launch count over every read launch (any group, with or without the badge): wallet_pools.csv
 * launches_seen_any, the same on each of the wallet's pool rows, so it is said once, not per pool.
 */
function WalletLaunchTotal({ rec }: { rec: FoundWallet }) {
  const n = rec.pools.find((p) => p.launchesSeenAny !== null)?.launchesSeenAny ?? rec.launchBuys.length;
  if (!n) {
    return (
      <p className={x.dim}>
        Not seen buying in the first minute of any read launch (only a sample of launches was read).
      </p>
    );
  }
  return (
    <p className={x.lead}>
      In all, this wallet was a first-minute buyer of <Int v={n} /> read {n === 1 ? "launch" : "launches"}, in any group
      (listed below).
    </p>
  );
}

function Result({ address, rec }: { address: string; rec: WalletRecord }) {
  return (
    <article className={s.card} aria-labelledby="wl-title">
      <header className={s.cardHead}>
        <div className={s.headMain}>
          <h2 id="wl-title" className={s.cardTitle}>
            Wallet
          </h2>
          <div className={s.addrRow}>
            <code className={s.addr}>{address}</code>
          </div>
        </div>
        <div className={s.chips}>
          <a className={s.chip} href={solscanAccount(address)} target="_blank" rel="noopener noreferrer">
            On Solscan<span className={x.srOnly}> (opens in a new tab)</span>
          </a>
        </div>
      </header>
      {!rec.found ? (
        <section className={x.section}>
          <p className={x.lead}>
            <strong>Not among the saved wallets</strong>: this wallet is on fewer than {intText(rec.minK)} dataset tokens, or not in
            the saved lists. The site ships the wallets that {intText(rec.minK)} or more of the {fact("dataset_tokens")} tokens list
            among their saved top traders or holders, every regular of a confirmed group, and every first-minute buyer of a launch
            read from the chain.
          </p>
        </section>
      ) : (
        <>
          <section className={x.section} aria-labelledby="wl-tokens">
            <div className={x.lineHead}>
              <h3 id="wl-tokens">Dataset tokens that list it</h3>
              <span className={x.source}>Saved top-trader and top-holder lists (CoinGecko)</span>
            </div>
            {rec.k > 0 ? (
              <p className={s.big}>
                <Int v={rec.k} /> <span className={s.of}>of the {fact("dataset_tokens")} tokens</span>
              </p>
            ) : (
              <p>Not in any saved top-trader or top-holder list; it is here as a first-minute buyer of a read launch.</p>
            )}
            {rec.label && (
              <p className={x.lead}>
                CoinGecko labels this address: <span data-name="">{rec.label}</span>.
              </p>
            )}
          </section>
          <section className={x.section} aria-labelledby="wl-pools">
            <div className={x.lineHead}>
              <h3 id="wl-pools">Regular of</h3>
              <span className={x.source}>Linking wallets of confirmed groups</span>
            </div>
            {rec.pools.length === 0 ? (
              <p className={x.dim}>Not a regular of any confirmed group.</p>
            ) : (
              <>
                <ul className={x.lead}>
                  {rec.pools.map((p) => {
                    // per pool: launches of this group only (the wallet's rows below; equal to wallet_pools.csv
                    // launches_seen_this_core). The count over every read launch is the wallet's, said once below.
                    const inCore = rec.launchBuys.filter((b) => b.core === p.core).length;
                    return (
                      <li key={p.core}>
                        A regular of <a href={mapCore(p.core)}>group {p.core}</a>
                        {p.poolSize ? (
                          <>
                            {" "}
                            (one of its{" "}
                            <span data-fig="pool_wallets" data-core={p.core}>
                              <Int v={p.poolSize} />
                            </span>{" "}
                            regulars)
                          </>
                        ) : null}
                        : listed on <Int v={p.coreTokensListed} /> of the group&apos;s tokens;{" "}
                        {inCore > 0 ? (
                          <>
                            a first-minute buyer of <Int v={inCore} /> of the group&apos;s read{" "}
                            {inCore === 1 ? "launch" : "launches"}.
                          </>
                        ) : (
                          "not seen in the first minute of the group's read launches."
                        )}
                      </li>
                    );
                  })}
                </ul>
                <WalletLaunchTotal rec={rec} />
              </>
            )}
          </section>
          <section className={x.section} aria-labelledby="wl-buys">
            <div className={x.lineHead}>
              <h3 id="wl-buys">First-minute buys in read launches</h3>
              <span className={x.source}>Launches read from the Solana chain</span>
            </div>
            {rec.launchBuys.length === 0 ? (
              <p className={x.dim}>No first-minute buy in the launches read from the chain.</p>
            ) : (
              <div className={x.tableWrap}>
                <table className={x.table}>
                  <caption className={x.srOnly}>First-minute buys of this wallet in launches read from the chain</caption>
                  <thead>
                    <tr>
                      <th scope="col">Token</th>
                      <th scope="col">Group</th>
                      <th scope="col" className={x.right}>
                        First buy
                      </th>
                      <th scope="col" className={x.right}>
                        Buys
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rec.launchBuys.map((b) => (
                      <tr key={b.token}>
                        <th scope="row">
                          <a href={checkPage(b.token)} title={`Check ${b.token}`}>
                            {b.name ? <span data-name="">{b.name}</span> : <span className={x.mono}>{short(b.token)}</span>}
                          </a>
                          {b.symbol && b.name && (
                            <span className={x.dim} data-name="">
                              {" "}
                              {b.symbol}
                            </span>
                          )}
                        </th>
                        <td>
                          <a href={mapCore(b.core)}>group {b.core}</a>
                        </td>
                        <td className={x.right}>
                          <span className={x.num}>{b.firstS} s</span> · <Money v={b.firstUsd} />
                        </td>
                        <td className={x.right}>
                          <Int v={b.buys} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
      <footer className={s.cardFoot}>
        <p>
          <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
            {ATTRIBUTION}
          </a>{" "}
          (top-trader and top-holder lists, SOL price). Describes what was observed, not who controls a wallet.
        </p>
      </footer>
    </article>
  );
}

/** Address form plus the saved history of the wallet in ?address=. */
export default function WalletView() {
  const inputId = useId();
  const errId = useId();
  const [input, setInput] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: "idle" });
  const seq = useRef(0);
  const autoRan = useRef(false);

  const run = useCallback(async (raw: string, push = true) => {
    const a = raw.trim();
    setFieldError(null);
    if (!a) {
      setFieldError("Paste a Solana wallet address.");
      return;
    }
    if (!isAddress(a)) {
      setFieldError("This is not a Solana address: base58, 32 to 44 characters.");
      return;
    }
    if (push) window.history.replaceState(null, "", `${window.location.pathname}?address=${encodeURIComponent(a)}`);
    const n = ++seq.current;
    setView({ kind: "loading", address: a });
    const rec = await loadWallet(a);
    if (n !== seq.current) return;
    setView(rec === "failed" ? { kind: "error", address: a } : { kind: "done", address: a, rec });
  }, []);

  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const a = new URLSearchParams(window.location.search).get("address");
    if (a) {
      // the query string exists only in the browser (the page is prerendered without it), so it is read after hydration
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInput(a);
      void run(a, false);
    }
  }, [run]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(input);
  };

  return (
    <div className={s.box}>
      <form className={s.form} onSubmit={onSubmit} noValidate>
        <label htmlFor={inputId} className={s.label}>
          Wallet address
        </label>
        <div className={s.inputRow}>
          <input
            id={inputId}
            className={s.input}
            type="text"
            name="address"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Paste a Solana wallet address"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? errId : undefined}
          />
          <button type="submit" className={s.submit} disabled={view.kind === "loading"}>
            {view.kind === "loading" ? "Reading…" : "Look up"}
          </button>
        </div>
        {fieldError && (
          <p id={errId} className={s.fieldError} role="alert">
            {fieldError}
          </p>
        )}
      </form>
      <div aria-live="polite" aria-busy={view.kind === "loading"}>
        {view.kind === "loading" && (
          <div className={s.skeleton}>
            <div className={s.skLine} />
            <div className={s.skLine} />
            <div className={s.skBlock} />
          </div>
        )}
        {view.kind === "error" && (
          <div className={`${s.message} ${s.messageError}`} role="alert">
            <p>The saved wallet files could not be loaded.</p>
            <div>
              <button type="button" className={s.retry} onClick={() => void run(view.address, false)}>
                Try again
              </button>
            </div>
          </div>
        )}
        {view.kind === "done" && <Result address={view.address} rec={view.rec} />}
      </div>
    </div>
  );
}
