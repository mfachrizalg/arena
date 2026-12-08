import { BadgeCheck, ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Button } from "@/components/ui/button";

// Morph targets: the catalog card's image and title animate into these (names match by slug).
export function DetailHero({
  slug,
  title,
  isCertified,
  certificationNote,
}: {
  slug: string;
  title: string;
  isCertified: boolean;
  certificationNote: string | null;
}) {
  return (
    <section className="container-page grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[minmax(0,1fr)_491px] lg:gap-12 lg:pt-16">
      <div className="flex flex-col gap-6">
        <Link
          href="/pelatihan"
          transitionTypes={["nav-back"]}
          className="flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Katalog Pelatihan
        </Link>
        <ViewTransition name={`t-title-${slug}`} share="morph-text" default="none">
          <h1 className="text-3xl text-balance md:text-4xl lg:text-[40px] lg:leading-tight">{title}</h1>
        </ViewTransition>
        {isCertified && (
          <p className="flex items-start gap-3 rounded-2xl bg-brand-soft px-5 py-4 font-heading font-semibold text-primary">
            <BadgeCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
            <span>{certificationNote ?? "Termasuk sertifikat kompetensi"}</span>
          </p>
        )}
        <Button asChild className="h-12 w-fit rounded-full px-8 font-heading font-semibold">
          <a href="#pendaftaran">Daftar Pelatihan Sekarang</a>
        </Button>
      </div>
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-3xl lg:h-[360px] lg:aspect-auto">
        <ViewTransition name={`t-img-${slug}`} share="morph" default="none">
          <Image src="/images/pelatihan.jpg" alt="" fill unoptimized sizes="(min-width: 1024px) 491px, 100vw" className="object-cover" />
        </ViewTransition>
      </div>
    </section>
  );
}
