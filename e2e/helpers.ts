import { expect, type Locator, type Page } from "@playwright/test";

// Public demo admin (README, D31). Seeded into the local DB by `pnpm db:reset`.
export const DEMO_ADMIN = { email: "demo.admin@example.com", password: "X5gQc6sCMxfPPFDpQp" };

// React attaches __reactProps$ to an element during hydration; before that, a click or submit never reaches its handler.
export async function expectHydrated(locator: Locator) {
  await expect
    .poll(() => locator.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps$"))))
    .toBe(true);
}

// Sonner renders each toast as [data-sonner-toast]; match by visible text.
export function toast(page: Page, text: string) {
  return page.locator("[data-sonner-toast]").filter({ hasText: text });
}

export function uniqueName(prefix: string) {
  return `${prefix} ${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function openFirstCertifiedDetail(page: Page) {
  await page.goto("/pelatihan");
  await page.locator("#sertifikasi a[href^='/pelatihan/']").first().click();
  await page.waitForURL(/\/pelatihan\/[^/?#]+$/);
}

// Sidebar form on a detail page; on mobile the same form sits further down the page.
export async function submitDetailRegistration(page: Page, fullName: string) {
  const form = page.locator("#pendaftaran");
  // The form loads when its panel nears the viewport, so bring the panel into view first.
  await form.scrollIntoViewIfNeeded();
  const submit = form.locator("button[type=submit]");
  await expectHydrated(submit);
  await form.locator("#company_name").fill("PT Uji E2E");
  await form.locator("#full_name").fill(fullName);
  await form.locator("#email").fill(`e2e.${Date.now()}@example.com`);
  await form.locator("#phone").fill("081234567890");
  await submit.click();
  await expect(toast(page, "Pendaftaran terkirim")).toBeVisible();
}
