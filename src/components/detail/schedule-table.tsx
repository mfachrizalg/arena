import Link from "next/link";
import { PickScheduleButton } from "@/components/detail/registration-context";
import { Button } from "@/components/ui/button";
import { formatDateRange } from "@/lib/format";

type Row = { id: string; start_date: string; end_date: string; venue: string | null; city: string | null };

export function ScheduleTable({ rows, method }: { rows: Row[]; method: "online" | "offline" | "hybrid" }) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-white p-8">
        <p className="text-lg font-semibold">Jadwal segera diumumkan</p>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/pendaftaran">Daftarkan minat</Link>
        </Button>
      </div>
    );
  }

  const place = (row: Row) => row.venue ?? "—";
  const city = (row: Row) => row.city ?? (method === "online" ? "Online" : "—");

  return (
    <>
      <table className="hidden w-full overflow-hidden rounded-2xl border border-border text-left text-sm md:table">
        <thead className="bg-navy-table text-white">
          <tr>
            <th scope="col" className="px-6 py-4 font-heading font-semibold">Tanggal</th>
            <th scope="col" className="px-6 py-4 font-heading font-semibold">Tempat</th>
            <th scope="col" className="px-6 py-4 font-heading font-semibold">Kota</th>
            <th scope="col" className="px-6 py-4">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const range = formatDateRange(row.start_date, row.end_date);
            return (
              <tr key={row.id} className="border-t border-border bg-white">
                <td className="px-6 py-5 font-semibold">{range}</td>
                <td className="px-6 py-5">{place(row)}</td>
                <td className="px-6 py-5 text-muted-foreground">{city(row)}</td>
                <td className="px-6 py-5 text-right">
                  <PickScheduleButton id={row.id} label={range} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => {
          const range = formatDateRange(row.start_date, row.end_date);
          return (
            <li key={row.id} className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-white p-5">
              <p className="font-heading font-semibold">{range}</p>
              <p className="text-sm text-muted-foreground">
                {place(row)} · {city(row)}
              </p>
              <PickScheduleButton id={row.id} label={range} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
