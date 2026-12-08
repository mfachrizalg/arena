"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Choice = { id: string } | null;
type Registration = { pick: Choice; choose: (id: string) => void };

const RegistrationContext = createContext<Registration | null>(null);

// A new object per choice, so picking the same row again still re-prefills the form.
export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [pick, setPick] = useState<Choice>(null);
  return (
    <RegistrationContext value={{ pick, choose: (id) => setPick({ id }) }}>{children}</RegistrationContext>
  );
}

export function useRegistration() {
  const value = useContext(RegistrationContext);
  if (!value) throw new Error("useRegistration must be used inside RegistrationProvider");
  return value;
}

export function PickScheduleButton({ id, label, className }: { id: string; label: string; className?: string }) {
  const { choose } = useRegistration();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("rounded-full", className)}
      aria-label={`Daftar jadwal ${label}`}
      onClick={() => {
        choose(id);
        toast.success(`Jadwal dipilih: ${label}`);
        // Below lg the form sits in the page flow, so bring it into view.
        if (window.matchMedia("(max-width: 1023px)").matches) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          document.getElementById("pendaftaran")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      }}
    >
      Daftar
    </Button>
  );
}
