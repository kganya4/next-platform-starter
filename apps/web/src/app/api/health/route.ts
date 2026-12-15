import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Liveness + database readiness for uptime checks. Never returns secrets or internals. */
export async function GET() {
  const started = Date.now();
  let database: "ok" | "unavailable" = "ok";
  try {
    await getDb().execute(sql`select 1`);
  } catch (error) {
    console.error("health: database check failed", error);
    database = "unavailable";
  }
  const body = {
    status: database === "ok" ? "ok" : "degraded",
    database,
    env: process.env.APP_ENV ?? "development",
    commit: process.env.COMMIT_REF ?? process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    latencyMs: Date.now() - started,
  };
  return Response.json(body, {
    status: database === "ok" ? 200 : 503,
    headers: { "cache-control": "no-store" },
  });
}
