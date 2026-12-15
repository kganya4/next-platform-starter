import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { DEMO, expectAccessible, signIn } from "./helpers";

test("health endpoint reports the database is reachable", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: "ok", database: "ok" });
});

test("landing page explains the product and is accessible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("walk your building");
  await expectAccessible(page);
});

test("the console requires sign-in", async ({ page }) => {
  await page.goto("/console");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "Sign in to Twinlease" })).toBeVisible();
  await expectAccessible(page);
});

test("a wrong password shows what to do next", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(DEMO.email);
  await page.getByLabel("Password").fill("definitely-not-it");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "don't match" })).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("demo user sees Harbor Row, labelled as sample data, with every home listed", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Properties" })).toBeVisible();
  const card = page.getByRole("listitem").filter({ hasText: "Harbor Row" });
  await expect(card.getByTestId("sample-data-badge")).toBeVisible();
  await expectAccessible(page);

  await card.getByRole("link", { name: "Harbor Row" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Harbor Row" })).toBeVisible();
  await expect(page.getByTestId("unit-row")).toHaveCount(40);
  await expect(page.getByTestId("freshness")).toContainText("Inventory updated");
  await expectAccessible(page);
});

test("sign-up creates an organization and lands on a guided empty console", async ({ page }) => {
  const email = `e2e-${randomUUID()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Your name").fill("Riley Operator");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByLabel("Company name").fill("Riley Residential");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/console/);
  await expect(page.getByTestId("org-name")).toHaveText("Riley Residential");
  await expect(page.getByText("Add your first property")).toBeVisible();
  // A new tenant must not see another tenant's property.
  await expect(page.getByText("Harbor Row")).toHaveCount(0);
  await expectAccessible(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("sign-up validates input with actionable messages", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Work email").fill("not-an-email");
  await page.getByLabel("Password").fill("short");
  await page.getByLabel("Company name").fill("Sam Co");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await expect(page.getByText("Use at least 12 characters")).toBeVisible();
});

test("a signed-in user cannot open another organization's property", async ({ page }) => {
  // Find Harbor Row's id as the demo user, then sign in as a fresh user and try the URL directly.
  await signIn(page);
  await page.getByRole("link", { name: "Harbor Row" }).click();
  await page.waitForURL(/\/console\/properties\//);
  const url = page.url();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);

  const email = `e2e-${randomUUID()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Your name").fill("Mallory");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByLabel("Company name").fill("Other Co");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/console/);
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
});

test("login refuses off-site redirects", async ({ page }) => {
  await page.goto("/login?next=//evil.example.com");
  await page.getByLabel("Work email").fill(DEMO.email);
  await page.getByLabel("Password").fill(DEMO.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/localhost:\d+\/console/);
});
