import type { Metadata } from "next";
import { defaultLocale, locales, type Locale } from "./config";

// Absolute base URL so hreflang links are valid. Vercel sets VERCEL_PROJECT_PRODUCTION_URL.
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
);

/**
 * Canonical and language alternates. Pass the path after the locale when it is the same in every
 * language ("" is home), or a function that builds the whole path when it is translated.
 */
export function alternatesFor(locale: Locale, path: string | ((locale: Locale) => string) = ""): Metadata["alternates"] {
  const at = (l: Locale) => (typeof path === "string" ? `/${l}${path}` : path(l));
  return {
    canonical: at(locale),
    languages: { ...Object.fromEntries(locales.map((l) => [l, at(l)])), "x-default": at(defaultLocale) },
  };
}
