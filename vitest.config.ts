import path from 'node:path';
import { loadEnvFile } from 'node:process';
import { defineConfig } from 'vitest/config';

// Load local DB URLs for real-Postgres integration tests when present.
// Tests auto-skip when DATABASE_URL_UNPOOLED is unset (e.g. CI without secrets).
try {
  loadEnvFile('.env.local');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'server-only': path.resolve(__dirname, 'tests/unit/mocks/server-only.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'tests/e2e/**'],
    clearMocks: true,
    restoreMocks: true,
    // Remote Neon test DB latency: allow multi-statement integration tests to finish.
    testTimeout: 30_000,
  },
});
