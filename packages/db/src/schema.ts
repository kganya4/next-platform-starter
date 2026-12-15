/**
 * Core data model (brief section 6).
 *
 * Conventions
 * - Every tenant-owned table carries `org_id` and is protected by Postgres row-level security
 *   (see drizzle/0002_row_level_security.sql and DECISIONS.md D-005). A test asserts this.
 * - Money is integer cents. Dates without a time are `date` columns, returned as "YYYY-MM-DD" strings.
 * - Floor-plan geometry is stored in building-local metres as JSON rings; the property's
 *   real-world position is a PostGIS point.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  doublePrecision,
  geometry,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  BED_STATUSES,
  DATA_SOURCES,
  FEE_BASES,
  FEE_CADENCES,
  FEE_KINDS,
  INTEGRATION_KINDS,
  LEAD_ACTIVITY_KINDS,
  LEAD_STAGES,
  MEDIA_KINDS,
  ROLES,
  SPACE_TYPES,
  SYNC_STATES,
  TOUR_STATUSES,
  TOUR_TYPES,
  TWIN_VERSION_STATUSES,
  UNIT_STATUSES,
  type ConcessionRule,
  type LeasingCriteria,
} from "@twinlease/schema";

export const roleEnum = pgEnum("role", ROLES);
export const spaceTypeEnum = pgEnum("space_type", SPACE_TYPES);
export const unitStatusEnum = pgEnum("unit_status", UNIT_STATUSES);
export const bedStatusEnum = pgEnum("bed_status", BED_STATUSES);
export const feeKindEnum = pgEnum("fee_kind", FEE_KINDS);
export const feeCadenceEnum = pgEnum("fee_cadence", FEE_CADENCES);
export const feeBasisEnum = pgEnum("fee_basis", FEE_BASES);
export const mediaKindEnum = pgEnum("media_kind", MEDIA_KINDS);
export const twinStatusEnum = pgEnum("twin_version_status", TWIN_VERSION_STATUSES);
export const tourTypeEnum = pgEnum("tour_type", TOUR_TYPES);
export const tourStatusEnum = pgEnum("tour_status", TOUR_STATUSES);
export const integrationKindEnum = pgEnum("integration_kind", INTEGRATION_KINDS);
export const syncStateEnum = pgEnum("sync_state", SYNC_STATES);
export const dataSourceEnum = pgEnum("data_source", DATA_SOURCES);
export const leadStageEnum = pgEnum("lead_stage", LEAD_STAGES);
export const leadActivityKindEnum = pgEnum("lead_activity_kind", LEAD_ACTIVITY_KINDS);

const pk = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const orgId = () =>
  uuid("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" });

export type Ring = [number, number][];
export type Address = {
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

// ---------------------------------------------------------------------------
// Identity and tenancy (not row-level secured: read by the auth layer before a tenant is known)
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: pk(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  /** bcrypt hash; null for SSO-only users. */
  passwordHash: text("password_hash"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const organizations = pgTable("organizations", {
  id: pk(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  /** True for demo/sample orgs. Everything inside is shown with a "Sample data" label. */
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const memberships = pgTable(
  "memberships",
  {
    orgId: orgId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: roleEnum("role").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.orgId, t.userId] }), index("memberships_user_idx").on(t.userId)],
);

// ---------------------------------------------------------------------------
// Portfolio and physical model
// ---------------------------------------------------------------------------

export const portfolios = pgTable("portfolios", {
  id: pk(),
  orgId: orgId(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const properties = pgTable(
  "properties",
  {
    id: pk(),
    orgId: orgId(),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    /** Globally unique: used in public URLs. */
    slug: text("slug").notNull().unique(),
    address: jsonb("address").$type<Address>().notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    location: geometry("location", { type: "point", mode: "xy", srid: 4326 }).notNull(),
    timezone: text("timezone").notNull(),
    jurisdiction: text("jurisdiction").notNull(),
    /** Published leasing criteria used for pre-qualification (see @twinlease/schema leasing.ts). */
    leasingCriteria: jsonb("leasing_criteria").$type<LeasingCriteria>(),
    /** Optional walkthrough link (Matterport or similar) shown on the shopper page. */
    walkthroughUrl: text("walkthrough_url"),
    dataSource: dataSourceEnum("data_source").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("properties_org_idx").on(t.orgId),
    index("properties_location_idx").using("gist", t.location),
  ],
);

export const buildings = pgTable("buildings", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  footprint: jsonb("footprint").$type<Ring>().notNull(),
  facadePreset: text("facade_preset").notNull().default("brick-warm"),
  createdAt: createdAt(),
});

export const floors = pgTable(
  "floors",
  {
    id: pk(),
    orgId: orgId(),
    buildingId: uuid("building_id")
      .notNull()
      .references(() => buildings.id, { onDelete: "cascade" }),
    level: integer("level").notNull(),
    name: text("name").notNull(),
    elevationM: real("elevation_m").notNull(),
    heightM: real("height_m").notNull(),
  },
  (t) => [uniqueIndex("floors_building_level_uq").on(t.buildingId, t.level)],
);

export const spaces = pgTable(
  "spaces",
  {
    id: pk(),
    orgId: orgId(),
    floorId: uuid("floor_id")
      .notNull()
      .references(() => floors.id, { onDelete: "cascade" }),
    type: spaceTypeEnum("type").notNull(),
    name: text("name").notNull(),
    polygon: jsonb("polygon").$type<Ring>().notNull(),
  },
  (t) => [index("spaces_floor_idx").on(t.floorId)],
);

export const unitTypes = pgTable(
  "unit_types",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    beds: integer("beds").notNull(),
    baths: real("baths").notNull(),
    sqftMin: integer("sqft_min").notNull(),
    sqftMax: integer("sqft_max").notNull(),
    finishes: jsonb("finishes").$type<string[]>().notNull().default([]),
  },
  (t) => [uniqueIndex("unit_types_property_code_uq").on(t.propertyId, t.code)],
);

export const units = pgTable(
  "units",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    unitTypeId: uuid("unit_type_id")
      .notNull()
      .references(() => unitTypes.id, { onDelete: "restrict" }),
    spaceId: uuid("space_id").references(() => spaces.id, { onDelete: "set null" }),
    number: text("number").notNull(),
    status: unitStatusEnum("status").notNull(),
    availableOn: date("available_on"),
    sqft: integer("sqft").notNull(),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    accessible: boolean("accessible").notNull().default(false),
    /** The unit's id in the property management system. */
    externalId: text("external_id"),
    /** When this row last matched the PMS. Drives the "last updated" label. */
    syncedAt: timestamp("synced_at", { withTimezone: true }),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("units_property_number_uq").on(t.propertyId, t.number),
    index("units_property_status_idx").on(t.propertyId, t.status),
  ],
);

export const beds = pgTable("beds", {
  id: pk(),
  orgId: orgId(),
  unitId: uuid("unit_id")
    .notNull()
    .references(() => units.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  status: bedStatusEnum("status").notNull(),
});

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------

export const priceMatrix = pgTable(
  "price_matrix",
  {
    id: pk(),
    orgId: orgId(),
    unitId: uuid("unit_id")
      .notNull()
      .references(() => units.id, { onDelete: "cascade" }),
    moveInDate: date("move_in_date").notNull(),
    termMonths: integer("term_months").notNull(),
    rentCents: integer("rent_cents").notNull(),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("price_matrix_unit_date_term_uq").on(t.unitId, t.moveInDate, t.termMonths)],
);

export const fees = pgTable("fees", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  kind: feeKindEnum("kind").notNull(),
  label: text("label").notNull(),
  amountCents: integer("amount_cents").notNull(),
  cadence: feeCadenceEnum("cadence").notNull(),
  basis: feeBasisEnum("basis").notNull(),
  required: boolean("required").notNull(),
  refundable: boolean("refundable").notNull(),
});

export const concessions = pgTable("concessions", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  rule: jsonb("rule").$type<ConcessionRule>().notNull(),
  startsOn: date("starts_on"),
  endsOn: date("ends_on"),
});

// ---------------------------------------------------------------------------
// Content and twin versions
// ---------------------------------------------------------------------------

export const media = pgTable("media", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  kind: mediaKindEnum("kind").notNull(),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  spaceId: uuid("space_id").references(() => spaces.id, { onDelete: "set null" }),
  unitTypeId: uuid("unit_type_id").references(() => unitTypes.id, { onDelete: "set null" }),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const twinVersions = pgTable(
  "twin_versions",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    status: twinStatusEnum("status").notNull().default("draft"),
    assets: jsonb("assets").$type<Record<string, unknown>>().notNull().default({}),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("twin_versions_property_version_uq").on(t.propertyId, t.version)],
);

// ---------------------------------------------------------------------------
// Leads and tours (personal data: see DECISIONS.md D-009 on encryption and retention)
// ---------------------------------------------------------------------------

export const leads = pgTable(
  "leads",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    source: text("source").notNull().default("web"),
    stage: leadStageEnum("stage").notNull().default("new"),
    /** The home the shopper asked about, if any. */
    unitId: uuid("unit_id").references(() => units.id, { onDelete: "set null" }),
    moveInOn: date("move_in_on"),
    leaseTermMonths: integer("lease_term_months"),
    adults: integer("adults"),
    pets: text("pets"),
    /** Optional, self-reported, all lawful sources counted. Cents per month. */
    monthlyIncomeCents: integer("monthly_income_cents"),
    /** Fit against the property's published criteria; informs, never rejects. */
    fit: jsonb("fit").$type<{ flags: string[] }>(),
    textConsentAt: timestamp("text_consent_at", { withTimezone: true }),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    /** Retention: rows are purged after this time unless converted (M8 job). */
    retainUntil: timestamp("retain_until", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index("leads_property_idx").on(t.propertyId),
    index("leads_stage_activity_idx").on(t.stage, t.lastActivityAt),
  ],
);

export const leadActivities = pgTable(
  "lead_activities",
  {
    id: pk(),
    orgId: orgId(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    kind: leadActivityKindEnum("kind").notNull(),
    body: text("body"),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("lead_activities_lead_idx").on(t.leadId, t.createdAt)],
);

/** Weekly tour hours. Bookable times are generated from these rules minus booked tours. */
export const tourAvailability = pgTable(
  "tour_availability",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    /** 0 = Sunday … 6 = Saturday, in the property's time zone. */
    weekday: integer("weekday").notNull(),
    startMinute: integer("start_minute").notNull(),
    endMinute: integer("end_minute").notNull(),
    slotMinutes: integer("slot_minutes").notNull().default(30),
    capacity: integer("capacity").notNull().default(1),
  },
  (t) => [index("tour_availability_property_idx").on(t.propertyId)],
);

export const tourSlots = pgTable(
  "tour_slots",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    type: tourTypeEnum("type").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    capacity: integer("capacity").notNull().default(1),
  },
  (t) => [index("tour_slots_property_start_idx").on(t.propertyId, t.startsAt)],
);

export const tours = pgTable("tours", {
  id: pk(),
  orgId: orgId(),
  leadId: uuid("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  slotId: uuid("slot_id").references(() => tourSlots.id, { onDelete: "set null" }),
  unitId: uuid("unit_id").references(() => units.id, { onDelete: "set null" }),
  type: tourTypeEnum("type").notNull(),
  status: tourStatusEnum("status").notNull().default("requested"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  /** Reference at the ID provider. Twinlease never stores ID images. */
  verificationId: text("verification_id"),
  /** Reference at the lock provider. The code itself is never stored. */
  accessCodeId: text("access_code_id"),
  createdAt: createdAt(),
});

export const routes = pgTable("routes", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  toUnitId: uuid("to_unit_id").references(() => units.id, { onDelete: "cascade" }),
  /** Polyline in building-local metres with floor levels: [x, y, level]. */
  path: jsonb("path").$type<[number, number, number][]>().notNull(),
  steps: jsonb("steps").$type<{ text: string; atIndex: number }[]>().notNull(),
});

// ---------------------------------------------------------------------------
// Analytics, integrations, audit
// ---------------------------------------------------------------------------

export const events = pgTable(
  "events",
  {
    id: pk(),
    orgId: orgId(),
    propertyId: uuid("property_id").references(() => properties.id, { onDelete: "cascade" }),
    unitId: uuid("unit_id").references(() => units.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    anonymousId: text("anonymous_id"),
    props: jsonb("props").$type<Record<string, unknown>>().notNull().default({}),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_property_time_idx").on(t.propertyId, t.occurredAt)],
);

export const integrations = pgTable("integrations", {
  id: pk(),
  orgId: orgId(),
  propertyId: uuid("property_id").references(() => properties.id, { onDelete: "cascade" }),
  kind: integrationKindEnum("kind").notNull(),
  provider: text("provider").notNull(),
  /** Name of a secret in the secret store. Credentials never live in this database. */
  credentialsRef: text("credentials_ref"),
  syncState: syncStateEnum("sync_state").notNull().default("never"),
  lastSyncAt: timestamp("last_sync_at", { withTimezone: true }),
  lastError: text("last_error"),
  createdAt: createdAt(),
});

/** Append-only: the tenant role has INSERT and SELECT only (see migration 0002). */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: pk(),
    orgId: orgId(),
    actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    at: timestamp("at", { withTimezone: true })
      .notNull()
      .default(sql`now()`),
  },
  (t) => [index("audit_logs_org_at_idx").on(t.orgId, t.at)],
);
