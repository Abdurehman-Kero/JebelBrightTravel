import { localeInfo, type Locale } from "./config";

/** Fills `{name}` placeholders: fmt("{n} seats left", { n: 8 }) -> "8 seats left". */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

const utc = { timeZone: "UTC" } as const;

// Dates are fixed ISO strings (no "now"), so formatting is deterministic and prerenders statically.
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(localeInfo[locale].intl, {
    ...utc,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Hijri month and year, for Umrah and Hajj departures (decision Q3). */
export function formatHijriMonth(iso: string, locale: Locale): string {
  const tag = `${localeInfo[locale].intl.split("-u-")[0]}-u-ca-islamic-umalqura-nu-latn`;
  return new Intl.DateTimeFormat(tag, { ...utc, month: "long", year: "numeric" }).format(new Date(iso));
}

/** Ethiopian calendar date, only for locales that use it (decision Q3). */
export function formatEthiopianDate(iso: string, locale: Locale): string | null {
  if (!localeInfo[locale].ethiopianCalendar) return null;
  const tag = `${localeInfo[locale].intl}-u-ca-ethiopic-nu-latn`;
  return new Intl.DateTimeFormat(tag, { ...utc, day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}
