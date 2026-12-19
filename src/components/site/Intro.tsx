"use client";

import { useEffect, useRef } from "react";

type Copy = { label: string; loading: string; ready: string; projects: string; jobs: string; skip: string };

// Timeline in milliseconds: the monogram loads, the loader fades, the camera moves into the screen.
const LOAD = 1300;
const FADE_FROM = 1400;
const FADE = 300;
const ZOOM_FROM = 1750;
const ZOOM = 1100;

const CHARS = " .:-=+*#%@";
const COLS = 74;
const ROWS = 30;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// The CG monogram as a grid of brightness values, drawn once on a small canvas.
function monogram(font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = COLS;
  canvas.height = ROWS;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, COLS, ROWS);
  ctx.fillStyle = "#fff";
  ctx.font = `600 34px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CG", COLS / 2, ROWS / 2 + 2);
  const data = ctx.getImageData(0, 0, COLS, ROWS).data;
  return Array.from({ length: COLS * ROWS }, (_, k) => data[k * 4] / 255);
}

/*
 * The first-visit intro: a desk, a monitor with a short ASCII load, then a move into the screen
 * until the screen is the page. The head script (intro-script.ts) decides whether it plays and
 * places the page inside the monitor before the first paint; this only animates and cleans up.
 * Any key, click or scroll ends it at once.
 */
export function Intro({ copy, projects, jobs }: { copy: Copy; projects: number; jobs: number }) {
  const world = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const ascii = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const extras = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("intro")) return;
    const site = document.getElementById("site");
    if (!site) return;
    root.dataset.introRunning = "1";
    sessionStorage.setItem("cg-intro", "1");

    const style = getComputedStyle(root);
    const s = Number(style.getPropertyValue("--intro-s")) || 0.42;
    const x0 = parseFloat(style.getPropertyValue("--intro-x")) || 0;
    const y0 = parseFloat(style.getPropertyValue("--intro-y")) || 0;
    const noise = Array.from({ length: COLS * ROWS }, () => Math.random());
    let mask: number[] | null = null;
    document.fonts.ready.then(() => {
      mask = monogram(getComputedStyle(document.body).fontFamily);
    });

    let raf = 0;
    let done = false;
    const start = performance.now();

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      site.style.transform = "";
      root.classList.remove("intro");
      delete root.dataset.introRunning;
      window.scrollTo(0, 0);
      removeEventListener("keydown", finish);
      removeEventListener("pointerdown", finish);
      removeEventListener("wheel", finish);
      removeEventListener("touchstart", finish);
    };

    const frame = (now: number) => {
      const t = now - start;
      const load = clamp(t / LOAD);

      if (mask && ascii.current) {
        let out = "";
        for (let j = 0; j < ROWS; j++) {
          for (let i = 0; i < COLS; i++) {
            const k = j * COLS + i;
            const on = noise[k] < load;
            const v = on ? mask[k] : 0;
            const ch = CHARS[Math.min(CHARS.length - 1, Math.floor(v * (CHARS.length - 1)))];
            if (v > 0.1) out += noise[k] > 0.93 && load < 1 ? `<b>${ch}</b>` : ch;
            else out += on && noise[k] > 0.985 ? "." : " ";
          }
          out += "\n";
        }
        ascii.current.innerHTML = out;
      }
      if (count.current) count.current.textContent = String(Math.round(load * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.width = `${load * 100}%`;
      if (status.current) status.current.textContent = load < 1 ? `${copy.loading} · ${projects} ${copy.projects} · ${jobs} ${copy.jobs}` : copy.ready;

      const fade = clamp((t - FADE_FROM) / FADE);
      if (screen.current) screen.current.style.opacity = String(1 - fade);

      // Zoom at a steady pace: the page's scale grows geometrically from s to 1.
      const z = easeInOut(clamp((t - ZOOM_FROM) / ZOOM));
      const c = s * Math.pow(1 / s, z);
      const k = c / s;
      const travelled = (c - s) / (1 - s);
      const left = x0 * (1 - travelled);
      const top = y0 * (1 - travelled);
      site.style.transform = `translate(${left}px, ${top}px) scale(${c})`;
      if (world.current) world.current.style.transform = `translate(${left - x0 * k}px, ${top - y0 * k}px) scale(${k})`;
      if (extras.current) extras.current.style.opacity = String(1 - Math.pow(z, 3));

      if (t >= ZOOM_FROM + ZOOM) finish();
      else raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    addEventListener("keydown", finish);
    addEventListener("pointerdown", finish);
    addEventListener("wheel", finish, { passive: true });
    addEventListener("touchstart", finish, { passive: true });
    return finish;
  }, [copy, projects, jobs]);

  return (
    <div className="intro-scene" aria-hidden>
      <div ref={world} className="intro-world">
        <div className="intro-hole" />
        <div ref={extras}>
          <div className="intro-glow" />
          <div className="intro-desk" />
          <div className="intro-lamp" />
          <div className="intro-neck" />
          <div className="intro-base" />
          <div className="intro-keys">
            {Array.from({ length: 56 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <div className="intro-mouse" />
          <div className="intro-mug">CG</div>
          <div className="intro-vignette" />
        </div>
        <div className="intro-bezel" />
        <div ref={screen} className="intro-screen">
          <span className="label">{copy.label}</span>
          <div ref={ascii} className="intro-ascii" />
          <div className="bar">
            <i ref={bar} />
          </div>
          <span ref={status} className="status">
            {copy.loading}
          </span>
          <span ref={count} className="count">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
