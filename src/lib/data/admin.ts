import { requireAdmin } from "@/lib/auth";
import { REGISTRATION_SELECT, type RegistrationFilters, type RegistrationRow } from "@/lib/registrations";
import { createServerSupabase } from "@/lib/supabase/server";

const LIST_LIMIT = 200; // newest first; the admin list is not paginated

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export async function getRegistrations(filters: RegistrationFilters): Promise<RegistrationRow[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  let query = supabase
    .from("registrations")
    .select(REGISTRATION_SELECT)
    .order("created_at", { ascending: false })
    .limit(LIST_LIMIT);
  if (filters.q) query = query.ilike("search_text", `%${escapeLike(filters.q.toLowerCase())}%`);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.training) query = query.eq("training_id", filters.training);
  const { data, error } = await query;
  if (error) throw error;
  return data as unknown as RegistrationRow[];
}

export async function getTrainingOptions() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("trainings").select("id, title").order("title");
  if (error) throw error;
  return data;
}
