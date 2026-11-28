// Languages of the Staff Portal (docs/plan/04-staff-portal.md): English, Afaan Oromoo, Amharic and Arabic (right to left).
// The choice is kept in a cookie for now; once staff accounts exist it is saved in the staff member's profile.
export const locales = ["en", "om", "am", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "jb_staff_lang";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

type LocaleInfo = {
  /** Short code shown in the language pill. */
  code: string;
  /** Name in its own script, shown in the language menu. */
  nativeName: string;
  dir: "ltr" | "rtl";
};

// (Numbers and dates are written by i18n/format.ts from fixed tables, not by `Intl`, so there is no locale tag here.)
export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { code: "EN", nativeName: "English", dir: "ltr" },
  om: { code: "OM", nativeName: "Afaan Oromoo", dir: "ltr" },
  am: { code: "AM", nativeName: "አማርኛ", dir: "ltr" },
  ar: { code: "AR", nativeName: "العربية", dir: "rtl" },
};

/** Languages customers can use (the website has six), by their own names: shown as data, never translated. */
export const customerLanguageNames = {
  en: "English",
  om: "Afaan Oromoo",
  am: "አማርኛ",
  ar: "العربية",
  so: "Soomaali",
  ti: "ትግርኛ",
} as const;
