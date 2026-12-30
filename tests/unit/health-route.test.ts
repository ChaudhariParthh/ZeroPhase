import { beforeEach, describe, expect, it, vi } from 'vitest';
import { REQUEST_ID_HEADER } from '@/shared/api/envelope';

const pingDatabaseMock = vi.hoisted(() => vi.fn());

vi.mock('@/server/db', () => ({
  pingDatabase: pingDatabaseMock,
}));

vi.mock('@/server/observability/logger', () => ({
  getLogger: () => ({
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
  }),
}));

async function importRoute() {
  const { GET } = await import('@/app/api/health/route');
  return GET;
}

describe('GET /api/health', () => {
  beforeEach(() => {
    pingDatabaseMock.mockReset();
  });

  it('returns 200 ok when the database answers SELECT 1', async () => {
    pingDatabaseMock.mockResolvedValueOnce(true);
    const GET = await importRoute();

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
    expect(body).toEqual({ status: 'ok', db: 'up' });
    expect(Object.keys(body)).toEqual(['status', 'db']);
    expect(pingDatabaseMock).toHaveBeenCalledTimes(1);
  });

  it('returns 503 degraded when the database is unreachable', async () => {
    pingDatabaseMock.mockResolvedValueOnce(false);
    const GET = await importRoute();

    const response = await GET(
      new Request('http://localhost:3000/api/health', {
        headers: { [REQUEST_ID_HEADER]: 'req_health_02' },
      }),
    );

    expect(response.status).toBe(503);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({ status: 'degraded', db: 'down' });
    expect(Object.keys(body)).toEqual(['status', 'db']);
  });

  it('returns 503 degraded and never leaks error details when ping throws', async () => {
    pingDatabaseMock.mockRejectedValueOnce(new Error('ECONNREFUSED 10.0.0.5:5432'));
    const GET = await importRoute();

    const response = await GET(
      new Request('http://localhost:3000/api/health', {
        headers: { [REQUEST_ID_HEADER]: 'req_health_03' },
      }),
    );

    expect(response.status).toBe(503);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({ status: 'degraded', db: 'down' });
    expect(JSON.stringify(body)).not.toContain('ECONNREFUSED');
  });
});
