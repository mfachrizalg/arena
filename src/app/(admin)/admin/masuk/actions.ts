"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/login";

// `next` is limited to /admin paths (no open redirect). The client navigates on success, so its toast shows first.
export async function login(
  input: unknown,
  next: string,
): Promise<{ ok: true; next: string } | { ok: false; message: string }> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Periksa kembali email dan kata sandi" };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: "Email atau kata sandi salah" };

  const { data } = await supabase.auth.getClaims();
  if (data?.claims.app_metadata?.role !== "admin") {
    await supabase.auth.signOut({ scope: "local" });
    return { ok: false, message: "Akun ini tidak memiliki akses admin" };
  }
  return { ok: true, next: next.startsWith("/admin") ? next : "/admin" };
}
