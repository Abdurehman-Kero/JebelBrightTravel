import { fmt } from "./format";

export type TimeLabels = { justNow: string; agoMin: string; agoHour: string; agoDay: string; min: string; hour: string; day: string };

const HOUR = 60;
const DAY = 24 * HOUR;

/** "5 min ago", "3 h ago", "2 d ago". */
export function ago(minutes: number, l: TimeLabels): string {
  if (minutes < 1) return l.justNow;
  if (minutes < HOUR) return fmt(l.agoMin, { n: minutes });
  if (minutes < DAY) return fmt(l.agoHour, { n: Math.floor(minutes / HOUR) });
  return fmt(l.agoDay, { n: Math.floor(minutes / DAY) });
}

/** "34 min", "2 h", "3 d": a length of time, for waiting timers. */
export function duration(minutes: number, l: TimeLabels): string {
  if (minutes < HOUR) return fmt(l.min, { n: Math.max(0, minutes) });
  if (minutes < DAY) return fmt(l.hour, { n: Math.floor(minutes / HOUR) });
  return fmt(l.day, { n: Math.floor(minutes / DAY) });
}
