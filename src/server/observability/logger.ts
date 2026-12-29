import 'server-only';
import pino, { type Logger, type LoggerOptions } from 'pino';

export const LOG_REDACTION_PATHS = [
  // HTTP auth & cookies
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-api-key"]',
  'res.headers["set-cookie"]',
  '*.authorization',
  '*.cookie',
  '*.setCookie',

  // Credentials, tokens, and secrets
  '*.password',
  '*.secret',
  '*.token',
  '*.accessToken',
  '*.access_token',
  '*.refreshToken',
  '*.refresh_token',
  '*.idToken',
  '*.id_token',
  '*.apiKey',
  '*.api_key',
  '*.clientSecret',
  '*.client_secret',
  'DATABASE_URL',
  'DATABASE_URL_UNPOOLED',
  'OPENROUTER_API_KEY',
  'BETTER_AUTH_SECRET',
  'GOOGLE_CLIENT_SECRET',
  'RATE_LIMIT_HMAC_SECRET',
  'RATE_LIMIT_HMAC_SECRET_PREVIOUS',
  '*.DATABASE_URL',
  '*.DATABASE_URL_UNPOOLED',
  '*.OPENROUTER_API_KEY',
  '*.BETTER_AUTH_SECRET',
  '*.GOOGLE_CLIENT_SECRET',
  '*.RATE_LIMIT_HMAC_SECRET',
  '*.RATE_LIMIT_HMAC_SECRET_PREVIOUS',

  // Sensitive user/project content (never logged)
  '*.prompt',
  '*.rawPrompt',
  '*.submittedText',
  '*.submitted_text',
  '*.contentMarkdown',
  '*.content_markdown',
  '*.rawIdea',
  '*.raw_idea',
  '*.errorLog',
] as const;

export function buildLoggerOptions(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  configuredLevel: string | undefined = process.env.LOG_LEVEL,
): LoggerOptions {
  const defaultLevel =
    nodeEnv === 'test' ? 'silent' : nodeEnv === 'production' ? 'info' : 'debug';

  return {
    level: configuredLevel?.trim() || defaultLevel,
    base: {
      service: 'zerophase',
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
      level(label) {
        return { level: label };
      },
    },
    redact: {
      paths: [...LOG_REDACTION_PATHS],
      censor: '[REDACTED]',
    },
  };
}

let rootLogger: Logger | undefined;

export function getLogger(): Logger {
  if (!rootLogger) {
    rootLogger = pino(buildLoggerOptions());
  }
  return rootLogger;
}

export function createRequestLogger(requestId: string): Logger {
  return getLogger().child({ requestId });
}
