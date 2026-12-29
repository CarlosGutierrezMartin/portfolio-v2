import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prototype } from "@/components/prototypes";
import { CaseAside } from "@/components/site/Aside";
import { CaseHighlights, CaseNav, CaseVisual } from "@/components/site/Case";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Footer } from "@/components/site/Home";
import { Mdx } from "@/content/mdx";
import { alternatesFor } from "@/i18n/alternates";
import { isLocale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { casePath, neighbours, workSegment } from "@/lib/routes";
import { siteContent } from "../../data";

// A case study: /es/trabajo/<slug> and /en/work/<slug>.

export async function generateStaticParams({ params: { lang } }: { params: { lang: string } }) {
  if (!isLocale(lang)) return [];
  const { projects } = await siteContent(lang);
  return projects.map((project) => ({ work: workSegment[lang], slug: project.slug }));
}

async function caseFor(params: Promise<{ work: string; slug: string }>) {
  const [{ work, slug }, locale] = await Promise.all([params, getLocale()]);
  if (work !== workSegment[locale]) notFound();
  const { projects } = await siteContent(locale);
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return { locale, project: projects[index], around: neighbours(projects, index) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[work]/[slug]">): Promise<Metadata> {
  const { locale, project } = await caseFor(params);
  return {
    title: project.data.title,
    description: project.data.summary,
    alternates: alternatesFor(locale, (l) => casePath(l, project.slug)),
  };
}

export default async function CasePage({ params }: PageProps<"/[lang]/[work]/[slug]">) {
  const [{ locale, project, around }, dict] = await Promise.all([caseFor(params), getDictionary()]);
  const other = locale === "es" ? "en" : "es";
  const { data } = project;
  const links = [...(data.demo ? [{ label: dict.case.demo, url: data.demo }] : []), ...data.links];

  return (
    <div className="shell">
      <aside className="shell-aside">
        <CaseAside
          locale={locale}
          dict={dict}
          alternate={casePath(other, project.slug)}
          title={data.title}
          kicker={data.kicker}
          rows={[
            { label: dict.case.summary, value: data.summary },
            { label: dict.case.role, value: data.role },
            { label: dict.case.year, value: <span className="font-mono">{data.year}</span> },
            { label: dict.case.stack, value: data.tags.join(" · ") },
            { label: dict.case.status, value: data.status === "in-progress" ? dict.case.inProgress : dict.case.shipped },
            ...(links.length
              ? [
                  {
                    label: dict.case.links,
                    value: (
                      <span className="flex flex-wrap gap-x-4 gap-y-1">
                        {links.map((link) => (
                          <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 transition-colors hover:text-signal hover:decoration-signal">
                            {link.label} ↗
                          </a>
                        ))}
                      </span>
                    ),
                  },
                ]
              : []),
          ]}
          footer={
            data.mock ? <p className="font-mono text-[11px] text-warn">{dict.case.mockNote}</p> : undefined
          }
        />
      </aside>
      <main id="main" className="shell-main">
        <CaseVisual project={project} locale={locale} dict={dict} />
        <CaseHighlights project={project} locale={locale} dict={dict} />
        {data.prototype && (
          <section aria-labelledby="try">
            <SectionHeading id="try" title={dict.case.tryIt} />
            <Prototype name={data.prototype} locale={locale} />
          </section>
        )}
        <section aria-labelledby="story">
          <SectionHeading id="story" title={dict.case.story} />
          <div className="panel p-[var(--pad)]">
            <div className="prose mx-auto">
              <Mdx source={project.body} />
            </div>
          </div>
        </section>
        {around && <CaseNav prev={around.prev} next={around.next} locale={locale} dict={dict} />}
        <Footer dict={dict} />
      </main>
    </div>
  );
}
