import { describe, expect, it } from 'vitest';
import {
  REQUEST_ID_HEADER,
  createErrorEnvelope,
  createSuccessEnvelope,
  jsonError,
  jsonSuccess,
  resolveRequestId,
} from '@/shared/api/envelope';

describe('API envelope helpers', () => {
  it('echoes valid request IDs and replaces invalid ones', () => {
    expect(resolveRequestId('req_valid_12345')).toBe('req_valid_12345');
    expect(resolveRequestId('bad')).toMatch(/^req_[0-9a-f-]{36}$/);
    expect(resolveRequestId('bad header with spaces')).toMatch(/^req_[0-9a-f-]{36}$/);
    expect(resolveRequestId(null)).toMatch(/^req_[0-9a-f-]{36}$/);
  });

  it('creates standardized success and error envelopes', () => {
    expect(createSuccessEnvelope({ ok: true }, { requestId: 'req_12345678' })).toEqual({
      data: { ok: true },
      meta: { requestId: 'req_12345678' },
    });

    expect(
      createErrorEnvelope('ROADMAP_LOCKED', 'Locked', 'req_12345678', {
        blockingDocuments: ['API', 'AGENTS'],
      }),
    ).toEqual({
      error: {
        code: 'ROADMAP_LOCKED',
        message: 'Locked',
        requestId: 'req_12345678',
        details: { blockingDocuments: ['API', 'AGENTS'] },
      },
    });
  });

  it('returns JSON Response with X-Request-Id header', async () => {
    const okRes = jsonSuccess({ count: 2 }, { status: 201, requestId: 'req_ok_12345' });
    expect(okRes.status).toBe(201);
    expect(okRes.headers.get(REQUEST_ID_HEADER)).toBe('req_ok_12345');
    expect(okRes.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
    await expect(okRes.json()).resolves.toEqual({
      data: { count: 2 },
      meta: { requestId: 'req_ok_12345' },
    });

    const errRes = jsonError(404, 'NOT_FOUND', 'Resource not found.', {
      requestId: 'req_err_1234',
    });
    expect(errRes.status).toBe(404);
    expect(errRes.headers.get(REQUEST_ID_HEADER)).toBe('req_err_1234');
    await expect(errRes.json()).resolves.toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Resource not found.',
        requestId: 'req_err_1234',
      },
    });
  });
});
