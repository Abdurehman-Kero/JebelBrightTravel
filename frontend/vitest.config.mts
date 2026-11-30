import { defineConfig } from "vitest/config";

// An explicit config keeps Vitest from searching parent folders for one.
export default defineConfig({
  // Understands the "@/..." imports of tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: { include: ["src/**/*.test.ts"] },
});
