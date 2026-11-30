import type { Locale } from "@/i18n/config";
import { formatNumber } from "@/i18n/format";
import type { Texts } from "@/components/website/types";

/** Whole santim as birr for the screen: "18,500" or "1,234.50" (digits are always 0-9). The currency is added by `<Birr>`. */
export function formatSantim(santim: number, locale: Locale): string {
  const sign = santim < 0 ? "-" : "";
  const abs = Math.abs(santim);
  const rest = abs % 100;
  return `${sign}${formatNumber(Math.floor(abs / 100), locale)}${rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`}`;
}

/** A text kept in the website languages, in the person's own language, or in English where it has none. */
export function textIn(text: Texts | null | undefined, locale: Locale): string {
  if (!text) return "";
  const own = text[locale as keyof Texts];
  return typeof own === "string" && own.trim() !== "" ? own : text.en;
}

/** The day part of a timestamp: "2026-11-29T15:50:31.000Z" gives "2026-11-29". */
export const dayOf = (timestamp: string): string => timestamp.slice(0, 10);

/** Part of a whole as a share of 100 for a progress bar, never above 100. */
export const percent = (part: number, whole: number): number => (whole <= 0 ? 0 : Math.min(100, Math.round((part / whole) * 100)));

/** Whole minutes since a timestamp (never negative), for "updated 5 minutes ago" on a page drawn on the server. */
export const minutesSinceIso = (timestamp: string): number => Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 60_000));
