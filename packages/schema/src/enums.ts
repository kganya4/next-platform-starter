/**
 * Enumerations shared by the database, API and UI.
 * The database layer builds its Postgres enums from these arrays, so they are the single source of truth.
 */
export const ROLES = ["owner", "admin", "manager", "agent", "viewer"] as const;
export type Role = (typeof ROLES)[number];

export const SPACE_TYPES = ["unit", "amenity", "corridor", "core", "outdoor"] as const;
export type SpaceType = (typeof SPACE_TYPES)[number];

export const UNIT_STATUSES = ["available", "notice", "leased", "occupied", "model", "down"] as const;
export type UnitStatus = (typeof UNIT_STATUSES)[number];

export const BED_STATUSES = ["available", "leased", "held"] as const;
export type BedStatus = (typeof BED_STATUSES)[number];

export const FEE_CADENCES = ["one_time", "monthly"] as const;
export type FeeCadence = (typeof FEE_CADENCES)[number];

/** What a fee is multiplied by. `unit` = once per lease. */
export const FEE_BASES = ["unit", "pet", "adult", "vehicle", "bed"] as const;
export type FeeBasis = (typeof FEE_BASES)[number];

export const FEE_KINDS = [
  "application",
  "admin",
  "deposit",
  "amenity",
  "utility",
  "trash",
  "parking",
  "storage",
  "pet_rent",
  "pet_fee",
  "pet_deposit",
  "technology",
  "other",
] as const;
export type FeeKind = (typeof FEE_KINDS)[number];

export const MEDIA_KINDS = ["photo", "video", "tour_3d", "floor_plan", "document"] as const;
export const TWIN_VERSION_STATUSES = ["draft", "qa", "published", "archived"] as const;
export const TOUR_TYPES = ["self_guided", "agent_led", "live_video"] as const;
export const TOUR_STATUSES = ["requested", "confirmed", "completed", "cancelled", "no_show"] as const;
export const INTEGRATION_KINDS = [
  "pms",
  "crm",
  "id_verification",
  "smart_lock",
  "listing",
  "calendar",
] as const;
export const SYNC_STATES = ["never", "ok", "degraded", "failing", "disabled"] as const;
export const DATA_SOURCES = ["sample", "csv", "pms", "manual"] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

/** Leasing pipeline. A lead moves left to right; `lost` can be reached from any stage. */
export const LEAD_STAGES = [
  "new",
  "contacted",
  "tour_scheduled",
  "toured",
  "applied",
  "leased",
  "lost",
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const LEAD_ACTIVITY_KINDS = [
  "created",
  "note",
  "stage_changed",
  "tour_booked",
  "tour_updated",
  "email_sent",
  "text_sent",
  "call_logged",
] as const;
export type LeadActivityKind = (typeof LEAD_ACTIVITY_KINDS)[number];
