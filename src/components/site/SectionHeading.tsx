// The heading of a group of panels. On the home page it carries the number of its key on the
// keyboard, so 1–5 read the same at the bottom of the screen and next to each section.
export function SectionHeading({ id, title, keyNumber, aside }: { id?: string; title: string; keyNumber?: number; aside?: React.ReactNode }) {
  return (
    <div id={id} className="flex items-end justify-between gap-4 px-1 pt-16 pb-4 lg:pt-24 lg:pb-5">
      <div className="flex items-center gap-4">
        {keyNumber !== undefined && (
          <span aria-hidden className="keycap">
            {keyNumber}
          </span>
        )}
        <h2 className="font-display text-[clamp(30px,3.2vw,48px)] leading-none">{title}</h2>
      </div>
      {aside && <span className="eyebrow pb-1">{aside}</span>}
    </div>
  );
}
