import type { PrismaService } from '../src/database/prisma.service.js';

/** Deletes every row of every table (not the migration history). Refuses to touch any database that is not a test database. */
export async function emptyDatabase(prisma: PrismaService): Promise<void> {
  const [current] = await prisma.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`;
  if (!current?.name.endsWith('_test')) {
    throw new Error(`Refusing to empty "${current?.name}": only databases whose name ends with _test may be emptied`);
  }
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length > 0) {
    // The names come from the database catalog itself, so quoting them is enough.
    await prisma.$executeRawUnsafe(`TRUNCATE ${tables.map((table) => `"${table.tablename}"`).join(', ')} RESTART IDENTITY CASCADE`);
  }
}
