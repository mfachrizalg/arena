import { cacheLife, cacheTag } from "next/cache";
import type { CatalogRow } from "@/lib/data/catalog";
import { createPublicClient } from "@/lib/supabase/public";

export async function getTrainingSlugs(): Promise<string[]> {
  const { data, error } = await createPublicClient().from("trainings").select("slug").eq("is_published", true);
  if (error) throw error;
  return (data ?? []).map((r) => r.slug);
}

// Null when the slug is unknown or unpublished, which the page turns into notFound().
export async function getTrainingDetail(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("trainings");
  const supabase = createPublicClient();
  const { data: training, error } = await supabase
    .from("trainings")
    .select(
      "id, slug, title, method, is_certified, certification_note, description, requirements, facilities, learning_methods, category_slug",
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  if (!training) return null;

  const [modules, schedules, related] = await Promise.all([
    supabase
      .from("training_modules")
      .select("module_group, position, title, hours")
      .eq("training_id", training.id)
      .order("module_group")
      .order("position"),
    supabase
      .from("available_schedules")
      .select("id, start_date, end_date, venue, city")
      .eq("training_id", training.id)
      .order("start_date"),
    supabase.rpc("search_trainings", { p_category: training.category_slug, p_page_size: 4 }),
  ]);
  for (const result of [modules, schedules, related]) if (result.error) throw result.error;

  return {
    training,
    modules: modules.data ?? [],
    schedules: schedules.data ?? [],
    related: ((related.data ?? []) as CatalogRow[]).filter((r) => r.slug !== slug).slice(0, 3),
  };
}

// Wizard options: every published training plus its upcoming Jadwal, joined in the client.
export async function getTrainingOptions() {
  "use cache";
  cacheLife("hours");
  cacheTag("trainings");
  const supabase = createPublicClient();
  const [trainings, schedules] = await Promise.all([
    supabase.from("trainings").select("id, title, is_certified").eq("is_published", true).order("title"),
    supabase.from("available_schedules").select("id, training_id, start_date, end_date, city").order("start_date"),
  ]);
  if (trainings.error) throw trainings.error;
  if (schedules.error) throw schedules.error;
  return { trainings: trainings.data, schedules: schedules.data };
}
