import type { Metadata } from "next";
import { Faq } from "@/components/faq/faq";
import { RisingFooter } from "@/components/footer/footer";
import { Hero } from "@/components/hero/hero";
import { Services } from "@/components/services/services";
import { RevealScope } from "@/components/ui/reveal-scope";
import { JsonLd } from "@/components/ui/json-ld";
import { Work } from "@/components/work/work";
import { faq } from "@/content/site";
import { homeSchema } from "@/lib/schema";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <JsonLd data={homeSchema(faq.items)} />
      <div className="page-grain" aria-hidden="true" />
      <RevealScope>
        <main>
          {/* The hero stays put until the services have slid over it */}
          <div className="overlap">
            <Hero />
            <Services />
          </div>
          <Work />
          <Faq />
        </main>
        <RisingFooter />
      </RevealScope>
    </div>
  );
}
