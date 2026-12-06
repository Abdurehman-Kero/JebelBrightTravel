// `npm run content:tours -w backend`: puts the 14 domestic tour packages into the database in DATABASE_URL and their photos into
// the storage the API reads (the same STORAGE_* / S3_* variables as the API). Safe to run again: see seed/tours.ts.
import 'dotenv/config';
import { resolve } from 'node:path';
import { LocalDisk, S3Disk } from '@nestjs/storage';
import { PrismaPg } from '@prisma/adapter-pg';
import { DEVELOPMENT_DATABASE_URL } from '../src/config/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { importDomesticTours } from './seed/tours.js';

const connectionString = process.env.DATABASE_URL ?? DEVELOPMENT_DATABASE_URL;
const online = !['localhost', '127.0.0.1', '[::1]'].includes(new URL(connectionString).hostname);
const s3 = process.env.STORAGE_DRIVER === 's3';

// Photos saved on this computer for a database somewhere else would be broken pictures on the website.
if (online && !s3) {
  console.error('✖ This database is online, so the photos must go to its online storage: set STORAGE_DRIVER=s3 and the S3_* variables (docs/deploy-beta.md).');
  process.exit(1);
}

const disk = s3
  ? new S3Disk({ bucket: process.env.S3_BUCKET!, region: process.env.S3_REGION!, ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true } : {}) })
  : new LocalDisk({ root: resolve(process.env.STORAGE_ROOT ?? './storage', 'photos') });

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  const result = await importDomesticTours(prisma, disk, (line) => console.log(line));
  console.log(`Tour packages: ${result.created.length} added, ${result.updated.length} completed, ${result.kept.length} already complete and left alone.`);
  for (const name of result.created) console.log(`  added: ${name}`);
  for (const name of result.updated) console.log(`  completed: ${name}`);
  if (result.placesRemoved.length > 0) console.log(`Removed from "other places", now packages of their own: ${result.placesRemoved.join(', ')}.`);
  console.log('The website shows the change within a few minutes.');
} finally {
  await prisma.$disconnect();
}
