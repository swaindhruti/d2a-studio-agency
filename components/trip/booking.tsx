"use client";

import Link from "next/link";
import { createContext, useContext, useId, useState } from "react";
import { usePlan } from "@/components/plan/plan-provider";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import { fieldClass, primaryPillClass } from "@/components/ui/field";
import { TravellerStepper } from "@/components/ui/traveller-stepper";
import { bookingHref, MAX_GUESTS, type Departure } from "@/lib/booking";
import { euros, MONTHS } from "@/lib/format";

interface Booking {
  tripHref: string;
  departures: Departure[];
  /** Per person, for the chosen departure or the trip's starting price. */
  price: number;
  maxGuests: number;
  when: string;
  guests: number;
  setWhen: (when: string) => void;
  setGuests: (guests: number) => void;
}

const BookingContext = createContext<Booking | null>(null);

function useBooking() {
  const booking = useContext(BookingContext);
  if (!booking)
    throw new Error("useBooking must be used inside BookingProvider");
  return booking;
}

/** Shares the chosen date and party size between the card and the dates table. */
export function BookingProvider({
  tripHref,
  price,
  departures,
  children,
}: {
  tripHref: string;
  price: number;
  departures: Departure[];
  children: React.ReactNode;
}) {
  const [when, setWhenState] = useState("");
  const [guests, setGuests] = useState(2);
  const chosen = departures.find((departure) => departure.iso === when);

  const setWhen = (next: string) => {
    setWhenState(next);
    const departure = departures.find(({ iso }) => iso === next);
    if (departure) {
      setGuests((current) => Math.min(current, departure.placesLeft));
    }
  };

  return (
    <BookingContext
      value={{
        tripHref,
        departures,
        price: chosen?.price ?? price,
        maxGuests: Math.min(MAX_GUESTS, chosen?.placesLeft ?? MAX_GUESTS),
        when,
        guests,
        setWhen,
        setGuests,
      }}
    >
      {children}
    </BookingContext>
  );
}

const labelClass = "mt-[18px] mb-[7px] block text-[14px] font-semibold";

export function BookingCard() {
  const id = useId();
  const openPlan = usePlan();
  const {
    tripHref,
    departures,
    price,
    maxGuests,
    when,
    guests,
    setWhen,
    setGuests,
  } = useBooking();
  const hasDepartures = departures.length > 0;

  return (
    <aside
      aria-label="Book this trip"
      className="rounded-[30px] bg-white p-[26px] shadow-[0_24px_60px_rgb(11_37_69/0.14),0_0_0_1px_rgb(11_37_69/0.07)] max-[1060px]:order-first max-[700px]:p-[22px] min-[1061px]:sticky min-[1061px]:top-6"
    >
      <div className="flex items-baseline gap-[9px]">
        <strong className="font-serif text-[50px] leading-none font-normal tracking-[-0.02em]">
          {euros(price)}
        </strong>
        <span className="text-[15px] text-muted">per person, sharing</span>
      </div>

      <label htmlFor={`${id}-when`} className={labelClass}>
        {hasDepartures ? "Departure" : "Month"}
      </label>
      <select
        id={`${id}-when`}
        value={when}
        onChange={(event) => setWhen(event.target.value)}
        className={`px-[13px] ${fieldClass}`}
      >
        <option value="">
          {hasDepartures ? "Choose a date" : "Choose a month"}
        </option>
        {hasDepartures
          ? departures.map((departure) => (
              <option
                key={departure.iso}
                value={departure.iso}
                disabled={departure.placesLeft === 0}
              >
                {departure.range}
                {departure.placesLeft === 0 ? " (full)" : ""}
              </option>
            ))
          : MONTHS.map((month) => (
              <option key={month} value={month}>
                {month} 2027
              </option>
            ))}
      </select>

      <span id={`${id}-guests`} className={labelClass}>
        Travellers
      </span>
      <TravellerStepper
        value={guests}
        max={maxGuests}
        onChange={setGuests}
        labelledBy={`${id}-guests`}
      />

      <div className="mt-[18px] flex justify-between gap-4 border-t border-ink/16 pt-4 text-[18px] font-bold">
        <span>Estimate</span>
        <span>{euros(price * guests)}</span>
      </div>
      <Link
        href={bookingHref(tripHref, when, guests)}
        prefetch
        className={`mt-[18px] mb-2 ${primaryPillClass}`}
      >
        Book this trip
        <ArrowBadge size="lg" />
      </Link>
      <button
        type="button"
        onClick={() => openPlan({ forTrip: true, when, guests })}
        className="min-h-11 w-full cursor-pointer rounded-full text-[15px] font-semibold hover:bg-mist"
      >
        Ask a planner first
      </button>
    </aside>
  );
}

export function DepartureTable() {
  const { tripHref, departures, guests } = useBooking();

  // Below 701px each row becomes a small grid with its button on the right.
  const cellClass =
    "min-[701px]:border-t min-[701px]:border-ink/16 min-[701px]:py-3 min-[701px]:pr-3";
  const headClass = "py-2.5 text-[15px] font-medium text-muted";

  return (
    <table className="mt-[22px] w-full border-collapse text-left">
      <thead className="max-[700px]:hidden">
        <tr>
          <th scope="col" className={headClass}>
            Dates
          </th>
          <th scope="col" className={headClass}>
            Places
          </th>
          <th scope="col" className={headClass}>
            Per person
          </th>
          <th scope="col" className={headClass}>
            <span className="sr-only">Book</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {departures.map(({ iso, range, price, placesLeft }) => {
          const full = placesLeft === 0;
          return (
            <tr
              key={iso}
              className="max-[700px]:grid max-[700px]:grid-cols-[1fr_auto] max-[700px]:border-t max-[700px]:border-ink/16 max-[700px]:py-3.5"
            >
              <td className={cellClass}>
                <strong className="font-bold">{range}</strong>
              </td>
              <td
                className={`${cellClass} max-[700px]:row-start-2 max-[700px]:text-muted`}
              >
                {full
                  ? "Full"
                  : placesLeft <= 3
                    ? `Only ${placesLeft} left`
                    : `${placesLeft} left`}
              </td>
              <td
                className={`${cellClass} max-[700px]:row-start-3 max-[700px]:text-muted`}
              >
                {euros(price)}
              </td>
              <td className="text-right max-[700px]:col-start-2 max-[700px]:row-[1/4] max-[700px]:self-center min-[701px]:border-t min-[701px]:border-ink/16 min-[701px]:py-3">
                {full ? (
                  <span className="px-[18px] text-[15px] font-medium text-[#5a6f88]">
                    Full
                  </span>
                ) : (
                  <Link
                    href={bookingHref(
                      tripHref,
                      iso,
                      Math.min(guests, placesLeft),
                    )}
                    aria-label={`Book ${range}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-mist px-[18px] text-[15px] font-bold hover:bg-brand hover:text-white"
                  >
                    Book
                  </Link>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
