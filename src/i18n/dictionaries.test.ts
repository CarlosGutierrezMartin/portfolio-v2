import { describe, expect, it } from "vitest";
import en from "./dictionaries/en.json";
import es from "./dictionaries/es.json";

// The shape of a dictionary: every key and array length, with the strings left out.
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  return typeof value;
}

describe("dictionaries", () => {
  it("English has exactly the same keys as Spanish", () => {
    expect(shape(en)).toEqual(shape(es));
  });

  it("has no empty strings", () => {
    const empty: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (typeof value === "string" && !value.trim()) empty.push(path);
      else if (value && typeof value === "object") Object.entries(value).forEach(([k, v]) => walk(v, `${path}.${k}`));
    };
    walk(es, "es");
    walk(en, "en");
    expect(empty).toEqual([]);
  });
});
