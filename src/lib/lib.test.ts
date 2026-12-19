import { describe, expect, it } from "vitest";
import { formatFigure, formatMonth, formatRange, formatTick, percentOn } from "./format";
import { casePath, neighbours, sectionHref, translatePath } from "./routes";

describe("format", () => {
  it("writes figures with the decimal mark of each language", () => {
    expect(formatFigure(0.861, 2, "es")).toBe("0,86");
    expect(formatFigure(0.861, 3, "en")).toBe("0.861");
    expect(formatTick(0.5, "es")).toBe("0,5");
    expect(formatTick(1, "en")).toBe("1");
  });

  it("writes months and ranges", () => {
    expect(formatMonth("2021", "es")).toBe("2021");
    expect(formatRange("2026-05", "2026-05", "en", "present")).toBe(formatMonth("2026-05", "en"));
    expect(formatRange("2026-04", null, "es", "actualidad")).toMatch(/2026 — actualidad$/);
  });

  it("clamps positions to the track", () => {
    expect(percentOn(0.75, 0.5, 1)).toBe("50.00%");
    expect(percentOn(2, 0, 1)).toBe("100.00%");
    expect(percentOn(-1, 0, 1)).toBe("0.00%");
  });
});

describe("routes", () => {
  it("translates case paths and falls back to home", () => {
    expect(casePath("es", "glaucoseg")).toBe("/es/trabajo/glaucoseg");
    expect(translatePath("/es/trabajo/glaucoseg", "en")).toBe("/en/work/glaucoseg");
    expect(translatePath("/en/work/hat", "es")).toBe("/es/trabajo/hat");
    expect(translatePath("/es", "en")).toBe("/en");
    expect(translatePath("/es/nada/x", "en")).toBe("/en");
    expect(sectionHref("en", "contact")).toBe("/en#contact");
  });

  it("wraps around the list for previous and next", () => {
    expect(neighbours(["a", "b", "c"], 0)).toEqual({ prev: "c", next: "b" });
    expect(neighbours(["a"], 0)).toBeNull();
  });
});
