export const METODES = ["online", "offline", "hybrid"] as const;
export const SORTS = ["terdekat", "terbaru", "az"] as const;
export type Metode = (typeof METODES)[number];
export type Sort = (typeof SORTS)[number];
export type Section = "s" | "ns";

export type CatalogParams = {
  q: string;
  kategori: string;
  metode: Metode | "";
  lokasi: string;
  urut: Sort;
  hal_s: number;
  hal_ns: number;
};

type FilterChange = Partial<Omit<CatalogParams, "hal_s" | "hal_ns">>;
type Raw = Record<string, string | string[] | undefined>;

const SLUG_RE = /^[a-z0-9-]+$/;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const pageNo = (v: string | string[] | undefined) => {
  const n = Number(first(v));
  return Number.isInteger(n) && n >= 1 ? n : 1;
};

// Invalid values fall back to defaults; online has no city, so it drops lokasi.
export function parseCatalogParams(raw: Raw): CatalogParams {
  const metode = first(raw.metode);
  const kategori = first(raw.kategori);
  return {
    q: first(raw.q).trim().slice(0, 100),
    kategori: SLUG_RE.test(kategori) ? kategori : "",
    metode: (METODES as readonly string[]).includes(metode) ? (metode as Metode) : "",
    lokasi: metode === "online" ? "" : first(raw.lokasi).trim().slice(0, 60),
    urut: (SORTS as readonly string[]).includes(first(raw.urut)) ? (first(raw.urut) as Sort) : "terdekat",
    hal_s: pageNo(raw.hal_s),
    hal_ns: pageNo(raw.hal_ns),
  };
}

// Any filter change returns both sections to page 1.
export function changeFilter(p: CatalogParams, change: FilterChange): CatalogParams {
  const next = { ...p, ...change, hal_s: 1, hal_ns: 1 };
  return next.metode === "online" ? { ...next, lokasi: "" } : next;
}

export function changePage(p: CatalogParams, section: Section, page: number): CatalogParams {
  return section === "s" ? { ...p, hal_s: page } : { ...p, hal_ns: page };
}

// Defaults are left out of the URL so the clean URL stays /pelatihan.
export function catalogHref(p: CatalogParams): string {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.kategori) sp.set("kategori", p.kategori);
  if (p.metode) sp.set("metode", p.metode);
  if (p.lokasi) sp.set("lokasi", p.lokasi);
  if (p.urut !== "terdekat") sp.set("urut", p.urut);
  if (p.hal_s > 1) sp.set("hal_s", String(p.hal_s));
  if (p.hal_ns > 1) sp.set("hal_ns", String(p.hal_ns));
  const qs = sp.toString();
  return qs ? `/pelatihan?${qs}` : "/pelatihan";
}

// Key changes with filters or this section's own page, never the other section's page.
export function sectionKey(section: Section, p: CatalogParams): string {
  const page = section === "s" ? p.hal_s : p.hal_ns;
  return JSON.stringify([p.q, p.kategori, p.metode, p.lokasi, p.urut, page]);
}
