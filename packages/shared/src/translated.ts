import { z } from 'zod';
import { languages, type Language } from './vocabulary.js';

/**
 * Text that exists in several languages, as stored in the database (Json columns): English is required and is the
 * fallback; the other five languages are filled in as they are written and reviewed.
 */
export type TranslatedText = { en: string } & Partial<Record<Exclude<Language, 'en'>, string>>;

export const translatedTextSchema = z
  .object({
    en: z.string().trim().min(1, 'English text is required'),
    om: z.string().optional(),
    am: z.string().optional(),
    ar: z.string().optional(),
    so: z.string().optional(),
    ti: z.string().optional(),
  })
  .strict();

/** The text in the visitor's language, or English when that language has none yet. */
export function pickText(text: TranslatedText, language: Language): string {
  const own = text[language];
  return own !== undefined && own.trim() !== '' ? own : text.en;
}

/** Languages that still have no text (for the "needs translating" list in the portal). */
export function missingLanguages(text: TranslatedText): Language[] {
  return languages.filter((language) => language !== 'en' && !(text[language] ?? '').trim());
}
