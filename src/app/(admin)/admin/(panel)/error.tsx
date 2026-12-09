"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-page flex flex-col items-start gap-4 py-16">
      <h2 className="font-heading text-xl font-semibold text-foreground">Data pendaftaran belum bisa dimuat</h2>
      <p className="text-muted-foreground">Periksa koneksi Anda, lalu coba lagi.</p>
      <Button onClick={reset} className="rounded-full">
        Coba lagi
      </Button>
    </div>
  );
}
