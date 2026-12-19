import type { Locale } from "@/i18n/config";

// The home page is one long page; each section has an anchor in the visitor's language.
export const sectionIds = ["work", "journey", "education", "about", "contact"] as const;
export type SectionId = (typeof sectionIds)[number];

export const anchors: Record<Locale, Record<SectionId, string>> = {
  es: { work: "trabajo", journey: "trayectoria", education: "formacion", about: "sobre-mi", contact: "contacto" },
  en: { work: "work", journey: "journey", education: "education", about: "about", contact: "contact" },
};

// Case studies live under /es/trabajo/<slug> and /en/work/<slug>.
export const workSegment: Record<Locale, string> = { es: "trabajo", en: "work" };

export const homePath = (locale: Locale) => `/${locale}`;
export const casePath = (locale: Locale, slug: string) => `/${locale}/${workSegment[locale]}/${slug}`;
export const sectionHref = (locale: Locale, id: SectionId) => `/${locale}#${anchors[locale][id]}`;

/** The same page in another language, from a pathname such as /es/trabajo/glaucoseg. */
export function translatePath(pathname: string, to: Locale): string {
  const [, from, segment, slug] = pathname.split("/");
  if (segment && slug && (from === "es" || from === "en") && segment === workSegment[from]) return casePath(to, slug);
  return homePath(to);
}

/** The case before and after this one, in list order, wrapping around. */
export function neighbours<T>(items: T[], index: number): { prev: T; next: T } | null {
  if (index < 0 || items.length < 2) return null;
  return { prev: items[(index - 1 + items.length) % items.length], next: items[(index + 1) % items.length] };
}
