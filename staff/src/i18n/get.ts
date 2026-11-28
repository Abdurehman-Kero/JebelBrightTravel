import { cache } from "react";
import { cookies } from "next/headers";
import { defaultLocale, hasLocale, LOCALE_COOKIE, type Locale } from "./config";
import { am } from "./dictionaries/am";
import { ar } from "./dictionaries/ar";
import { en, type Dictionary } from "./dictionaries/en";
import { om } from "./dictionaries/om";

const dictionaries: Record<Locale, Dictionary> = { en, om, am, ar };

/** The interface language of this request, from the cookie set by the language pill. */
export const getLocale = cache(async (): Promise<Locale> => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value && hasLocale(value) ? value : defaultLocale;
});

export async function getDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}
