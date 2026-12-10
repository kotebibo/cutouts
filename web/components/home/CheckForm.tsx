"use client";

// Home's one control: a large address box with "Check", then "Or try one:" three saved examples and "Surprise me"
// (a dataset token whose first minute was read from the chain, lookup_random.json). Every path opens /token/<address>/.

import { useId, useState, type FormEvent } from "react";
import { isAddress } from "@/components/lookup/static";
import { useExamples } from "@/components/lookup/useLookup";
import { tokenHref } from "@/lib/copy";
import { decodeEntities } from "@/lib/format";
import s from "./home.module.css";

const go = (a: string) => window.location.assign(tokenHref(a));

export default function CheckForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const id = useId();
  const errId = useId();
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { examples, random } = useExamples();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = value.trim();
    if (!a) return setErr("Paste a Solana token address.");
    if (!isAddress(a)) return setErr("That is not a Solana address (base58, 32 to 44 characters).");
    setErr(null);
    go(a);
  };
  const surprise = () => {
    if (!random) return;
    const skip = new Set(examples?.examples.map((x) => x.token) ?? []);
    const pool = random.filter((t) => !skip.has(t));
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
        {examples?.examples.slice(0, 3).map((e) => (
          <a key={e.token} className={s.try} href={tokenHref(e.token)} data-name="">
            {decodeEntities(e.name || e.symbol || "Example")}
          </a>
        ))}
        <button type="button" className={s.try} onClick={surprise} disabled={!random}>
          Surprise me
        </button>
      </div>
    </div>
  );
}
