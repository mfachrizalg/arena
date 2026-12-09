import { z } from "zod";
import { PHONE_RE, normalizePhone } from "@/lib/validation/phone";

// Messages are Indonesian. "wajib diisi" comes first so an empty field reads as required.
const requiredText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .min(min, `${label} minimal ${min} karakter`)
    .max(max, `${label} maksimal ${max} karakter`);

const contact = {
  company_name: requiredText("Nama perusahaan", 2, 200),
  full_name: requiredText("Nama lengkap", 2, 120),
  job_title: z.string().trim().max(120, "Jabatan maksimal 120 karakter").optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .max(254, "Email maksimal 254 karakter")
    .pipe(z.email("Email tidak valid")),
  phone: z
    .string()
    .trim()
    .min(1, "Nomor HP wajib diisi")
    .transform(normalizePhone)
    .pipe(z.string().regex(PHONE_RE, "Nomor HP tidak valid. Gunakan format 08… atau +62…")),
  message: z.string().trim().max(2000, "Pesan maksimal 2000 karakter").optional(),
  // Honeypot: hidden from people. Filled means bot; the server fakes success without writing.
  website: z.string().optional(),
};

// Select values arrive as "" when "Belum menentukan" or no training is picked. The client parses to null,
// and the server parses that output again, so null must pass too.
const optionalUuid = z.union([z.literal(""), z.null(), z.uuid()]).transform((v) => (v === "" || v === null ? null : v));

export const detailFormSchema = z.object({ ...contact, schedule_id: optionalUuid });

export const wizardFormSchema = z.object({
  ...contact,
  training_id: optionalUuid,
  schedule_id: optionalUuid,
  training_title: requiredText("Judul pelatihan", 3, 200),
  participant_count: z
    .number("Jumlah peserta wajib diisi")
    .int("Jumlah peserta harus bilangan bulat")
    .min(1, "Jumlah peserta minimal 1")
    .max(1000, "Jumlah peserta maksimal 1000"),
});

// What submitRegistration receives: form values plus source and the idempotency key.
export const submissionSchema = z.discriminatedUnion("source", [
  detailFormSchema.extend({ source: z.literal("detail"), submission_id: z.uuid(), training_id: z.uuid() }),
  wizardFormSchema.extend({ source: z.literal("wizard"), submission_id: z.uuid() }),
]);
