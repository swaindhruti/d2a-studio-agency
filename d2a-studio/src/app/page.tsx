import type { Metadata } from "next";
import { Faq } from "@/components/faq/faq";
import { Footer } from "@/components/footer/footer";
import { Hero } from "@/components/hero/hero";
import { Services } from "@/components/services/services";
import { Stack } from "@/components/stack/stack";
import { RevealScope } from "@/components/ui/reveal-scope";
import { Work } from "@/components/work/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <div className="page-grain" aria-hidden="true" />
      <Hero />
      <RevealScope>
        <main>
          <Services />
          <Work />
          <Stack />
          <Faq />
        </main>
        <Footer />
      </RevealScope>
    </div>
  );
}
