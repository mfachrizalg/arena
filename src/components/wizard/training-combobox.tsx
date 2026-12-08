"use client";

import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SECTION_TITLE } from "@/lib/labels";
import { cn } from "@/lib/utils";

export type TrainingOption = { id: string; title: string; is_certified: boolean };

// A catalog pick sets the id; typed text without a pick is a custom title (id null).
export function TrainingCombobox({
  options,
  title,
  invalid,
  onSelect,
}: {
  options: TrainingOption[];
  title: string;
  invalid: boolean;
  onSelect: (id: string | null, title: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const text = query.trim();
  const certified = options.filter((o) => o.is_certified);
  const others = options.filter((o) => !o.is_certified);

  function choose(id: string | null, label: string) {
    onSelect(id, label);
    setOpen(false);
    setQuery("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Pelatihan"
          aria-invalid={invalid}
          className="h-11 w-full justify-between rounded-full px-4 font-normal"
        >
          <span className={cn("truncate", !title && "text-muted-foreground")}>
            {title || "Pilih atau ketik nama pelatihan"}
          </span>
          <ChevronsUpDown aria-hidden className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
        <Command>
          <CommandInput placeholder="Cari pelatihan…" value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>Tidak ada pelatihan yang cocok</CommandEmpty>
            {text && (
              <CommandGroup>
                <CommandItem value={`custom ${text}`} onSelect={() => choose(null, text)}>
                  Gunakan “{text}” sebagai judul
                </CommandItem>
              </CommandGroup>
            )}
            {certified.length > 0 && (
              <CommandGroup heading={SECTION_TITLE.s}>
                {certified.map((o) => (
                  <CommandItem key={o.id} value={`${o.title} ${o.id}`} onSelect={() => choose(o.id, o.title)}>
                    {o.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {others.length > 0 && (
              <CommandGroup heading={SECTION_TITLE.ns}>
                {others.map((o) => (
                  <CommandItem key={o.id} value={`${o.title} ${o.id}`} onSelect={() => choose(o.id, o.title)}>
                    {o.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
