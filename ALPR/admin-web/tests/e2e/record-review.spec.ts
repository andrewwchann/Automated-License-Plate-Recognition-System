import { expect, test } from "@playwright/test";

test("registry and enforcement review flows", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
  });

  await page.route("**/registry/records**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "reg-1",
            jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            normalizedPlate: "AAA111",
            permitType: "staff",
            expiryDate: "2030-01-01",
            zone: "A1",
            notes: "night",
            updatedAt: "2026-03-18T00:00:00Z",
          },
        ],
        page: 1,
        pageSize: 25,
        total: 1,
      }),
    });
  });

  await page.route("**/registry/records/reg-1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "reg-1",
        jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
        normalizedPlate: "AAA111",
        permitType: "staff",
        expiryDate: "2030-01-01",
        zone: "A1",
        notes: "night",
        updatedAt: "2026-03-18T00:00:00Z",
      }),
    });
  });

  await page.route("**/enforcement/records**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "enf-1",
            recordType: "POTENTIAL_VIOLATION",
            recognizedPlate: "ZZZ999",
            normalizedPlate: "ZZZ999",
            status: "REVIEW_PENDING",
            capturedAt: "2026-03-18T00:00:00Z",
            confidence: 0.91,
            location: "Lot B",
            evidenceMetadata: { camera: "east" },
            redactionApplied: false,
          },
        ],
        page: 1,
        pageSize: 25,
        total: 1,
      }),
    });
  });

  await page.route("**/enforcement/records/enf-1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "enf-1",
        recordType: "POTENTIAL_VIOLATION",
        recognizedPlate: "ZZZ999",
        normalizedPlate: "ZZZ999",
        status: "REVIEW_PENDING",
        capturedAt: "2026-03-18T00:00:00Z",
        confidence: 0.91,
        location: "Lot B",
        evidenceMetadata: { camera: "east" },
        redactionApplied: false,
      }),
    });
  });

  await page.goto("/registry/records");
  await expect(page.getByText("AAA111")).toBeVisible();
  await page.getByRole("button", { name: "View details" }).click();
  await expect(page.getByText(/record details/i)).toBeVisible();

  await page.goto("/enforcement/records");
  await expect(page.getByText("ZZZ999")).toBeVisible();
  await page.getByRole("button", { name: "View details" }).click();
  await expect(page.getByText(/review_pending/i)).toBeVisible();
});
