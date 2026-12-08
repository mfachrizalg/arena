import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { LogoutButton } from "@/components/admin/logout-button";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b border-border bg-white px-6">
        <p className="font-heading font-semibold text-foreground">Admin Fresh Consultant</p>
        <LogoutButton />
      </header>
      <Suspense>
        <Guard>{children}</Guard>
      </Suspense>
    </div>
  );
}

// Reads cookies, so it sits inside Suspense to keep the chrome static.
async function Guard({ children }: { children: ReactNode }) {
  await requireAdmin();
  return children;
}
