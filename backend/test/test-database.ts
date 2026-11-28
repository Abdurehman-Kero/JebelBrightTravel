// The database the API tests use: next to the development one (same server), but a different database, so tests can
// empty it freely. `npm run db:up` at the repo root starts the server.

const developmentUrl = 'postgresql://jebel:jebel_dev@127.0.0.1:5440/jebel_dev';

export const TEST_DATABASE_NAME = 'jebel_test';

/** Same server and credentials as DATABASE_URL (or the development default), with the database name replaced. */
export function databaseUrlFor(name: string, base: string = process.env.DATABASE_URL ?? developmentUrl): string {
  const url = new URL(base);
  url.pathname = `/${name}`;
  url.search = '';
  return url.toString();
}

/** TEST_DATABASE_URL when set (for example in CI), else the test database next to the development one. */
export const testDatabaseUrl = (): string => process.env.TEST_DATABASE_URL ?? databaseUrlFor(TEST_DATABASE_NAME);
