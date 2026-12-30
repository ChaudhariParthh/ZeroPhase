import { defineConfig } from 'drizzle-kit';
import { loadEnvFile } from 'node:process';

// Next.js loads `.env.local`; drizzle-kit does not by default.
try {
  loadEnvFile('.env.local');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

export default defineConfig({
  schema: './src/server/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    // Migrations MUST use the direct unpooled Neon connection string (DATABASE.md §7.1).
    url: process.env.DATABASE_URL_UNPOOLED ?? '',
  },
  strict: true,
  verbose: true,
});
