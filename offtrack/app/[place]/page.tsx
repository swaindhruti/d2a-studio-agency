import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { LocationPage } from "@/components/location/location-page";
import { isPlaceId, PLACE_LIST, PLACES } from "@/lib/places";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return PLACE_LIST.map(({ id }) => ({ place: id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[place]">): Promise<Metadata> {
  const { place } = await params;
  if (!isPlaceId(place)) return {};
  return {
    title: `${PLACES[place].name} trips`,
    description: PLACES[place].line,
  };
}

export default async function Page({ params }: PageProps<"/[place]">) {
  const { place } = await params;
  if (!isPlaceId(place)) notFound();
  // Starts the page transition. React only sees it above the first DOM node.
  return (
    <ViewTransition
      exit={{
        "to-trip": "page-leave",
        "page-fade": "page-leave",
        default: "none",
      }}
      default="none"
    >
      <LocationPage place={PLACES[place]} />
    </ViewTransition>
  );
}
