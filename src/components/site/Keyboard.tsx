"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { anchors, casePath, homePath, neighbours, sectionHref, sectionIds, workSegment, type SectionId } from "@/lib/routes";

type Copy = {
  label: string;
  open: string;
  screen: string;
  hintHome: string;
  hintCase: string;
  prev: string;
  next: string;
  home: string;
  sections: Record<SectionId, string>;
};

type Props = { locale: Locale; copy: Copy; projects: { slug: string; title: string }[] };

// The portfolio's keyboard: esc goes home, 1–5 jump to a section, ← → move between cases.
// It answers the physical keys too, except while someone types or uses a prototype.
export function Keyboard({ locale, copy, projects }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [raised, setRaised] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [current, setCurrent] = useState<SectionId | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const [, , segment, slug] = pathname.split("/");
  const onHome = pathname === homePath(locale) || pathname === `${homePath(locale)}/`;
  const caseIndex = segment === workSegment[locale] ? projects.findIndex((p) => p.slug === slug) : -1;
  const around = neighbours(projects, caseIndex);

  // On the home page, the key of the section in view lights up: the last one whose heading has
  // passed the upper third of the screen.
  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      let found: SectionId | null = null;
      for (const id of sectionIds) {
        const el = document.getElementById(anchors[locale][id]);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      setCurrent(found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onHome, locale]);

  // Once per visit the keyboard rises for a moment to say it is there (after the intro, if any).
  useEffect(() => {
    if (sessionStorage.getItem("cg-kb-hello")) return;
    let up = 0;
    let down = 0;
    const wait = window.setInterval(() => {
      if (document.documentElement.classList.contains("intro")) return;
      window.clearInterval(wait);
      sessionStorage.setItem("cg-kb-hello", "1");
      up = window.setTimeout(() => setRaised(true), 500);
      down = window.setTimeout(() => setRaised(false), 2300);
    }, 200);
    return () => {
      window.clearInterval(wait);
      window.clearTimeout(up);
      window.clearTimeout(down);
    };
  }, []);

  useEffect(() => {
    const flash = (key: string) => {
      setPressed(key);
      setRaised(true);
      window.clearTimeout(timer.current);
      window.setTimeout(() => setPressed(null), 160);
      timer.current = window.setTimeout(() => setRaised(false), 1400);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [data-prototype]")) return;
      if (document.documentElement.classList.contains("intro")) return;
      const n = Number(event.key);
      if (event.key === "Escape") {
        flash("esc");
        if (onHome) window.scrollTo({ top: 0 });
        else router.push(homePath(locale));
      } else if (n >= 1 && n <= sectionIds.length) {
        const id = sectionIds[n - 1];
        flash(id);
        if (onHome) {
          document.getElementById(anchors[locale][id])?.scrollIntoView();
          history.replaceState(history.state, "", `#${anchors[locale][id]}`);
        } else router.push(sectionHref(locale, id));
      } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && around) {
        const to = event.key === "ArrowLeft" ? around.prev : around.next;
        flash(event.key);
        router.push(casePath(locale, to.slug));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onHome, locale, router, around]);

  const where = onHome ? (current ? anchors[locale][current] : copy.home.toLowerCase()) : caseIndex >= 0 ? `${workSegment[locale]}/` : "";
  const at = (key: string) => (pressed === key ? { "data-pressed": "" } : {});

  return (
    <>
      <div className="kb-band" aria-hidden />
      <nav className="kb" aria-label={copy.label} data-raised={raised || undefined}>
        <button type="button" className="kb-tab" aria-label={copy.open} onClick={() => setRaised((r) => !r)} />
        <div className="kb-deck">
          <div className="kb-screen" aria-label={copy.screen} role="status">
            <div>
              <span>~/</span>
              <b className="font-medium text-fg">{where}</b>
              {!onHome && caseIndex >= 0 && <b className="font-medium text-fg">{projects[caseIndex].slug}</b>}
            </div>
            <div>{caseIndex >= 0 ? `${String(caseIndex + 1).padStart(2, "0")}/${String(projects.length).padStart(2, "0")} · ${copy.hintCase}` : copy.hintHome}</div>
          </div>
          <div className="kb-keys">
            <Link
              href={homePath(locale)}
              className="kb-key"
              data-desk=""
              data-size="m"
              {...at("esc")}
              onClick={(e) => {
                if (onHome) {
                  e.preventDefault();
                  window.scrollTo({ top: 0 });
                }
              }}
            >
              <span className="kb-legend">esc</span>
              <span className="kb-name">{copy.home}</span>
            </Link>
            {sectionIds.map((id, i) => (
              <Link key={id} href={sectionHref(locale, id)} className="kb-key" aria-current={onHome && current === id ? "true" : undefined} {...at(id)}>
                <span className="kb-legend">{i + 1}</span>
                <span className="kb-name">
                  {copy.sections[id]}
                  <span aria-hidden className="kb-led" />
                </span>
              </Link>
            ))}
            <span className="kb-sep" aria-hidden />
            {(["ArrowLeft", "ArrowRight"] as const).map((key) => {
              const to = around ? (key === "ArrowLeft" ? around.prev : around.next) : null;
              const label = key === "ArrowLeft" ? copy.prev : copy.next;
              const glyph = key === "ArrowLeft" ? "←" : "→";
              return to ? (
                <Link key={key} href={casePath(locale, to.slug)} className="kb-key" data-desk="" data-size="s" aria-label={`${label}: ${to.title}`} {...at(key)}>
                  <span className="kb-legend" />
                  <span className="kb-name">{glyph}</span>
                </Link>
              ) : (
                <span key={key} className="kb-key" data-desk="" data-size="s" aria-disabled="true" aria-hidden>
                  <span className="kb-legend" />
                  <span className="kb-name">{glyph}</span>
                </span>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
