const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

// Dates arrive as YYYY-MM-DD; split by hand so no timezone shift can happen.
function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

export function formatDateRange(startIso: string, endIso: string): string {
  const s = parts(startIso);
  const e = parts(endIso);
  if (startIso === endIso) return `${s.d} ${BULAN[s.m - 1]} ${s.y}`;
  if (s.y === e.y && s.m === e.m) return `${s.d}–${e.d} ${BULAN[e.m - 1]} ${e.y}`;
  if (s.y === e.y) return `${s.d} ${BULAN[s.m - 1]} – ${e.d} ${BULAN[e.m - 1]} ${e.y}`;
  return `${s.d} ${BULAN[s.m - 1]} ${s.y} – ${e.d} ${BULAN[e.m - 1]} ${e.y}`;
}
