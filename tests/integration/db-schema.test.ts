import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool, type PoolClient } from 'pg';

const dbUrl = process.env.DATABASE_URL_UNPOOLED;

describe.skipIf(!dbUrl)('PostgreSQL 15+ schema, triggers & composite FKs (MS-01)', () => {
  let pool: Pool;

  beforeAll(() => {
    pool = new Pool({ connectionString: dbUrl, max: 2 });
  });

  afterAll(async () => {
    await pool.end();
  });

  async function withRollback(fn: (client: PoolClient) => Promise<void>): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await fn(client);
    } finally {
      await client.query('ROLLBACK').catch(() => undefined);
      client.release();
    }
  }

  async function expectRejected(
    client: PoolClient,
    sql: string,
    params: unknown[],
    pattern: RegExp,
  ): Promise<void> {
    await client.query('SAVEPOINT expect_reject');
    let caught: unknown;
    try {
      await client.query(sql, params);
    } catch (error) {
      caught = error;
    } finally {
      await client.query('ROLLBACK TO SAVEPOINT expect_reject');
    }
    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toMatch(pattern);
  }

  async function seedUserProject(client: PoolClient) {
    const suffix = randomUUID();
    const userId = `test_user_${suffix}`;
    const email = `test-${suffix}@zerophase.test`;
    await client.query(`INSERT INTO users (id, name, email) VALUES ($1, 'Test User', $2)`, [
      userId,
      email,
    ]);
    const project = await client.query<{ id: string }>(
      `INSERT INTO projects (owner_id, title, raw_idea, experience_level)
       VALUES ($1, 'Test Project', 'Test raw idea', 'intermediate')
       RETURNING id`,
      [userId],
    );
    const projectId = project.rows[0]!.id;
    const doc = await client.query<{ id: string }>(
      `INSERT INTO project_documents (project_id, doc_type) VALUES ($1, 'PRD') RETURNING id`,
      [projectId],
    );
    return { userId, projectId, docId: doc.rows[0]!.id };
  }

  async function seedDocumentVersion(
    client: PoolClient,
    projectId: string,
    docId: string,
    versionNumber: number,
    generationAttemptId: string | null = null,
  ): Promise<string> {
    const res = await client.query<{ id: string }>(
      `INSERT INTO document_versions
         (document_id, project_id, version_number, content_markdown, content_sha256, origin, generation_attempt_id)
       VALUES ($1, $2, $3, '# PRD', repeat('a', 64), 'ai_generated', $4)
       RETURNING id`,
      [docId, projectId, versionNumber, generationAttemptId],
    );
    return res.rows[0]!.id;
  }

  it('verifies PG 15+ version, all 23 tables, triggers, sequence & partial indexes', async () => {
    const versionRes = await pool.query<{ version_num: string }>(
      "SELECT current_setting('server_version_num') AS version_num;",
    );
    expect(Number(versionRes.rows[0]?.version_num)).toBeGreaterThanOrEqual(150_000);

    const tablesRes = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE';`,
    );
    expect(Number(tablesRes.rows[0]?.count)).toBe(23);

    const triggers = await pool.query<{ trigger_name: string }>(
      `SELECT trigger_name FROM information_schema.triggers
       WHERE trigger_schema = 'public' ORDER BY trigger_name;`,
    );
    expect(triggers.rows.map(r => r.trigger_name)).toEqual([
      'doc_dependency_snapshots_no_update_trigger',
      'document_versions_immutable_trigger',
    ]);

    const sequence = await pool.query(
      `SELECT 1 FROM pg_sequences WHERE schemaname = 'public' AND sequencename = 'generation_fencing_seq';`,
    );
    expect(sequence.rowCount).toBe(1);

    const partialIndexes = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM pg_indexes
       WHERE schemaname = 'public' AND indexdef ILIKE '% WHERE %';`,
    );
    expect(Number(partialIndexes.rows[0]?.count)).toBeGreaterThanOrEqual(5);
  });

  it('enforces document_versions immutability and allows only approved_at + generation_attempt_id transitions', async () => {
    await withRollback(async client => {
      const { userId, projectId, docId } = await seedUserProject(client);
      const attempt = await client.query<{ id: string }>(
        `INSERT INTO generation_attempts
           (user_id, project_id, workflow_type, target_key, fencing_token, model_tier, prompt_template_version, lease_expires_at)
         VALUES ($1, $2, 'blueprint_doc', 'PRD', nextval('generation_fencing_seq'), 'fast', 'v1', now() + interval '5 minutes')
         RETURNING id`,
        [userId, projectId],
      );
      const attemptId = attempt.rows[0]!.id;
      const versionId = await seedDocumentVersion(client, projectId, docId, 1, attemptId);

      await expectRejected(
        client,
        `UPDATE document_versions SET content_markdown = '# Tampered' WHERE id = $1`,
        [versionId],
        /immutable/i,
      );
      await expectRejected(
        client,
        `UPDATE document_versions SET origin = 'user_edit' WHERE id = $1`,
        [versionId],
        /immutable/i,
      );
      await expectRejected(
        client,
        `UPDATE document_versions SET version_number = 2 WHERE id = $1`,
        [versionId],
        /immutable/i,
      );
      // First approval transition NULL -> timestamp is allowed.
      await client.query(`UPDATE document_versions SET approved_at = now() WHERE id = $1`, [
        versionId,
      ]);
      // Second modification to approved_at is rejected (including reverting to NULL).
      await expectRejected(
        client,
        `UPDATE document_versions SET approved_at = now() + interval '1 minute' WHERE id = $1`,
        [versionId],
        /approved_at/i,
      );
      await expectRejected(
        client,
        `UPDATE document_versions SET approved_at = NULL WHERE id = $1`,
        [versionId],
        /approved_at/i,
      );

      // generation_attempt_id may only be cleared to NULL, never reassigned to non-null.
      await client.query(`UPDATE document_versions SET generation_attempt_id = NULL WHERE id = $1`, [
        versionId,
      ]);
      await expectRejected(
        client,
        `UPDATE document_versions SET generation_attempt_id = $2 WHERE id = $1`,
        [versionId, attemptId],
        /generation_attempt_id/i,
      );
    });
  });

  it('rejects updates to append-only document_dependency_snapshots', async () => {
    await withRollback(async client => {
      const { projectId, docId } = await seedUserProject(client);
      const upstreamDoc = await client.query<{ id: string }>(
        `INSERT INTO project_documents (project_id, doc_type) VALUES ($1, 'DESIGN') RETURNING id`,
        [projectId],
      );
      const v1 = await seedDocumentVersion(client, projectId, docId, 1);
      const v2 = await seedDocumentVersion(client, projectId, upstreamDoc.rows[0]!.id, 1);
      const snap = await client.query<{ id: string }>(
        `INSERT INTO document_dependency_snapshots
           (project_id, document_version_id, upstream_document_version_id, upstream_doc_type)
         VALUES ($1, $2, $3, 'DESIGN') RETURNING id`,
        [projectId, v1, v2],
      );
      await expectRejected(
        client,
        `UPDATE document_dependency_snapshots SET upstream_doc_type = 'PRD' WHERE id = $1`,
        [snap.rows[0]!.id],
        /append-only/i,
      );
    });
  });

  it('rejects cross-project composite FK references', async () => {
    await withRollback(async client => {
      const projectA = await seedUserProject(client);
      const projectB = await seedUserProject(client);
      await expectRejected(
        client,
        `INSERT INTO document_versions
           (document_id, project_id, version_number, content_markdown, content_sha256, origin)
         VALUES ($1, $2, 1, '# Cross-project', repeat('b', 64), 'ai_generated')`,
        [projectA.docId, projectB.projectId],
        /document_versions_doc_project_fk|foreign key/i,
      );
    });
  });

  it('cascades deletes for project and user ownership chains', async () => {
    await withRollback(async client => {
      const { projectId, docId } = await seedUserProject(client);
      await seedDocumentVersion(client, projectId, docId, 1);

      await client.query(`DELETE FROM projects WHERE id = $1`, [projectId]);
      const remainingVersions = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM document_versions WHERE project_id = $1`,
        [projectId],
      );
      const remainingDocs = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM project_documents WHERE project_id = $1`,
        [projectId],
      );
      expect(Number(remainingVersions.rows[0]?.count)).toBe(0);
      expect(Number(remainingDocs.rows[0]?.count)).toBe(0);

      const second = await seedUserProject(client);
      await client.query(`DELETE FROM users WHERE id = $1`, [second.userId]);
      const remainingProjects = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM projects WHERE owner_id = $1`,
        [second.userId],
      );
      expect(Number(remainingProjects.rows[0]?.count)).toBe(0);
    });
  });
});
