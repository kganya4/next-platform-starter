/**
 * Total monthly price: rent for the chosen term plus every required monthly fee
 * (brief section 9, fee transparency). Integer cents throughout.
 */
import type { FeeBasis, FeeCadence } from "./enums";

export type PricedFee = {
  label: string;
  amountCents: number;
  cadence: FeeCadence;
  basis: FeeBasis;
  required: boolean;
};

export type MonthlyQuote = {
  rentCents: number;
  lines: { label: string; cents: number }[];
  totalCents: number;
};

export function quoteMonthly(
  rentCents: number,
  fees: PricedFee[],
  household: { adults?: number; pets?: number } = {},
): MonthlyQuote {
  const adults = Math.max(1, household.adults ?? 1);
  const pets = household.pets ?? 0;
  const lines = fees
    .filter((f) => f.cadence === "monthly" && f.required)
    .map((f) => {
      const n = f.basis === "adult" ? adults : f.basis === "pet" ? pets : 1;
      return { label: f.label, cents: f.amountCents * n };
    })
    .filter((l) => l.cents > 0);
  return { rentCents, lines, totalCents: rentCents + lines.reduce((a, l) => a + l.cents, 0) };
}

/** The rent row to advertise: the requested term at the earliest move-in on or after `from`. */
export function pickRent(
  rows: { moveInDate: string; termMonths: number; rentCents: number }[],
  termMonths: number,
  from?: string | null,
): number | null {
  const term = rows.filter((r) => r.termMonths === termMonths);
  const pool = term.length ? term : rows;
  if (!pool.length) return null;
  const sorted = [...pool].sort((a, b) => a.moveInDate.localeCompare(b.moveInDate));
  return (sorted.find((r) => !from || r.moveInDate >= from) ?? sorted[sorted.length - 1]!).rentCents;
}
