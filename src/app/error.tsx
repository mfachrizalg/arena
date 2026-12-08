"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-page flex min-h-[60svh] flex-col items-start justify-center gap-4 py-24">
      <h1 className="text-3xl md:text-4xl">Terjadi kesalahan</h1>
      <p className="text-muted-foreground">Halaman tidak dapat dimuat. Silakan coba lagi.</p>
      <Button onClick={reset} className="h-11 rounded-full px-6 font-heading font-semibold">
        Coba lagi
      </Button>
    </section>
  );
}
