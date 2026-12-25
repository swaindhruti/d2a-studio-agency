import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingPage } from "@/components/booking/booking-page";
import { findTrip, TRIPS, tripSlug } from "@/lib/trips";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return TRIPS.map((trip) => ({ place: trip.place, trip: tripSlug(trip) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[place]/[trip]/book">): Promise<Metadata> {
  const { place, trip: slug } = await params;
  const trip = findTrip(place, slug);
  return trip ? { title: `Book ${trip.title}`, robots: { index: false } } : {};
}

export default async function Page({
  params,
}: PageProps<"/[place]/[trip]/book">) {
  const { place, trip: slug } = await params;
  const trip = findTrip(place, slug);
  if (!trip) notFound();
  return <BookingPage trip={trip} />;
}
