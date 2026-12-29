export const EXPERIENCE_LEVELS = [
  'non_technical',
  'beginner',
  'intermediate',
  'senior',
] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const THEME_PREFERENCES = ['dark', 'light', 'system'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'dark';

export const PROJECT_STAGES = [
  'discovery',
  'definition_review',
  'docs',
  'roadmap',
  'active',
] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

export const PROJECT_STATUSES = ['active', 'archived'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const DISCOVERY_ROUND_STATUSES = ['open', 'answered', 'skipped'] as const;
export type DiscoveryRoundStatus = (typeof DISCOVERY_ROUND_STATUSES)[number];

export const PRODUCT_DEFINITION_STATUSES = [
  'draft',
  'revision_requested',
  'approved',
] as const;
export type ProductDefinitionStatus = (typeof PRODUCT_DEFINITION_STATUSES)[number];

export const DECISION_CATEGORIES = [
  'scope',
  'architecture',
  'data',
  'ux',
  'other',
] as const;
export type DecisionCategory = (typeof DECISION_CATEGORIES)[number];

export const DECISION_SOURCES = [
  'manual',
  'scope_approval',
  'document_approval',
] as const;
export type DecisionSource = (typeof DECISION_SOURCES)[number];

export const DOCUMENT_STATUSES = [
  'not_generated',
  'draft',
  'approved',
  'out_of_sync',
] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const DOCUMENT_VERSION_ORIGINS = [
  'ai_generated',
  'ai_regenerated',
  'user_edit',
] as const;
export type DocumentVersionOrigin = (typeof DOCUMENT_VERSION_ORIGINS)[number];

export const GENERATION_WORKFLOW_TYPES = [
  'discovery_round',
  'product_definition',
  'blueprint_doc',
  'roadmap',
  'task_prompt',
  'feedback_analysis',
] as const;
export type GenerationWorkflowType = (typeof GENERATION_WORKFLOW_TYPES)[number];

export const GENERATION_STATUSES = [
  'running',
  'completed',
  'failed',
  'cancelled',
  'stale',
] as const;
export type GenerationStatus = (typeof GENERATION_STATUSES)[number];

export const MODEL_TIERS = ['fast', 'reasoning'] as const;
export type ModelTier = (typeof MODEL_TIERS)[number];

export const QUOTA_RESERVATION_STATUSES = [
  'reserved',
  'settled',
  'released',
  'expired',
] as const;
export type QuotaReservationStatus = (typeof QUOTA_RESERVATION_STATUSES)[number];

export const ROADMAP_STATUSES = ['active', 'out_of_sync', 'superseded'] as const;
export type RoadmapStatus = (typeof ROADMAP_STATUSES)[number];

export const TASK_STATUSES = [
  'not_started',
  'in_progress',
  'blocked',
  'completed',
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/** Honest completion label mandated by PRD.md / DESIGN.md / AGENTS.md. */
export const TASK_COMPLETED_LABEL = 'Done (Self-Reported)' as const;

export const FEEDBACK_TYPES = [
  'error_log',
  'partial_progress',
  'review_summary',
] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const WORKFLOW_EVENT_TYPES = [
  'project_created',
  'scope_approved',
  'scope_revision_requested',
  'doc_generated',
  'doc_approved',
  'doc_marked_out_of_sync',
  'roadmap_unlocked',
  'roadmap_generated',
  'task_status_changed',
  'project_archived',
] as const;
export type WorkflowEventType = (typeof WORKFLOW_EVENT_TYPES)[number];
