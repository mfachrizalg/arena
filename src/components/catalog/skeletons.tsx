import type { Section } from "@/lib/catalog-params";
import { PAGE_SIZE } from "@/lib/data/catalog";
import { SECTION_ID, SECTION_TITLE } from "@/lib/labels";
import { cn } from "@/lib/utils";

const PULSE = "animate-pulse bg-border motion-reduce:animate-none";
const GRID = "grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3 xl:gap-8";

export function FilterBarSkeleton() {
  return (
    <div aria-hidden className="container-page flex flex-col gap-5 py-8">
      <div className="flex gap-3">
        <div className={cn("h-12 flex-1 rounded-full", PULSE)} />
        <div className={cn("h-12 w-40 rounded-full", PULSE)} />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={cn("h-10 w-28 rounded-full", PULSE)} />
        ))}
      </div>
    </div>
  );
}

export function TrainingCardSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-white p-3">
      <div className={cn("size-24 shrink-0 rounded-xl", PULSE)} />
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
        <div className={cn("h-4 w-4/5 rounded", PULSE)} />
        <div className={cn("h-4 w-3/5 rounded", PULSE)} />
        <div className={cn("mt-auto h-3 w-2/5 rounded", PULSE)} />
        <div className={cn("h-3 w-1/2 rounded", PULSE)} />
      </div>
    </div>
  );
}

// Same wrapper, heading, grid and pager height as the loaded section, so nothing jumps when results arrive.
export function CatalogSectionSkeleton({ section }: { section: Section }) {
  return (
    <section
      id={SECTION_ID[section]}
      aria-busy="true"
      className={cn("scroll-mt-(--header-h) py-14 md:py-16", section === "ns" && "bg-brand-soft")}
    >
      <div className="container-page flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl md:text-3xl">{SECTION_TITLE[section]}</h2>
          <div className={cn("h-7 w-24 rounded-full", PULSE)} />
        </div>
        <ul className={GRID}>
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <li key={i}>
              <TrainingCardSkeleton />
            </li>
          ))}
        </ul>
        <div aria-hidden className="flex justify-center gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={cn("size-9 rounded-full", PULSE)} />
          ))}
        </div>
      </div>
    </section>
  );
}
