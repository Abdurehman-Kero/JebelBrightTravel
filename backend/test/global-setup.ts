import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import pg from 'pg';
import { databaseUrlFor, testDatabaseUrl } from './test-database.js';

/** The Prisma command line, started with the same Node as the tests (no shell, so it works the same on every system). */
const prismaCli = createRequire(import.meta.url).resolve('prisma/build/index.js');

/**
 * Runs once before the API tests: makes sure the test database exists and is up to date with the migrations
 * (`prisma migrate deploy`, the same command production uses).
 */
export async function setup() {
  const url = new URL(testDatabaseUrl());
  const name = decodeURIComponent(url.pathname.slice(1));
  if (!name.endsWith('_test')) throw new Error(`Refusing to use "${name}" as the test database: its name must end with _test`);

  // CREATE DATABASE cannot take a parameter, so the name is checked first (letters, digits and underscores only).
  if (!/^[a-z0-9_]+$/.test(name)) throw new Error(`Unexpected test database name "${name}"`);
  const admin = new pg.Client({ connectionString: databaseUrlFor('postgres', url.toString()) });
  try {
    await admin.connect();
  } catch (error) {
    throw new Error(`Cannot reach PostgreSQL for the tests (${(error as Error).message}). Start it with: npm run db:up`);
  }
  try {
    const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (exists.rowCount === 0) await admin.query(`CREATE DATABASE ${name}`);
  } finally {
    await admin.end();
  }

  const migrate = spawnSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: url.toString() },
    stdio: 'pipe',
    encoding: 'utf8',
  });
  if (migrate.status !== 0) throw new Error(`prisma migrate deploy failed for the test database:\n${migrate.stdout}\n${migrate.stderr}`);
}
