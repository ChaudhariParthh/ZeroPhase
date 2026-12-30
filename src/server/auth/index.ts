import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { getDb } from '@/server/db';
import * as schema from '@/server/db/schema';
import { getServerEnv } from '@/server/env';

export function createAuth() {
  const env = getServerEnv();

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    advanced: {
      // DATABASE.md §6: never persist raw client IP addresses in sessions;
      // ZeroPhase uses PostgreSQL HMAC rate limits instead of Better Auth's IP limiter.
      ipAddress: {
        disableIpTracking: true,
      },
    },
    database: drizzleAdapter(getDb(), {
      provider: 'pg',
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID || '',
        clientSecret: env.GOOGLE_CLIENT_SECRET || '',
      },
    },
    session: {
      freshAge: env.SESSION_FRESH_AGE_SECONDS,
    },
    user: {
      deleteUser: {
        enabled: true,
      },
    },
    databaseHooks: {
      user: {
        create: {
          // (user, context) => Promise<void> — per BetterAuthOptions["databaseHooks"]
          after: async user => {
            // Initialize default user_preferences on first sign-in (FR-003)
            const db = getDb();
            await db
              .insert(schema.userPreferences)
              .values({
                userId: user.id,
                defaultExperienceLevel: 'intermediate',
                defaultCodingAgent: 'cursor',
                themePreference: 'dark',
              })
              .onConflictDoNothing();
          },
        },
      },
      session: {
        create: {
          before: async session => {
            // Minimize IP/UA telemetry before DB insert (DATABASE.md §6)
            return {
              data: {
                ...session,
                ipAddress: null,
                userAgent: null,
              },
            };
          },
        },
      },
    },
  });
}

type ZeroPhaseAuth = ReturnType<typeof createAuth>;

let cachedAuth: ZeroPhaseAuth | undefined;

/**
 * Lazily constructs the Better Auth instance on first use (P05-T01).
 * Module-load-time construction would require DATABASE_URL during
 * `next build` page-data collection (MS-01 may still be pending in CI),
 * so the instance — and its Drizzle adapter/pool — initialize on first request.
 *
 * Enforces Google OAuth-only authentication with minimized session tracking
 * (API.md Section 2.1, DATABASE.md §6).
 */
export function getAuth(): ZeroPhaseAuth {
  if (!cachedAuth) {
    cachedAuth = createAuth();
  }
  return cachedAuth;
}
