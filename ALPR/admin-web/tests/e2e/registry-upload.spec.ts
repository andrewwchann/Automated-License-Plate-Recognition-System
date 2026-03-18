import { expect, test } from "@playwright/test";

const reviewPayload = {
  id: "upload-123",
  jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
  mode: "MERGE",
  status: "REVIEW_READY",
  totalRows: 1,
  acceptedRows: 1,
  rejectedRows: 0,
  duplicateResolution: "In-memory dedupe",
  rowResults: [
    {
      rowReference: "ROW-1",
      status: "ACCEPTED",
      rawPlate: "ABC123",
      normalizedPlate: "ABC123",
      rejectionReason: null,
      normalizationChanged: false,
      normalizedBefore: null,
      normalizedAfter: null,
    },
  ],
};

test("upload review commit flow", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
  });

  await page.route("**/registry/uploads", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify(reviewPayload),
    });
  });

  await page.route("**/registry/uploads/upload-123", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(reviewPayload),
    });
  });

  await page.route("**/registry/uploads/upload-123/commit", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        decision: "COMMIT_ACCEPTED_ROWS",
        status: "COMMITTED",
        registryVersionId: "version-1",
        message: "Commit completed",
      }),
    });
  });

  await page.goto("/registry/uploads");
  await page.getByLabel("Jurisdiction ID").fill("1ecde7a2-7f95-42e3-9cdb-0f590ffea28a");
  await page.getByLabel("Registry file").setInputFiles({
    name: "plates.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("plate\nABC123\n"),
  });
  await page.getByRole("button", { name: "Upload for review" }).click();

  await expect(page.getByRole("heading", { name: "Review Upload" })).toBeVisible();
  await page.getByRole("button", { name: "Commit accepted rows" }).click();
  await expect(page.getByText(/Commit completed/i)).toBeVisible();
});
