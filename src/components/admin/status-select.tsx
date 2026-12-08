"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { StatusResult } from "@/app/(admin)/admin/(panel)/actions";
import { updateRegistrationStatus } from "@/app/(admin)/admin/(panel)/actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABEL } from "@/lib/labels";
import { STATUSES, type RegistrationRow, type RegistrationStatus } from "@/lib/registrations";
import { cn } from "@/lib/utils";

const DOT: Record<RegistrationStatus, string> = {
  new: "bg-primary",
  contacted: "bg-amber-500",
  confirmed: "bg-emerald-600",
  cancelled: "bg-muted-foreground",
};

type Props = {
  row: Pick<RegistrationRow, "id" | "full_name" | "status">;
  onPatch: (id: string, patch: Partial<RegistrationRow>) => void;
  onRefresh: (id: string) => void;
};

// Optimistic: the parent row changes first and is rolled back on failure.
export function StatusSelect({ row, onPatch, onRefresh }: Props) {
  const router = useRouter();

  function fail(result: Extract<StatusResult, { ok: false }>, retry: () => void) {
    if (result.reason === "session") {
      toast.error("Sesi berakhir, silakan masuk kembali");
      router.push("/admin/masuk");
      return;
    }
    toast.error("Gagal mengubah status", { action: { label: "Coba lagi", onClick: retry } });
  }

  async function change(next: RegistrationStatus) {
    const prev = row.status;
    onPatch(row.id, { status: next });
    const result = await updateRegistrationStatus({ id: row.id, status: next });
    if (!result.ok) {
      onPatch(row.id, { status: prev });
      fail(result, () => void change(next));
      return;
    }
    toast.success(`Status diubah menjadi ${STATUS_LABEL[next]}`, {
      description: row.full_name,
      duration: 6000,
      action: { label: "Urungkan", onClick: () => void undo(next, prev) },
    });
  }

  async function undo(from: RegistrationStatus, to: RegistrationStatus) {
    onPatch(row.id, { status: to });
    const result = await updateRegistrationStatus({ id: row.id, status: to, expect: from });
    if (result.ok) {
      toast.info("Perubahan dibatalkan");
      return;
    }
    if (result.reason === "stale") {
      onRefresh(row.id);
      toast.warning("Status sudah berubah lagi");
      return;
    }
    onPatch(row.id, { status: from });
    fail(result, () => void undo(from, to));
  }

  return (
    <Select value={row.status} onValueChange={(value) => void change(value as RegistrationStatus)}>
      <SelectTrigger aria-label={`Status ${row.full_name}`} className="h-9 min-w-40 rounded-full bg-white">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            <span className={cn("size-2 rounded-full", DOT[status])} aria-hidden />
            {STATUS_LABEL[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
