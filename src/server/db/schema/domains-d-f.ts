import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgSequence,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { projects, users } from './domains-a-c';

export const generationFencingSeq = pgSequence('generation_fencing_seq', {
  startWith: 1,
  increment: 1,
});

// ============================================================================
// Domain D — AI Generation Recovery, Fencing, Quotas & Rate Limiting (4 Tables)
// ============================================================================

export const generationAttempts = pgTable(
  'generation_attempts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    workflowType: text('workflow_type').notNull(),
    targetKey: text('target_key').notNull(),
    idempotencyKey: text('idempotency_key'),
    requestFingerprint: text('request_fingerprint'),
    fencingToken: bigint('fencing_token', { mode: 'bigint' }).notNull(),
    status: text('status').notNull().default('running'),
    attemptNumber: integer('attempt_number').notNull().default(1),
    dependencySnapshot: jsonb('dependency_snapshot'),
    checkpointRef: jsonb('checkpoint_ref'),
    errorCode: text('error_code'),
    errorSummary: text('error_summary'),
    aiProvider: text('ai_provider'),
    modelTier: text('model_tier').notNull(),
    modelId: text('model_id'),
    promptTemplateVersion: text('prompt_template_version').notNull(),
    inputTokens: integer('input_tokens'),
    outputTokens: integer('output_tokens'),
    estimatedCostMicros: bigint('estimated_cost_micros', { mode: 'bigint' }),
    leaseExpiresAt: timestamp('lease_expires_at', { withTimezone: true }).notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    uniqueIndex('gen_attempts_active_lock')
      .on(table.projectId, table.targetKey)
      .where(sql`${table.status} = 'running'`),
    uniqueIndex('gen_attempts_user_idempotency_unique')
      .on(table.userId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    index('gen_attempts_project_workflow_created_idx').on(
      table.projectId,
      table.workflowType,
      table.createdAt.desc(),
    ),
    index('gen_attempts_lease_running_idx')
      .on(table.leaseExpiresAt)
      .where(sql`${table.status} = 'running'`),
    index('gen_attempts_project_target_token_idx').on(
      table.projectId,
      table.targetKey,
      table.fencingToken.desc(),
    ),
    check(
      'gen_attempts_workflow_check',
      sql`${table.workflowType} IN ('discovery_round','product_definition','blueprint_doc','roadmap','task_prompt','feedback_analysis')`,
    ),
    check(
      'gen_attempts_status_check',
      sql`${table.status} IN ('running','completed','failed','cancelled','stale')`,
    ),
    check('gen_attempts_number_check', sql`${table.attemptNumber} >= 1`),
    check(
      'gen_attempts_model_tier_check',
      sql`${table.modelTier} IN ('fast','reasoning')`,
    ),
    check(
      'gen_attempts_input_tokens_check',
      sql`${table.inputTokens} IS NULL OR ${table.inputTokens} >= 0`,
    ),
    check(
      'gen_attempts_output_tokens_check',
      sql`${table.outputTokens} IS NULL OR ${table.outputTokens} >= 0`,
    ),
  ],
);

export const usageQuotaPeriods = pgTable(
  'usage_quota_periods',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    aiGenerationsUsed: integer('ai_generations_used').notNull().default(0),
    aiGenerationsReserved: integer('ai_generations_reserved').notNull().default(0),
    aiGenerationsLimit: integer('ai_generations_limit'),
    projectsLimit: integer('projects_limit'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('usage_quota_periods_user_window_unique').on(
      table.userId,
      table.periodStart,
      table.periodEnd,
    ),
    check('usage_quota_window_check', sql`${table.periodEnd} > ${table.periodStart}`),
    check('usage_quota_used_check', sql`${table.aiGenerationsUsed} >= 0`),
    check('usage_quota_reserved_check', sql`${table.aiGenerationsReserved} >= 0`),
  ],
);

export const quotaReservations = pgTable(
  'quota_reservations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    quotaPeriodId: uuid('quota_period_id')
      .notNull()
      .references(() => usageQuotaPeriods.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    generationAttemptId: uuid('generation_attempt_id')
      .notNull()
      .references(() => generationAttempts.id, { onDelete: 'cascade' }),
    fencingToken: bigint('fencing_token', { mode: 'bigint' }).notNull(),
    units: integer('units').notNull().default(1),
    status: text('status').notNull().default('reserved'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('quota_reservations_attempt_unique').on(table.generationAttemptId),
    index('quota_reservations_period_status_idx').on(table.quotaPeriodId, table.status),
    index('quota_reservations_expires_reserved_idx')
      .on(table.expiresAt)
      .where(sql`${table.status} = 'reserved'`),
    check('quota_reservations_units_check', sql`${table.units} > 0`),
    check(
      'quota_reservations_status_check',
      sql`${table.status} IN ('reserved','settled','released','expired')`,
    ),
  ],
);

export const rateLimitBuckets = pgTable(
  'rate_limit_buckets',
  {
    scope: text('scope').notNull(),
    identifierHash: text('identifier_hash').notNull(),
    keyVersion: smallint('key_version').notNull().default(1),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    windowSeconds: integer('window_seconds').notNull(),
    requestCount: integer('request_count').notNull().default(1),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    primaryKey({
      name: 'rate_limit_buckets_pk',
      columns: [table.scope, table.identifierHash, table.keyVersion, table.windowStart],
    }),
    index('rate_limit_buckets_expires_idx').on(table.expiresAt),
    check('rate_limit_window_seconds_check', sql`${table.windowSeconds} > 0`),
    check('rate_limit_request_count_check', sql`${table.requestCount} >= 0`),
  ],
);

// ============================================================================
// Domain E — Implementation Roadmap, Tasks & Dependencies (4 Tables)
// ============================================================================

export const roadmaps = pgTable(
  'roadmaps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    status: text('status').notNull().default('active'),
    sourceDocVersions: jsonb('source_doc_versions').notNull(),
    generationAttemptId: uuid('generation_attempt_id').references(
      () => generationAttempts.id,
      { onDelete: 'set null' },
    ),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('roadmaps_project_version_unique').on(table.projectId, table.version),
    unique('roadmaps_id_project_unique').on(table.id, table.projectId),
    uniqueIndex('roadmaps_single_active_idx')
      .on(table.projectId)
      .where(sql`${table.status} IN ('active','out_of_sync')`),
    check('roadmaps_version_check', sql`${table.version} >= 1`),
    check(
      'roadmaps_status_check',
      sql`${table.status} IN ('active','out_of_sync','superseded')`,
    ),
  ],
);

export const roadmapPhases = pgTable(
  'roadmap_phases',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roadmapId: uuid('roadmap_id').notNull(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    orderIndex: integer('order_index').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    milestoneSummary: text('milestone_summary'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'roadmap_phases_roadmap_project_fk',
      columns: [table.roadmapId, table.projectId],
      foreignColumns: [roadmaps.id, roadmaps.projectId],
    }).onDelete('cascade'),
    unique('roadmap_phases_roadmap_order_unique').on(table.roadmapId, table.orderIndex),
    unique('roadmap_phases_id_project_unique').on(table.id, table.projectId),
    unique('roadmap_phases_id_roadmap_project_unique').on(
      table.id,
      table.roadmapId,
      table.projectId,
    ),
    check('roadmap_phases_order_check', sql`${table.orderIndex} >= 0`),
  ],
);

export const roadmapTasks = pgTable(
  'roadmap_tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    phaseId: uuid('phase_id').notNull(),
    roadmapId: uuid('roadmap_id').notNull(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    taskCode: text('task_code').notNull(),
    orderIndex: integer('order_index').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    acceptanceCriteria: jsonb('acceptance_criteria').notNull().default(sql`'[]'::jsonb`),
    status: text('status').notNull().default('not_started'),
    userNotes: text('user_notes').notNull().default(''),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'roadmap_tasks_phase_roadmap_project_fk',
      columns: [table.phaseId, table.roadmapId, table.projectId],
      foreignColumns: [
        roadmapPhases.id,
        roadmapPhases.roadmapId,
        roadmapPhases.projectId,
      ],
    }).onDelete('cascade'),
    unique('roadmap_tasks_roadmap_code_unique').on(table.roadmapId, table.taskCode),
    unique('roadmap_tasks_id_project_unique').on(table.id, table.projectId),
    index('roadmap_tasks_phase_order_idx').on(table.phaseId, table.orderIndex),
    index('roadmap_tasks_roadmap_status_idx').on(table.roadmapId, table.status),
    check('roadmap_tasks_order_check', sql`${table.orderIndex} >= 0`),
    check(
      'roadmap_tasks_status_check',
      sql`${table.status} IN ('not_started','in_progress','blocked','completed')`,
    ),
    check(
      'roadmap_tasks_completed_consistency_check',
      sql`(${table.status} = 'completed') = (${table.completedAt} IS NOT NULL)`,
    ),
  ],
);

export const taskDependencies = pgTable(
  'task_dependencies',
  {
    taskId: uuid('task_id').notNull(),
    dependsOnTaskId: uuid('depends_on_task_id').notNull(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    primaryKey({
      name: 'task_dependencies_pk',
      columns: [table.taskId, table.dependsOnTaskId],
    }),
    foreignKey({
      name: 'task_deps_task_project_fk',
      columns: [table.taskId, table.projectId],
      foreignColumns: [roadmapTasks.id, roadmapTasks.projectId],
    }).onDelete('cascade'),
    foreignKey({
      name: 'task_deps_depends_project_fk',
      columns: [table.dependsOnTaskId, table.projectId],
      foreignColumns: [roadmapTasks.id, roadmapTasks.projectId],
    }).onDelete('cascade'),
    index('task_deps_depends_on_idx').on(table.dependsOnTaskId),
    check('task_deps_not_self_check', sql`${table.taskId} <> ${table.dependsOnTaskId}`),
  ],
);

// ============================================================================
// Domain F — Personalized Prompts, Feedback & Workflow Audit (3 Tables)
// Column-specific ON DELETE SET NULL (col) added in reviewed SQL migration (PG 15+).
// ============================================================================

export const promptRecords = pgTable(
  'prompt_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    taskId: uuid('task_id').notNull(),
    parentPromptId: uuid('parent_prompt_id'),
    targetAgent: text('target_agent').notNull(),
    promptText: text('prompt_text').notNull(),
    includedContextRefs: jsonb('included_context_refs')
      .notNull()
      .default(sql`'[]'::jsonb`),
    experienceLevelSnapshot: text('experience_level_snapshot').notNull(),
    generationAttemptId: uuid('generation_attempt_id').references(
      () => generationAttempts.id,
      { onDelete: 'set null' },
    ),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'prompt_records_task_project_fk',
      columns: [table.taskId, table.projectId],
      foreignColumns: [roadmapTasks.id, roadmapTasks.projectId],
    }).onDelete('cascade'),
    unique('prompt_records_id_project_unique').on(table.id, table.projectId),
    index('prompt_records_project_created_idx').on(
      table.projectId,
      table.createdAt.desc(),
      table.id.desc(),
    ),
    index('prompt_records_task_created_idx').on(table.taskId, table.createdAt.desc()),
    index('prompt_records_project_agent_created_idx').on(
      table.projectId,
      table.targetAgent,
      table.createdAt.desc(),
    ),
    check(
      'prompt_records_agent_check',
      sql`${table.targetAgent} IN ('codex','antigravity','cursor','claude_code','generic')`,
    ),
  ],
);

export const agentFeedbackEntries = pgTable(
  'agent_feedback_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    taskId: uuid('task_id').notNull(),
    promptRecordId: uuid('prompt_record_id').notNull(),
    feedbackType: text('feedback_type').notNull(),
    submittedText: text('submitted_text').notNull(),
    aiDiagnosis: text('ai_diagnosis'),
    gapSummary: jsonb('gap_summary'),
    verificationChecklist: jsonb('verification_checklist'),
    followUpPromptId: uuid('follow_up_prompt_id'),
    generationAttemptId: uuid('generation_attempt_id').references(
      () => generationAttempts.id,
      { onDelete: 'set null' },
    ),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'agent_feedback_task_project_fk',
      columns: [table.taskId, table.projectId],
      foreignColumns: [roadmapTasks.id, roadmapTasks.projectId],
    }).onDelete('cascade'),
    foreignKey({
      name: 'agent_feedback_prompt_project_fk',
      columns: [table.promptRecordId, table.projectId],
      foreignColumns: [promptRecords.id, promptRecords.projectId],
    }).onDelete('cascade'),
    index('agent_feedback_prompt_created_idx').on(
      table.promptRecordId,
      table.createdAt.asc(),
    ),
    index('agent_feedback_task_created_idx').on(table.taskId, table.createdAt.desc()),
    check(
      'agent_feedback_type_check',
      sql`${table.feedbackType} IN ('error_log','partial_progress','review_summary')`,
    ),
  ],
);

export const workflowEvents = pgTable(
  'workflow_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    actorUserId: text('actor_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    eventType: text('event_type').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: uuid('entity_id'),
    metadata: jsonb('metadata').notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    index('workflow_events_project_created_idx').on(
      table.projectId,
      table.createdAt.desc(),
    ),
    check(
      'workflow_events_type_check',
      sql`${table.eventType} IN ('project_created','scope_approved','scope_revision_requested','doc_generated','doc_approved','doc_marked_out_of_sync','roadmap_unlocked','roadmap_generated','task_status_changed','project_archived')`,
    ),
  ],
);
