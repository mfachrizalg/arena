import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { RegistrationWizard } from "@/components/wizard/registration-wizard";
import { getTrainingOptions } from "@/lib/data/training";

export const metadata: Metadata = { title: "Pendaftaran" };

export default async function PendaftaranPage() {
  const { trainings, schedules } = await getTrainingOptions();
  return (
    <PublicShell>
      <div className="container-page py-12 md:py-16">
        <RegistrationWizard trainings={trainings} schedules={schedules} />
      </div>
    </PublicShell>
  );
}
