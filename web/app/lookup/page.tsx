import type { Metadata } from "next";
import Redirect from "@/components/Redirect";

export const metadata: Metadata = { title: "Check a token", robots: { index: false } };

/** The old check page: /lookup/?token=<address> now opens /token/<address>/, plain /lookup/ the home page's check. */
export default function LookupPage() {
  return <Redirect to="/" map="lookup" />;
}
