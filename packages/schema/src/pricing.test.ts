import { describe, expect, it } from "vitest";
import { pickRent, quoteMonthly, type PricedFee } from "./pricing";

const fees: PricedFee[] = [
  { label: "Trash", amountCents: 35_00, cadence: "monthly", basis: "unit", required: true },
  { label: "Water and sewer", amountCents: 45_00, cadence: "monthly", basis: "adult", required: true },
  { label: "Pet rent", amountCents: 50_00, cadence: "monthly", basis: "pet", required: true },
  { label: "Parking", amountCents: 150_00, cadence: "monthly", basis: "unit", required: false },
  { label: "Admin", amountCents: 250_00, cadence: "one_time", basis: "unit", required: true },
];

describe("quoteMonthly", () => {
  it("adds only required monthly fees, per adult and per pet", () => {
    const q = quoteMonthly(2_420_00, fees, { adults: 2, pets: 1 });
    expect(q.lines).toEqual([
      { label: "Trash", cents: 35_00 },
      { label: "Water and sewer", cents: 90_00 },
      { label: "Pet rent", cents: 50_00 },
    ]);
    expect(q.totalCents).toBe(2_595_00);
  });
  it("defaults to one adult and no pets", () => {
    expect(quoteMonthly(1_000_00, fees).totalCents).toBe(1_080_00);
  });
});

describe("pickRent", () => {
  const rows = [
    { moveInDate: "2026-12-15", termMonths: 12, rentCents: 2_400_00 },
    { moveInDate: "2027-01-01", termMonths: 12, rentCents: 2_450_00 },
    { moveInDate: "2026-12-15", termMonths: 6, rentCents: 2_700_00 },
  ];
  it("uses the term at the first move-in on or after the date", () => {
    expect(pickRent(rows, 12)).toBe(2_400_00);
    expect(pickRent(rows, 12, "2026-12-20")).toBe(2_450_00);
    expect(pickRent(rows, 6)).toBe(2_700_00);
    expect(pickRent([], 12)).toBeNull();
  });
});
