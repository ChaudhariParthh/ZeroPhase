import 'server-only';
import { jsonError } from '@/shared/api/envelope';
import { PAYLOAD_LIMITS_BYTES } from '@/shared/constants/limits';
import { getServerEnv } from '@/server/env';

export const INVALID_ORIGIN_CODE = 'INVALID_ORIGIN';
export const REQUEST_TOO_LARGE_CODE = 'REQUEST_TOO_LARGE';

export interface SecurityCheckResult {
  ok: boolean;
  errorResponse?: Response;
}

function extractHostname(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}

/**
 * Manual CSRF Origin/Referer check for state-changing requests (AGENTS.md §5).
 * Allowed hosts: the app's own origin (NEXT_PUBLIC_APP_URL / BETTER_AUTH_URL).
 * Returns 403 INVALID_ORIGIN envelope on mismatch.
 */
export function checkCsrfOrigin(request: Request): SecurityCheckResult {
  const env = getServerEnv();
  const allowedHosts = new Set<string>();

  for (const candidate of [env.NEXT_PUBLIC_APP_URL, env.BETTER_AUTH_URL]) {
    const host = extractHostname(candidate);
    if (host) allowedHosts.add(host.toLowerCase());
  }

  // Localhost development hosts
  allowedHosts.add('localhost');
  allowedHosts.add('127.0.0.1');

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  const originHost = extractHostname(origin);
  const refererHost = extractHostname(referer);

  // If neither Origin nor Referer is present, reject (conservative).
  if (!originHost && !refererHost) {
    return {
      ok: false,
      errorResponse: jsonError(403, INVALID_ORIGIN_CODE, 'Missing Origin and Referer headers.'),
    };
  }

  // If Origin is present it must be allowed.
  if (originHost && !allowedHosts.has(originHost.toLowerCase())) {
    return {
      ok: false,
      errorResponse: jsonError(403, INVALID_ORIGIN_CODE, 'Origin is not allowed.'),
    };
  }

  // If Referer is present it must be allowed.
  if (refererHost && !allowedHosts.has(refererHost.toLowerCase())) {
    return {
      ok: false,
      errorResponse: jsonError(403, INVALID_ORIGIN_CODE, 'Referer is not allowed.'),
    };
  }

  return { ok: true };
}

/**
 * Enforces UTF-8 byte limits BEFORE Zod validation (AGENTS.md §5).
 * - JSON API bodies: 100 KB
 * - Markdown edit bodies: 300 KB
 * - Agent feedback bodies: 50 KB
 */
export async function checkPayloadSize(
  request: Request,
  kind: 'json' | 'markdown' | 'feedback' = 'json',
): Promise<{ ok: true; text: string } | { ok: false; errorResponse: Response }> {
  const limitBytes =
    kind === 'json'
      ? PAYLOAD_LIMITS_BYTES.JSON_DEFAULT
      : kind === 'markdown'
        ? PAYLOAD_LIMITS_BYTES.DOCUMENT_MARKDOWN
        : PAYLOAD_LIMITS_BYTES.AGENT_FEEDBACK;

  const arrayBuffer = await request.arrayBuffer();
  const text = new TextDecoder('utf-8', { fatal: false }).decode(arrayBuffer);
  const byteLength = Buffer.byteLength(text, 'utf-8');

  if (byteLength > limitBytes) {
    return {
      ok: false,
      errorResponse: jsonError(
        413,
        REQUEST_TOO_LARGE_CODE,
        `Request body exceeds ${limitBytes} bytes.`,
        { details: { limitBytes, actualBytes: byteLength } },
      ),
    };
  }

  return { ok: true, text };
}

/**
 * Standard security headers applied to every response from wrapped handlers.
 */
export function securityHeaders(response: Response): Response {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'DENY');
  return response;
}

/**
 * 429 RATE_LIMITED envelope with Retry-After header (API.md Section 1.3).
 */
export function jsonRateLimited(retryAfterSeconds: number | null): Response {
  const headers: Record<string, string> = {};
  if (retryAfterSeconds !== null && retryAfterSeconds > 0) {
    headers['Retry-After'] = String(Math.ceil(retryAfterSeconds));
  }
  return jsonError(429, 'RATE_LIMITED', 'Too many requests. Please try again later.', {
    details: retryAfterSeconds !== null ? { retryAfterSeconds } : undefined,
    headers,
  });
}
