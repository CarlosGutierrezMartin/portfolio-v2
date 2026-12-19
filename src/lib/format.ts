import type { Locale } from "@/i18n/config";

const tag: Record<Locale, string> = { es: "es-ES", en: "en-GB" };

/** A figure with a fixed number of decimals in the visitor's language: 0.861 → "0,86" in Spanish. */
export function formatFigure(value: number, digits: number, locale: Locale) {
  return new Intl.NumberFormat(tag[locale], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

/** A tick on a scale, without trailing zeros: 0.5 → "0,5", 1 → "1". */
export function formatTick(value: number, locale: Locale) {
  return new Intl.NumberFormat(tag[locale], { maximumFractionDigits: 3 }).format(value);
}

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

/** Where a value sits on a scale, as a CSS percentage clamped to the track. */
export function percentOn(value: number, min: number, max: number) {
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return `${(ratio * 100).toFixed(2)}%`;
}
