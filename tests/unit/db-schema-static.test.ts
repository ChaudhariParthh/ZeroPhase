import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getTableName, is } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import * as schema from '@/server/db/schema';

const EXPECTED_TABLES = [
  'users',
  'sessions',
  'accounts',
  'verifications',
  'user_preferences',
  'projects',
  'discovery_rounds',
  'product_definitions',
  'decision_log_entries',
  'project_documents',
  'document_versions',
  'document_dependency_snapshots',
  'generation_attempts',
  'usage_quota_periods',
  'quota_reservations',
  'rate_limit_buckets',
  'roadmaps',
  'roadmap_phases',
  'roadmap_tasks',
  'task_dependencies',
  'prompt_records',
  'agent_feedback_entries',
  'workflow_events',
] as const;

describe('Phase 04 Drizzle schema & SQL migration (static)', () => {
  it('defines exactly the 23 approved PostgreSQL tables', () => {
    const tables = (Object.values(schema) as unknown[])
      .filter((value): value is PgTable => is(value, PgTable))
      .map(table => getTableName(table))
      .sort();

    expect(tables).toEqual([...EXPECTED_TABLES].sort());
    expect(tables).toHaveLength(23);
  });

  it('includes fencing sequence, circular FKs, PG 15+ set-null, and immutability triggers', () => {
    const sql = readFileSync(
      path.resolve(process.cwd(), 'drizzle/0000_yielding_vance_astro.sql'),
      'utf-8',
    );

    expect(sql).toContain('CREATE SEQUENCE "public"."generation_fencing_seq"');
    expect(sql).toContain('project_documents_current_version_fk');
    expect(sql).toContain('project_documents_approved_version_fk');
    expect(sql).toContain('ON DELETE SET NULL ("related_version_id")');
    expect(sql).toContain('ON DELETE SET NULL ("parent_prompt_id")');
    expect(sql).toContain('ON DELETE SET NULL ("follow_up_prompt_id")');
    expect(sql).toContain('document_versions_immutable_trigger');
    expect(sql).toContain('doc_dependency_snapshots_no_update_trigger');
    expect(sql).toContain('gen_attempts_active_lock');
  });
});
