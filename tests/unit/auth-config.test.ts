import { beforeEach, describe, expect, it, vi } from 'vitest';

const captured = vi.hoisted(() => ({
  options: null as Record<string, unknown> | null,
  insertValues: [] as unknown[],
  onConflictDoNothing: vi.fn(async () => undefined),
}));

vi.mock('better-auth', () => ({
  betterAuth: vi.fn((options: Record<string, unknown>) => {
    captured.options = options;
    return { options };
  }),
}));

vi.mock('better-auth/adapters/drizzle', () => ({
  drizzleAdapter: vi.fn(() => ({})),
}));

vi.mock('@/server/db', () => ({
  getDb: () => ({
    insert: () => ({
      values: (values: unknown) => {
        captured.insertValues.push(values);
        return { onConflictDoNothing: captured.onConflictDoNothing };
      },
    }),
  }),
}));

vi.mock('@/server/env', () => ({
  getServerEnv: () => ({
    BETTER_AUTH_URL: 'http://localhost:3000',
    BETTER_AUTH_SECRET: 'test-secret',
    GOOGLE_CLIENT_ID: 'test-client-id',
    GOOGLE_CLIENT_SECRET: 'test-client-secret',
    SESSION_FRESH_AGE_SECONDS: 900,
  }),
}));

describe('auth configuration (P05-T01)', () => {
  beforeEach(() => {
    captured.insertValues = [];
  });

  it('configures Google OAuth only, baseURL, freshAge, deleteUser and IP tracking disabled', async () => {
    const { createAuth } = await import('@/server/auth');
    createAuth();
    const options = captured.options as {
      baseURL: string;
      socialProviders: { google: { clientId: string; clientSecret: string } };
      emailAndPassword?: unknown;
      advanced: { ipAddress: { disableIpTracking: boolean } };
      session: { freshAge: number };
      user: { deleteUser: { enabled: boolean } };
    };
    expect(options.baseURL).toBe('http://localhost:3000');
    expect(options.socialProviders.google).toEqual({
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret',
    });
    expect(options.emailAndPassword).toBeUndefined();
    expect(options.advanced.ipAddress.disableIpTracking).toBe(true);
    expect(options.session.freshAge).toBe(900);
    expect(options.user.deleteUser.enabled).toBe(true);
  });

  it('minimizes IP and user agent in session.create.before hook', async () => {
    const { createAuth } = await import('@/server/auth');
    createAuth();
    const options = captured.options as {
      databaseHooks: {
        session: {
          create: {
            before: (session: Record<string, unknown>) => Promise<{ data: Record<string, unknown> }>;
          };
        };
      };
    };
    const result = await options.databaseHooks.session.create.before({
      token: 'tok_123',
      userId: 'user_1',
      ipAddress: '203.0.113.10',
      userAgent: 'Mozilla/5.0',
    });
    expect(result.data).toMatchObject({
      token: 'tok_123',
      userId: 'user_1',
      ipAddress: null,
      userAgent: null,
    });
  });

  it('creates default user_preferences after first user creation', async () => {
    const { createAuth } = await import('@/server/auth');
    createAuth();
    const options = captured.options as {
      databaseHooks: {
        user: { create: { after: (user: { id: string }) => Promise<void> } };
      };
    };
    await options.databaseHooks.user.create.after({ id: 'user_new' });
    expect(captured.insertValues).toContainEqual({
      userId: 'user_new',
      defaultExperienceLevel: 'intermediate',
      defaultCodingAgent: 'cursor',
      themePreference: 'dark',
    });
    expect(captured.onConflictDoNothing).toHaveBeenCalled();
  });
});
