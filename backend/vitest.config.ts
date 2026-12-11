import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    exclude: ['dist/**', 'node_modules/**'],
    // PostgreSQL E2E files share one database (migrations + fixtures), so run files serially when it is configured.
    fileParallelism: !process.env.DATABASE_URL,
  },
});
