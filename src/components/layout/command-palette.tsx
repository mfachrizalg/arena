"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import type { CatalogRow } from "@/lib/data/catalog";
import { PELATIHAN_MENU } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Hit = Pick<CatalogRow, "slug" | "title" | "category_name" | "is_certified">;
type Result = { q: string; rows: Hit[]; failed: boolean };

export function CommandPalette({ light = false }: { light?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim();
  const [debounced, setDebounced] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 200);
    return () => clearTimeout(t);
  }, [q]);

  // Opening starts the client's chunk load, so the first search does not wait for it.
  useEffect(() => {
    if (open) void import("@/lib/supabase/public");
  }, [open]);
  // Aborting drops the stale response; supabase returns { error } instead of throwing.
  useEffect(() => {
    if (debounced.length < 2) return;
    const ctl = new AbortController();
    // Imported here, not at the top: supabase-js would otherwise ship in the bundle of every page.
    void import("@/lib/supabase/public")
      .then(({ createPublicClient }) =>
        createPublicClient().rpc("search_trainings", { p_q: debounced, p_page_size: 6 }).abortSignal(ctl.signal),
      )
      .then(({ data, error }) => {
        if (!ctl.signal.aborted) setResult({ q: debounced, rows: data ?? [], failed: error !== null });
      });
    return () => ctl.abort();
  }, [debounced, attempt]);

  const current = result?.q === debounced ? result : null;
  const searching = debounced.length >= 2 && current === null;

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function retry() {
    setResult(null);
    setAttempt((n) => n + 1);
  }

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        aria-label="Cari pelatihan"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => setOpen(true)}
        className={cn(
          "size-10 rounded-full",
          light && "border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white",
        )}
      >
        <Search className="size-4" aria-hidden />
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        title="Cari pelatihan"
        description="Cari pelatihan berdasarkan nama atau kompetensi"
      >
        <Command shouldFilter={false}>
          <CommandInput placeholder="Cari pelatihan atau kompetensi…" value={query} onValueChange={setQuery} />
          <CommandList>
            {q.length === 0 && (
              <CommandGroup heading="Pintasan">
                {PELATIHAN_MENU.map((item) => (
                  <CommandItem key={item.href} value={item.href} onSelect={() => go(item.href)}>
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {q.length === 1 && <p className="py-6 text-center text-sm text-muted-foreground">Ketik minimal 2 huruf</p>}
            {searching && (
              <div className="flex flex-col gap-2 p-2" aria-label="Memuat hasil">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            )}
            {current &&
              (current.failed ? (
                <CommandGroup>
                  <p className="px-2 py-3 text-sm text-muted-foreground">Gagal memuat hasil</p>
                  <CommandItem value="retry" onSelect={retry}>
                    Coba lagi
                  </CommandItem>
                </CommandGroup>
              ) : current.rows.length === 0 ? (
                <p className="px-2 py-3 text-sm text-muted-foreground">Tidak ada pelatihan untuk “{current.q}”</p>
              ) : (
                <CommandGroup heading="Pelatihan">
                  {current.rows.map((row) => (
                    <CommandItem key={row.slug} value={`hit-${row.slug}`} onSelect={() => go(`/pelatihan/${row.slug}`)}>
                      <div className="flex flex-col">
                        <span className="font-semibold">{row.title}</span>
                        <span className="text-sm text-muted-foreground">
                          {row.category_name} · {row.is_certified ? "Sertifikasi" : "Non Sertifikasi"}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            {/* Rendered only with results: cmdk would otherwise keep "all" selected once hits arrive. */}
            {q.length >= 2 && !searching && (
              <CommandGroup>
                <CommandItem value="all" onSelect={() => go(`/pelatihan?q=${encodeURIComponent(q)}`)}>
                  Lihat semua hasil
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
