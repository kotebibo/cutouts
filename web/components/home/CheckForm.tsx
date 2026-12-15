"use client";

// Home's one control: a large address box with "Check", then "Or try one:" three saved examples and "Surprise me"
// (a dataset token whose first minute was read from the chain, lookup_random.json). Every path opens /token/<address>/.

import { useId, useState, type FormEvent } from "react";
import { isAddress } from "@/components/lookup/static";
import { RANDOM } from "@/components/lookup/useLookup";
import { tokenHref } from "@/lib/copy";
import type { HomeExample } from "@/lib/homeData";
import s from "./home.module.css";

const go = (a: string) => window.location.assign(tokenHref(a));

/** examples: the saved examples, read at build time (lib/homeData.ts), so the buttons are in the static HTML. */
export default function CheckForm({ autoFocus = false, examples }: { autoFocus?: boolean; examples: HomeExample[] }) {
  const id = useId();
  const errId = useId();
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [random, setRandom] = useState<string[] | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = value.trim();
    if (!a) return setErr("Paste a Solana token address.");
    if (!isAddress(a)) return setErr("That is not a Solana address (base58, 32 to 44 characters).");
    setErr(null);
    go(a);
  };
  // the random list (lookup_random.json) is fetched when "Surprise me" is first pressed, so the button works from first paint
  const surprise = async () => {
    let list = random;
    if (!list) {
      const d = await fetch(RANDOM)
        .then((r) => (r.ok ? (r.json() as Promise<{ tokens?: string[] }>) : null))
        .catch(() => null);
      list = d && Array.isArray(d.tokens) && d.tokens.length ? d.tokens : null;
      setRandom(list);
      if (!list) return setErr("The list of tokens to pick from could not be loaded. Try again.");
    }
    const skip = new Set(examples.map((x) => x.token));
    const pool = list.filter((t) => !skip.has(t));
    const t = pool[Math.floor(Math.random() * pool.length)];
    if (t) go(t);
  };

  return (
    <div className={s.check}>
      <form className={s.form} onSubmit={submit} noValidate>
        <label htmlFor={id} className={s.srOnly}>
          Solana token address
        </label>
        <input
          id={id}
          className={s.input}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder="Paste a token address"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? errId : undefined}
        />
        <button type="submit" className={`btn btn-amber ${s.submit}`}>
          Check
        </button>
      </form>
      {err && (
        <p id={errId} className={s.err} role="alert">
          {err}
        </p>
      )}
      <div className={s.tries} role="group" aria-label="Examples">
        <span className={s.triesLabel}>Or try one:</span>
        {examples.map((e) => (
          <a key={e.token} className={s.try} href={tokenHref(e.token)} data-name="">
            {e.name}
          </a>
        ))}
        <button type="button" className={s.try} onClick={surprise}>
          Surprise me
        </button>
      </div>
    </div>
  );
}
