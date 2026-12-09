import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import TokenPage from "@/components/token/TokenPage";
import { SITE_DESCRIPTION } from "@/lib/dataset";
import { decodeEntities } from "@/lib/format";

// /token/<address>/: the three saved examples are built as pages (their share images are /og/<address>.png); every other
// address is answered by the /token/_/ shell, which the host serves for /token/<address>/ (web/public/vercel.json rewrite;
// web/scripts/serve.mjs does the same locally). The page reads the address from the URL.

type Ex = { token: string; name: string | null; symbol: string | null };
function examples(): Ex[] {
  try {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "lookup_examples.json"), "utf-8")) as { examples: Ex[] };
    return f.examples;
  } catch {
    return [];
  }
}

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ address: "_" }, ...examples().map((e) => ({ address: e.token }))];
}

export async function generateMetadata({ params }: { params: Promise<{ address: string }> }): Promise<Metadata> {
  const { address } = await params;
  const e = examples().find((x) => x.token === address);
  if (!e) return { title: "Token", description: SITE_DESCRIPTION };
  const name = decodeEntities(e.name || e.symbol || "Token");
  return {
    title: name,
    description: `${name}: its first-minute buyers, and where they have shown up before.`,
    openGraph: { images: [{ url: `/og/${e.token}.png`, width: 1200, height: 675 }] },
    twitter: { card: "summary_large_image", images: [`/og/${e.token}.png`] },
  };
}

export default async function Page({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return (
    <div className="page">
      <SiteHeader
        action={
          <a className="btn btn-amber" href="/">
            Check another token
          </a>
        }
      />
      <main className="wrap token-main">
        <TokenPage built={address} />
      </main>
      <SiteFooter />
    </div>
  );
}
