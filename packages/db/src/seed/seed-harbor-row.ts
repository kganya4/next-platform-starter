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
        leasingCriteria: {
          incomeMultiple: 2.5,
          petsAllowed: true,
          occupantsPerBedroom: 2,
          tourLeadMinutes: 120,
          tourHorizonDays: 14,
        },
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
    const unitIdByNumber = new Map<string, string>();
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
      unitIdByNumber.set(u.number, unit!.id);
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
    // Tour hours: Mon–Sat 10:00–18:00, Sun 12:00–17:00, 30-minute tours, two at a time.
    await tx.insert(t.tourAvailability).values(
      [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
        orgId,
        propertyId,
        weekday,
        startMinute: weekday === 0 ? 12 * 60 : 10 * 60,
        endMinute: weekday === 0 ? 17 * 60 : 18 * 60,
        slotMinutes: 30,
        capacity: 2,
      })),
    );

    const [agent] = await tx.select().from(t.users).where(eq(t.users.email, DEMO_USERS[1].email));
    const day = 86_400_000;
    const anchor = (opts.anchor ?? now).getTime();
    for (const l of sampleLeads) {
      const created = new Date(anchor - l.ageDays * day);
      const [lead] = await tx
        .insert(t.leads)
        .values({
          orgId,
          propertyId,
          name: l.name,
          email: l.email,
          phone: l.phone,
          source: l.source,
          stage: l.stage,
          unitId: unitIdByNumber.get(l.unit) ?? null,
          moveInOn: l.moveInOn,
          leaseTermMonths: 12,
          adults: l.adults,
          pets: l.pets,
          monthlyIncomeCents: l.incomeCents,
          fit: { flags: l.flags },
          textConsentAt: l.textConsent ? created : null,
          assignedTo: agent?.id ?? null,
          lastActivityAt: new Date(created.getTime() + l.activities.length * 3_600_000),
          createdAt: created,
        })
        .returning();
      await tx.insert(t.leadActivities).values(
        l.activities.map((a, i) => ({
          orgId,
          leadId: lead!.id,
          kind: a.kind,
          body: a.body,
          createdAt: new Date(created.getTime() + i * 3_600_000),
        })),
      );
      if (l.tourInDays !== undefined) {
        const startsAt = new Date(Math.floor((anchor + l.tourInDays * day) / day) * day + 19 * 3_600_000);
        await tx.insert(t.tours).values({
          orgId,
          leadId: lead!.id,
          unitId: unitIdByNumber.get(l.unit) ?? null,
          type: l.tourType,
          status: l.tourInDays < 0 ? "completed" : "confirmed",
          startsAt,
          endsAt: new Date(startsAt.getTime() + 30 * 60_000),
        });
      }
    }

    await tx
      .insert(t.auditLogs)
      .values({ orgId, action: "seed.harbor_row", targetType: "property", targetId: propertyId });

    return { orgId, propertyId, unitCount: plan.units.length };
  });
}

type SampleLead = {
  name: string;
  email: string | null;
  phone: string;
  source: string;
  stage: (typeof t.leadStageEnum.enumValues)[number];
  unit: string;
  moveInOn: string;
  adults: number;
  pets: string;
  incomeCents: number | null;
  flags: string[];
  textConsent: boolean;
  ageDays: number;
  tourInDays?: number;
  tourType: (typeof t.tourTypeEnum.enumValues)[number];
  activities: { kind: (typeof t.leadActivityKindEnum.enumValues)[number]; body: string }[];
};

/** Sample shoppers. Names are invented; 555-01xx numbers and example.com addresses never reach anyone. */
const sampleLeads: SampleLead[] = [
  {
    name: "Jordan Okafor",
    email: "jordan@example.com",
    phone: "2065550101",
    source: "Twinlease page",
    stage: "new",
    unit: "502",
    moveInOn: "2027-01-15",
    adults: 1,
    pets: "none",
    incomeCents: 780_000,
    flags: [],
    textConsent: true,
    ageDays: 0.1,
    tourInDays: 2,
    tourType: "self_guided",
    activities: [
      { kind: "created", body: "Booked a self-guided tour of home 502 from the 3D page." },
      { kind: "tour_booked", body: "Self-guided tour requested." },
    ],
  },
  {
    name: "Priya Shah",
    email: "priya@example.com",
    phone: "2065550102",
    source: "Twinlease page",
    stage: "contacted",
    unit: "405",
    moveInOn: "2027-01-01",
    adults: 2,
    pets: "dog",
    incomeCents: 1_150_000,
    flags: [],
    textConsent: true,
    ageDays: 1,
    tourInDays: 1,
    tourType: "agent_led",
    activities: [
      { kind: "created", body: "Asked about home 405 from the 3D page." },
      {
        kind: "text_sent",
        body: "Hi Priya, thanks for your interest in 405. Your tour is set for tomorrow.",
      },
      { kind: "note", body: "Has a 40 lb dog. Confirmed pet policy and pet rent." },
    ],
  },
  {
    name: "Marcus Lee",
    email: null,
    phone: "2065550103",
    source: "Zillow",
    stage: "tour_scheduled",
    unit: "603",
    moveInOn: "2026-12-20",
    adults: 1,
    pets: "none",
    incomeCents: null,
    flags: ["move_in_before_available"],
    textConsent: false,
    ageDays: 2,
    tourInDays: 3,
    tourType: "live_video",
    activities: [
      { kind: "created", body: "Lead from Zillow." },
      { kind: "call_logged", body: "Called, left voicemail." },
      { kind: "tour_booked", body: "Video tour booked." },
    ],
  },
  {
    name: "Elena García",
    email: "elena@example.com",
    phone: "2065550104",
    source: "Twinlease page",
    stage: "toured",
    unit: "601",
    moveInOn: "2027-02-01",
    adults: 3,
    pets: "cat",
    incomeCents: 1_400_000,
    flags: [],
    textConsent: true,
    ageDays: 5,
    tourInDays: -1,
    tourType: "agent_led",
    activities: [
      { kind: "created", body: "Booked a tour of home 601." },
      {
        kind: "tour_updated",
        body: "Tour completed. Loved the water view; comparing with one other building.",
      },
      { kind: "email_sent", body: "Sent the application link and the 13-month special." },
    ],
  },
  {
    name: "Tyler Brooks",
    email: "tyler@example.com",
    phone: "2065550105",
    source: "Walk-in",
    stage: "applied",
    unit: "304",
    moveInOn: "2027-01-05",
    adults: 2,
    pets: "none",
    incomeCents: 950_000,
    flags: [],
    textConsent: true,
    ageDays: 8,
    tourInDays: -4,
    tourType: "self_guided",
    activities: [
      { kind: "created", body: "Walk-in." },
      { kind: "stage_changed", body: "Applied." },
    ],
  },
  {
    name: "Hannah Kim",
    email: "hannah@example.com",
    phone: "2065550106",
    source: "Twinlease page",
    stage: "new",
    unit: "208",
    moveInOn: "2027-01-10",
    adults: 1,
    pets: "none",
    incomeCents: 380_000,
    flags: ["income_below_published_ratio"],
    textConsent: true,
    ageDays: 0.4,
    tourType: "self_guided",
    activities: [{ kind: "created", body: "Asked a question about the studio on floor 2." }],
  },
  {
    name: "Sam Rivera",
    email: "sam@example.com",
    phone: "2065550107",
    source: "Twinlease page",
    stage: "lost",
    unit: "505",
    moveInOn: "2026-12-30",
    adults: 2,
    pets: "none",
    incomeCents: null,
    flags: [],
    textConsent: false,
    ageDays: 12,
    tourType: "self_guided",
    activities: [
      { kind: "created", body: "Asked about 505." },
      { kind: "stage_changed", body: "Lost: signed elsewhere." },
    ],
  },
];
