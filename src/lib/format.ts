import type { Locale } from "@/i18n/config";

const tag: Record<Locale, string> = { es: "es-ES", en: "en-GB" };

/** "2026-04" → "abr 2026"; "2021" stays "2021". */
export function formatMonth(value: string, locale: Locale) {
  const [year, month] = value.split("-").map(Number);
  if (!month) return String(year);
  return new Intl.DateTimeFormat(tag[locale], { month: "short", year: "numeric" }).format(new Date(Date.UTC(year, month - 1, 15)));
}

export function formatRange(start: string, end: string | null, locale: Locale, present: string) {
  const from = formatMonth(start, locale);
  const to = end ? formatMonth(end, locale) : present;
  return from === to ? from : `${from} — ${to}`;
}
