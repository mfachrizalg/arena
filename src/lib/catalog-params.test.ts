import { describe, expect, it } from "vitest";
import { catalogHref, changeFilter, changePage, parseCatalogParams, sectionKey } from "@/lib/catalog-params";

const base = parseCatalogParams({});

describe("parseCatalogParams", () => {
  it("uses defaults for an empty URL", () => {
    expect(base).toEqual({ q: "", kategori: "", metode: "", lokasi: "", urut: "terdekat", hal_s: 1, hal_ns: 1 });
  });

  it("drops invalid values instead of failing", () => {
    const p = parseCatalogParams({ metode: "vr", kategori: "K3 & Safety", urut: "zzz", hal_s: "0", hal_ns: "-2" });
    expect(p).toMatchObject({ metode: "", kategori: "", urut: "terdekat", hal_s: 1, hal_ns: 1 });
  });

  it("keeps valid values and takes the first of repeated keys", () => {
    const p = parseCatalogParams({
      q: ["  pertolongan  ", "x"],
      kategori: "k3",
      metode: "offline",
      lokasi: "Jakarta",
      urut: "az",
      hal_s: "3",
    });
    expect(p).toMatchObject({ q: "pertolongan", kategori: "k3", metode: "offline", lokasi: "Jakarta", urut: "az", hal_s: 3 });
  });

  it("drops lokasi when metode is online", () => {
    expect(parseCatalogParams({ metode: "online", lokasi: "Jakarta" }).lokasi).toBe("");
  });

  it("caps q at 100 characters", () => {
    expect(parseCatalogParams({ q: "a".repeat(150) }).q).toHaveLength(100);
  });
});

describe("changeFilter", () => {
  const p = { ...base, hal_s: 3, hal_ns: 2 };

  it("returns both sections to page 1", () => {
    expect(changeFilter(p, { kategori: "k3" })).toMatchObject({ kategori: "k3", hal_s: 1, hal_ns: 1 });
  });

  it("clears lokasi when switching to online", () => {
    const withCity = { ...p, metode: "offline" as const, lokasi: "Jakarta" };
    expect(changeFilter(withCity, { metode: "online" }).lokasi).toBe("");
  });
});

describe("changePage", () => {
  it("moves only its own section", () => {
    const next = changePage(base, "s", 4);
    expect(next).toMatchObject({ hal_s: 4, hal_ns: 1 });
    expect(changePage(next, "ns", 2)).toMatchObject({ hal_s: 4, hal_ns: 2 });
  });
});

describe("catalogHref", () => {
  it("leaves defaults out of the URL", () => {
    expect(catalogHref(base)).toBe("/pelatihan");
  });

  it("writes only set values, in a fixed order", () => {
    const p = { ...base, q: "k3", metode: "offline" as const, lokasi: "Jakarta", urut: "az" as const, hal_s: 2 };
    expect(catalogHref(p)).toBe("/pelatihan?q=k3&metode=offline&lokasi=Jakarta&urut=az&hal_s=2");
  });

  it("encodes spaces in city names", () => {
    expect(catalogHref({ ...base, lokasi: "Kota Yogyakarta" })).toBe("/pelatihan?lokasi=Kota+Yogyakarta");
  });
});

describe("sectionKey", () => {
  it("changes with filters for both sections", () => {
    const filtered = changeFilter(base, { q: "las" });
    expect(sectionKey("s", filtered)).not.toBe(sectionKey("s", base));
    expect(sectionKey("ns", filtered)).not.toBe(sectionKey("ns", base));
  });

  it("changes only with its own section's page", () => {
    const next = changePage(base, "s", 2);
    expect(sectionKey("s", next)).not.toBe(sectionKey("s", base));
    expect(sectionKey("ns", next)).toBe(sectionKey("ns", base));
  });
});
