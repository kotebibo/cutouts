import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import SiteHeader from "@/components/SiteHeader";
import ShareView from "@/components/lookup/ShareView";
import { DISCLAIMER, SITE_NAME } from "@/lib/dataset";
import s from "./page.module.css";

// One static page per landing example (web/public/data/lookup_examples.json, read at build time), each with its own
// og:image (web/public/og/<token>.png, made by scripts/og-images.mjs from this page). A static host cannot make previews
// for other tokens: their links show the site's default image.
type Ex = {
  label: string;
  token: string;
  result: { token_info: { name: string | null }; first_minute: { status: string; buyers?: number } };
};

/** An example whose first minute has no buyers besides the creator: its image shows the liquidity line instead. */
const noBuyers = (e: Ex | undefined) => e?.result.first_minute.status === "ok" && (e.result.first_minute.buyers ?? 0) === 0;

function examples(): Ex[] {
  try {
    const d = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "lookup_examples.json"), "utf-8"));
    return Array.isArray(d.examples) ? d.examples : [];
  } catch {
    return [];
  }
}

export const dynamicParams = false;

export function generateStaticParams() {
  return examples().map((e) => ({ token: e.token }));
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const e = examples().find((x) => x.token === token);
  const name = e?.result.token_info.name ?? null; // already masked (lookup_examples.py takes the map's masked names)
  const liq = noBuyers(e);
  const title = liq
    ? name
      ? `Reported and sellable liquidity of ${name}`
      : "Reported and sellable liquidity of an example token"
    : name
      ? `First minute of ${name}`
      : "First minute of an example token";
  const description = liq
    ? "Its main pool's reported liquidity against the part on the SOL, USDC or USDT side; no wallet other than the creator bought in its first minute."
    : "First-minute buyers, regulars of confirmed cores among them and the share of buys under one dollar, read from the Solana chain.";
  return {
    title: "Share image",
    description,
    openGraph: { title: `${title} · ${SITE_NAME}`, description, images: [{ url: `/og/${token}.png`, width: 1200, height: 675 }] },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description, images: [`/og/${token}.png`] },
  };
}

export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="page page-doc">
      <SiteHeader />
      <main className={`doc ${s.main}`}>
        <h1>Share image</h1>
        <p className="doc-lede">
          An example token&apos;s check, as a picture sized for X. The full check has every number with its evidence.
        </p>
        <ShareView token={token} />
        <p className={s.note}>Describes what was observed, not who controls a wallet. {DISCLAIMER}</p>
      </main>
    </div>
  );
}
