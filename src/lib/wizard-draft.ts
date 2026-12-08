// Wizard draft in sessionStorage. Honeypot and submission id never go in.
export const DRAFT_KEY = "pendaftaran-draft:v1";
const VERSION = 1;
const FIELDS = [
  "training_id",
  "schedule_id",
  "training_title",
  "participant_count",
  "company_name",
  "full_name",
  "job_title",
  "email",
  "phone",
  "message",
] as const;

export type WizardDraft = Partial<Record<(typeof FIELDS)[number], string | number | null>>;

function pick(values: Record<string, unknown>): WizardDraft {
  const draft: WizardDraft = {};
  for (const key of FIELDS) {
    const v = values[key];
    if (typeof v === "string" || typeof v === "number" || v === null) draft[key] = v;
  }
  return draft;
}

export function encodeDraft(values: Record<string, unknown>): string {
  return JSON.stringify({ v: VERSION, data: pick(values) });
}

// Anything unreadable or from another version is dropped, never half-restored.
export function decodeDraft(raw: string | null): WizardDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { v?: unknown; data?: unknown };
    if (parsed.v !== VERSION || typeof parsed.data !== "object" || parsed.data === null) return null;
    return pick(parsed.data as Record<string, unknown>);
  } catch {
    return null;
  }
}
