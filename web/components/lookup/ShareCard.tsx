"use client";

// X4 on the token card: "Copy link" (a link to this check, /lookup/?token=<address>) for every result, and a share image
// (1200 x 675, ./shareImage.ts) for a first minute that was read: the masked name and short address, regulars among the
// first-minute buyers as "N of M" and as a paper chain, or, when there were no first-minute buyers besides the creator, an
// all-outline chain and the main pool's reported and sellable liquidity. "Copy image" writes a PNG to the clipboard
// (Clipboard API); where the browser cannot, the PNG is downloaded instead.
import { useEffect, useId, useRef, useState } from "react";
import { decodeEntities } from "@/lib/format";
import { checkPage, readTokenName } from "./evidence";
import { canvasBlob, drawShareImage, shareAlt, shareFontsReady, type ShareData } from "./shareImage";
import type { LookupResult, NameCheck } from "./types";
import x from "./extras.module.css";

/** The masked name for a result: the result's own (masked by the build or the local server), else the saved files'. */
export async function maskedName(r: LookupResult): Promise<{ name: string | null; symbol: string | null }> {
  const ti = r.token_info;
  if (ti.name_masked) return { name: "(name hidden)", symbol: null };
  if (ti.name || ti.symbol) return { name: ti.name ? decodeEntities(ti.name) : null, symbol: ti.symbol ? decodeEntities(ti.symbol) : null };
  return (await readTokenName(r.token)) ?? { name: null, symbol: null };
}

/** The card's name line as plain text, for a borrowed name (same wording as the card's summary). */
function nameLine(nc: NameCheck | null): string | null {
  if (!nc || nc.status !== "ok" || nc.result !== "borrowed" || !nc.coin) return null;
  const c = nc.coin;
  const what = nc.field === "both" ? "name and symbol" : nc.field === "symbol" ? "symbol" : "name";
  const coin = `${c.name ? decodeEntities(c.name) : (c.id ?? "a listed coin")}${c.symbol ? ` (${decodeEntities(c.symbol)})` : ""}`;
  return `Uses the ${what} of ${coin}, a coin listed on CoinGecko ${c.solana_address ? "at a different Solana address" : "with no Solana address on record"}.`;
}

export function shareData(r: LookupResult, name: { name: string | null; symbol: string | null }): ShareData | null {
  const fm = r.first_minute;
  if (fm.status !== "ok") return null;
  const lq = r.liquidity;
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
    liquidity:
      lq && lq.status === "ok"
        ? {
            quote: lq.quote_usd ?? null,
            quoteToken: lq.quote_token ?? null,
            reported: lq.reported_usd ?? null,
            noSide: lq.flag === "no SOL/USDC/USDT side",
            asOf: lq.as_of ?? null,
          }
        : null,
    nameLine: nameLine(r.name_check),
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
  const [img, setImg] = useState<{ token: string; url: string; blob: Blob; alt: string } | null>(null);
  const [status, setStatus] = useState("");
  // "Copy link": the full address of this check; where the clipboard is blocked, the link is shown to copy by hand
  const [link, setLink] = useState<{ token: string; ok: boolean; url: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const token = result.token;
  const canImage = result.first_minute.status === "ok";
  const linkShown = link && link.token === token ? link : null;

  const copyLink = () => {
    const url = `${window.location.origin}${checkPage(token)}`;
    const done = (ok: boolean) => setLink({ token, ok, url });
    if (!navigator.clipboard?.writeText) return done(false);
    navigator.clipboard.writeText(url).then(
      () => done(true),
      () => done(false),
    );
  };

  useEffect(() => {
    if (!open || !canImage) return;
    let cancelled = false;
    let made: string | null = null;
    maskedName(result)
      .then(async (nm) => {
        const d = shareData(result, nm);
        if (!d || cancelled) return;
        await shareFontsReady();
        if (cancelled) return;
        const c = canvasRef.current ?? document.createElement("canvas");
        canvasRef.current = c;
        drawShareImage(c, d);
        const blob = await canvasBlob(c);
        if (cancelled) return;
        made = URL.createObjectURL(blob);
        setImg({ token, url: made, blob, alt: shareAlt(d) });
      })
      .catch(() => !cancelled && setStatus("The image could not be made in this browser."));
    return () => {
      cancelled = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [open, canImage, result, token]);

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
        <h3 id={`${panelId}-h`}>Share</h3>
        <span className={x.source}>
          {canImage ? "A link to this check, or the numbers above as a picture sized for X" : "A link to this check"}
        </span>
      </div>
      <div className={x.shareRow}>
        <button type="button" className={x.replayBtn} onClick={copyLink}>
          Copy link
        </button>
        {canImage && (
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
        )}
        {canImage && open && (
          <>
            <button type="button" className={x.replayBtn} onClick={() => void copy()} disabled={!ready}>
              Copy image
            </button>
            <button
              type="button"
              className={x.replayBtn}
              onClick={() => ready && download(ready.blob, fileName(token))}
              disabled={!ready}
            >
              Download PNG
            </button>
          </>
        )}
      </div>
      <p className={x.status} role="status">
        {linkShown?.ok && (
          <>
            Link copied: <code className={x.linkText}>{linkShown.url}</code>
          </>
        )}
        {linkShown && !linkShown.ok && (
          <>
            This browser blocked the clipboard. Copy the link by hand: <code className={x.linkText}>{linkShown.url}</code>
          </>
        )}
      </p>
      {canImage && (
        <div id={panelId} hidden={!open}>
          {open && !ready && !status && <div className={x.skRow} style={{ height: 120 }} />}
          {ready && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={x.preview} src={ready.url} width={1200} height={675} alt={ready.alt} />
          )}
          <p className={x.status} role="status">
            {status}
          </p>
        </div>
      )}
    </section>
  );
}
