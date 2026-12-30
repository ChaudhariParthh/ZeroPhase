import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { getDb } from '@/server/db';
import { rateLimitBuckets } from '@/server/db/schema';
import { getServerEnv } from '@/server/env';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number | null;
  resetAt: Date | null;
  keyVersion: number;
}

export interface RateLimitOptions {
  scope: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
}

/**
 * Hashes the identifier using HMAC-SHA-256 with the active RATE_LIMIT_HMAC_SECRET.
 * Returns the hex digest (64 chars) and the active key version.
 */
function hmacIdentifier(identifier: string): {
  identifierHash: string;
  keyVersion: number;
} {
  const env = getServerEnv();
  const secret = env.RATE_LIMIT_HMAC_SECRET;
  if (!secret) {
    throw new Error('RATE_LIMIT_HMAC_SECRET is not configured (required for PostgreSQL HMAC rate limiting).');
  }
  const keyVersion = env.RATE_LIMIT_HMAC_KEY_VERSION;
  const hmac = createHmac('sha256', secret).update(identifier).digest('hex');
  return { identifierHash: hmac, keyVersion };
}

function verifyWithPreviousSecret(identifier: string, previousHash: string): boolean {
  const env = getServerEnv();
  const previous = env.RATE_LIMIT_HMAC_SECRET_PREVIOUS;
  if (!previous) return false;
  const computed = createHmac('sha256', previous).update(identifier).digest();
  const provided = Buffer.from(previousHash, 'hex');
  if (provided.length !== computed.length) return false;
  return timingSafeEqual(provided, computed);
}

/**
 * PostgreSQL-backed sliding/fixed window rate limiter.
 * Uses `INSERT ... ON CONFLICT DO UPDATE` for atomic increments within a window.
 * HMAC-SHA-256 key rotation: active secret writes new key_version rows; previous
 * secret rows remain readable during the overlapping window for continuity.
 */
export async function checkRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const { scope, identifier, limit, windowSeconds } = options;
  const { identifierHash, keyVersion } = hmacIdentifier(identifier);

  const now = new Date();
  const windowStart = new Date(
    Math.floor(now.getTime() / (windowSeconds * 1_000)) * (windowSeconds * 1_000),
  );
  const windowEnd = new Date(windowStart.getTime() + windowSeconds * 1_000);
  const expiresAt = new Date(windowEnd.getTime() + 60_000); // grace for cleanup

  const db = getDb();

  // Atomic upsert: increment count within window, or create new window row.
  const [row] = await db
    .insert(rateLimitBuckets)
    .values({
      scope,
      identifierHash,
      keyVersion,
      windowStart,
      windowSeconds,
      requestCount: 1,
      expiresAt,
    })
    .onConflictDoUpdate({
      target: [
        rateLimitBuckets.scope,
        rateLimitBuckets.identifierHash,
        rateLimitBuckets.keyVersion,
        rateLimitBuckets.windowStart,
      ],
      set: {
        requestCount: sql`${rateLimitBuckets.requestCount} + 1`,
        updatedAt: now,
      },
    })
    .returning({ requestCount: rateLimitBuckets.requestCount });

  const count = row?.requestCount ?? 1;
  const allowed = count <= limit;
  const remaining = Math.max(0, limit - count);

  return {
    allowed,
    remaining,
    retryAfterSeconds: allowed ? null : Math.ceil((windowEnd.getTime() - now.getTime()) / 1_000),
    resetAt: windowEnd,
    keyVersion,
  };
}

/**
 * Checks rate limit across both active and previous HMAC key versions for continuity
 * during rotation. Returns the aggregate count across overlapping windows.
 */
export async function checkRateLimitWithRotation(options: RateLimitOptions): Promise<RateLimitResult> {
  const env = getServerEnv();
  const primary = await checkRateLimit(options);

  if (!env.RATE_LIMIT_HMAC_SECRET_PREVIOUS) {
    return primary;
  }

  // Also count requests under the previous key version for the same window
  const previousHash = createHmac(
    'sha256',
    env.RATE_LIMIT_HMAC_SECRET_PREVIOUS,
  )
    .update(options.identifier)
    .digest('hex');

  const now = new Date();
  const windowStart = new Date(
    Math.floor(now.getTime() / (options.windowSeconds * 1_000)) * (options.windowSeconds * 1_000),
  );

  const db = getDb();
  const previousRows = await db
    .select({ requestCount: rateLimitBuckets.requestCount })
    .from(rateLimitBuckets)
    .where(
      sql`${rateLimitBuckets.scope} = ${options.scope}
        AND ${rateLimitBuckets.identifierHash} = ${previousHash}
        AND ${rateLimitBuckets.keyVersion} < ${primary.keyVersion}
        AND ${rateLimitBuckets.windowStart} = ${windowStart}`,
    );

  const previousCount = previousRows.reduce((sum, r) => sum + r.requestCount, 0);
  const activeCount = primary.allowed ? options.limit - primary.remaining : options.limit + 1;
  const totalCount = previousCount + activeCount;
  const allowed = primary.allowed && totalCount <= options.limit;
  const windowEnd = new Date(windowStart.getTime() + options.windowSeconds * 1_000);

  return {
    ...primary,
    allowed,
    remaining: Math.max(0, options.limit - totalCount),
    retryAfterSeconds: allowed
      ? null
      : (primary.retryAfterSeconds ??
        Math.max(1, Math.ceil((windowEnd.getTime() - now.getTime()) / 1_000))),
  };
}

export { verifyWithPreviousSecret };
