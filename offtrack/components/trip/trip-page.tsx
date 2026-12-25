import Image from "next/image";
import Link from "next/link";
import { PlanProvider } from "@/components/plan/plan-provider";
import { SiteFooter } from "@/components/site-footer";
import { Logo } from "@/components/ui/logo";
import { departuresFor } from "@/lib/booking";
import { euros, longDate } from "@/lib/format";
import { PLACES } from "@/lib/places";
import {
  CAPTIONS,
  FAQ,
  imageSrc,
  tripHref,
  tripsIn,
  type Trip,
} from "@/lib/trips";
import { BookingCard, BookingProvider, DepartureTable } from "./booking";
import { Gallery } from "./gallery";
import { Itinerary } from "./itinerary";
import { buildRouteMap } from "./route-map";

const headingClass =
  "font-serif text-[clamp(34px,4vw,54px)] leading-[1.02] tracking-[-0.01em] text-balance";

export function TripPage({ trip }: { trip: Trip }) {
  const place = PLACES[trip.place];
  const id = (name: string) => `${trip.id}-${name}`;
  const departures = departuresFor(trip);
  const facts = [
    ["Length", `${trip.days} days, ${trip.nights} nights`],
    ["Group", `${trip.type}, ${lowerFirst(trip.size)}`],
    ["Pace", trip.pace],
    ["Walking", trip.walk],
    ["Best time", trip.best],
    [
      "Route",
      trip.start === trip.end
        ? `Starts and ends in ${trip.start}`
        : `${trip.start} to ${trip.end}`,
    ],
  ];
  const others = tripsIn(trip.place).filter((other) => other.id !== trip.id);

  return (
    <PlanProvider
      place={trip.place}
      trip={{
        place: trip.place,
        title: trip.title,
        meta: `${trip.days} days in ${place.name}, from ${euros(trip.price)} per person`,
        cover: imageSrc(trip.cover),
        departures: trip.dates
          ?.filter(([, , placesLeft]) => placesLeft > 0)
          .map(([iso, price]) => ({
            value: iso,
            label: `${longDate(iso)} · ${euros(price)}`,
          })),
      }}
    >
      <BookingProvider
        tripHref={tripHref(trip)}
        price={trip.price}
        departures={departures}
      >
        <div
          style={{ "--tint": place.tint } as React.CSSProperties}
          className="overflow-x-clip text-[16px] leading-[1.55]"
        >
          <header className="bg-(--tint) pt-6 pb-[clamp(36px,5vw,64px)]">
            <div className="mx-auto max-w-[1320px] px-gutter">
              <div className="flex min-h-11 items-center justify-between gap-5">
                <Logo />
                <Link
                  href={`/${trip.place}#${trip.id}`}
                  prefetch
                  transitionTypes={["page-fade"]}
                  className="flex min-h-11 items-center gap-[9px] rounded-full bg-white/72 px-[18px] text-[15px] font-semibold whitespace-nowrap hover:bg-white"
                >
                  <span aria-hidden>←</span>All {place.name} trips
                </Link>
              </div>
              <div
                data-vt="trip-title"
                className="mt-[clamp(40px,7vw,96px)] grid items-end gap-x-[clamp(32px,6vw,96px)] gap-y-5 min-[701px]:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]"
              >
                <h1 className="font-serif text-[clamp(52px,8.6vw,132px)] leading-[0.92] tracking-[-0.025em] text-balance">
                  {trip.title}
                </h1>
                <p className="pb-[0.4em] text-[clamp(18px,1.6vw,22px)] leading-[1.4] text-pretty">
                  {trip.line}
                </p>
              </div>
            </div>
          </header>

          <Gallery
            coverName={`cover-${trip.id}`}
            pictures={trip.gallery.map((image) => ({
              src: imageSrc(image),
              caption: CAPTIONS[image],
            }))}
          />

          <main className="mx-auto max-w-[1320px] px-gutter">
            <dl className="mt-[clamp(32px,4vw,56px)] grid grid-cols-2 gap-x-6 gap-y-[22px] min-[701px]:grid-cols-3 min-[1061px]:grid-cols-6">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[15px] text-muted">{label}</dt>
                  <dd className="mt-0.5 leading-[1.3] font-bold">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-[clamp(56px,7vw,104px)] grid grid-cols-1 items-start gap-[clamp(36px,6vw,92px)] min-[1061px]:grid-cols-[minmax(0,1fr)_372px]">
              <div className="min-w-0 space-y-[clamp(68px,8vw,116px)]">
                <section aria-label="Overview">
                  <p className="text-[clamp(20px,1.75vw,25px)] leading-[1.45] text-pretty">
                    {trip.intro}
                  </p>
                  <ul className="mt-8 grid gap-x-8 min-[701px]:grid-cols-2">
                    {trip.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="border-t border-ink/16 py-3.5 font-semibold"
                      >
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby={id("plan")}>
                  <h2 id={id("plan")} className={headingClass}>
                    {trip.length === "slow" ? "Week by week" : "Day by day"}
                  </h2>
                  <Itinerary
                    map={buildRouteMap(trip)}
                    days={trip.plan.map((day) => ({
                      badge: day.n ?? `D${day.d}`,
                      label: `${day.n ? "Days" : "Day"} ${day.d}: ${day.t}`,
                      title: day.t,
                      text: day.x,
                      meals: day.meals,
                      night: day.night,
                      stop: day.stop,
                      picture: day.img && {
                        src: imageSrc(day.img),
                        alt: CAPTIONS[day.img],
                      },
                    }))}
                  />
                </section>

                <section aria-labelledby={id("stay")}>
                  <h2 id={id("stay")} className={headingClass}>
                    Where you sleep
                  </h2>
                  <ul className="mt-[26px]">
                    {trip.stays.map(([name, nights, text]) => (
                      <li
                        key={name}
                        className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-t border-ink/16 py-5"
                      >
                        <strong className="text-[18px] font-bold">
                          {name}
                        </strong>
                        <span>{nights}</span>
                        <p className="col-span-full max-w-[62ch] text-muted">
                          {text}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby={id("price")}>
                  <h2 id={id("price")} className={headingClass}>
                    What the price covers
                  </h2>
                  <div className="mt-[26px] grid gap-x-[clamp(28px,4vw,56px)] gap-y-8 min-[701px]:grid-cols-2">
                    <PriceList
                      title="Included"
                      items={trip.inc}
                      markClass="before:content-['✓'] before:text-brand"
                    />
                    <PriceList
                      title="Not included"
                      items={trip.exc}
                      markClass="text-muted before:content-['×']"
                    />
                  </div>
                </section>

                <section aria-labelledby={id("dates")}>
                  <h2 id={id("dates")} className={headingClass}>
                    Dates
                  </h2>
                  {departures.length > 0 && <DepartureTable />}
                  {trip.open && (
                    <p className="mt-5 text-[clamp(20px,1.75vw,25px)] leading-[1.45] text-pretty">
                      {trip.open}. This trip is private, so you choose the start
                      date and we plan around it.
                    </p>
                  )}
                </section>

                <section aria-labelledby={id("faq")}>
                  <h2 id={id("faq")} className={headingClass}>
                    Good to know
                  </h2>
                  <div className="mt-6 border-b border-ink/16">
                    {[...FAQ[trip.place], ...FAQ.all].map(
                      ([question, answer]) => (
                        <details
                          key={question}
                          className="group border-t border-ink/16"
                        >
                          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-2.5 text-[18px] font-semibold after:text-[26px] after:leading-none after:font-normal after:content-['+'] group-open:after:content-['−'] [&::-webkit-details-marker]:hidden">
                            {question}
                          </summary>
                          <p className="max-w-[64ch] pr-12 pb-[22px] text-muted">
                            {answer}
                          </p>
                        </details>
                      ),
                    )}
                  </div>
                </section>
              </div>

              <BookingCard />
            </div>

            <section
              aria-labelledby={id("more")}
              className="mt-[clamp(84px,10vw,150px)]"
            >
              <h2 id={id("more")} className={headingClass}>
                More from {place.name}
              </h2>
              <ul className="mt-8 grid gap-x-[clamp(20px,2.4vw,32px)] gap-y-8 min-[701px]:grid-cols-3">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={tripHref(other)}
                      prefetch
                      className="group block"
                    >
                      <div className="relative aspect-3/2 overflow-hidden rounded-[24px] bg-haze">
                        <Image
                          src={imageSrc(other.cover)}
                          alt={CAPTIONS[other.cover]}
                          fill
                          sizes="(max-width: 700px) 100vw, 33vw"
                          className="object-cover transition-transform duration-900 ease-glide group-hover:scale-[1.045] motion-reduce:transition-none"
                        />
                      </div>
                      <b className="mt-3.5 block font-serif text-[28px] leading-[1.1] font-normal">
                        {other.title}
                      </b>
                      <span className="text-[15px] text-muted">
                        {other.days} days, from {euros(other.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </main>

          <SiteFooter />
        </div>
      </BookingProvider>
    </PlanProvider>
  );
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function PriceList({
  title,
  items,
  markClass,
}: {
  title: string;
  items: string[];
  markClass: string;
}) {
  return (
    <div>
      <h3 className="text-[17px] leading-[1.02] font-bold">{title}</h3>
      <ul className="mt-3">
        {items.map((item) => (
          <li
            key={item}
            className={`relative py-[9px] pl-[30px] before:absolute before:top-[9px] before:left-0 before:font-bold ${markClass}`}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
