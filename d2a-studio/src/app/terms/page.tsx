import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { legalPages } from "@/content/legal";

const { title, summary, href } = legalPages.terms;

export const metadata: Metadata = {
  title,
  description: summary,
  alternates: { canonical: href },
  openGraph: {
    title,
    description: summary,
    url: href,
    images: { url: "/opengraph-image.png", width: 1200, height: 630 },
  },
};

export default function Terms() {
  return <LegalPage name="terms" />;
}
