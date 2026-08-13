import { createDb } from './create-db';
import { envConfigs } from '@/config';

/**
 * Lazy singleton. The Neon HTTP driver is built on `fetch` and holds no
 * socket, so caching it across requests is safe on Vercel — the workerd rule
 * about not reusing TCP sockets between requests, which the previous
 * Cloudflare build had to work around, does not apply to a fetch-based client.
 *
 * Lazy rather than module-level so that importing anything in this tree does
 * not require DATABASE_URL. Ninety-seven of the hundred pages never touch the
 * database, and they should render on a machine that has no credentials for it.
 */
let dbInstance: ReturnType<typeof createDb> | null = null;

export function db() {
  if (dbInstance) return dbInstance;

  dbInstance = createDb({
    database_provider: envConfigs.database_provider,
    database_url: envConfigs.database_url,
    database_auth_token: envConfigs.database_auth_token || undefined,
    db_schema: envConfigs.db_schema,
    db_singleton_enabled: envConfigs.db_singleton_enabled,
    db_max_connections: envConfigs.db_max_connections,
  });

  return dbInstance;
}

export type { DbConfig } from './types';
export { createDb, closeDb } from './create-db';
