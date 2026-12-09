import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

// Carries the admin session cookie, so Realtime and RLS see the admin role.
export function createBrowserSupabase() {
  return createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
