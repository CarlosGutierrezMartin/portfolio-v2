"use client";

import { useEffect, useState } from "react";
import type { PrototypeProps } from ".";

const copy = {
  es: {
    video: "¿De verdad usamos solo el 10 % del cerebro?",
    channel: "Canal divulgativo de ejemplo",
    play: "Reproducir",
    pause: "Pausar",
    sources: "Fuentes verificadas",
    citedNow: "Citada ahora",
    add: "Añadir fuente en",
    titleField: "Título de la fuente",
    urlField: "Enlace (https://…)",
    submit: "Añadir",
    invalid: "Escribe un título y un enlace que empiece por https://",
    note: "Vídeo y fuentes de ejemplo.",
    seeded: [
      { at: 14, title: "Revisión sobre actividad cerebral en neuroimagen (ejemplo)" },
      { at: 52, title: "Artículo divulgativo de una sociedad de neurociencia (ejemplo)" },
      { at: 95, title: "Entrevista a una neuróloga (ejemplo)" },
    ],
  },
  en: {
    video: "Do we really only use 10% of our brain?",
    channel: "Sample explainer channel",
    play: "Play",
    pause: "Pause",
    sources: "Verified sources",
    citedNow: "Cited now",
    add: "Add source at",
    titleField: "Source title",
    urlField: "Link (https://…)",
    submit: "Add",
    invalid: "Enter a title and a link starting with https://",
    note: "Sample video and sources.",
    seeded: [
      { at: 14, title: "Review on brain activity in neuroimaging (sample)" },
      { at: 52, title: "Explainer from a neuroscience society (sample)" },
      { at: 95, title: "Interview with a neurologist (sample)" },
    ],
  },
};

const LENGTH = 120;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Source = { at: number; title: string; url: string };

export default function Referer({ locale }: PrototypeProps) {
  const t = copy[locale];
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sources, setSources] = useState<Source[]>(() => t.seeded.map((s) => ({ ...s, url: "https://example.org" })));
  const [draft, setDraft] = useState({ title: "", url: "" });
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((s) => {
        if (s + 1 >= LENGTH) {
          setPlaying(false);
          return LENGTH;
        }
        return s + 1;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing]);

  const togglePlay = () => {
    if (time >= LENGTH) setTime(0);
    setPlaying((p) => !p);
  };

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim() || !/^https:\/\/\S+\.\S+/.test(draft.url.trim())) {
      setError(true);
      return;
    }
    setSources((list) => [...list, { at: Math.round(time), title: draft.title.trim(), url: draft.url.trim() }].sort((a, b) => a.at - b.at));
    setDraft({ title: "", url: "" });
    setError(false);
  };

  const current = [...sources].reverse().find((s) => s.at <= time && time - s.at < 12);

  return (
    <div className="grid gap-0 md:grid-cols-[1fr_17rem]">
      <div className="p-4 md:p-6">
        <div className="relative aspect-video overflow-hidden rounded-key bg-[radial-gradient(circle_at_30%_30%,var(--signal-700),var(--ink-900)_60%,var(--ink-950))]">
          <p className="absolute top-4 left-4 max-w-[80%] font-display text-xl leading-tight sm:text-2xl">{t.video}</p>
          <p className="absolute bottom-12 left-4 font-mono text-[0.68rem] text-fg-muted">{t.channel}</p>
          {current && (
            <p className="absolute right-3 bottom-12 max-w-[60%] rounded-key border border-cat-ai/40 bg-black/70 px-3 py-2 text-xs backdrop-blur" aria-live="polite">
              <span className="font-mono text-cat-ai">{t.citedNow} · </span>
              {current.title}
            </p>
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/80 px-3 py-2.5">
            <button type="button" onClick={togglePlay} className="rounded-pill bg-fg px-3 py-1 text-xs font-semibold text-canvas">
              {playing ? t.pause : t.play}
            </button>
            <div className="relative h-1.5 flex-1 rounded-full bg-white/20">
              <div className="absolute inset-y-0 left-0 rounded-full bg-fg" style={{ width: `${(time / LENGTH) * 100}%` }} />
              {sources.map((s) => (
                <button
                  key={`${s.at}-${s.title}`}
                  type="button"
                  onClick={() => setTime(s.at)}
                  aria-label={`${clock(s.at)} · ${s.title}`}
                  className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-cat-ai"
                  style={{ left: `${(s.at / LENGTH) * 100}%` }}
                />
              ))}
            </div>
            <span className="font-mono text-[0.68rem] tabular-nums">{clock(time)} / {clock(LENGTH)}</span>
          </div>
        </div>
        <p className="mt-2 font-mono text-[0.68rem] text-fg-muted">{t.note}</p>
      </div>

      <aside className="flex flex-col border-t border-line p-4 md:border-t-0 md:border-l md:p-5">
        <h4 className="font-mono text-xs text-fg-muted">{t.sources} · {sources.length}</h4>
        <ol className="mt-3 flex-1 space-y-2 overflow-y-auto text-sm">
          {sources.map((s) => (
            <li key={`${s.at}-${s.title}`} className={`rounded-key border px-3 py-2 transition-colors ${current === s ? "border-cat-ai/60 bg-cat-ai/10" : "border-line"}`}>
              <span className="font-mono text-[0.68rem] text-cat-ai">{clock(s.at)}</span>
              <p className="leading-snug">{s.title}</p>
            </li>
          ))}
        </ol>
        <form onSubmit={add} className="mt-4 space-y-2" noValidate>
          <p className="font-mono text-[0.68rem] text-fg-muted">{t.add} {clock(time)}</p>
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder={t.titleField}
            aria-label={t.titleField}
            className="w-full rounded-key border border-line bg-canvas px-3 py-2 text-sm outline-none focus:border-signal"
          />
          <input
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            placeholder={t.urlField}
            aria-label={t.urlField}
            inputMode="url"
            className="w-full rounded-key border border-line bg-canvas px-3 py-2 text-sm outline-none focus:border-signal"
          />
          {error && <p className="text-xs text-warn" role="alert">{t.invalid}</p>}
          <button type="submit" className="w-full rounded-key bg-signal py-2 text-sm font-semibold text-canvas">
            {t.submit}
          </button>
        </form>
      </aside>
    </div>
  );
}
