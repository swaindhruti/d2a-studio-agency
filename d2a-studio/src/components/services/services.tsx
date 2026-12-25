import { ServiceDrawings } from "@/components/services/service-drawings";
import { ServicesMotion } from "@/components/services/services-motion";
import { services } from "@/content/site";
import { BAR_COUNT } from "@/lib/service-shapes";

/** How far each bar's gradient is shifted, so the colour ripples like the hero */
const shifts = Array.from({ length: BAR_COUNT }, (_, i) =>
  (50 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.37) * 10).toFixed(1),
);

/**
 * Services. The hero's strips return as one thin line across the screen, then
 * rearrange into a picture of each service while the page scrolls.
 */
export function Services() {
  return (
    <ServicesMotion
      names={services.list.map((service) => service.name)}
      heading={
        <h2 className="reveal px-(--gutter) text-center text-[clamp(1.375rem,min(2.8vw,4.4vh),2.5rem)] leading-[1.15] font-normal tracking-[-0.03em]">
          {services.heading}
        </h2>
      }
      stage={
        <>
          {shifts.map((shift, i) => (
            <div key={i} className="sv-col">
              <div className="sv-bar">
                <div
                  className="sv-wave"
                  style={{ backgroundPosition: `0 0, 0 ${shift}%` }}
                />
              </div>
            </div>
          ))}
          <ServiceDrawings />
        </>
      }
      cta={
        <a
          href="#contact"
          className="lg lg-ink inline-flex min-h-[3.125rem] items-center gap-2.5 rounded-[10px] px-[1.375rem] text-[0.9375rem] font-medium"
        >
          {services.cta} <span aria-hidden="true">→</span>
        </a>
      }
      details={services.list.map((service) => ({
        intro: (
          <>
            <h3 className="sv-name">
              <span className="sv-name-in">{service.name}</span>
            </h3>
            <p className="sv-line max-w-[34rem] text-[1.0625rem] leading-[1.55] text-muted">
              {service.description}
            </p>
          </>
        ),
        items: (
          <>
            <p className="eyebrow sv-line pb-2.5 text-muted">
              {services.itemsLabel}
            </p>
            <ul className="sv-items">
              {service.items.map((item) => (
                <li key={item} className="sv-line sv-item">
                  {item}
                </li>
              ))}
            </ul>
          </>
        ),
      }))}
    />
  );
}
