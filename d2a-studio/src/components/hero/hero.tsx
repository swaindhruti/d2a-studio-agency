import type { CSSProperties } from "react";
import { BrandsDoor } from "@/components/hero/brands-door";
import { HeroBackdrop } from "@/components/hero/hero-backdrop";
import { HeroMotion } from "@/components/hero/hero-motion";
import { BrandsLink } from "@/components/ui/brands-link";
import { PhoneIcon } from "@/components/ui/icons";
import { brands, hero, nav, site } from "@/content/site";

const NAV_LINK =
  "navlink px-4 py-[0.6875rem] text-[0.875rem] max-lg:px-3 max-sm:px-2 max-sm:text-[0.8125rem]";

function IntroLogo() {
  return (
    <div className="intro-logo" aria-hidden="true">
      <div className="il-group">
        <span className="il-wrap">
          <span className="il-text">{site.name}</span>
        </span>
        <span className="il-eye">{hero.introTagline}</span>
      </div>
    </div>
  );
}

function Nav() {
  return (
    <nav
      aria-label="Main"
      className="hero-content flex flex-wrap items-center justify-between gap-4 px-(--gutter) py-6 lg:grid lg:grid-cols-[1fr_auto_1fr]"
    >
      <a
        href="#top"
        className="navlink logo inline-flex min-h-[2.875rem] items-center px-1 text-[1.375rem] leading-none font-medium tracking-[-0.02em] whitespace-nowrap text-white"
      >
        <span className="logo-text">{site.name}</span>
      </a>
      <div className="lg lg-glass h-pill flex flex-wrap justify-center gap-0.5 rounded-[12px] p-1 max-md:order-last max-sm:w-full max-sm:justify-between">
        {nav.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={NAV_LINK}
          >
            {link.label}
          </a>
        ))}
        <BrandsLink className={`${NAV_LINK} inline-flex items-center gap-2`}>
          <span className="nav-strips max-[23rem]:hidden" aria-hidden="true">
            {[0.55, 1, 0.75].map((height, i) => (
              <span
                key={i}
                style={{ "--h": height, "--i": i } as CSSProperties}
              />
            ))}
          </span>
          {brands.navLabel}
        </BrandsLink>
      </div>
      <a
        href="#contact"
        className="lg lg-white h-book inline-flex min-h-[2.875rem] items-center gap-2 rounded-[10px] pr-[1.125rem] pl-4 text-[0.875rem] font-medium lg:justify-self-end"
      >
        <PhoneIcon size={15} />
        {site.bookLabel}
      </a>
    </nav>
  );
}

function Headline() {
  // The first word repeats at the end so the roll can loop without a jump
  const words = [...hero.words, hero.words[0]];

  return (
    <h1 className="flex-[1_1_40rem] text-[clamp(2.75rem,min(8.2vw,12.5vh),9.375rem)] leading-[0.95] font-normal tracking-[-0.045em] text-balance">
      <span className="sr-only">{hero.accessibleHeadline}</span>
      <span className="line" aria-hidden="true">
        <span className="h-line h-line-1 block">
          <span className="rot">
            <span className="rot-col">
              {words.map((word, i) => (
                <span key={i}>{word}</span>
              ))}
            </span>
          </span>
        </span>
      </span>
      <span className="line" aria-hidden="true">
        <span className="h-line h-line-2 inline-block">
          {hero.headlineEnd}
        </span>
      </span>
    </h1>
  );
}

export function Hero() {
  return (
    <HeroMotion>
      <HeroBackdrop />
      <IntroLogo />
      <Nav />
      <BrandsDoor />
      <div className="hero-content flex flex-auto flex-col justify-end px-(--gutter) pt-[clamp(2rem,8vh,7.5rem)] pb-[clamp(3rem,9vh,6rem)]">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <Headline />
          <div className="flex flex-[0_1_23.75rem] flex-col gap-6 pb-2.5">
            <p className="h-copy text-[1.0625rem] leading-[1.6] text-cream/88">
              {hero.body}
            </p>
            <div className="h-buttons flex flex-wrap items-center gap-3">
              <a
                href={hero.primary.href}
                className="lg lg-white inline-flex min-h-[3.25rem] items-center gap-2.5 rounded-[10px] px-6 text-[0.9375rem] font-medium"
              >
                {hero.primary.label} <span aria-hidden="true">→</span>
              </a>
              <a
                href={hero.secondary.href}
                className="navlink lg lg-clear inline-flex min-h-[3.25rem] items-center rounded-[10px] px-6 text-[0.9375rem]"
              >
                {hero.secondary.label}
              </a>
            </div>
          </div>
        </div>
      </div>
    </HeroMotion>
  );
}
