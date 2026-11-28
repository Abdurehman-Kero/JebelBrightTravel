import { defineConfig } from 'vitest/config';

// An explicit config keeps Vitest from searching parent folders for one.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
});
