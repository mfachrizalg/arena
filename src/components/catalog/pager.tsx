"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { type CatalogParams, catalogHref, changePage, type Section } from "@/lib/catalog-params";
import { SECTION_ID, SECTION_TITLE } from "@/lib/labels";
import { getPageItems } from "@/lib/pagination";
import { cn } from "@/lib/utils";

export function Pager({
  section,
  params,
  page,
  totalPages,
}: {
  section: Section;
  params: CatalogParams;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const href = (n: number) => catalogHref(changePage(params, section, n));
  // The results swap in below the section header, so bring that header back into view.
  const toSection = () =>
    document.getElementById(SECTION_ID[section])?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  const arrowClass =
    "inline-flex size-9 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-muted";

  return (
    <nav aria-label={`Halaman ${SECTION_TITLE[section]}`} className="flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} scroll={false} onClick={toSection} aria-label="Halaman sebelumnya" className={arrowClass}>
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-hidden className="inline-flex size-9 items-center justify-center text-muted-foreground/40">
          <ChevronLeft className="size-4" />
        </span>
      )}

      <span className="px-2 text-sm font-medium text-muted-foreground md:hidden">
        {page} / {totalPages}
      </span>
      <ol className="hidden items-center gap-2 md:flex">
        {getPageItems(page, totalPages).map((item, i) =>
          item === "ellipsis" ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={href(item)}
                scroll={false}
                onClick={toSection}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors",
                  item === page ? "bg-primary text-white" : "border border-border bg-white text-foreground hover:bg-muted",
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ol>

      {page < totalPages ? (
        <Link href={href(page + 1)} scroll={false} onClick={toSection} aria-label="Halaman berikutnya" className={arrowClass}>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-hidden className="inline-flex size-9 items-center justify-center text-muted-foreground/40">
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
