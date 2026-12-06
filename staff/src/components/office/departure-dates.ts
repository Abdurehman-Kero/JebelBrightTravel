import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";

/** "12 Jan 2027 – 26 Jan 2027 · 14 days"; only the first date when no return is written down. */
export function departureDates(departure: { date: string; returnDate: string | null }, d: Dictionary["office"]["departures"], locale: Locale): string {
  if (!departure.returnDate) return formatDate(departure.date, locale);
  const days = Math.round((Date.parse(departure.returnDate) - Date.parse(departure.date)) / 86_400_000);
  return `${formatDate(departure.date, locale)} – ${formatDate(departure.returnDate, locale)} · ${fmt(d.days, { n: days })}`;
}
