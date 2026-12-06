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
import { SUPER_ADMIN_EMAIL } from './seed/sample-data.js';
import { DEVELOPMENT_STAFF_PASSWORD, isLocalDatabase } from './seed/sample.js';
import { seedTours } from './seed/tours.js';

const connectionString = process.env.DATABASE_URL ?? DEVELOPMENT_DATABASE_URL;
const production = process.env.NODE_ENV === 'production';
const sample = !production && !process.argv.includes('--reference-only');
const pictures = sample && !process.argv.includes('--no-pictures');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  const result = await runSeed(prisma, { sample });
  const content = pictures ? (await seedSampleContent(prisma)) + (await seedTours(prisma)) : 0;
  console.log(result.sample ? `Seeded reference data and sample data (${result.bookings} new bookings, ${result.enquiries} new enquiries).` : 'Seeded reference data.');
  if (content > 0) console.log(`Seeded ${content} items of sample website content (gallery photos, videos, stories, announcements, tours) and their pictures.`);
  const files = pictures ? await seedSampleDocumentFiles(prisma) : 0;
  if (files > 0) console.log(`Wrote ${files} sample document files (one-page PDFs marked SAMPLE) to the private documents folder.`);
  if (result.sample) {
    console.log(`Sample staff sign in with their @example.test email and the password "${DEVELOPMENT_STAFF_PASSWORD}" (development only).`);
    console.log(isLocalDatabase(connectionString) ? `The super admin signs in with ${SUPER_ADMIN_EMAIL} and the development password in prisma/seed/sample-data.ts.` : `This database is online: the super admin ${SUPER_ADMIN_EMAIL} has no password yet. Make it with: npm run staff -- reset-password`);
  }
} finally {
  await prisma.$disconnect();
}
