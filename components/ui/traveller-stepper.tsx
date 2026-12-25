"use client";

import { fieldClass } from "./field";

const buttonClass =
  "h-10 w-11 cursor-pointer rounded-[10px] bg-mist text-[20px] font-normal disabled:cursor-default disabled:opacity-40";

export function TravellerStepper({
  value,
  max,
  onChange,
  labelledBy,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  labelledBy: string;
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className={`${fieldClass} flex items-center justify-between p-1 font-semibold`}
    >
      <button
        type="button"
        aria-label="One traveller fewer"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className={buttonClass}
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="One traveller more"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}
