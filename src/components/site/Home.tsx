import Image from "next/image";
import Link from "next/link";
import type { Job, Project, Study } from "@/app/[lang]/data";
import { Mdx } from "@/content/mdx";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { contactLinks } from "@/lib/contact";
import { formatFigure, formatRange } from "@/lib/format";
import { anchors, casePath } from "@/lib/routes";
import { Meter } from "./Meter";
import { SectionHeading } from "./SectionHeading";
import { Waves } from "./Waves";

type WithCopy = { locale: Locale; dict: Dictionary };

// The statement, with the contour map in its own band above the words.
export function Hero({ locale, dict }: WithCopy) {
  return (
    <section className="panel flex min-h-[min(560px,62dvh)] flex-col" aria-labelledby="hero-title">
      <div className="relative min-h-40 flex-1">
        <Waves className="absolute inset-0 h-full w-full" />
      </div>
      <div className="p-[var(--pad)] pt-6">
        <h1 id="hero-title" className="font-display text-[clamp(44px,6vw,92px)] leading-[0.93]">
          {dict.hero.titleA}
          <br />
          <span className="text-fg-muted">{dict.hero.titleB}</span>
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <p className="max-w-[46ch] text-[16px] leading-relaxed text-fg-muted lg:text-[17px]">{dict.hero.body}</p>
          <a href={`#${anchors[locale].work}`} className="eyebrow inline-flex items-center gap-2 rounded-pill border border-line px-4 py-2.5 text-fg transition-colors hover:border-signal hover:text-signal">
            {dict.hero.cta} <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function figure(project: Project, locale: Locale) {
  const m = project.data.measure;
  if (!m) return null;
  return m.value !== undefined ? formatFigure(m.value, m.digits, locale) : m.text;
}

// The two measured results, each in its own panel, on their real scales.
export function BenchCards({ projects, locale, dict }: WithCopy & { projects: Project[] }) {
  const measured = projects.filter((p) => p.data.measure?.hero && p.data.measure.value !== undefined && p.data.measure.scale);
  if (measured.length === 0) return null;
  return (
    <section aria-label={dict.bench.title} className="grid gap-[var(--gap)] md:grid-cols-2">
      {measured.map((project) => {
        const m = project.data.measure!;
        return (
          <Link key={project.slug} href={casePath(locale, project.slug)} className="panel group block p-[var(--pad)] pb-6">
            <div className="flex items-baseline justify-between gap-4">
              <span className="eyebrow">{dict.bench.title}</span>
              <span className="eyebrow">{dict.bench.subtitle}</span>
            </div>
            <div className="mt-6 flex items-baseline justify-between gap-4">
              <span className="font-mono text-[40px] leading-none font-medium tracking-[-0.04em]">{figure(project, locale)}</span>
              <span className="text-right text-[13px] text-fg-muted">
                {m.label} · <span className="text-fg transition-colors group-hover:text-signal">{project.data.title}</span>
              </span>
            </div>
            <div className="mt-5">
              <Meter min={m.scale!.min} max={m.scale!.max} value={m.value!} ci={m.ci} ticks={m.scale!.ticks} locale={locale} />
            </div>
            {m.note && <p className="mt-3 font-mono text-[11px] text-fg-muted">{m.note}</p>}
          </Link>
        );
      })}
    </section>
  );
}

function ProjectVisual({ project, wide }: { project: Project; wide: boolean }) {
  const { cover, glance, title } = project.data;
  return (
    <div className={`card-visual ${wide ? "aspect-[16/8]" : "aspect-[16/10]"}`}>
      {cover ? (
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          sizes={wide ? "(min-width: 1024px) 64vw, 100vw" : "(min-width: 1024px) 32vw, 100vw"}
          className="object-cover object-top"
        />
      ) : (
        <div className="dots absolute inset-0 grid place-items-center p-6">
          <span className="bg-canvas px-3 text-center font-mono text-[clamp(20px,2.2vw,30px)] tracking-[-0.03em] text-fg">{glance ?? title}</span>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, index, wide, locale, dict }: WithCopy & { project: Project; index: number; wide: boolean }) {
  const { title, kicker, summary, measure, year, status } = project.data;
  return (
    <Link href={casePath(locale, project.slug)} className="card" aria-label={`${title}. ${dict.work.open}`}>
      <ProjectVisual project={project} wide={wide} />
      <div className={`card-strip mt-auto grid gap-x-6 gap-y-3 grid-cols-[40px_1fr] ${wide ? "md:grid-cols-[40px_1fr_1.3fr_auto]" : ""}`}>
        <span className="muted font-mono text-[12px] leading-6">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3 className="font-display text-[24px] leading-tight">{title}</h3>
          <p className="muted mt-1 font-mono text-[11px]">
            {kicker}
            {status === "in-progress" && <> · {dict.work.inProgress}</>}
          </p>
        </div>
        <p className={`muted col-start-2 text-[14px] leading-snug ${wide ? "md:col-start-auto" : ""}`}>{summary}</p>
        <div className={`col-start-2 flex items-baseline justify-between gap-4 ${wide ? "md:col-start-auto md:flex-col md:items-end md:gap-1" : ""}`}>
          {measure && (
            <span className="font-mono text-[15px] font-medium">
              {measure.label && <>{measure.label} </>}
              {measure.value !== undefined ? formatFigure(measure.value, measure.digits, locale) : measure.text}
              <span className="muted ml-2 font-sans text-[12px] font-normal">{measure.context}</span>
            </span>
          )}
          <span className="muted font-mono text-[12px]">{year}</span>
        </div>
      </div>
    </Link>
  );
}

// The first project spans the row; the rest go two by two.
export function WorkGrid({ projects, locale, dict }: WithCopy & { projects: Project[] }) {
  return (
    <section aria-labelledby={anchors[locale].work}>
      <SectionHeading id={anchors[locale].work} title={dict.work.title} aside={String(projects.length).padStart(2, "0")} />
      <ul className="grid gap-[var(--gap)] md:grid-cols-2">
        {projects.map((project, i) => (
          <li key={project.slug} className={`panel ${i === 0 ? "md:col-span-2" : ""}`}>
            <ProjectCard project={project} index={i} wide={i === 0} locale={locale} dict={dict} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Journey({ jobs, locale, dict }: WithCopy & { jobs: Job[] }) {
  return (
    <section aria-labelledby={anchors[locale].journey}>
      <SectionHeading id={anchors[locale].journey} title={dict.journey.title} />
      <ul className="grid gap-[var(--gap)] md:grid-cols-2">
        {jobs.map((job) => (
          <li key={job.slug} className="panel flex flex-col p-[var(--pad)]">
            <p className="eyebrow flex items-center gap-2">
              {job.data.end === null && <span aria-hidden className="size-1.5 rounded-full bg-ok" />}
              {formatRange(job.data.start, job.data.end, locale, dict.journey.present)}
            </p>
            <h3 className="font-display mt-6 text-[26px] leading-tight">{job.data.role}</h3>
            <p className="mt-1 text-[14px] text-fg-muted">
              {[job.data.company, job.data.client, job.data.location].filter(Boolean).join(" · ")}
            </p>
            <div className="prose mt-4 [&_li]:text-[14.5px] [&_li]:leading-relaxed">
              <Mdx source={job.body} />
            </div>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-6 font-mono text-[11px] text-fg-muted">
              {job.data.tags.map((tag) => (
                <li key={tag} className="rounded-pill border border-line px-2.5 py-1">
                  {tag}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Education({ studies, locale, dict }: WithCopy & { studies: Study[] }) {
  return (
    <section aria-labelledby={anchors[locale].education}>
      <SectionHeading id={anchors[locale].education} title={dict.education.title} aside={String(studies.length).padStart(2, "0")} />
      <div className="panel px-[var(--pad)] py-3">
        <ul>
          {studies.map((study, i) => (
            <li key={study.slug} className={`grid gap-x-6 gap-y-1 py-4 md:grid-cols-[1.5fr_1fr_150px] ${i > 0 ? "border-t border-line" : ""}`}>
              <span className="text-[15px]">{study.data.degree}</span>
              <span className="text-[14px] text-fg-muted">{study.data.institution}</span>
              <span className="font-mono text-[12px] text-fg-muted md:text-right">
                {study.data.end === null ? dict.education.inProgress : formatRange(study.data.start, study.data.end, locale, "")}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About({ locale, dict }: WithCopy) {
  return (
    <section aria-labelledby={anchors[locale].about}>
      <SectionHeading id={anchors[locale].about} title={dict.about.title} />
      <div className="panel p-[var(--pad)]">
        <p className="max-w-[40ch] text-[clamp(20px,2vw,26px)] leading-snug tracking-[-0.01em]">{dict.about.lead}</p>
        <dl className="mt-10 grid gap-[var(--gap)] md:grid-cols-3">
          {dict.about.lenses.map((lens, i) => (
            <div key={lens} className="rounded-window bg-raised p-5">
              <dt className="eyebrow">{lens}</dt>
              <dd className="mt-3 text-[14.5px] leading-relaxed text-fg">{dict.about.lensBody[i]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Contact({ locale, dict }: WithCopy) {
  return (
    <section aria-labelledby={anchors[locale].contact}>
      <SectionHeading id={anchors[locale].contact} title={dict.nav.contact} />
      <div className="panel p-[var(--pad)]">
        <p className="font-display text-[clamp(48px,7vw,104px)] leading-[0.9]">{dict.contact.title}</p>
        <p className="mt-4 text-[16px] text-fg-muted">{dict.contact.body}</p>
        <ul className="mt-10 border-t border-line">
          {contactLinks.map((link) => (
            <li key={link.key} className="border-b border-line">
              <a
                href={link.href}
                target={link.key === "email" ? undefined : "_blank"}
                rel="noreferrer"
                className="hover-row -mx-3 grid grid-cols-[1fr_auto] items-baseline gap-4 rounded-key px-3 py-4 md:grid-cols-[160px_1fr_auto]"
              >
                <span className="muted eyebrow hidden md:block">{dict.contact[link.key]}</span>
                <span className="text-[17px]">{link.value}</span>
                <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="flex flex-wrap justify-between gap-2 px-1 pt-8 pb-2 font-mono text-[11px] text-fg-muted">
      <span>© 2026 {dict.footer.rights}</span>
      <span>{dict.footer.made}</span>
    </footer>
  );
}
