import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * P05-T05 unit-level verification of CSRF origin checks and payload caps.
 * Real-Postgres rate-limit/HMAC rotation tests live in tests/integration
 * (skipped automatically when DATABASE_URL_UNPOOLED is unset — MS-01).
 */

const envState = vi.hoisted(() => ({
  NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
  BETTER_AUTH_URL: 'http://localhost:3000',
}));

vi.mock('@/server/env', () => ({
  getServerEnv: () => envState,
}));

async function importSecurity() {
  return import('@/server/http/security');
}

function makeRequest(
  url: string,
  init: { method?: string; origin?: string | null; referer?: string | null } = {},
): Request {
  const headers = new Headers();
  if (init.origin) headers.set('origin', init.origin);
  if (init.referer) headers.set('referer', init.referer);
  return new Request(url, { method: init.method ?? 'POST', headers });
}

describe('checkCsrfOrigin (P05-T02)', () => {
  beforeEach(() => {
    envState.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    envState.BETTER_AUTH_URL = 'http://localhost:3000';
  });

  it('allows same-origin POST with matching Origin', async () => {
    const { checkCsrfOrigin } = await importSecurity();
    const result = checkCsrfOrigin(makeRequest('http://localhost:3000/api/v1/projects', { origin: 'http://localhost:3000' }));
    expect(result.ok).toBe(true);
  });

  it('rejects cross-origin POST with 403 INVALID_ORIGIN envelope', async () => {
    const { checkCsrfOrigin, INVALID_ORIGIN_CODE } = await importSecurity();
    const result = checkCsrfOrigin(
      makeRequest('http://localhost:3000/api/v1/projects', { origin: 'https://evil.example.com' }),
    );
    expect(result.ok).toBe(false);
    expect(result.errorResponse?.status).toBe(403);
    const body = (await result.errorResponse?.json()) as { error: { code: string } };
    expect(body.error.code).toBe(INVALID_ORIGIN_CODE);
  });

  it('rejects requests missing both Origin and Referer', async () => {
    const { checkCsrfOrigin } = await importSecurity();
    const result = checkCsrfOrigin(makeRequest('http://localhost:3000/api/v1/projects', { origin: null, referer: null }));
    expect(result.ok).toBe(false);
    expect(result.errorResponse?.status).toBe(403);
  });

  it('allows missing Origin when Referer is same-host', async () => {
    const { checkCsrfOrigin } = await importSecurity();
    const result = checkCsrfOrigin(
      makeRequest('http://localhost:3000/api/v1/projects', { origin: null, referer: 'http://localhost:3000/projects/new' }),
    );
    expect(result.ok).toBe(true);
  });

  it('rejects a disallowed Referer host', async () => {
    const { checkCsrfOrigin } = await importSecurity();
    const result = checkCsrfOrigin(
      makeRequest('http://localhost:3000/api/v1/projects', {
        origin: 'http://localhost:3000',
        referer: 'https://evil.example.com/page',
      }),
    );
    expect(result.ok).toBe(false);
  });

  it('honors configured BETTER_AUTH_URL as an allowed origin', async () => {
    envState.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    envState.BETTER_AUTH_URL = 'https://zerophase.onrender.com';
    const { checkCsrfOrigin } = await importSecurity();
    const result = checkCsrfOrigin(
      makeRequest('https://zerophase.onrender.com/api/auth/sign-out', { origin: 'https://zerophase.onrender.com' }),
    );
    expect(result.ok).toBe(true);
  });
});

describe('checkPayloadSize (P05-T02)', () => {
  it('accepts a JSON body within 100 KB', async () => {
    const { checkPayloadSize } = await importSecurity();
    const request = new Request('http://localhost:3000/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify({ title: 'x'.repeat(1_000) }),
    });
    const result = await checkPayloadSize(request, 'json');
    expect(result.ok).toBe(true);
  });

  it('rejects a JSON body over 100 KB with 413 REQUEST_TOO_LARGE', async () => {
    const { checkPayloadSize } = await importSecurity();
    const big = 'a'.repeat(101 * 1024);
    const request = new Request('http://localhost:3000/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify({ data: big }),
    });
    const result = await checkPayloadSize(request, 'json');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errorResponse.status).toBe(413);
      const body = (await result.errorResponse.json()) as { error: { code: string } };
      expect(body.error.code).toBe('REQUEST_TOO_LARGE');
    }
  });

  it('rejects a markdown body over 300 KB', async () => {
    const { checkPayloadSize } = await importSecurity();
    const request = new Request('http://localhost:3000/api/v1/x', {
      method: 'PUT',
      body: 'b'.repeat(301 * 1024),
    });
    const result = await checkPayloadSize(request, 'markdown');
    expect(result.ok).toBe(false);
  });

  it('accepts a markdown body within 300 KB', async () => {
    const { checkPayloadSize } = await importSecurity();
    const request = new Request('http://localhost:3000/api/v1/x', {
      method: 'PUT',
      body: '# doc\n' + 'c'.repeat(200 * 1024),
    });
    const result = await checkPayloadSize(request, 'markdown');
    expect(result.ok).toBe(true);
  });

  it('rejects feedback over 50 KB', async () => {
    const { checkPayloadSize } = await importSecurity();
    const request = new Request('http://localhost:3000/api/v1/x/feedback', {
      method: 'POST',
      body: 'f'.repeat(51 * 1024),
    });
    const result = await checkPayloadSize(request, 'feedback');
    expect(result.ok).toBe(false);
  });

  it('accepts feedback within 50 KB', async () => {
    const { checkPayloadSize } = await importSecurity();
    const request = new Request('http://localhost:3000/api/v1/x/feedback', {
      method: 'POST',
      body: 'f'.repeat(10 * 1024),
    });
    const result = await checkPayloadSize(request, 'feedback');
    expect(result.ok).toBe(true);
  });
});

describe('jsonRateLimited (P05-T02)', () => {
  it('returns 429 with Retry-After header', async () => {
    const { jsonRateLimited } = await importSecurity();
    const response = jsonRateLimited(42);
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('42');
    const body = (await response.json()) as { error: { code: string } };
    expect(body.error.code).toBe('RATE_LIMITED');
  });

  it('omits Retry-After when null', async () => {
    const { jsonRateLimited } = await importSecurity();
    const response = jsonRateLimited(null);
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBeNull();
  });
});

describe('securityHeaders (P05-T02)', () => {
  it('applies nosniff, referrer policy and frame denial', async () => {
    const { securityHeaders } = await importSecurity();
    const response = new Response('{}', { status: 200 });
    const hardened = securityHeaders(response);
    expect(hardened.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(hardened.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(hardened.headers.get('X-Frame-Options')).toBe('DENY');
  });
});
