import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LocalDisk } from '@nestjs/storage';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import type { PrismaService } from '../../src/database/prisma.service.js';
import { MediaService } from '../../src/modules/website/media.service.js';
import { loadDictionaries, translated } from './content.js';

// SAMPLE tours for development: the three trips the public website used to carry inside its own code (Harar, the Bale Mountains and
// the Sof Omar Caves, with their photos and their texts in every language), now rows of `packages` (service "tour") fed by the Staff
// Portal's Website > Tours, like in production. Never seeded in production (the CEO and staff add the real tours with their own
// photos). It runs once: when there are tours already it does nothing, so it never overwrites what people edited.

const frontend = resolve(import.meta.dirname, '..', '..', '..', 'frontend', 'src');

const tours: { id: 'harar' | 'bale' | 'sofOmar'; file: string; days: number; focus: [number, number] }[] = [
  { id: 'harar', file: 'tours/harar.jpg', days: 2, focus: [50, 40] },
  { id: 'bale', file: 'tours/bale.jpg', days: 3, focus: [50, 45] },
  { id: 'sofOmar', file: 'tours/sof-omar.jpg', days: 2, focus: [50, 50] },
];

/** Returns how many tours it created (0 when there were already some). */
export async function seedSampleTours(prisma: PrismaClient, options: { storageRoot?: string } = {}): Promise<number> {
  if ((await prisma.package.count({ where: { serviceKey: 'tour' } })) > 0) return 0;
  const dictionaries = await loadDictionaries();
  const disk = new LocalDisk({ root: resolve(options.storageRoot ?? process.env.STORAGE_ROOT ?? './storage', 'photos') });
  const media = new MediaService(prisma as unknown as PrismaService, disk);
  for (const [position, tour] of tours.entries()) {
    const photo = await media.save(await readFile(resolve(frontend, 'assets', tour.file)));
    await prisma.package.create({
      data: {
        serviceKey: 'tour',
        slug: `tour-${tour.id.toLowerCase()}`,
        title: translated(dictionaries, (d) => d.tours?.items?.[tour.id]?.title) as object,
        summary: translated(dictionaries, (d) => d.tours?.items?.[tour.id]?.text) as object,
        lengthDays: tour.days,
        focusX: tour.focus[0],
        focusY: tour.focus[1],
        status: 'published',
        publishedAt: new Date(),
        position,
        media: { create: { mediaId: photo.id, position: 0 } },
      },
    });
  }
  return tours.length;
}
