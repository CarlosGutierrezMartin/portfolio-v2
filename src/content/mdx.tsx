import { evaluate } from "@mdx-js/mdx";
import Image from "next/image";
import * as runtime from "react/jsx-runtime";

type FigureProps = { src: string; alt: string; width: number; height: number; caption?: string; narrow?: boolean };

// An image from the project itself (a screenshot, a figure from a report), with its caption.
function Figure({ src, alt, width, height, caption, narrow }: FigureProps) {
  return (
    // narrow keeps tall figures from filling the whole window.
    <figure className="case-figure" data-narrow={narrow || undefined}>
      <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 1024px) 48rem, 100vw" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const components = { Figure };

// Renders an MDX body on the server. Custom components for case studies get added here.
export async function Mdx({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, { ...runtime, baseUrl: import.meta.url });
  return <Content components={components} />;
}
