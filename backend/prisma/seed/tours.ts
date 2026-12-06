import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LocalDisk, type StorageDisk } from '@nestjs/storage';
import type { TourTheme, TranslatedText } from '@jebel/shared';
import { Prisma, type PrismaClient } from '../../src/generated/prisma/client.js';
import type { PrismaService } from '../../src/database/prisma.service.js';
import { MediaService } from '../../src/modules/website/media.service.js';
import { jsonOrNull, toTenths, type TranslatedLines } from '../../src/modules/website/tour-fields.js';

// The agency's 14 domestic tour packages (backend/content/domestic-tours/: their texts in six languages and their photos), put
// into the database once; from then on staff edit them in the Staff Portal (Website > Tours). Development gets them with the
// seed; production with `npm run content:tours -w backend` (docs/deploy-beta.md).
//
// A tour that already exists (found by its record name, or by the place in its title) is completed in place: same id, same
// bookings, and its own photo stays. A tour that already has its theme set was completed before (or by staff), so it is left
// alone: running this again changes nothing and never overwrites what people edited.

const folder = resolve(import.meta.dirname, '..', '..', 'content', 'domestic-tours');

type Package = {
  slug: string;
  match: string[];
  theme: TourTheme;
  days: number;
  nights: number;
  rating: number;
  featured: boolean;
  photo: string | null;
  focusX: number;
  focusY: number;
  photoCredit: string | null;
  title: TranslatedText;
  location: TranslatedText;
  category: TranslatedText;
  summary: TranslatedText;
  details: TranslatedText | null;
  includes: TranslatedLines;
  highlight: TranslatedText | null;
};

export type TourImport = { created: string[]; updated: string[]; kept: string[]; placesRemoved: string[] };

export async function importDomesticTours(prisma: PrismaClient, disk: StorageDisk, log: (line: string) => void = () => {}): Promise<TourImport> {
  const data = JSON.parse(await readFile(resolve(folder, 'tours.json'), 'utf8')) as { tours: Package[]; placesNowTours: string[] };
  const media = new MediaService(prisma as unknown as PrismaService, disk);
  const rows = await prisma.package.findMany({ where: { serviceKey: 'tour' }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { media: true } });
  const claimed = new Set<string>();
  const result: TourImport = { created: [], updated: [], kept: [], placesRemoved: [] };
  const english = (value: unknown) => ((value as { en?: string } | null)?.en ?? '').toLowerCase();

  for (const [position, tour] of data.tours.entries()) {
    const free = rows.filter((row) => !claimed.has(row.id));
    const found = free.find((row) => row.slug === tour.slug) ?? free.find((row) => tour.match.some((word) => english(row.title).includes(word)));
    if (found) claimed.add(found.id);
    if (found?.theme) {
      result.kept.push(tour.title.en);
      continue;
    }

    const bundled = tour.photo ? await media.save(await readFile(resolve(folder, 'photos', tour.photo))) : null;
    const ownPhoto = found?.media[0]?.mediaId;
    // The credit belongs to the bundled photo: a tour that keeps another photo of its own does not get it.
    const credit = !ownPhoto || ownPhoto === bundled?.id ? tour.photoCredit : null;
    if (ownPhoto && bundled && ownPhoto !== bundled.id) await media.removeIfUnused(bundled.id);

    const fields = {
      title: tour.title as Prisma.InputJsonObject,
      summary: tour.summary as Prisma.InputJsonObject,
      location: tour.location as Prisma.InputJsonObject,
      category: tour.category as Prisma.InputJsonObject,
      theme: tour.theme,
      lengthDays: tour.days,
      nights: tour.nights,
      ratingTenths: toTenths(tour.rating),
      details: jsonOrNull(tour.details),
      inclusions: tour.includes as unknown as Prisma.InputJsonObject,
      highlight: jsonOrNull(tour.highlight),
      photoCredit: credit,
      featured: tour.featured,
      position,
      status: 'published' as const,
    };

    if (found) {
      log(`  was: ${found.slug} "${(found.title as { en: string }).en}" - ${(found.summary as { en: string }).en}`);
      // A name the portal made up (it ends in random letters) is replaced by the readable one: no page used it yet.
      const rename = found.slug !== tour.slug && /-[0-9a-f]{6}$/.test(found.slug);
      await prisma.package.update({
        where: { id: found.id },
        data: {
          ...fields,
          ...(rename ? { slug: tour.slug } : {}),
          publishedAt: found.publishedAt ?? new Date(),
          ...(!ownPhoto && bundled ? { focusX: tour.focusX, focusY: tour.focusY, media: { create: { mediaId: bundled.id, position: 0 } } } : {}),
        },
      });
      result.updated.push(tour.title.en);
    } else {
      await prisma.package.create({
        data: {
          ...fields,
          serviceKey: 'tour',
          slug: tour.slug,
          focusX: tour.focusX,
          focusY: tour.focusY,
          publishedAt: new Date(),
          ...(bundled ? { media: { create: { mediaId: bundled.id, position: 0 } } } : {}),
        },
      });
      result.created.push(tour.title.en);
    }
  }

  // Tours of their own that are not among the 14 keep everything and follow them.
  if (result.created.length + result.updated.length > 0) {
    for (const [index, row] of rows.filter((row) => !claimed.has(row.id)).entries()) {
      await prisma.package.update({ where: { id: row.id }, data: { position: data.tours.length + index } });
    }
    // Places that now have a package of their own leave the "other places" list.
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'site' } });
    const places = Array.isArray(settings?.tourPlaces) ? (settings.tourPlaces as string[]) : [];
    const packaged = new Set(data.placesNowTours.map((place) => place.toLowerCase()));
    result.placesRemoved = places.filter((place) => packaged.has(place.toLowerCase()));
    if (result.placesRemoved.length > 0) await prisma.siteSettings.update({ where: { id: 'site' }, data: { tourPlaces: places.filter((place) => !packaged.has(place.toLowerCase())) } });
  }
  return result;
}

/** The development seed: the packages, when there is no tour yet. Returns how many it created. */
export async function seedTours(prisma: PrismaClient, options: { storageRoot?: string } = {}): Promise<number> {
  if ((await prisma.package.count({ where: { serviceKey: 'tour' } })) > 0) return 0;
  const disk = new LocalDisk({ root: resolve(options.storageRoot ?? process.env.STORAGE_ROOT ?? './storage', 'photos') });
  return (await importDomesticTours(prisma, disk)).created.length;
}
