// Orange contour lines, like a topographic map: the portfolio's one decoration. Drawn once on the
// server from a fixed formula, so every visit sees the same map.
type Props = { width?: number; height?: number; rings?: number; cx?: number; cy?: number; seed?: number; className?: string };

export function Waves({ width = 1200, height = 420, rings = 16, cx = 0.72, cy = 0.62, seed = 0, className }: Props) {
  const paths = Array.from({ length: rings }, (_, i) => {
    const r = 26 + i * 34;
    const points = Array.from({ length: 121 }, (_, a) => {
      const t = (a / 120) * Math.PI * 2;
      const wobble = 1 + 0.2 * Math.sin(3 * t + i * 0.3 + seed) + 0.1 * Math.sin(5 * t - i * 0.45 + seed) + 0.05 * Math.sin(8 * t + i);
      const x = width * cx + r * wobble * 1.55 * Math.cos(t);
      const y = height * cy + r * wobble * 0.78 * Math.sin(t);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
  return (
    <svg
      aria-hidden
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="var(--signal)"
      strokeOpacity={0.3}
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
