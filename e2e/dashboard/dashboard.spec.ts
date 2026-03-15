import { expect, test } from "../fixtures";

test.describe("Dashboard", () => {
  test("loads dashboard without login redirect", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: "Dashboard overview" })).toBeVisible();
  });

  test("shows test user identity in sidebar", async ({ page }) => {
    await page.goto("/dashboard");

    const expectedEmail = process.env.E2E_TEST_USER_EMAIL || "e2e-test@dot-trail.local";
    await expect(page.getByText(expectedEmail)).toBeVisible();
  });
});
