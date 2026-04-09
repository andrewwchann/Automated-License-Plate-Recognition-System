import { expect, test } from "@playwright/test";

test("audit log and version history review", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
  });

  await page.route("**/audit-logs**", async (route) => {
    if (route.request().url().includes("/audit-logs/audit-1")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "audit-1",
          actor: { id: "user-1", email: "admin@alpr.local", displayName: "Admin" },
          actionType: "USER_ROLE_CHANGED",
          targetType: "USER",
          targetId: "user-2",
          summary: "User role changed",
          before: { role: "OPERATOR" },
          after: { role: "ADMIN" },
          changeSummary: [{ field: "role", before: "OPERATOR", after: "ADMIN" }],
          redactionApplied: false,
          redactionNote: null,
          createdAt: "2026-03-18T01:00:00Z",
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "audit-1",
            actor: { id: "user-1", email: "admin@alpr.local", displayName: "Admin" },
            actionType: "USER_ROLE_CHANGED",
            targetType: "USER",
            targetId: "user-2",
            summary: "User role changed",
            before: null,
            after: null,
            changeSummary: null,
            redactionApplied: false,
            redactionNote: null,
            createdAt: "2026-03-18T01:00:00Z",
          },
        ],
        page: 1,
        pageSize: 50,
        total: 1,
      }),
    });
  });

  await page.route("**/registry/versions**", async (route) => {
    if (route.request().url().includes("/registry/versions/ver-1")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "ver-1",
          jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
          createdAt: "2026-03-18T01:00:00Z",
          initiatedBy: { id: null, email: "admin@alpr.local", displayName: "admin@alpr.local" },
          summary: "Version summary",
          diff: [{ field: "acceptedRows", value: "1" }],
          metadata: { sourceFileName: "[REDACTED]" },
          redactionApplied: true,
          redactionNote: "Restricted fields were redacted by policy.",
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "ver-1",
            jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            createdAt: "2026-03-18T01:00:00Z",
            initiatedBy: { id: null, email: "admin@alpr.local", displayName: "admin@alpr.local" },
            summary: "Version summary",
          },
        ],
        page: 1,
        pageSize: 50,
        total: 1,
      }),
    });
  });

  await page.route("**/jurisdictions", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            code: "NORTH",
            name: "North Campus Parking Authority",
            status: "ACTIVE",
          },
        ],
      }),
    });
  });

  await page.goto("/audit/logs");
  await expect(page.getByText("USER_ROLE_CHANGED")).toBeVisible();
  await page.getByRole("button", { name: "View details" }).click();
  await expect(page.getByText(/audit entry details/i)).toBeVisible();

  await page.goto("/registry/versions");
  await expect(page.getByText("Version summary")).toBeVisible();
  await page.getByRole("button", { name: "View details" }).click();
  await expect(page.getByText(/registry version details/i)).toBeVisible();
  await expect(page.getByText(/redaction/i)).toBeVisible();
});
