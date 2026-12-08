"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { type CatalogParams, catalogHref, changeFilter } from "@/lib/catalog-params";
import { METHOD_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Change = Parameters<typeof changeFilter>[1];
type Option = { label: string; value: string };

export function FilterBar({
  params,
  categories,
  cities,
}: {
  params: CatalogParams;
  categories: { slug: string; name: string }[];
  cities: string[];
}) {
  const router = useRouter();

  function go(change: Change) {
    if (change.metode === "online" && params.lokasi) {
      toast.info("Filter lokasi dihapus", { description: "Lokasi tidak berlaku untuk pelatihan online." });
    }
    router.push(catalogHref(changeFilter(params, change)), { scroll: false });
  }

  return (
    <section aria-label="Cari dan saring pelatihan" className="container-page flex flex-col gap-5 py-8">
      <form
        role="search"
        className="flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          go({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={params.q}
            name="q"
            defaultValue={params.q}
            aria-label="Cari pelatihan"
            placeholder="Cari pelatihan atau kompetensi..."
            className="h-12 rounded-full pl-11"
          />
        </div>
        <Button type="submit" className="h-12 shrink-0 rounded-full px-6 font-heading font-semibold max-sm:size-12 max-sm:p-0">
          <Search aria-hidden className="sm:hidden" />
          <span className="max-sm:sr-only">Cari Pelatihan</span>
        </Button>
      </form>

      <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <Chip
          label="Kategori"
          current={params.kategori}
          options={[{ label: "Semua kategori", value: "" }, ...categories.map((c) => ({ label: c.name, value: c.slug }))]}
          onPick={(value) => go({ kategori: value })}
        />
        <Chip
          label="Metode"
          current={params.metode}
          options={[
            { label: "Semua metode", value: "" },
            { label: METHOD_LABEL.online, value: "online" },
            { label: METHOD_LABEL.offline, value: "offline" },
            { label: METHOD_LABEL.hybrid, value: "hybrid" },
          ]}
          onPick={(value) => go({ metode: value as Change["metode"] })}
        />
        <Chip
          label="Lokasi"
          current={params.lokasi}
          disabled={params.metode === "online"}
          options={[{ label: "Semua lokasi", value: "" }, ...cities.map((c) => ({ label: c, value: c }))]}
          onPick={(value) => go({ lokasi: value })}
        />
        <Chip
          label="Urutkan"
          current={params.urut}
          fallback="terdekat"
          options={[
            { label: "Terdekat", value: "terdekat" },
            { label: "Terbaru", value: "terbaru" },
            { label: "A–Z", value: "az" },
          ]}
          onPick={(value) => go({ urut: value as Change["urut"] })}
        />
      </div>
    </section>
  );
}

// Popover from md up, bottom drawer below. Both share one open state; only one is visible at a time.
function Chip({
  label,
  current,
  fallback = "",
  options,
  disabled = false,
  onPick,
}: {
  label: string;
  current: string;
  fallback?: string;
  options: Option[];
  disabled?: boolean;
  onPick: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = current !== fallback;
  const text = active ? (options.find((o) => o.value === current)?.label ?? label) : label;
  const triggerClass = cn(
    "inline-flex h-10 shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    active ? "border-primary bg-brand-soft text-primary" : "border-border bg-white text-foreground hover:bg-muted",
  );
  const content = (
    <>
      {text}
      <ChevronDown aria-hidden className="size-4" />
    </>
  );
  const list = (
    <ul className="flex flex-col gap-1 p-2">
      {options.map((o) => {
        const selected = o.value === current;
        return (
          <li key={o.value || "all"}>
            <button
              type="button"
              aria-current={selected || undefined}
              onClick={() => {
                setOpen(false);
                onPick(o.value);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors hover:bg-muted",
                selected && "font-semibold text-primary",
              )}
            >
              {o.label}
              {selected && <Check aria-hidden className="size-4" />}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="shrink-0 md:hidden">
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger disabled={disabled} className={triggerClass}>
            {content}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="text-left">
              <DrawerTitle>{label}</DrawerTitle>
            </DrawerHeader>
            <div className="pb-6">{list}</div>
          </DrawerContent>
        </Drawer>
      </div>
      <div className="hidden shrink-0 md:block">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" disabled={disabled} className={triggerClass}>
              {content}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 rounded-2xl p-0">
            {list}
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
