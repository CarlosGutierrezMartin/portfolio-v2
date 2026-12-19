import { z } from "zod";
import { prototypeKeys } from "./prototypes";

// "2026" or "2026-04". YAML reads a bare year as a number, so it is turned back into text first.
const yearMonth = z.preprocess(
  (value) => (typeof value === "number" ? String(value) : value),
  z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, "Use YYYY or YYYY-MM"),
);

const image = z.object({ src: z.string().startsWith("/"), alt: z.string().min(1), width: z.number().int(), height: z.number().int() });

// A scale for a meter. Ticks default to both ends.
const scale = z.object({ min: z.number(), max: z.number(), ticks: z.array(z.number()).optional() });
const interval = z.tuple([z.number(), z.number()]);

// Either a number on a real scale (with its 95 % interval) or a plain fact when there is nothing to measure.
const measure = z
  .object({
    label: z.string().optional(),
    value: z.number().optional(),
    digits: z.number().int().min(0).max(4).default(2),
    text: z.string().optional(),
    context: z.string().min(1),
    scale: scale.optional(),
    ci: interval.optional(),
    note: z.string().optional(),
    // Shown in the "Banco de pruebas" panel at the top of the home page.
    hero: z.boolean().default(false),
  })
  .refine((m) => m.value !== undefined || m.text, "Set value or text");

const tile = z
  .object({
    label: z.string().min(1),
    value: z.number().optional(),
    digits: z.number().int().min(0).max(4).default(3),
    text: z.string().optional(),
    detail: z.string().optional(),
    scale: scale.optional(),
    ci: interval.optional(),
  })
  .refine((t) => t.value !== undefined || t.text, "Set value or text");

const bench = z.object({
  note: z.string().min(1),
  tiles: z.array(tile).min(1),
  compare: z
    .object({
      title: z.string().min(1),
      columns: z.array(z.string()).min(2),
      rows: z.array(z.array(z.string())).min(1),
      source: z.object({ label: z.string(), url: z.url() }),
    })
    .optional(),
  headroom: z
    .object({
      title: z.string().min(1),
      text: z.string().min(1),
      scale,
      value: z.number(),
      valueLabel: z.string(),
      target: z.number(),
      targetLabel: z.string(),
    })
    .optional(),
});

const base = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  // Lower numbers come first in lists.
  order: z.number().int().default(100),
  // Drafts are visible in development and hidden in production builds.
  draft: z.boolean().default(false),
});

export const projectSchema = base.extend({
  year: z.number().int().min(2000).max(2100),
  role: z.string().min(1),
  category: z.enum(["data", "ai", "product", "design", "motion"]),
  tags: z.array(z.string()).default([]),
  // Featured projects get a full case study; the rest are small gallery cards.
  featured: z.boolean().default(false),
  status: z.enum(["shipped", "in-progress"]).default("shipped"),
  // Placeholder content that still has to be replaced with the real project.
  mock: z.boolean().default(false),
  impact: z.string().optional(),
  prototype: z.enum(prototypeKeys).optional(),
  // A local file for mocks; Mux once the real videos are uploaded.
  video: z
    .object({ src: z.string().optional(), poster: z.string().optional(), muxPlaybackId: z.string().optional() })
    .refine((video) => video.src || video.muxPlaybackId, "Set src or muxPlaybackId")
    .optional(),
  demo: z.url().optional(),
  links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  // Two or three words above the title in lists ("IA · Visión").
  kicker: z.string().optional(),
  // A real screenshot or figure of the project, shown in its panel.
  cover: image.optional(),
  // Without a cover, the panel shows this short line in large type instead.
  glance: z.string().optional(),
  // The one figure (or fact) that sums the project up in lists.
  measure: measure.optional(),
  // The test bench on the case page: figures, comparison and where the headroom is.
  bench: bench.optional(),
});

export const experienceSchema = base.extend({
  company: z.string().min(1),
  role: z.string().min(1),
  client: z.string().optional(),
  location: z.string().min(1),
  start: yearMonth,
  end: yearMonth.nullable().default(null),
  tags: z.array(z.string()).default([]),
});

export const educationSchema = base.extend({
  institution: z.string().min(1),
  degree: z.string().min(1),
  location: z.string().min(1),
  start: yearMonth,
  end: yearMonth.nullable().default(null),
});

export const collections = {
  projects: projectSchema,
  experience: experienceSchema,
  education: educationSchema,
};

export type CollectionName = keyof typeof collections;
export type CollectionData<C extends CollectionName> = z.output<(typeof collections)[C]>;
