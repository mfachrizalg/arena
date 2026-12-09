import { expect, test } from "@playwright/test";
import { expectHydrated, toast, uniqueName } from "./helpers";

const DRAFT_KEY = "pendaftaran-draft:v1";

test("empty step 1 is blocked; edit keeps values; submit succeeds and clears the form", async ({ page }) => {
  await page.goto("/pendaftaran");
  const next = page.getByRole("button", { name: "Lanjut", exact: true });
  await expectHydrated(next);

  await next.click();
  await expect(page.getByText("Judul pelatihan wajib diisi")).toBeVisible();
  await expect(page.getByText("Jumlah peserta wajib diisi")).toBeVisible();
  await expect(page.getByText("Nama perusahaan wajib diisi")).toBeVisible();

  await page.getByRole("combobox", { name: "Pelatihan", exact: true }).click();
  await page.getByPlaceholder("Cari pelatihan…").fill("K3");
  // The first option is the free-text "Gunakan … sebagai judul" entry, which leaves training_id empty.
  await page.getByRole("option").filter({ hasNotText: "Gunakan" }).first().click();
  await expect(page.locator("#wizard-schedule")).toBeVisible();

  await page.locator("#participant_count").fill("3");
  await page.locator("#company_name").fill("PT Uji E2E");
  await next.click();
  await page.locator("#full_name").fill(uniqueName("E2E Wizard"));
  await page.locator("#email").fill(`e2e.${Date.now()}@example.com`);
  await page.locator("#phone").fill("081234567890");
  await next.click();

  await page.getByRole("button", { name: "Ubah" }).first().click();
  await expect(page.locator("#participant_count")).toHaveValue("3");
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Kirim Pendaftaran", exact: true }).click();
  await expect(page.locator("#wizard-done-title")).toBeVisible();
  await expect(toast(page, "Pendaftaran terkirim")).toBeVisible();

  await page.reload();
  await expect(page.locator("#participant_count")).toHaveValue("");
});

test("an unfinished draft comes back after reload", async ({ page }) => {
  await page.goto("/pendaftaran");
  const count = page.locator("#participant_count");
  await expectHydrated(count);
  await count.fill("7");
  // The draft is written 400 ms after the last edit; wait for it instead of a fixed sleep.
  await expect
    .poll(() => page.evaluate((key) => sessionStorage.getItem(key), DRAFT_KEY))
    .toContain('"participant_count":7');

  await page.reload();
  await expect(page.locator("#participant_count")).toHaveValue("7");
  await expect(toast(page, "Draf pendaftaran dipulihkan")).toBeVisible();
});
