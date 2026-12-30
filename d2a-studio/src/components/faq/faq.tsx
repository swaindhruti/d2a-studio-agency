"use client";

import { type CSSProperties, Fragment, useRef, useState } from "react";
import { BrandsLink } from "@/components/ui/brands-link";
import { Letters } from "@/components/ui/letters";
import { STRIPS } from "@/components/ui/strips";
import { brands, faq } from "@/content/site";
import { faqColors } from "@/lib/faq-colors";
import { type FaqScreen, moveFaq } from "@/lib/faq-screen";
import { gsap, MEDIA, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

/** Enough to change colours again while the last change is still running */
const LAYERS = [0, 1, 2];

/** Which two colours a strip mixes, and how much of each */
const MIXES = Array.from({ length: STRIPS }, (_, i) => {
  const t = (i + 0.5) / STRIPS;
  const [from, to, share] = t < 0.5 ? [1, 2, t * 2] : [2, 3, t * 2 - 1];
  const mix = (name: string) =>
    `color-mix(in oklab, var(--${name}${from}), var(--${name}${to}) ${(share * 100).toFixed(1)}%)`;
  return {
    "--body": mix("b"),
    "--glow": mix("g"),
    // How far the light at the top of a rising strip reaches down
    "--tip": `${(58 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.6) * 10).toFixed(0)}%`,
  } as CSSProperties;
});

/** Later colours are set by lib/faq-screen.ts, so these stay the same */
const FIRST_COLORS = faqColors(0) as CSSProperties;

function FaqStrips({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <div
      className={`sv-strips ${className}`}
      style={{ "--strips": STRIPS, ...style } as CSSProperties}
      aria-hidden="true"
    >
      {MIXES.map((mix, i) => (
        <span key={i} style={mix} />
      ))}
    </div>
  );
}

/** The answer as separate words, so they can arrive one after another. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="fq-word" style={{ "--i": i } as CSSProperties}>
        {word}
      </span>
    </Fragment>
  ));
}

/**
 * One screen of questions. The open one gives the whole screen its colours.
 * Its answer is beside the list, or under the question on a small screen.
 */
export function Faq() {
  const [openIndex, setOpenIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  const screen = useRef<FaqScreen | null>(null);

  useGSAP(
    () => {
      const el = section.current;
      if (!el) return;
      gsap
        .matchMedia()
        .add(
          { motion: MEDIA.motion, reduced: MEDIA.reduced },
          ({ conditions }) => {
            const moving = moveFaq(el, conditions?.motion ?? false);
            screen.current = moving;
            return () => {
              screen.current = null;
              moving.destroy();
            };
          },
        );
    },
    { scope: section },
  );

  const choose = (index: number, row: HTMLElement) => {
    if (index === openIndex) return;
    screen.current?.recolour(index, row);
    setOpenIndex(index);
  };

  return (
    <section ref={section} id="faq" className="fq">
      <div className="fq-screen" style={FIRST_COLORS}>
        <FaqStrips className="sv-edge" />
        {LAYERS.map((layer) => (
          <FaqStrips key={layer} className="fq-strips" style={FIRST_COLORS} />
        ))}

        <div className="fq-in">
          <h2 className="fq-h">
            <Letters text={faq.heading} />
          </h2>
          <div className="fq-list">
            {faq.items.map((item, i) => {
              const open = i === openIndex;
              const wordCount = item.answer.split(" ").length;
              return (
                <div
                  key={item.question}
                  className={open ? "fq-item on" : "fq-item"}
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      className="fq-q"
                      aria-expanded={open}
                      // One is always open, so it can't be closed
                      aria-disabled={open}
                      aria-controls={`faq-a-${i}`}
                      onClick={(event) => choose(i, event.currentTarget)}
                    >
                      <span className="fq-q-text">{item.question}</span>
                      <span className="fq-ico" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-a-${i}`}
                    className="fq-a"
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    onTransitionEnd={(event) => {
                      // The footer moved, so its reveals need new positions
                      if (event.target === event.currentTarget)
                        ScrollTrigger.refresh();
                    }}
                  >
                    <div className="fq-a-in">
                      <p>
                        <Words text={item.answer} />
                        {item.brandsLink && (
                          <>
                            {" "}
                            <span
                              className="fq-word"
                              style={{ "--i": wordCount } as CSSProperties}
                            >
                              <BrandsLink>
                                {brands.visit} <span aria-hidden="true">↗</span>
                              </BrandsLink>
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
