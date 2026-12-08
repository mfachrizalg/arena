import { describe, expect, it } from "vitest";
import { detailFormSchema, submissionSchema, wizardFormSchema } from "@/lib/validation/registration";

const firstMessage = (r: { success: boolean; error?: { issues: Array<{ message: string }> } }) =>
  r.success ? null : (r.error?.issues[0]?.message ?? null);

const contact = {
  company_name: "PT Maju Bersama",
  full_name: "Budi Santoso",
  job_title: "",
  email: "budi@example.com",
  phone: "0812-3456-7890",
  message: "",
  website: "",
};

const wizard = { ...contact, training_id: "", schedule_id: "", training_title: "K3 Umum", participant_count: 25 };

describe("detailFormSchema (sidebar)", () => {
  it("accepts a complete form and normalizes phone and empty selects", () => {
    const r = detailFormSchema.safeParse({ ...contact, schedule_id: "" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ phone: "+6281234567890", schedule_id: null });
  });

  it("requires company, name and email", () => {
    expect(firstMessage(detailFormSchema.safeParse({ ...contact, schedule_id: "", full_name: "" }))).toBe(
      "Nama lengkap wajib diisi",
    );
    expect(firstMessage(detailFormSchema.safeParse({ ...contact, schedule_id: "", company_name: " " }))).toBe(
      "Nama perusahaan wajib diisi",
    );
    expect(firstMessage(detailFormSchema.safeParse({ ...contact, schedule_id: "", email: "budi@" }))).toBe(
      "Email tidak valid",
    );
  });

  it("rejects a phone outside the +62 format", () => {
    expect(firstMessage(detailFormSchema.safeParse({ ...contact, schedule_id: "", phone: "12345" }))).toMatch(
      /^Nomor HP tidak valid/,
    );
  });

  it("lets a filled honeypot through, so the server can fake success", () => {
    expect(detailFormSchema.safeParse({ ...contact, schedule_id: "", website: "http://spam" }).success).toBe(true);
  });
});

describe("wizardFormSchema", () => {
  it("accepts participant counts from 1 to 1000", () => {
    expect(wizardFormSchema.safeParse({ ...wizard, participant_count: 1 }).success).toBe(true);
    expect(wizardFormSchema.safeParse({ ...wizard, participant_count: 1000 }).success).toBe(true);
  });

  it("rejects missing, zero, too many, and fractional participants", () => {
    expect(firstMessage(wizardFormSchema.safeParse({ ...wizard, participant_count: NaN }))).toBe(
      "Jumlah peserta wajib diisi",
    );
    expect(firstMessage(wizardFormSchema.safeParse({ ...wizard, participant_count: 0 }))).toBe(
      "Jumlah peserta minimal 1",
    );
    expect(firstMessage(wizardFormSchema.safeParse({ ...wizard, participant_count: 1001 }))).toBe(
      "Jumlah peserta maksimal 1000",
    );
    expect(firstMessage(wizardFormSchema.safeParse({ ...wizard, participant_count: 2.5 }))).toBe(
      "Jumlah peserta harus bilangan bulat",
    );
  });

  it("needs a training title of at least 3 characters", () => {
    expect(firstMessage(wizardFormSchema.safeParse({ ...wizard, training_title: "ab" }))).toBe(
      "Judul pelatihan minimal 3 karakter",
    );
  });

  it("reads an empty catalog pick as no training", () => {
    expect(wizardFormSchema.parse(wizard).training_id).toBeNull();
  });
});

describe("submissionSchema", () => {
  const id = crypto.randomUUID();

  it("requires a catalog training for detail submissions", () => {
    expect(
      submissionSchema.safeParse({ source: "detail", submission_id: id, training_id: "", schedule_id: "", ...contact })
        .success,
    ).toBe(false);
  });

  it("accepts a wizard submission with a free-text title", () => {
    expect(
      submissionSchema.safeParse({ source: "wizard", submission_id: id, ...wizard, training_title: "Pelatihan lain" })
        .success,
    ).toBe(true);
  });

  it("rejects a submission_id that is not a UUID", () => {
    expect(submissionSchema.safeParse({ source: "wizard", submission_id: "abc", ...wizard }).success).toBe(false);
  });
});
