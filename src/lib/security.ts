import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { db, ensureDbPragmas } from "@/db";
import { sessions } from "@/db/schema";
import { eq, lt } from "drizzle-orm";

const SESSION_COOKIE_NAME = "fasi_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 days

// ─── Sliding Window In-Memory Rate Limiter ──────────────────────────────────
type RateRecord = { count: number; resetAt: number };
const rateLimitStore = new Map<string, RateRecord>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  // Periodic prune to keep memory bounded
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetAt <= now) rateLimitStore.delete(k);
    }
  }
  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") || "127.0.0.1";
}

// ─── CSRF Origin Check for Mutating Route Handlers ──────────────────────────
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin curl/non-browser or explicit server calls
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

// ─── Password & Token Cryptography ──────────────────────────────────────────
function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "dev-fallback-secret-change-in-env-before-production-deployment"
  );
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "change-me-strong-password";

  const userMatch =
    username.length === expectedUser.length &&
    crypto.timingSafeEqual(Buffer.from(username), Buffer.from(expectedUser));

  const passHashA = crypto.createHash("sha256").update(password).digest();
  const passHashB = crypto.createHash("sha256").update(expectedPass).digest();
  const passMatch = crypto.timingSafeEqual(passHashA, passHashB);

  return userMatch && passMatch;
}

function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");
}

export async function createAdminSession(username: string): Promise<void> {
  await ensureDbPragmas();
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);

  // Clean up expired sessions opportunistically
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.insert(sessions).values({
    tokenHash,
    username,
    expiresAt,
    createdAt: now,
  });

  const isSecure =
    process.env.COOKIE_SECURE === "true" ||
    (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false");

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function verifyAdminSession(): Promise<{ username: string } | null> {
  try {
    await ensureDbPragmas();
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken || rawToken.length < 32) return null;

    const tokenHash = hashSessionToken(rawToken);
    const rows = await db
      .select({
        username: sessions.username,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
      .limit(1);

    const session = rows[0];
    if (!session || session.expiresAt <= Date.now()) {
      return null;
    }
    return { username: session.username };
  } catch {
    return null;
  }
}

export async function destroyAdminSession(): Promise<void> {
  await ensureDbPragmas();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// ─── Magic-Byte Image Validation ────────────────────────────────────────────
export function detectImageMimeFromBytes(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function generateOrderRef(): string {
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `FA-${random}`;
}
