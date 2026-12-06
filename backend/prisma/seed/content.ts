import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LocalDisk } from '@nestjs/storage';
import { languages, type Language, type ServiceKey, type TranslatedText } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import type { PrismaService } from '../../src/database/prisma.service.js';
import { MediaService } from '../../src/modules/website/media.service.js';

// SAMPLE website content for development: the photos, videos, traveler stories and announcement posters the public website
// used to carry inside its own code, now in the database (and the picture files in the storage folder), so the site looks
// the same but is fed by the Staff Portal's Website area, like in production. Texts come from the website's dictionaries, in
// every language they exist in. Never seeded in production (the CEO and staff add the real content). It runs once: when
// the gallery already has photos it does nothing, so it never overwrites what people edited.

const frontend = resolve(import.meta.dirname, '..', '..', '..', 'frontend', 'src');
/** Sample posters and video covers that only the seed uses (the website itself no longer carries them). */
const sampleMedia = resolve(import.meta.dirname, 'sample-media');

export type Dictionaries = Record<Language, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- the website's dictionary files, read as data

export async function loadDictionaries(): Promise<Dictionaries> {
  const entries = await Promise.all(
    languages.map(async (language) => {
      const module = (await import(pathToFileURL(resolve(frontend, 'i18n', 'dictionaries', `${language}.ts`)).href)) as Record<string, unknown>;
      return [language, module[language]] as const;
    }),
  );
  return Object.fromEntries(entries) as Dictionaries;
}

/** One text in every language that has it (English is required, the others are filled in where the dictionaries have them). */
export function translated(dictionaries: Dictionaries, read: (dictionary: any) => string | undefined): TranslatedText { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: Record<string, string> = { en: read(dictionaries.en) ?? '' };
  for (const language of languages) {
    const value = read(dictionaries[language]);
    if (language !== 'en' && typeof value === 'string' && value.trim() !== '') out[language] = value;
  }
  return out as TranslatedText;
}

const galleryPhotos: { id: string; file: string; category: 'umrah' | 'hajj' | 'tours' | 'hotels' | 'travelers' | 'team'; service: ServiceKey; focus: [number, number]; featured?: boolean }[] = [
  { id: 'umrahMakkah', file: 'hero/umrah-makkah.jpg', category: 'umrah', service: 'umrah', focus: [50, 25], featured: true },
  { id: 'madinahMosque', file: 'hero/visa-madinah.jpg', category: 'umrah', service: 'umrah', focus: [55, 40], featured: true },
  { id: 'harar', file: 'tours/harar.jpg', category: 'tours', service: 'tour', focus: [50, 50], featured: true },
  { id: 'pilgrim', file: 'campaign/pilgrim.jpg', category: 'travelers', service: 'umrah', focus: [50, 30], featured: true },
  { id: 'hotelsMakkah', file: 'hero/hotels-makkah.jpg', category: 'hotels', service: 'hotel', focus: [52, 18], featured: true },
  { id: 'hajjHaram', file: 'hero/hajj-haram.jpg', category: 'hajj', service: 'hajj', focus: [42, 30] },
  { id: 'minarets', file: 'hero/flights-madinah.jpg', category: 'umrah', service: 'umrah', focus: [50, 40] },
  { id: 'flagMadinah', file: 'about/flag-chair.jpg', category: 'umrah', service: 'umrah', focus: [50, 50] },
  { id: 'bale', file: 'tours/bale.jpg', category: 'tours', service: 'tour', focus: [50, 45] },
  { id: 'sofOmar', file: 'tours/sof-omar.jpg', category: 'tours', service: 'tour', focus: [50, 50] },
];

// Public YouTube videos of other channels, kept only so the design can be judged with real playback until the agency's own channel is ready.
const trips: { id: string; youtubeId: string; category: 'umrah' | 'hajj' | 'tours' | 'story'; duration: string }[] = [
  { id: 'umrahGroup', youtubeId: 'YiCrPaeUESg', category: 'umrah', duration: '3:13' },
  { id: 'madinah', youtubeId: 'Abb3gQoarRI', category: 'umrah', duration: '5:38' },
  { id: 'hajj', youtubeId: 'NE1w571UOQc', category: 'hajj', duration: '33:55' },
  { id: 'family', youtubeId: 'YfgiGdI0m88', category: 'story', duration: '12:20' },
  { id: 'harar', youtubeId: '8KmTcbzglHw', category: 'tours', duration: '35:20' },
];

const stories: { id: 'one' | 'two' | 'three'; youtubeId: string; duration: string; shape?: 'phone' }[] = [
  { id: 'one', youtubeId: 'e7si9qGlgDI', duration: '0:57', shape: 'phone' },
  { id: 'two', youtubeId: 'yVn382JrsnQ', duration: '2:20' },
  { id: 'three', youtubeId: '9VycEaQNCBA', duration: '4:22' },
];

const posters: { id: 'umrahDec' | 'umrahOct' | 'umrahAug' | 'family'; file: string }[] = [
  { id: 'umrahDec', file: 'announcements/umrah-dec.jpg' },
  { id: 'umrahOct', file: 'announcements/umrah-oct.jpg' },
  { id: 'umrahAug', file: 'announcements/umrah-aug.jpg' },
  { id: 'family', file: 'announcements/family-jun.jpg' },
];

/** Returns how many items it created (0 when the content was already there). */
export async function seedSampleContent(prisma: PrismaClient, options: { storageRoot?: string } = {}): Promise<number> {
  if ((await prisma.galleryItem.count()) > 0) return 0;

  const dictionaries = await loadDictionaries();
  const disk = new LocalDisk({ root: resolve(options.storageRoot ?? process.env.STORAGE_ROOT ?? './storage', 'photos') });
  const media = new MediaService(prisma as unknown as PrismaService, disk);
  const picture = async (file: string) => (await media.save(await readFile(resolve(frontend, 'assets', file)))).id;
  const poster = async (file: string) => (await media.save(await readFile(resolve(sampleMedia, file)))).id;
  const cover = async (youtubeId: string) => (await media.save(await readFile(resolve(sampleMedia, 'video-thumbs', `${youtubeId}.jpg`)))).id;

  let created = 0;
  for (const [position, photo] of galleryPhotos.entries()) {
    await prisma.galleryItem.create({
      data: {
        mediaId: await picture(photo.file),
        category: photo.category,
        serviceKey: photo.service,
        focusX: photo.focus[0],
        focusY: photo.focus[1],
        caption: translated(dictionaries, (d) => d.galleryPage?.items?.[photo.id]) as object,
        featured: photo.featured ?? false,
        position,
        published: true,
      },
    });
    created++;
  }

  for (const [position, trip] of trips.entries()) {
    await prisma.video.create({
      data: {
        provider: 'youtube',
        externalId: trip.youtubeId,
        url: `https://www.youtube.com/watch?v=${trip.youtubeId}`,
        category: trip.category,
        duration: trip.duration,
        title: translated(dictionaries, (d) => d.videos?.items?.[trip.id]) as object,
        coverId: await cover(trip.youtubeId),
        position,
        published: true,
      },
    });
    created++;
  }

  for (const [position, story] of stories.entries()) {
    await prisma.testimonial.create({
      data: {
        name: dictionaries.en.testimonials.items[story.id].name,
        text: translated(dictionaries, (d) => d.testimonials?.items?.[story.id]?.quote) as object,
        detail: translated(dictionaries, (d) => d.testimonials?.items?.[story.id]?.detail) as object,
        videoProvider: 'youtube',
        videoId: story.youtubeId,
        videoUrl: `https://www.youtube.com/watch?v=${story.youtubeId}`,
        videoShape: story.shape ?? 'wide',
        duration: story.duration,
        coverId: await cover(story.youtubeId),
        consentGiven: true,
        position,
        published: true,
      },
    });
    created++;
  }

  const now = Date.now();
  for (const item of posters) {
    await prisma.offer.create({
      data: {
        serviceKey: 'umrah',
        title: translated(dictionaries, (d) => d.announcements?.items?.[item.id]) as object,
        text: {},
        imageId: await poster(item.file),
        startsAt: new Date(now - 30 * 86_400_000),
        endsAt: new Date(now + 400 * 86_400_000),
        status: 'published',
      },
    });
    created++;
  }

  return created;
}
