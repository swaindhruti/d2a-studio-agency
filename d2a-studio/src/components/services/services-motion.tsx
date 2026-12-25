"use client";

import { type ReactNode, useRef, useState } from "react";
import { EASE, gsap, MEDIA, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/scroll-trigger";
import { layoutBars, UNITS, VOICE } from "@/lib/service-shapes";
import { stepScroll } from "@/lib/step-scroll";

type ServicesMotionProps = {
  names: string[];
  heading: ReactNode;
  stage: ReactNode;
  cta: ReactNode;
  details: { intro: ReactNode; items: ReactNode }[];
};

/** Seconds per service when it advances by itself instead of by scrolling */
const AUTO_ADVANCE = 5;

/**
 * Moves the services sculpture. On larger screens each scroll moves on by one
 * service; on touch screens and short windows it advances by itself until
 * someone taps a name.
 * With reduced motion it changes only when a name is chosen.
 */
export function ServicesMotion({
  names,
  heading,
  stage,
  cta,
  details,
}: ServicesMotionProps) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const select = useRef<(index: number) => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const section = root.current;
      const stageEl = section?.querySelector<HTMLElement>(".sv-stage");
      if (!section || !stageEl || !contextSafe) return;

      const q = gsap.utils.selector(section);
      const bars = q(".sv-bar");
      const waves = q(".sv-wave");
      const drawings = q(".sv-drawing");
      const pulse = q(".sv-pulse");
      const panels = q(".sv-detail");
      const fills = q(".sv-fill");
      const count = names.length;
      const forService = (index: number) =>
        panels.filter((panel) => Number(panel.dataset.service) === index);

      let current = 0;
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: MEDIA.motion,
          reduced: MEDIA.reduced,
          pinned: MEDIA.pinned,
        },
        (context) => {
          const { motion, pinned } = context.conditions as Record<
            string,
            boolean
          >;
          let entered = false;
          let loops: gsap.core.Tween[] = [];
          let swap: gsap.core.Timeline | null = null;

          ScrollTrigger.create({
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            onToggle: ({ isActive }) =>
              loops.forEach((loop) => loop.paused(!isActive)),
          });

          /** Sends every bar to its place in the current picture. */
          const arrange = (animate: boolean) => {
            const layout = layoutBars(
              current,
              stageEl.clientWidth,
              stageEl.clientHeight,
              { flat: !entered },
            );
            gsap.to(bars, {
              y: (i: number) => layout[i].y,
              scaleY: (i: number) => layout[i].scaleY,
              duration: animate ? 0.95 : 0,
              ease: EASE.swing,
              stagger: animate ? { each: 0.005, from: "center" } : 0,
              overwrite: true,
            });
          };

          /** Fades in the drawing, and starts the voice or workflow moving. */
          const decorate = (animate: boolean) => {
            drawings.forEach((drawing, i) => {
              const visible = i === current;
              gsap.to(drawing, {
                opacity: visible ? 1 : 0,
                duration: !animate ? 0 : visible ? 0.5 : 0.15,
                delay: animate && visible ? 0.75 : 0,
                ease: EASE.css,
                overwrite: true,
              });
            });

            loops.forEach((loop) => loop.kill());
            loops = [];
            gsap.to(waves, { scaleY: 1, duration: 0.3, overwrite: true });
            if (!motion) return;

            if (current === VOICE) {
              loops = waves.map((wave) =>
                gsap.to(wave, {
                  scaleY: gsap.utils.random(0.35, 0.8),
                  duration: gsap.utils.random(0.35, 0.8),
                  delay: 0.8,
                  ease: "sine.inOut",
                  repeat: -1,
                  yoyo: true,
                }),
              );
            }
            if (current === count - 1) {
              loops = [
                gsap.fromTo(
                  pulse,
                  { x: -UNITS.width / 2 },
                  {
                    x: UNITS.width / 2,
                    duration: 2.6,
                    ease: "none",
                    repeat: -1,
                  },
                ),
              ];
            }
          };

          /** Rolls the old text out and the new text in. */
          const swapText = (from: number, to: number) => {
            swap?.progress(1).kill();
            const direction = to > from ? 1 : -1;
            const outgoing = forService(from);
            const incoming = forService(to);
            const part = (els: HTMLElement[], selector: string) =>
              els.flatMap((el) => [
                ...el.querySelectorAll<HTMLElement>(selector),
              ]);

            gsap.set(incoming, { visibility: "visible" });
            if (!motion) {
              gsap.set(outgoing, { visibility: "hidden" });
              return;
            }
            swap = gsap
              .timeline()
              .to(
                part(outgoing, ".sv-name-in"),
                { yPercent: -110 * direction, duration: 0.7, ease: EASE.swing },
                0,
              )
              .to(
                part(outgoing, ".sv-line"),
                { opacity: 0, duration: 0.25, ease: EASE.css },
                0,
              )
              .fromTo(
                part(incoming, ".sv-name-in"),
                { yPercent: 110 * direction },
                { yPercent: 0, duration: 0.7, ease: EASE.swing },
                0,
              )
              .fromTo(
                part(incoming, ".sv-line"),
                { opacity: 0, y: 14 * direction },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.7,
                  ease: EASE.settle,
                  stagger: 0.04,
                },
                0.25,
              )
              .set(outgoing, { visibility: "hidden" });
          };

          const show = (next: number) => {
            if (next === current) return;
            const previous = current;
            current = next;
            setActive(next);
            swapText(previous, next);
            if (entered) {
              arrange(motion);
              decorate(motion);
            }
          };

          // Start as a flat line, then build the first picture on arrival
          arrange(false);
          gsap.set(drawings, { opacity: 0 });
          panels.forEach((panel) =>
            gsap.set(panel, {
              visibility:
                Number(panel.dataset.service) === current
                  ? "visible"
                  : "hidden",
            }),
          );
          const enter = () => {
            if (entered) return;
            entered = true;
            arrange(motion);
            decorate(motion);
          };
          ScrollTrigger.create({
            trigger: stageEl,
            start: "top 70%",
            end: "max",
            once: true,
            onEnter: enter,
          });

          let width = stageEl.clientWidth;
          let height = stageEl.clientHeight;
          const resize = new ResizeObserver(() => {
            if (
              width === stageEl.clientWidth &&
              height === stageEl.clientHeight
            )
              return;
            width = stageEl.clientWidth;
            height = stageEl.clientHeight;
            arrange(false);
          });
          resize.observe(stageEl);

          // What moves it on: scrolling, time, or only the names
          let auto: gsap.core.Tween | null = null;
          let stopSteps = () => {};
          if (pinned) {
            const steps = stepScroll({
              section,
              count,
              current: () => current,
              show: (index) => {
                show(index);
                gsap.to(fills, {
                  scaleX: (i: number) => (i <= index ? 1 : 0),
                  duration: 0.7,
                  ease: EASE.swing,
                  overwrite: true,
                });
              },
            });
            select.current = steps.goTo;
            stopSteps = steps.stop;
          } else {
            const mark = () =>
              fills.forEach((fill, i) =>
                gsap.set(fill, { scaleX: i <= current ? 1 : 0 }),
              );
            const inView = ScrollTrigger.create({
              trigger: stageEl,
              start: "top 70%",
              end: "bottom top",
              onToggle: ({ isActive }) => auto?.paused(!isActive),
            });
            const advance = () => {
              gsap.set(fills, { scaleX: (i: number) => (i < current ? 1 : 0) });
              auto = gsap.to(fills[current], {
                scaleX: 1,
                duration: AUTO_ADVANCE,
                ease: "none",
                paused: !inView.isActive,
                onComplete: () => {
                  show((current + 1) % count);
                  advance();
                },
              });
            };
            if (motion) {
              advance();
            } else {
              mark();
            }
            select.current = contextSafe((index: number) => {
              // Choosing a service means they want to stay on it
              auto?.kill();
              auto = null;
              show(index);
              mark();
            });
          }

          return () => {
            resize.disconnect();
            stopSteps();
            loops.forEach((loop) => loop.kill());
            auto?.kill();
            swap?.kill();
          };
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" className="sv">
      <div className="sv-screen">
        {heading}

        <div className="sv-stage" aria-hidden="true">
          {stage}
        </div>

        <div className="sv-text">
          <div className="sv-stack">
            {details.map(({ intro }, i) => (
              <div
                key={names[i]}
                className="sv-detail flex flex-col gap-3"
                data-service={i}
                inert={i !== active}
              >
                {intro}
              </div>
            ))}
          </div>
          <div className="sv-stack">
            {details.map(({ items }, i) => (
              <div
                key={names[i]}
                className="sv-detail"
                data-service={i}
                inert={i !== active}
              >
                {items}
              </div>
            ))}
          </div>
          <div className="sv-cta">{cta}</div>
        </div>

        <ol className="sv-tabs">
          {names.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                className="sv-tab"
                aria-current={i === active ? "true" : undefined}
                onClick={() => select.current(i)}
              >
                <span className="sv-track" aria-hidden="true">
                  <span className="sv-fill" />
                </span>
                <span className="sv-tab-name">{name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
