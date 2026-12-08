import type { Metadata } from "next";
import { Suspense } from "react";
import { RegistrationsPanel } from "@/components/admin/registrations-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { getRegistrations, getTrainingOptions } from "@/lib/data/admin";
import { parseFilters } from "@/lib/registrations";

export const metadata: Metadata = { title: "Pendaftaran" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="container-page py-10">
      <h1 className="mb-6 font-heading text-2xl font-semibold text-foreground">Pendaftaran</h1>
      <Suspense fallback={<PanelSkeleton />}>
        <Loaded searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Loaded({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseFilters(await searchParams);
  const [rows, trainings] = await Promise.all([getRegistrations(filters), getTrainingOptions()]);
  // Keyed on the filters so a new search starts from the fresh server rows.
  return <RegistrationsPanel key={JSON.stringify(filters)} rows={rows} trainings={trainings} filters={filters} />;
}

function PanelSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  );
}
