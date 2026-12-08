"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PRIMARY_NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";

// transparent: sits over the catalog hero until the page scrolls past 16px.
export function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!transparent) return;
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparent]);

  const light = transparent && !scrolled;
  const linkClass = "rounded-full px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,color] duration-300",
        light ? "text-white" : "bg-white/90 text-foreground shadow-sm backdrop-blur-md"
      )}
    >
      <div className="container-page flex h-(--header-h) items-center justify-between gap-4">
        <Link href="/pelatihan" aria-label="Fresh Consultant, beranda" className="shrink-0 rounded-md">
          <Image
            src={light ? "/brand/logo-white.png" : "/brand/logo.png"}
            alt=""
            width={126}
            height={64}
            unoptimized
            preload
            className="h-12 w-auto xl:h-14"
          />
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-8 font-heading text-base font-medium xl:flex">
          {PRIMARY_NAV.map((item) =>
            item.children ? (
              <Popover key={item.label}>
                <PopoverTrigger className={cn(linkClass, "inline-flex items-center gap-1")}>
                  {item.label}
                  <ChevronDown className="size-4" aria-hidden />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-60 rounded-2xl p-2">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="block rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      {child.label}
                    </Link>
                  ))}
                </PopoverContent>
              </Popover>
            ) : (
              <Link key={item.label} href={item.href!} className={linkClass}>
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            asChild
            variant="outline"
            size="icon"
            className={cn("size-10 rounded-full", light && "border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white")}
          >
            <Link href="/pelatihan" aria-label="Cari pelatihan">
              <Search className="size-4" aria-hidden />
            </Link>
          </Button>
          <Button
            asChild
            className="hidden h-11 rounded-full px-6 font-heading font-semibold sm:inline-flex"
          >
            <Link href="/pendaftaran">Hubungi Kami</Link>
          </Button>
          <MobileNav light={light} />
        </div>
      </div>
    </header>
  );
}
