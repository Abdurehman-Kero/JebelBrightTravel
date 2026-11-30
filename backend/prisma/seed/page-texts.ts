import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isPageTextKey, type TranslatedText } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';

// The texts of the public website that staff edit in Website > Page texts (the home page's About, "why us" and "how it works", and the
// About page), copied once from the website's dictionaries into `page-texts.json` (English, Afaan Oromoo, Amharic, Arabic, Somali and
// Tigrinya) so that the Staff Portal starts with what the website already says. Non-English texts are AI drafts until native speakers
// review them (decision Q2). Reference data: production gets them too. Only a text that has no row yet is created, so it never
// overwrites what people edited. The legal pages have no starting text: the owner provides it (the website says "being prepared").

/** Returns how many texts it created. */
export async function seedPageTexts(prisma: PrismaClient): Promise<number> {
  const texts = JSON.parse(await readFile(resolve(import.meta.dirname, 'page-texts.json'), 'utf8')) as Record<string, TranslatedText>;
  for (const [key, value] of Object.entries(texts)) if (!isPageTextKey(key) || !value.en) throw new Error(`page-texts.json: "${key}" is not an editable text or has no English wording`);
  const created = await prisma.siteText.createMany({ data: Object.entries(texts).map(([key, value]) => ({ key, value: value as object })), skipDuplicates: true });
  return created.count;
}
