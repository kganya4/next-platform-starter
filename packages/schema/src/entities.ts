import { z } from "zod";
import {
  BED_STATUSES,
  DATA_SOURCES,
  FEE_BASES,
  FEE_CADENCES,
  FEE_KINDS,
  ROLES,
  SPACE_TYPES,
  UNIT_STATUSES,
} from "./enums";

export const id = z.string().uuid();
export const slug = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

/** Money is always integer cents. Never floats. */
export const cents = z.number().int();
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

/** ISO 3166-2 style plus optional city, e.g. "US-WA" or "US-WA:seattle". */
export const jurisdiction = z.string().regex(/^[A-Z]{2}-[A-Z0-9]{1,3}(?::[a-z0-9-]+)?$/);

export const roleSchema = z.enum(ROLES);

export const signUpInput = z.object({
  name: z.string().trim().min(1, "Enter your name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(12, "Use at least 12 characters").max(200),
  organizationName: z.string().trim().min(2, "Enter your company name").max(120),
});
export type SignUpInput = z.infer<typeof signUpInput>;

export const signInInput = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const addressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  region: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().length(2),
});

export const propertyInput = z.object({
  name: z.string().min(1).max(120),
  slug,
  address: addressSchema,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  timezone: z.string().min(1),
  jurisdiction,
  dataSource: z.enum(DATA_SOURCES),
});
export type PropertyInput = z.infer<typeof propertyInput>;

/** A polygon ring in building-local metres, counter-clockwise, not closed. */
export const polygon2d = z.array(z.tuple([z.number(), z.number()])).min(3);

export const spaceInput = z.object({
  type: z.enum(SPACE_TYPES),
  name: z.string().min(1),
  polygon: polygon2d,
});

export const unitTypeInput = z.object({
  code: z.string().min(1).max(16),
  name: z.string().min(1),
  beds: z.number().int().min(0).max(10),
  baths: z.number().min(0).max(10).multipleOf(0.5),
  sqftMin: z.number().int().positive(),
  sqftMax: z.number().int().positive(),
  finishes: z.array(z.string()).default([]),
});

export const unitInput = z.object({
  number: z.string().min(1).max(16),
  status: z.enum(UNIT_STATUSES),
  availableOn: isoDate.nullable(),
  sqft: z.number().int().positive(),
  features: z.array(z.string()).default([]),
  accessible: z.boolean().default(false),
});

export const bedInput = z.object({ label: z.string().min(1), status: z.enum(BED_STATUSES) });

export const feeInput = z.object({
  kind: z.enum(FEE_KINDS),
  label: z.string().min(1),
  amountCents: cents.nonnegative(),
  cadence: z.enum(FEE_CADENCES),
  basis: z.enum(FEE_BASES),
  required: z.boolean(),
  refundable: z.boolean(),
});
export type FeeInput = z.infer<typeof feeInput>;

/**
 * Concession rules are a discriminated union so the pricing engine (M2) can switch exhaustively.
 */
export const concessionRule = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("months_free"),
    months: z.number().positive(),
    minTermMonths: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("percent_off_rent"),
    percent: z.number().gt(0).lte(100),
    months: z.number().int().positive(),
  }),
  z.object({ type: z.literal("flat_credit"), amountCents: cents.positive() }),
  z.object({ type: z.literal("waive_fee"), feeKind: z.enum(FEE_KINDS) }),
]);
export type ConcessionRule = z.infer<typeof concessionRule>;

export const priceMatrixRow = z.object({
  moveInDate: isoDate,
  termMonths: z.number().int().min(1).max(36),
  rentCents: cents.positive(),
});
