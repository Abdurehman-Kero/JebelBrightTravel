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
    // These tests hash passwords and go through real sign-ins, which can take several seconds on a busy machine: the default of
    // 5 seconds made one of them fail now and then although nothing was wrong.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
