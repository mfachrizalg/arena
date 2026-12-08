import { describe, expect, it } from "vitest";
import { formatDateRange } from "@/lib/format";

describe("formatDateRange", () => {
  it("formats a single day", () => {
    expect(formatDateRange("2026-03-05", "2026-03-05")).toBe("5 Maret 2026");
  });

  it("collapses days in the same month", () => {
    expect(formatDateRange("2026-03-05", "2026-03-07")).toBe("5–7 Maret 2026");
  });

  it("names both months across a month boundary", () => {
    expect(formatDateRange("2026-03-30", "2026-04-02")).toBe("30 Maret – 2 April 2026");
  });

  it("names both years across a year boundary", () => {
    expect(formatDateRange("2026-12-30", "2027-01-02")).toBe("30 Desember 2026 – 2 Januari 2027");
  });

  it("uses Indonesian month names", () => {
    expect(formatDateRange("2026-08-17", "2026-08-17")).toBe("17 Agustus 2026");
  });

  it("does not shift the day across timezones", () => {
    expect(formatDateRange("2026-01-01", "2026-01-01")).toBe("1 Januari 2026");
  });
});
