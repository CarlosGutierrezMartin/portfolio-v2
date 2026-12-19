import { describe, expect, it } from "vitest";
import { negotiateLocale } from "./config";

describe("negotiateLocale", () => {
  it("falls back to Spanish without a header", () => {
    expect(negotiateLocale(null)).toBe("es");
    expect(negotiateLocale("")).toBe("es");
  });

  it("matches the primary language subtag", () => {
    expect(negotiateLocale("en-GB,en;q=0.9")).toBe("en");
    expect(negotiateLocale("es-ES")).toBe("es");
  });

  it("respects quality values", () => {
    expect(negotiateLocale("es;q=0.4,en;q=0.8")).toBe("en");
  });

  it("skips unsupported languages", () => {
    expect(negotiateLocale("fr-FR,de;q=0.9,en;q=0.5")).toBe("en");
    expect(negotiateLocale("fr-FR,de;q=0.9")).toBe("es");
  });

  it("ignores languages with q=0", () => {
    expect(negotiateLocale("en;q=0,es;q=0.1")).toBe("es");
  });
});
