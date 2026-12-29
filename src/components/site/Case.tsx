import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/app/[lang]/data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { casePath } from "@/lib/routes";
import { AsciiFundus } from "./AsciiFundus";
import { SectionHeading } from "./SectionHeading";

type WithCopy = { locale: Locale; dict: Dictionary };

// The picture at the top of a case: the fundus in characters for GlaucoSeg, the real screenshot
// when there is one, or the project's one line on a field of dots.
export function CaseVisual({ project, dict }: WithCopy & { project: Project }) {
  const { cover, glance, title, impact, highlights } = project.data;
  // With highlights below, the impact line would repeat them.
  const showImpact = highlights.length === 0;
  return (
    <div className={`grid gap-[var(--gap)] ${showImpact ? "xl:grid-cols-[1.25fr_1fr]" : ""}`}>
      <div className="panel min-h-[360px] bg-canvas">
        {project.slug === "glaucoseg" ? (
          <AsciiFundus src="/projects/glaucoseg/caso-acierto.jpg" label={dict.case.fundus} />
        ) : cover ? (
          <div className="relative h-full min-h-[360px]">
            <Image src={cover.src} alt={cover.alt} fill priority sizes="(min-width: 1280px) 36vw, (min-width: 1024px) 64vw, 100vw" className="object-cover object-top" />
          </div>
        ) : (
          <div className="dots grid h-full min-h-[360px] place-items-center p-8">
            <span className="bg-canvas px-3 text-center font-mono text-[clamp(24px,3vw,40px)] tracking-[-0.03em]">{glance ?? title}</span>
          </div>
        )}
      </div>
      {showImpact && (
        <div className="panel flex flex-col justify-end p-[var(--pad)]">
          <p className="text-[clamp(22px,2.2vw,30px)] leading-[1.2] tracking-[-0.015em]">{impact ?? project.data.summary}</p>
        </div>
      )}
    </div>
  );
}

// The few figures worth putting first, each in its own tile.
export function CaseHighlights({ project, dict }: WithCopy & { project: Project }) {
  const items = project.data.highlights;
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="highlights">
      <SectionHeading id="highlights" title={dict.case.highlights} />
      <dl className={`grid gap-[var(--gap)] sm:grid-cols-2 ${items.length === 4 ? "2xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        {items.map((item) => (
          <div key={item.label} className="panel flex flex-col-reverse justify-end gap-3 p-6">
            <dt className="text-[14px] text-fg-muted">{item.label}</dt>
            <dd className="font-display text-[clamp(40px,4vw,60px)] leading-none">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Previous and next case, as two panels that turn orange.
export function CaseNav({ prev, next, locale, dict }: WithCopy & { prev: Project; next: Project }) {
  return (
    <nav aria-label={`${dict.case.prev} / ${dict.case.next}`} className="grid gap-[var(--gap)] pt-10 md:grid-cols-2">
      {[
        { project: prev, label: dict.case.prev, glyph: "←" },
        { project: next, label: dict.case.next, glyph: "→" },
      ].map(({ project, label, glyph }, i) => (
        <Link key={label} href={casePath(locale, project.slug)} className={`panel hover-row flex flex-col gap-6 p-[var(--pad)] ${i === 1 ? "md:items-end md:text-right" : ""}`}>
          <span className="muted eyebrow">
            {i === 0 && <>{glyph} </>}
            {label}
            {i === 1 && <> {glyph}</>}
          </span>
          <span className="font-display text-[clamp(28px,3vw,44px)] leading-none">{project.data.title}</span>
        </Link>
      ))}
    </nav>
  );
}
