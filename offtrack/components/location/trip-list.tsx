"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, ViewTransition } from "react";
import { PICTURE_SIZE } from "@/components/trip/gallery";
import { chipClass } from "@/components/ui/field";
import type { TripLength } from "@/lib/trips";
import { warmImage } from "@/lib/warm-image";

export interface TripCard {
  id: string;
  href: string;
  title: string;
  line: string;
  length: TripLength;
  days: number;
  price: string;
  meta: string;
  image: string;
  alt: string;
  position: string;
  highlights: string[];
}

export function TripList({
  heading,
  trips,
  lengths,
}: {
  heading: string;
  trips: TripCard[];
  lengths: { id: TripLength; name: string }[];
}) {
  const headingId = useId();
  const [length, setLength] = useState<TripLength | "all">("all");
  const shown = trips.filter(
    (trip) => length === "all" || trip.length === length,
  );
  const filters = [
    { id: "all" as const, name: `All ${trips.length}` },
    ...lengths,
  ];

  return (
    <section aria-labelledby={headingId}>
      <div className="mt-[clamp(72px,9vw,132px)] mb-[clamp(24px,3vw,40px)] flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <h2
          id={headingId}
          className="font-serif text-[clamp(38px,5vw,68px)] leading-none tracking-[-0.01em]"
        >
          {heading}
        </h2>
        <div
          role="group"
          aria-label="Filter by length"
          className="flex flex-wrap gap-2"
        >
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={filter.id === length}
              onClick={() => setLength(filter.id)}
              className={`${chipClass} aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white`}
            >
              {filter.name}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-x-[clamp(20px,2.4vw,32px)] gap-y-[clamp(40px,4.5vw,64px)] min-[641px]:grid-cols-2 min-[981px]:grid-cols-3">
        {shown.map((trip, index) => (
          <Card
            key={trip.id}
            trip={trip}
            lead={index === 0 && (length === "all" || shown.length === 1)}
          />
        ))}
      </ul>
    </section>
  );
}

function Card({ trip, lead }: { trip: TripCard; lead: boolean }) {
  // The trip page opens on this same photo in the gallery's size.
  const warmCover = () => warmImage({ src: trip.image, ...PICTURE_SIZE });

  return (
    <li
      id={trip.id}
      onPointerEnter={warmCover}
      onFocus={warmCover}
      className={`group relative flex min-w-0 scroll-mt-10 flex-col ${
        lead
          ? "col-span-full gap-x-[clamp(24px,4vw,56px)] min-[981px]:grid min-[981px]:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]"
          : ""
      }`}
    >
      <ViewTransition
        name={`cover-${trip.id}`}
        share={{ "to-trip": "cover", default: "none" }}
        default="none"
      >
        <div
          className={`relative overflow-hidden rounded-[28px] bg-haze max-[640px]:aspect-5/4 ${
            lead
              ? "min-[641px]:aspect-16/10 min-[981px]:aspect-auto min-[981px]:min-h-[460px]"
              : "min-[641px]:aspect-4/5"
          }`}
        >
          <Image
            src={trip.image}
            alt={trip.alt}
            width={1600}
            height={1067}
            sizes={
              lead
                ? "(max-width: 980px) 100vw, 60vw"
                : "(max-width: 640px) 100vw, (max-width: 980px) 50vw, 33vw"
            }
            style={{ objectPosition: trip.position }}
            className="size-full object-cover transition-transform duration-900 ease-glide group-hover:scale-[1.045] motion-reduce:transition-none"
          />
          <span className="absolute top-3.5 left-3.5 rounded-full bg-white/94 px-3.5 py-[7px] text-[14px] font-bold">
            {trip.days} days
          </span>
        </div>
      </ViewTransition>
      <div
        className={`flex flex-1 flex-col ${
          lead ? "pt-5 pb-2 min-[981px]:pt-2" : "px-1 pt-5"
        }`}
      >
        <h3
          className={`font-serif leading-[1.04] tracking-[-0.01em] text-balance ${
            lead
              ? "text-[clamp(38px,4.7vw,66px)]"
              : "text-[clamp(28px,2.6vw,38px)]"
          }`}
        >
          <Link
            href={trip.href}
            prefetch
            transitionTypes={["to-trip"]}
            className="after:absolute after:inset-0 after:rounded-[28px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-5 focus-visible:after:outline-brand"
          >
            {trip.title}
          </Link>
        </h3>
        <p
          className={`text-pretty text-muted ${lead ? "mt-4 text-[18px]" : "mt-2.5"}`}
        >
          {trip.line}
        </p>
        {lead && (
          <ul className="mt-[26px]">
            {trip.highlights.map((highlight) => (
              <li key={highlight} className="border-t border-ink/14 py-[11px]">
                {highlight}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-4 pt-[18px]">
          <span className="text-[15px] text-muted">
            <strong className="block text-[19px] font-bold text-ink">
              From {trip.price}
            </strong>
            {trip.meta}
          </span>
          <span
            aria-hidden
            className="flex size-[46px] flex-none items-center justify-center rounded-full bg-mist text-[18px] transition-colors duration-250 group-hover:bg-brand group-hover:text-white"
          >
            →
          </span>
        </div>
      </div>
    </li>
  );
}
