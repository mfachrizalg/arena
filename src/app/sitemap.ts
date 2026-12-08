import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getTrainingSlugs } from "@/lib/data/training";
import { SITE_URL } from "@/lib/site";

const STATIC_PATHS = ["/pelatihan", "/tentang-kami", "/aktivitas", "/artikel", "/kontak"];

// 'use cache' keeps the sitemap prerendered (static) instead of per-request.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const slugs = await getTrainingSlugs();
  return [...STATIC_PATHS, ...slugs.map((slug) => `/pelatihan/${slug}`)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
