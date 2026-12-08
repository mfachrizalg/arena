export const PHONE_RE = /^\+62[1-9]\d{7,11}$/;

// Maps 08…, 62… and +62… (spaces, dashes, brackets allowed) to +62…; anything else fails PHONE_RE.
export function normalizePhone(input: string): string {
  const digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+62")) return digits;
  if (digits.startsWith("62")) return `+${digits}`;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  return digits;
}
