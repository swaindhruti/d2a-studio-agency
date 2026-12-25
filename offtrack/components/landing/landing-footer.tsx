import Link from "next/link";
import { PlanButton } from "@/components/plan/plan-button";
import { PLACE_LIST } from "@/lib/places";
import { SplitWordmark } from "./split-letters";

type FooterLink = { label: string; href: string; note?: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Packages by vibe",
    links: [
      ...PLACE_LIST.map((place) => ({
        label: place.vibe,
        href: `/${place.id}`,
        note: place.name,
      })),
      { label: "Wild", href: "#vibe-wild", note: "Amazon" },
      { label: "Coastal", href: "#vibe-coastal", note: "Amalfi" },
      { label: "Wellness", href: "#vibe-wellness", note: "Bali" },
    ],
  },
  {
    title: "Packages by length",
    links: [
      { label: "Weekend escapes", href: "#term-weekend", note: "2–3 days" },
      { label: "One week", href: "#term-week", note: "5–7 days" },
      { label: "Two weeks", href: "#term-fortnight", note: "10–14 days" },
      { label: "Slow travel", href: "#term-slow", note: "a month+" },
      { label: "Honeymoons", href: "#term-honeymoon" },
      { label: "Family & groups", href: "#term-groups" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "#about" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Journal", href: "#journal" },
      { label: "Careers", href: "#careers" },
      { label: "Press", href: "#press" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", href: "#help" },
      { label: "FAQ", href: "#faq" },
      { label: "Booking conditions", href: "#booking-conditions" },
      { label: "Cancellations & refunds", href: "#cancellations" },
      { label: "Travel insurance", href: "#insurance" },
    ],
  },
];

const SOCIALS = ["Instagram", "TikTok", "YouTube", "Pinterest", "LinkedIn"];

const LEGAL: FooterLink[] = [
  { label: "Terms & Conditions", href: "#terms-conditions" },
  { label: "Privacy Policy", href: "#privacy-policy" },
  { label: "Cookie Policy", href: "#cookie-policy" },
  { label: "Accessibility", href: "#accessibility" },
  { label: "Sitemap", href: "#sitemap" },
];

const columnClass = "flex min-w-0 flex-col gap-[clamp(6px,1.15vh,11px)]";

/**
 * Rises over the pinned stage like a new horizon. Elements marked data-rise
 * are revealed by the landing controller as they scroll into view.
 */
export function LandingFooter() {
  return (
    <footer
      data-part="footer"
      data-vt="landing-footer"
      className="relative z-2 -mt-[100vh] flex min-h-screen flex-col overflow-hidden rounded-t-[50%_24vh] bg-daybreak px-gutter pt-[clamp(28px,6vh,64px)] pb-[clamp(14px,2.4vh,24px)] text-[clamp(13.5px,1.75vh,15px)] leading-[1.4] shadow-[0_-18px_60px_rgb(11_37_69/0.14)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-daybreak-glow"
      />
      <div className="relative mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-[clamp(18px,3.6vh,40px)]">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div
            data-rise="up"
            className="flex max-w-[620px] min-w-0 flex-col gap-[clamp(8px,1.4vh,14px)]"
          >
            <Eyebrow>Where to next?</Eyebrow>
            <h2 className="font-serif text-[clamp(32px,6vh,60px)] leading-none tracking-[-0.01em] text-balance">
              Find a trip that matches your{" "}
              <span className="text-brand italic">vibe.</span>
            </h2>
          </div>
          <div
            data-rise="up"
            className="flex min-w-0 flex-col items-start gap-3.5"
          >
            <PlanButton className="py-[7px] pr-[7px] pl-[22px] transition-[translate,box-shadow] duration-250 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgb(11_37_69/0.3)]" />
            <div className="flex flex-wrap gap-2">
              {SOCIALS.map((name) => (
                <a
                  key={name}
                  href={`#${name.toLowerCase()}`}
                  className="rounded-full border border-ink/14 bg-white/70 px-3.5 py-[7px] text-[13px] font-medium transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white"
                >
                  {name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <Rule />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,165px),1fr))] gap-x-[clamp(20px,3vw,40px)] gap-y-[clamp(18px,3vh,32px)]">
          {COLUMNS.map((column) => (
            <nav
              key={column.title}
              data-rise="up"
              aria-label={column.title}
              className={columnClass}
            >
              <Eyebrow>{column.title}</Eyebrow>
              {column.links.map((link) => (
                <ColumnLink key={link.href} {...link} />
              ))}
            </nav>
          ))}
          <div data-rise="up" className={columnClass}>
            <Eyebrow>Contact</Eyebrow>
            <a href="mailto:hello@offtrack.travel" className="hover:text-brand">
              hello@offtrack.travel
            </a>
            <a href="tel:+14155550142" className="hover:text-brand">
              +1 (415) 555-0142
            </a>
            <span className="text-muted">Mon–Sat · 9am–7pm</span>
            <span className="text-muted">12 Rua das Flores, Lisbon</span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div
            data-part="footer-word"
            role="img"
            aria-label="Offtrack"
            className="overflow-hidden px-[0.02em] pt-[0.04em] pb-[0.02em] font-serif text-[clamp(72px,min(19vw,25vh),300px)] leading-[0.86] tracking-[-0.03em] whitespace-nowrap select-none"
          >
            <SplitWordmark part="footer-letter" />
          </div>
          <p
            data-rise="up"
            className="mb-[clamp(8px,2vh,22px)] max-w-[260px] text-pretty text-muted"
          >
            <span className="mb-1.5 block font-serif text-[1.5em] leading-[1.1] text-ink italic">
              Travel, unhurried.
            </span>
            Small-group and private trips planned around how you want to feel.
          </p>
        </div>

        <Rule />

        <div
          data-rise="up"
          className="-mt-[clamp(8px,1.6vh,24px)] flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-[13px] text-muted"
        >
          <span>© 2026 Offtrack Travel Ltd. All rights reserved.</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-brand">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-bold tracking-[0.18em] text-brand uppercase">
      {children}
    </span>
  );
}

function Rule() {
  return <div data-rise="line" className="h-px origin-left bg-ink/14" />;
}

function ColumnLink({ label, href, note }: FooterLink) {
  const className =
    "flex items-baseline gap-1.5 transition-[color,translate] duration-200 hover:translate-x-[3px] hover:text-brand";
  const content = (
    <>
      <span>{label}</span>
      {note && (
        <span className="font-serif text-[1.06em] text-muted italic">
          {note}
        </span>
      )}
    </>
  );
  return href.startsWith("/") ? (
    <Link
      href={href}
      prefetch
      transitionTypes={["to-place"]}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <a href={href} className={className}>
      {content}
    </a>
  );
}
