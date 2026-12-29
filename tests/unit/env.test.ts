import { describe, expect, it } from 'vitest';
import { parseServerEnv } from '@/server/env';

describe('parseServerEnv', () => {
  it('defaults to mock mode without requiring external credentials', () => {
    const env = parseServerEnv({});

    expect(env.NODE_ENV).toBe('development');
    expect(env.AI_PROVIDER).toBe('mock');
    expect(env.OPENROUTER_DYNAMIC_ROUTER_ENABLED).toBe(false);
    expect(env.OPENROUTER_ALLOW_TRAINING).toBe(false);
    expect(env.OPENROUTER_GLOBAL_RPD_LIMIT).toBe(45);
    expect(env.OPENROUTER_GLOBAL_RPM_LIMIT).toBe(15);
    expect(env.BETA_MAX_USER_REQUESTS_PER_DAY).toBe(20);
    expect(env.BETA_MAX_CONCURRENT_GENS_PER_USER).toBe(1);
    expect(env.AI_MAX_SCHEMA_REPAIR_RETRIES).toBe(1);
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.GOOGLE_CLIENT_ID).toBeUndefined();
    expect(env.OPENROUTER_API_KEY).toBeUndefined();
  });

  it('rejects enabling openrouter/free dynamic router', () => {
    expect(() =>
      parseServerEnv({
        OPENROUTER_DYNAMIC_ROUTER_ENABLED: 'true',
      }),
    ).toThrow(/OPENROUTER_DYNAMIC_ROUTER_ENABLED/);
  });

  it('rejects enabling training data collection', () => {
    expect(() =>
      parseServerEnv({
        OPENROUTER_ALLOW_TRAINING: 'true',
      }),
    ).toThrow(/OPENROUTER_ALLOW_TRAINING/);
  });

  it('rejects non-:free models and openrouter/free in allowlist', () => {
    expect(() =>
      parseServerEnv({
        OPENROUTER_ALLOWED_FREE_MODELS: 'openai/gpt-4o,meta-llama/llama-3:free',
      }),
    ).toThrow(/only explicit ":free"/i);

    expect(() =>
      parseServerEnv({
        OPENROUTER_ALLOWED_FREE_MODELS: 'openrouter/free',
      }),
    ).toThrow(/openrouter\/free/);
  });

  it('requires API key, allowlist, and matching :free models when AI_PROVIDER=openrouter', () => {
    expect(() =>
      parseServerEnv({
        AI_PROVIDER: 'openrouter',
      }),
    ).toThrow(/OPENROUTER_API_KEY/);

    expect(() =>
      parseServerEnv({
        AI_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: 'test-key-not-real',
        OPENROUTER_ALLOWED_FREE_MODELS: 'vendor/fast-model:free',
        OPENROUTER_MODEL_FAST: 'vendor/fast-model:free',
        OPENROUTER_MODEL_REASONING: 'vendor/other-model:free',
      }),
    ).toThrow(/OPENROUTER_ALLOWED_FREE_MODELS/);
  });

  it('accepts a valid openrouter :free configuration', () => {
    const env = parseServerEnv({
      AI_PROVIDER: 'openrouter',
      OPENROUTER_API_KEY: 'test-key-not-real',
      OPENROUTER_ALLOWED_FREE_MODELS: 'vendor/fast-model:free, vendor/reasoning:free',
      OPENROUTER_MODEL_FAST: 'vendor/fast-model:free',
      OPENROUTER_MODEL_REASONING: 'vendor/reasoning:free',
      OPENROUTER_DYNAMIC_ROUTER_ENABLED: 'false',
      OPENROUTER_ALLOW_TRAINING: 'false',
    });

    expect(env.AI_PROVIDER).toBe('openrouter');
    expect(env.OPENROUTER_ALLOWED_FREE_MODELS).toEqual([
      'vendor/fast-model:free',
      'vendor/reasoning:free',
    ]);
  });

  it('rejects invalid integer values and out-of-range OpenRouter caps', () => {
    expect(() =>
      parseServerEnv({
        OPENROUTER_GLOBAL_RPD_LIMIT: '51',
      }),
    ).toThrow(/OPENROUTER_GLOBAL_RPD_LIMIT/);

    expect(() =>
      parseServerEnv({
        OPENROUTER_GLOBAL_RPM_LIMIT: 'not-a-number',
      }),
    ).toThrow(/OPENROUTER_GLOBAL_RPM_LIMIT/);
  });
});
