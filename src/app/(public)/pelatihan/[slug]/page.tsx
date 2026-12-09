import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { TrainingCard } from "@/components/catalog/training-card";
import { Checklist } from "@/components/detail/checklist";
import { CurriculumAccordion } from "@/components/detail/curriculum-accordion";
import { DetailHero } from "@/components/detail/detail-hero";
import { InfoBar } from "@/components/detail/info-bar";
import { LazyRegistrationForm } from "@/components/detail/lazy-registration-form";
import { MobileRegisterBar } from "@/components/detail/mobile-register-bar";
import { RegistrationProvider } from "@/components/detail/registration-context";
import { ScheduleTable } from "@/components/detail/schedule-table";
import { SectionTabs } from "@/components/detail/section-tabs";
import { PublicShell } from "@/components/layout/public-shell";
import { formatDateRange } from "@/lib/format";
import { getTrainingDetail, getTrainingSlugs } from "@/lib/data/training";
import { METHOD_LABEL, MODULE_GROUP_LABEL } from "@/lib/labels";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getTrainingSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const detail = await getTrainingDetail((await params).slug);
  if (!detail) return { title: "Pelatihan tidak ditemukan" };
  return { title: detail.training.title, description: detail.training.description.slice(0, 160) };
}

export default async function TrainingPage({ params }: { params: Params }) {
  const detail = await getTrainingDetail((await params).slug);
  if (!detail) notFound();
  const { training, modules, schedules, related } = detail;
  const next = schedules[0];
  const scheduleOptions = schedules.map((s) => ({
    id: s.id,
    label: `${formatDateRange(s.start_date, s.end_date)} · ${s.city ?? "Online"}`,
  }));

  // Groups follow the enum order (basic, core, supporting); a group with no modules is left out.
  const groups = (["basic", "core", "supporting"] as const)
    .map((key) => {
      const mods = modules.filter((m) => m.module_group === key);
      return {
        key,
        label: MODULE_GROUP_LABEL[key],
        jp: mods.reduce((sum, m) => sum + m.hours, 0),
        modules: mods.map((m) => ({ title: m.title, hours: m.hours })),
      };
    })
    .filter((g) => g.modules.length > 0);

  const requirements = training.requirements ?? [];
  const facilities = training.facilities ?? [];
  const learningMethods = training.learning_methods ?? [];
  const tabs = [
    { id: "overview", label: "Overview" },
    ...(groups.length ? [{ id: "kurikulum", label: "Kurikulum" }] : []),
    ...(requirements.length ? [{ id: "persyaratan", label: "Persyaratan" }] : []),
    ...(facilities.length ? [{ id: "fasilitas", label: "Fasilitas" }] : []),
    ...(learningMethods.length ? [{ id: "method", label: "Training Method" }] : []),
    { id: "jadwal", label: "Jadwal" },
  ];

  return (
    <PublicShell>
      <DetailHero
        slug={training.slug}
        title={training.title}
        isCertified={training.is_certified}
        certificationNote={training.certification_note}
      />
      <div className="container-page">
        <InfoBar
          items={[
            {
              label: "Jadwal terdekat",
              value: next ? formatDateRange(next.start_date, next.end_date) : "Jadwal segera diumumkan",
            },
            { label: "Metode", value: METHOD_LABEL[training.method] },
            { label: "Kota", value: training.method === "online" ? "Online" : (next?.city ?? "Segera diumumkan") },
          ]}
        />
      </div>

      <SectionTabs items={tabs} />

      <RegistrationProvider>
        <div className="container-page grid items-start gap-16 py-16 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex flex-col gap-20">
            <Section id="overview" title="Tentang Pelatihan">
              <p className="max-w-3xl leading-relaxed whitespace-pre-line text-[#4B5563]">{training.description}</p>
            </Section>
            {groups.length > 0 && (
              <Section id="kurikulum" title="Kurikulum">
                <CurriculumAccordion groups={groups} />
              </Section>
            )}
            {requirements.length > 0 && (
              <Section id="persyaratan" title="Persyaratan">
                <Checklist items={requirements} />
              </Section>
            )}
            {facilities.length > 0 && (
              <Section id="fasilitas" title="Fasilitas">
                <Checklist items={facilities} />
              </Section>
            )}
            {learningMethods.length > 0 && (
              <Section id="method" title="Training Method">
                <Checklist items={learningMethods} />
              </Section>
            )}
            <Section id="jadwal" title="Jadwal Pelatihan Tersedia">
              <ScheduleTable rows={schedules} method={training.method} />
            </Section>
          </div>
          <LazyRegistrationForm trainingId={training.id} trainingTitle={training.title} schedules={scheduleOptions} />
        </div>
      </RegistrationProvider>
      <MobileRegisterBar />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-brand-soft py-16">
          <div className="container-page flex flex-col gap-8">
            <h2 id="related-title" className="text-2xl md:text-3xl">
              Pelatihan Lainnya
            </h2>
            <ul className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3 xl:gap-8">
              {related.map((row, i) => (
                <li key={row.id}>
                  <TrainingCard row={row} index={i} morph={false} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </PublicShell>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-36 flex flex-col gap-6">
      <h2 id={`${id}-title`} className="text-2xl md:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}
