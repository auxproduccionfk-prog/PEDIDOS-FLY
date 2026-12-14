import { expect, test } from "@playwright/test";

test("la página de inicio muestra el cartel de construcción", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /en construcción/i })).toBeVisible();
});
