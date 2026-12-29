import 'server-only';
import { z } from 'zod';

const optionalTrimmedString = z
  .string()
  .optional()
  .transform(value => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const optionalUrlString = z
  .string()
  .optional()
  .transform(value => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  })
  .pipe(z.url().optional());

const booleanFromEnv = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((value, ctx) => {
      if (value === undefined || value.trim() === '') {
        return defaultValue;
      }
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true') return true;
      if (normalized === 'false') return false;
      ctx.addIssue({
        code: 'custom',
        message: `Expected "true" or "false", received "${value}"`,
      });
      return z.NEVER;
    });

const intFromEnv = (defaultValue: number, min: number, max?: number) => {
  let schema = z.number().int().min(min);
  if (max !== undefined) {
    schema = schema.max(max);
  }
  return z
    .string()
    .optional()
    .transform((value, ctx) => {
      const trimmed = value?.trim();
      if (!trimmed) return defaultValue;
      const parsed = Number(trimmed);
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
        ctx.addIssue({
          code: 'custom',
          message: `Expected an integer, received "${value}"`,
        });
        return z.NEVER;
      }
      return parsed;
    })
    .pipe(schema);
};

const commaSeparatedList = z
  .string()
  .optional()
  .transform(value => {
    if (!value) return [];
    return value
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  });

const isAllowedFreeModelId = (modelId: string): boolean =>
  modelId !== 'openrouter/free' && modelId.endsWith(':free');

export const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    NEXT_PUBLIC_APP_URL: z
      .string()
      .optional()
      .transform(value => value?.trim() || 'http://localhost:3000')
      .pipe(z.url()),

    // Database (PostgreSQL 15+ — required starting P04)
    DATABASE_URL: optionalTrimmedString,
    DATABASE_URL_UNPOOLED: optionalTrimmedString,

    // Better Auth — Google OAuth only for MVP (required starting P05)
    BETTER_AUTH_SECRET: optionalTrimmedString,
    BETTER_AUTH_URL: z
      .string()
      .optional()
      .transform(value => value?.trim() || 'http://localhost:3000')
      .pipe(z.url()),
    GOOGLE_CLIENT_ID: optionalTrimmedString,
    GOOGLE_CLIENT_SECRET: optionalTrimmedString,
    SESSION_FRESH_AGE_SECONDS: intFromEnv(900, 60, 86_400),

    // Rate Limiting (PostgreSQL HMAC-SHA-256 — required starting P05)
    RATE_LIMIT_HMAC_SECRET: optionalTrimmedString,
    RATE_LIMIT_HMAC_KEY_VERSION: intFromEnv(1, 1, 32_767),
    RATE_LIMIT_HMAC_SECRET_PREVIOUS: optionalTrimmedString,

    // AI Provider (AiGateway) — mock by default in local dev & CI
    AI_PROVIDER: z.enum(['mock', 'openrouter']).default('mock'),
    OPENROUTER_API_KEY: optionalTrimmedString,
    OPENROUTER_ALLOWED_FREE_MODELS: commaSeparatedList,
    OPENROUTER_MODEL_FAST: optionalTrimmedString,
    OPENROUTER_MODEL_REASONING: optionalTrimmedString,
    OPENROUTER_DYNAMIC_ROUTER_ENABLED: booleanFromEnv(false),
    OPENROUTER_ALLOW_TRAINING: booleanFromEnv(false),

    // Provisional configurable quotas & timeouts (₹0 controlled beta)
    OPENROUTER_GLOBAL_RPD_LIMIT: intFromEnv(45, 1, 50),
    OPENROUTER_GLOBAL_RPM_LIMIT: intFromEnv(15, 1, 20),
    BETA_MAX_USER_REQUESTS_PER_DAY: intFromEnv(20, 1, 1_000),
    BETA_MAX_CONCURRENT_GENS_PER_USER: intFromEnv(1, 1, 10),
    BETA_MAX_PROJECTS_PER_USER: intFromEnv(5, 1, 100),
    AI_MAX_SCHEMA_REPAIR_RETRIES: intFromEnv(1, 0, 3),

    RATE_LIMIT_AI_PER_MIN: intFromEnv(10, 1, 600),
    RATE_LIMIT_AUTH_PER_MIN: intFromEnv(20, 1, 600),

    AI_TIMEOUT_DISCOVERY_SEC: intFromEnv(60, 5, 300),
    AI_TIMEOUT_PRODUCT_DEF_SEC: intFromEnv(120, 5, 300),
    AI_TIMEOUT_DOC_SEC: intFromEnv(180, 5, 300),
    AI_TIMEOUT_ROADMAP_SEC: intFromEnv(180, 5, 300),
    AI_TIMEOUT_PROMPT_SEC: intFromEnv(120, 5, 300),
    AI_TIMEOUT_FEEDBACK_SEC: intFromEnv(120, 5, 300),

    // Observability (optional locally; required at P14)
    SENTRY_DSN: optionalUrlString,
    NEXT_PUBLIC_SENTRY_DSN: optionalUrlString,
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .optional(),
  })
  .superRefine((env, ctx) => {
    if (env.OPENROUTER_DYNAMIC_ROUTER_ENABLED) {
      ctx.addIssue({
        code: 'custom',
        path: ['OPENROUTER_DYNAMIC_ROUTER_ENABLED'],
        message:
          'OPENROUTER_DYNAMIC_ROUTER_ENABLED must remain false (openrouter/free dynamic router is disabled).',
      });
    }

    if (env.OPENROUTER_ALLOW_TRAINING) {
      ctx.addIssue({
        code: 'custom',
        path: ['OPENROUTER_ALLOW_TRAINING'],
        message:
          'OPENROUTER_ALLOW_TRAINING must remain false to enforce non-training provider routing.',
      });
    }

    for (const modelId of env.OPENROUTER_ALLOWED_FREE_MODELS) {
      if (!isAllowedFreeModelId(modelId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['OPENROUTER_ALLOWED_FREE_MODELS'],
          message: `Model "${modelId}" is rejected. Only explicit ":free" model IDs are permitted (never "openrouter/free" or paid models).`,
        });
      }
    }

    if (env.AI_PROVIDER === 'openrouter') {
      if (!env.OPENROUTER_API_KEY) {
        ctx.addIssue({
          code: 'custom',
          path: ['OPENROUTER_API_KEY'],
          message: 'OPENROUTER_API_KEY is required when AI_PROVIDER="openrouter".',
        });
      }

      if (env.OPENROUTER_ALLOWED_FREE_MODELS.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['OPENROUTER_ALLOWED_FREE_MODELS'],
          message:
            'OPENROUTER_ALLOWED_FREE_MODELS must list at least one ":free" model when AI_PROVIDER="openrouter".',
        });
      }

      const allowlist = new Set(env.OPENROUTER_ALLOWED_FREE_MODELS);

      for (const field of ['OPENROUTER_MODEL_FAST', 'OPENROUTER_MODEL_REASONING'] as const) {
        const modelId = env[field];
        if (!modelId) {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: `${field} is required when AI_PROVIDER="openrouter".`,
          });
        } else if (!isAllowedFreeModelId(modelId)) {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: `${field} ("${modelId}") must end with ":free" and cannot be "openrouter/free".`,
          });
        } else if (!allowlist.has(modelId)) {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: `${field} ("${modelId}") must be included in OPENROUTER_ALLOWED_FREE_MODELS.`,
          });
        }
      }
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(rawEnv: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(rawEnv);
  if (!result.success) {
    const formattedIssues = result.error.issues
      .map(issue => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid server environment configuration: ${formattedIssues}`);
  }
  return result.data;
}

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = parseServerEnv(process.env);
  }
  return cachedEnv;
}

export function resetServerEnvCacheForTests(): void {
  cachedEnv = undefined;
}
