import { describe, expect, it } from "vitest";
import { PHONE_RE, normalizePhone } from "@/lib/validation/phone";

describe("normalizePhone", () => {
  it.each([
    ["0812-3456-7890", "+6281234567890"],
    ["+62 812 3456 7890", "+6281234567890"],
    ["6281234567890", "+6281234567890"],
    ["(0274) 422-1986", "+622744221986"],
  ])("maps %s to %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});

describe("PHONE_RE", () => {
  it.each(["+6281234567890", "+6281234567"])("accepts %s", (phone) => {
    expect(PHONE_RE.test(phone)).toBe(true);
  });

  it.each(["+62812345", "+6201234567890", "08123456789"])("rejects %s", (phone) => {
    expect(PHONE_RE.test(phone)).toBe(false);
  });
});
