export const fieldClass =
  "w-full min-h-[50px] rounded-[14px] border border-ink/32 bg-white text-[16px] text-ink";

/** Text inputs, selects and textareas. */
export const inputClass = `block px-[15px] py-3 ${fieldClass}`;

export const labelClass = "mb-2 block text-[14px] font-semibold";

/** Puts two fields side by side when there is room. */
export const fieldPairClass =
  "grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-4";

/** Outlined pill used for filters and secondary actions. */
export const chipClass =
  "min-h-11 cursor-pointer rounded-full border border-ink/24 bg-white px-[18px] text-[15px] font-semibold text-ink transition-colors duration-200 hover:bg-mist";

/** Full-width dark pill for a form's main action. Pair with a large ArrowBadge. */
export const primaryPillClass =
  "flex min-h-[58px] w-full cursor-pointer items-center justify-between rounded-full bg-ink pr-2 pl-6 text-[16px] font-bold text-white transition-colors duration-200 hover:bg-ink-soft disabled:cursor-default disabled:opacity-60";
