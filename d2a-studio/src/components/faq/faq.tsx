"use client";

import { type CSSProperties, Fragment, useRef, useState } from "react";
import { BrandsLink } from "@/components/ui/brands-link";
import { brands, faq } from "@/content/site";
import { type Bellows, createBellows } from "@/lib/bellows";
import { EASE, gsap, MEDIA, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";

const PLEATS = 40;
/** How far a closed question's bellows peek out when it's pointed at */
const PEEK = 0.02;

/** The answer as separate words, so they can arrive one after another. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="faq-word" style={{ "--i": i } as CSSProperties}>
        {word}
      </span>
    </Fragment>
  ));
}

/** Questions that open like an accordion, bellows and all. */
export function Faq() {
  const [openIndex, setOpenIndex] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const bellows = useRef<Bellows[]>([]);
  const openRef = useRef(openIndex);

  useGSAP(
    (_, contextSafe) => {
      const el = list.current;
      if (!el || !contextSafe) return;
      const items = gsap.utils.toArray<HTMLElement>(
        el.querySelectorAll(".faq-item"),
      );
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const all = items.map((item) =>
          createBellows(item.querySelector<HTMLElement>(".faq-bellows")!),
        );

        // Arrival: every row is pulled open once and squeezed shut again,
        // which leaves its question behind. The open one stays open.
        const texts = items.map((item) =>
          item.querySelectorAll(".faq-q, .faq-a"),
        );
        gsap.set(texts, { opacity: 0 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 78%",
          end: "max",
          once: true,
          onEnter: () => {
            // From here on, clicks move them
            bellows.current = all;
            items.forEach((_item, i) => {
              gsap.delayedCall(i * 0.09, () => {
                const stays = () => openRef.current === i;
                all[i].pull(1, { from: "left", duration: 0.75 });
                gsap.to(texts[i], {
                  opacity: 1,
                  duration: stays() ? 0.5 : 0.01,
                  delay: 0.55,
                  ease: EASE.css,
                  clearProps: "opacity",
                });
                gsap.delayedCall(0.62, () => {
                  if (!stays())
                    all[i].pull(0, { from: "right", duration: 0.75 });
                });
              });
            });
          },
        });

        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => all.forEach((b) => b.rest(!isActive)),
        });

        return () => {
          bellows.current = [];
          all.forEach((b) => b.destroy());
        };
      });
    },
    { scope: list },
  );

  const choose = (index: number) => {
    const next = index === openIndex ? -1 : index;
    bellows.current[openIndex]?.pull(0, { from: "right", duration: 0.7 });
    bellows.current[next]?.pull(1, { from: "left", duration: 1.1 });
    openRef.current = next;
    setOpenIndex(next);
  };

  const peek = (index: number, amount: number) => {
    if (index === openIndex || !window.matchMedia(MEDIA.hover).matches) return;
    bellows.current[index]?.pull(amount, { from: "left", duration: 0.35 });
  };

  return (
    <section
      id="faq"
      className="screen relative flex flex-col justify-center px-(--gutter) py-[clamp(3rem,9vh,7.5rem)]"
    >
      <div className="faq-wrap">
        <h2 className="faq-h reveal">
          {faq.heading[0]}
          <br />
          {faq.heading[1]}
        </h2>
        <div ref={list} className="faq-list">
          {faq.items.map((item, i) => {
            const open = i === openIndex;
            const wordCount = item.answer.split(" ").length;
            return (
              <div
                key={item.question}
                className={open ? "faq-item on" : "faq-item"}
              >
                <div className="faq-bellows" aria-hidden="true">
                  {Array.from({ length: PLEATS }, (_, pleat) => (
                    <span
                      key={pleat}
                      style={{
                        backgroundPosition: `0 0, 0 ${(50 + Math.sin(pleat * 0.42 + i) * 30 + Math.sin(pleat * 1.7) * 12).toFixed(1)}%`,
                      }}
                    />
                  ))}
                </div>
                {i > 0 && <span className="rule rule-top" aria-hidden="true" />}
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    className="faq-q"
                    aria-expanded={open}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => choose(i)}
                    onPointerEnter={() => peek(i, PEEK)}
                    onPointerLeave={() => peek(i, 0)}
                  >
                    <span className="faq-q-text">{item.question}</span>
                    <span className="faq-ico" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  className="faq-a"
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  onTransitionEnd={(event) => {
                    // The footer moved, so its reveals need new positions
                    if (event.target === event.currentTarget)
                      ScrollTrigger.refresh();
                  }}
                >
                  <div className="faq-a-in">
                    <p>
                      <Words text={item.answer} />
                      {item.brandsLink && (
                        <>
                          {" "}
                          <span
                            className="faq-word"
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
    </section>
  );
}
