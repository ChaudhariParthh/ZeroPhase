CREATE SEQUENCE "public"."generation_fencing_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"id_token" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_provider_account_unique" UNIQUE("provider_id","account_id")
);
--> statement-breakpoint
CREATE TABLE "decision_log_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"category" text DEFAULT 'scope' NOT NULL,
	"source" text DEFAULT 'manual' NOT NULL,
	"title" text NOT NULL,
	"decision" text NOT NULL,
	"rationale" text DEFAULT '' NOT NULL,
	"related_doc_type" text,
	"related_version_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "decision_log_category_check" CHECK ("decision_log_entries"."category" IN ('scope','architecture','data','ux','other')),
	CONSTRAINT "decision_log_source_check" CHECK ("decision_log_entries"."source" IN ('manual','scope_approval','document_approval')),
	CONSTRAINT "decision_log_title_length_check" CHECK (char_length(trim("decision_log_entries"."title")) BETWEEN 1 AND 160),
	CONSTRAINT "decision_log_doc_type_check" CHECK ("decision_log_entries"."related_doc_type" IS NULL OR "decision_log_entries"."related_doc_type" IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS'))
);
--> statement-breakpoint
CREATE TABLE "discovery_rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"round_number" integer NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"questions_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"responses_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ai_summary" text,
	"generation_attempt_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "discovery_rounds_project_round_unique" UNIQUE("project_id","round_number"),
	CONSTRAINT "discovery_rounds_number_check" CHECK ("discovery_rounds"."round_number" >= 1),
	CONSTRAINT "discovery_rounds_status_check" CHECK ("discovery_rounds"."status" IN ('open','answered','skipped'))
);
--> statement-breakpoint
CREATE TABLE "document_dependency_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"document_version_id" uuid NOT NULL,
	"upstream_document_version_id" uuid NOT NULL,
	"upstream_doc_type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "doc_dep_snap_pair_unique" UNIQUE("document_version_id","upstream_document_version_id"),
	CONSTRAINT "doc_dep_snap_not_self_check" CHECK ("document_dependency_snapshots"."document_version_id" <> "document_dependency_snapshots"."upstream_document_version_id"),
	CONSTRAINT "doc_dep_snap_doc_type_check" CHECK ("document_dependency_snapshots"."upstream_doc_type" IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS'))
);
--> statement-breakpoint
CREATE TABLE "document_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"version_number" integer NOT NULL,
	"content_markdown" text NOT NULL,
	"content_sha256" text NOT NULL,
	"origin" text NOT NULL,
	"change_summary" text,
	"source_product_def_version" integer,
	"generation_attempt_id" uuid,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "document_versions_doc_ver_unique" UNIQUE("document_id","version_number"),
	CONSTRAINT "document_versions_id_doc_unique" UNIQUE("id","document_id"),
	CONSTRAINT "document_versions_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "document_versions_number_check" CHECK ("document_versions"."version_number" >= 1),
	CONSTRAINT "document_versions_origin_check" CHECK ("document_versions"."origin" IN ('ai_generated','ai_regenerated','user_edit'))
);
--> statement-breakpoint
CREATE TABLE "product_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"summary_markdown" text NOT NULL,
	"confirmed_requirements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"in_scope_mvp" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"out_of_scope" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"key_assumptions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"approved_version" integer,
	"approved_at" timestamp with time zone,
	"lock_version" integer DEFAULT 1 NOT NULL,
	"generation_attempt_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_definitions_project_unique" UNIQUE("project_id"),
	CONSTRAINT "product_defs_version_check" CHECK ("product_definitions"."version" >= 1),
	CONSTRAINT "product_defs_status_check" CHECK ("product_definitions"."status" IN ('draft','revision_requested','approved')),
	CONSTRAINT "product_defs_approval_consistency_check" CHECK (("product_definitions"."status" = 'approved' AND "product_definitions"."approved_at" IS NOT NULL AND "product_definitions"."approved_version" = "product_definitions"."version") OR ("product_definitions"."status" <> 'approved' AND "product_definitions"."approved_at" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "project_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"doc_type" text NOT NULL,
	"status" text DEFAULT 'not_generated' NOT NULL,
	"current_version_id" uuid,
	"approved_version_id" uuid,
	"has_manual_edits" boolean DEFAULT false NOT NULL,
	"out_of_sync_reason" text,
	"out_of_sync_at" timestamp with time zone,
	"lock_version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_documents_project_type_unique" UNIQUE("project_id","doc_type"),
	CONSTRAINT "project_documents_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "project_documents_doc_type_check" CHECK ("project_documents"."doc_type" IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS')),
	CONSTRAINT "project_documents_status_check" CHECK ("project_documents"."status" IN ('not_generated','draft','approved','out_of_sync')),
	CONSTRAINT "project_documents_version_consistency_check" CHECK (("project_documents"."status" = 'not_generated' AND "project_documents"."current_version_id" IS NULL AND "project_documents"."approved_version_id" IS NULL) OR ("project_documents"."status" = 'approved' AND "project_documents"."current_version_id" IS NOT NULL AND "project_documents"."approved_version_id" = "project_documents"."current_version_id") OR ("project_documents"."status" IN ('draft','out_of_sync') AND "project_documents"."current_version_id" IS NOT NULL AND "project_documents"."approved_version_id" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"title" text NOT NULL,
	"raw_idea" text NOT NULL,
	"objectives" text DEFAULT '' NOT NULL,
	"constraints" text DEFAULT '' NOT NULL,
	"experience_level" text NOT NULL,
	"target_audience" text DEFAULT '' NOT NULL,
	"target_coding_agent" text DEFAULT 'cursor' NOT NULL,
	"stage" text DEFAULT 'discovery' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_title_length_check" CHECK (char_length(trim("projects"."title")) BETWEEN 1 AND 120),
	CONSTRAINT "projects_experience_check" CHECK ("projects"."experience_level" IN ('non_technical','beginner','intermediate','senior')),
	CONSTRAINT "projects_agent_check" CHECK ("projects"."target_coding_agent" IN ('codex','antigravity','cursor','claude_code','generic')),
	CONSTRAINT "projects_stage_check" CHECK ("projects"."stage" IN ('discovery','definition_review','docs','roadmap','active')),
	CONSTRAINT "projects_status_check" CHECK ("projects"."status" IN ('active','archived'))
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"user_id" text PRIMARY KEY NOT NULL,
	"default_experience_level" text DEFAULT 'intermediate' NOT NULL,
	"default_coding_agent" text DEFAULT 'cursor' NOT NULL,
	"theme_preference" text DEFAULT 'dark' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_prefs_experience_check" CHECK ("user_preferences"."default_experience_level" IN ('non_technical','beginner','intermediate','senior')),
	CONSTRAINT "user_prefs_agent_check" CHECK ("user_preferences"."default_coding_agent" IN ('codex','antigravity','cursor','claude_code','generic')),
	CONSTRAINT "user_prefs_theme_check" CHECK ("user_preferences"."theme_preference" IN ('dark','light','system'))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "agent_feedback_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"prompt_record_id" uuid NOT NULL,
	"feedback_type" text NOT NULL,
	"submitted_text" text NOT NULL,
	"ai_diagnosis" text,
	"gap_summary" jsonb,
	"verification_checklist" jsonb,
	"follow_up_prompt_id" uuid,
	"generation_attempt_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_feedback_type_check" CHECK ("agent_feedback_entries"."feedback_type" IN ('error_log','partial_progress','review_summary'))
);
--> statement-breakpoint
CREATE TABLE "generation_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"project_id" uuid NOT NULL,
	"workflow_type" text NOT NULL,
	"target_key" text NOT NULL,
	"idempotency_key" text,
	"request_fingerprint" text,
	"fencing_token" bigint NOT NULL,
	"status" text DEFAULT 'running' NOT NULL,
	"attempt_number" integer DEFAULT 1 NOT NULL,
	"dependency_snapshot" jsonb,
	"checkpoint_ref" jsonb,
	"error_code" text,
	"error_summary" text,
	"ai_provider" text,
	"model_tier" text NOT NULL,
	"model_id" text,
	"prompt_template_version" text NOT NULL,
	"input_tokens" integer,
	"output_tokens" integer,
	"estimated_cost_micros" bigint,
	"lease_expires_at" timestamp with time zone NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gen_attempts_workflow_check" CHECK ("generation_attempts"."workflow_type" IN ('discovery_round','product_definition','blueprint_doc','roadmap','task_prompt','feedback_analysis')),
	CONSTRAINT "gen_attempts_status_check" CHECK ("generation_attempts"."status" IN ('running','completed','failed','cancelled','stale')),
	CONSTRAINT "gen_attempts_number_check" CHECK ("generation_attempts"."attempt_number" >= 1),
	CONSTRAINT "gen_attempts_model_tier_check" CHECK ("generation_attempts"."model_tier" IN ('fast','reasoning')),
	CONSTRAINT "gen_attempts_input_tokens_check" CHECK ("generation_attempts"."input_tokens" IS NULL OR "generation_attempts"."input_tokens" >= 0),
	CONSTRAINT "gen_attempts_output_tokens_check" CHECK ("generation_attempts"."output_tokens" IS NULL OR "generation_attempts"."output_tokens" >= 0)
);
--> statement-breakpoint
CREATE TABLE "prompt_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"parent_prompt_id" uuid,
	"target_agent" text NOT NULL,
	"prompt_text" text NOT NULL,
	"included_context_refs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"experience_level_snapshot" text NOT NULL,
	"generation_attempt_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prompt_records_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "prompt_records_agent_check" CHECK ("prompt_records"."target_agent" IN ('codex','antigravity','cursor','claude_code','generic'))
);
--> statement-breakpoint
CREATE TABLE "quota_reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quota_period_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"generation_attempt_id" uuid NOT NULL,
	"fencing_token" bigint NOT NULL,
	"units" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'reserved' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quota_reservations_attempt_unique" UNIQUE("generation_attempt_id"),
	CONSTRAINT "quota_reservations_units_check" CHECK ("quota_reservations"."units" > 0),
	CONSTRAINT "quota_reservations_status_check" CHECK ("quota_reservations"."status" IN ('reserved','settled','released','expired'))
);
--> statement-breakpoint
CREATE TABLE "rate_limit_buckets" (
	"scope" text NOT NULL,
	"identifier_hash" text NOT NULL,
	"key_version" smallint DEFAULT 1 NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"window_seconds" integer NOT NULL,
	"request_count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rate_limit_buckets_pk" PRIMARY KEY("scope","identifier_hash","key_version","window_start"),
	CONSTRAINT "rate_limit_window_seconds_check" CHECK ("rate_limit_buckets"."window_seconds" > 0),
	CONSTRAINT "rate_limit_request_count_check" CHECK ("rate_limit_buckets"."request_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "roadmap_phases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roadmap_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"order_index" integer NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"milestone_summary" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roadmap_phases_roadmap_order_unique" UNIQUE("roadmap_id","order_index"),
	CONSTRAINT "roadmap_phases_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "roadmap_phases_id_roadmap_project_unique" UNIQUE("id","roadmap_id","project_id"),
	CONSTRAINT "roadmap_phases_order_check" CHECK ("roadmap_phases"."order_index" >= 0)
);
--> statement-breakpoint
CREATE TABLE "roadmap_tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase_id" uuid NOT NULL,
	"roadmap_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"task_code" text NOT NULL,
	"order_index" integer NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"acceptance_criteria" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'not_started' NOT NULL,
	"user_notes" text DEFAULT '' NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roadmap_tasks_roadmap_code_unique" UNIQUE("roadmap_id","task_code"),
	CONSTRAINT "roadmap_tasks_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "roadmap_tasks_order_check" CHECK ("roadmap_tasks"."order_index" >= 0),
	CONSTRAINT "roadmap_tasks_status_check" CHECK ("roadmap_tasks"."status" IN ('not_started','in_progress','blocked','completed')),
	CONSTRAINT "roadmap_tasks_completed_consistency_check" CHECK (("roadmap_tasks"."status" = 'completed') = ("roadmap_tasks"."completed_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "roadmaps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"source_doc_versions" jsonb NOT NULL,
	"generation_attempt_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roadmaps_project_version_unique" UNIQUE("project_id","version"),
	CONSTRAINT "roadmaps_id_project_unique" UNIQUE("id","project_id"),
	CONSTRAINT "roadmaps_version_check" CHECK ("roadmaps"."version" >= 1),
	CONSTRAINT "roadmaps_status_check" CHECK ("roadmaps"."status" IN ('active','out_of_sync','superseded'))
);
--> statement-breakpoint
CREATE TABLE "task_dependencies" (
	"task_id" uuid NOT NULL,
	"depends_on_task_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_dependencies_pk" PRIMARY KEY("task_id","depends_on_task_id"),
	CONSTRAINT "task_deps_not_self_check" CHECK ("task_dependencies"."task_id" <> "task_dependencies"."depends_on_task_id")
);
--> statement-breakpoint
CREATE TABLE "usage_quota_periods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"period_start" timestamp with time zone NOT NULL,
	"period_end" timestamp with time zone NOT NULL,
	"ai_generations_used" integer DEFAULT 0 NOT NULL,
	"ai_generations_reserved" integer DEFAULT 0 NOT NULL,
	"ai_generations_limit" integer,
	"projects_limit" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usage_quota_periods_user_window_unique" UNIQUE("user_id","period_start","period_end"),
	CONSTRAINT "usage_quota_window_check" CHECK ("usage_quota_periods"."period_end" > "usage_quota_periods"."period_start"),
	CONSTRAINT "usage_quota_used_check" CHECK ("usage_quota_periods"."ai_generations_used" >= 0),
	CONSTRAINT "usage_quota_reserved_check" CHECK ("usage_quota_periods"."ai_generations_reserved" >= 0)
);
--> statement-breakpoint
CREATE TABLE "workflow_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"actor_user_id" text,
	"event_type" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" uuid,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workflow_events_type_check" CHECK ("workflow_events"."event_type" IN ('project_created','scope_approved','scope_revision_requested','doc_generated','doc_approved','doc_marked_out_of_sync','roadmap_unlocked','roadmap_generated','task_status_changed','project_archived'))
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "decision_log_entries" ADD CONSTRAINT "decision_log_entries_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_rounds" ADD CONSTRAINT "discovery_rounds_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_dependency_snapshots" ADD CONSTRAINT "document_dependency_snapshots_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_dependency_snapshots" ADD CONSTRAINT "doc_dep_snap_ver_project_fk" FOREIGN KEY ("document_version_id","project_id") REFERENCES "public"."document_versions"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_dependency_snapshots" ADD CONSTRAINT "doc_dep_snap_upstream_project_fk" FOREIGN KEY ("upstream_document_version_id","project_id") REFERENCES "public"."document_versions"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_doc_project_fk" FOREIGN KEY ("document_id","project_id") REFERENCES "public"."project_documents"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_definitions" ADD CONSTRAINT "product_definitions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_documents" ADD CONSTRAINT "project_documents_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_feedback_entries" ADD CONSTRAINT "agent_feedback_entries_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_feedback_entries" ADD CONSTRAINT "agent_feedback_entries_generation_attempt_id_generation_attempts_id_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_feedback_entries" ADD CONSTRAINT "agent_feedback_task_project_fk" FOREIGN KEY ("task_id","project_id") REFERENCES "public"."roadmap_tasks"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_feedback_entries" ADD CONSTRAINT "agent_feedback_prompt_project_fk" FOREIGN KEY ("prompt_record_id","project_id") REFERENCES "public"."prompt_records"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation_attempts" ADD CONSTRAINT "generation_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation_attempts" ADD CONSTRAINT "generation_attempts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prompt_records" ADD CONSTRAINT "prompt_records_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prompt_records" ADD CONSTRAINT "prompt_records_generation_attempt_id_generation_attempts_id_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prompt_records" ADD CONSTRAINT "prompt_records_task_project_fk" FOREIGN KEY ("task_id","project_id") REFERENCES "public"."roadmap_tasks"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quota_reservations" ADD CONSTRAINT "quota_reservations_quota_period_id_usage_quota_periods_id_fk" FOREIGN KEY ("quota_period_id") REFERENCES "public"."usage_quota_periods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quota_reservations" ADD CONSTRAINT "quota_reservations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quota_reservations" ADD CONSTRAINT "quota_reservations_generation_attempt_id_generation_attempts_id_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_phases" ADD CONSTRAINT "roadmap_phases_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_phases" ADD CONSTRAINT "roadmap_phases_roadmap_project_fk" FOREIGN KEY ("roadmap_id","project_id") REFERENCES "public"."roadmaps"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_tasks" ADD CONSTRAINT "roadmap_tasks_phase_roadmap_project_fk" FOREIGN KEY ("phase_id","roadmap_id","project_id") REFERENCES "public"."roadmap_phases"("id","roadmap_id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_generation_attempt_id_generation_attempts_id_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_dependencies_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_deps_task_project_fk" FOREIGN KEY ("task_id","project_id") REFERENCES "public"."roadmap_tasks"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_deps_depends_project_fk" FOREIGN KEY ("depends_on_task_id","project_id") REFERENCES "public"."roadmap_tasks"("id","project_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usage_quota_periods" ADD CONSTRAINT "usage_quota_periods_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "decision_log_project_cat_created_idx" ON "decision_log_entries" USING btree ("project_id","category","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "decision_log_project_created_idx" ON "decision_log_entries" USING btree ("project_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "discovery_rounds_project_order_idx" ON "discovery_rounds" USING btree ("project_id","round_number");--> statement-breakpoint
CREATE INDEX "doc_dep_snap_ver_idx" ON "document_dependency_snapshots" USING btree ("document_version_id");--> statement-breakpoint
CREATE INDEX "doc_dep_snap_upstream_idx" ON "document_dependency_snapshots" USING btree ("upstream_document_version_id");--> statement-breakpoint
CREATE INDEX "document_versions_doc_ver_desc_idx" ON "document_versions" USING btree ("document_id","version_number" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "project_documents_project_type_idx" ON "project_documents" USING btree ("project_id","doc_type");--> statement-breakpoint
CREATE INDEX "projects_owner_status_updated_idx" ON "projects" USING btree ("owner_id","status","updated_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower_idx" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "verifications_expires_at_idx" ON "verifications" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "agent_feedback_prompt_created_idx" ON "agent_feedback_entries" USING btree ("prompt_record_id","created_at");--> statement-breakpoint
CREATE INDEX "agent_feedback_task_created_idx" ON "agent_feedback_entries" USING btree ("task_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "gen_attempts_active_lock" ON "generation_attempts" USING btree ("project_id","target_key") WHERE "generation_attempts"."status" = 'running';--> statement-breakpoint
CREATE UNIQUE INDEX "gen_attempts_user_idempotency_unique" ON "generation_attempts" USING btree ("user_id","idempotency_key") WHERE "generation_attempts"."idempotency_key" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "gen_attempts_project_workflow_created_idx" ON "generation_attempts" USING btree ("project_id","workflow_type","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "gen_attempts_lease_running_idx" ON "generation_attempts" USING btree ("lease_expires_at") WHERE "generation_attempts"."status" = 'running';--> statement-breakpoint
CREATE INDEX "gen_attempts_project_target_token_idx" ON "generation_attempts" USING btree ("project_id","target_key","fencing_token" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "prompt_records_project_created_idx" ON "prompt_records" USING btree ("project_id","created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "prompt_records_task_created_idx" ON "prompt_records" USING btree ("task_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "prompt_records_project_agent_created_idx" ON "prompt_records" USING btree ("project_id","target_agent","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "quota_reservations_period_status_idx" ON "quota_reservations" USING btree ("quota_period_id","status");--> statement-breakpoint
CREATE INDEX "quota_reservations_expires_reserved_idx" ON "quota_reservations" USING btree ("expires_at") WHERE "quota_reservations"."status" = 'reserved';--> statement-breakpoint
CREATE INDEX "rate_limit_buckets_expires_idx" ON "rate_limit_buckets" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "roadmap_tasks_phase_order_idx" ON "roadmap_tasks" USING btree ("phase_id","order_index");--> statement-breakpoint
CREATE INDEX "roadmap_tasks_roadmap_status_idx" ON "roadmap_tasks" USING btree ("roadmap_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "roadmaps_single_active_idx" ON "roadmaps" USING btree ("project_id") WHERE "roadmaps"."status" IN ('active','out_of_sync');--> statement-breakpoint
CREATE INDEX "task_deps_depends_on_idx" ON "task_dependencies" USING btree ("depends_on_task_id");--> statement-breakpoint
CREATE INDEX "workflow_events_project_created_idx" ON "workflow_events" USING btree ("project_id","created_at" DESC NULLS LAST);

--> statement-breakpoint
-- ============================================================================
-- Manually Reviewed Invariants, Circular FKs, PG 15+ Set-Null & Triggers
-- Source of Truth: DATABASE.md v1.2 §3–§4
-- ============================================================================

-- Cross-domain generation_attempts FKs (ON DELETE SET NULL)
ALTER TABLE "discovery_rounds" ADD CONSTRAINT "discovery_rounds_generation_attempt_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE SET NULL ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE "product_definitions" ADD CONSTRAINT "product_definitions_generation_attempt_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE SET NULL ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_generation_attempt_fk" FOREIGN KEY ("generation_attempt_id") REFERENCES "public"."generation_attempts"("id") ON DELETE SET NULL ON UPDATE NO ACTION;--> statement-breakpoint

-- Circular composite FKs from project_documents -> document_versions
ALTER TABLE "project_documents" ADD CONSTRAINT "project_documents_current_version_fk" FOREIGN KEY ("current_version_id","id") REFERENCES "public"."document_versions"("id","document_id") ON DELETE NO ACTION ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE "project_documents" ADD CONSTRAINT "project_documents_approved_version_fk" FOREIGN KEY ("approved_version_id","id") REFERENCES "public"."document_versions"("id","document_id") ON DELETE NO ACTION ON UPDATE NO ACTION;--> statement-breakpoint

-- PostgreSQL 15+ column-specific ON DELETE SET NULL (col) composite FKs
ALTER TABLE "decision_log_entries" ADD CONSTRAINT "decision_log_related_version_project_fk" FOREIGN KEY ("related_version_id","project_id") REFERENCES "public"."document_versions"("id","project_id") ON DELETE SET NULL ("related_version_id") ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE "prompt_records" ADD CONSTRAINT "prompt_records_parent_project_fk" FOREIGN KEY ("parent_prompt_id","project_id") REFERENCES "public"."prompt_records"("id","project_id") ON DELETE SET NULL ("parent_prompt_id") ON UPDATE NO ACTION;--> statement-breakpoint
ALTER TABLE "agent_feedback_entries" ADD CONSTRAINT "agent_feedback_follow_up_project_fk" FOREIGN KEY ("follow_up_prompt_id","project_id") REFERENCES "public"."prompt_records"("id","project_id") ON DELETE SET NULL ("follow_up_prompt_id") ON UPDATE NO ACTION;--> statement-breakpoint

-- Immutability trigger on document_versions (DATABASE.md §3.3 #11)
-- Allows ONLY:
--   1. Set-once approval transition: approved_at NULL -> non-null timestamp
--   2. Cascading FK cleanup: generation_attempt_id -> NULL
CREATE OR REPLACE FUNCTION "public"."enforce_document_versions_immutability"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
    OR NEW.document_id IS DISTINCT FROM OLD.document_id
    OR NEW.project_id IS DISTINCT FROM OLD.project_id
    OR NEW.version_number IS DISTINCT FROM OLD.version_number
    OR NEW.content_markdown IS DISTINCT FROM OLD.content_markdown
    OR NEW.content_sha256 IS DISTINCT FROM OLD.content_sha256
    OR NEW.origin IS DISTINCT FROM OLD.origin
    OR NEW.change_summary IS DISTINCT FROM OLD.change_summary
    OR NEW.source_product_def_version IS DISTINCT FROM OLD.source_product_def_version
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
  THEN
    RAISE EXCEPTION 'document_versions rows are immutable; insert a new version instead.';
  END IF;

  IF NEW.approved_at IS DISTINCT FROM OLD.approved_at THEN
    IF OLD.approved_at IS NOT NULL OR NEW.approved_at IS NULL THEN
      RAISE EXCEPTION 'document_versions.approved_at may only transition once from NULL to a timestamp.';
    END IF;
  END IF;

  IF NEW.generation_attempt_id IS DISTINCT FROM OLD.generation_attempt_id THEN
    IF NEW.generation_attempt_id IS NOT NULL THEN
      RAISE EXCEPTION 'document_versions.generation_attempt_id may only be cleared to NULL.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "document_versions_immutable_trigger"
BEFORE UPDATE ON "public"."document_versions"
FOR EACH ROW
EXECUTE FUNCTION "public"."enforce_document_versions_immutability"();--> statement-breakpoint

-- Append-only trigger on document_dependency_snapshots (DATABASE.md §3.3 #12)
CREATE OR REPLACE FUNCTION "public"."enforce_doc_dependency_snapshots_append_only"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'document_dependency_snapshots rows are append-only and cannot be updated.';
END;
$$;--> statement-breakpoint
CREATE TRIGGER "doc_dependency_snapshots_no_update_trigger"
BEFORE UPDATE ON "public"."document_dependency_snapshots"
FOR EACH ROW
EXECUTE FUNCTION "public"."enforce_doc_dependency_snapshots_append_only"();
