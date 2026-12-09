import { describe, expect, it } from "vitest";
import { getPageItems } from "@/lib/pagination";

describe("getPageItems", () => {
  it("lists every page up to seven", () => {
    expect(getPageItems(1, 0)).toEqual([]);
    expect(getPageItems(2, 3)).toEqual([1, 2, 3]);
    expect(getPageItems(7, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("shows the first pages and the last page near the start", () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
  });

  it("shows a window around the current page in the middle", () => {
    expect(getPageItems(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    expect(getPageItems(6, 10)).toEqual([1, "ellipsis", 5, 6, 7, "ellipsis", 10]);
  });

  it("shows the last pages near the end", () => {
    expect(getPageItems(7, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
    expect(getPageItems(10, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
  });

  it("never exceeds seven slots", () => {
    for (let total = 1; total <= 30; total++) {
      for (let current = 1; current <= total; current++) {
        expect(getPageItems(current, total).length).toBeLessThanOrEqual(7);
      }
    }
  });
});
