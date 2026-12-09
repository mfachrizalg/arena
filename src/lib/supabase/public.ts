import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// Cookie-less client for public reads. Required inside 'use cache', where request cookies are off limits.
export function createPublicClient() {
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
