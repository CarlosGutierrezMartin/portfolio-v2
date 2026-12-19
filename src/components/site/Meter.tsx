import type { Locale } from "@/i18n/config";
import { formatTick, percentOn } from "@/lib/format";

type Props = { min: number; max: number; value: number; ci?: [number, number]; ticks?: number[]; locale: Locale };

// A figure on its real scale: an AUC goes from 0.5 (chance) to 1, so the bar starts at 0.5.
// The orange band is the 95 % confidence interval and the orange mark the value itself.
export function Meter({ min, max, value, ci, ticks = [min, max], locale }: Props) {
  const at = (x: number) => percentOn(x, min, max);
  return (
    <div className="meter" aria-hidden>
      <div className="meter-track" />
      <div className="meter-fill" style={{ width: at(value) }} />
      {ci && <div className="meter-ci" style={{ left: at(ci[0]), width: `calc(${at(ci[1])} - ${at(ci[0])})` }} />}
      <div className="meter-mark" style={{ left: at(value) }} />
      {ticks.map((tick) => (
        <span key={tick} className="meter-tick" style={{ left: at(tick) }}>
          {formatTick(tick, locale)}
        </span>
      ))}
    </div>
  );
}
