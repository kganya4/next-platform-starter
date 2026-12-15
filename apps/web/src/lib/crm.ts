import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNotNull, ne } from "drizzle-orm";
import { leadActivities, leads, properties, tours, units, users, withTenant } from "@twinlease/db";
import { LEAD_STAGES, type LeadStage } from "@twinlease/schema";
import { getDb } from "./db";

export const STAGE_LABEL: Record<LeadStage, string> = {
  new: "New",
  contacted: "Contacted",
  tour_scheduled: "Tour scheduled",
  toured: "Toured",
  applied: "Applied",
  leased: "Leased",
  lost: "Lost",
};

export async function listLeads(orgId: string, stage?: LeadStage) {
  return withTenant(getDb(), orgId, async (tx) => {
    const counts = await tx.select({ stage: leads.stage, n: count() }).from(leads).groupBy(leads.stage);
    const rows = await tx
      .select({
        id: leads.id,
        name: leads.name,
        phone: leads.phone,
        email: leads.email,
        stage: leads.stage,
        source: leads.source,
        fit: leads.fit,
        lastActivityAt: leads.lastActivityAt,
        createdAt: leads.createdAt,
        unitNumber: units.number,
        propertyName: properties.name,
      })
      .from(leads)
      .leftJoin(units, eq(units.id, leads.unitId))
      .innerJoin(properties, eq(properties.id, leads.propertyId))
      .where(stage ? eq(leads.stage, stage) : ne(leads.stage, "lost"))
      .orderBy(desc(leads.lastActivityAt))
      .limit(200);
    const nextTours = rows.length
      ? await tx
          .select({ leadId: tours.leadId, startsAt: tours.startsAt, type: tours.type })
          .from(tours)
          .where(
            and(
              inArray(
                tours.leadId,
                rows.map((r) => r.id),
              ),
              ne(tours.status, "cancelled"),
              gte(tours.startsAt, new Date()),
            ),
          )
          .orderBy(asc(tours.startsAt))
      : [];
    const next = new Map<string, { startsAt: Date | null; type: string }>();
    for (const t of nextTours) if (!next.has(t.leadId)) next.set(t.leadId, t);
    return {
      counts: Object.fromEntries(
        LEAD_STAGES.map((s) => [s, counts.find((c) => c.stage === s)?.n ?? 0]),
      ) as Record<LeadStage, number>,
      leads: rows.map((r) => ({ ...r, nextTour: next.get(r.id) ?? null })),
    };
  });
}

export async function getLead(orgId: string, leadId: string) {
  return withTenant(getDb(), orgId, async (tx) => {
    const [lead] = await tx
      .select({
        lead: leads,
        unitNumber: units.number,
        propertyName: properties.name,
        propertySlug: properties.slug,
        timezone: properties.timezone,
      })
      .from(leads)
      .leftJoin(units, eq(units.id, leads.unitId))
      .innerJoin(properties, eq(properties.id, leads.propertyId))
      .where(eq(leads.id, leadId));
    if (!lead) return null;
    const leadTours = await tx
      .select({ tour: tours, unitNumber: units.number })
      .from(tours)
      .leftJoin(units, eq(units.id, tours.unitId))
      .where(eq(tours.leadId, leadId))
      .orderBy(desc(tours.startsAt));
    const activity = await tx
      .select({
        id: leadActivities.id,
        kind: leadActivities.kind,
        body: leadActivities.body,
        createdAt: leadActivities.createdAt,
        actorId: leadActivities.actorId,
      })
      .from(leadActivities)
      .where(eq(leadActivities.leadId, leadId))
      .orderBy(desc(leadActivities.createdAt));
    return { ...lead, tours: leadTours, activity };
  });
}

/** Display names for activity authors. Identity lives outside tenant scope (see 0002 migration). */
export async function userNames(ids: string[]) {
  const unique = [...new Set(ids)];
  if (!unique.length) return new Map<string, string>();
  const rows = await getDb()
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(inArray(users.id, unique));
  return new Map(rows.map((r) => [r.id, r.name]));
}

export async function listUpcomingTours(orgId: string, now = new Date()) {
  return withTenant(getDb(), orgId, (tx) =>
    tx
      .select({
        id: tours.id,
        type: tours.type,
        status: tours.status,
        startsAt: tours.startsAt,
        leadId: leads.id,
        leadName: leads.name,
        phone: leads.phone,
        unitNumber: units.number,
        propertyName: properties.name,
        timezone: properties.timezone,
      })
      .from(tours)
      .innerJoin(leads, eq(leads.id, tours.leadId))
      .innerJoin(properties, eq(properties.id, leads.propertyId))
      .leftJoin(units, eq(units.id, tours.unitId))
      .where(
        and(
          isNotNull(tours.startsAt),
          gte(tours.startsAt, new Date(now.getTime() - 12 * 3_600_000)),
          inArray(tours.status, ["requested", "confirmed"]),
        ),
      )
      .orderBy(asc(tours.startsAt))
      .limit(200),
  );
}

/** Message templates for the agent's own phone and email (no paid texting service needed). */
export function followUpTemplates(o: {
  firstName: string;
  propertyName: string;
  tourWhen?: string;
  unitNumber?: string | null;
  pageUrl: string;
}) {
  const home = o.unitNumber ? `home ${o.unitNumber}` : o.propertyName;
  return {
    confirm: o.tourWhen
      ? `Hi ${o.firstName}, this is ${o.propertyName}. You're confirmed to tour ${home} on ${o.tourWhen}. Reply here if you need to change the time.`
      : `Hi ${o.firstName}, this is ${o.propertyName}. Thanks for your interest in ${home}. When would you like to come see it?`,
    reminder: o.tourWhen
      ? `Hi ${o.firstName}, a reminder that your tour of ${home} is ${o.tourWhen}. See you then!`
      : `Hi ${o.firstName}, just checking in about ${home}. Want to set up a tour?`,
    afterTour: `Hi ${o.firstName}, thanks for touring ${home}. Any questions? You can look at it again in 3D here: ${o.pageUrl}`,
  };
}
