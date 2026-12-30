import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client;
  pragmasInitialized?: boolean;
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL || "file:./data/fasi-arts.db";
  if (url.startsWith("file:")) {
    // Statically scoped to <cwd>/data so build output tracing stays contained.
    // Custom absolute DATABASE_URL locations must be pre-created by the host.
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }
  return url;
}

const client =
  globalForDb.libsqlClient ??
  createClient({
    url: getDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.libsqlClient = client;
}

export async function ensureDbPragmas() {
  if (globalForDb.pragmasInitialized) return;
  const url = process.env.DATABASE_URL || "file:./data/fasi-arts.db";
  if (url.startsWith("file:")) {
    try {
      await client.execute("PRAGMA journal_mode = WAL;");
      await client.execute("PRAGMA busy_timeout = 5000;");
      await client.execute("PRAGMA synchronous = NORMAL;");
      await client.execute("PRAGMA foreign_keys = ON;");
      await client.execute("PRAGMA temp_store = MEMORY;");
    } catch {
      // Ignore pragma errors on non-local drivers
    }
  }
  globalForDb.pragmasInitialized = true;
}

export const db = drizzle({ client, schema });
