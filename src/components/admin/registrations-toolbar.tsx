"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABEL } from "@/lib/labels";
import { STATUSES, hrefFor, type RegistrationFilters, type RegistrationStatus } from "@/lib/registrations";
import { cn } from "@/lib/utils";

type Props = {
  filters: RegistrationFilters;
  trainings: { id: string; title: string }[];
  live: boolean;
};

export function RegistrationsToolbar({ filters, trainings, live }: Props) {
  const router = useRouter();
  const [text, setText] = useState(filters.q ?? "");

  // Search is debounced into the URL; the panel remounts on the new filters (see page.tsx).
  useEffect(() => {
    const q = text.trim() || undefined;
    if (q === filters.q) return;
    const timer = setTimeout(() => router.replace(hrefFor(filters, { q }), { scroll: false }), 300);
    return () => clearTimeout(timer);
  }, [text, filters, router]);

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1 md:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Cari pendaftaran"
            placeholder="Cari nama, perusahaan, email, pelatihan…"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="h-11 rounded-full bg-white pl-11"
          />
        </div>
        <Select
          value={filters.status ?? "all"}
          onValueChange={(value) =>
            router.replace(hrefFor(filters, { status: value === "all" ? undefined : (value as RegistrationStatus) }), { scroll: false })
          }
        >
          <SelectTrigger aria-label="Filter status" className="h-11 w-44 rounded-full bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            {STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABEL[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.training ?? "all"}
          onValueChange={(value) => router.replace(hrefFor(filters, { training: value === "all" ? undefined : value }), { scroll: false })}
        >
          <SelectTrigger aria-label="Filter pelatihan" className="h-11 w-64 rounded-full bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua pelatihan</SelectItem>
            {trainings.map((training) => (
              <SelectItem key={training.id} value={training.id}>
                {training.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p aria-live="polite" className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className={cn("size-2.5 rounded-full", live ? "bg-emerald-500" : "bg-muted-foreground/50")} aria-hidden />
        {live ? "Pembaruan langsung aktif" : "Pembaruan langsung terputus"}
      </p>
    </div>
  );
}
