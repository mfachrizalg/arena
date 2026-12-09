import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Aktivitas" };

export default function AktivitasPage() {
  return (
    <PublicShell>
      <ComingSoon title="Aktivitas" />
    </PublicShell>
  );
}
