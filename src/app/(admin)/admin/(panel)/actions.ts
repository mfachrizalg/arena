"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminClaims } from "@/lib/auth";
import { STATUSES } from "@/lib/registrations";
import { createServerSupabase } from "@/lib/supabase/server";

// Local scope: signs out this browser only, other admin sessions keep working.
export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/masuk");
}

const statusInput = z.object({
  id: z.uuid(),
  status: z.enum(STATUSES),
  // Undo passes the status it expects to find, so it never overwrites a newer change.
  expect: z.enum(STATUSES).optional(),
});

export type StatusResult = { ok: true } | { ok: false; reason: "invalid" | "session" | "stale" | "failed" };

export async function updateRegistrationStatus(input: unknown): Promise<StatusResult> {
  const parsed = statusInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (!(await getAdminClaims())) return { ok: false, reason: "session" };

  const supabase = await createServerSupabase();
  let query = supabase.from("registrations").update({ status: parsed.data.status }).eq("id", parsed.data.id);
  if (parsed.data.expect) query = query.eq("status", parsed.data.expect);
  const { data, error } = await query.select("id").maybeSingle();
  if (error) return { ok: false, reason: "failed" };
  if (!data) return { ok: false, reason: parsed.data.expect ? "stale" : "failed" };
  return { ok: true };
}
