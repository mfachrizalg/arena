import Image from "next/image";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { ViewTransition } from "react";
import type { CatalogRow } from "@/lib/data/catalog";
import { formatDateRange } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/labels";

// Staggered entrance: index is capped so long grids finish in about half a second.
// morph=false keeps the card out of the card-to-detail morph (used for related cards).
export function TrainingCard({ row, index, morph = true }: { row: CatalogRow; index: number; morph?: boolean }) {
  const place = row.method === "online" ? "Online" : (row.next_city ?? METHOD_LABEL[row.method]);
  const when = row.next_start_date && row.next_end_date ? formatDateRange(row.next_start_date, row.next_end_date) : null;
  return (
    <Link
      href={`/pelatihan/${row.slug}`}
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
      className="group flex gap-4 rounded-2xl border border-border bg-white p-3 shadow-xs transition-[transform,box-shadow] outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transform-none motion-reduce:transition-none animate-in fill-mode-both duration-300 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
    >
      <span className="relative shrink-0">
        <ViewTransition name={morph ? `t-img-${row.slug}` : undefined} share="morph" default="none">
          <Image
            src="/images/pelatihan.jpg"
            alt=""
            width={978}
            height={716}
            unoptimized
            sizes="96px"
            className="size-24 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
          />
        </ViewTransition>
        <span className="absolute -top-2 -left-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
          {METHOD_LABEL[row.method]}
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-1.5 py-0.5">
        <ViewTransition name={morph ? `t-title-${row.slug}` : undefined} share="morph-text" default="none">
          <span className="line-clamp-2 font-heading text-base leading-snug font-semibold text-foreground">{row.title}</span>
        </ViewTransition>
        <span className="truncate text-sm text-muted-foreground">
          {row.category_name} | {place}
        </span>
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays aria-hidden className="size-4 shrink-0" />
          {when ?? "Jadwal segera diumumkan"}
        </span>
      </span>
    </Link>
  );
}
