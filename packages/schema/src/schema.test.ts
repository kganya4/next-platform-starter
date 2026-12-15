import { describe, expect, it } from "vitest";
import { can, concessionRule, isRole, jurisdiction, roleAtLeast, signUpInput, slug, feeInput } from "./index";

describe("roles", () => {
  it("orders roles owner > admin > manager > agent > viewer", () => {
    expect(roleAtLeast("owner", "admin")).toBe(true);
    expect(roleAtLeast("agent", "manager")).toBe(false);
    expect(roleAtLeast("viewer", "viewer")).toBe(true);
  });
  it("maps permissions to minimum roles", () => {
    expect(can("agent", "leads.view")).toBe(true);
    expect(can("agent", "property.publish")).toBe(false);
    expect(can("admin", "org.billing")).toBe(false);
    expect(can("owner", "org.billing")).toBe(true);
  });
  it("recognises valid roles only", () => {
    expect(isRole("manager")).toBe(true);
    expect(isRole("superuser")).toBe(false);
    expect(isRole(3)).toBe(false);
  });
});

describe("validation", () => {
  it("normalises sign-up email and enforces password length", () => {
    const ok = signUpInput.parse({
      name: "A",
      email: " Ops@Example.COM ",
      password: "x".repeat(12),
      organizationName: "Acme",
    });
    expect(ok.email).toBe("ops@example.com");
    expect(
      signUpInput.safeParse({ name: "A", email: "a@b.co", password: "short", organizationName: "Acme" })
        .success,
    ).toBe(false);
  });
  it("accepts kebab-case slugs only", () => {
    expect(slug.safeParse("harbor-row").success).toBe(true);
    expect(slug.safeParse("Harbor Row").success).toBe(false);
    expect(slug.safeParse("a--b").success).toBe(false);
  });
  it("accepts state and city jurisdictions", () => {
    expect(jurisdiction.safeParse("US-WA").success).toBe(true);
    expect(jurisdiction.safeParse("US-WA:seattle").success).toBe(true);
    expect(jurisdiction.safeParse("washington").success).toBe(false);
  });
  it("discriminates concession rules", () => {
    expect(concessionRule.parse({ type: "months_free", months: 1, minTermMonths: 12 }).type).toBe(
      "months_free",
    );
    expect(concessionRule.safeParse({ type: "months_free", months: 1 }).success).toBe(false);
  });
  it("requires integer cents for fees", () => {
    const base = {
      kind: "trash",
      label: "Trash",
      cadence: "monthly",
      basis: "unit",
      required: true,
      refundable: false,
    };
    expect(feeInput.safeParse({ ...base, amountCents: 2500 }).success).toBe(true);
    expect(feeInput.safeParse({ ...base, amountCents: 25.5 }).success).toBe(false);
  });
});
