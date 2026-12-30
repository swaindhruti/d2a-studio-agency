import Link from "next/link";
import { Footer } from "@/components/footer/footer";
import { HeroBackdrop } from "@/components/hero/hero-backdrop";
import { LegalText } from "@/components/legal/legal-text";
import { RevealScope } from "@/components/ui/reveal-scope";
import { legal, type LegalPageName, legalPages } from "@/content/legal";
import { site } from "@/content/site";
import {
  type Block,
  type Item,
  type LegalSection,
  parseLegal,
} from "@/lib/parse-legal";

function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map(({ marker, text, items: nested }) => (
        <li key={text} data-marker={marker}>
          {marker && <span className="ld-marker">{marker}</span>}
          <LegalText text={text} />
          {nested.length > 0 && <List items={nested} />}
        </li>
      ))}
    </ul>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.type === "list") return <List items={block.items} />;
  if (block.type === "heading") return <h3>{block.text}</h3>;
  return (
    <p>
      <LegalText text={block.text} />
    </p>
  );
}

function Contents({ sections }: { sections: LegalSection[] }) {
  return (
    <ol>
      {sections.map(({ id, number, title }) => (
        <li key={id}>
          <a href={`#${id}`}>
            <span className="ld-number">{number}</span>
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** A policy: its contents beside it, and links to the other policies below. */
export function LegalPage({ name }: { name: LegalPageName }) {
  const page = legalPages[name];
  const { updated, intro, sections } = parseLegal(page.text);
  const others = Object.values(legalPages).filter((other) => other !== page);

  return (
    <div className="overflow-x-clip">
      <div className="page-grain" aria-hidden="true" />
      <RevealScope>
        <header id="top" className="hero sp-hero ld-hero">
          <HeroBackdrop />
          <nav aria-label="Main" className="hero-content sp-nav">
            <Link href="/" className="navlink sp-logo">
              {site.name}
            </Link>
            <a href={site.bookHref} className="lg lg-glass cs-btn">
              {site.bookLabel}
            </a>
          </nav>
          <div className="hero-content sp-intro">
            <h1 className="ld-title">{page.title}</h1>
            <p className="eyebrow">Last updated {updated}</p>
          </div>
        </header>

        <main className="ld-body">
          <nav className="ld-contents" aria-label={legal.contents}>
            <p className="eyebrow">{legal.contents}</p>
            <Contents sections={sections} />
          </nav>

          <div className="ld-text">
            <details className="ld-contents-small">
              <summary>{legal.contents}</summary>
              <Contents sections={sections} />
            </details>

            <div className="ld-intro">
              {intro.map((text) => (
                <p key={text}>
                  <LegalText text={text} />
                </p>
              ))}
            </div>

            {sections.map(({ id, number, title, clauses }) => (
              <section key={id} id={id}>
                <h2>
                  {number && <span className="ld-number">{number}</span>}
                  {title}
                </h2>
                {clauses.map((clause, i) => (
                  <div
                    key={clause.number ?? i}
                    id={clause.number && `clause-${clause.number}`}
                    className={clause.number ? "ld-clause" : undefined}
                  >
                    {clause.number && (
                      <span className="ld-number">{clause.number}</span>
                    )}
                    <div>
                      {clause.blocks.map((block, j) => (
                        <BlockView key={j} block={block} />
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ))}

            <nav className="ld-others" aria-label={legal.others}>
              <h2>{legal.others}</h2>
              <ul className="sp-more">
                {others.map(({ href, title }) => (
                  <li key={href}>
                    <Link href={href}>
                      {title} <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </main>
        <Footer />
      </RevealScope>
    </div>
  );
}
