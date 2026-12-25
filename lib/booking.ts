import { dateRange, MONTHS } from "./format";
import type { Trip } from "./trips";

export const MAX_GUESTS = 12;
/** SAMPLE POLICY: share of the total due when booking. Replace before launch. */
export const DEPOSIT_RATE = 0.2;

export interface Departure {
  iso: string;
  range: string;
  price: number;
  placesLeft: number;
}

/** A trip as the booking screens see it. */
export interface BookableTrip {
  placeName: string;
  placeHref: string;
  tripHref: string;
  title: string;
  cover: string;
  days: number;
  nights: number;
  price: number;
  /** Empty for private trips, which are booked by month instead. */
  departures: Departure[];
  /** When a private trip can start. */
  open?: string;
}

export interface Traveller {
  id: number;
  firstName: string;
  lastName: string;
  birthDate: string;
  notes: string;
  /** Only asked of the first traveller. */
  email: string;
  phone: string;
}

export function departuresFor(trip: Trip): Departure[] {
  return (trip.dates ?? []).map(([iso, price, placesLeft]) => ({
    iso,
    range: dateRange(iso, trip.days),
    price,
    placesLeft,
  }));
}

export function bookingHref(tripHref: string, when: string, guests: number) {
  const params = new URLSearchParams({ guests: String(guests) });
  if (when) params.set("when", when);
  return `${tripHref}/book?${params}`;
}

/** Turns whatever the URL holds into a date, party size and price we can sell. */
export function resolveSelection(
  trip: Pick<BookableTrip, "departures" | "price">,
  requestedWhen: string | null,
  requestedGuests: string | null,
) {
  const departure = trip.departures.find(
    ({ iso, placesLeft }) => iso === requestedWhen && placesLeft > 0,
  );
  const month =
    trip.departures.length === 0 &&
    MONTHS.find((name) => name === requestedWhen);
  const maxGuests = Math.min(MAX_GUESTS, departure?.placesLeft ?? MAX_GUESTS);
  const parsed = Number.parseInt(requestedGuests ?? "", 10);
  const guests = Math.min(maxGuests, Math.max(1, parsed || 2));
  const price = departure?.price ?? trip.price;
  const total = price * guests;
  return {
    when: departure?.iso ?? (month || ""),
    whenLabel: departure?.range ?? (month ? `${month} 2027` : ""),
    guests,
    maxGuests,
    price,
    total,
    deposit: Math.round(total * DEPOSIT_RATE),
  };
}

export type Selection = ReturnType<typeof resolveSelection>;

export function blankTraveller(id: number): Traveller {
  return {
    id,
    firstName: "",
    lastName: "",
    birthDate: "",
    notes: "",
    email: "",
    phone: "",
  };
}

export function isTravellerComplete(traveller: Traveller, lead: boolean) {
  const required = [
    traveller.firstName,
    traveller.lastName,
    traveller.birthDate,
    ...(lead ? [traveller.email, traveller.phone] : []),
  ];
  return required.every((value) => value.trim() !== "");
}
