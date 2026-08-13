import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

import type { DbConfig } from './types';

/**
 * PostgreSQL over Neon's HTTP driver.
 *
 * The upstream boilerplate shipped four dialects behind a compatibility proxy
 * — SQLite/Turso, D1, PostgreSQL and MySQL. All of that is gone. A site with
 * two tables and three queries does not need dialect portability; it needs one
 * path that is obviously correct. See docs/DECISIONS.md D-012.
 *
 * HTTP rather than the WebSocket driver, because every query this site makes
 * is a single statement:
 *
 *   /go/$merchant     one insert
 *   /api/subscribe    one select, then one insert or one update
 *   /unsubscribe      one select, then one update
 *
 * The HTTP driver is one round trip per statement and holds no connection, so
 * a serverless function that runs for 40ms does not open and abandon a pool
 * socket. Its one real limitation is that it cannot do interactive
 * transactions — nothing here uses one, and if that changes the fix is to
 * switch this import to `drizzle-orm/neon-serverless`, not to reintroduce a
 * proxy.
 */
export function createDb(config: DbConfig) {
  const url = config.database_url;

  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Outbound clicks and signups cannot be written ' +
        'without it — see .env.production.example.'
    );
  }

  return drizzle({ client: neon(url) });
}

/**
 * No-op. Kept so call sites survive: the HTTP driver holds no connection to
 * drain, which is the reason it was chosen.
 */
export async function closeDb(_config: DbConfig): Promise<void> {}
