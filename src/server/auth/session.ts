import 'server-only';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { getAuth } from '@/server/auth';
import { getServerEnv } from '@/server/env';
import { getDb } from '@/server/db';
import { projects } from '@/server/db/schema';
import { jsonError } from '@/shared/api/envelope';

export interface AuthSession {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
    freshAgeElapsed: boolean;
  };
}

/**
 * Centralized session check for all protected endpoints (AGENTS.md §4).
 * Returns `null` (caller responds 401) when no valid session exists.
 */
export async function getSession(): Promise<AuthSession | null> {
  const requestHeaders = await headers();
  // Next.js ReadonlyHeaders is a Web Headers instance; auth.api.getSession accepts it directly.
  // getAuth() lazily constructs Better Auth on first request (MS-01-safe build).
  const result = await getAuth().api.getSession({
    headers: new Headers(requestHeaders),
  });

  if (!result?.user || !result?.session) {
    return null;
  }

  const freshAgeMs = getServerEnv().SESSION_FRESH_AGE_SECONDS * 1_000;
  const createdAtMs = new Date(result.session.createdAt).getTime();
  const freshAgeElapsed =
    !Number.isFinite(createdAtMs) || Date.now() - createdAtMs >= freshAgeMs;

  return {
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      image: result.user.image ?? null,
    },
    session: {
      id: result.session.id,
      userId: result.session.userId,
      expiresAt: result.session.expiresAt,
      freshAgeElapsed,
    },
  };
}

/**
 * `requireSession()` for Route Handlers: returns the session or a 401 Response.
 */
export async function requireSession(): Promise<
  { ok: true; session: AuthSession } | { ok: false; response: Response }
> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      response: jsonError(401, 'UNAUTHENTICATED', 'Sign in to access this resource.'),
    };
  }
  return { ok: true, session };
}

/**
 * Centralized project ownership check (AGENTS.md §4):
 * `projects.owner_id = session.user.id`, 404 on missing or foreign IDs —
 * composite FKs never replace authorization.
 */
export async function requireProjectOwner(
  projectId: string,
  userId: string,
): Promise<
  { ok: true; project: { id: string; ownerId: string; title: string; stage: string; status: string } }
  | { ok: false; response: Response }
> {
  const db = getDb();
  const [project] = await db
    .select({
      id: projects.id,
      ownerId: projects.ownerId,
      title: projects.title,
      stage: projects.stage,
      status: projects.status,
    })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  // Missing OR foreign → uniform 404 (never leak existence).
  if (!project || project.ownerId !== userId) {
    return {
      ok: false,
      response: jsonError(404, 'NOT_FOUND', 'Project not found.'),
    };
  }

  return { ok: true, project };
}
