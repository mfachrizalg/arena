// Client-safe: no server imports here, so admin client components can use it.
import type { Database } from "@/lib/database.types";

export type RegistrationStatus = Database["public"]["Enums"]["registration_status"];
export const STATUSES = ["new", "contacted", "confirmed", "cancelled"] as const satisfies readonly RegistrationStatus[];

export type RegistrationFilters = { q?: string; status?: RegistrationStatus; training?: string };

export type RegistrationRow = {
  id: string;
  created_at: string;
  full_name: string;
  company_name: string;
  job_title: string | null;
  email: string;
  phone: string;
  message: string | null;
  training_id: string | null;
  training_title: string;
  participant_count: number | null;
  source: Database["public"]["Enums"]["registration_source"];
  status: RegistrationStatus;
  schedules: { start_date: string; end_date: string; city: string | null } | null;
};

// The realtime INSERT payload has no joined schedule, so the panel refetches the row with this select.
export const REGISTRATION_SELECT =
  "id, created_at, full_name, company_name, job_title, email, phone, message, training_id, training_title, participant_count, source, status, schedules(start_date, end_date, city)";

export function parseFilters(raw: Record<string, string | string[] | undefined>): RegistrationFilters {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
  const status = one(raw.status);
  return {
    q: one(raw.q),
    status: STATUSES.find((s) => s === status),
    training: one(raw.training),
  };
}

export function hrefFor(current: RegistrationFilters, next: RegistrationFilters = {}) {
  const merged = { ...current, ...next };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.status) params.set("status", merged.status);
  if (merged.training) params.set("training", merged.training);
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

// Same fields the server's search_text covers, so a realtime row is filtered like a fetched one.
export function matchesFilters(
  row: Pick<RegistrationRow, "status" | "training_id" | "full_name" | "company_name" | "email" | "training_title">,
  filters: RegistrationFilters,
) {
  if (filters.status && row.status !== filters.status) return false;
  if (filters.training && row.training_id !== filters.training) return false;
  if (filters.q) {
    const haystack = `${row.full_name} ${row.company_name} ${row.email} ${row.training_title}`.toLowerCase();
    if (!haystack.includes(filters.q.toLowerCase())) return false;
  }
  return true;
}

const WHEN = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
export const formatWhen = (iso: string) => WHEN.format(new Date(iso));
