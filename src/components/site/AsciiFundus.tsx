"use client";

import { useEffect, useRef } from "react";

const COLS = 72;
const ROWS = 36;
const CHARS = " .,:;-=+*#%@";

// Where the two panels of the figure sit in /projects/glaucoseg/caso-acierto.jpg (635 × 262):
// the retinal image on the left and the model's prediction on the right.
const IMAGE = { x: 8, y: 30, w: 197, h: 198 };
const PREDICTION = { x: 428, y: 30, w: 197, h: 198 };

/*
 * A real Test400 case written in characters: brightness from the retinal image picks the
 * character, and the model's own segmentation paints the disc white and the cup orange.
 */
export function AsciiFundus({ src, label }: { src: string; label: string }) {
  const out = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const image = new Image();
    image.src = src;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = COLS;
      canvas.height = ROWS;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx || !out.current) return;
      const grab = (r: typeof IMAGE) => {
        ctx.clearRect(0, 0, COLS, ROWS);
        ctx.drawImage(image, r.x, r.y, r.w, r.h, 0, 0, COLS, ROWS);
        return ctx.getImageData(0, 0, COLS, ROWS).data;
      };
      const eye = grab(IMAGE);
      const seg = grab(PREDICTION);
      const light = Array.from({ length: COLS * ROWS }, (_, k) => 0.3 * eye[k * 4] + 0.59 * eye[k * 4 + 1] + 0.11 * eye[k * 4 + 2]);
      const min = Math.min(...light);
      const max = Math.max(...light);
      let html = "";
      for (let j = 0; j < ROWS; j++) {
        for (let i = 0; i < COLS; i++) {
          const k = j * COLS + i;
          const level = Math.pow((light[k] - min) / (max - min || 1), 1.25);
          const ch = CHARS[Math.min(CHARS.length - 1, Math.floor(level * CHARS.length))];
          const [r, g] = [seg[k * 4], seg[k * 4 + 1]];
          const cup = r > 170 && r - g > 70;
          const disc = g - r > 15;
          html += cup ? `<span class="c">${ch === " " ? "·" : ch}</span>` : disc ? `<span class="d">${ch === " " ? "." : ch}</span>` : ch;
        }
        html += "\n";
      }
      out.current.innerHTML = html;
    };
  }, [src]);

  return (
    <figure className="flex h-full flex-col items-center justify-center gap-4 p-6">
      <pre ref={out} className="ascii min-h-[432px] text-[10px] leading-[12px]" aria-hidden />
      <figcaption className="max-w-[60ch] text-center font-mono text-[11px] leading-relaxed text-fg-muted">{label}</figcaption>
    </figure>
  );
}
