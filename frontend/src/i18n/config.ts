// Languages of the public website. English is the default (decision D4).
export const locales = ["en", "om", "am", "ar", "so", "ti"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

// Saved when a visitor picks a language, so "/" reopens it next time (see proxy.ts).
export const LOCALE_COOKIE = "jb_lang";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

type LocaleInfo = {
  /** Short code shown in the language pill. */
  code: string;
  /** Name in its own script, shown in the language menu. */
  nativeName: string;
  dir: "ltr" | "rtl";
  /** BCP 47 tag for Intl formatting; digits are always 0-9 (decision Q4). */
  intl: string;
  /** Show the Ethiopian calendar date next to the Gregorian one (decision Q3). */
  ethiopianCalendar: boolean;
  /** Open Graph locale. */
  og: string;
};

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { code: "EN", nativeName: "English", dir: "ltr", intl: "en-GB", ethiopianCalendar: false, og: "en_US" },
  om: { code: "OM", nativeName: "Afaan Oromoo", dir: "ltr", intl: "om-ET", ethiopianCalendar: true, og: "om_ET" },
  am: { code: "AM", nativeName: "አማርኛ", dir: "ltr", intl: "am-ET", ethiopianCalendar: true, og: "am_ET" },
  ar: { code: "AR", nativeName: "العربية", dir: "rtl", intl: "ar-u-nu-latn", ethiopianCalendar: false, og: "ar_AR" },
  so: { code: "SO", nativeName: "Soomaali", dir: "ltr", intl: "so-ET", ethiopianCalendar: false, og: "so_SO" },
  ti: { code: "TI", nativeName: "ትግርኛ", dir: "ltr", intl: "ti-ET", ethiopianCalendar: true, og: "ti_ET" },
};
