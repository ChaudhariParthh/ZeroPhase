import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Pool } from 'pg';

/**
 * P05-T05 integration tests (real PostgreSQL 15+).
 * Skipped automatically when DATABASE_URL_UNPOOLED is unset (MS-01 not completed).
 * Exercises the rate_limit_buckets table directly: HMAC identifier hashing,
 * window increments, and key-version rotation continuity.
 */

const dbUrl = process.env.DATABASE_URL_UNPOOLED;

describe.skipIf(!dbUrl)('rate_limit_buckets: HMAC windows & key rotation (P05-T05)', () => {
  let pool: Pool;

  beforeEach(() => {
    pool = new Pool({ connectionString: dbUrl, max: 2 });
  });

  afterEach(async () => {
    if (pool) await pool.end();
  });

  afterAll(async () => {
    // no-op; pools are closed per test
  });

  it('increments atomically via ON CONFLICT DO UPDATE within one window', async () => {
    const scope = 'test_scope_atomic';
    const identifierHash = 'a'.repeat(64);
    const keyVersion = 1;
    const windowSeconds = 60;
    const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000);
    const expiresAt = new Date(windowStart.getTime() + 120_000);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Insert or increment twice — must result in count = 2, not two rows.
      for (let i = 0; i < 2; i++) {
        await client.query(
          `INSERT INTO rate_limit_buckets
             (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
           VALUES ($1, $2, $3, $4, $5, 1, $6)
           ON CONFLICT (scope, identifier_hash, key_version, window_start)
           DO UPDATE SET request_count = rate_limit_buckets.request_count + 1, updated_at = now()`,
          [scope, identifierHash, keyVersion, windowStart, windowSeconds, expiresAt],
        );
      }
      const res = await client.query<{ request_count: number }>(
        `SELECT request_count FROM rate_limit_buckets
         WHERE scope = $1 AND identifier_hash = $2 AND key_version = $3 AND window_start = $4`,
        [scope, identifierHash, keyVersion, windowStart],
      );
      expect(res.rows).toHaveLength(1);
      expect(Number(res.rows[0]?.request_count)).toBe(2);
      await client.query('COMMIT');
    } finally {
      client.release();
      await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
    }
  });

  it('keeps separate buckets per key_version (rotation continuity)', async () => {
    const scope = 'test_scope_rotation';
    const identifierHash = 'b'.repeat(64);
    const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000);
    const expiresAt = new Date(windowStart.getTime() + 120_000);

    try {
      await pool.query(
        `INSERT INTO rate_limit_buckets
           (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
         VALUES ($1, $2, 1, $3, 60, 10, $4), ($1, $2, 2, $3, 60, 3, $4)`,
        [scope, identifierHash, windowStart, expiresAt],
      );

      const res = await pool.query<{ key_version: number; request_count: number }>(
        `SELECT key_version, request_count FROM rate_limit_buckets
         WHERE scope = $1 AND identifier_hash = $2 ORDER BY key_version ASC`,
        [scope, identifierHash],
      );
      expect(res.rows).toHaveLength(2);
      expect(Number(res.rows[0]?.request_count)).toBe(10); // old key retains history
      expect(Number(res.rows[1]?.request_count)).toBe(3); // new key counts fresh

      // Aggregate across versions = 13 (rotation continuity check)
      const total = res.rows.reduce((sum, r) => sum + Number(r.request_count), 0);
      expect(total).toBe(13);
    } finally {
      await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
    }
  });

  it('rejects an invalid request_count below zero via CHECK constraint', async () => {
    const scope = 'test_scope_check';
    await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
    await expect(
      pool.query(
        `INSERT INTO rate_limit_buckets
           (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
         VALUES ($1, 'c', 1, now(), 60, -1, now() + interval '1 minute')`,
        [scope],
      ),
    ).rejects.toThrow(/rate_limit_request_count_check|check/i);
  });

  it('window_seconds CHECK rejects non-positive values', async () => {
    await expect(
      pool.query(
        `INSERT INTO rate_limit_buckets
           (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
         VALUES ('test_scope_window', 'd', 1, now(), 0, 1, now() + interval '1 minute')`,
      ),
    ).rejects.toThrow(/rate_limit_window_seconds_check|check/i);
  });

  it('composite PK prevents duplicate (scope, hash, version, window) rows', async () => {
    const scope = 'test_scope_pk';
    const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000);
    await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
    const values = [scope, 'e'.repeat(64), 1, windowStart];
    await pool.query(
      `INSERT INTO rate_limit_buckets
         (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
       VALUES ($1, $2, $3, $4, 60, 1, now() + interval '2 minutes')`,
      values,
    );
    await expect(
      pool.query(
        `INSERT INTO rate_limit_buckets
           (scope, identifier_hash, key_version, window_start, window_seconds, request_count, expires_at)
         VALUES ($1, $2, $3, $4, 60, 1, now() + interval '2 minutes')
         ON CONFLICT (scope, identifier_hash, key_version, window_start) DO NOTHING`,
        values,
      ),
    ).resolves.toBeTruthy();
    const count = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM rate_limit_buckets WHERE scope = $1`,
      [scope],
    );
    expect(Number(count.rows[0]?.count)).toBe(1);
    await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
  });
});

describe.skipIf(!dbUrl)('sessions & user_preferences schema readiness (P05)', () => {
  it('sessions table supports IP/UA minimization columns as nullable', async () => {
    const pool = new Pool({ connectionString: dbUrl });
    try {
      const res = await pool.query<{
        column_name: string;
        is_nullable: string;
      }>(
        `SELECT column_name, is_nullable FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'sessions'
           AND column_name IN ('ip_address', 'user_agent')`,
      );
      expect(res.rows).toHaveLength(2);
      for (const row of res.rows) {
        expect(row.is_nullable).toBe('YES');
      }
    } finally {
      await pool.end();
    }
  });

  it('user_preferences CHECK constraints accept only approved enum values', async () => {
    const pool = new Pool({ connectionString: dbUrl });
    try {
      // Insert a user + preferences with valid values
      await pool.query(
        `INSERT INTO users (id, name, email) VALUES ('p05_test_user', 'P05 Test', 'p05-test@example.com')
         ON CONFLICT (id) DO NOTHING`,
      );
      await pool.query(
        `INSERT INTO user_preferences (user_id, default_experience_level, default_coding_agent, theme_preference)
         VALUES ('p05_test_user', 'beginner', 'claude_code', 'system')
         ON CONFLICT (user_id) DO UPDATE SET default_coding_agent = 'claude_code'`,
      );
      const res = await pool.query<{ default_coding_agent: string }>(
        `SELECT default_coding_agent FROM user_preferences WHERE user_id = 'p05_test_user'`,
      );
      expect(res.rows[0]?.default_coding_agent).toBe('claude_code');
      await pool.query(`DELETE FROM users WHERE id = $1`, ["p05_test_user"]);
    } finally {
      await pool.end();
    }
  });

  it('user_preferences CHECK constraints reject unapproved agent values', async () => {
    const pool = new Pool({ connectionString: dbUrl });
    try {
      await pool.query(
        `INSERT INTO users (id, name, email) VALUES ('p05_test_user2', 'P05 Test 2', 'p05-test2@example.com')
         ON CONFLICT (id) DO NOTHING`,
      );
      await expect(
        pool.query(
          `INSERT INTO user_preferences (user_id, default_experience_level, default_coding_agent, theme_preference)
           VALUES ('p05_test_user2', 'beginner', 'gpt_agent', 'dark')`,
        ),
      ).rejects.toThrow(/user_prefs_agent_check|check/i);
      await pool.query(`DELETE FROM users WHERE id = $1`, ["p05_test_user2"]);
    } finally {
      await pool.end();
    }
  });
});
