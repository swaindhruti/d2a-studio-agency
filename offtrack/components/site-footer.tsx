import Link from "next/link";
import { PlanButton } from "@/components/plan/plan-button";
import { PLACE_LIST } from "@/lib/places";

const LEGAL = [
  ["Terms & Conditions", "#terms-conditions"],
  ["Privacy Policy", "#privacy-policy"],
  ["Cookie Policy", "#cookie-policy"],
  ["Accessibility", "#accessibility"],
];

const linkClass =
  "block w-fit py-[5px] underline-offset-3 hover:text-brand hover:underline";

export function SiteFooter() {
  return (
    <footer className="relative mt-[clamp(72px,10vw,140px)] overflow-hidden rounded-t-[50%_clamp(40px,9vw,140px)] bg-daybreak text-[15px] leading-[1.45]">
      <div className="mx-auto max-w-[1240px] px-gutter pt-[clamp(72px,11vw,150px)] pb-6">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
          <h2 className="max-w-[12em] font-serif text-[clamp(38px,6vw,68px)] leading-none tracking-[-0.01em] text-balance">
            Not sure yet? Tell us how you want to{" "}
            <i className="text-brand">feel.</i>
          </h2>
          <PlanButton className="min-h-[52px] pr-[7px] pl-6 text-[16px] hover:bg-ink-soft" />
        </div>

        <div className="mt-[clamp(36px,5vw,60px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))] gap-x-10 gap-y-7 border-t border-ink/14 pt-8">
          <nav aria-label="Destinations">
            <FooterHeading>Destinations</FooterHeading>
            {PLACE_LIST.map((place) => (
              <Link
                key={place.id}
                href={`/${place.id}`}
                prefetch
                className={linkClass}
              >
                {place.vibe}{" "}
                <em className="font-serif text-[1.06em] text-muted">
                  {place.name}
                </em>
              </Link>
            ))}
          </nav>
          <nav aria-label="Offtrack">
            <FooterHeading>Offtrack</FooterHeading>
            <Link href="/" className={linkClass}>
              Home
            </Link>
            <a href="#instagram" className={linkClass}>
              Instagram
            </a>
            <a href="#youtube" className={linkClass}>
              YouTube
            </a>
          </nav>
          <div>
            <FooterHeading>Contact</FooterHeading>
            <a href="mailto:hello@offtrack.travel" className={linkClass}>
              hello@offtrack.travel
            </a>
            <a href="tel:+14155550142" className={linkClass}>
              +1 (415) 555-0142
            </a>
          </div>
          <div>
            <FooterHeading>Hours</FooterHeading>
            <span className="block py-[5px]">
              Monday to Saturday, 9am to 7pm
            </span>
            <span className="block py-[5px]">12 Rua das Flores, Lisbon</span>
          </div>
        </div>

        <div
          aria-hidden
          className="mt-[clamp(16px,3vw,40px)] pt-[0.04em] pb-[0.06em] font-serif text-[clamp(84px,25vw,340px)] leading-[0.86] tracking-[-0.03em] whitespace-nowrap select-none"
        >
          Off<i>track</i>
          <span className="text-brand">.</span>
        </div>

        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2.5 border-t border-ink/14 pt-[18px] text-[13px] text-muted">
          <span>© 2026 Offtrack Travel Ltd. All rights reserved.</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="underline-offset-3 hover:text-brand hover:underline"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <strong className="mb-1.5 block font-bold">{children}</strong>;
}
