import { NextResponse } from "next/server";
import { z } from "zod";
import { db, ensureDbPragmas } from "@/db";
import { artworks, posters, reviews, type Review } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/security";
import { revalidateTag } from "next/cache";
import { REVIEWS_CACHE_TAG } from "@/lib/catalog";

const MEDIA_URL_RE = /^\/api\/media\/[a-f0-9-]{36}\.webp$/i;

const ReviewSchema = z.object({
  productKind: z.enum(["artwork", "poster"]),
  productId: z.number().int().positive(),
  authorName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(4).max(1000),
  images: z.array(z.string().regex(MEDIA_URL_RE)).max(3).optional().default([]),
});

function summarize(rows: Review[]) {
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
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const productKind = url.searchParams.get("kind");
  const productId = Number(url.searchParams.get("id"));
  if (
    (productKind !== "artwork" && productKind !== "poster") ||
    !Number.isInteger(productId) ||
    productId <= 0
  ) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }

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

  return NextResponse.json(summarize(rows));
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const ip = await getClientIp();
  const limit = checkRateLimit(`review-post:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reviews. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = ReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your rating, name and comment." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  await ensureDbPragmas();

  // Verify the product exists before accepting feedback
  const exists =
    data.productKind === "artwork"
      ? await db.select({ id: artworks.id }).from(artworks).where(eq(artworks.id, data.productId)).limit(1)
      : await db.select({ id: posters.id }).from(posters).where(eq(posters.id, data.productId)).limit(1);
  if (exists.length === 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const [created] = await db
    .insert(reviews)
    .values({
      productKind: data.productKind,
      productId: data.productId,
      authorName: data.authorName,
      rating: data.rating,
      comment: data.comment,
      imagesJson: JSON.stringify(data.images),
      status: "approved",
      createdAt: Date.now(),
    })
    .returning();

  revalidateTag(REVIEWS_CACHE_TAG, "max");

  const all = await db
    .select()
    .from(reviews)
    .where(
      and(
        eq(reviews.productKind, data.productKind),
        eq(reviews.productId, data.productId),
        eq(reviews.status, "approved")
      )
    )
    .orderBy(desc(reviews.createdAt))
    .limit(100);

  return NextResponse.json({ ok: true, review: created, ...summarize(all) }, { status: 201 });
}
