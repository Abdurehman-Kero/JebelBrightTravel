import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { faqTopics, type FaqTopic, type TranslatedText } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';

// The questions and answers the public website carried in its own dictionaries (about 38, in English, Afaan Oromoo, Amharic,
// Arabic, Somali and Tigrinya), copied once into `faq.json` so that the Staff Portal starts with what the website already says and
// the CEO and staff edit it from there. Non-English texts are AI drafts until native speakers review them (decision Q2). They
// are part of the reference data: production gets them too. Created only when the table has no questions at all, so it never
// overwrites or brings back what people edited or deleted.

type FaqSeed = { topic: FaqTopic; question: TranslatedText; answer: TranslatedText };

/** Returns how many questions it created (0 when there were already some). */
export async function seedFaq(prisma: PrismaClient): Promise<number> {
  if ((await prisma.faq.count()) > 0) return 0;
  const items = JSON.parse(await readFile(resolve(import.meta.dirname, 'faq.json'), 'utf8')) as FaqSeed[];
  for (const item of items) if (!faqTopics.includes(item.topic) || !item.question.en || !item.answer.en) throw new Error(`faq.json: a question has no valid topic or no English text (${JSON.stringify(item).slice(0, 80)})`);
  await prisma.faq.createMany({
    data: items.map((item, position) => ({
      serviceKey: item.topic === 'general' ? null : item.topic,
      question: item.question as object,
      answer: item.answer as object,
      position,
      published: true,
    })),
  });
  return items.length;
}
