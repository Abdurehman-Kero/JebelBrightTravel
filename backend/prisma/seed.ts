// `npm run db:seed` (prisma db seed). Reference data always; invented sample data for development only.
//   npm run db:seed                      reference data + sample data (development)
//   npm run db:seed -- --reference-only  reference data only
//   npm run db:seed -- --no-pictures     sample staff and bookings, but no sample pictures or document files (a server with no disk, for example a free beta)
// Production (NODE_ENV=production) never gets sample data, whatever the flags say.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { DEVELOPMENT_DATABASE_URL } from '../src/config/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { seedSampleContent } from './seed/content.js';
import { runSeed } from './seed/index.js';
import { seedSampleDocumentFiles } from './seed/sample-documents.js';
import { DEVELOPMENT_STAFF_PASSWORD } from './seed/sample.js';
import { seedSampleTours } from './seed/tours.js';

const connectionString = process.env.DATABASE_URL ?? DEVELOPMENT_DATABASE_URL;
const production = process.env.NODE_ENV === 'production';
const sample = !production && !process.argv.includes('--reference-only');
const pictures = sample && !process.argv.includes('--no-pictures');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  const result = await runSeed(prisma, { sample });
  const content = pictures ? (await seedSampleContent(prisma)) + (await seedSampleTours(prisma)) : 0;
  console.log(result.sample ? `Seeded reference data and sample data (${result.bookings} new bookings, ${result.enquiries} new enquiries).` : 'Seeded reference data.');
  if (content > 0) console.log(`Seeded ${content} items of sample website content (gallery photos, videos, stories, announcements, tours) and their pictures.`);
  const files = pictures ? await seedSampleDocumentFiles(prisma) : 0;
  if (files > 0) console.log(`Wrote ${files} sample document files (one-page PDFs marked SAMPLE) to the private documents folder.`);
  if (result.sample) console.log(`Sample staff sign in with their @example.test email and the password "${DEVELOPMENT_STAFF_PASSWORD}" (development only).`);
} finally {
  await prisma.$disconnect();
}
