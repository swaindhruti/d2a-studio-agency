import Image from "next/image";
import { euros } from "@/lib/format";
import type { BookableTrip, Selection } from "@/lib/booking";

export function BookingSummary({
  trip,
  selection,
  dueToday,
}: {
  trip: BookableTrip;
  selection: Selection;
  /** Shown when less than the full price is due now. */
  dueToday?: number;
}) {
  const { whenLabel, guests, price, total } = selection;
  return (
    <aside
      aria-label="Booking summary"
      className="rounded-[30px] bg-white p-[22px] shadow-[0_24px_60px_rgb(11_37_69/0.14),0_0_0_1px_rgb(11_37_69/0.07)] min-[1061px]:sticky min-[1061px]:top-6"
    >
      <Image
        src={trip.cover}
        alt=""
        width={1600}
        height={1067}
        loading="eager"
        sizes="(max-width: 1060px) 90vw, 330px"
        className="aspect-16/9 w-full rounded-[18px] bg-haze object-cover"
      />
      <strong className="mt-4 block font-serif text-[28px] leading-[1.1] font-normal">
        {trip.title}
      </strong>
      <p className="mt-1 text-[15px] text-muted">
        {trip.days} days, {trip.nights} nights
      </p>
      <dl className="mt-4 text-[15px]">
        <Row label={trip.departures.length > 0 ? "Dates" : "Month"}>
          {whenLabel || "Not chosen yet"}
        </Row>
        <Row label="Travellers">{guests}</Row>
        <Row label="Per person">{euros(price)}</Row>
      </dl>
      <div
        aria-live="polite"
        className="flex justify-between gap-4 border-t border-ink/16 pt-4 text-[18px] font-bold"
      >
        <span>Total</span>
        <span>{euros(total)}</span>
      </div>
      {dueToday !== undefined && (
        <div className="mt-1 flex justify-between gap-4 text-[15px]">
          <span className="text-muted">Due today</span>
          <span className="font-bold text-brand">{euros(dueToday)}</span>
        </div>
      )}
    </aside>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-5 border-t border-ink/16 py-[11px]">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}
