import { unstable_cache } from "next/cache";
import { db, ensureDbPragmas } from "@/db";
import {
  artworks,
  posters,
  printSizes,
  reviews,
  type Artwork,
  type Poster,
  type PrintSize,
  type Review,
} from "@/db/schema";
import { and, asc, desc, eq } from "drizzle-orm";

export const ARTWORKS_CACHE_TAG = "artworks";
export const POSTERS_CACHE_TAG = "posters";
export const PRINT_SIZES_CACHE_TAG = "print-sizes";
export const REVIEWS_CACHE_TAG = "reviews";

export const getAllArtworksCached = unstable_cache(
  async (): Promise<Artwork[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(artworks)
      .orderBy(asc(artworks.sortOrder), desc(artworks.createdAt));
  },
  ["all-artworks-v1"],
  { tags: [ARTWORKS_CACHE_TAG], revalidate: 300 }
);

export const getFeaturedArtworksCached = unstable_cache(
  async (): Promise<Artwork[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(artworks)
      .where(eq(artworks.featured, true))
      .orderBy(asc(artworks.sortOrder), desc(artworks.createdAt))
      .limit(6);
  },
  ["featured-artworks-v1"],
  { tags: [ARTWORKS_CACHE_TAG], revalidate: 300 }
);

export const getAllPostersCached = unstable_cache(
  async (): Promise<Poster[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(posters)
      .where(eq(posters.active, true))
      .orderBy(asc(posters.sortOrder), desc(posters.createdAt));
  },
  ["all-posters-v1"],
  { tags: [POSTERS_CACHE_TAG], revalidate: 300 }
);

export const getFeaturedPostersCached = unstable_cache(
  async (): Promise<Poster[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(posters)
      .where(and(eq(posters.active, true), eq(posters.featured, true)))
      .orderBy(asc(posters.sortOrder), desc(posters.createdAt))
      .limit(6);
  },
  ["featured-posters-v1"],
  { tags: [POSTERS_CACHE_TAG], revalidate: 300 }
);

/** Museum giclée print sizes only (kind = 'print'). */
export const getActivePrintSizesCached = unstable_cache(
  async (): Promise<PrintSize[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(printSizes)
      .where(and(eq(printSizes.kind, "print"), eq(printSizes.active, true)))
      .orderBy(asc(printSizes.sortOrder), asc(printSizes.priceInr));
  },
  ["active-print-sizes-v2"],
  { tags: [PRINT_SIZES_CACHE_TAG, ARTWORKS_CACHE_TAG, POSTERS_CACHE_TAG], revalidate: 300 }
);

/** Collector poster sizes only (kind = 'poster'). */
export const getActivePosterSizesCached = unstable_cache(
  async (): Promise<PrintSize[]> => {
    await ensureDbPragmas();
    return db
      .select()
      .from(printSizes)
      .where(and(eq(printSizes.kind, "poster"), eq(printSizes.active, true)))
      .orderBy(asc(printSizes.sortOrder), asc(printSizes.priceInr));
  },
  ["active-poster-sizes-v1"],
  { tags: [PRINT_SIZES_CACHE_TAG, POSTERS_CACHE_TAG], revalidate: 300 }
);

export async function getArtworkBySlugCached(slug: string): Promise<Artwork | null> {
  const all = await getAllArtworksCached();
  return all.find((a) => a.slug === slug) ?? null;
}

export async function getPosterBySlugCached(slug: string): Promise<Poster | null> {
  const all = await getAllPostersCached();
  return all.find((p) => p.slug === slug) ?? null;
}

export interface ReviewSummary {
  reviews: Review[];
  average: number;
  count: number;
  breakdown: [number, number, number, number, number]; // counts for 5..1
}

export async function getProductReviewsCached(
  productKind: "artwork" | "poster",
  productId: number
): Promise<ReviewSummary> {
  return unstable_cache(
    async (): Promise<ReviewSummary> => {
      await ensureDbPragmas();
      const rows = await db
        .select()
        .from(reviews)
        .where(
          and(
            eq(reviews.productKind, productKind),
            eq(reviews.productId, productId),
            eq(reviews.status, "approved")
          )
        )
        .orderBy(desc(reviews.createdAt))
        .limit(100);

      const breakdown: [number, number, number, number, number] = [0, 0, 0, 0, 0];
      let sum = 0;
      for (const r of rows) {
        sum += r.rating;
        const idx = 5 - r.rating;
        if (idx >= 0 && idx <= 4) breakdown[idx] += 1;
      }
      return {
        reviews: rows,
        average: rows.length ? Math.round((sum / rows.length) * 10) / 10 : 0,
        count: rows.length,
        breakdown,
      };
    },
    [`product-reviews-${productKind}-${productId}`],
    { tags: [REVIEWS_CACHE_TAG], revalidate: 120 }
  )();
}

/** Lightweight average/count map for gallery cards. */
export const getAllReviewStatsCached = unstable_cache(
  async (): Promise<Record<string, { average: number; count: number }>> => {
    await ensureDbPragmas();
    const rows = await db
      .select({
        productKind: reviews.productKind,
        productId: reviews.productId,
        rating: reviews.rating,
      })
      .from(reviews)
      .where(eq(reviews.status, "approved"));

    const agg = new Map<string, { sum: number; count: number }>();
    for (const r of rows) {
      const key = `${r.productKind}:${r.productId}`;
      const cur = agg.get(key) ?? { sum: 0, count: 0 };
      cur.sum += r.rating;
      cur.count += 1;
      agg.set(key, cur);
    }
    const out: Record<string, { average: number; count: number }> = {};
    for (const [k, v] of agg) {
      out[k] = { average: Math.round((v.sum / v.count) * 10) / 10, count: v.count };
    }
    return out;
  },
  ["all-review-stats-v1"],
  { tags: [REVIEWS_CACHE_TAG], revalidate: 120 }
);
