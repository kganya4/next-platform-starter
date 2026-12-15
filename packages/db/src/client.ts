import { sql } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Name of the Postgres role that tenant-scoped queries run as. Created in migration 0002. */
export const TENANT_ROLE = "twinlease_tenant";

export function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and run `pnpm bootstrap`.");
  }
  return normalizeUrl(url);
}

/**
 * Hosted Postgres (Neon) hands out URLs with `channel_binding=require`, which postgres.js does not
 * understand and would forward to the server as an unknown setting. TLS stays required via sslmode.
 */
export function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    u.searchParams.delete("channel_binding");
    return u.toString();
  } catch {
    return url;
  }
}

export function createDb(url = databaseUrl(), options: { max?: number } = {}) {
  // Transaction-mode poolers (Neon "-pooler" hosts) cannot keep prepared statements between queries.
  const pooled = /-pooler\./.test(url);
  const client = postgres(normalizeUrl(url), {
    max: options.max ?? 10,
    onnotice: () => {},
    prepare: !pooled,
  });
  const db = drizzle(client, { schema, casing: "snake_case" });
  return { db, client, close: () => client.end({ timeout: 5 }) };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Run `fn` with row-level security enforced for one organization.
 *
 * Inside the transaction the connection switches to the unprivileged tenant role and sets
 * `app.org_id`; RLS policies then hide every row from other organizations, and inserts for another
 * organization fail. Both settings are transaction-local, so pooled connections never leak them.
 */
export async function withTenant<T>(db: Db, orgId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
  if (!UUID.test(orgId)) throw new Error("withTenant: orgId must be a UUID");
  return db.transaction(async (tx) => {
    await tx.execute(sql.raw(`SET LOCAL ROLE ${TENANT_ROLE}`));
    await tx.execute(sql`select set_config('app.org_id', ${orgId}, true)`);
    return fn(tx);
  });
}
