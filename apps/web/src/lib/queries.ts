import "server-only";
import { and, asc, count, desc, eq, max, sql } from "drizzle-orm";
import {
  buildings,
  floors,
  integrations,
  properties,
  spaces,
  unitTypes,
  units,
  withTenant,
} from "@twinlease/db";
import { getDb } from "./db";

/** All tenant data reads go through withTenant: Postgres row-level security enforces isolation. */
export function listProperties(orgId: string) {
  return withTenant(getDb(), orgId, (tx) =>
    tx
      .select({
        id: properties.id,
        name: properties.name,
        slug: properties.slug,
        address: properties.address,
        dataSource: properties.dataSource,
        totalUnits: count(units.id),
        availableUnits: sql<number>`count(${units.id}) filter (where ${units.status} = 'available')::int`,
        lastSyncedAt: max(units.syncedAt),
      })
      .from(properties)
      .leftJoin(units, eq(units.propertyId, properties.id))
      .groupBy(properties.id)
      .orderBy(asc(properties.name)),
  );
}

export function getPropertyDetail(orgId: string, propertyId: string) {
  return withTenant(getDb(), orgId, async (tx) => {
    const [property] = await tx.select().from(properties).where(eq(properties.id, propertyId));
    if (!property) return null;
    const types = await tx
      .select()
      .from(unitTypes)
      .where(eq(unitTypes.propertyId, propertyId))
      .orderBy(asc(unitTypes.beds), asc(unitTypes.code));
    const rows = await tx
      .select({
        id: units.id,
        number: units.number,
        status: units.status,
        availableOn: units.availableOn,
        sqft: units.sqft,
        accessible: units.accessible,
        features: units.features,
        syncedAt: units.syncedAt,
        unitTypeId: units.unitTypeId,
        level: floors.level,
      })
      .from(units)
      .leftJoin(spaces, eq(spaces.id, units.spaceId))
      .leftJoin(floors, eq(floors.id, spaces.floorId))
      .where(eq(units.propertyId, propertyId))
      .orderBy(desc(floors.level), asc(units.number));
    const floorRows = await tx
      .select({ level: floors.level, name: floors.name })
      .from(floors)
      .innerJoin(buildings, eq(buildings.id, floors.buildingId))
      .where(eq(buildings.propertyId, propertyId))
      .orderBy(desc(floors.level));
    const [pms] = await tx
      .select()
      .from(integrations)
      .where(and(eq(integrations.propertyId, propertyId), eq(integrations.kind, "pms")));
    return { property, types, units: rows, floors: floorRows, pms: pms ?? null };
  });
}
