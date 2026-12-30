import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  ARTWORKS_CACHE_TAG,
  POSTERS_CACHE_TAG,
  PRINT_SIZES_CACHE_TAG,
  REVIEWS_CACHE_TAG,
} from "@/lib/catalog";
import crypto from "node:crypto";

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Cache-invalidation hook called by the separate Admin Portal app after any
 * catalog mutation (artworks / print sizes), so the customer web reflects
 * changes immediately instead of waiting for ISR expiry.
 *
 * Secured with the shared REVALIDATE_SECRET header — intentionally NOT
 * origin-checked because the Admin Portal is a different origin by design.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Revalidation is not configured" },
      { status: 503 }
    );
  }

  const provided =
    request.headers.get("x-revalidate-secret") ||
    new URL(request.url).searchParams.get("secret") ||
    "";

  if (!timingSafeEqual(provided, secret)) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  revalidateTag(ARTWORKS_CACHE_TAG, "max");
  revalidateTag(POSTERS_CACHE_TAG, "max");
  revalidateTag(PRINT_SIZES_CACHE_TAG, "max");
  revalidateTag(REVIEWS_CACHE_TAG, "max");
  revalidateTag("layout", "max"); // refresh any layout-level caches

  // Next 16 tag revalidation is stale-while-revalidate by default; pair it with
  // path invalidation so an admin change is visible on the very next page load.
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/posters");

  return NextResponse.json({ ok: true, revalidated: true, at: Date.now() });
}
