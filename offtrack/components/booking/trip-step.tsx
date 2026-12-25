"use client";

import { useId } from "react";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import {
  inputClass,
  labelClass,
  primaryPillClass,
} from "@/components/ui/field";
import { RadioCard } from "@/components/ui/radio-card";
import { RadioChips } from "@/components/ui/radio-chips";
import { TravellerStepper } from "@/components/ui/traveller-stepper";
import type { BookableTrip, Selection } from "@/lib/booking";
import { euros, MONTHS } from "@/lib/format";
import { StepHeading } from "./step-heading";

export const ROOMS = [
  { id: "either", name: "Either is fine" },
  { id: "double", name: "One double bed" },
  { id: "twin", name: "Two single beds" },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

export function TripStep({
  trip,
  selection,
  room,
  onWhen,
  onGuests,
  onRoom,
  onContinue,
}: {
  trip: BookableTrip;
  selection: Selection;
  room: RoomId;
  onWhen: (when: string) => void;
  onGuests: (guests: number) => void;
  onRoom: (room: RoomId) => void;
  onContinue: () => void;
}) {
  const id = useId();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      {trip.departures.length > 0 ? (
        <>
          <StepHeading>When do you want to go?</StepHeading>
          <fieldset className="mt-7 grid gap-2.5">
            <legend className="sr-only">Departure</legend>
            {trip.departures.map(({ iso, range, price, placesLeft }) => (
              <RadioCard
                key={iso}
                name={`${id}-when`}
                value={iso}
                required
                checked={selection.when === iso}
                disabled={placesLeft === 0}
                onSelect={() => onWhen(iso)}
                title={range}
                detail={
                  placesLeft === 0
                    ? "Full"
                    : placesLeft <= 3
                      ? `Only ${placesLeft} left`
                      : `${placesLeft} places left`
                }
                aside={euros(price)}
              />
            ))}
          </fieldset>
        </>
      ) : (
        <>
          <StepHeading
            intro={`${trip.open}. This trip is private, so pick a month and we agree the exact day with you.`}
          >
            When do you want to go?
          </StepHeading>
          <div className="mt-7 sm:max-w-[340px]">
            <label htmlFor={`${id}-month`} className={labelClass}>
              Month
            </label>
            <select
              id={`${id}-month`}
              required
              value={selection.when}
              onChange={(event) => onWhen(event.target.value)}
              className={inputClass}
            >
              <option value="">Choose a month</option>
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month} 2027
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <div className="mt-9 sm:max-w-[340px]">
        <span id={`${id}-guests`} className={labelClass}>
          Travellers
        </span>
        <TravellerStepper
          value={selection.guests}
          max={selection.maxGuests}
          onChange={onGuests}
          labelledBy={`${id}-guests`}
        />
      </div>

      <div className="mt-9">
        <RadioChips
          legend="Beds"
          options={ROOMS}
          value={room}
          onChange={onRoom}
        />
      </div>

      <button
        type="submit"
        className={`mt-10 sm:max-w-[340px] ${primaryPillClass}`}
      >
        Add travellers
        <ArrowBadge size="lg" />
      </button>
    </form>
  );
}
