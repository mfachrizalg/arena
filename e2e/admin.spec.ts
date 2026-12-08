import { expect, test } from "@playwright/test";
import { DEMO_ADMIN, openFirstCertifiedDetail, submitDetailRegistration, toast, uniqueName } from "./helpers";

test("admin: guard, login toasts, search, status change and undo", async ({ page }) => {
  // A uniquely named registration, so the admin steps target only this row.
  const name = uniqueName("E2E Admin");
  await openFirstCertifiedDetail(page);
  await submitDetailRegistration(page, name);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/masuk/);

  const submit = page.getByRole("button", { name: "Masuk", exact: true });
  await page.getByLabel("Email").fill(DEMO_ADMIN.email);
  await page.getByLabel("Kata sandi").fill("kata-sandi-salah");
  await submit.click();
  await expect(toast(page, "Email atau kata sandi salah")).toBeVisible();

  await page.getByLabel("Kata sandi").fill(DEMO_ADMIN.password);
  await submit.click();
  await expect(toast(page, "Selamat datang kembali")).toBeVisible();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Pendaftaran", exact: true })).toBeVisible();

  // The search is applied by a server navigation. Wait for it to commit, or its stale snapshot can land after the undo.
  await page.getByLabel("Cari pendaftaran").fill(name);
  await expect(page).toHaveURL(/[?&]q=/);
  await expect(page.locator("tbody tr", { hasText: name })).toHaveCount(1);

  const status = page.getByRole("combobox", { name: `Status ${name}` });
  await status.click();
  await page.getByRole("option", { name: "Dihubungi", exact: true }).click();
  await expect(toast(page, "Status diubah menjadi Dihubungi")).toBeVisible();
  await expect(status).toContainText("Dihubungi");

  await page.getByRole("button", { name: "Urungkan", exact: true }).click();
  await expect(toast(page, "Perubahan dibatalkan")).toBeVisible();
  await expect(status).toContainText("Baru");

  // The search lives in the URL, so the reload keeps the same row in view.
  await page.reload();
  await expect(page.getByRole("combobox", { name: `Status ${name}` })).toContainText("Baru");
});
