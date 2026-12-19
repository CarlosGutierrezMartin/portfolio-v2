"use client";

import { useId, useState } from "react";
import type { PrototypeProps } from ".";

const copy = {
  es: {
    compare: "Comparar imagen y segmentación",
    cup: "Tamaño de la copa (simulado)",
    raw: "Retinografía",
    seg: "Segmentación",
    vcdr: "vCDR",
    areaRatio: "Ratio de áreas copa/disco",
    rim: "Anillo neurorretiniano",
    levels: ["Dentro de rango", "Vigilar", "Sospechoso: derivar"],
    note: "Imagen sintética y umbrales ilustrativos. No es una herramienta clínica.",
  },
  en: {
    compare: "Compare image and segmentation",
    cup: "Cup size (simulated)",
    raw: "Fundus image",
    seg: "Segmentation",
    vcdr: "vCDR",
    areaRatio: "Cup/disc area ratio",
    rim: "Neuroretinal rim",
    levels: ["Within range", "Watch", "Suspicious: refer"],
    note: "Synthetic image and illustrative thresholds. Not a clinical tool.",
  },
};

const DISC = { cx: 248, cy: 196, rx: 46, ry: 52 };
const vessels = [
  "M248 196 C 200 150, 150 120, 70 110",
  "M248 196 C 205 240, 160 280, 80 300",
  "M248 196 C 270 130, 300 90, 330 50",
  "M248 196 C 290 250, 320 300, 340 350",
  "M248 196 C 190 180, 120 190, 40 200",
  "M150 125 C 130 90, 120 70, 110 40",
  "M170 268 C 150 300, 140 330, 130 370",
];

export default function GlaucoSeg({ locale }: PrototypeProps) {
  const t = copy[locale];
  const id = useId();
  // Starts with the divider across the optic disc, so both views are visible at once.
  const [split, setSplit] = useState(68);
  const [cup, setCup] = useState(0.48);

  const cupRy = DISC.ry * cup;
  const cupRx = DISC.rx * cup * 0.92;
  const vcdr = cupRy / DISC.ry;
  const areaRatio = (cupRx * cupRy) / (DISC.rx * DISC.ry);
  const rim = (DISC.ry - cupRy) / DISC.ry;
  const level = vcdr >= 0.65 ? 2 : vcdr >= 0.5 ? 1 : 0;
  const levelColor = ["var(--ok)", "var(--warn)", "var(--cat-product)"][level];

  return (
    <div className="grid gap-6 p-4 md:grid-cols-[1fr_15rem] md:p-6">
      <div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <svg viewBox="0 0 400 400" className="size-full" role="img" aria-label={`${t.raw} · ${t.seg}`}>
            <defs>
              <radialGradient id={`${id}-fundus`} cx="55%" cy="48%" r="60%">
                <stop offset="0%" stopColor="#e07a35" />
                <stop offset="55%" stopColor="#b2401a" />
                <stop offset="100%" stopColor="#3a0e06" />
              </radialGradient>
              <radialGradient id={`${id}-disc`}>
                <stop offset="0%" stopColor="#fff1c2" />
                <stop offset="100%" stopColor="#e9a34c" />
              </radialGradient>
              <clipPath id={`${id}-eye`}>
                <circle cx="200" cy="200" r="180" />
              </clipPath>
              <clipPath id={`${id}-left`}>
                <rect x="0" y="0" width={(split / 100) * 400} height="400" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id}-eye)`}>
              <rect width="400" height="400" fill={`url(#${id}-fundus)`} />
              <g fill="none" stroke="#6e1609" strokeLinecap="round" strokeOpacity="0.75">
                {vessels.map((d, i) => (
                  <path key={d} d={d} strokeWidth={i < 5 ? 5 - i * 0.6 : 2} />
                ))}
              </g>
              <ellipse {...DISC} fill={`url(#${id}-disc)`} />
              <ellipse cx={DISC.cx + 3} cy={DISC.cy - 2} rx={cupRx} ry={cupRy} fill="#fff8dc" fillOpacity="0.85" />
              {/* Segmentation overlay, revealed left of the divider */}
              <g clipPath={`url(#${id}-left)`}>
                <rect width="400" height="400" fill="#07080c" fillOpacity="0.72" />
                <ellipse {...DISC} fill="var(--cat-ai)" fillOpacity="0.25" stroke="var(--cat-ai)" strokeWidth="2.5" />
                <ellipse
                  cx={DISC.cx + 3}
                  cy={DISC.cy - 2}
                  rx={cupRx}
                  ry={cupRy}
                  fill="var(--signal-500)"
                  fillOpacity="0.6"
                  stroke="var(--paper-50)"
                  strokeWidth="1.5"
                />
                <line x1={DISC.cx + 70} x2={DISC.cx + 70} y1={DISC.cy - DISC.ry} y2={DISC.cy + DISC.ry} stroke="var(--cat-ai)" strokeDasharray="3 3" />
                <line x1={DISC.cx + 60} x2={DISC.cx + 60} y1={DISC.cy - 2 - cupRy} y2={DISC.cy - 2 + cupRy} stroke="var(--paper-50)" strokeDasharray="3 3" />
              </g>
            </g>
            <line x1={(split / 100) * 400} x2={(split / 100) * 400} y1="0" y2="400" stroke="var(--paper-50)" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="180" fill="none" stroke="var(--line)" />
            <text x="16" y="388" fontSize="11" fill="var(--paper-300)" fontFamily="var(--font-mono)">{t.seg}</text>
            <text x="384" y="388" fontSize="11" fill="var(--paper-300)" textAnchor="end" fontFamily="var(--font-mono)">{t.raw}</text>
          </svg>
        </div>
        <label className="mt-3 block font-mono text-xs text-fg-muted">
          {t.compare}
          <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} className="mt-2 w-full accent-[var(--signal)]" />
        </label>
      </div>

      <div className="flex flex-col gap-4">
        <label className="font-mono text-xs text-fg-muted">
          {t.cup}
          <input
            type="range"
            min={0.3}
            max={0.85}
            step={0.01}
            value={cup}
            onChange={(e) => setCup(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--signal)]"
          />
        </label>
        <div className="rounded-window border border-line bg-surface p-4">
          <p className="font-mono text-xs text-fg-muted">{t.vcdr}</p>
          <p className="font-display text-5xl tabular-nums">{vcdr.toFixed(2)}</p>
          <p className="mt-2 flex items-center gap-2 text-sm" aria-live="polite">
            <span aria-hidden className="size-2 rounded-full" style={{ background: levelColor }} />
            {t.levels[level]}
          </p>
        </div>
        <dl className="space-y-2 font-mono text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-fg-muted">{t.areaRatio}</dt>
            <dd className="tabular-nums">{areaRatio.toFixed(2)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-fg-muted">{t.rim}</dt>
            <dd className="tabular-nums">{rim.toFixed(2)}</dd>
          </div>
        </dl>
        <p className="mt-auto text-xs text-fg-muted">{t.note}</p>
      </div>
    </div>
  );
}
