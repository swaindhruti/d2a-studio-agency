import type { CSSProperties } from "react";
import { ServiceDrawing } from "@/components/services/service-drawings";
import { ServicesMotion } from "@/components/services/services-motion";
import { Letters } from "@/components/ui/letters";
import { Statement } from "@/components/ui/statement";
import { Strips } from "@/components/ui/strips";
import { servicePages } from "@/content/services";
import { serviceHref, services, site } from "@/content/site";
import { BAR_COUNT } from "@/lib/service-shapes";

/** How far each bar's gradient is shifted, so the colour ripples like the hero */
const shifts = Array.from({ length: BAR_COUNT }, (_, i) =>
  (50 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.37) * 10).toFixed(1),
);

/**
 * Services: a statement, then one full screen per service. Every screen stays
 * put while the next one slides over it (services.css); lib code only adds the
 * finishing touches, so all of it is there without JavaScript.
 */
export function Services() {
  return (
    <ServicesMotion>
      <div className="sv-intro">
        <Strips className="sv-edge" />
        <Statement text={services.heading} />
      </div>

      <div className="sv-panels">
        {servicePages.map((service, i) => (
          <div key={service.slug} className="contents">
            {/* Marks where the panel belongs, even while the panel is stuck */}
            <div className="sv-mark" />
            <article className="sv-panel" data-service={service.slug}>
              <Strips className="sv-edge" />
              <div className="sv-face">
                <Strips className="sv-back" />
                <div className="sv-in">
                  <div className="sv-stage" aria-hidden="true">
                    {shifts.map((shift, bar) => (
                      <div key={bar} className="sv-bar">
                        <div
                          className="sv-wave"
                          style={
                            {
                              backgroundPosition: `0 0, 0 ${shift}%`,
                            } as CSSProperties
                          }
                        />
                      </div>
                    ))}
                    <ServiceDrawing index={i} />
                  </div>

                  <div className="sv-copy">
                    <h3 className="sv-name">
                      <Letters text={service.name} />
                    </h3>
                    <p className="sv-desc sv-line">{service.description}</p>
                    <ul className="sv-items">
                      {service.items.map((item) => (
                        <li key={item} className="sv-line">
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="sv-actions sv-line">
                      <a href={site.bookHref} className="lg lg-white sv-cta">
                        {services.cta} <span aria-hidden="true">→</span>
                      </a>
                      <a href={serviceHref(service.slug)} className="sv-more">
                        {service.heading} <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </div>
                <div className="sv-shade" aria-hidden="true" />
              </div>
            </article>
          </div>
        ))}
      </div>
    </ServicesMotion>
  );
}
