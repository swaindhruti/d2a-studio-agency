"use client";

import { useState } from "react";
import { BrandsLink } from "@/components/ui/brands-link";
import { brands, faq } from "@/content/site";
import { ScrollTrigger } from "@/lib/scroll-trigger";

export function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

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
        <div className="faq-list">
          {faq.items.map((item, i) => {
            const open = i === openIndex;
            return (
              <div key={item.question} className={open ? "faq-item on" : "faq-item"}>
                {i > 0 && <span className="rule rule-top" aria-hidden="true" />}
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    className="faq-q"
                    aria-expanded={open}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpenIndex(open ? -1 : i)}
                  >
                    <span>{item.question}</span>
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
                      {item.answer}
                      {item.brandsLink && (
                        <>
                          {" "}
                          <BrandsLink>
                            {brands.visit} <span aria-hidden="true">↗</span>
                          </BrandsLink>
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
