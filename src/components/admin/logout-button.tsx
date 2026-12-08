"use client";

import { toast } from "sonner";
import { logout } from "@/app/(admin)/admin/(panel)/actions";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  return (
    <form
      action={async () => {
        toast.success("Anda telah keluar");
        await logout();
      }}
    >
      <Button type="submit" variant="outline" className="rounded-full">
        Keluar
      </Button>
    </form>
  );
}
