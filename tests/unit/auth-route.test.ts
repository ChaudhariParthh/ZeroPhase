import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rateLimit: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/server/env', () => ({
  getServerEnv: () => ({
    NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
    BETTER_AUTH_URL: 'http://localhost:3000',
  }),
}));

vi.mock('@/server/services/rate-limit', () => ({
  checkRateLimit: mocks.rateLimit,
}));

vi.mock('@/server/auth', () => ({
  getAuth: () => ({}),
}));

vi.mock('better-auth/next-js', () => ({
  toNextJsHandler: () => ({ GET: mocks.get, POST: mocks.post }),
}));

function allowed() {
  let count = 0;
  return async (options: { limit: number; identifier: string; scope: string }) => {
    count += 1;
    return {
      allowed: count <= options.limit,
      remaining: Math.max(0, options.limit - count),
      retryAfterSeconds: count > options.limit ? 42 : null,
      resetAt: new Date(Date.now() + 60_000),
      keyVersion: 1,
    };
  };
}

describe('auth wrapper rate limiting & CSRF (P05-T03/T05)', () => {
  beforeEach(() => {
    mocks.rateLimit.mockReset();
    mocks.get.mockReset();
    mocks.post.mockReset();
    mocks.get.mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    mocks.post.mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
  });

  it('rejects cross-origin POST with 403 before rate limiting or delegation', async () => {
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const response = await POST(
      new Request('http://localhost:3000/api/auth/sign-out', {
        method: 'POST',
        headers: { origin: 'https://evil.example.com' },
      }),
    );
    expect(response.status).toBe(403);
    const body = (await response.json()) as { error: { code: string } };
    expect(body.error.code).toBe('INVALID_ORIGIN');
    expect(mocks.rateLimit).not.toHaveBeenCalled();
    expect(mocks.post).not.toHaveBeenCalled();
  });

  it('applies the standard auth scope and delegates same-origin POST', async () => {
    mocks.rateLimit.mockImplementation(allowed());
    const { POST } = await import('@/app/api/auth/[...all]/route');
    const response = await POST(
      new Request('http://localhost:3000/api/auth/sign-out', {
        method: 'POST',
        headers: {
          origin: 'http://localhost:3000',
          'x-forwarded-for': '203.0.113.5, 10.0.0.1',
        },
      }),
    );
    expect(response.status).toBe(200);
    expect(mocks.rateLimit).toHaveBeenCalledWith(
      expect.objectContaining({ scope: 'auth', limit: 20, identifier: '203.0.113.5' }),
    );
    expect(mocks.post).toHaveBeenCalledTimes(1);
  });

  it('returns 429 with Retry-After on a burst exceeding the auth limit', async () => {
    mocks.rateLimit.mockImplementation(allowed());
    const { GET } = await import('@/app/api/auth/[...all]/route');
    const request = new Request('http://localhost:3000/api/auth/get-session', {
      method: 'GET',
      headers: { 'x-forwarded-for': '203.0.113.6' },
    });

    for (let i = 0; i < 20; i += 1) {
      expect((await GET(request)).status).toBe(200);
    }
    const limited = await GET(request);
    expect(limited.status).toBe(429);
    expect(limited.headers.get('Retry-After')).toBe('42');
    const body = (await limited.json()) as { error: { code: string } };
    expect(body.error.code).toBe('RATE_LIMITED');
    expect(mocks.get).toHaveBeenCalledTimes(20);
  });

  it('uses generous auth_oauth_cb scope for the Google callback path', async () => {
    mocks.rateLimit.mockImplementation(allowed());
    const { GET } = await import('@/app/api/auth/[...all]/route');
    const request = new Request('http://localhost:3000/api/auth/callback/google?code=x&state=y', {
      method: 'GET',
      headers: { 'x-forwarded-for': '203.0.113.7' },
    });
    for (let i = 0; i < 25; i += 1) {
      const response = await GET(request);
      expect(response.status).toBe(200);
    }
    expect(mocks.rateLimit).toHaveBeenCalledWith(
      expect.objectContaining({ scope: 'auth_oauth_cb', limit: 30, windowSeconds: 60 }),
    );
    expect(mocks.get).toHaveBeenCalledTimes(25);
  });
});
