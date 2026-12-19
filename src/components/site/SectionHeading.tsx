// The small line that names a group of panels. It sits in the gap, not in a panel.
export function SectionHeading({ id, title, aside }: { id?: string; title: string; aside?: React.ReactNode }) {
  return (
    <div id={id} className="flex items-baseline justify-between px-1 pt-10 pb-1 lg:pt-14">
      <h2 className="eyebrow text-fg">{title}</h2>
      {aside && <span className="eyebrow">{aside}</span>}
    </div>
  );
}
