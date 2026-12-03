import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const publicPages = ["/", "/about", "/features", "/health-library", "/doctors", "/contact", "/support", "/privacy", "/terms", "/disclaimer"];
const authPages = ["/login", "/register", "/forgot-password"];

test.describe("public pages", () => {
  for (const path of publicPages) {
    test(`${path} renders without server errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(path);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("main, body").first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test("unknown route returns 404", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
  });
});

test.describe("route protection", () => {
  for (const path of ["/dashboard", "/dashboard/period-tracker", "/dashboard/privacy", "/admin", "/admin/users", "/onboarding"]) {
    test(`${path} redirects an anonymous visitor to /login`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login/);
    });
  }

  test("login keeps the destination in next", async ({ page }) => {
    await page.goto("/dashboard/profile");
    expect(new URL(page.url()).searchParams.get("next")).toBe("/dashboard/profile");
  });
});

test.describe("auth forms", () => {
  test("login shows validation errors on an empty submit", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  });

  test("register rejects mismatched passwords", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel(/^password/i).first().fill("abcdefg1");
    await page.getByLabel(/confirm/i).fill("abcdefg2");
    await page.getByRole("button", { name: /create|register|sign up/i }).click();
    await expect(page.getByText("Those passwords do not match.")).toBeVisible();
  });
});

test.describe("accessibility", () => {
  for (const path of [...publicPages, ...authPages]) {
    test(`${path} has no serious or critical axe violations`, async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    });
  }
});
