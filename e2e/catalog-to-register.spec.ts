import { expect, test } from "@playwright/test";
import { expectHydrated, submitDetailRegistration, uniqueName } from "./helpers";

test("filter to Tatap Muka, open the first certified training, register", async ({ page }) => {
  await page.goto("/pelatihan");
  const metode = page.getByRole("button", { name: "Metode", exact: true });
  await expectHydrated(metode);
  await metode.click();
  await page.getByRole("button", { name: "Tatap Muka", exact: true }).click();
  await expect(page).toHaveURL(/metode=offline/);
  expect(page.url()).not.toContain("hal_");

  const card = page.locator("#sertifikasi a[href^='/pelatihan/']").first();
  const title = (await card.locator("span.line-clamp-2").innerText()).trim();
  await card.click();
  await page.waitForURL(/\/pelatihan\/[^/?#]+$/);
  await expect(page.locator("h1").first()).toHaveText(title);

  await submitDetailRegistration(page, uniqueName("E2E Katalog"));
});
