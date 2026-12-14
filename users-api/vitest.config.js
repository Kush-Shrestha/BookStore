import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    // Files share one test database, so run them one after another.
    fileParallelism: false,
    // Test-only values. config/env.js refuses to start without these.
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      DATABASE_URL: 'postgres://users:users@127.0.0.1:5432/users_api_test',
    },
  },
});
