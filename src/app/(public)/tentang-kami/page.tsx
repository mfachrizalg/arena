import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Tentang Kami" };

export default function TentangKamiPage() {
  return (
    <PublicShell>
      <ComingSoon title="Tentang Kami" />
    </PublicShell>
  );
}
