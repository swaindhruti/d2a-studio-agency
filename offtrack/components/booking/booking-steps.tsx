export type StepId = "trip" | "travellers" | "checkout";

const STEPS: { id: StepId; name: string }[] = [
  { id: "trip", name: "Your trip" },
  { id: "travellers", name: "Travellers" },
  { id: "checkout", name: "Checkout" },
];

export function BookingSteps({
  current,
  reachable,
  onSelect,
}: {
  current: StepId;
  reachable: StepId[];
  onSelect: (step: StepId) => void;
}) {
  const currentIndex = STEPS.findIndex(({ id }) => id === current);
  return (
    <nav aria-label="Booking steps">
      <ol className="flex items-center gap-2 min-[641px]:gap-3">
        {STEPS.map((step, index) => {
          const active = step.id === current;
          const done = index < currentIndex;
          return (
            <li
              key={step.id}
              className="flex items-center gap-2 not-last:flex-1 not-last:after:h-0 not-last:after:min-w-2 not-last:after:flex-1 not-last:after:border-t-2 not-last:after:border-dashed not-last:after:border-[#a9c8ea] min-[641px]:gap-3"
            >
              <button
                type="button"
                aria-current={active ? "step" : undefined}
                disabled={!active && !reachable.includes(step.id)}
                onClick={() => !active && onSelect(step.id)}
                className="group flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold whitespace-nowrap disabled:cursor-default disabled:text-muted aria-[current]:cursor-default"
              >
                <span
                  className={`flex size-10 flex-none items-center justify-center rounded-full text-[14px] font-bold ${
                    active
                      ? "bg-ink text-white"
                      : done
                        ? "bg-brand text-white"
                        : "bg-mist"
                  }`}
                >
                  {done ? "✓" : index + 1}
                </span>
                <span className={active ? "" : "max-[640px]:sr-only"}>
                  {step.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
