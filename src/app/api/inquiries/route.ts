import { NextResponse } from "next/server";
import { z } from "zod";
import { db, ensureDbPragmas } from "@/db";
import { artworks, inquiries, posters, printSizes, type OrderItem } from "@/db/schema";
import { inArray } from "drizzle-orm";
import {
  checkRateLimit,
  generateOrderRef,
  getClientIp,
  verifySameOrigin,
} from "@/lib/security";
import { buildWhatsAppUrl, formatOrderMessage } from "@/lib/whatsapp";
import type { CurrencyCode } from "@/lib/currency";

// One order line: an ORIGINAL, a museum PRINT of an artwork, or a POSTER in a chosen size.
const OrderLineSchema = z.object({
  artworkId: z.number().int().nonnegative().optional().default(0),
  posterId: z.number().int().positive().optional(),
  variant: z.enum(["original", "print", "poster"]),
  printSizeId: z.number().int().positive().optional(),
});

const OrderRequestSchema = z.object({
  lines: z.array(OrderLineSchema).min(1).max(20),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().max(40).optional().default(""),
  customerCity: z.string().trim().max(120).optional().default(""),
  currency: z.enum(["INR", "USD"]),
  note: z.string().trim().max(500).optional().default(""),
});

function priceOf(
  currency: CurrencyCode,
  entry: { priceInr: number; priceUsd: number }
): number {
  return currency === "USD" ? entry.priceUsd : entry.priceInr;
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`order:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = OrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your order details.", details: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const data = parsed.data;
  await ensureDbPragmas();

  const artworkIds = Array.from(
    new Set(data.lines.filter((l) => l.artworkId > 0).map((l) => l.artworkId))
  );
  const posterIds = Array.from(
    new Set(data.lines.filter((l) => l.posterId).map((l) => l.posterId as number))
  );
  const sizeIds = Array.from(
    new Set(
      data.lines
        .filter((l) => (l.variant === "print" || l.variant === "poster") && l.printSizeId)
        .map((l) => l.printSizeId as number)
    )
  );

  const [artRows, posterRows, sizeRows] = await Promise.all([
    artworkIds.length > 0
      ? db.select().from(artworks).where(inArray(artworks.id, artworkIds))
      : Promise.resolve([]),
    posterIds.length > 0
      ? db.select().from(posters).where(inArray(posters.id, posterIds))
      : Promise.resolve([]),
    sizeIds.length > 0
      ? db.select().from(printSizes).where(inArray(printSizes.id, sizeIds))
      : Promise.resolve([]),
  ]);

  const artById = new Map(artRows.map((a) => [a.id, a]));
  const posterById = new Map(posterRows.map((p) => [p.id, p]));
  const sizeById = new Map(sizeRows.map((s) => [s.id, s]));

  // Server-side pricing — client prices are never trusted.
  const items: OrderItem[] = [];
  let estimatedTotal = 0;

  for (const line of data.lines) {
    if (line.variant === "poster") {
      const poster = line.posterId ? posterById.get(line.posterId) : undefined;
      if (!poster || !poster.active) {
        return NextResponse.json(
          { error: "Selected poster is unavailable." },
          { status: 404 }
        );
      }
      const size = line.printSizeId ? sizeById.get(line.printSizeId) : undefined;
      if (!size || size.kind !== "poster" || !size.active) {
        return NextResponse.json(
          { error: "Selected poster size is unavailable." },
          { status: 409 }
        );
      }
      const price = priceOf(data.currency, size);
      estimatedTotal += price;
      items.push({
        artworkId: 0,
        posterId: poster.id,
        variant: "poster",
        printSizeId: size.id,
        title: poster.title,
        catalogNumber: poster.code,
        printLabel: `${size.label} (${size.dimensions})`,
        price,
      });
      continue;
    }

    const art = artById.get(line.artworkId);
    if (!art) {
      return NextResponse.json(
        { error: `Artwork #${line.artworkId} not found.` },
        { status: 404 }
      );
    }

    if (line.variant === "original") {
      if (art.status !== "available") {
        return NextResponse.json(
          { error: `"${art.title}" is no longer available as an original.` },
          { status: 409 }
        );
      }
      const price = priceOf(data.currency, art);
      estimatedTotal += price;
      items.push({
        artworkId: art.id,
        variant: "original",
        title: art.title,
        catalogNumber: art.catalogNumber,
        price,
      });
    } else {
      if (!art.printsAvailable) {
        return NextResponse.json(
          { error: `Prints of "${art.title}" are not currently offered.` },
          { status: 409 }
        );
      }
      const size = line.printSizeId ? sizeById.get(line.printSizeId) : undefined;
      if (!size || size.kind !== "print" || !size.active) {
        return NextResponse.json(
          { error: "Selected print size is unavailable." },
          { status: 409 }
        );
      }
      const price = priceOf(data.currency, size);
      estimatedTotal += price;
      items.push({
        artworkId: art.id,
        variant: "print",
        printSizeId: size.id,
        title: art.title,
        catalogNumber: art.catalogNumber,
        printLabel: `${size.label} (${size.dimensions})`,
        price,
      });
    }
  }

  const orderRef = generateOrderRef();
  const now = Date.now();
  const whatsappMessage = formatOrderMessage({
    orderRef,
    customerName: data.customerName,
    customerCity: data.customerCity,
    currency: data.currency,
    items,
    total: estimatedTotal,
    note: data.note,
  });

  const hasPoster = items.some((i) => i.variant === "poster");
  const type = items.length === 1 ? (hasPoster ? "poster" : "artwork") : "bag";

  await db.insert(inquiries).values({
    orderRef,
    type,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    customerEmail: "",
    currency: data.currency,
    estimatedTotal,
    artworkIdsJson: JSON.stringify(artworkIds),
    itemsJson: JSON.stringify(items),
    customizationJson: JSON.stringify({ city: data.customerCity, note: data.note }),
    whatsappMessage,
    status: "pending_whatsapp",
    notes: "",
    createdAt: now,
    updatedAt: now,
  });

  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  return NextResponse.json(
    {
      ok: true,
      orderRef,
      estimatedTotal,
      currency: data.currency,
      items,
      whatsappMessage,
      whatsappUrl,
    },
    { status: 201 }
  );
}
