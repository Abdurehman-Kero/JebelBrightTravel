import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './test/test-database.js';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Creates the test database and applies the migrations once (needs `npm run db:up`).
    globalSetup: ['./test/global-setup.ts'],
    // The API is started with this database, and the tests that empty tables run one file at a time.
    env: { DATABASE_URL: testDatabaseUrl() },
    fileParallelism: false,
  },
});
