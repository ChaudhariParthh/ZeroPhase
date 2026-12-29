import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/health/route';
import { REQUEST_ID_HEADER } from '@/shared/api/envelope';

describe('GET /api/health', () => {
  it('returns 200 stub status without exposing secrets or versions', async () => {
    const response = await GET(
      new Request('http://localhost:3000/api/health', {
        headers: { [REQUEST_ID_HEADER]: 'req_health_01' },
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get(REQUEST_ID_HEADER)).toBe('req_health_01');
    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({
      status: 'ok',
      db: 'stub',
    });
    expect(Object.keys(body)).toEqual(['status', 'db']);
  });
});
