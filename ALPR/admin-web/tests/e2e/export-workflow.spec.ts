import { expect, test } from "@playwright/test";

test("export workflow request and download", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
  });

  await page.route("**/exports", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: 202,
        contentType: "application/json",
        body: JSON.stringify({
          id: "exp-1",
          exportType: "EVENTS",
          format: "CSV",
          status: "READY",
          createdAt: "2026-03-20T00:00:00Z",
          readyAt: "2026-03-20T00:00:01Z",
          expiresAt: "2026-03-21T00:00:01Z",
          failureReason: null,
          datasetLayout: "SINGLE_DATASET",
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        exports: [
          {
            id: "exp-1",
            exportType: "EVENTS",
            format: "CSV",
            status: "READY",
            createdAt: "2026-03-20T00:00:00Z",
            readyAt: "2026-03-20T00:00:01Z",
            expiresAt: "2026-03-21T00:00:01Z",
            failureReason: null,
            datasetLayout: "SINGLE_DATASET",
          },
        ],
      }),
    });
  });

  await page.route("**/exports/exp-1/download", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        downloadUrl: "http://localhost:8000/exports/exp-1/content?token=abc",
        expiresAt: "2026-03-21T00:00:01Z",
      }),
    });
  });

  await page.goto("/exports");
  await expect(page.getByRole("heading", { name: "Exports" })).toBeVisible();

  await page.getByRole("button", { name: "Create export" }).click();
  await expect(page.getByText(/export request created/i)).toBeVisible();

  await page.getByRole("button", { name: "Download" }).click();
  await expect(page.getByText(/download link generated/i)).toBeVisible();
});
