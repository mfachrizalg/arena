import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

// Role lives in app_metadata, which only the service role can write. RLS is the real guard;
// these checks keep pages and actions from rendering or running for non-admins.
export async function getAdminClaims() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.app_metadata?.role === "admin" ? data.claims : null;
}

export async function requireAdmin() {
  const claims = await getAdminClaims();
  if (!claims) redirect("/admin/masuk");
  return claims;
}
