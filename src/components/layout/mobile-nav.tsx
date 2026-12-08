"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PRIMARY_NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function MobileNav({ light }: { light: boolean }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Buka menu"
          className={cn("size-10 rounded-full xl:hidden", light && "text-white hover:bg-white/10 hover:text-white")}
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 gap-0 p-6">
        <SheetHeader className="p-0">
          <SheetTitle className="text-left font-heading">Menu</SheetTitle>
          <SheetDescription className="sr-only">Navigasi situs Fresh Consultant</SheetDescription>
        </SheetHeader>
        <nav aria-label="Menu utama" className="mt-6 flex flex-col gap-1 font-heading text-base font-medium">
          {PRIMARY_NAV.map((item) =>
            item.children ? (
              <div key={item.label} className="flex flex-col gap-1 py-2">
                <span className="px-3 text-sm font-semibold text-muted-foreground">{item.label}</span>
                {item.children.map((child) => (
                  <Link key={child.href} href={child.href} className="rounded-xl px-3 py-2 hover:bg-muted">
                    {child.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link key={item.label} href={item.href!} className="rounded-xl px-3 py-2 hover:bg-muted">
                {item.label}
              </Link>
            )
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
