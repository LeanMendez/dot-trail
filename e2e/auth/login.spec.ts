import { expect, unauthenticatedTest as test } from "../fixtures";

test.describe("Auth redirects", () => {
  test("redirects dashboard route to login for unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login/);
  });

  test("renders login page CTA", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  });
});
