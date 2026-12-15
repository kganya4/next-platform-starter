import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Button, SampleDataBadge, TextField } from "./index";
import { formatDate, formatMoney, formatRelative } from "./format";
import { renderTokensCss } from "./render-tokens";
import { contrast, themes, unitTypeColorKey, unitTypeColors } from "./tokens";

describe("tokens", () => {
  it("tokens.css is generated from tokens.ts (run build:tokens if this fails)", () => {
    const css = readFileSync(join(__dirname, "tokens.css"), "utf8");
    expect(css).toBe(renderTokensCss());
  });

  for (const name of ["light", "dark"] as const) {
    const t = themes[name];
    it(`${name}: text pairs meet WCAG AA 4.5:1`, () => {
      const pairs: [string, string, string][] = [
        ["text on bg", t.text, t.bg],
        ["text on surface", t.text, t.surface],
        ["muted on bg", t.textMuted, t.bg],
        ["muted on surface", t.textMuted, t.surface],
        ["accent text on accent", t.accentText, t.accent],
        ["accent on surface", t.accent, t.surface],
        ["success on surface", t.success, t.surface],
        ["warning on surface", t.warning, t.surface],
        ["danger on surface", t.danger, t.surface],
        ["sample text on sample", t.sampleText, t.sample],
      ];
      const failing = pairs
        .filter(([, a, b]) => contrast(a, b) < 4.5)
        .map(([n, a, b]) => `${n} ${contrast(a, b).toFixed(2)}`);
      expect(failing).toEqual([]);
    });

    it(`${name}: unit-type colours meet 3:1 on surface and 4.5:1 for labels`, () => {
      const failing: string[] = [];
      for (const [k, v] of Object.entries(unitTypeColors)) {
        const c = v[name];
        if (contrast(c.fill, t.surface) < 3)
          failing.push(`${k} fill ${contrast(c.fill, t.surface).toFixed(2)}`);
        if (contrast(c.on, c.fill) < 4.5) failing.push(`${k} label ${contrast(c.on, c.fill).toFixed(2)}`);
      }
      expect(failing).toEqual([]);
    });

    it(`${name}: focus ring is visible (3:1) on bg and surface`, () => {
      expect(contrast(t.focus, t.bg)).toBeGreaterThanOrEqual(3);
      expect(contrast(t.focus, t.surface)).toBeGreaterThanOrEqual(3);
    });
  }

  it("computes known contrast ratios", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("maps bedroom counts to colours", () => {
    expect(unitTypeColorKey(0)).toBe("studio");
    expect(unitTypeColorKey(1, true)).toBe("oneBedDen");
    expect(unitTypeColorKey(4)).toBe("threeBed");
  });
});

describe("format", () => {
  it("formats prices with /mo", () => {
    expect(formatMoney(219500, { monthly: true })).toBe("$2,195/mo");
    expect(formatMoney(4550)).toBe("$45.50");
  });
  it("writes dates out without timezone drift", () => {
    expect(formatDate("2027-01-01")).toBe("January 1, 2027");
  });
  it("describes freshness", () => {
    const now = new Date("2026-12-15T12:00:00Z");
    expect(formatRelative(new Date("2026-12-15T11:57:00Z"), now)).toBe("3 minutes ago");
  });
});

describe("components", () => {
  it("Button shows a busy state and blocks clicks while pending", () => {
    render(<Button pending>Save</Button>);
    const b = screen.getByRole("button", { name: "Save" });
    expect(b).toHaveProperty("disabled", true);
    expect(b.getAttribute("aria-busy")).toBe("true");
  });
  it("TextField links its label and error for screen readers", () => {
    render(<TextField label="Email" error="Enter a valid email address" />);
    const input = screen.getByLabelText("Email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const describedBy = input.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)!.textContent).toBe("Enter a valid email address");
  });
  it("Alert uses role=alert for errors", () => {
    render(<Alert tone="danger" title="Could not sign in" />);
    expect(screen.getByRole("alert").textContent).toContain("Could not sign in");
  });
  it("SampleDataBadge is labelled", () => {
    render(<SampleDataBadge />);
    expect(screen.getByTestId("sample-data-badge").textContent).toBe("Sample data");
  });
});
