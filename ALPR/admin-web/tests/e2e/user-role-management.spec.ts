import { expect, test } from "@playwright/test";

test("user role management flow supports successful change and self block", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
        user: { id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a" },
      }),
    );
  });

  await page.route("**/users", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        users: [
          {
            id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
            email: "admin@alpr.local",
            displayName: "Admin User",
            role: "ADMIN",
            status: "ACTIVE",
          },
          {
            id: "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
            email: "operator@alpr.local",
            displayName: "Operator User",
            role: "OPERATOR",
            status: "ACTIVE",
          },
        ],
      }),
    });
  });

  await page.route("**/users/f82423f2-e5c2-4318-a7d3-d7f6561ea9c0/role", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          id: "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
          email: "operator@alpr.local",
          displayName: "Operator User",
          role: "ADMIN",
          status: "ACTIVE",
        },
        effectiveOnNextLogin: true,
        message: "Role change saved. The new role applies on the user's next login.",
      }),
    });
  });

  await page.goto("/users");
  await expect(page.getByRole("heading", { name: "User Management" })).toBeVisible();

  await page.getByRole("button", { name: "Change role" }).nth(1).click();
  await page.getByRole("button", { name: "Save role" }).click();
  await expect(page.getByText(/next login/i)).toBeVisible();

  await page.getByRole("button", { name: "Change role" }).first().click();
  await expect(page.getByText(/cannot change your own role/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save role" })).toBeDisabled();
});
