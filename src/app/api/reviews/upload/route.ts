import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { checkRateLimit, detectImageMimeFromBytes, getClientIp, verifySameOrigin } from "@/lib/security";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB per feedback photo
const UPLOAD_DIR = path.resolve(process.cwd(), "storage", "uploads");

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const ip = await getClientIp();
  const limit = checkRateLimit(`review-upload:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many image uploads. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart body" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Image must be under 5 MB" }, { status: 413 });
  }

  const rawBuf = Buffer.from(await file.arrayBuffer());
  if (!detectImageMimeFromBytes(rawBuf)) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, or WebP image" },
      { status: 415 }
    );
  }

  const filename = `${crypto.randomUUID()}.webp`;
  let webpBuf: Buffer;
  try {
    webpBuf = await sharp(rawBuf)
      .rotate()
      .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return NextResponse.json({ error: "Could not process image" }, { status: 422 });
  }

  // On serverless hosts (Vercel), persist to Vercel Blob when configured so
  // feedback photos survive across instances and deployments.
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    try {
      const blob = await put(`reviews/${filename}`, webpBuf, {
        access: "public",
        contentType: "image/webp",
        token: blobToken,
      });
      return NextResponse.json({ imageUrl: blob.url }, { status: 201 });
    } catch {
      return NextResponse.json({ error: "Cloud upload failed" }, { status: 502 });
    }
  }

  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, filename), webpBuf);
  } catch {
    return NextResponse.json({ error: "Could not save image" }, { status: 500 });
  }

  return NextResponse.json({ imageUrl: `/api/media/${filename}` }, { status: 201 });
}
