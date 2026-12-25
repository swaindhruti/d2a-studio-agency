import Image from "next/image";
import Link from "next/link";
import { chipClass } from "@/components/ui/field";
import type { BookableTrip, Traveller } from "@/lib/booking";
import { euros } from "@/lib/format";

export interface ConfirmedBooking {
  reference: string;
  amount: number;
  total: number;
  when: string;
  travellers: Traveller[];
}

export function Confirmation({
  trip,
  booking,
}: {
  trip: BookableTrip;
  booking: ConfirmedBooking;
}) {
  const { reference, amount, total, when, travellers } = booking;
  const facts = [
    ["Reference", reference],
    [trip.departures.length > 0 ? "Dates" : "Month", when],
    [
      "Travellers",
      travellers
        .map((person) => `${person.firstName} ${person.lastName}`)
        .join(", "),
    ],
    ["Paid (demo)", euros(amount)],
    ["Left to pay", euros(total - amount)],
  ];
  const linkClass = `${chipClass} inline-flex items-center`;

  return (
    <div className="grid items-center gap-[clamp(32px,6vw,92px)] pt-[clamp(8px,2vw,24px)] min-[981px]:grid-cols-2">
      <div className="min-w-0">
        <h2
          tabIndex={-1}
          data-step-heading
          className="font-serif text-[clamp(44px,6vw,84px)] leading-[0.95] tracking-[-0.02em] text-balance outline-none"
        >
          You’re off to <i className="text-brand">{trip.placeName}.</i>
        </h2>
        <p className="mt-5 max-w-[52ch] text-[18px]">
          Well, almost. This was a demo, so no payment was taken, no trip is
          booked, and no email is on its way to {travellers[0].email}.
        </p>
        <dl className="mt-8">
          {facts.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-5 border-t border-ink/16 py-[11px]"
            >
              <dt className="whitespace-nowrap text-muted">{label}</dt>
              <dd className="min-w-0 text-right font-semibold wrap-anywhere">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link href={trip.placeHref} prefetch className={linkClass}>
            More {trip.placeName} trips
          </Link>
          <Link href="/" className={linkClass}>
            All destinations
          </Link>
        </div>
      </div>
      <Image
        src={trip.cover}
        alt=""
        width={1600}
        height={1067}
        sizes="(max-width: 980px) 90vw, 560px"
        className="aspect-4/3 w-full rounded-[28px] bg-haze object-cover"
      />
    </div>
  );
}
