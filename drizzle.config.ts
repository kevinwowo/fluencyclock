import { defineConfig } from 'drizzle-kit';
import { loadEnvFiles } from './src/lib/env';

loadEnvFiles();

// PostgreSQL only — Neon in production, a Neon branch in development.
// See src/core/db/create-db.ts and docs/DECISIONS.md D-012.
export default defineConfig({
  schema: './src/config/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
