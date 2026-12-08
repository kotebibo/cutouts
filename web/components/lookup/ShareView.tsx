"use client";

// The share page's image (web/app/share/[token]/): draws an example's share image from web/public/data/lookup_examples.json.
// scripts/og-images.mjs calls window.__cutoutsShareImage() and window.__cutoutsSiteImage() on this page to write the
// static og images (web/public/og/), so the og image and the copied image are the same drawing.
import { useEffect, useRef, useState } from "react";
import { fact } from "@/lib/facts";
import { SITE_NAME } from "@/lib/dataset";
import { checkPage } from "./evidence";
import { maskedName, shareData } from "./ShareCard";
import { canvasBlob, drawShareImage, drawSiteImage } from "./shareImage";
import type { ExamplesFile } from "./types";
import x from "./extras.module.css";
import s from "./lookup.module.css";

declare global {
  interface Window {
    __cutoutsShareImage?: () => string | null;
    __cutoutsSiteImage?: () => string;
  }
}

export const SITE_IMAGE_TEXT = {
  title: SITE_NAME,
  lede: "Who bought in a Solana token's first minute, and whether those wallets turn up together across launches.",
  sub: `A map of ${fact("dataset_tokens")} Solana tokens placed by shared wallets, and a check for any token.`,
};

export default function ShareView({ token }: { token: string }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<{ url: string } | { error: string } | null>(null);
  useEffect(() => {
    let cancelled = false;
    let made: string | null = null;
    window.__cutoutsSiteImage = () => {
      const c = document.createElement("canvas");
      drawSiteImage(c, SITE_IMAGE_TEXT);
      return c.toDataURL("image/png");
    };
    fetch("/data/lookup_examples.json")
      .then((r) => (r.ok ? (r.json() as Promise<ExamplesFile>) : null))
      .then(async (d) => {
        const e = d?.examples.find((x) => x.token === token);
        if (!e) throw new Error("This example is not in the saved examples.");
        const r = { ...e.result, origin: "example" as const };
        const data = shareData(r, await maskedName(r));
        if (!data) throw new Error("This example's first minute was not read.");
        const c = document.createElement("canvas");
        drawShareImage(c, data);
        canvas.current = c;
        window.__cutoutsShareImage = () => canvas.current?.toDataURL("image/png") ?? null;
        made = URL.createObjectURL(await canvasBlob(c));
        if (!cancelled) setState({ url: made });
      })
      .catch((err: Error) => !cancelled && setState({ error: err.message || "The image could not be made." }));
    return () => {
      cancelled = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [token]);
  return (
    <div>
      {state === null && <div className={x.skRow} style={{ height: 200 }} />}
      {state && "error" in state && (
        <div className={`${s.message} ${s.messageError}`} role="alert">
          <p>{state.error}</p>
        </div>
      )}
      {state && "url" in state && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={x.preview}
          data-og=""
          src={state.url}
          width={1200}
          height={675}
          alt="Share image: the token's name, its first-minute buyers, pool wallets among them, the share of buys under one dollar, and the first minute as dots."
        />
      )}
      <p>
        <a href={checkPage(token)}>Open the full check</a> for the evidence behind each number.
      </p>
    </div>
  );
}
