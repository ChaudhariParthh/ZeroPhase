import { pingDatabase } from '@/server/db';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/shared/api/envelope';
import { getLogger } from '@/server/observability/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Unversioned liveness & readiness endpoint (API.md Section 2.1 #1).
 * Returns `200 { status: "ok", db: "up" }` when PostgreSQL answers `SELECT 1`,
 * otherwise `503 { status: "degraded", db: "down" }`.
 * Never exposes secrets, configuration, or software versions.
 */
export async function GET(request: Request): Promise<Response> {
  const requestId = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));
  const logger = getLogger();

  let dbUp = false;
  try {
    dbUp = await pingDatabase();
  } catch (error) {
    logger.error(
      {
        err: {
          message: error instanceof Error ? error.message : 'unknown health check error',
        },
      },
      'Health check database ping failed',
    );
  }

  const status = dbUp ? 200 : 503;

  return new Response(
    JSON.stringify({
      status: dbUp ? 'ok' : 'degraded',
      db: dbUp ? 'up' : 'down',
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        [REQUEST_ID_HEADER]: requestId,
      },
    },
  );
}
