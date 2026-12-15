/**
 * Leasing rules shared by the shopper page and the console: tour availability and
 * pre-qualification. Pure functions, no I/O, so they are easy to test and reuse.
 *
 * Fair housing (brief section 9): pre-qualification only compares a shopper's own answers with the
 * property's published criteria. Every shopper gets the same questions. Income from all lawful
 * sources counts. A flag informs the leasing team; it never blocks a tour or rejects anyone.
 */
import { z } from "zod";
import { TOUR_TYPES } from "./enums";
import { isoDate } from "./entities";

export type LeasingCriteria = {
  /** Gross monthly income as a multiple of the total monthly price, e.g. 2.5. Omit to skip. */
  incomeMultiple?: number;
  petsAllowed: boolean;
  /** Occupancy standard: people per bedroom, plus one. Studios count as one bedroom. */
  occupantsPerBedroom: number;
  /** Earliest bookable tour, in minutes from now. */
  tourLeadMinutes: number;
  /** How many days ahead tours can be booked. */
  tourHorizonDays: number;
};

export const DEFAULT_CRITERIA: LeasingCriteria = {
  petsAllowed: true,
  occupantsPerBedroom: 2,
  tourLeadMinutes: 120,
  tourHorizonDays: 14,
};

export const PET_ANSWERS = ["none", "cat", "dog", "cat_and_dog", "other"] as const;

export const tourRequestInput = z.object({
  propertySlug: z.string().min(1),
  unitNumber: z.string().min(1).max(20).optional(),
  type: z.enum(TOUR_TYPES),
  startsAt: z.string().datetime({ offset: true }),
  name: z.string().trim().min(2, "Enter your name").max(120),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[^\d+]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a phone number with area code")),
  email: z
    .string()
    .trim()
    .email("Enter a valid email or leave it empty")
    .max(200)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  moveInOn: isoDate.optional(),
  leaseTermMonths: z.coerce.number().int().min(1).max(24).optional(),
  adults: z.coerce.number().int().min(1).max(10).default(1),
  pets: z.enum(PET_ANSWERS).default("none"),
  /** Dollars per month as typed; converted to cents. Optional by design. */
  monthlyIncome: z.coerce.number().min(0).max(10_000_000).optional(),
  textConsent: z.boolean().default(false),
  /** Honeypot: real people leave this empty. */
  website: z.string().max(0).optional(),
});
export type TourRequestInput = z.infer<typeof tourRequestInput>;

export type FitFlag =
  | "income_below_published_ratio"
  | "pets_not_allowed"
  | "over_occupancy_standard"
  | "move_in_before_available";

export const FIT_FLAG_TEXT: Record<FitFlag, string> = {
  income_below_published_ratio: "Stated income is below the published income ratio",
  pets_not_allowed: "Has pets; this property does not allow pets",
  over_occupancy_standard: "More people than the occupancy standard for this home",
  move_in_before_available: "Wants to move in before this home is available",
};

export function assessFit(
  answers: {
    monthlyIncomeCents?: number;
    totalMonthlyCents?: number;
    pets?: (typeof PET_ANSWERS)[number];
    adults?: number;
    bedrooms?: number;
    moveInOn?: string;
    availableOn?: string | null;
  },
  criteria: LeasingCriteria,
): FitFlag[] {
  const flags: FitFlag[] = [];
  if (
    criteria.incomeMultiple &&
    answers.monthlyIncomeCents !== undefined &&
    answers.totalMonthlyCents &&
    answers.monthlyIncomeCents < answers.totalMonthlyCents * criteria.incomeMultiple
  )
    flags.push("income_below_published_ratio");
  if (!criteria.petsAllowed && answers.pets && answers.pets !== "none") flags.push("pets_not_allowed");
  if (answers.adults !== undefined && answers.bedrooms !== undefined) {
    const limit = Math.max(1, answers.bedrooms) * criteria.occupantsPerBedroom + 1;
    if (answers.adults > limit) flags.push("over_occupancy_standard");
  }
  if (answers.moveInOn && answers.availableOn && answers.moveInOn < answers.availableOn)
    flags.push("move_in_before_available");
  return flags;
}

export type AvailabilityRule = {
  weekday: number;
  startMinute: number;
  endMinute: number;
  slotMinutes: number;
  capacity: number;
};

/** Offset in minutes of `timeZone` from UTC at instant `date` (e.g. -480 for PST). */
export function zoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - date.getTime()) / 60_000);
}

/** The UTC instant of a wall-clock time in `timeZone`. */
export function zonedTime(y: number, m: number, d: number, minuteOfDay: number, timeZone: string): Date {
  const guess = Date.UTC(y, m - 1, d, 0, minuteOfDay);
  const first = guess - zoneOffsetMinutes(new Date(guess), timeZone) * 60_000;
  // Second pass settles days when the offset changes (daylight saving).
  return new Date(guess - zoneOffsetMinutes(new Date(first), timeZone) * 60_000);
}

export type Slot = { startsAt: string; endsAt: string; localDate: string };

/**
 * Bookable tour times: weekly rules expanded over the booking horizon, in the property's time zone,
 * minus times at capacity and times sooner than the lead time.
 */
export function bookableSlots(opts: {
  rules: AvailabilityRule[];
  booked: { startsAt: Date | string }[];
  timeZone: string;
  now: Date;
  criteria: Pick<LeasingCriteria, "tourLeadMinutes" | "tourHorizonDays">;
}): Slot[] {
  const { rules, timeZone, now, criteria } = opts;
  const taken = new Map<number, number>();
  for (const b of opts.booked) {
    const t = new Date(b.startsAt).getTime();
    taken.set(t, (taken.get(t) ?? 0) + 1);
  }
  const earliest = now.getTime() + criteria.tourLeadMinutes * 60_000;
  const out: Slot[] = [];
  const local = new Date(now.getTime() + zoneOffsetMinutes(now, timeZone) * 60_000);
  for (let i = 0; i <= criteria.tourHorizonDays; i++) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + i));
    const [y, m, d, wd] = [day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), day.getUTCDay()];
    const localDate = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    for (const r of rules.filter((r) => r.weekday === wd)) {
      for (let min = r.startMinute; min + r.slotMinutes <= r.endMinute; min += r.slotMinutes) {
        const start = zonedTime(y, m, d, min, timeZone);
        if (start.getTime() < earliest) continue;
        if ((taken.get(start.getTime()) ?? 0) >= r.capacity) continue;
        out.push({
          startsAt: start.toISOString(),
          endsAt: new Date(start.getTime() + r.slotMinutes * 60_000).toISOString(),
          localDate,
        });
      }
    }
  }
  return out.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** Allowed pipeline moves: forward any number of steps, back one, or to `lost` from anywhere. */
export function canMoveStage(from: string, to: string, order: readonly string[]): boolean {
  if (from === to) return false;
  if (to === "lost") return true;
  if (from === "lost") return true;
  const a = order.indexOf(from),
    b = order.indexOf(to);
  return a >= 0 && b >= 0 && (b > a || b === a - 1);
}
