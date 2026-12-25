import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { TripPage } from "@/components/trip/trip-page";
import { findTrip, TRIPS, tripSlug } from "@/lib/trips";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return TRIPS.map((trip) => ({ place: trip.place, trip: tripSlug(trip) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[place]/[trip]">): Promise<Metadata> {
  const { place, trip: slug } = await params;
  const trip = findTrip(place, slug);
  return trip ? { title: trip.title, description: trip.line } : {};
}

export default async function Page({ params }: PageProps<"/[place]/[trip]">) {
  const { place, trip: slug } = await params;
  const trip = findTrip(place, slug);
  if (!trip) notFound();
  // Starts the page transition. React only sees it above the first DOM node.
  return (
    <ViewTransition
      exit={{ "page-fade": "page-leave", default: "none" }}
      default="none"
    >
      <TripPage trip={trip} />
    </ViewTransition>
  );
}
