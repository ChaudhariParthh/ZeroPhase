import 'server-only';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { getServerEnv } from '@/server/env';
import { getLogger } from '@/server/observability/logger';
import * as schema from './schema';

export type ZeroPhaseDatabase = NodePgDatabase<typeof schema>;

declare global {
  var __zpPgPool: Pool | undefined;
  var __zpShutdownHookRegistered: boolean | undefined;
}

export function createPool(connectionString: string): Pool {
  const pool = new Pool({
    connectionString,
    // Conservative pool sizing for Render Free (512 MB RAM) and Neon Free (DATABASE.md §7.1)
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  pool.on('error', err => {
    getLogger().error({ err: { message: err.message } }, 'PostgreSQL pool error');
  });

  return pool;
}

export function getPgPool(): Pool {
  if (!globalThis.__zpPgPool) {
    const env = getServerEnv();
    if (!env.DATABASE_URL) {
      throw new Error(
        'DATABASE_URL is not configured. Complete MS-01 (Neon Free or local PG 15+) before database access.',
      );
    }
    globalThis.__zpPgPool = createPool(env.DATABASE_URL);

    if (!globalThis.__zpShutdownHookRegistered && typeof process !== 'undefined') {
      globalThis.__zpShutdownHookRegistered = true;
      process.once('SIGTERM', () => {
        void closeDbPool();
      });
    }
  }
  return globalThis.__zpPgPool;
}

export function getDb(): ZeroPhaseDatabase {
  return drizzle(getPgPool(), { schema });
}

export async function closeDbPool(): Promise<void> {
  if (globalThis.__zpPgPool) {
    const pool = globalThis.__zpPgPool;
    globalThis.__zpPgPool = undefined;
    await pool.end();
  }
}

export async function pingDatabase(): Promise<boolean> {
  const env = getServerEnv();
  if (!env.DATABASE_URL) {
    return false;
  }
  const pool = getPgPool();
  await pool.query('SELECT 1');
  return true;
}
