import { NextResponse } from "next/server";
import { db, ensureDbPragmas } from "@/db";
import { artworks } from "@/db/schema";
import { count } from "drizzle-orm";

export async function GET() {
  try {
    await ensureDbPragmas();
    const res = await db.select({ total: count() }).from(artworks);
    return NextResponse.json({
      ok: true,
      artworksCount: res[0]?.total ?? 0,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Healthcheck failed:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
