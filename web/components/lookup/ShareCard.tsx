"use client";

// X4 on the token card: a share image (1200 x 675, ./shareImage.ts) with the masked name, the three headline numbers
// and the timeline strip. "Copy image" writes a PNG to the clipboard (Clipboard API); where the browser cannot, the PNG is
// downloaded instead. Only for a first minute that was read (the numbers are the first minute's).
import { useEffect, useId, useRef, useState } from "react";
import { decodeEntities } from "@/lib/format";
import { readTokenName } from "./evidence";
import { canvasBlob, drawShareImage, type ShareData } from "./shareImage";
import type { LookupResult } from "./types";
import x from "./extras.module.css";

/** The masked name for a result: the result's own (masked by the build or the local server), else the saved files'. */
export async function maskedName(r: LookupResult): Promise<{ name: string | null; symbol: string | null }> {
  const ti = r.token_info;
  if (ti.name_masked) return { name: "(name hidden)", symbol: null };
  if (ti.name || ti.symbol) return { name: ti.name ? decodeEntities(ti.name) : null, symbol: ti.symbol ? decodeEntities(ti.symbol) : null };
  return (await readTokenName(r.token)) ?? { name: null, symbol: null };
}

export function shareData(r: LookupResult, name: { name: string | null; symbol: string | null }): ShareData | null {
  const fm = r.first_minute;
  if (fm.status !== "ok") return null;
  return {
    name: name.name ?? name.symbol,
    symbol: name.symbol,
    token: r.token,
    core: r.dataset.core_id,
    buyers: fm.buyers ?? 0,
    buys: fm.buys ?? 0,
    poolWallets: fm.pool_wallets ?? 0,
    shareUnder1: fm.share_buys_under_1usd ?? null,
    core1ShareUnder1: r.core1?.share_buys_under_1usd ?? null,
    timeline: fm.timeline ?? [],
    t0Epoch: fm.t0_epoch ?? null,
  };
}

const fileName = (token: string) => `cutouts-${token.slice(0, 8)}.png`;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function ShareCard({ result }: { result: LookupResult }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [img, setImg] = useState<{ token: string; url: string; blob: Blob } | null>(null);
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const token = result.token;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let made: string | null = null;
    maskedName(result)
      .then(async (nm) => {
        const d = shareData(result, nm);
        if (!d || cancelled) return;
        const c = canvasRef.current ?? document.createElement("canvas");
        canvasRef.current = c;
        drawShareImage(c, d);
        const blob = await canvasBlob(c);
        if (cancelled) return;
        made = URL.createObjectURL(blob);
        setImg({ token, url: made, blob });
      })
      .catch(() => !cancelled && setStatus("The image could not be made in this browser."));
    return () => {
      cancelled = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [open, result, token]);

  if (result.first_minute.status !== "ok") return null;
  const ready = img && img.token === token ? img : null;

  const copy = async () => {
    if (!ready) return;
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) throw new Error("no clipboard");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": ready.blob })]);
      setStatus("Image copied. Paste it into a post.");
    } catch {
      download(ready.blob, fileName(token));
      setStatus("This browser cannot copy images, so the PNG was downloaded instead.");
    }
  };

  return (
    <section className={x.panel} data-share="" aria-labelledby={`${panelId}-h`}>
      <div className={x.lineHead}>
        <h3 id={`${panelId}-h`}>Share image</h3>
        <span className={x.source}>Sized for X · the numbers above, as a picture</span>
      </div>
      <div className={x.shareRow}>
        <button
          type="button"
          className={x.replayBtn}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen((o) => !o);
            setStatus("");
          }}
        >
          {open ? "Hide the image" : "Make a share image"}
        </button>
        {open && (
          <>
            <button type="button" className={x.replayBtn} onClick={() => void copy()} disabled={!ready}>
              Copy image
            </button>
            <button type="button" className={x.replayBtn} onClick={() => ready && download(ready.blob, fileName(token))} disabled={!ready}>
              Download PNG
            </button>
          </>
        )}
      </div>
      <div id={panelId} hidden={!open}>
        {open && !ready && !status && <div className={x.skRow} style={{ height: 120 }} />}
        {ready && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={x.preview}
            src={ready.url}
            width={1200}
            height={675}
            alt="Share image: the token's name, its first-minute buyers, pool wallets among them, the share of buys under one dollar, and the first minute as dots."
          />
        )}
        <p className={x.status} role="status">
          {status}
        </p>
      </div>
    </section>
  );
}
