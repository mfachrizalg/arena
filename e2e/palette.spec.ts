import { expect, test } from "@playwright/test";

test("arrow keys move the highlight; Enter opens the highlighted training", async ({ page }) => {
  await page.goto("/pelatihan");
  const input = page.locator("[cmdk-input]");
  // Retry the shortcut until React has attached the listener; a press before hydration does nothing.
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(input).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });

  await page.keyboard.type("an");
  // "Lihat semua hasil" shows before the debounced search returns, so wait for hits beyond it.
  const items = page.locator("[cmdk-item]");
  await expect.poll(() => items.count()).toBeGreaterThan(2);

  const selectedIndex = () =>
    items.evaluateAll((els) => els.findIndex((el) => el.getAttribute("aria-selected") === "true"));
  const start = await selectedIndex();

  await page.keyboard.press("ArrowDown");
  await expect.poll(selectedIndex).toBe(start + 1);
  await page.keyboard.press("ArrowUp");
  await expect.poll(selectedIndex).toBe(start);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/pelatihan\/[^/?#]+$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});
