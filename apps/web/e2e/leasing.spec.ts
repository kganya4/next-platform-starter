import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { expectAccessible, signIn } from "./helpers";

const SLUG = "harbor-row";

test("shopper page lists homes with total monthly prices and is accessible", async ({ page }) => {
  await page.goto(`/p/${SLUG}`);
  await expect(page.getByRole("heading", { level: 1, name: "Harbor Row" })).toBeVisible();
  await expect(page.getByText("Sample data").first()).toBeVisible();
  await expect(page.getByText("Prices include required monthly fees")).toBeVisible();
  const first = page.getByRole("button", { name: /^Home \d{3}/ }).first();
  await expect(first).toContainText("/mo");
  await first.click();
  await expect(page.getByText("Total on a 12-month lease")).toBeVisible();
  await expectAccessible(page);
});

test("type filter narrows the homes list", async ({ page }) => {
  await page.goto(`/p/${SLUG}`);
  const all = await page.getByRole("button", { name: /^Home \d{3}/ }).count();
  await page
    .getByRole("group", { name: "Home type" })
    .getByRole("button", { name: /Studio/ })
    .click();
  const studios = page.getByRole("button", { name: /^Home \d{3}/ });
  await expect(studios.first()).toContainText("Studio");
  expect(await studios.count()).toBeLessThan(all);
});

test("a booked tour lands in the CRM and can be worked", async ({ page, browser }) => {
  const name = `Test Shopper ${randomUUID().slice(0, 6)}`;
  await page.goto(`/p/${SLUG}`);
  await page
    .getByRole("button", { name: /^Home \d{3}/ })
    .first()
    .click();
  await page.getByRole("button", { name: /^Book a tour of home/ }).click();
  await page.getByRole("group", { name: "Time" }).getByRole("button").first().click();
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Mobile number").fill("206 555 0199");
  await page.getByLabel(/Monthly household income/).fill("9000");
  await expectAccessible(page);
  await page.getByRole("button", { name: /^Book \d/ }).click();
  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();

  const ctx = await browser.newContext();
  const owner = await ctx.newPage();
  await signIn(owner);
  await owner.goto("/console/leads");
  await owner.getByRole("link", { name: new RegExp(name) }).click();
  await expect(owner.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(owner.getByText("Booked a tour of home")).toBeVisible();
  await expect(owner.getByRole("link", { name: /Text: confirm/ })).toHaveAttribute("href", /^sms:2065550199/);
  await expectAccessible(owner);

  await owner.getByRole("button", { name: "Confirm" }).click();
  await expect(owner.getByText("Tour confirmed")).toBeVisible();
  await owner.getByLabel("What happened").fill("Called, confirmed parking question.");
  await owner.getByLabel("Type").selectOption("call_logged");
  await owner.getByRole("button", { name: "Save" }).click();
  await expect(owner.getByText("Called, confirmed parking question.")).toBeVisible();

  await owner.goto("/console/tours");
  await expect(owner.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  await expectAccessible(owner);
  await ctx.close();
});

test("tour form explains what to fix", async ({ page }) => {
  await page.goto(`/p/${SLUG}`);
  await page.getByRole("banner").getByRole("button", { name: "Book a tour" }).click();
  await page.getByRole("group", { name: "Time" }).getByRole("button").first().click();
  await page.getByLabel("Full name").fill("Al");
  await page.getByLabel("Mobile number").fill("555");
  await page.getByRole("button", { name: /^Book \d/ }).click();
  await expect(page.getByText("Enter a phone number with area code")).toBeVisible();
});
