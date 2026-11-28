// `npm run db:seed` (prisma db seed). Reference data always; invented sample data for development only.
//   npm run db:seed                      reference data + sample data (development)
//   npm run db:seed -- --reference-only  reference data only
// Production (NODE_ENV=production) never gets sample data, whatever the flags say.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { DEVELOPMENT_DATABASE_URL } from '../src/config/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { runSeed } from './seed/index.js';

const connectionString = process.env.DATABASE_URL ?? DEVELOPMENT_DATABASE_URL;
const production = process.env.NODE_ENV === 'production';
const sample = !production && !process.argv.includes('--reference-only');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  const result = await runSeed(prisma, { sample });
  console.log(result.sample ? `Seeded reference data and sample data (${result.bookings} new bookings, ${result.enquiries} new enquiries).` : 'Seeded reference data.');
} finally {
  await prisma.$disconnect();
}
