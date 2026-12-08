import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogHero } from "@/components/catalog/catalog-hero";
import { CatalogSection } from "@/components/catalog/catalog-section";
import { FilterBar } from "@/components/catalog/filter-bar";
import { CatalogSectionSkeleton, FilterBarSkeleton } from "@/components/catalog/skeletons";
import { PublicShell } from "@/components/layout/public-shell";
import { parseCatalogParams } from "@/lib/catalog-params";
import { getCategories, getCities } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Katalog Pelatihan" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function PelatihanPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PublicShell transparentHeader>
      <CatalogHero />
      <Suspense fallback={<FilterBarSkeleton />}>
        <FilterBarData searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<CatalogSectionSkeleton section="s" />}>
        <CatalogSection section="s" searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<CatalogSectionSkeleton section="ns" />}>
        <CatalogSection section="ns" searchParams={searchParams} />
      </Suspense>
    </PublicShell>
  );
}

async function FilterBarData({ searchParams }: { searchParams: SearchParams }) {
  const params = parseCatalogParams(await searchParams);
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  return <FilterBar params={params} categories={categories} cities={cities} />;
}
