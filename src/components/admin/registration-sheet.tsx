"use client";

import { toast } from "sonner";
import { StatusSelect } from "@/components/admin/status-select";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDateRange } from "@/lib/format";
import { SOURCE_LABEL } from "@/lib/labels";
import { formatWhen, type RegistrationRow } from "@/lib/registrations";

type Props = {
  row: RegistrationRow;
  onClose: () => void;
  onPatch: (id: string, patch: Partial<RegistrationRow>) => void;
  onRefresh: (id: string) => void;
};

export function RegistrationSheet({ row, onClose, onPatch, onRefresh }: Props) {
  const digits = row.phone.replace(/\D/g, "");

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch {
      toast.error("Gagal menyalin");
    }
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{row.full_name}</SheetTitle>
          <SheetDescription>{[row.job_title, row.company_name].filter(Boolean).join(" · ")}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-6">
          <StatusSelect row={row} onPatch={onPatch} onRefresh={onRefresh} />
          <dl className="grid gap-4 text-sm">
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="flex items-center justify-between gap-3">
                <span className="break-all">{row.email}</span>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => copy(row.email, "Email disalin")}>
                  Salin email
                </Button>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Nomor HP</dt>
              <dd className="flex flex-wrap items-center justify-between gap-3">
                <span>{row.phone}</span>
                <span className="flex gap-2">
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => copy(row.phone, "Nomor HP disalin")}>
                    Salin nomor
                  </Button>
                  <Button asChild size="sm" className="rounded-full">
                    <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </Button>
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Pelatihan</dt>
              <dd>
                {row.training_title}
                {row.schedules && (
                  <span className="block text-muted-foreground">
                    {formatDateRange(row.schedules.start_date, row.schedules.end_date)} · {row.schedules.city ?? "Online"}
                  </span>
                )}
              </dd>
            </div>
            {row.participant_count !== null && (
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Jumlah peserta</dt>
                <dd>{row.participant_count}</dd>
              </div>
            )}
            {row.message && (
              <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground">Pesan</dt>
                <dd className="whitespace-pre-line">{row.message}</dd>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Sumber</dt>
              <dd>{SOURCE_LABEL[row.source]}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Diterima</dt>
              <dd>{formatWhen(row.created_at)}</dd>
            </div>
          </dl>
        </div>
      </SheetContent>
    </Sheet>
  );
}
