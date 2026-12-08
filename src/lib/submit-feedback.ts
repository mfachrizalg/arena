import { toast } from "sonner";
import type { SubmitResult } from "@/lib/actions/registration";

// Copy from the plan's toast table. Used by the sidebar form and the wizard.
export const SENT_NOTE = "Tim kami akan menghubungi Anda melalui email atau WhatsApp.";
export const NETWORK_FAILURE: SubmitResult = { ok: false, message: "Gagal mengirim pendaftaran", retry: true };

type Failure = Extract<SubmitResult, { ok: false }>;

export function reportFailure(result: Failure, retry: () => void) {
  if (result.fields) {
    toast.error("Periksa kembali data Anda", { description: Object.values(result.fields)[0] });
    return;
  }
  if (result.retry) {
    toast.error(result.message, {
      description: "Periksa koneksi Anda, lalu coba lagi.",
      action: { label: "Coba lagi", onClick: retry },
    });
    return;
  }
  toast.error(result.message);
}
