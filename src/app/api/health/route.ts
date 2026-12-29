import { REQUEST_ID_HEADER, resolveRequestId } from '@/shared/api/envelope';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Unversioned liveness & readiness endpoint (API.md Section 2.1 #1).
 * Stubbed DB status for P01; P04-T05 upgrades this to a live `SELECT 1` check.
 * Never exposes secrets, configuration, or software versions.
 */
export async function GET(request: Request): Promise<Response> {
  const requestId = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));

  return new Response(
    JSON.stringify({
      status: 'ok',
      db: 'stub',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        [REQUEST_ID_HEADER]: requestId,
      },
    },
  );
}
