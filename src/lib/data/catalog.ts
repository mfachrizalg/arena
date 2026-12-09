import { cacheLife, cacheTag } from "next/cache";
import type { CatalogParams, Section, Sort } from "@/lib/catalog-params";
import { createPublicClient } from "@/lib/supabase/public";

export const PAGE_SIZE = 12;

// Generated types say next_* is never null, but search_trainings returns null when a training has no Jadwal.
export type CatalogRow = {
  id: string;
  slug: string;
  title: string;
  method: "online" | "offline" | "hybrid";
  is_certified: boolean;
  category_name: string;
  next_start_date: string | null;
  next_end_date: string | null;
  next_city: string | null;
  total_count: number;
};

const SORT_TO_RPC: Record<Sort, string> = { terdekat: "upcoming", terbaru: "newest", az: "title" };

export async function getCatalogSection(section: Section, params: CatalogParams): Promise<CatalogRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trainings");
  const { data, error } = await createPublicClient().rpc("search_trainings", {
    p_certified: section === "s",
    p_q: params.q || undefined,
    p_category: params.kategori || undefined,
    p_method: params.metode || undefined,
    p_city: params.lokasi || undefined,
    p_sort: SORT_TO_RPC[params.urut],
    p_page: section === "s" ? params.hal_s : params.hal_ns,
    p_page_size: PAGE_SIZE,
  });
  if (error) throw error;
  return (data ?? []) as CatalogRow[];
}

export async function getCategories(): Promise<{ slug: string; name: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trainings");
  const { data, error } = await createPublicClient().from("categories").select("slug, name").order("name");
  if (error) throw error;
  return data ?? [];
}

// Cities with an upcoming Jadwal, for the Lokasi filter.
export async function getCities(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trainings");
  const { data, error } = await createPublicClient().from("available_schedules").select("city");
  if (error) throw error;
  const cities = new Set((data ?? []).map((r) => r.city).filter((c): c is string => c !== null));
  return [...cities].sort((a, b) => a.localeCompare(b, "id"));
}
