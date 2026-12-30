import { randomUUID, createHmac } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';

/**
 * P05 real-Postgres verification against Neon: auth wrapper rate limits,
 * account-deletion freshness safeguards (isolated test users only),
 * sign-out revocation, cross-user 404 isolation, and HMAC bucket storage.
 * Every row created here uses a random test id and is removed in finally.
 */

const dbUrl = process.env.DATABASE_URL_UNPOOLED;
const pooledUrl = process.env.DATABASE_URL;

describe.skipIf(!dbUrl || !pooledUrl)('auth flow, safeguards & isolation (P05, real PostgreSQL)', () => {
  let pool: Pool;
  let cookieName: string;
  let secret: string;
  let hmacSecret: string;

  beforeAll(async () => {
    pool = new Pool({ connectionString: dbUrl, max: 2 });
    const env = (await import('@/server/env')).getServerEnv();
    const auth = (await import('@/server/auth')).getAuth();
    const ctx = await auth.$context;
    cookieName = ctx.authCookies.sessionToken.name;
    secret = env.BETTER_AUTH_SECRET!;
    hmacSecret = env.RATE_LIMIT_HMAC_SECRET!;
  });

  afterAll(async () => {
    await pool.end();
  });

  function hashIp(ip: string): string {
    return createHmac('sha256', hmacSecret).update(ip).digest('hex');
  }

  async function cleanupRateBucket(scope: string, ip: string): Promise<void> {
    await pool.query(
      `DELETE FROM rate_limit_buckets WHERE scope = $1 AND identifier_hash = $2`,
      [scope, hashIp(ip)],
    );
  }

  function makeCookie(token: string): string {
    const signature = createHmac('sha256', secret).update(token).digest('base64');
    return `${cookieName}=${token}.${signature}`;
  }

  async function createIsolatedUser(opts: { sessionAgeSeconds?: number; token?: string } = {}) {
    const id = `test_${randomUUID()}`;
    const token = opts.token ?? randomUUID().replace(/-/g, '');
    const sessionId = randomUUID();
    const sessionAgeMs = (opts.sessionAgeSeconds ?? 0) * 1_000;
    await pool.query(`INSERT INTO users (id, name, email) VALUES ($1, 'Test User', $2)`, [
      id,
      `${id}@zerophase.test`,
    ]);
    await pool.query(`INSERT INTO user_preferences (user_id) VALUES ($1)`, [id]);
    await pool.query(
      `INSERT INTO accounts (id, user_id, account_id, provider_id)
       VALUES ($1, $2, $3, 'google')`,
      [randomUUID(), id, `google-${id}`],
    );
    await pool.query(
      `INSERT INTO sessions (id, token, user_id, expires_at, created_at, ip_address, user_agent)
       VALUES ($1, $2, $3, now() + interval '1 hour', $4, NULL, NULL)`,
      [sessionId, token, id, new Date(Date.now() - sessionAgeMs)],
    );
    return { id, token, sessionId, cookie: makeCookie(token) };
  }

  async function cleanupUser(id: string): Promise<void> {
    await pool.query(`DELETE FROM users WHERE id = $1`, [id]);
  }

  it('configures disableIpTracking, freshAge and deleteUser on the installed Better Auth 1.7.32', async () => {
    const auth = (await import('@/server/auth')).getAuth();
    const options = auth.options as {
      advanced?: { ipAddress?: { disableIpTracking?: boolean } };
      session?: { freshAge?: number };
      user?: { deleteUser?: { enabled?: boolean } };
    };
    expect(options.advanced?.ipAddress?.disableIpTracking).toBe(true);
    expect(options.session?.freshAge).toBe(900);
    expect(options.user?.deleteUser?.enabled).toBe(true);
  });

  it('rejects unauthenticated account deletion with 401', async () => {
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 20}`;
    try {
      const response = await POST(
        new Request('http://localhost:3000/api/auth/delete-user', {
          method: 'POST',
          headers: {
            origin: 'http://localhost:3000',
            'content-type': 'application/json',
            'x-forwarded-for': ip,
          },
          body: '{}',
        }),
      );
      expect(response.status).toBe(401);
    } finally {
      await cleanupRateBucket('auth', ip);
    }
  });

  it('rejects stale-session account deletion and preserves isolated user data', async () => {
    const user = await createIsolatedUser({ sessionAgeSeconds: 2_000 });
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 20}`;
    try {
      const response = await POST(
        new Request('http://localhost:3000/api/auth/delete-user', {
          method: 'POST',
          headers: {
            origin: 'http://localhost:3000',
            cookie: user.cookie,
            'content-type': 'application/json',
            'x-forwarded-for': ip,
          },
          body: '{}',
        }),
      );
      expect([400, 401, 403]).toContain(response.status);
      const rows = await pool.query(`SELECT 1 FROM users WHERE id = $1`, [user.id]);
      expect(rows.rowCount).toBe(1);
      const sess = await pool.query(`SELECT 1 FROM sessions WHERE id = $1`, [user.sessionId]);
      expect(sess.rowCount).toBe(1);
    } finally {
      await cleanupRateBucket('auth', ip);
      await cleanupUser(user.id);
    }
  });

  it('deletes a fresh-session isolated account and cascades prefs/accounts/sessions', async () => {
    const user = await createIsolatedUser();
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const ip = `192.0.2.${Math.floor(Math.random() * 200) + 20}`;
    try {
      const response = await POST(
        new Request('http://localhost:3000/api/auth/delete-user', {
          method: 'POST',
          headers: {
            origin: 'http://localhost:3000',
            cookie: user.cookie,
            'content-type': 'application/json',
            'x-forwarded-for': ip,
          },
          body: '{}',
        }),
      );
      expect(response.status).toBe(200);
      for (const table of ['users', 'user_preferences', 'accounts', 'sessions']) {
        const col = table === 'users' ? 'id' : 'user_id';
        const res = await pool.query(`SELECT 1 FROM ${table} WHERE ${col} = $1`, [user.id]);
        expect(res.rowCount).toBe(0);
      }
    } finally {
      await cleanupRateBucket('auth', ip);
      await cleanupUser(user.id);
    }
  });

  it('revokes the session row on sign-out', async () => {
    const user = await createIsolatedUser();
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const ip = `192.0.2.${Math.floor(Math.random() * 200) + 20}`;
    try {
      const response = await POST(
        new Request('http://localhost:3000/api/auth/sign-out', {
          method: 'POST',
          headers: {
            origin: 'http://localhost:3000',
            cookie: user.cookie,
            'content-type': 'application/json',
            'x-forwarded-for': ip,
          },
          body: '{}',
        }),
      );
      expect(response.status).toBe(200);
      const sess = await pool.query(`SELECT 1 FROM sessions WHERE id = $1`, [user.sessionId]);
      expect(sess.rowCount).toBe(0);
    } finally {
      await cleanupRateBucket('auth', ip);
      await cleanupUser(user.id);
    }
  });

  it('enforces uniform 404 cross-user project isolation in real PostgreSQL', async () => {
    const userA = `test_${randomUUID()}`;
    const userB = `test_${randomUUID()}`;
    const projectA = randomUUID();
    try {
      await pool.query(
        `INSERT INTO users (id, name, email) VALUES ($1, 'A', $2), ($3, 'B', $4)`,
        [userA, `${userA}@zerophase.test`, userB, `${userB}@zerophase.test`],
      );
      await pool.query(
        `INSERT INTO projects (id, owner_id, title, raw_idea, experience_level)
         VALUES ($1, $2, 'A Project', 'idea', 'beginner')`,
        [projectA, userA],
      );
      const { requireProjectOwner } = await import('@/server/auth/session');
      const own = await requireProjectOwner(projectA, userA);
      expect(own.ok).toBe(true);
      const foreign = await requireProjectOwner(projectA, userB);
      expect(foreign.ok).toBe(false);
      if (!foreign.ok) expect(foreign.response.status).toBe(404);
      const missing = await requireProjectOwner(randomUUID(), userA);
      expect(missing.ok).toBe(false);
      if (!missing.ok) expect(missing.response.status).toBe(404);
    } finally {
      await pool.query(`DELETE FROM users WHERE id IN ($1, $2)`, [userA, userB]);
    }
  });

  it('stores only HMAC-SHA-256 hashes of identifiers in rate_limit_buckets', async () => {
    const scope = `test_hmac_${randomUUID().slice(0, 8)}`;
    const rawIp = `203.0.113.${Math.floor(Math.random() * 200) + 20}`;
    try {
      const { checkRateLimit } = await import('@/server/services/rate-limit');
      const result = await checkRateLimit({
        scope,
        identifier: rawIp,
        limit: 5,
        windowSeconds: 60,
      });
      expect(result.allowed).toBe(true);
      const rows = await pool.query<{ identifier_hash: string }>(
        `SELECT identifier_hash FROM rate_limit_buckets WHERE scope = $1`,
        [scope],
      );
      expect(rows.rowCount).toBe(1);
      expect(rows.rows[0]!.identifier_hash).toBe(hashIp(rawIp));
      expect(rows.rows[0]!.identifier_hash).not.toContain(rawIp);
    } finally {
      await pool.query(`DELETE FROM rate_limit_buckets WHERE scope = $1`, [scope]);
    }
  });
});
