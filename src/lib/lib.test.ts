import { describe, expect, it } from "vitest";
import { formatMonth, formatRange } from "./format";
import { casePath, neighbours, sectionHref, translatePath } from "./routes";

describe("format", () => {
  it("writes months and ranges", () => {
    expect(formatMonth("2021", "es")).toBe("2021");
    expect(formatRange("2026-05", "2026-05", "en", "present")).toBe(formatMonth("2026-05", "en"));
    expect(formatRange("2026-04", null, "es", "actualidad")).toMatch(/2026 — actualidad$/);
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
