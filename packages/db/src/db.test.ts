/**
 * Integration tests against a real Postgres (DATABASE_URL). CI provides one; locally run `pnpm bootstrap`.
 */
import { randomUUID } from "node:crypto";
import { and, count, eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDb, withTenant } from "./client";
import * as t from "./schema";
import { planHarborRow } from "./seed/harbor-row";
import { seedHarborRow } from "./seed/seed-harbor-row";

/** Drizzle wraps driver errors; the Postgres message is on `cause`. */
async function pgError(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    const err = e as Error & { cause?: Error };
    return err.cause?.message ?? err.message;
  }
  throw new Error("expected the query to fail");
}

const hasDb = Boolean(process.env.DATABASE_URL);
const d = hasDb ? describe : describe.skip;

d("database", () => {
  const { db, close } = hasDb ? createDb(undefined, { max: 4 }) : ({} as ReturnType<typeof createDb>);
  const orgA = randomUUID();
  const orgB = randomUUID();

  beforeAll(async () => {
    for (const [id, name] of [
      [orgA, "Test Org A"],
      [orgB, "Test Org B"],
    ] as const) {
      await db.insert(t.organizations).values({ id, name, slug: `test-${id}` });
      await db.insert(t.portfolios).values({ orgId: id, name: `${name} portfolio` });
    }
  });

  afterAll(async () => {
    await db.delete(t.organizations).where(sql`${t.organizations.id} in (${orgA}, ${orgB})`);
    await close();
  });

  it("enables row-level security on every table that has an org_id", async () => {
    const rows = await db.execute<{ table_name: string; rls: boolean; policies: number }>(sql`
      select c.relname as table_name, c.relrowsecurity as rls,
        (select count(*)::int from pg_policies p where p.tablename = c.relname and p.schemaname = 'public') as policies
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
      where c.relkind = 'r'
        and exists (select 1 from information_schema.columns col
                    where col.table_schema = 'public' and col.table_name = c.relname and col.column_name = 'org_id')`);
    expect(rows.length).toBeGreaterThan(15);
    // memberships is an identity table read by the auth layer before a tenant is known (D-005).
    const unprotected = rows
      .filter((r) => r.table_name !== "memberships" && (!r.rls || r.policies < 1))
      .map((r) => r.table_name);
    expect(unprotected).toEqual([]);
  });

  it("shows a tenant only its own rows", async () => {
    const seen = await withTenant(db, orgA, (tx) => tx.select().from(t.portfolios));
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((p) => p.orgId === orgA)).toBe(true);
  });

  it("rejects writes into another tenant", async () => {
    expect(
      await pgError(
        withTenant(db, orgA, (tx) => tx.insert(t.portfolios).values({ orgId: orgB, name: "sneaky" })),
      ),
    ).toMatch(/row-level security/);
  });

  it("cannot update or delete another tenant's rows", async () => {
    await withTenant(db, orgA, async (tx) => {
      await tx.update(t.portfolios).set({ name: "hijacked" }).where(eq(t.portfolios.orgId, orgB));
      await tx.delete(t.portfolios).where(eq(t.portfolios.orgId, orgB));
    });
    const [b] = await db
      .select({ n: count() })
      .from(t.portfolios)
      .where(and(eq(t.portfolios.orgId, orgB), eq(t.portfolios.name, "Test Org B portfolio")));
    expect(b!.n).toBe(1);
  });

  it("denies tenant access to identity tables", async () => {
    expect(await pgError(withTenant(db, orgA, (tx) => tx.select().from(t.users)))).toMatch(
      /permission denied/,
    );
  });

  it("keeps the audit log append-only for tenants", async () => {
    await withTenant(db, orgA, (tx) => tx.insert(t.auditLogs).values({ orgId: orgA, action: "test.write" }));
    expect(
      await pgError(withTenant(db, orgA, (tx) => tx.delete(t.auditLogs).where(eq(t.auditLogs.orgId, orgA)))),
    ).toMatch(/permission denied/);
  });

  it("sees nothing without a tenant set", async () => {
    const rows = await db.transaction(async (tx) => {
      await tx.execute(sql.raw("SET LOCAL ROLE twinlease_tenant"));
      return tx.select().from(t.portfolios);
    });
    expect(rows).toEqual([]);
  });

  it("does not leak tenant settings to the next query on a pooled connection", async () => {
    await withTenant(db, orgA, (tx) => tx.select().from(t.portfolios));
    const [row] = await db.execute<{ role: string; org: string | null }>(
      sql`select current_user as role, nullif(current_setting('app.org_id', true), '') as org`,
    );
    expect(row!.role).not.toBe("twinlease_tenant");
    expect(row!.org).toBeNull();
  });

  it("rejects a non-UUID tenant id", async () => {
    await expect(withTenant(db, "1' or '1'='1", async () => 1)).rejects.toThrow(/UUID/);
  });

  it("seeds Harbor Row idempotently", async () => {
    // Same password the dev/E2E environment uses, so this test leaves the demo login working.
    const demoPassword = process.env.SEED_DEMO_PASSWORD || "harbor-row-demo";
    await seedHarborRow(db, { demoPassword });
    const { orgId, unitCount } = await seedHarborRow(db, { demoPassword });
    expect(unitCount).toBe(40);
    const units = await withTenant(db, orgId, (tx) => tx.select().from(t.units));
    expect(units).toHaveLength(40);
    const [org] = await db.select().from(t.organizations).where(eq(t.organizations.id, orgId));
    expect(org!.isSample).toBe(true);
  });
});

describe("Harbor Row plan", () => {
  it("is deterministic for a fixed anchor", () => {
    const a = planHarborRow(new Date("2026-12-15T00:00:00Z"));
    const b = planHarborRow(new Date("2026-12-15T00:00:00Z"));
    expect(a).toEqual(b);
  });
  it("has 6 floors, 40 units, available units with prices and no overlapping spaces", () => {
    const plan = planHarborRow(new Date("2026-12-15T00:00:00Z"));
    expect(plan.floors).toHaveLength(6);
    expect(plan.units).toHaveLength(40);
    const available = plan.units.filter((u) => u.status === "available");
    expect(available.length).toBeGreaterThan(0);
    expect(available.every((u) => u.prices.length > 0 && u.availableOn)).toBe(true);
    expect(plan.units.filter((u) => u.status === "occupied").every((u) => u.prices.length === 0)).toBe(true);

    for (const f of plan.floors) {
      const boxes = f.spaces.map((s) => {
        const xs = s.polygon.map((p) => p[0]);
        const ys = s.polygon.map((p) => p[1]);
        return {
          name: s.name,
          x0: Math.min(...xs),
          x1: Math.max(...xs),
          y0: Math.min(...ys),
          y1: Math.max(...ys),
        };
      });
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          const overlap = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
          expect(overlap, `${a.name} overlaps ${b.name}`).toBe(false);
        }
    }
  });
});

describe("normalizeUrl", () => {
  it("drops channel_binding and keeps sslmode", async () => {
    const { normalizeUrl } = await import("./client");
    expect(
      normalizeUrl(
        "postgresql://u:p@ep-x-pooler.us-east-1.aws.neon.tech/db?sslmode=require&channel_binding=require",
      ),
    ).toBe("postgresql://u:p@ep-x-pooler.us-east-1.aws.neon.tech/db?sslmode=require");
  });
});
