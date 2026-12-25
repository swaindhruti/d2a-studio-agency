"use client";

import { useEffect, useRef } from "react";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import { fieldPairClass, primaryPillClass } from "@/components/ui/field";
import { TextField } from "@/components/ui/text-field";
import type { Traveller } from "@/lib/booking";
import { StepHeading } from "./step-heading";

// Trips run in 2027, so anyone travelling was born before then.
const LATEST_BIRTH_DATE = "2026-12-31";

export function TravellersStep({
  travellers,
  maxGuests,
  onChange,
  onAdd,
  onRemove,
  onContinue,
}: {
  travellers: Traveller[];
  maxGuests: number;
  onChange: (id: number, patch: Partial<Traveller>) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
  onContinue: () => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const count = travellers.length;
  const previousCount = useRef(count);

  // Move to the new traveller's first field, or stay in the list on removal.
  useEffect(() => {
    if (count === previousCount.current) return;
    const added = count > previousCount.current;
    previousCount.current = count;
    const last = listRef.current?.lastElementChild;
    last?.querySelector<HTMLElement>(added ? "input" : "h3")?.focus();
  }, [count]);

  const full = count >= maxGuests;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <StepHeading intro="Use the names on each passport. This is a demo, so made-up details are fine, and nothing you type is sent or saved.">
        Who’s coming?
      </StepHeading>

      <ol ref={listRef} className="mt-8 grid gap-5">
        {travellers.map((traveller, index) => (
          <TravellerCard
            key={traveller.id}
            traveller={traveller}
            number={index + 1}
            onChange={(patch) => onChange(traveller.id, patch)}
            onRemove={index > 0 ? () => onRemove(traveller.id) : undefined}
          />
        ))}
      </ol>

      <button
        type="button"
        disabled={full}
        onClick={onAdd}
        className="mt-5 flex min-h-[68px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[28px] border-2 border-dashed border-[#a9c8ea] font-semibold transition-colors duration-200 hover:bg-mist disabled:cursor-default disabled:text-muted disabled:hover:bg-transparent"
      >
        {full ? (
          `That’s everyone we can fit (${maxGuests})`
        ) : (
          <>
            <span aria-hidden className="text-[22px] leading-none font-normal">
              +
            </span>
            Add a traveller
          </>
        )}
      </button>

      <button
        type="submit"
        className={`mt-10 sm:max-w-[340px] ${primaryPillClass}`}
      >
        Go to checkout
        <ArrowBadge size="lg" />
      </button>
    </form>
  );
}

function TravellerCard({
  traveller,
  number,
  onChange,
  onRemove,
}: {
  traveller: Traveller;
  number: number;
  onChange: (patch: Partial<Traveller>) => void;
  onRemove?: () => void;
}) {
  const lead = number === 1;
  const name = `${traveller.firstName} ${traveller.lastName}`.trim();
  const section = `section-traveller${number}`;
  return (
    <li className="rounded-[28px] border border-ink/16 p-[clamp(20px,3vw,32px)]">
      <div className="mb-5 flex min-h-11 items-center justify-between gap-4">
        <h3
          tabIndex={-1}
          className="min-w-0 font-serif text-[clamp(25px,2.3vw,32px)] leading-[1.1] wrap-anywhere outline-none"
        >
          {name || `Traveller ${number}`}
        </h3>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${name || `traveller ${number}`}`}
            className="min-h-11 cursor-pointer rounded-full bg-mist px-[18px] text-[15px] font-semibold hover:bg-haze"
          >
            Remove
          </button>
        ) : (
          <span className="rounded-full bg-mist px-3.5 py-[7px] text-[14px] font-bold whitespace-nowrap">
            Main contact
          </span>
        )}
      </div>
      <div className="grid gap-4">
        <div className={fieldPairClass}>
          <TextField
            label="First name"
            autoComplete={`${section} given-name`}
            required
            value={traveller.firstName}
            onChange={(firstName) => onChange({ firstName })}
          />
          <TextField
            label="Last name"
            autoComplete={`${section} family-name`}
            required
            value={traveller.lastName}
            onChange={(lastName) => onChange({ lastName })}
          />
        </div>
        {lead && (
          <div className={fieldPairClass}>
            <TextField
              label="Email"
              type="email"
              autoComplete={`${section} email`}
              required
              value={traveller.email}
              onChange={(email) => onChange({ email })}
            />
            <TextField
              label="Phone"
              type="tel"
              autoComplete={`${section} tel`}
              required
              value={traveller.phone}
              onChange={(phone) => onChange({ phone })}
            />
          </div>
        )}
        <div className={fieldPairClass}>
          <TextField
            label="Date of birth"
            type="date"
            min="1900-01-01"
            max={LATEST_BIRTH_DATE}
            autoComplete={`${section} bday`}
            required
            value={traveller.birthDate}
            onChange={(birthDate) => onChange({ birthDate })}
          />
          <TextField
            label="Food or mobility needs (optional)"
            placeholder="Vegetarian, a bad knee"
            value={traveller.notes}
            onChange={(notes) => onChange({ notes })}
          />
        </div>
      </div>
    </li>
  );
}
