import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

// Role lives in app_metadata, which only the service role can write. RLS is the real guard;
// this check keeps pages and actions from rendering or running for non-admins.
export async function requireAdmin() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.app_metadata?.role !== "admin") redirect("/admin/masuk");
  return data.claims;
}
