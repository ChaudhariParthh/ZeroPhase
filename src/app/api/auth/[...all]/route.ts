import { toNextJsHandler } from 'better-auth/next-js';
import { getAuth } from '@/server/auth';
import { checkRateLimit } from '@/server/services/rate-limit';
import { checkCsrfOrigin, jsonRateLimited } from '@/server/http/security';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Rate-limit scopes per API.md Section 2.1.
 * - `auth_oauth_cb` on `/api/auth/callback/google` gets a generous limit so the
 *   legitimate OAuth redirect (browser GET with no preflight) is never blocked.
 * - All other auth endpoints use the standard `auth` scope.
 */
const OAUTH_CALLBACK_PATTERN = /\/api\/auth\/callback\/google$/;

const RATE_LIMIT_SCOPES = {
  oauthCallback: { limit: 30, windowSeconds: 60 },
  standard: { limit: 20, windowSeconds: 60 },
} as const;

async function handleAuthRequest(request: Request): Promise<Response> {
  const path = new URL(request.url).pathname;
  const isStateChanging = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);

  // Manual CSRF Origin/Referer check on state-changing auth requests (AGENTS.md §5).
  if (isStateChanging) {
    const csrf = checkCsrfOrigin(request);
    if (!csrf.ok && csrf.errorResponse) {
      return csrf.errorResponse;
    }
  }

  // PostgreSQL HMAC rate limiting keyed on a coarse IP-derived identifier.
  // disableIpTracking is enabled in Better Auth; the proxy value is hashed
  // with HMAC-SHA-256 inside checkRateLimit — never stored raw.
  const isOAuthCallback = OAUTH_CALLBACK_PATTERN.test(path);
  const { limit, windowSeconds } = isOAuthCallback
    ? RATE_LIMIT_SCOPES.oauthCallback
    : RATE_LIMIT_SCOPES.standard;

  const ipHeader =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown';

  try {
    const result = await checkRateLimit({
      scope: isOAuthCallback ? 'auth_oauth_cb' : 'auth',
      identifier: ipHeader,
      limit,
      windowSeconds,
    });

    if (!result.allowed) {
      return jsonRateLimited(result.retryAfterSeconds);
    }
  } catch {
    // Rate limiter misconfiguration must not take down auth entirely in dev;
    // Better Auth's own protections (state/PKCE) remain active.
  }

  // Lazily constructs the Better Auth instance on first request (MS-01-safe build).
  const handlers = toNextJsHandler(getAuth());
  return request.method === 'POST' ? handlers.POST(request) : handlers.GET(request);
}

export async function GET(request: Request): Promise<Response> {
  return handleAuthRequest(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleAuthRequest(request);
}
