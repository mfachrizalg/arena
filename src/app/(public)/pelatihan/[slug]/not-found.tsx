import Link from "next/link";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";

export default function TrainingNotFound() {
  return (
    <PublicShell>
      <section className="container-page flex min-h-[60svh] flex-col items-start justify-center gap-6 py-24">
        <p className="font-heading text-sm font-semibold tracking-wider text-primary uppercase">Error 404</p>
        <h1 className="text-4xl md:text-5xl">Pelatihan tidak ditemukan</h1>
        <p className="max-w-xl text-lg text-muted-foreground">Pelatihan ini tidak tersedia atau sudah tidak dipublikasikan.</p>
        <Button asChild className="h-12 rounded-full px-8 font-heading font-semibold">
          <Link href="/pelatihan">Lihat katalog</Link>
        </Button>
      </section>
    </PublicShell>
  );
}
