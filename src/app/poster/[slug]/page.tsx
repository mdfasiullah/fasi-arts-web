import React from "react";
import { notFound } from "next/navigation";
import {
  getPosterBySlugCached,
  getActivePosterSizesCached,
  getProductReviewsCached,
} from "@/lib/catalog";
import { PosterDetailClient } from "@/components/PosterDetailClient";
import { RoomPreview } from "@/components/RoomPreview";
import { ReviewSection } from "@/components/ReviewSection";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const poster = await getPosterBySlugCached(slug);
  if (!poster) return { title: "Poster Not Found — Fasi Arts" };
  return {
    title: `${poster.title} Poster (${poster.code}) — Fasi Arts`,
    description: poster.description,
  };
}

export default async function PosterDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const poster = await getPosterBySlugCached(slug);
  if (!poster) notFound();

  const [sizes, reviewSummary] = await Promise.all([
    getActivePosterSizesCached(),
    getProductReviewsCached("poster", poster.id),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="-mx-4 sm:-mx-6 lg:-mx-8">
        <PosterDetailClient poster={poster} sizes={sizes} />
      </div>
      <RoomPreview imageUrl={poster.imageUrl} title={poster.title} />
      <ReviewSection
        productKind="poster"
        productId={poster.id}
        productTitle={poster.title}
        initial={reviewSummary}
      />
    </div>
  );
}
