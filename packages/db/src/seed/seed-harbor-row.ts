import { eq } from "drizzle-orm";
import type { Db } from "../client";
import { hashPassword } from "../password";
import * as t from "../schema";
import { HARBOR_ROW_ORG_SLUG, concessions, fees, planHarborRow, property, unitTypes } from "./harbor-row";

export const DEMO_USERS = [
  { email: "demo@twinlease.dev", name: "Dana Demo", role: "owner" },
  { email: "agent@twinlease.dev", name: "Avery Agent", role: "agent" },
] as const;

/**
 * Idempotent: removes the sample organization (cascading to all its rows) and recreates it.
 * Runs as the system connection, outside any tenant scope.
 */
export async function seedHarborRow(db: Db, opts: { anchor?: Date; demoPassword: string }) {
  const plan = planHarborRow(opts.anchor);
  const passwordHash = await hashPassword(opts.demoPassword);

  return db.transaction(async (tx) => {
    await tx.delete(t.organizations).where(eq(t.organizations.slug, HARBOR_ROW_ORG_SLUG));

    const [org] = await tx
      .insert(t.organizations)
      .values({ name: "Harbor Row Demo", slug: HARBOR_ROW_ORG_SLUG, isSample: true })
      .returning();
    const orgId = org!.id;

    for (const u of DEMO_USERS) {
      const [user] = await tx
        .insert(t.users)
        .values({ email: u.email, name: u.name, passwordHash, emailVerifiedAt: new Date() })
        .onConflictDoUpdate({ target: t.users.email, set: { name: u.name, passwordHash } })
        .returning();
      await tx.insert(t.memberships).values({ orgId, userId: user!.id, role: u.role });
    }

    const [portfolio] = await tx
      .insert(t.portfolios)
      .values({ orgId, name: "Pacific Northwest" })
      .returning();
    const [prop] = await tx
      .insert(t.properties)
      .values({
        orgId,
        portfolioId: portfolio!.id,
        ...property,
        address: property.address,
        location: { x: property.lng, y: property.lat },
        dataSource: "sample",
        publishedAt: new Date(),
      })
      .returning();
    const propertyId = prop!.id;

    const [building] = await tx
      .insert(t.buildings)
      .values({
        orgId,
        propertyId,
        name: "Harbor Row",
        footprint: plan.footprint,
        facadePreset: "brick-warm",
      })
      .returning();

    const typeIds = new Map<string, string>();
    for (const ut of unitTypes) {
      const { baseRent: _baseRent, finishes, ...rest } = ut;
      const [row] = await tx
        .insert(t.unitTypes)
        .values({ orgId, propertyId, ...rest, finishes: [...finishes] })
        .returning();
      typeIds.set(ut.code, row!.id);
    }

    const spaceIdByUnit = new Map<string, string>();
    for (const f of plan.floors) {
      const [floor] = await tx
        .insert(t.floors)
        .values({
          orgId,
          buildingId: building!.id,
          level: f.level,
          name: f.name,
          elevationM: f.elevationM,
          heightM: f.heightM,
        })
        .returning();
      const rows = await tx
        .insert(t.spaces)
        .values(
          f.spaces.map((s) => ({
            orgId,
            floorId: floor!.id,
            type: s.type,
            name: s.name,
            polygon: s.polygon,
          })),
        )
        .returning();
      f.spaces.forEach((s, i) => s.unitNumber && spaceIdByUnit.set(s.unitNumber, rows[i]!.id));
    }

    const now = new Date();
    for (const u of plan.units) {
      const [unit] = await tx
        .insert(t.units)
        .values({
          orgId,
          propertyId,
          unitTypeId: typeIds.get(u.typeCode)!,
          spaceId: spaceIdByUnit.get(u.number) ?? null,
          number: u.number,
          status: u.status,
          availableOn: u.availableOn,
          sqft: u.sqft,
          features: u.features,
          accessible: u.accessible,
          externalId: `SAMPLE-${u.number}`,
          syncedAt: now,
        })
        .returning();
      if (u.prices.length) {
        await tx
          .insert(t.priceMatrix)
          .values(u.prices.map((p) => ({ orgId, unitId: unit!.id, ...p, syncedAt: now })));
      }
    }

    await tx.insert(t.fees).values(fees.map((f) => ({ orgId, propertyId, ...f })));
    await tx.insert(t.concessions).values(concessions.map((c) => ({ orgId, propertyId, ...c })));
    await tx.insert(t.twinVersions).values({ orgId, propertyId, version: 1, status: "draft" });
    await tx.insert(t.integrations).values({
      orgId,
      propertyId,
      kind: "pms",
      provider: "mock",
      syncState: "ok",
      lastSyncAt: now,
    });
    await tx
      .insert(t.auditLogs)
      .values({ orgId, action: "seed.harbor_row", targetType: "property", targetId: propertyId });

    return { orgId, propertyId, unitCount: plan.units.length };
  });
}
