import { EASE, gsap } from "@/lib/gsap";
import { FLAT, hideCovered, lightWords, riseEdge } from "@/lib/panels";

/** In screens of scrolling: strips cover, strips lift, the project rests */
const COVER = 0.46;
const LIFT = 0.5;
const REST = 0.34;
const STEP = COVER + LIFT + REST;
/** How long the statement stays before the first project */
const LEAD = 0.08;
/** How much of a cover or lift is the difference between the first strip and the last */
const SPREAD = 0.4;

/** How far the page scrolls while the stage stays put, in screens */
export const stageScroll = (count: number) => LEAD + count * STEP;

/** The stage only stacks its projects when this holds (work.css) */
export const STAGE_MEDIA =
  "(prefers-reduced-motion: no-preference) and (scripting: enabled)";

/**
 * The projects take turns on one screen that stays put. Strips in the next
 * project's colours rise from the middle until they cover everything, then
 * leave through the top and uncover its picture. Returns a cleanup.
 */
export function moveProjects(section: HTMLElement) {
  const q = gsap.utils.selector(section);
  const stage: HTMLElement = q(".wk-stage")[0];
  const track: HTMLElement = q(".wk-track")[0];
  const statement: HTMLElement = q(".wk-statement")[0];
  const projects: HTMLElement[] = q(".wk-project");
  const rows: HTMLElement[] = q(".wk-strips");

  riseEdge(section, section);
  lightWords(section);

  const texts = projects.map(enterText);
  const changesAt = (i: number) => LEAD + i * STEP + COVER;
  /** Plays the text of every project whose strips have mostly gone. */
  const showTexts = () =>
    texts.forEach((text, i) => {
      if (stageLine.time() >= changesAt(i) + LIFT * 0.45) text.play();
    });

  const stageLine: gsap.core.Timeline = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: showTexts,
    scrollTrigger: {
      trigger: track,
      start: "top top",
      // Its last screen is for the section that slides over it
      end: () => `+=${track.offsetHeight - 2 * stage.offsetHeight}`,
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh: () => showTexts(),
    },
  });

  projects.forEach((project, i) => {
    const strips = rows[i].children;
    const covered = changesAt(i);
    const each = (time: number) => ({
      duration: time * (1 - SPREAD),
      stagger: { amount: time * SPREAD, from: "center" as const },
      ease: "sine.inOut",
      ...FLAT,
    });

    stageLine
      .fromTo(
        strips,
        { yPercent: 101, y: 0 },
        { yPercent: 0, y: 0, ...each(COVER) },
        covered - COVER,
      )
      // The change happens while nobody can see it
      .set(project, { opacity: 1, pointerEvents: "auto" }, covered)
      .set(projects[i - 1] ?? statement, { opacity: 0, pointerEvents: "none" }, covered)
      .fromTo(
        strips,
        { yPercent: 0 },
        { yPercent: -101, ...each(LIFT), immediateRender: false },
        covered + 0.01,
      )
      // The picture settles slowly, for as long as it can be seen. Longer than
      // the stage itself would speed everything up.
      .fromTo(
        project.querySelector(".wk-picture"),
        { scale: 1.16 },
        {
          scale: 1,
          duration: i < projects.length - 1 ? STEP : LIFT + REST,
        },
        covered,
      );
  });

  // Tabbing to a project brings it on stage
  const onFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof Element) || !target.matches(":focus-visible"))
      return;
    const index = projects.findIndex((project) => project.contains(target));
    const trigger = stageLine.scrollTrigger;
    if (index === -1 || !trigger) return;
    const shown = stageLine.time() - changesAt(index);
    if (shown >= LIFT && shown <= LIFT + REST) return;
    const share = (changesAt(index) + LIFT + REST / 2) / stageLine.duration();
    trigger.scroll(trigger.start + share * (trigger.end - trigger.start));
  };
  section.addEventListener("focusin", onFocus);

  const next = section.nextElementSibling;
  if (next instanceof HTMLElement) hideCovered(stage, next);

  return () => section.removeEventListener("focusin", onFocus);
}

/** The name rises letter by letter, and the rest of the text follows. */
function enterText(project: HTMLElement) {
  return gsap
    .timeline({ paused: true })
    .fromTo(
      project.querySelectorAll(".lt"),
      { yPercent: 118 },
      { yPercent: 0, duration: 1.1, ease: EASE.line, stagger: { amount: 0.3 } },
      0,
    )
    .fromTo(
      project.querySelectorAll(".wk-line"),
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 0.9, ease: EASE.settle, stagger: 0.08 },
      0.25,
    );
}
