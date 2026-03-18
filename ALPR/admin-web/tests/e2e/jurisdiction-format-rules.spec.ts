import { expect, test } from "@playwright/test";

test("format rules page is reachable from nav", async ({ page }) => {
  await page.goto("/jurisdictions/format-rules");
  await expect(page.getByRole("heading", { name: "Jurisdiction Format Rules" })).toBeVisible();
});
