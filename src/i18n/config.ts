export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
// English first for everyone; Spanish is one click away.
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
