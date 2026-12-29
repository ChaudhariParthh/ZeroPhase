import { Writable } from 'node:stream';
import pino from 'pino';
import { describe, expect, it } from 'vitest';
import { buildLoggerOptions, LOG_REDACTION_PATHS } from '@/server/observability/logger';

describe('structured logger', () => {
  it('redacts sensitive secrets, headers, and user content', () => {
    const chunks: string[] = [];
    const destination = new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(String(chunk));
        callback();
      },
    });

    const logger = pino(buildLoggerOptions('production', 'info'), destination);
    logger.info(
      {
        req: {
          headers: {
            authorization: 'Bearer secret-token',
            cookie: 'session=abc123',
          },
        },
        nested: {
          apiKey: 'sk-test-secret',
          password: 'super-secret-password',
          submittedText: 'raw pasted error log',
          contentMarkdown: '# Secret blueprint',
          safeField: 'visible-value',
        },
        OPENROUTER_API_KEY: 'or-secret',
      },
      'test log event',
    );

    const parsed = JSON.parse(chunks.join('')) as Record<string, unknown>;
    expect(parsed.service).toBe('zerophase');
    expect(parsed.level).toBe('info');
    expect(parsed.OPENROUTER_API_KEY).toBe('[REDACTED]');

    const req = parsed.req as { headers: Record<string, string> };
    expect(req.headers.authorization).toBe('[REDACTED]');
    expect(req.headers.cookie).toBe('[REDACTED]');

    const nested = parsed.nested as Record<string, string>;
    expect(nested.apiKey).toBe('[REDACTED]');
    expect(nested.password).toBe('[REDACTED]');
    expect(nested.submittedText).toBe('[REDACTED]');
    expect(nested.contentMarkdown).toBe('[REDACTED]');
    expect(nested.safeField).toBe('visible-value');
    expect(LOG_REDACTION_PATHS.length).toBeGreaterThan(10);
  });
});
