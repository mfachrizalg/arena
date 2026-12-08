import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export function PublicShell({ children, transparentHeader = false }: { children: ReactNode; transparentHeader?: boolean }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-md"
      >
        Lewati ke konten
      </a>
      <SiteHeader transparent={transparentHeader} />
      <ViewTransition enter="page-enter" exit="page-exit" default="none">
        <main id="main" className={transparentHeader ? "flex flex-1 flex-col" : "flex flex-1 flex-col pt-(--header-h)"}>
          {children}
        </main>
      </ViewTransition>
      <SiteFooter />
    </>
  );
}
