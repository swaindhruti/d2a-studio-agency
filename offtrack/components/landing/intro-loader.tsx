import { SplitWordmark } from "./split-letters";

export function IntroLoader() {
  return (
    <div
      data-part="intro"
      className="fixed inset-0 z-100 flex cursor-pointer flex-col items-center justify-center gap-[clamp(14px,2.6vh,26px)] bg-daybreak px-[4vw] will-change-[opacity]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-daybreak-glow"
      />
      <span
        data-part="intro-eyebrow"
        data-intro-fade
        className="relative text-[clamp(11px,1vw,13px)] font-bold tracking-[0.32em] text-brand uppercase"
      >
        Travel, unhurried
      </span>
      <div
        role="img"
        aria-label="Offtrack"
        className="relative overflow-hidden px-[0.06em] pt-[0.04em] pb-[0.06em] font-serif text-[clamp(72px,min(19vw,25vh),300px)] leading-[0.86] tracking-[-0.03em] whitespace-nowrap select-none"
      >
        <SplitWordmark part="intro-letter" />
      </div>
      <div
        data-intro-fade
        className="relative h-0.5 w-[min(220px,46vw)] overflow-hidden rounded-[2px] bg-ink/12"
      >
        <div
          data-part="intro-bar"
          className="absolute inset-0 origin-left bg-brand"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <div
        data-part="intro-cue"
        data-intro-fade
        className="absolute bottom-[clamp(24px,6vh,56px)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 opacity-0"
      >
        <span className="text-[11px] font-semibold tracking-[0.24em] whitespace-nowrap text-muted uppercase">
          Scroll to begin
        </span>
        <span className="relative h-11 w-px overflow-hidden bg-ink/16">
          <span
            data-part="intro-dot"
            className="absolute top-0 left-0 h-3.5 w-px bg-ink"
          />
        </span>
      </div>
    </div>
  );
}
