import type { TranslatedText } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';

// The levels of Umrah the agency sells (docs/plan/03-website.md: Economy, Standard, Ramadan): the packages every Umrah departure belongs
// to, with the names the website already used, in all six languages (AI drafts for the non-English ones until native speakers review
// them). They are reference data: production has them too, and the CEO and staff rename, add or hide levels in the Staff Portal
// (Website > Umrah levels). They are created once, in a new database; what people edited is never overwritten and what they deleted never comes back.
// (The only exception: the development sample packages, whose title ends with "(sample)", get these names so the sample website
// looks like the real one.)

const levels: { slug: string; title: TranslatedText }[] = [
  { slug: 'umrah-economy', title: { en: 'Economy Umrah', om: 'Umraa Ikonoomii', am: 'ኢኮኖሚ ዑምራ', ar: 'عمرة اقتصادية', so: 'Cumrad dhaqaale', ti: 'ቁጠባዊ ዑምራ' } },
  { slug: 'umrah-standard', title: { en: 'Standard Umrah', om: 'Umraa Idilee', am: 'መደበኛ ዑምራ', ar: 'عمرة قياسية', so: 'Cumrad caadi ah', ti: 'ስሩዕ ዑምራ' } },
  { slug: 'umrah-ramadan', title: { en: 'Ramadan Umrah', om: 'Umraa Ramadaanaa', am: 'የረመዳን ዑምራ', ar: 'عمرة رمضان', so: 'Cumrada Ramadaanka', ti: 'ዑምራ ረመዳን' } },
];

/**
 * Returns how many levels it created. They are only created when there is no Umrah level at all (a new database): a level staff
 * renamed stays as it is and one they deleted never comes back.
 */
export async function seedUmrahLevels(prisma: PrismaClient): Promise<number> {
  if ((await prisma.package.count({ where: { serviceKey: 'umrah' } })) === 0) {
    for (const [position, level] of levels.entries()) {
      await prisma.package.create({ data: { serviceKey: 'umrah', slug: level.slug, title: level.title, summary: level.title, status: 'published', publishedAt: new Date(), position } });
    }
    return levels.length;
  }
  // Sample packages made before the levels existed (their title ends with "(sample)") get the real names, in development databases.
  for (const [position, level] of levels.entries()) {
    const existing = await prisma.package.findUnique({ where: { slug: level.slug } });
    if (existing && ((existing.title as { en?: string }).en ?? '').endsWith('(sample)')) {
      await prisma.package.update({ where: { id: existing.id }, data: { title: level.title, summary: level.title, position } });
    }
  }
  return 0;
}
