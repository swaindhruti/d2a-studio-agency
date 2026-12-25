import Image from "next/image";
import Link from "next/link";
import { PlanProvider } from "@/components/plan/plan-provider";
import { SiteFooter } from "@/components/site-footer";
import { euros } from "@/lib/format";
import { PLACE_LIST, type Place } from "@/lib/places";
import { CAPTIONS, imageSrc, LENGTHS, tripHref, tripsIn } from "@/lib/trips";
import type { TripLength } from "@/lib/trips";
import { LocationHero } from "./location-hero";
import { PlaceEntrance } from "./place-entrance";
import { SeasonChart } from "./season-chart";
import { TripList, type TripCard } from "./trip-list";

export function LocationPage({ place }: { place: Place }) {
  const trips = tripsIn(place.id);
  const days = trips.map((trip) => trip.days);
  const cards: TripCard[] = trips.map((trip) => ({
    id: trip.id,
    href: tripHref(trip),
    title: trip.title,
    line: trip.line,
    length: trip.length,
    days: trip.days,
    price: euros(trip.price),
    meta: `${trip.type}, ${trip.best === "All year" ? "all year" : trip.best}`,
    image: imageSrc(trip.cover),
    alt: CAPTIONS[trip.cover],
    position: trip.pos,
    highlights: trip.highlights,
  }));
  const lengths = (Object.keys(LENGTHS) as TripLength[])
    .filter((id) => trips.some((trip) => trip.length === id))
    .map((id) => ({ id, name: LENGTHS[id] }));
  const facts = [
    ["Trips", trips.length],
    ["Length", `${Math.min(...days)} to ${Math.max(...days)} days`],
    ["Best time", place.when.best],
    [
      "From",
      `${euros(Math.min(...trips.map((trip) => trip.price)))} per person`,
    ],
  ];

  return (
    <PlanProvider place={place.id}>
      <PlaceEntrance className="overflow-x-clip text-[16px] leading-[1.5]">
        <LocationHero place={place} />

        <main
          data-vt="place-sheet"
          className="relative z-2 mt-[clamp(-120px,-8vw,-40px)] rounded-t-[50%_clamp(40px,8vw,120px)] bg-white pt-[clamp(76px,10vw,150px)]"
        >
          <div className="mx-auto max-w-[1320px] px-gutter">
            <section className="grid items-end gap-x-[clamp(32px,6vw,96px)] gap-y-8 min-[981px]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <h2 className="font-serif text-[clamp(30px,3.7vw,52px)] leading-[1.12] tracking-[-0.01em] text-pretty">
                <i className="text-brand">{place.vibe}.</i> {place.intro}
              </h2>
              <dl>
                {facts.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-5 border-t border-ink/16 py-[11px]"
                  >
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <TripList heading={place.heading} trips={cards} lengths={lengths} />

            <SeasonChart place={place} />

            <section aria-labelledby={`${place.id}-elsewhere`}>
              <h2
                id={`${place.id}-elsewhere`}
                className="mt-[clamp(72px,9vw,132px)] font-serif text-[clamp(38px,5vw,68px)] leading-none tracking-[-0.01em]"
              >
                Or somewhere else entirely
              </h2>
              <div className="mt-7 grid gap-[clamp(16px,2.4vw,32px)] min-[641px]:grid-cols-2">
                {PLACE_LIST.filter(({ id }) => id !== place.id).map((other) => (
                  <Link
                    key={other.id}
                    href={`/${other.id}`}
                    prefetch
                    transitionTypes={["page-fade"]}
                    className="group relative block aspect-16/10 overflow-hidden rounded-[28px] text-white after:absolute after:inset-[30%_0_0] after:bg-linear-to-b after:from-ink/0 after:to-ink/78"
                  >
                    <Image
                      src={other.card}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-900 ease-glide group-hover:scale-[1.045] motion-reduce:transition-none"
                    />
                    <span className="absolute right-[18px] bottom-[clamp(16px,2.2vw,28px)] left-[clamp(18px,2.4vw,32px)] z-1">
                      <b className="block font-serif text-[clamp(40px,5.6vw,80px)] leading-[0.95] font-normal tracking-[-0.02em]">
                        {other.name}
                      </b>
                      {other.line}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </main>

        <SiteFooter />
      </PlaceEntrance>
    </PlanProvider>
  );
}
