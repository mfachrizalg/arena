import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Artikel" };

export default function ArtikelPage() {
  return (
    <PublicShell>
      <ComingSoon title="Artikel" />
    </PublicShell>
  );
}
