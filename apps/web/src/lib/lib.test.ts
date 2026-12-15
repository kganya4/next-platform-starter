import { describe, expect, it } from "vitest";
import { hit, isLimited, rateLimit, resetRateLimits } from "./rate-limit";
import { slugify } from "./slug";

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Ácme Residential, LLC")).toBe("acme-residential-llc");
    expect(slugify("!!!")).toBe("org");
  });
});

describe("rateLimit", () => {
  it("allows up to the limit per window, then blocks until reset", () => {
    resetRateLimits();
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) expect(rateLimit("k", 5, 60_000, t0).ok).toBe(true);
    const blocked = rateLimit("k", 5, 60_000, t0 + 1000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterS).toBe(59);
    expect(rateLimit("k", 5, 60_000, t0 + 60_001).ok).toBe(true);
  });
});

describe("failure counting", () => {
  it("limits only after the given number of recorded failures", () => {
    resetRateLimits();
    const t0 = 5_000_000;
    for (let i = 0; i < 3; i++) {
      expect(isLimited("f", 3, t0)).toBe(false);
      hit("f", 60_000, t0);
    }
    expect(isLimited("f", 3, t0)).toBe(true);
    expect(isLimited("f", 3, t0 + 60_001)).toBe(false);
  });
});
