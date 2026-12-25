"use client";

import Image from "next/image";
import { useId, type Ref } from "react";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import {
  fieldPairClass,
  inputClass,
  labelClass,
  primaryPillClass,
} from "@/components/ui/field";
import { RadioChips } from "@/components/ui/radio-chips";
import { TextField } from "@/components/ui/text-field";
import { TravellerStepper } from "@/components/ui/traveller-stepper";
import { MONTHS } from "@/lib/format";
import { PLACE_LIST, PLACES, type PlaceId } from "@/lib/places";

export interface PlanTrip {
  place: PlaceId;
  title: string;
  meta: string;
  cover: string;
  departures?: { value: string; label: string }[];
}

export interface PlanDraft {
  forTrip: boolean;
  place: PlaceId | "unsure";
  when: string;
  guests: number;
  name: string;
  email: string;
  note: string;
}

const PLACE_OPTIONS: { id: PlanDraft["place"]; name: string }[] = [
  ...PLACE_LIST.map(({ id, name }) => ({ id, name })),
  { id: "unsure", name: "Not sure yet" },
];

const MONTH_OPTIONS = MONTHS.map((month) => ({
  value: month,
  label: `${month} 2027`,
}));

const pairClass = `mb-4 ${fieldPairClass}`;
const submitClass = `mt-5 ${primaryPillClass}`;

export function PlanSheet({
  ref,
  draft,
  trip,
  sent,
  onChange,
  onSubmit,
}: {
  ref: Ref<HTMLDialogElement>;
  draft: PlanDraft;
  trip?: PlanTrip;
  sent: boolean;
  onChange: (patch: Partial<PlanDraft>) => void;
  onSubmit: () => void;
}) {
  const id = useId();
  const placeId = trip ? trip.place : draft.place;
  const placeName =
    placeId === "unsure" ? "the places you like" : PLACES[placeId].name;
  const heading = sent
    ? "Got it. Now we plan."
    : trip
      ? "Request this trip"
      : "Tell us how you want to feel";

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-heading`}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-[auto_auto_0] max-h-[min(92dvh,860px)] w-[min(680px,100vw)] max-w-none overflow-auto overscroll-contain rounded-t-[32px] bg-white text-[15px] leading-[1.45] text-ink backdrop:bg-ink/50 backdrop:backdrop-blur-[4px] motion-safe:open:animate-sheet-up motion-safe:open:backdrop:animate-fade-in min-[761px]:mb-6 min-[761px]:rounded-[32px]"
    >
      <div className="p-[clamp(24px,4vw,36px)]">
        <div className="mb-[22px] flex items-start justify-between gap-5">
          <h2
            id={`${id}-heading`}
            className="font-serif text-[clamp(34px,6vw,46px)] leading-none tracking-[-0.01em]"
          >
            {heading}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
            className="size-11 flex-none cursor-pointer rounded-full bg-mist text-[22px] leading-none hover:bg-haze"
          >
            ×
          </button>
        </div>

        {sent ? (
          <>
            <p className="max-w-[46ch] text-[17px]">
              A planner who knows {placeName} will write to{" "}
              <strong className="font-bold">{draft.email}</strong> with a first
              plan and a full price. Nothing is booked or charged until you say
              yes.
            </p>
            <button
              type="button"
              onClick={(event) =>
                event.currentTarget.closest("dialog")?.close()
              }
              className={submitClass}
            >
              Back to browsing
              <ArrowBadge size="lg" />
            </button>
          </>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            {trip ? (
              <div className="mb-5 flex items-center gap-3.5 rounded-[20px] bg-mist p-2.5">
                <Image
                  src={trip.cover}
                  alt=""
                  width={92}
                  height={68}
                  className="h-[68px] w-[92px] rounded-[13px] object-cover"
                />
                <div>
                  <strong className="block text-[16px] font-bold">
                    {trip.title}
                  </strong>
                  <span className="text-muted">{trip.meta}</span>
                </div>
              </div>
            ) : (
              <div className="mb-5">
                <RadioChips
                  legend="Where are you thinking?"
                  options={PLACE_OPTIONS}
                  value={draft.place}
                  onChange={(place) => onChange({ place })}
                />
              </div>
            )}

            <div className={pairClass}>
              <div>
                <label htmlFor={`${id}-when`} className={labelClass}>
                  When
                </label>
                <select
                  id={`${id}-when`}
                  value={draft.when}
                  onChange={(event) => onChange({ when: event.target.value })}
                  className={inputClass}
                >
                  <option value="">Not sure yet</option>
                  {(trip?.departures ?? MONTH_OPTIONS).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span id={`${id}-guests`} className={labelClass}>
                  Travellers
                </span>
                <TravellerStepper
                  value={draft.guests}
                  max={12}
                  onChange={(guests) => onChange({ guests })}
                  labelledBy={`${id}-guests`}
                />
              </div>
            </div>

            <div className={pairClass}>
              <TextField
                label="Your name"
                autoComplete="name"
                required
                value={draft.name}
                onChange={(name) => onChange({ name })}
              />
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={draft.email}
                onChange={(email) => onChange({ email })}
              />
            </div>

            <label htmlFor={`${id}-note`} className={labelClass}>
              Anything we should know? (optional)
            </label>
            <textarea
              id={`${id}-note`}
              placeholder="An anniversary, a bad knee, a love of trains"
              value={draft.note}
              onChange={(event) => onChange({ note: event.target.value })}
              className={`${inputClass} min-h-[84px] resize-y`}
            />

            <button type="submit" className={submitClass}>
              Send request
              <ArrowBadge size="lg" />
            </button>
            <p className="mt-3 text-[14px] text-muted">
              No payment now. We reply with a plan and a full price.
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
