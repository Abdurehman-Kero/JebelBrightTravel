import type { Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { getPageTexts } from "./content";
import { applyPageTexts } from "./page-texts";

/** The dictionary of the current page's language with the texts staff wrote applied: for the pages that show them (home, About, legal). */
export async function getPageDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const [{ locale, t }, texts] = await Promise.all([getDictionary(), getPageTexts()]);
  return { locale, t: applyPageTexts(t, texts, locale) };
}
