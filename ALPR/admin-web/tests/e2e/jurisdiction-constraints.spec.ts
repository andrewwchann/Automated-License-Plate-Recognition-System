import { expect, test } from "@playwright/test";

test("constraints page is reachable from nav", async ({ page }) => {
  await page.goto("/jurisdictions/constraints");
  await expect(page.getByRole("heading", { name: "Jurisdiction Character Constraints" })).toBeVisible();
});
