import { getCollection } from "@/content/loader";
import type { Locale } from "@/i18n/config";

// Everything the site shows. It only changes on deploy, so it is cached per language.
export async function siteContent(locale: Locale) {
  "use cache";
  const [projects, jobs, studies] = await Promise.all([
    getCollection("projects", locale),
    getCollection("experience", locale),
    getCollection("education", locale),
  ]);
  return { projects, jobs, studies };
}

export type SiteContent = Awaited<ReturnType<typeof siteContent>>;
export type Project = SiteContent["projects"][number];
export type Job = SiteContent["jobs"][number];
export type Study = SiteContent["studies"][number];
