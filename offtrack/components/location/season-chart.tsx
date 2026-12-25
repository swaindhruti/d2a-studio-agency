import { MONTHS } from "@/lib/format";
import type { Place, SeasonLevel } from "@/lib/places";

const LEVELS: Record<
  SeasonLevel,
  { word: string; label: string; className: string }
> = {
  3: {
    word: "Best",
    label: "best time",
    className: "h-full bg-ink text-white",
  },
  2: { word: "Good", label: "good time", className: "h-[62%] bg-white/95" },
  1: {
    word: "",
    label: "we would avoid it or plan around it",
    className: "h-[32%] border-[1.5px] border-ink/45",
  },
};

export function SeasonChart({ place }: { place: Place }) {
  const headingId = `${place.id}-when`;
  return (
    <section
      aria-labelledby={headingId}
      style={{ background: place.tint }}
      className="mt-[clamp(88px,11vw,160px)] rounded-[36px] p-[clamp(32px,5vw,64px)] max-[640px]:-mx-2 max-[640px]:rounded-[28px] max-[640px]:px-5 max-[640px]:py-7"
    >
      <header className="grid items-end gap-x-[clamp(28px,5vw,72px)] gap-y-4 min-[641px]:grid-cols-2">
        <h2
          id={headingId}
          className="font-serif text-[clamp(34px,4.3vw,58px)] leading-none tracking-[-0.01em] text-balance"
        >
          When to go: <i>{place.when.best}</i>
        </h2>
        <p className="max-w-[56ch]">{place.when.note}</p>
      </header>
      <ol className="mt-9 grid h-[190px] grid-cols-12 items-end gap-1.5 max-[640px]:h-[150px] max-[640px]:gap-[3px]">
        {MONTHS.map((month, index) => {
          const level = LEVELS[place.when.levels[index]];
          return (
            <li
              key={month}
              aria-label={`${month}: ${level.label}`}
              className="flex h-full flex-col justify-end text-center text-[14px] font-semibold max-[640px]:text-[12px]"
            >
              <span
                className={`mb-[9px] flex items-start justify-center rounded-[14px] pt-[9px] text-[13px] max-[640px]:rounded-[9px] max-[640px]:text-[0px] ${level.className}`}
              >
                {level.word}
              </span>
              {month.slice(0, 3)}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
