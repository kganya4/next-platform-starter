import "server-only";
import { and, asc, eq, gte, inArray, isNotNull, ne } from "drizzle-orm";
import {
  floors,
  fees as feesTable,
  leadActivities,
  leads,
  priceMatrix,
  properties,
  spaces,
  tourAvailability,
  tours,
  unitTypes,
  units,
  withTenant,
} from "@twinlease/db";
import {
  DEFAULT_CRITERIA,
  assessFit,
  bookableSlots,
  pickRent,
  quoteMonthly,
  type LeasingCriteria,
  type TourRequestInput,
} from "@twinlease/schema";
import { getDb } from "./db";

/**
 * Public (no sign-in) reads for the shopper page. The property is found by its public slug with the
 * system connection (slug lookup only, published properties only); everything else is read inside
 * that property's tenant scope.
 */
async function findPublished(slug: string) {
  const [p] = await getDb()
    .select({ id: properties.id, orgId: properties.orgId })
    .from(properties)
    .where(and(eq(properties.slug, slug), isNotNull(properties.publishedAt)));
  return p ?? null;
}

export type PublicHome = {
  number: string;
  level: number;
  typeCode: string;
  typeName: string;
  beds: number;
  baths: number;
  sqft: number;
  availableOn: string | null;
  features: string[];
  accessible: boolean;
  rentCents: number;
  totalCents: number;
  feeLines: { label: string; cents: number }[];
};

export async function getPublicListing(slug: string, now = new Date()) {
  const found = await findPublished(slug);
  if (!found) return null;
  return withTenant(getDb(), found.orgId, async (tx) => {
    const [property] = await tx.select().from(properties).where(eq(properties.id, found.id));
    if (!property) return null;
    const types = await tx.select().from(unitTypes).where(eq(unitTypes.propertyId, found.id));
    const typeById = new Map(types.map((t) => [t.id, t]));
    const rows = await tx
      .select({
        id: units.id,
        number: units.number,
        status: units.status,
        availableOn: units.availableOn,
        sqft: units.sqft,
        features: units.features,
        accessible: units.accessible,
        unitTypeId: units.unitTypeId,
        level: floors.level,
      })
      .from(units)
      .leftJoin(spaces, eq(spaces.id, units.spaceId))
      .leftJoin(floors, eq(floors.id, spaces.floorId))
      .where(and(eq(units.propertyId, found.id), inArray(units.status, ["available", "notice"])))
      .orderBy(asc(units.number));
    const prices = rows.length
      ? await tx
          .select()
          .from(priceMatrix)
          .where(
            inArray(
              priceMatrix.unitId,
              rows.map((r) => r.id),
            ),
          )
      : [];
    const fees = await tx.select().from(feesTable).where(eq(feesTable.propertyId, found.id));
    const homes: PublicHome[] = [];
    for (const r of rows) {
      const t = typeById.get(r.unitTypeId);
      const rent = pickRent(
        prices.filter((p) => p.unitId === r.id),
        12,
        r.availableOn,
      );
      if (!t || rent === null) continue;
      const q = quoteMonthly(rent, fees);
      homes.push({
        number: r.number,
        level: r.level ?? 0,
        typeCode: t.code,
        typeName: t.name,
        beds: t.beds,
        baths: t.baths,
        sqft: r.sqft ?? t.sqftMin,
        availableOn: r.availableOn,
        features: r.features ?? [],
        accessible: r.accessible,
        rentCents: q.rentCents,
        totalCents: q.totalCents,
        feeLines: q.lines,
      });
    }
    const criteria: LeasingCriteria = { ...DEFAULT_CRITERIA, ...property.leasingCriteria };
    const slots = await openSlots(tx, found.id, property.timezone, criteria, now);
    return {
      property: {
        slug: property.slug,
        name: property.name,
        address: property.address,
        timezone: property.timezone,
        isSample: property.dataSource === "sample",
        walkthroughUrl: property.walkthroughUrl,
        criteria,
      },
      types: types.map((t) => ({ code: t.code, name: t.name, beds: t.beds })),
      homes,
      slots,
    };
  });
}

type Tx = Parameters<Parameters<typeof withTenant>[2]>[0];

async function openSlots(tx: Tx, propertyId: string, timeZone: string, criteria: LeasingCriteria, now: Date) {
  const rules = await tx.select().from(tourAvailability).where(eq(tourAvailability.propertyId, propertyId));
  const booked = await tx
    .select({ startsAt: tours.startsAt })
    .from(tours)
    .innerJoin(leads, eq(leads.id, tours.leadId))
    .where(
      and(
        eq(leads.propertyId, propertyId),
        ne(tours.status, "cancelled"),
        isNotNull(tours.startsAt),
        gte(tours.startsAt, now),
      ),
    );
  return bookableSlots({
    rules,
    booked: booked.flatMap((b) => (b.startsAt ? [{ startsAt: b.startsAt }] : [])),
    timeZone,
    now,
    criteria,
  });
}

export type TourRequestResult =
  { ok: true; leadId: string; startsAt: string } | { ok: false; error: "not_found" | "slot_taken" };

/** Creates the lead, its tour and the first timeline entries in one transaction. */
export async function createTourRequest(
  input: TourRequestInput,
  now = new Date(),
): Promise<TourRequestResult> {
  const found = await findPublished(input.propertySlug);
  if (!found) return { ok: false, error: "not_found" };
  return withTenant(getDb(), found.orgId, async (tx) => {
    const [property] = await tx.select().from(properties).where(eq(properties.id, found.id));
    if (!property) return { ok: false as const, error: "not_found" as const };
    const criteria: LeasingCriteria = { ...DEFAULT_CRITERIA, ...property.leasingCriteria };
    const slots = await openSlots(tx, found.id, property.timezone, criteria, now);
    const start = new Date(input.startsAt).toISOString();
    const slot = slots.find((s) => s.startsAt === start);
    if (!slot) return { ok: false as const, error: "slot_taken" as const };

    let unit: { id: string; availableOn: string | null; beds: number } | undefined;
    let totalCents: number | undefined;
    if (input.unitNumber) {
      const [u] = await tx
        .select({ id: units.id, availableOn: units.availableOn, beds: unitTypes.beds })
        .from(units)
        .innerJoin(unitTypes, eq(unitTypes.id, units.unitTypeId))
        .where(and(eq(units.propertyId, found.id), eq(units.number, input.unitNumber)));
      unit = u;
      if (u) {
        const rows = await tx.select().from(priceMatrix).where(eq(priceMatrix.unitId, u.id));
        const rent = pickRent(rows, input.leaseTermMonths ?? 12, input.moveInOn ?? u.availableOn);
        const fees = await tx.select().from(feesTable).where(eq(feesTable.propertyId, found.id));
        const petCount = input.pets === "none" ? 0 : input.pets === "cat_and_dog" ? 2 : 1;
        if (rent !== null)
          totalCents = quoteMonthly(rent, fees, { adults: input.adults, pets: petCount }).totalCents;
      }
    }
    const monthlyIncomeCents =
      input.monthlyIncome !== undefined ? Math.round(input.monthlyIncome * 100) : undefined;
    const flags = assessFit(
      {
        monthlyIncomeCents,
        totalMonthlyCents: totalCents,
        pets: input.pets,
        adults: input.adults,
        bedrooms: unit?.beds,
        moveInOn: input.moveInOn,
        availableOn: unit?.availableOn,
      },
      criteria,
    );

    const [lead] = await tx
      .insert(leads)
      .values({
        orgId: found.orgId,
        propertyId: found.id,
        name: input.name,
        phone: input.phone,
        email: input.email ?? null,
        source: "Twinlease page",
        stage: "tour_scheduled",
        unitId: unit?.id ?? null,
        moveInOn: input.moveInOn ?? null,
        leaseTermMonths: input.leaseTermMonths ?? null,
        adults: input.adults,
        pets: input.pets,
        monthlyIncomeCents: monthlyIncomeCents ?? null,
        fit: { flags },
        textConsentAt: input.textConsent ? now : null,
        lastActivityAt: now,
        // Leads that never convert are purged after a year (retention job, M8).
        retainUntil: new Date(now.getTime() + 365 * 86_400_000),
      })
      .returning({ id: leads.id });
    const startsAt = new Date(slot.startsAt);
    await tx.insert(tours).values({
      orgId: found.orgId,
      leadId: lead!.id,
      unitId: unit?.id ?? null,
      type: input.type,
      status: "requested",
      startsAt,
      endsAt: new Date(slot.endsAt),
    });
    await tx.insert(leadActivities).values([
      {
        orgId: found.orgId,
        leadId: lead!.id,
        kind: "created",
        body: input.unitNumber
          ? `Booked a tour of home ${input.unitNumber} from the Twinlease page.`
          : "Booked a tour from the Twinlease page.",
      },
      {
        orgId: found.orgId,
        leadId: lead!.id,
        kind: "tour_booked",
        body: `${TOUR_LABEL[input.type]} requested.`,
      },
    ]);
    return { ok: true as const, leadId: lead!.id, startsAt: slot.startsAt };
  });
}

export const TOUR_LABEL = {
  self_guided: "Self-guided tour",
  agent_led: "Tour with an agent",
  live_video: "Video tour",
} as const;
