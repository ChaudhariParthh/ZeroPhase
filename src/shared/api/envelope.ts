export const REQUEST_ID_HEADER = 'X-Request-Id';

const VALID_REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{8,128}$/;

export const API_ERROR_CODES = [
  // 400
  'VALIDATION_ERROR',
  'INVALID_JSON',
  'INVALID_STATE_TRANSITION',
  'PAYLOAD_TOO_LARGE',
  // 401
  'UNAUTHENTICATED',
  'SESSION_EXPIRED',
  // 403
  'INVALID_ORIGIN',
  'EMAIL_NOT_VERIFIED',
  'FRESH_SESSION_REQUIRED',
  // 404
  'NOT_FOUND',
  // 409
  'VERSION_CONFLICT',
  'IDEMPOTENCY_KEY_REUSED',
  'GENERATION_IN_PROGRESS',
  'OVERWRITE_CONFIRMATION_REQUIRED',
  'SCOPE_NOT_APPROVED',
  'UPSTREAM_NOT_READY',
  'DEPENDENCY_OUT_OF_SYNC',
  'ROADMAP_LOCKED',
  'TASK_CYCLE_DETECTED',
  'LEASE_LOST',
  'DEPENDENCY_CHANGED',
  // 413
  'REQUEST_TOO_LARGE',
  // 429
  'RATE_LIMITED',
  'BETA_QUOTA_EXCEEDED',
  'PROJECT_LIMIT_REACHED',
  'PROVIDER_QUOTA_EXHAUSTED',
  // 502
  'AI_PROVIDER_ERROR',
  'AI_INVALID_OUTPUT',
  'EMAIL_DELIVERY_FAILED',
  // 503
  'SERVICE_UNAVAILABLE',
  'NO_ELIGIBLE_FREE_MODEL',
  'MODEL_UNAVAILABLE',
  // 504
  'AI_TIMEOUT',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface ApiResponseMeta {
  requestId: string;
  nextCursor?: string | null;
  hasMore?: boolean;
}

export interface ApiSuccessEnvelope<T> {
  data: T;
  meta: ApiResponseMeta;
}

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  details?: Record<string, unknown>;
  requestId: string;
}

export interface ApiErrorEnvelope {
  error: ApiErrorBody;
}

/**
 * Validates an incoming client X-Request-Id header or generates a fresh server ID.
 */
export function resolveRequestId(incomingHeader?: string | null): string {
  const candidate = incomingHeader?.trim();
  if (candidate && VALID_REQUEST_ID_PATTERN.test(candidate)) {
    return candidate;
  }
  return `req_${crypto.randomUUID()}`;
}

export function createSuccessEnvelope<T>(
  data: T,
  meta: ApiResponseMeta,
): ApiSuccessEnvelope<T> {
  return { data, meta };
}

export function createErrorEnvelope(
  code: ApiErrorCode,
  message: string,
  requestId: string,
  details?: Record<string, unknown>,
): ApiErrorEnvelope {
  const error: ApiErrorBody = { code, message, requestId };
  if (details !== undefined) {
    error.details = details;
  }
  return { error };
}

export interface JsonSuccessOptions {
  status?: number;
  requestId?: string;
  nextCursor?: string | null;
  hasMore?: boolean;
  headers?: HeadersInit;
}

export function jsonSuccess<T>(data: T, options: JsonSuccessOptions = {}): Response {
  const requestId = resolveRequestId(options.requestId);
  const meta: ApiResponseMeta = { requestId };

  if (options.nextCursor !== undefined) {
    meta.nextCursor = options.nextCursor;
  }
  if (options.hasMore !== undefined) {
    meta.hasMore = options.hasMore;
  }

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set(REQUEST_ID_HEADER, requestId);

  return new Response(JSON.stringify(createSuccessEnvelope(data, meta)), {
    status: options.status ?? 200,
    headers,
  });
}

export interface JsonErrorOptions {
  requestId?: string;
  details?: Record<string, unknown>;
  headers?: HeadersInit;
}

export function jsonError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options: JsonErrorOptions = {},
): Response {
  const requestId = resolveRequestId(options.requestId);
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set(REQUEST_ID_HEADER, requestId);

  return new Response(
    JSON.stringify(createErrorEnvelope(code, message, requestId, options.details)),
    {
      status,
      headers,
    },
  );
}
