import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="container-page flex min-h-[60svh] flex-col items-start justify-center gap-6 py-24">
      <p className="font-heading text-sm font-semibold tracking-wider text-primary uppercase">Segera Hadir</p>
      <h1 className="text-4xl md:text-5xl">{title}</h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        Halaman ini sedang kami siapkan. Sementara itu, jelajahi katalog pelatihan kami.
      </p>
      <Button asChild className="h-12 rounded-full px-8 font-heading font-semibold">
        <Link href="/pelatihan">Lihat katalog</Link>
      </Button>
    </section>
  );
}
