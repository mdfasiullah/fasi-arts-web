import React from "react";
import { notFound } from "next/navigation";
import {
  getArtworkBySlugCached,
  getActivePrintSizesCached,
  getProductReviewsCached,
} from "@/lib/catalog";
import { ArtworkDetailClient } from "@/components/ArtworkDetailClient";
import { RoomPreview } from "@/components/RoomPreview";
import { ReviewSection } from "@/components/ReviewSection";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artwork = await getArtworkBySlugCached(slug);
  if (!artwork) return { title: "Artwork Not Found — Fasi Arts" };
  return {
    title: `${artwork.title} (${artwork.catalogNumber}) — Fasi Arts`,
    description: artwork.description,
  };
}

export default async function ArtworkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artwork = await getArtworkBySlugCached(slug);
  if (!artwork) notFound();

  const [printSizes, reviewSummary] = await Promise.all([
    getActivePrintSizesCached(),
    getProductReviewsCached("artwork", artwork.id),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="-mx-4 sm:-mx-6 lg:-mx-8">
        <ArtworkDetailClient artwork={artwork} printSizes={printSizes} />
      </div>
      <RoomPreview imageUrl={artwork.imageUrl} title={artwork.title} />
      <ReviewSection
        productKind="artwork"
        productId={artwork.id}
        productTitle={artwork.title}
        initial={reviewSummary}
      />
    </div>
  );
}
