import Link from "next/link";
import { Suspense } from "react";
import { PlanProvider } from "@/components/plan/plan-provider";
import { SiteFooter } from "@/components/site-footer";
import { Logo } from "@/components/ui/logo";
import { departuresFor } from "@/lib/booking";
import { PLACES } from "@/lib/places";
import { imageSrc, tripHref, type Trip } from "@/lib/trips";
import { BookingFlow } from "./booking-flow";

export function BookingPage({ trip }: { trip: Trip }) {
  const place = PLACES[trip.place];
  return (
    <PlanProvider place={trip.place}>
      <div className="overflow-x-clip text-[16px] leading-[1.55]">
        <header
          style={{ background: place.tint }}
          className="pt-6 pb-[clamp(36px,5vw,64px)]"
        >
          <div className="mx-auto max-w-[1320px] px-gutter">
            <div className="flex min-h-11 items-center justify-between gap-5">
              <Logo />
              <Link
                href={tripHref(trip)}
                prefetch
                className="flex min-h-11 items-center gap-[9px] rounded-full bg-white/72 px-[18px] text-[15px] font-semibold whitespace-nowrap hover:bg-white"
              >
                <span aria-hidden>←</span>Back to the trip
              </Link>
            </div>
            <h1 className="mt-[clamp(32px,5vw,72px)] font-serif text-[clamp(42px,6vw,88px)] leading-[0.95] tracking-[-0.02em] text-balance">
              Book <i>{trip.title}</i>
            </h1>
          </div>
        </header>

        <main className="mx-auto min-h-[70vh] max-w-[1320px] px-gutter pt-[clamp(28px,4vw,48px)]">
          <Suspense>
            <BookingFlow
              trip={{
                placeName: place.name,
                placeHref: `/${place.id}`,
                tripHref: tripHref(trip),
                title: trip.title,
                cover: imageSrc(trip.cover),
                days: trip.days,
                nights: trip.nights,
                price: trip.price,
                departures: departuresFor(trip),
                open: trip.open,
              }}
            />
          </Suspense>
        </main>

        <SiteFooter />
      </div>
    </PlanProvider>
  );
}
