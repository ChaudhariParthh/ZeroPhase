/**
 * Idempotent development-only seed script (DATABASE.md §7.4).
 * Uses ZeroPhase itself as the illustrative project. NEVER execute in production.
 */
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DOC_TYPES } from '@/shared/constants/documents';
import * as schema from './schema';

export async function runDevSeed(connectionString: string): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run dev seed script in production.');
  }

  const pool = new Pool({ connectionString, max: 2 });
  const db = drizzle(pool, { schema });

  try {
    const seedUserId = 'seed_user_zerophase_dev';
    const seedProjectTitle = 'ZeroPhase (Illustrative Dev Seed)';

    await db
      .insert(schema.users)
      .values({
        id: seedUserId,
        name: 'ZeroPhase Builder',
        email: 'dev-seed@zerophase.local',
        emailVerified: true,
      })
      .onConflictDoNothing();

    await db
      .insert(schema.userPreferences)
      .values({
        userId: seedUserId,
        defaultExperienceLevel: 'intermediate',
        defaultCodingAgent: 'cursor',
        themePreference: 'dark',
      })
      .onConflictDoNothing();

    const existing = await db
      .select({ id: schema.projects.id })
      .from(schema.projects)
      .where(eq(schema.projects.ownerId, seedUserId));

    if (existing.length === 0) {
      await db.transaction(async tx => {
        const [project] = await tx
          .insert(schema.projects)
          .values({
            ownerId: seedUserId,
            title: seedProjectTitle,
            rawIdea:
              'Architectural software planning platform that guides builders from idea to discovery, six blueprint documents, roadmap, and coding-agent prompts.',
            objectives: 'Strict zero-cost controlled beta with honest self-reported status.',
            constraints: 'Neon Free, Render Free, OpenRouter Free (:free allowlist).',
            experienceLevel: 'intermediate',
            targetAudience: 'Solo developers and AI-assisted builders',
            targetCodingAgent: 'cursor',
            stage: 'discovery',
            status: 'active',
          })
          .returning({ id: schema.projects.id });

        if (!project) return;

        await tx.insert(schema.projectDocuments).values(
          DOC_TYPES.map(docType => ({
            projectId: project.id,
            docType,
            status: 'not_generated',
          })),
        );

        await tx.insert(schema.workflowEvents).values({
          projectId: project.id,
          actorUserId: seedUserId,
          eventType: 'project_created',
          entityType: 'project',
          entityId: project.id,
          metadata: { source: 'dev_seed' },
        });
      });
    }
  } finally {
    await pool.end();
  }
}
