"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { PrototypeKey } from "@/content/prototypes";
import type { Locale } from "@/i18n/config";

export type PrototypeProps = { locale: Locale };

const loading = () => <div className="h-80 animate-pulse rounded-panel bg-raised/40" />;

// Each prototype is its own chunk: it only downloads when its window opens.
const registry: Record<PrototypeKey, ComponentType<PrototypeProps>> = {
  glaucoseg: dynamic(() => import("./GlaucoSeg"), { loading }),
  referer: dynamic(() => import("./Referer"), { loading }),
};

export function Prototype({ name, locale }: { name: PrototypeKey; locale: Locale }) {
  const Component = registry[name];
  return (
    // data-prototype keeps the global keyboard shortcuts out of the way while someone uses the demo.
    <div data-prototype className="overflow-hidden rounded-panel bg-surface">
      <Component locale={locale} />
    </div>
  );
}
