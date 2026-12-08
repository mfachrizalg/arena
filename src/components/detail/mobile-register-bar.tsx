"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Below lg the form sits at the end of the page. Offer a sticky way back to it while it is off screen.
export function MobileRegisterBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const form = document.getElementById("pendaftaran");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShow(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <Button asChild size="lg" className="w-full rounded-full">
        <a href="#pendaftaran">Daftar Pelatihan</a>
      </Button>
    </div>
  );
}
