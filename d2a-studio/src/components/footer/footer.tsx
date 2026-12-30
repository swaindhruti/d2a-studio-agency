import { Fragment } from "react";
import { FooterBackdrop, FooterEdge } from "@/components/footer/footer-backdrop";
import { Wordmark } from "@/components/footer/wordmark";
import { PhoneIcon } from "@/components/ui/icons";
import { footer, type FooterColumn, site } from "@/content/site";

function Column({ title, links }: FooterColumn) {
  return (
    <div className="foot-col flex flex-col gap-[clamp(0.375rem,1.3vh,0.75rem)]">
      <span className="eyebrow text-[0.6875rem] text-cream/68">{title}</span>
      {links.map((link) =>
        link.href ? (
          <a key={link.label} href={link.href}>
            {link.label}
          </a>
        ) : (
          <span key={link.label}>{link.label}</span>
        ),
      )}
    </div>
  );
}

/** On the home page it slides over the questions, behind its own strips. */
export function RisingFooter() {
  return (
    <div className="foot-rising">
      <FooterEdge />
      <Footer />
    </div>
  );
}

export function Footer() {
  return (
    <footer
      id="contact"
      className="foot relative flex flex-col overflow-hidden"
    >
      <FooterBackdrop />

      <div className="relative mx-auto flex w-full max-w-[calc(var(--container)+2*var(--gutter))] flex-col gap-[clamp(1.5rem,5vh,4rem)] px-(--gutter) pt-[clamp(2.5rem,9vh,7rem)]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex min-w-0 flex-[1_1_35rem] flex-col gap-[clamp(0.625rem,2vh,1.125rem)]">
            <h2 className="text-[clamp(2rem,min(4.4vw,7.5vh),4rem)] leading-[1.05] font-light tracking-[-0.045em]">
              {footer.heading.split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="foot-word">
                    <span>{word}</span>
                  </span>
                </Fragment>
              ))}
            </h2>
            <p className="foot-soft max-w-[32.5rem] text-[1rem] leading-[1.6] text-cream/85">
              {footer.body}
            </p>
          </div>
          <div className="foot-soft">
            <a
              href={site.bookHref}
              className="lg lg-white inline-flex min-h-[3.25rem] items-center gap-2.5 rounded-[10px] px-[1.375rem] text-[0.9375rem] font-medium"
            >
              <PhoneIcon size={16} />
              {site.bookLabel}
            </a>
          </div>
        </div>

        <div className="foot-links relative flex flex-wrap justify-between gap-x-16 gap-y-[clamp(1.5rem,4vh,2.5rem)] pt-[clamp(1.25rem,4vh,2.5rem)] text-[0.875rem]">
          <span className="foot-rule" aria-hidden="true" />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-[4.5rem] gap-y-10">
            {footer.nav.map((column) => (
              <Column key={column.title} {...column} />
            ))}
          </nav>
          <div className="flex flex-wrap gap-x-[4.5rem] gap-y-10">
            {footer.contact.map((column) => (
              <Column key={column.title} {...column} />
            ))}
          </div>
        </div>
      </div>

      <Wordmark />

      <div className="foot-copy relative px-5 pt-[clamp(0.875rem,3vh,2.5rem)] pb-[clamp(0.875rem,2.5vh,1.75rem)] text-center text-[0.8125rem] font-medium text-white [text-shadow:0_1px_10px_rgba(20,18,43,.45)]">
        {footer.copyright}
      </div>
    </footer>
  );
}
