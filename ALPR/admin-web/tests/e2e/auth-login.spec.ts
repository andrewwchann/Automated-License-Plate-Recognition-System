import { expect, test } from "@playwright/test";

test("admin login navigates to dashboard", async ({ page }) => {
  await page.route("**/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
          email: "admin@alpr.local",
          displayName: "Admin User",
          status: "ACTIVE",
          mfaEnabled: true,
        },
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
      }),
    });
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@alpr.local");
  await page.getByLabel("Password").fill("Admin123!");
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page.getByRole("heading", { name: "Admin Dashboard" })).toBeVisible();
});

test("non-admin login is redirected to not-authorized page", async ({ page }) => {
  await page.route("**/auth/login", async (route) => {
    await route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          id: "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
          email: "operator@alpr.local",
          displayName: "Operator User",
          status: "ACTIVE",
          mfaEnabled: false,
        },
        role: "OPERATOR",
        sessionStatus: "DENIED_NON_ADMIN",
        redirectTo: "/not-authorized",
      }),
    });
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill("operator@alpr.local");
  await page.getByLabel("Password").fill("Operator123!");
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page.getByRole("heading", { name: "Access denied" })).toBeVisible();
});

test("login page includes password reset link", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
    "href",
    "https://auth.example.com/reset",
  );
});
