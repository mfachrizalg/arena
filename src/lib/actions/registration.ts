"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { submissionSchema } from "@/lib/validation/registration";

export type SubmitResult =
  | { ok: true }
  | { ok: false; message: string; fields?: Record<string, string>; retry?: boolean };

// Database or network trouble: the client may retry with the same submission_id.
const FAILED: SubmitResult = { ok: false, message: "Gagal mengirim pendaftaran", retry: true };

// Shared by the detail form and the wizard. Anon client: RLS allows insert only, so no .select().
export async function submitRegistration(input: unknown): Promise<SubmitResult> {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const [key, messages] of Object.entries(z.flattenError(parsed.error).fieldErrors)) {
      if (messages[0]) fields[key] = messages[0];
    }
    return { ok: false, message: "Periksa kembali data Anda", fields };
  }
  const data = parsed.data;
  // Only bots fill this hidden field. Answer as if saved, write nothing.
  if (data.website) return { ok: true };

  const supabase = createPublicClient();
  let trainingTitle = data.source === "wizard" ? data.training_title : null;
  if (data.training_id) {
    const { data: training, error } = await supabase
      .from("trainings")
      .select("title")
      .eq("id", data.training_id)
      .eq("is_published", true)
      .maybeSingle();
    if (error) return FAILED;
    if (!training) return { ok: false, message: "Pelatihan ini tidak tersedia lagi." };
    trainingTitle = training.title;
  }
  if (!trainingTitle) return FAILED;

  const { error } = await supabase.from("registrations").insert({
    submission_id: data.submission_id,
    source: data.source,
    training_id: data.training_id ?? null,
    schedule_id: data.schedule_id,
    training_title: trainingTitle,
    participant_count: data.source === "wizard" ? data.participant_count : null,
    company_name: data.company_name,
    full_name: data.full_name,
    job_title: data.job_title || null,
    email: data.email,
    phone: data.phone,
    message: data.message || null,
  });
  // 23505: this submission_id is already saved, so this is a retry of a request that succeeded.
  if (!error || error.code === "23505") return { ok: true };
  if (error.code === "23503") {
    return {
      ok: false,
      message: "Jadwal tidak valid untuk pelatihan ini.",
      fields: { schedule_id: "Jadwal tidak valid" },
    };
  }
  return FAILED;
}
