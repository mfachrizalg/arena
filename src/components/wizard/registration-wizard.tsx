"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch, type FieldPath, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { TextField } from "@/components/shared/text-field";
import { TrainingCombobox, type TrainingOption } from "@/components/wizard/training-combobox";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitRegistration } from "@/lib/actions/registration";
import { formatDateRange } from "@/lib/format";
import { NETWORK_FAILURE, SENT_NOTE, reportFailure } from "@/lib/submit-feedback";
import { wizardFormSchema } from "@/lib/validation/registration";
import { DRAFT_KEY, decodeDraft, encodeDraft } from "@/lib/wizard-draft";

type Values = z.input<typeof wizardFormSchema>;
type Output = z.output<typeof wizardFormSchema>;
type Form = UseFormReturn<Values, unknown, Output>;
export type Schedule = {
  id: string;
  training_id: string | null;
  start_date: string;
  end_date: string;
  city: string | null;
};

const NONE = "none"; // Radix Select cannot use "" as an item value
const DEFAULTS: Partial<Values> = {
  training_id: "",
  schedule_id: "",
  training_title: "",
  company_name: "",
  full_name: "",
  job_title: "",
  email: "",
  phone: "",
  message: "",
  website: "",
};
const STEPS: { title: string; fields: FieldPath<Values>[] }[] = [
  { title: "Pelatihan", fields: ["training_title", "training_id", "schedule_id", "participant_count"] },
  { title: "Data kontak", fields: ["company_name", "full_name", "job_title", "email", "phone", "message"] },
  { title: "Tinjau", fields: [] },
];
const slide = {
  enter: (dir: number) => ({ x: dir * 40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -40, opacity: 0 }),
};

export function RegistrationWizard({ trainings, schedules }: { trainings: TrainingOption[]; schedules: Schedule[] }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [done, setDone] = useState(false);
  // One key per attempt; a retry after a failure reuses it so the server replays a saved row as success.
  const submissionId = useRef<string | undefined>(undefined);
  const form = useForm<Values, unknown, Output>({
    resolver: zodResolver(wizardFormSchema),
    defaultValues: DEFAULTS,
  });
  const { register, handleSubmit, setError, reset, trigger, watch, formState } = form;

  // Restore after mount: sessionStorage does not exist on the server.
  useEffect(() => {
    const draft = decodeDraft(sessionStorage.getItem(DRAFT_KEY));
    if (!draft) return;
    reset({ ...DEFAULTS, ...(draft as Partial<Values>) });
    toast.info("Draf pendaftaran dipulihkan", {
      action: {
        label: "Mulai ulang",
        onClick: () => {
          sessionStorage.removeItem(DRAFT_KEY);
          reset(DEFAULTS);
          setStep(0);
        },
      },
    });
  }, [reset]);

  // Save 400 ms after the last change.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const subscription = watch((values) => {
      clearTimeout(timer);
      timer = setTimeout(() => sessionStorage.setItem(DRAFT_KEY, encodeDraft(values)), 400);
    });
    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [watch]);

  function go(to: number) {
    setDir(to > step ? 1 : -1);
    setStep(to);
  }

  async function next() {
    if (await trigger([...STEPS[step].fields])) go(step + 1);
  }

  async function onSubmit(values: Output) {
    submissionId.current ??= crypto.randomUUID();
    const result = await submitRegistration({ source: "wizard", submission_id: submissionId.current, ...values }).catch(
      () => NETWORK_FAILURE,
    );
    if (result.ok) {
      submissionId.current = undefined;
      sessionStorage.removeItem(DRAFT_KEY);
      setDone(true);
      toast.success("Pendaftaran terkirim", { description: SENT_NOTE });
      return;
    }
    const fields = result.fields ?? {};
    for (const [name, message] of Object.entries(fields)) setError(name as keyof Values, { message });
    const firstStep = STEPS.findIndex((s) => s.fields.some((f) => f in fields));
    if (firstStep >= 0) go(firstStep);
    reportFailure(result, () => void handleSubmit(onSubmit)());
  }

  if (done) return <SuccessPanel />;

  const isLast = step === STEPS.length - 1;
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-primary">
          Langkah {step + 1} dari {STEPS.length}: {STEPS[step].title}
        </p>
        <h1 className="text-3xl md:text-4xl">Pendaftaran Pelatihan</h1>
        <div className="grid grid-cols-3 gap-2" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.title} className="h-1.5 overflow-hidden rounded-full bg-border">
              <motion.span
                className="block h-full w-full origin-left bg-primary"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </span>
          ))}
        </div>
      </header>

      <form noValidate onSubmit={(event) => handleSubmit(onSubmit)(event)} className="flex flex-col gap-6">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-5"
          >
            {step === 0 && <TrainingStep form={form} trainings={trainings} schedules={schedules} />}
            {step === 1 && <ContactStep form={form} />}
            {step === 2 && <ReviewStep form={form} schedules={schedules} onEdit={go} />}
          </motion.div>
        </AnimatePresence>

        {/* Hidden from people. A bot that fills it gets a fake success from the server. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
          {...register("website")}
        />

        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            className="rounded-full"
            disabled={step === 0 || formState.isSubmitting}
            onClick={() => go(step - 1)}
          >
            Kembali
          </Button>
          {/* Distinct keys: otherwise React reuses one <button> and flips its type to submit mid-click. */}
          {isLast ? (
            <Button key="submit" type="submit" size="lg" className="rounded-full px-8" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? "Mengirim…" : "Kirim Pendaftaran"}
            </Button>
          ) : (
            <Button key="next" type="button" size="lg" className="rounded-full px-8" onClick={next}>
              Lanjut
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function TrainingStep({ form, trainings, schedules }: { form: Form; trainings: TrainingOption[]; schedules: Schedule[] }) {
  const { register, control, setValue, formState } = form;
  const { errors } = formState;
  const trainingId = useWatch({ control, name: "training_id" });
  const title = useWatch({ control, name: "training_title" });
  const options = schedules.filter((s) => s.training_id === trainingId);

  return (
    <>
      <Field data-invalid={!!errors.training_title}>
        <FieldLabel>Pelatihan</FieldLabel>
        <TrainingCombobox
          options={trainings}
          title={title}
          invalid={!!errors.training_title}
          onSelect={(id, label) => {
            setValue("training_id", id ?? "", { shouldDirty: true });
            setValue("training_title", label, { shouldDirty: true, shouldValidate: true });
            setValue("schedule_id", "");
          }}
        />
        <FieldError>{errors.training_title?.message}</FieldError>
      </Field>

      {trainingId && (
        <Controller
          control={control}
          name="schedule_id"
          render={({ field }) => (
            <Field data-invalid={!!errors.schedule_id} className="animate-in fade-in-0 slide-in-from-top-1 duration-200">
              <FieldLabel htmlFor="wizard-schedule">Jadwal</FieldLabel>
              <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? "" : v)}>
                <SelectTrigger id="wizard-schedule" aria-invalid={!!errors.schedule_id} className="w-full rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Belum menentukan</SelectItem>
                  {options.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {formatDateRange(s.start_date, s.end_date)} · {s.city ?? "Online"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{errors.schedule_id?.message}</FieldError>
            </Field>
          )}
        />
      )}

      <TextField
        id="participant_count"
        label="Jumlah peserta"
        type="number"
        inputMode="numeric"
        min={1}
        max={1000}
        error={errors.participant_count?.message}
        {...register("participant_count", { valueAsNumber: true })}
      />
    </>
  );
}

function ContactStep({ form }: { form: Form }) {
  const { register, formState } = form;
  const { errors } = formState;
  return (
    <>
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
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="message">Pesan (opsional)</FieldLabel>
        <Textarea id="message" rows={3} {...register("message")} />
        <FieldError>{errors.message?.message}</FieldError>
      </Field>
    </>
  );
}

function ReviewStep({ form, schedules, onEdit }: { form: Form; schedules: Schedule[]; onEdit: (step: number) => void }) {
  const v = useWatch({ control: form.control });
  const schedule = schedules.find((s) => s.id === v.schedule_id);
  const count = Number.isFinite(v.participant_count) ? String(v.participant_count) : "—";

  return (
    <div className="flex flex-col gap-4">
      <Summary
        title="Pelatihan"
        onEdit={() => onEdit(0)}
        items={[
          ["Pelatihan", v.training_title || "—"],
          ["Jadwal", schedule ? formatDateRange(schedule.start_date, schedule.end_date) : "Belum menentukan"],
          ["Jumlah peserta", count],
        ]}
      />
      <Summary
        title="Data kontak"
        onEdit={() => onEdit(1)}
        items={[
          ["Perusahaan", v.company_name || "—"],
          ["Nama lengkap", v.full_name || "—"],
          ["Jabatan", v.job_title || "—"],
          ["Email", v.email || "—"],
          ["Nomor HP", v.phone || "—"],
          ["Pesan", v.message || "—"],
        ]}
      />
    </div>
  );
}

function Summary({ title, items, onEdit }: { title: string; items: [string, string][]; onEdit: () => void }) {
  return (
    <section className="rounded-2xl border border-border bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold">{title}</h2>
        <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={onEdit}>
          Ubah<span className="sr-only"> {title}</span>
        </Button>
      </div>
      <dl className="mt-4 grid gap-3 text-sm">
        {items.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SuccessPanel() {
  return (
    <section aria-labelledby="wizard-done-title" className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 py-12 text-center">
      <motion.svg
        viewBox="0 0 64 64"
        aria-hidden
        className="size-16 text-primary"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <motion.path
          d="M18 33 L28 43 L46 23"
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        />
      </motion.svg>
      <h1 id="wizard-done-title" className="text-3xl">
        Pendaftaran terkirim
      </h1>
      <p className="text-muted-foreground">{SENT_NOTE}</p>
      <Button asChild variant="outline" className="rounded-full">
        <Link href="/pelatihan">Kembali ke katalog</Link>
      </Button>
    </section>
  );
}
