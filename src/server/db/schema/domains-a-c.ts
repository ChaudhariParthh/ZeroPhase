import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// ============================================================================
// Domain A — Authentication & User Preferences (5 Tables)
// Physical tables use plural snake_case; Better Auth tables use camelCase JS keys.
// ============================================================================

export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('users_email_unique').on(table.email),
    uniqueIndex('users_email_lower_idx').on(sql`lower(${table.email})`),
  ],
);

export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    token: text('token').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('sessions_token_unique').on(table.token),
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
);

export const accounts = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    idToken: text('id_token'),
    // Dormant in Google OAuth-only MVP; retained for future credential activation.
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('accounts_provider_account_unique').on(table.providerId, table.accountId),
    index('accounts_user_id_idx').on(table.userId),
  ],
);

// Dormant/reserved for Better Auth compatibility (email verification & password reset deferred).
export const verifications = pgTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  table => [
    index('verifications_identifier_idx').on(table.identifier),
    index('verifications_expires_at_idx').on(table.expiresAt),
  ],
);

export const userPreferences = pgTable(
  'user_preferences',
  {
    userId: text('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    defaultExperienceLevel: text('default_experience_level')
      .notNull()
      .default('intermediate'),
    defaultCodingAgent: text('default_coding_agent').notNull().default('cursor'),
    themePreference: text('theme_preference').notNull().default('dark'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    check(
      'user_prefs_experience_check',
      sql`${table.defaultExperienceLevel} IN ('non_technical','beginner','intermediate','senior')`,
    ),
    check(
      'user_prefs_agent_check',
      sql`${table.defaultCodingAgent} IN ('codex','antigravity','cursor','claude_code','generic')`,
    ),
    check(
      'user_prefs_theme_check',
      sql`${table.themePreference} IN ('dark','light','system')`,
    ),
  ],
);

// ============================================================================
// Domain B — Projects, Discovery, Scope & Decisions (4 Tables)
// ============================================================================

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    rawIdea: text('raw_idea').notNull(),
    objectives: text('objectives').notNull().default(''),
    constraints: text('constraints').notNull().default(''),
    experienceLevel: text('experience_level').notNull(),
    targetAudience: text('target_audience').notNull().default(''),
    targetCodingAgent: text('target_coding_agent').notNull().default('cursor'),
    stage: text('stage').notNull().default('discovery'),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    index('projects_owner_status_updated_idx').on(
      table.ownerId,
      table.status,
      table.updatedAt.desc(),
      table.id.desc(),
    ),
    check(
      'projects_title_length_check',
      sql`char_length(trim(${table.title})) BETWEEN 1 AND 120`,
    ),
    check(
      'projects_experience_check',
      sql`${table.experienceLevel} IN ('non_technical','beginner','intermediate','senior')`,
    ),
    check(
      'projects_agent_check',
      sql`${table.targetCodingAgent} IN ('codex','antigravity','cursor','claude_code','generic')`,
    ),
    check(
      'projects_stage_check',
      sql`${table.stage} IN ('discovery','definition_review','docs','roadmap','active')`,
    ),
    check('projects_status_check', sql`${table.status} IN ('active','archived')`),
  ],
);

export const discoveryRounds = pgTable(
  'discovery_rounds',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    roundNumber: integer('round_number').notNull(),
    status: text('status').notNull().default('open'),
    questionsJson: jsonb('questions_json').notNull().default(sql`'[]'::jsonb`),
    responsesJson: jsonb('responses_json').notNull().default(sql`'[]'::jsonb`),
    aiSummary: text('ai_summary'),
    generationAttemptId: uuid('generation_attempt_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('discovery_rounds_project_round_unique').on(
      table.projectId,
      table.roundNumber,
    ),
    index('discovery_rounds_project_order_idx').on(
      table.projectId,
      table.roundNumber.asc(),
    ),
    check('discovery_rounds_number_check', sql`${table.roundNumber} >= 1`),
    check(
      'discovery_rounds_status_check',
      sql`${table.status} IN ('open','answered','skipped')`,
    ),
  ],
);

export const productDefinitions = pgTable(
  'product_definitions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    summaryMarkdown: text('summary_markdown').notNull(),
    confirmedRequirements: jsonb('confirmed_requirements')
      .notNull()
      .default(sql`'[]'::jsonb`),
    inScopeMvp: jsonb('in_scope_mvp').notNull().default(sql`'[]'::jsonb`),
    outOfScope: jsonb('out_of_scope').notNull().default(sql`'[]'::jsonb`),
    keyAssumptions: jsonb('key_assumptions').notNull().default(sql`'[]'::jsonb`),
    status: text('status').notNull().default('draft'),
    approvedVersion: integer('approved_version'),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    lockVersion: integer('lock_version').notNull().default(1),
    generationAttemptId: uuid('generation_attempt_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('product_definitions_project_unique').on(table.projectId),
    check('product_defs_version_check', sql`${table.version} >= 1`),
    check(
      'product_defs_status_check',
      sql`${table.status} IN ('draft','revision_requested','approved')`,
    ),
    check(
      'product_defs_approval_consistency_check',
      sql`(${table.status} = 'approved' AND ${table.approvedAt} IS NOT NULL AND ${table.approvedVersion} = ${table.version}) OR (${table.status} <> 'approved' AND ${table.approvedAt} IS NULL)`,
    ),
  ],
);

export const decisionLogEntries = pgTable(
  'decision_log_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    category: text('category').notNull().default('scope'),
    source: text('source').notNull().default('manual'),
    title: text('title').notNull(),
    decision: text('decision').notNull(),
    rationale: text('rationale').notNull().default(''),
    relatedDocType: text('related_doc_type'),
    relatedVersionId: uuid('related_version_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    index('decision_log_project_cat_created_idx').on(
      table.projectId,
      table.category,
      table.createdAt.desc(),
    ),
    index('decision_log_project_created_idx').on(
      table.projectId,
      table.createdAt.desc(),
    ),
    check(
      'decision_log_category_check',
      sql`${table.category} IN ('scope','architecture','data','ux','other')`,
    ),
    check(
      'decision_log_source_check',
      sql`${table.source} IN ('manual','scope_approval','document_approval')`,
    ),
    check(
      'decision_log_title_length_check',
      sql`char_length(trim(${table.title})) BETWEEN 1 AND 160`,
    ),
    check(
      'decision_log_doc_type_check',
      sql`${table.relatedDocType} IS NULL OR ${table.relatedDocType} IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS')`,
    ),
  ],
);

// ============================================================================
// Domain C — Blueprint Documents, Immutable Versions & Dependencies (3 Tables)
// Circular FKs & immutability triggers added in reviewed SQL migration.
// ============================================================================

export const projectDocuments = pgTable(
  'project_documents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    docType: text('doc_type').notNull(),
    status: text('status').notNull().default('not_generated'),
    currentVersionId: uuid('current_version_id'),
    approvedVersionId: uuid('approved_version_id'),
    hasManualEdits: boolean('has_manual_edits').notNull().default(false),
    outOfSyncReason: text('out_of_sync_reason'),
    outOfSyncAt: timestamp('out_of_sync_at', { withTimezone: true }),
    lockVersion: integer('lock_version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    unique('project_documents_project_type_unique').on(table.projectId, table.docType),
    unique('project_documents_id_project_unique').on(table.id, table.projectId),
    index('project_documents_project_type_idx').on(table.projectId, table.docType),
    check(
      'project_documents_doc_type_check',
      sql`${table.docType} IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS')`,
    ),
    check(
      'project_documents_status_check',
      sql`${table.status} IN ('not_generated','draft','approved','out_of_sync')`,
    ),
    check(
      'project_documents_version_consistency_check',
      sql`(${table.status} = 'not_generated' AND ${table.currentVersionId} IS NULL AND ${table.approvedVersionId} IS NULL) OR (${table.status} = 'approved' AND ${table.currentVersionId} IS NOT NULL AND ${table.approvedVersionId} = ${table.currentVersionId}) OR (${table.status} IN ('draft','out_of_sync') AND ${table.currentVersionId} IS NOT NULL AND ${table.approvedVersionId} IS NULL)`,
    ),
  ],
);

export const documentVersions = pgTable(
  'document_versions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    documentId: uuid('document_id').notNull(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    versionNumber: integer('version_number').notNull(),
    contentMarkdown: text('content_markdown').notNull(),
    contentSha256: text('content_sha256').notNull(),
    origin: text('origin').notNull(),
    changeSummary: text('change_summary'),
    sourceProductDefVersion: integer('source_product_def_version'),
    generationAttemptId: uuid('generation_attempt_id'),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'document_versions_doc_project_fk',
      columns: [table.documentId, table.projectId],
      foreignColumns: [projectDocuments.id, projectDocuments.projectId],
    }).onDelete('cascade'),
    unique('document_versions_doc_ver_unique').on(table.documentId, table.versionNumber),
    unique('document_versions_id_doc_unique').on(table.id, table.documentId),
    unique('document_versions_id_project_unique').on(table.id, table.projectId),
    index('document_versions_doc_ver_desc_idx').on(
      table.documentId,
      table.versionNumber.desc(),
    ),
    check('document_versions_number_check', sql`${table.versionNumber} >= 1`),
    check(
      'document_versions_origin_check',
      sql`${table.origin} IN ('ai_generated','ai_regenerated','user_edit')`,
    ),
  ],
);

export const documentDependencySnapshots = pgTable(
  'document_dependency_snapshots',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    documentVersionId: uuid('document_version_id').notNull(),
    upstreamDocumentVersionId: uuid('upstream_document_version_id').notNull(),
    upstreamDocType: text('upstream_doc_type').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    foreignKey({
      name: 'doc_dep_snap_ver_project_fk',
      columns: [table.documentVersionId, table.projectId],
      foreignColumns: [documentVersions.id, documentVersions.projectId],
    }).onDelete('cascade'),
    foreignKey({
      name: 'doc_dep_snap_upstream_project_fk',
      columns: [table.upstreamDocumentVersionId, table.projectId],
      foreignColumns: [documentVersions.id, documentVersions.projectId],
    }).onDelete('cascade'),
    unique('doc_dep_snap_pair_unique').on(
      table.documentVersionId,
      table.upstreamDocumentVersionId,
    ),
    index('doc_dep_snap_ver_idx').on(table.documentVersionId),
    index('doc_dep_snap_upstream_idx').on(table.upstreamDocumentVersionId),
    check(
      'doc_dep_snap_not_self_check',
      sql`${table.documentVersionId} <> ${table.upstreamDocumentVersionId}`,
    ),
    check(
      'doc_dep_snap_doc_type_check',
      sql`${table.upstreamDocType} IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS')`,
    ),
  ],
);
