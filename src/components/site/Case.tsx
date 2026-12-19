import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/app/[lang]/data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { formatFigure, formatTick, percentOn } from "@/lib/format";
import { casePath } from "@/lib/routes";
import { AsciiFundus } from "./AsciiFundus";
import { Meter } from "./Meter";
import { SectionHeading } from "./SectionHeading";

type WithCopy = { locale: Locale; dict: Dictionary };

// The picture at the top of a case: the fundus in characters for GlaucoSeg, the real screenshot
// when there is one, or the project's one line on a field of dots.
export function CaseVisual({ project, dict }: WithCopy & { project: Project }) {
  const { cover, glance, title, impact } = project.data;
  return (
    <div className="grid gap-[var(--gap)] xl:grid-cols-[1.25fr_1fr]">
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
      <div className="panel flex flex-col justify-end p-[var(--pad)]">
        <p className="text-[clamp(22px,2.2vw,30px)] leading-[1.2] tracking-[-0.015em]">{impact ?? project.data.summary}</p>
      </div>
    </div>
  );
}

// "Banco de pruebas": each figure in its own tile, then the comparison and the headroom.
export function CaseBench({ project, locale, dict }: WithCopy & { project: Project }) {
  const bench = project.data.bench;
  if (!bench) return null;
  return (
    <section aria-labelledby="bench">
      <SectionHeading id="bench" title={dict.case.bench} />
      <p className="px-1 pb-3 text-[14px] text-fg-muted">{bench.note}</p>
      <div className="grid gap-[var(--gap)] sm:grid-cols-2 2xl:grid-cols-4">
        {bench.tiles.map((tile) => (
          <div key={tile.label} className="panel flex flex-col p-5">
            <span className="eyebrow">{tile.label}</span>
            <span className="mt-3 font-mono text-[34px] leading-none font-medium tracking-[-0.04em]">
              {tile.value !== undefined ? formatFigure(tile.value, tile.digits, locale) : tile.text}
            </span>
            {tile.detail && <span className="mt-2 text-[13px] text-fg-muted">{tile.detail}</span>}
            {tile.scale && tile.value !== undefined && (
              <div className="mt-auto pt-5">
                <Meter min={tile.scale.min} max={tile.scale.max} value={tile.value} ci={tile.ci} ticks={tile.scale.ticks} locale={locale} />
              </div>
            )}
          </div>
        ))}
      </div>
      {(bench.compare || bench.headroom) && (
        <div className="mt-[var(--gap)] grid gap-[var(--gap)] xl:grid-cols-2">
          {bench.compare && (
            <div className="panel p-5">
              <span className="eyebrow">{bench.compare.title}</span>
              <table className="mt-3 w-full text-[14px]">
                <thead>
                  <tr>
                    {bench.compare.columns.map((column) => (
                      <th key={column} scope="col" className="eyebrow border-b border-line py-2 text-left font-normal">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bench.compare.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className={`border-b border-line py-3 ${i === 1 ? "font-mono font-medium" : i > 1 ? "font-mono text-[13px] text-fg-muted" : ""}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 font-mono text-[11px] text-fg-muted">
                {dict.case.source}:{" "}
                <a href={bench.compare.source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-signal">
                  {bench.compare.source.label}
                </a>
              </p>
            </div>
          )}
          {bench.headroom && <Headroom headroom={bench.headroom} locale={locale} />}
        </div>
      )}
    </section>
  );
}

type HeadroomData = NonNullable<NonNullable<Project["data"]["bench"]>["headroom"]>;

function Headroom({ headroom, locale }: { headroom: HeadroomData; locale: Locale }) {
  const { scale, value, target } = headroom;
  const at = (x: number) => percentOn(x, scale.min, scale.max);
  return (
    <div className="panel flex flex-col p-5">
      <span className="eyebrow">{headroom.title}</span>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed">{headroom.text}</p>
      <div className="relative mt-auto h-20 pt-8" aria-hidden>
        <div className="absolute inset-x-0 top-12 h-1.5 rounded-pill bg-raised" />
        <div className="absolute top-12 h-1.5 rounded-pill bg-[color-mix(in_oklab,var(--signal)_30%,transparent)]" style={{ left: at(value), width: `calc(${at(target)} - ${at(value)})` }} />
        <div className="absolute top-10 h-[18px] w-0.5 bg-signal" style={{ left: at(value) }} />
        <div className="absolute top-10 h-[18px] border-l border-dashed border-fg-muted" style={{ left: at(target) }} />
        <span className="absolute top-3 -translate-x-1/2 font-mono text-[11px] whitespace-nowrap" style={{ left: at(value) }}>
          {formatFigure(value, 3, locale)} · {headroom.valueLabel}
        </span>
        <span className="absolute top-[68px] -translate-x-1/2 font-mono text-[11px] whitespace-nowrap text-fg-muted" style={{ left: at(target) }}>
          {formatFigure(target, 3, locale)} · {headroom.targetLabel}
        </span>
        <span className="absolute top-3 left-0 font-mono text-[10px] text-fg-muted">{formatTick(scale.min, locale)}</span>
        <span className="absolute top-3 right-0 font-mono text-[10px] text-fg-muted">{formatTick(scale.max, locale)}</span>
      </div>
    </div>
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
