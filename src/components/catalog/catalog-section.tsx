import Link from "next/link";
import { Suspense } from "react";
import { Pager } from "@/components/catalog/pager";
import { CatalogSectionSkeleton } from "@/components/catalog/skeletons";
import { TrainingCard } from "@/components/catalog/training-card";
import { Button } from "@/components/ui/button";
import { type CatalogParams, catalogHref, changePage, parseCatalogParams, type Section, sectionKey } from "@/lib/catalog-params";
import { getCatalogSection, PAGE_SIZE } from "@/lib/data/catalog";
import { SECTION_ID, SECTION_TITLE } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Raw = Parameters<typeof parseCatalogParams>[0];

const GRID = "grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3 xl:gap-8";

// Only the section whose filters or own page changed gets a new key, so only it shows a skeleton.
export async function CatalogSection({ section, searchParams }: { section: Section; searchParams: Promise<Raw> }) {
  const params = parseCatalogParams(await searchParams);
  return (
    <Suspense key={sectionKey(section, params)} fallback={<CatalogSectionSkeleton section={section} />}>
      <SectionResults section={section} params={params} />
    </Suspense>
  );
}

async function SectionResults({ section, params }: { section: Section; params: CatalogParams }) {
  const rows = await getCatalogSection(section, params);
  const page = section === "s" ? params.hal_s : params.hal_ns;
  const total = rows[0]?.total_count ?? 0;
  const id = SECTION_ID[section];

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn("scroll-mt-(--header-h) py-14 md:py-16", section === "ns" && "bg-brand-soft")}
    >
      <div className="container-page flex flex-col gap-8">
        <header className="flex items-center gap-3">
          <h2 id={`${id}-heading`} className="text-2xl md:text-3xl">
            {SECTION_TITLE[section]}
          </h2>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-primary">{total} pelatihan</span>
        </header>

        {rows.length > 0 ? (
          <ul className={GRID}>
            {rows.map((row, i) => (
              <li key={row.id}>
                <TrainingCard row={row} index={i} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState section={section} params={params} page={page} />
        )}

        <Pager section={section} params={params} page={page} totalPages={Math.ceil(total / PAGE_SIZE)} />
      </div>
    </section>
  );
}

function EmptyState({ section, params, page }: { section: Section; params: CatalogParams; page: number }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-white p-8">
      <p className="text-lg font-semibold">Belum ada pelatihan {SECTION_TITLE[section]} yang cocok</p>
      <div className="flex flex-wrap gap-3">
        {page > 1 ? (
          <Button asChild variant="outline" className="rounded-full">
            <Link href={catalogHref(changePage(params, section, 1))}>Kembali ke halaman 1</Link>
          </Button>
        ) : (
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/pelatihan">Hapus filter</Link>
          </Button>
        )}
        <Button asChild className="rounded-full">
          <Link href="/pendaftaran">Ajukan kebutuhan pelatihan</Link>
        </Button>
      </div>
    </div>
  );
}
