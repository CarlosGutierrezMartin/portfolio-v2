import { describe, expect, it } from "vitest";
import { defaultLocale, isLocale } from "./config";

describe("locales", () => {
  it("opens in English", () => {
    expect(defaultLocale).toBe("en");
  });

  it("knows its locales", () => {
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
  });
});
