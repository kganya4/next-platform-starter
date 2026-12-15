import { describe, expect, it } from "vitest";
import { LEAD_STAGES } from "./enums";
import {
  assessFit,
  bookableSlots,
  canMoveStage,
  DEFAULT_CRITERIA,
  tourRequestInput,
  zonedTime,
} from "./leasing";

describe("zonedTime", () => {
  it("handles standard and daylight time in Seattle", () => {
    expect(zonedTime(2026, 12, 17, 13 * 60, "America/Los_Angeles").toISOString()).toBe(
      "2026-12-17T21:00:00.000Z",
    );
    expect(zonedTime(2026, 7, 1, 9 * 60, "America/Los_Angeles").toISOString()).toBe(
      "2026-07-01T16:00:00.000Z",
    );
  });
});

describe("bookableSlots", () => {
  const rules = [{ weekday: 4, startMinute: 600, endMinute: 720, slotMinutes: 30, capacity: 1 }]; // Thu 10–12
  const now = new Date("2026-12-15T18:00:00Z"); // Tue 10:00 in Seattle
  it("expands weekly rules in the property's time zone", () => {
    const s = bookableSlots({
      rules,
      booked: [],
      timeZone: "America/Los_Angeles",
      now,
      criteria: DEFAULT_CRITERIA,
    });
    expect(s.slice(0, 4).map((x) => x.startsAt)).toEqual([
      "2026-12-17T18:00:00.000Z",
      "2026-12-17T18:30:00.000Z",
      "2026-12-17T19:00:00.000Z",
      "2026-12-17T19:30:00.000Z",
    ]);
    expect(s[0]?.localDate).toBe("2026-12-17");
    expect(s).toHaveLength(8); // two Thursdays within 14 days
  });
  it("removes booked times at capacity and times inside the lead time", () => {
    const s = bookableSlots({
      rules,
      booked: [{ startsAt: "2026-12-17T18:00:00.000Z" }],
      timeZone: "America/Los_Angeles",
      now: new Date("2026-12-17T17:00:00Z"), // Thu 9:00, lead time 2 h
      criteria: DEFAULT_CRITERIA,
    });
    expect(s[0]?.startsAt).toBe("2026-12-17T19:00:00.000Z");
  });
});

describe("assessFit", () => {
  it("flags only against published criteria", () => {
    const c = { ...DEFAULT_CRITERIA, incomeMultiple: 2.5, petsAllowed: false };
    expect(assessFit({ monthlyIncomeCents: 500_000, totalMonthlyCents: 255_500 }, c)).toEqual([
      "income_below_published_ratio",
    ]);
    expect(assessFit({ monthlyIncomeCents: 700_000, totalMonthlyCents: 255_500 }, c)).toEqual([]);
    expect(assessFit({ pets: "dog", adults: 4, bedrooms: 1 }, c)).toEqual([
      "pets_not_allowed",
      "over_occupancy_standard",
    ]);
    expect(assessFit({ moveInOn: "2026-12-01", availableOn: "2026-12-15" }, c)).toEqual([
      "move_in_before_available",
    ]);
  });
  it("skips income when the shopper does not answer", () => {
    expect(assessFit({ totalMonthlyCents: 255_500 }, { ...DEFAULT_CRITERIA, incomeMultiple: 3 })).toEqual([]);
  });
});

describe("tourRequestInput", () => {
  const base = {
    propertySlug: "harbor-row",
    type: "self_guided",
    startsAt: "2026-12-17T18:00:00.000Z",
    name: "Sam Rivera",
    phone: "(206) 555-0142",
  };
  it("normalises phone and empty email", () => {
    const r = tourRequestInput.parse({ ...base, email: "" });
    expect(r.phone).toBe("2065550142");
    expect(r.email).toBeUndefined();
    expect(r.adults).toBe(1);
  });
  it("rejects a short phone and a filled honeypot", () => {
    expect(tourRequestInput.safeParse({ ...base, phone: "555" }).success).toBe(false);
    expect(tourRequestInput.safeParse({ ...base, website: "x" }).success).toBe(false);
  });
});

describe("canMoveStage", () => {
  it("allows forward moves, one step back, and lost", () => {
    expect(canMoveStage("new", "toured", LEAD_STAGES)).toBe(true);
    expect(canMoveStage("toured", "tour_scheduled", LEAD_STAGES)).toBe(true);
    expect(canMoveStage("applied", "new", LEAD_STAGES)).toBe(false);
    expect(canMoveStage("applied", "lost", LEAD_STAGES)).toBe(true);
  });
});
