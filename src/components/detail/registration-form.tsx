"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useRegistration } from "@/components/detail/registration-context";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitRegistration } from "@/lib/actions/registration";
import { detailFormSchema } from "@/lib/validation/registration";

type Values = z.input<typeof detailFormSchema>;
type Output = z.output<typeof detailFormSchema>;
const NONE = "none"; // Radix Select cannot use "" as an item value

export function RegistrationForm({
  trainingId,
  trainingTitle,
  schedules,
}: {
  trainingId: string;
  trainingTitle: string;
  schedules: { id: string; label: string }[];
}) {
  const { pick } = useRegistration();
  const [sent, setSent] = useState(false);
  // One key per attempt. A retry after a lost response reuses it, so the server replays it as success.
  const submissionId = useRef<string | undefined>(undefined);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Values, unknown, Output>({
    resolver: zodResolver(detailFormSchema),
    defaultValues: {
      company_name: "",
      full_name: "",
      job_title: "",
      email: "",
      phone: "",
      message: "",
      website: "",
      schedule_id: "",
    },
  });

  useEffect(() => {
    if (pick) setValue("schedule_id", pick.id);
  }, [pick, setValue]);

  // The hero CTA links to #pendaftaran; put the cursor in the first field once it arrives.
  useEffect(() => {
    function focusName() {
      if (window.location.hash === "#pendaftaran") document.getElementById("full_name")?.focus({ preventScroll: true });
    }
    window.addEventListener("hashchange", focusName);
    return () => window.removeEventListener("hashchange", focusName);
  }, []);

  async function onSubmit(values: Output) {
    submissionId.current ??= crypto.randomUUID();
    const result = await submitRegistration({
      source: "detail",
      submission_id: submissionId.current,
      training_id: trainingId,
      ...values,
    });
    if (result.ok) {
      submissionId.current = undefined;
      setSent(true);
      toast.success("Pendaftaran terkirim");
      return;
    }
    for (const [name, message] of Object.entries(result.fields ?? {})) setError(name as keyof Values, { message });
    toast.error(result.message);
  }

  if (sent) {
    return (
      <section
        id="pendaftaran"
        aria-labelledby="pendaftaran-title"
        className="scroll-mt-44 self-start rounded-3xl border border-border bg-white p-8 lg:sticky lg:top-44"
      >
        <div role="status" className="flex flex-col items-center gap-4 text-center animate-in fade-in-0 zoom-in-95 duration-300">
          <BadgeCheck aria-hidden className="size-12 text-primary" />
          <h2 id="pendaftaran-title" className="text-2xl">
            Pendaftaran terkirim
          </h2>
          <p className="text-muted-foreground">Tim kami akan menghubungi Anda untuk konfirmasi jadwal.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="pendaftaran"
      aria-labelledby="pendaftaran-title"
      className="scroll-mt-44 self-start rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8 lg:sticky lg:top-44"
    >
      <h2 id="pendaftaran-title" className="text-2xl">
        Daftar Pelatihan
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">Isi data berikut. Tim kami akan menghubungi Anda.</p>

      <form noValidate onSubmit={(event) => handleSubmit(onSubmit)(event)} className="mt-6 flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="training_title">Judul Pelatihan</FieldLabel>
          <Input id="training_title" value={trainingTitle} readOnly className="bg-muted" />
        </Field>

        <Controller
          control={control}
          name="schedule_id"
          render={({ field }) => (
            <Field data-invalid={!!errors.schedule_id}>
              <FieldLabel htmlFor="schedule_id">Jadwal</FieldLabel>
              <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? "" : v)}>
                <SelectTrigger id="schedule_id" aria-invalid={!!errors.schedule_id} className="w-full rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Belum menentukan</SelectItem>
                  {schedules.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{errors.schedule_id?.message}</FieldError>
            </Field>
          )}
        />

        <TextField id="company_name" label="Nama perusahaan" error={errors.company_name?.message} {...register("company_name")} />
        <TextField
          id="full_name"
          label="Nama lengkap"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register("full_name")}
        />
        <TextField id="job_title" label="Jabatan (opsional)" error={errors.job_title?.message} {...register("job_title")} />
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          id="phone"
          label="Nomor HP"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08… atau +62…"
          error={errors.phone?.message}
          {...register("phone")}
        />

        <Field>
          <FieldLabel htmlFor="message">Pesan (opsional)</FieldLabel>
          <Textarea id="message" rows={3} {...register("message")} />
          <FieldError>{errors.message?.message}</FieldError>
        </Field>

        {/* Hidden from people. A bot that fills it gets a fake success from the server. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
          {...register("website")}
        />

        <Button type="submit" size="lg" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? "Mengirim…" : "Kirim Pendaftaran"}
        </Button>
      </form>
    </section>
  );
}

function TextField({ label, error, ...input }: { label: string; error?: string } & ComponentProps<"input">) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={input.id}>{label}</FieldLabel>
      <Input aria-invalid={!!error} {...input} />
      <FieldError>{error}</FieldError>
    </Field>
  );
}
