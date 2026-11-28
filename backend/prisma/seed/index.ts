import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { seedReferenceData } from './reference.js';
import { seedSampleData } from './sample.js';

export type SeedOptions = {
  /** Also create the invented development data (staff, packages, customers, bookings). Never in production. */
  sample: boolean;
};

export type SeedResult = { sample: false } | { sample: true; bookings: number; enquiries: number };

/** Safe to run again: everything is created once and left alone afterwards. */
export async function runSeed(prisma: PrismaClient, options: SeedOptions): Promise<SeedResult> {
  await seedReferenceData(prisma);
  if (!options.sample) return { sample: false };
  return { sample: true, ...(await seedSampleData(prisma)) };
}
