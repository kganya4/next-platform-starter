import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicListing } from "@/lib/public";
import { ShopperApp } from "./shopper-app";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublicListing(slug);
  return listing
    ? {
        title: `${listing.property.name}: homes for rent`,
        description: `Explore ${listing.homes.length} available homes at ${listing.property.name} and book a tour.`,
      }
    : { title: "Not found" };
}

export default async function ShopperPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  const listing = await getPublicListing(slug);
  if (!listing) notFound();
  return <ShopperApp listing={listing} />;
}
