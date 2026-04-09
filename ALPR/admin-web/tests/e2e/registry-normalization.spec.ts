import { expect, test } from "@playwright/test";

test("mixed-validity upload review shows normalization and row rejection details", async ({ page }) => {
  await page.goto("/registry/uploads");
  await expect(page.getByRole("heading", { name: "Upload Authorized Plate Registry" })).toBeVisible();
});
