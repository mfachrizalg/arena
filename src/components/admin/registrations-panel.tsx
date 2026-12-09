"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { RegistrationSheet } from "@/components/admin/registration-sheet";
import { RegistrationsToolbar } from "@/components/admin/registrations-toolbar";
import { StatusSelect } from "@/components/admin/status-select";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateRange } from "@/lib/format";
import {
  REGISTRATION_SELECT,
  formatWhen,
  matchesFilters,
  type RegistrationFilters,
  type RegistrationRow,
} from "@/lib/registrations";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type Props = {
  rows: RegistrationRow[];
  trainings: { id: string; title: string }[];
  filters: RegistrationFilters;
};

export function RegistrationsPanel({ rows: initialRows, trainings, filters }: Props) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const selected = rows.find((row) => row.id === selectedId) ?? null;

  useEffect(() => {
    const supabase = createBrowserSupabase();
    let channel: RealtimeChannel | null = null;

    // Realtime checks RLS against the JWT it holds when a channel joins. Give it the admin token,
    // then join again on every session event (sign-in, token refresh) so it never runs as anon.
    function join() {
      channel = supabase
        .channel("registrations-live")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "registrations" }, async (payload) => {
          const { data } = await supabase.from("registrations").select(REGISTRATION_SELECT).eq("id", payload.new.id).single();
          if (!data) return;
          const row = data as unknown as RegistrationRow;
          if (matchesFilters(row, filters)) {
            setRows((prev) => [row, ...prev.filter((existing) => existing.id !== row.id)]);
            setFresh(row.id);
          }
          toast.info(`Pendaftaran baru: ${row.full_name}`, {
            description: row.training_title,
            action: { label: "Lihat", onClick: () => setSelectedId(row.id) },
          });
        })
        .subscribe((status) => {
          setLive(status === "SUBSCRIBED");
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            toast.warning("Pembaruan langsung terputus", { action: { label: "Muat ulang", onClick: () => router.refresh() } });
          }
        });
    }

    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) return;
      supabase.realtime.setAuth(session.access_token);
      if (channel) void supabase.removeChannel(channel);
      join();
    });

    return () => {
      auth.subscription.unsubscribe();
      if (channel) void supabase.removeChannel(channel);
    };
  }, [filters, router]);

  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setFresh(null), 3000);
    return () => clearTimeout(timer);
  }, [fresh]);

  function patchRow(id: string, patch: Partial<RegistrationRow>) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  async function refreshRow(id: string) {
    const { data } = await createBrowserSupabase().from("registrations").select(REGISTRATION_SELECT).eq("id", id).single();
    if (data) setRows((prev) => prev.map((row) => (row.id === id ? (data as unknown as RegistrationRow) : row)));
  }

  const filtered = Boolean(filters.q || filters.status || filters.training);

  return (
    <div className="flex flex-col gap-6">
      <RegistrationsToolbar filters={filters} trainings={trainings} live={live} />
      {rows.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-white p-10">
          {filtered ? (
            <>
              <p className="font-medium text-foreground">Tidak ada pendaftaran yang cocok</p>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/admin">Hapus filter</Link>
              </Button>
            </>
          ) : (
            <p className="text-muted-foreground">Belum ada pendaftaran. Pendaftaran baru akan muncul di sini otomatis.</p>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Diterima</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Perusahaan</TableHead>
                <TableHead>Pelatihan</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <motion.tr
                  key={row.id}
                  initial={row.id === fresh ? { opacity: 0, y: -8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("border-b transition-colors hover:bg-muted/50", row.id === fresh && "bg-primary/5")}
                >
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatWhen(row.created_at)}</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => setSelectedId(row.id)}
                      className="rounded font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {row.full_name}
                    </button>
                  </TableCell>
                  <TableCell>{row.company_name}</TableCell>
                  <TableCell>
                    <span className="block">{row.training_title}</span>
                    {row.schedules && (
                      <span className="block text-muted-foreground">
                        {formatDateRange(row.schedules.start_date, row.schedules.end_date)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusSelect row={row} onPatch={patchRow} onRefresh={refreshRow} />
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {selected && (
        <RegistrationSheet row={selected} onClose={() => setSelectedId(null)} onPatch={patchRow} onRefresh={refreshRow} />
      )}
    </div>
  );
}
