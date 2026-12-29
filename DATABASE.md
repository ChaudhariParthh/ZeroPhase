# ZeroPhase — Database Design & Schema Specification (`DATABASE.md`)

> **Document Status:** Approved v1.2 (Database Source of Truth — Google OAuth-Only MVP & Provisional Quota Defaults)  
> **Product Source of Truth:** [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) (Approved v1.3)  
> **Visual & UX Source of Truth:** [DESIGN.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DESIGN.md) (Approved v1.2)  
> **Architecture Source of Truth:** [ARCHITECTURE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/ARCHITECTURE.md) (Approved v1.2)  
> **Engine & Tooling:** PostgreSQL 15+ (Neon) · Drizzle ORM (`drizzle-orm/node-postgres` + `pg.Pool`) · `drizzle-kit` · Better Auth (self-hosted)  
> **Implementation Status:** Approved specification only — no SQL migrations, Drizzle code, Neon databases, backup buckets, or external services have been created or provisioned.

---

## Classification Legend

- **`[CONFIRMED]`** — Approved stakeholder decision governing ZeroPhase MVP.
- **`[VERIFIED]`** — Official Better Auth, Neon, or Drizzle behavior verified via documentation lookup on 2026-12-29.
- **`[RECOMMENDED]`** — Database architect guidance aligned with approved decisions.
- **`[DEFERRED]`** — Intentionally deferred implementation decision; non-blocking for `API.md` and `AGENTS.md`.

---

## 1. Design Conventions & Key Decisions

- **Table Inventory (23 Approved MVP Tables) `[CONFIRMED]`:** Strictly scoped to MVP with zero speculative tables (no teams/RBAC, no billing/invoices, no Redis mirrors, no vector/embedding tables, no partitioning).
- **Primary Key Strategy:**
  - **Better Auth core tables (`users`, `sessions`, `accounts`, `verifications`)**: `text` PKs matching Better Auth's default string ID generation `[VERIFIED]`.
  - **ZeroPhase domain tables**: `uuid` PKs defaulting to `gen_random_uuid()`.
- **Avoiding Reserved SQL Keyword (`user`) `[VERIFIED]`:** Better Auth defaults to singular table names (`user`, `session`, `account`, `verification`), where `user` is a reserved keyword in PostgreSQL. Physical tables use plural `snake_case` (`users`, `sessions`, `accounts`, `verifications`) mapped explicitly via Better Auth's `drizzleAdapter` `schema` option (`user: schema.users`, etc.).
- **Naming Convention `[VERIFIED]`:** Physical PostgreSQL columns use `snake_case`; Drizzle JS property keys on Better Auth tables use `camelCase` (`emailVerified: boolean("email_verified")`) so the adapter maps seamlessly.
- **Timestamps:** All timestamps use `timestamptz` stored in UTC, defaulting to `now()`.
- **Enums vs. `text` + `CHECK` Constraints:** Prefer `text` + `CHECK (col IN (...))` over PostgreSQL native `ENUM` types so adding/deprecating statuses later stays trivial inside standard Drizzle migrations (avoids `ALTER TYPE ... ADD VALUE` transaction restrictions).
- **Cross-Project Foreign-Key Integrity `[CONFIRMED]`:** Child tables carry `project_id` and reference siblings via **composite foreign keys** `(entity_id, project_id)` (requiring matching `UNIQUE (id, project_id)` on parent tables), making cross-project references impossible at the database level. *(Composite FKs protect data integrity; they do **not** replace server-side authorization.)*
- **PostgreSQL 15+ Requirement `[CONFIRMED]`:** Requires **PostgreSQL 15 or newer** (for column-specific `ON DELETE SET NULL (col)` on composite foreign keys, partial unique indexes, composite FKs, and `BEFORE UPDATE` triggers). Verify the exact major version during Neon provisioning.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
  users ||--o{ sessions : "has"
  users ||--o{ accounts : "links"
  users ||--o| user_preferences : "configures"
  users ||--o{ projects : "owns"
  users ||--o{ usage_quota_periods : "tracked_in"
  users ||--o{ generation_attempts : "initiates"
  users ||--o{ quota_reservations : "reserves"

  projects ||--o{ discovery_rounds : "runs"
  projects ||--o| product_definitions : "defines_scope"
  projects ||--o{ decision_log_entries : "records"
  projects ||--o{ project_documents : "contains_6"
  projects ||--o{ generation_attempts : "tracks"
  projects ||--o{ roadmaps : "generates"
  projects ||--o{ workflow_events : "audits"

  project_documents ||--o{ document_versions : "versions"
  document_versions ||--o{ document_dependency_snapshots : "depends_on"
  document_versions ||--o{ document_dependency_snapshots : "used_by"

  generation_attempts ||--o| quota_reservations : "charges_at_most_once"
  usage_quota_periods ||--o{ quota_reservations : "allocates"

  roadmaps ||--o{ roadmap_phases : "organizes"
  roadmap_phases ||--o{ roadmap_tasks : "contains"
  roadmap_tasks ||--o{ task_dependencies : "blocked_by"
  roadmap_tasks ||--o{ task_dependencies : "blocks"

  roadmap_tasks ||--o{ prompt_records : "targets"
  prompt_records ||--o{ prompt_records : "iterates_from"
  prompt_records ||--o{ agent_feedback_entries : "receives"
  roadmap_tasks ||--o{ agent_feedback_entries : "logs"
```

---

## 3. Complete Approved MVP Schema (23 Tables)

### 3.1 Domain A — Authentication & User Preferences (5 Tables)

#### 1. `users` *(Better Auth `user` model)* `[CONFIRMED]` `[VERIFIED]`
- **Purpose:** Core user identity record managed by Better Auth.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `text` | NO | App/Better Auth ID | **PK** |
  | `name` | `text` | NO | — | Display name |
  | `email` | `text` | NO | — | Normalized lowercase; **UNIQUE** (`users_email_unique`) |
  | `email_verified` | `boolean` | NO | `false` | Verified email flag |
  | `image` | `text` | YES | `NULL` | Optional OAuth avatar URL |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique / Check:** `UNIQUE (email)`; unique index on `lower(email)` for case-insensitive lookup.
- **Deletion:** Account deletion cascades (`ON DELETE CASCADE`) to all owned data.

#### 2. `sessions` *(Better Auth `session` model)* `[CONFIRMED]` `[VERIFIED]`
- **Purpose:** Stateful, DB-backed authenticated sessions (`HttpOnly`/`Secure` cookies).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `text` | NO | App ID | **PK** |
  | `token` | `text` | NO | — | Session cookie token; **UNIQUE** |
  | `user_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` |
  | `expires_at` | `timestamptz` | NO | — | |
  | `ip_address` | `text` | YES | `NULL` | Minimized via Better Auth `advanced.ipAddress.disableIpTracking: true` `[VERIFIED]` |
  | `user_agent` | `text` | YES | `NULL` | Minimized/nulled via `databaseHooks.session.create.before` `[VERIFIED]` |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `UNIQUE (token)`; `(user_id)`; `(expires_at)` (expired session cleanup).
- **Privacy Configuration Note `[VERIFIED]`:** Better Auth officially supports `advanced.ipAddress.disableIpTracking: true`, which stops recording client IP addresses on new sessions **and** disables Better Auth's built-in IP rate limiter (covered instead by ZeroPhase's HMAC-keyed `rate_limit_buckets`). Because `user_agent` remains part of Better Auth's core schema, `databaseHooks.session.create.before` sets `userAgent: null` (or a non-identifying coarse label if ever needed for active-session display) prior to insert.

#### 3. `accounts` *(Better Auth `account` model)* `[CONFIRMED]` `[VERIFIED]`
- **Purpose:** Linked identity providers. **Active MVP uses `'google'` OAuth only**; `password` column stays nullable and dormant for future email/password activation without schema churn.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `text` | NO | App ID | **PK** |
  | `user_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` |
  | `account_id` | `text` | NO | — | Provider user ID (or `user_id` for `credential`) |
  | `provider_id` | `text` | NO | — | e.g., `'google'`, `'credential'` |
  | `access_token` | `text` | YES | `NULL` | OAuth token (never returned in DTOs; request minimal Google scopes) |
  | `refresh_token` | `text` | YES | `NULL` | OAuth refresh token |
  | `access_token_expires_at` | `timestamptz` | YES | `NULL` | |
  | `refresh_token_expires_at` | `timestamptz` | YES | `NULL` | |
  | `scope` | `text` | YES | `NULL` | Granted OAuth scopes |
  | `id_token` | `text` | YES | `NULL` | OAuth ID token |
  | `password` | `text` | YES | `NULL` | Salted `scrypt` hash (for `credential` accounts only) |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique / Indexes:** `UNIQUE (provider_id, account_id)`; `(user_id)`.
- **Security Note:** Never expose `password`, `access_token`, `refresh_token`, or `id_token` to client DTOs or logs.

#### 4. `verifications` *(Better Auth `verification` model — Dormant / Reserved)* `[CONFIRMED]` `[VERIFIED]`
- **Purpose:** Retained in the **23-table** schema for Better Auth compatibility and future email verification / password-reset activation *(unused in Google OAuth-only initial MVP)*.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `text` | NO | App ID | **PK** |
  | `identifier` | `text` | NO | — | Lookup key (e.g., email address) |
  | `value` | `text` | NO | — | Secret token/hash |
  | `expires_at` | `timestamptz` | NO | — | |
  | `created_at` | `timestamptz` | YES | `now()` | |
  | `updated_at` | `timestamptz` | YES | `now()` | |
- **Indexes:** `(identifier)`; `(expires_at)` (cleanup).

#### 5. `user_preferences` `[CONFIRMED]`
- **Purpose:** ZeroPhase-specific defaults separated from Better Auth's core `users` table (`PRD.md` `FR-003`, `DESIGN.md` Section 3.3).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `user_id` | `text` | NO | — | **PK**, **FK** → `users(id)` `ON DELETE CASCADE` |
  | `default_experience_level` | `text` | NO | `'intermediate'` | `CHECK (IN ('non_technical','beginner','intermediate','senior'))` |
  | `default_coding_agent` | `text` | NO | `'cursor'` | `CHECK (IN ('codex','antigravity','cursor','claude_code','generic'))` |
  | `theme_preference` | `text` | NO | `'dark'` | `CHECK (IN ('dark','light','system'))` *(Default Dark Obsidian per `DESIGN.md`)* |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Relationships:** 1:1 with `users`.

---

### 3.2 Domain B — Projects, Discovery, Scope & Decisions (4 Tables)

#### 6. `projects` `[CONFIRMED]`
- **Purpose:** Single-owner workspace root capturing raw idea intake and lifecycle stage.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `owner_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` *(Single ownership authority)* |
  | `title` | `text` | NO | — | `CHECK (char_length(trim(title)) BETWEEN 1 AND 120)` |
  | `raw_idea` | `text` | NO | — | Original user idea description |
  | `objectives` | `text` | NO | `''` | Goals & outcomes |
  | `constraints` | `text` | NO | `''` | Timeline, budget, compliance, tech constraints |
  | `experience_level` | `text` | NO | — | `CHECK (IN ('non_technical','beginner','intermediate','senior'))` |
  | `target_audience` | `text` | NO | `''` | Intended users |
  | `target_coding_agent` | `text` | NO | `'cursor'` | `CHECK (IN ('codex','antigravity','cursor','claude_code','generic'))` |
  | `stage` | `text` | NO | `'discovery'` | `CHECK (IN ('discovery','definition_review','docs','roadmap','active'))` |
  | `status` | `text` | NO | `'active'` | `CHECK (IN ('active','archived'))` |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `(owner_id, status, updated_at DESC, id DESC)` (Dashboard listing + keyset pagination).
- **Deletion:** `ON DELETE CASCADE` removes all child project records atomically.

#### 7. `discovery_rounds` `[CONFIRMED]`
- **Purpose:** Consolidated structured Q&A discovery history (matches ZeroPhase's 3–6 focused questions/round UX rather than a free-form chatbot). Preserves individual questions, answers, ordering, and clarification context.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `round_number` | `integer` | NO | — | `CHECK (round_number >= 1)` |
  | `status` | `text` | NO | `'open'` | `CHECK (IN ('open','answered','skipped'))` |
  | `questions_json` | `jsonb` | NO | `'[]'` | Zod-validated ordered array: `{ id, orderIndex, topic, question, whyItMatters, optional, suggestedDefault }` |
  | `responses_json` | `jsonb` | NO | `'[]'` | Zod-validated array mapped by `questionId`: `{ questionId, answer, skipped, answeredAt }` |
  | `ai_summary` | `text` | YES | `NULL` | Clarification context / synthesis produced after this round |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `completed_at` | `timestamptz` | YES | `NULL` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique / Indexes:** `UNIQUE (project_id, round_number)`; `(project_id, round_number ASC)`.
- **History Preservation Rule:** Once a round transitions to `answered` or `skipped`, follow-up clarification creates a new `round_number` row rather than overwriting prior questions or responses.

#### 8. `product_definitions` `[CONFIRMED]`
- **Purpose:** Synthesized Product Definition & MVP Scope Approval Gate (1:1 active record per project; unlocks `PRD.md`).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **UNIQUE**, **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `version` | `integer` | NO | `1` | `CHECK (version >= 1)` — incremented on revision/regeneration |
  | `summary_markdown` | `text` | NO | — | Human-readable product definition summary |
  | `confirmed_requirements` | `jsonb` | NO | `'[]'` | Structured array of requirement statements |
  | `in_scope_mvp` | `jsonb` | NO | `'[]'` | Explicit MVP boundaries |
  | `out_of_scope` | `jsonb` | NO | `'[]'` | Explicit deferred items |
  | `key_assumptions` | `jsonb` | NO | `'[]'` | Explicit assumptions needing user awareness |
  | `status` | `text` | NO | `'draft'` | `CHECK (IN ('draft','revision_requested','approved'))` |
  | `approved_version` | `integer` | YES | `NULL` | Snapshot of `version` explicitly approved |
  | `approved_at` | `timestamptz` | YES | `NULL` | Non-null iff `status = 'approved'` |
  | `lock_version` | `integer` | NO | `1` | Optimistic concurrency guard for inline edits |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Check:** `(status = 'approved' AND approved_at IS NOT NULL AND approved_version = version) OR (status <> 'approved' AND approved_at IS NULL)`.

#### 9. `decision_log_entries` `[CONFIRMED]`
- **Purpose:** Auditable project Decisions Log (`PRD.md` `FR-024`), populated on scope/document approvals and manual user entries.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `category` | `text` | NO | `'scope'` | `CHECK (IN ('scope','architecture','data','ux','other'))` |
  | `source` | `text` | NO | `'manual'` | `CHECK (IN ('manual','scope_approval','document_approval'))` |
  | `title` | `text` | NO | — | `CHECK (char_length(trim(title)) BETWEEN 1 AND 160)` |
  | `decision` | `text` | NO | — | What was decided |
  | `rationale` | `text` | NO | `''` | Why it was decided |
  | `related_doc_type` | `text` | YES | `NULL` | `CHECK (related_doc_type IS NULL OR related_doc_type IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS'))` |
  | `related_version_id` | `uuid` | YES | `NULL` | **Composite FK** `(related_version_id, project_id)` → `document_versions(id, project_id)` `ON DELETE SET NULL (related_version_id)` *(PG 15+)* |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `(project_id, category, created_at DESC)`; `(project_id, created_at DESC)`.

---

### 3.3 Domain C — Blueprint Documents, Immutable Versions & Dependencies (3 Tables)

#### 10. `project_documents` `[CONFIRMED]`
- **Purpose:** Current head & workflow state pointer for each of the **six** blueprint documents per project.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `doc_type` | `text` | NO | — | `CHECK (IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS'))` |
  | `status` | `text` | NO | `'not_generated'` | `CHECK (IN ('not_generated','draft','approved','out_of_sync'))` |
  | `current_version_id` | `uuid` | YES | `NULL` | **Composite FK** `(current_version_id, id)` → `document_versions(id, document_id)` |
  | `approved_version_id` | `uuid` | YES | `NULL` | **Composite FK** `(approved_version_id, id)` → `document_versions(id, document_id)` |
  | `has_manual_edits` | `boolean` | NO | `false` | True if current head originated from user edit (drives overwrite warning) |
  | `out_of_sync_reason` | `text` | YES | `NULL` | e.g., `'Upstream PRD.md updated to v3'` |
  | `out_of_sync_at` | `timestamptz` | YES | `NULL` | |
  | `lock_version` | `integer` | NO | `1` | Optimistic concurrency token for manual edits & approvals |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique:** `UNIQUE (project_id, doc_type)`; `UNIQUE (id, project_id)`.
- **Check Constraints:**
  - `(status = 'not_generated' AND current_version_id IS NULL AND approved_version_id IS NULL)`
  - `OR (status = 'approved' AND current_version_id IS NOT NULL AND approved_version_id = current_version_id)`
  - `OR (status IN ('draft','out_of_sync') AND current_version_id IS NOT NULL AND approved_version_id IS NULL)`
- **Indexes:** `(project_id, doc_type)`.
- **Migration Note:** Circular FK between `project_documents` and `document_versions` is added via `ALTER TABLE` after both tables are created.

#### 11. `document_versions` `[CONFIRMED]`
- **Purpose:** **Database-enforced immutable historical snapshots** of every generated, regenerated, or manually saved blueprint document.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `document_id` | `uuid` | NO | — | **Composite FK** `(document_id, project_id)` → `project_documents(id, project_id)` `ON DELETE CASCADE` |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `version_number` | `integer` | NO | — | `CHECK (version_number >= 1)` — monotonic per document |
  | `content_markdown` | `text` | NO | — | Valid GFM Markdown (`NFR-004`) — **immutable via trigger** |
  | `content_sha256` | `text` | NO | — | Integrity & no-op edit hash — **immutable via trigger** |
  | `origin` | `text` | NO | — | `CHECK (IN ('ai_generated','ai_regenerated','user_edit'))` — **immutable via trigger** |
  | `change_summary` | `text` | YES | `NULL` | Optional user note or regen instruction — **immutable via trigger** |
  | `source_product_def_version` | `integer` | YES | `NULL` | Approved `product_definitions.version` snapshot — **immutable via trigger** |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `approved_at` | `timestamptz` | YES | `NULL` | Set-once approval timestamp (`NULL → timestamp` only) |
  | `created_at` | `timestamptz` | NO | `now()` | **immutable via trigger** |
- **Unique / Indexes:** `UNIQUE (document_id, version_number)`; `UNIQUE (id, document_id)`; `UNIQUE (id, project_id)`; `(document_id, version_number DESC)`.
- **Immutability Enforcement (`BEFORE UPDATE` Trigger) `[CONFIRMED]`:**
  - Every content, identity, origin, and dependency-metadata column (`id`, `document_id`, `project_id`, `version_number`, `content_markdown`, `content_sha256`, `origin`, `change_summary`, `source_product_def_version`, `created_at`) is **strictly rejected on `UPDATE`** if `NEW.<col> IS DISTINCT FROM OLD.<col>`.
  - Only two narrow transitions are permitted:
    1. **Approval metadata:** `approved_at` transitioning **once** from `NULL` to a non-null timestamp (`OLD.approved_at IS NULL AND NEW.approved_at IS NOT NULL`). Clearing or rewriting an already-set `approved_at` raises an exception.
    2. **Cascading FK cleanup:** `generation_attempt_id` transitioning **only** to `NULL` (to preserve `ON DELETE SET NULL` when a `generation_attempts` row is purged/deleted). Reassigning it to a different non-null UUID raises an exception.
  - **Content edits** always insert a **new** `document_versions` row (`version_number + 1`).
  - **Deletions:** `BEFORE UPDATE` does **not** block `DELETE` / `ON DELETE CASCADE`, so legitimate project and account deletion flows continue to cascade cleanly.
  - **Required Migration Tests:** Reject updating `content_markdown`, `content_sha256`, `origin`, `version_number`, `source_product_def_version`, `project_id`, `document_id`, `id`, and `created_at`; allow single `NULL → timestamptz` update on `approved_at`; reject second modification/clearing of `approved_at`; allow `generation_attempt_id → NULL` on attempt deletion; reject non-null reassignment of `generation_attempt_id`; verify cascading project/user deletion succeeds.

#### 12. `document_dependency_snapshots` `[CONFIRMED]`
- **Purpose:** Relational record of the **exact upstream `document_version_id`s** consumed when producing a specific `document_version`.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `document_version_id` | `uuid` | NO | — | **Composite FK** `(document_version_id, project_id)` → `document_versions(id, project_id)` `ON DELETE CASCADE` |
  | `upstream_document_version_id` | `uuid` | NO | — | **Composite FK** `(upstream_document_version_id, project_id)` → `document_versions(id, project_id)` `ON DELETE CASCADE` |
  | `upstream_doc_type` | `text` | NO | — | `CHECK (IN ('PRD','DESIGN','ARCHITECTURE','DATABASE','API','AGENTS'))` |
  | `created_at` | `timestamptz` | NO | `now()` | |
- **Unique / Check / Indexes:** `UNIQUE (document_version_id, upstream_document_version_id)`; `CHECK (document_version_id <> upstream_document_version_id)`; `(document_version_id)`; `(upstream_document_version_id)`.
- **Immutability Rule:** Append-only snapshots; rows are inserted alongside a new `document_versions` row and never updated (a `BEFORE UPDATE` trigger rejecting all updates may be added in the same migration).

---

### 3.4 Domain D — AI Generation Recovery, Fencing, Quotas & Rate Limiting (4 Tables)

#### 13. `generation_attempts` `[CONFIRMED]`
- **Purpose:** Tracks every AI run, active locks, **fencing tokens**, idempotency request hashes, checkpoints, leases, and token accounting (provider-independent).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `user_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `workflow_type` | `text` | NO | — | `CHECK (IN ('discovery_round','product_definition','blueprint_doc','roadmap','task_prompt','feedback_analysis'))` |
  | `target_key` | `text` | NO | — | Deterministic target lock key (e.g., `'PRD'`, `'roadmap'`, `'round:2'`, `'task:<uuid>'`) |
  | `idempotency_key` | `text` | YES | `NULL` | Client-supplied key preventing duplicate requests/charges |
  | `request_fingerprint` | `text` | YES | `NULL` | Canonical SHA-256 of normalized request parameters *(detects conflicting idempotency-key reuse)* |
  | `fencing_token` | `bigint` | NO | — | Monotonic token (`nextval` sequence) assigned on lock acquisition; prevents stale writers from publishing |
  | `status` | `text` | NO | `'running'` | `CHECK (IN ('running','completed','failed','cancelled','stale'))` |
  | `attempt_number` | `integer` | NO | `1` | `CHECK (attempt_number >= 1)` |
  | `dependency_snapshot` | `jsonb` | YES | `NULL` | Upstream version IDs / scope version locked at start |
  | `checkpoint_ref` | `jsonb` | YES | `NULL` | Last valid persisted checkpoint for resumable multi-doc runs |
  | `error_code` | `text` | YES | `NULL` | Safe internal code (`PROVIDER_TIMEOUT`, `SCHEMA_INVALID`, `ABORTED`, `LEASE_LOST`, etc.) |
  | `error_summary` | `text` | YES | `NULL` | Sanitized user-safe message (no stack traces/secrets) |
  | `ai_provider` | `text` | YES | `NULL` | Populated at runtime (provider selection `[DEFERRED]`) |
  | `model_tier` | `text` | NO | — | `CHECK (IN ('fast','reasoning'))` |
  | `model_id` | `text` | YES | `NULL` | Exact model identifier used |
  | `prompt_template_version` | `text` | NO | — | e.g., `'blueprint_doc.v1'` |
  | `input_tokens` | `integer` | YES | `NULL` | `CHECK (input_tokens IS NULL OR input_tokens >= 0)` |
  | `output_tokens` | `integer` | YES | `NULL` | `CHECK (output_tokens IS NULL OR output_tokens >= 0)` |
  | `estimated_cost_micros` | `bigint` | YES | `NULL` | App estimate in USD micro-units (**not** authoritative provider billing) |
  | `lease_expires_at` | `timestamptz` | NO | — | Expiration cutoff for lease renewal / stale-attempt recovery |
  | `started_at` | `timestamptz` | NO | `now()` | |
  | `completed_at` | `timestamptz` | YES | `NULL` | |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Critical Partial Unique Index (Active Lock):**
  - `CREATE UNIQUE INDEX gen_attempts_active_lock ON generation_attempts (project_id, target_key) WHERE status = 'running';`
  - **PG Note:** Partial index predicates cannot use non-`IMMUTABLE` `NOW()`. Expired `running` rows (`lease_expires_at < NOW()`) are swept to `stale` inside the acquisition transaction before inserting the new attempt.
- **Idempotency Unique Index:** `UNIQUE (user_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.
- **Other Indexes:** `(project_id, workflow_type, created_at DESC)`; `(lease_expires_at) WHERE status = 'running'`; `(project_id, target_key, fencing_token DESC)`.

#### 14. `usage_quota_periods` `[CONFIRMED]`
- **Purpose:** Per-user beta period counter supporting configurable limits and atomic reservations *(no paid billing engine)*.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `user_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` |
  | `period_start` | `timestamptz` | NO | — | Period start (UTC; cadence `[DEFERRED]`) |
  | `period_end` | `timestamptz` | NO | — | `CHECK (period_end > period_start)` |
  | `ai_generations_used` | `integer` | NO | `0` | `CHECK (ai_generations_used >= 0)` |
  | `ai_generations_reserved` | `integer` | NO | `0` | `CHECK (ai_generations_reserved >= 0)` |
  | `ai_generations_limit` | `integer` | YES | `NULL` | `NULL` = inherit global env config; non-null = per-user override |
  | `projects_limit` | `integer` | YES | `NULL` | `NULL` = inherit global env config; non-null = per-user override |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique:** `UNIQUE (user_id, period_start, period_end)`.

#### 15. `quota_reservations` `[CONFIRMED]`
- **Purpose:** Per-attempt reservation guaranteeing **at-most-one quota charge per `generation_attempt`** and safe expired-reservation recovery.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `quota_period_id` | `uuid` | NO | — | **FK** → `usage_quota_periods(id)` `ON DELETE CASCADE` |
  | `user_id` | `text` | NO | — | **FK** → `users(id)` `ON DELETE CASCADE` |
  | `generation_attempt_id` | `uuid` | NO | — | **UNIQUE**, **FK** → `generation_attempts(id)` `ON DELETE CASCADE` |
  | `fencing_token` | `bigint` | NO | — | Must match `generation_attempts.fencing_token` at settlement time |
  | `units` | `integer` | NO | `1` | `CHECK (units > 0)` |
  | `status` | `text` | NO | `'reserved'` | `CHECK (IN ('reserved','settled','released','expired'))` |
  | `expires_at` | `timestamptz` | NO | — | Mirrors/caps `generation_attempts.lease_expires_at` |
  | `resolved_at` | `timestamptz` | YES | `NULL` | |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `(quota_period_id, status)`; `(expires_at) WHERE status = 'reserved'`.

#### 16. `rate_limit_buckets` `[CONFIRMED]`
- **Purpose:** PostgreSQL-backed fixed-window request counters replacing Upstash Redis in MVP (`ARCHITECTURE.md` Section 4.1) — also enforces **global OpenRouter free-tier RPM/RPD budgets** without adding new tables (preserving the approved **23-table** schema).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `scope` | `text` | NO | — | e.g., `'auth_login'`, `'auth_forgot'`, `'ai_generate'`, `'api_write'`, **`'openrouter_global_rpm'`**, **`'openrouter_global_rpd'`** |
  | `identifier_hash` | `text` | NO | — | **HMAC-SHA-256** of IP or `user_id` using `RATE_LIMIT_HMAC_SECRET` (or constant `'global'` for provider-wide OpenRouter budgets) |
  | `key_version` | `smallint` | NO | `1` | Enables zero-downtime HMAC secret rotation |
  | `window_start` | `timestamptz` | NO | — | Truncated window boundary (minute or UTC day) |
  | `window_seconds` | `integer` | NO | — | `CHECK (window_seconds > 0)` (e.g., `60` for RPM, `86400` for RPD) |
  | `request_count` | `integer` | NO | `1` | `CHECK (request_count >= 0)` — **counts every upstream provider call, including retries, schema-repairs, and failed calls** |
  | `expires_at` | `timestamptz` | NO | — | Cleanup cutoff (`window_start + window_seconds + grace`) |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Primary Key:** `(scope, identifier_hash, key_version, window_start)`.
- **Indexes:** `(expires_at)` for automated pruning.
- **Global Provider Budget & Per-User Concurrency Rule `[CONFIRMED]`:** OpenRouter free tier caps at **20 RPM / 50 RPD** globally (reset **00:00 UTC** `[VERIFIED]`) and counts failed/blocked attempts. ZeroPhase enforces configurable provisional safety defaults inside `rate_limit_buckets`: **`openrouter_global_rpd = 45`**, **`openrouter_global_rpm = 15`** (`identifier_hash = 'global'`), and **`openrouter_user_rpd = 20`** (`identifier_hash = HMAC(user_id)`), plus **`max 1 concurrent generation per user`** (enforced via `generation_attempts` query `WHERE user_id = $1 AND status = 'running' AND lease_expires_at > NOW()` inside the acquisition tx). **Every** outbound provider call (initial, retry, or schema-repair) increments global & per-user provider request budgets **before** dispatch and is **not refunded** on upstream failure. *(Per-user `quota_reservations` remain distinct and are released on systemic failure so users are not penalized for provider outages.)*
- **HMAC Key Rotation Behavior `[CONFIRMED]`:** Use `RATE_LIMIT_HMAC_SECRET` + `RATE_LIMIT_HMAC_KEY_VERSION` (with optional `RATE_LIMIT_HMAC_SECRET_PREVIOUS`). New increments write under the active `key_version`; rate checks sum counts across active + previous version only for overlapping active windows (typically 1–15 minutes). Once the previous window expires, old buckets are pruned automatically and the previous secret can be retired with zero raw IP exposure.

---

### 3.5 Domain E — Implementation Roadmap, Tasks & Dependencies (4 Tables)

#### 17. `roadmaps` `[CONFIRMED]`
- **Purpose:** Ties a generated roadmap to the **exact 6 approved blueprint document versions** that unlocked it.
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `version` | `integer` | NO | `1` | `CHECK (version >= 1)` |
  | `status` | `text` | NO | `'active'` | `CHECK (IN ('active','out_of_sync','superseded'))` |
  | `source_doc_versions` | `jsonb` | NO | — | Map of all 6 `{ docType: documentVersionId }` snapshots at unlock time |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique:** `UNIQUE (project_id, version)`; `UNIQUE (id, project_id)`.
- **Partial Unique:** `UNIQUE (project_id) WHERE status IN ('active','out_of_sync')`.

#### 18. `roadmap_phases` `[CONFIRMED]`
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `roadmap_id` | `uuid` | NO | — | **Composite FK** `(roadmap_id, project_id)` → `roadmaps(id, project_id)` `ON DELETE CASCADE` |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `order_index` | `integer` | NO | — | `CHECK (order_index >= 0)` |
  | `title` | `text` | NO | — | |
  | `description` | `text` | NO | `''` | |
  | `milestone_summary` | `text` | YES | `NULL` | Phase exit milestone |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique:** `UNIQUE (roadmap_id, order_index)`; `UNIQUE (id, project_id)`; `UNIQUE (id, roadmap_id, project_id)`.

#### 19. `roadmap_tasks` `[CONFIRMED]`
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `phase_id` | `uuid` | NO | — | **Composite FK** `(phase_id, roadmap_id, project_id)` → `roadmap_phases(id, roadmap_id, project_id)` `ON DELETE CASCADE` |
  | `roadmap_id` | `uuid` | NO | — | Denormalized for fast roadmap-wide progress/order queries |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `task_code` | `text` | NO | — | Stable human code (`'TASK-01'`, etc.) |
  | `order_index` | `integer` | NO | — | `CHECK (order_index >= 0)` |
  | `title` | `text` | NO | — | |
  | `description` | `text` | NO | `''` | |
  | `acceptance_criteria` | `jsonb` | NO | `'[]'` | Array of `{ id, text, selfReportedChecked }` |
  | `status` | `text` | NO | `'not_started'` | `CHECK (IN ('not_started','in_progress','blocked','completed'))` |
  | `user_notes` | `text` | NO | `''` | Personal notes |
  | `completed_at` | `timestamptz` | YES | `NULL` | **User-reported completion only** — never labeled "verified" |
  | `created_at` | `timestamptz` | NO | `now()` | |
  | `updated_at` | `timestamptz` | NO | `now()` | |
- **Unique / Check / Indexes:** `UNIQUE (roadmap_id, task_code)`; `UNIQUE (id, project_id)`; `CHECK ((status = 'completed') = (completed_at IS NOT NULL))`; `(phase_id, order_index)`; `(roadmap_id, status)`.

#### 20. `task_dependencies` `[CONFIRMED]`
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `task_id` | `uuid` | NO | — | **Composite FK** `(task_id, project_id)` → `roadmap_tasks(id, project_id)` `ON DELETE CASCADE` |
  | `depends_on_task_id` | `uuid` | NO | — | **Composite FK** `(depends_on_task_id, project_id)` → `roadmap_tasks(id, project_id)` `ON DELETE CASCADE` |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `created_at` | `timestamptz` | NO | `now()` | |
- **Primary Key / Check / Indexes:** `PK (task_id, depends_on_task_id)`; `CHECK (task_id <> depends_on_task_id)`; `(depends_on_task_id)`.

---

### 3.6 Domain F — Personalized Prompts, Feedback & Workflow Audit (3 Tables)

#### 21. `prompt_records` `[CONFIRMED]`
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `task_id` | `uuid` | NO | — | **Composite FK** `(task_id, project_id)` → `roadmap_tasks(id, project_id)` `ON DELETE CASCADE` |
  | `parent_prompt_id` | `uuid` | YES | `NULL` | **Composite FK** `(parent_prompt_id, project_id)` → `prompt_records(id, project_id)` `ON DELETE SET NULL (parent_prompt_id)` *(PG 15+)* |
  | `target_agent` | `text` | NO | — | `CHECK (IN ('codex','antigravity','cursor','claude_code','generic'))` |
  | `prompt_text` | `text` | NO | — | Copy-paste-ready formatted prompt |
  | `included_context_refs` | `jsonb` | NO | `'[]'` | Excerpts/versions bundled (`{ docType, versionId, section }`) |
  | `experience_level_snapshot` | `text` | NO | — | User level used when crafting this prompt |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `created_at` | `timestamptz` | NO | `now()` | |
- **Unique / Indexes:** `UNIQUE (id, project_id)`; `(project_id, created_at DESC, id DESC)`; `(task_id, created_at DESC)`; `(project_id, target_agent, created_at DESC)`.

#### 22. `agent_feedback_entries` `[CONFIRMED]`
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `task_id` | `uuid` | NO | — | **Composite FK** `(task_id, project_id)` → `roadmap_tasks(id, project_id)` `ON DELETE CASCADE` |
  | `prompt_record_id` | `uuid` | NO | — | **Composite FK** `(prompt_record_id, project_id)` → `prompt_records(id, project_id)` `ON DELETE CASCADE` |
  | `feedback_type` | `text` | NO | — | `CHECK (IN ('error_log','partial_progress','review_summary'))` |
  | `submitted_text` | `text` | NO | — | Untrusted user-pasted output *(redacted/capped before AI call)* |
  | `ai_diagnosis` | `text` | YES | `NULL` | Contextual analysis of error/gap |
  | `gap_summary` | `jsonb` | YES | `NULL` | Structured gaps vs. acceptance criteria |
  | `verification_checklist` | `jsonb` | YES | `NULL` | Manual checklist for user to observe — **never auto-verified** |
  | `follow_up_prompt_id` | `uuid` | YES | `NULL` | **Composite FK** `(follow_up_prompt_id, project_id)` → `prompt_records(id, project_id)` `ON DELETE SET NULL (follow_up_prompt_id)` *(PG 15+)* |
  | `generation_attempt_id` | `uuid` | YES | `NULL` | **FK** → `generation_attempts(id)` `ON DELETE SET NULL` |
  | `created_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `(prompt_record_id, created_at ASC)`; `(task_id, created_at DESC)`.

#### 23. `workflow_events` `[CONFIRMED]`
- **Purpose:** Append-only lifecycle & approval audit log (lightweight IDs/metadata only — no full document bodies or secrets).
- **Columns:**
  | Column | Type | Null | Default | Notes / Constraints |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | `uuid` | NO | `gen_random_uuid()` | **PK** |
  | `project_id` | `uuid` | NO | — | **FK** → `projects(id)` `ON DELETE CASCADE` |
  | `actor_user_id` | `text` | YES | `NULL` | **FK** → `users(id)` `ON DELETE SET NULL` |
  | `event_type` | `text` | NO | — | `CHECK (IN ('project_created','scope_approved','scope_revision_requested','doc_generated','doc_approved','doc_marked_out_of_sync','roadmap_unlocked','roadmap_generated','task_status_changed','project_archived'))` |
  | `entity_type` | `text` | NO | — | e.g., `'project_document'`, `'product_definition'`, `'roadmap_task'` |
  | `entity_id` | `uuid` | YES | `NULL` | Affected entity ID |
  | `metadata` | `jsonb` | NO | `'{}'` | Minimal non-sensitive context (`fromStatus`, `toStatus`, `versionNumber`, etc.) |
  | `created_at` | `timestamptz` | NO | `now()` | |
- **Indexes:** `(project_id, created_at DESC)`.

---

## 4. Document Lifecycle, Versioning & Transactional Invariants

DAG (`PRD.md` Section 12.1): `PRD` → (`DESIGN`, `ARCHITECTURE`) → `DATABASE` → `API` → `AGENTS`.

1. **Initial Project Creation:** Create `projects` row + seed all 6 `project_documents` rows in `status = 'not_generated'` inside one transaction.
2. **Sequential Generation:** Server checks `product_definitions.status = 'approved'` before generating `PRD.md`, and verifies required upstream `project_documents.current_version_id IS NOT NULL` before generating downstream docs.
3. **Immutable Versioning on Save / Regenerate (Single Transaction):**
   - Lock `project_documents` (`SELECT ... FOR UPDATE`) and verify `lock_version`.
   - Reject if `status = 'approved'` or `has_manual_edits = true` without explicit `confirmOverwrite: true`.
   - Insert new immutable `document_versions` row (`MAX(version_number) + 1`) + `document_dependency_snapshots` rows.
   - Advance `project_documents` (`current_version_id = new_id`, `approved_version_id = NULL`, `status = 'draft'`, `lock_version += 1`).
   - **Downstream Invalidation:** Mark every existing transitive descendant (`status IN ('draft','approved')`) as `status = 'out_of_sync'`, `approved_version_id = NULL`, `out_of_sync_reason`, `out_of_sync_at = NOW()`, `lock_version += 1` — **never overwriting** descendant content.
   - Mark any active `roadmaps` row `out_of_sync`.
   - Append `workflow_events` row(s).
4. **Explicit Approval of a Specific Version:**
   - Inside one transaction, verify `current_version_id = requestedVersionId` and `lock_version`; set `document_versions.approved_at = COALESCE(approved_at, NOW())` (trigger permits single `NULL → timestamptz` transition); update `project_documents` (`status = 'approved'`, `approved_version_id = current_version_id`, `lock_version += 1`); insert `decision_log_entries` + `workflow_events`.
5. **Roadmap Unlock Check (All 6 Current Versions Approved & Consistent):**
   - Verify all **6** `project_documents` rows have `status = 'approved'` AND `approved_version_id = current_version_id`.
   - Verify every `document_dependency_snapshots` entry belonging to each doc's `approved_version_id` matches the upstream document's current `approved_version_id`.

---

## 5. Generation Fencing, Recovery & Atomic Quota Accounting

### 5.1 Fencing Token & Lease Acquisition
1. **Acquire (Single DB Transaction):**
   - Check `idempotency_key` for this `user_id`:
     - If found and **`request_fingerprint` differs** → **reject with conflict** (prevents silent key reuse with altered parameters).
     - If found with matching `request_fingerprint` and `status IN ('running','completed')` → return existing attempt status/result without double-charging.
   - Sweep expired locks for `(project_id, target_key)` where `status = 'running' AND lease_expires_at < NOW()`: flip to `status = 'stale'`, mark linked `quota_reservations` as `'expired'`, and decrement `usage_quota_periods.ai_generations_reserved`.
   - `SELECT ... FOR UPDATE` on active `usage_quota_periods` row (create if absent for current configurable period) and verify `ai_generations_used + ai_generations_reserved + 1 <= effective_limit`.
   - Draw next monotonic `fencing_token` from a PostgreSQL sequence (`generation_fencing_seq`).
   - Insert `generation_attempts` (`status = 'running'`, `fencing_token`, `lease_expires_at = NOW() + lease_duration`). *(Partial unique index `WHERE status = 'running'` enforces at most one active run.)*
   - Insert `quota_reservations` (`status = 'reserved'`, `generation_attempt_id UNIQUE`, `fencing_token`).
   - Increment `usage_quota_periods.ai_generations_reserved += 1`.
2. **Lease Renewal (Long-Running Streams):**
   - Concurrency-safe conditional update: `UPDATE generation_attempts SET lease_expires_at = NOW() + lease_duration, updated_at = NOW() WHERE id = $1 AND fencing_token = $2 AND status = 'running' AND lease_expires_at > NOW()`. If `0` rows updated, the attempt lost its lease and **must abort immediately** without publishing.
3. **Fenced Publish & Settlement (Single DB Transaction):**
   - Lock `generation_attempts` row (`SELECT ... FOR UPDATE`) and verify **all four conditions**:
     1. `user_id` and `project_id` match expected ownership.
     2. `fencing_token` matches the attempt's issued token.
     3. `status = 'running'` AND `lease_expires_at > NOW()`.
     4. Upstream `dependency_snapshot` versions still match current project state (reject/mark stale if an upstream edit invalidated the run mid-flight).
   - If any check fails → **do not publish output**; abort cleanly with `LEASE_LOST` / `DEPENDENCY_CHANGED`.
   - Persist validated output (e.g., new `document_versions` row + checkpoint in `checkpoint_ref`).
   - Mark `generation_attempts` `completed` (recording token estimates & `estimated_cost_micros`).
   - Settle `quota_reservations` (`WHERE generation_attempt_id = $1 AND fencing_token = $2 AND status = 'reserved'`) → `'settled'`, decrement `ai_generations_reserved`, increment `ai_generations_used`. *(Guarantees strictly at-most-once settlement.)*
4. **Failure / Cancellation / Expiry Release:**
   - Conditional update only when `status = 'running'` and matching `fencing_token` (or `lease_expires_at < NOW()` for stale sweep): set `failed`/`cancelled`/`stale`, mark reservation `released`/`expired`, decrement `ai_generations_reserved`, leave prior valid document content untouched.
5. **Resumable Checkpoints:** Multi-doc runs commit each doc independently; closing the browser stops the in-flight HTTP stream (MVP is **resumable**, not detached background execution), and retrying resumes from the last persisted checkpoint.

> **Accounting Distinction:** `usage_quota_periods` and `quota_reservations` govern **application-level free-beta quotas**. `generation_attempts.input_tokens`, `output_tokens`, and `estimated_cost_micros` are **internal estimates only** — actual AI provider billing dashboards/invoices remain the authoritative financial source.

---

## 6. Authorization, Privacy, Retention & Cleanup

- **Authorization (RLS Deferred for MVP) `[CONFIRMED]`:**
  - PostgreSQL RLS is **deferred for MVP** because ZeroPhase runs as a single server-side DB role over Neon PgBouncer transaction pooling with Better Auth (not per-user DB JWTs).
  - **Every** protected read, write, export, and AI generation operation must pass through centralized ownership checks (`projects.owner_id = session.user.id`) in `src/server/services/*`.
  - Composite foreign keys prevent cross-project data corruption; they **never** replace authorization.
- **Privacy & Authentication Data Minimization `[CONFIRMED]` `[VERIFIED]`:**
  - Rate limiting hashes identifiers using **HMAC-SHA-256** with dedicated secret `RATE_LIMIT_HMAC_SECRET` (+ `key_version` rotation). Raw IPs are not stored in `rate_limit_buckets`.
  - Better Auth sets `advanced.ipAddress.disableIpTracking: true` (disables storing IPs in `sessions` and turns off Better Auth's built-in IP limiter, superseded by `rate_limit_buckets`).
  - `databaseHooks.session.create.before` clears/minimizes `sessions.user_agent` (`null` by default).
- **Automated Cleanup Policy `[CONFIRMED]`:**
  - Schedule lightweight periodic cleanup (in-process maintenance job or scheduled endpoint protected by internal secret — no Redis/queue needed):
    - Delete expired `sessions` (`expires_at < NOW()`).
    - Delete expired `verifications` (`expires_at < NOW()`).
    - Delete expired `rate_limit_buckets` (`expires_at < NOW()`).
    - Sweep stale `generation_attempts` & expired `quota_reservations`.
  - Document retention windows in `/privacy` once beta launch policies are finalized.
- **Account & Project Deletion:** `ON DELETE CASCADE` removes all project data on project deletion, and removes all sessions, accounts, preferences, quotas, attempts, and projects on account deletion.

---

## 7. Driver, Connection Management, PostgreSQL 15+ & Backups

### 7.1 Approved Driver & Neon Connection Strategy `[CONFIRMED]` `[VERIFIED]`
- **Approved Driver:** **`drizzle-orm/node-postgres`** with **`pg.Pool`** for the container-based Node.js runtime (**Railway / Render**). Provides full interactive `db.transaction(...)` and `SELECT ... FOR UPDATE` support. *(Do **not** use `drizzle-orm/neon-http` for transactional writes — official docs confirm it lacks interactive transaction support `[VERIFIED]`.)*
- **Dual Neon URLs:**
  - `DATABASE_URL` (pooled `-pooler` endpoint, PgBouncer transaction mode) → runtime app pool. Avoid session-level `SET`, `LISTEN/NOTIFY`, temp tables, and server-side named prepared statements across pooled connections.
  - `DATABASE_URL_UNPOOLED` (direct endpoint) → `drizzle-kit migrate`, seeding, administrative tasks, and `pg_dump`.
- **Pool Sizing & Lifecycle:** Keep `pg.Pool` conservative for small containers & Neon free tier (e.g., `max: 5–10`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`), handle pool error events cleanly, and close pool gracefully on `SIGTERM`.

### 7.2 PostgreSQL 15+ Compatibility & Migrations `[CONFIRMED]`
- **Minimum Version:** **PostgreSQL 15+** (verify exact major version during Neon provisioning; Neon defaults to PG 16/17).
- **Required PG 15+ Features:** Partial unique indexes (`WHERE status = 'running'`), composite foreign keys, column-specific `ON DELETE SET NULL (col)` on composite FKs (`decision_log_entries.related_version_id`, `prompt_records.parent_prompt_id`, `agent_feedback_entries.follow_up_prompt_id`), and `BEFORE UPDATE` immutability triggers.
- **Migration Conventions:** Generate with `drizzle-kit generate` → review SQL manually (especially triggers, circular FKs, partial indexes, and `CHECK` constraints) → commit under `drizzle/` → execute via `drizzle-kit migrate` against `DATABASE_URL_UNPOOLED` using expand/contract backward-compatible changes.
- **Rollback & Recovery:** Never drop columns/data destructively in the same release as code changes; test migrations on an isolated Neon branch before production; keep down-migration/recovery SQL procedures documented per breaking release.

### 7.3 Backup & Recovery Strategy `[CONFIRMED]`
- **Neon Point-in-Time History:** Retain Neon PITR/history (6 hours on Free Tier `[VERIFIED]`; upgrade window on paid tier as growth warrants).
- **Off-Site Encrypted Backups (Required Before Broad Public Beta):** Scheduled encrypted `pg_dump` (via `DATABASE_URL_UNPOOLED`) to private, access-controlled off-site object storage `[DEFERRED: provider & schedule]`.
- **Access Controls, Retention & Restore Testing:** Restrict backup keys strictly to ops/admin (least privilege, encrypted at rest with separate key management), enforce documented retention/rotation (e.g., daily/weekly), and **periodically test restoring** into a fresh Neon branch verifying row counts, triggers, and app startup.

### 7.4 Relational vs. JSONB, Pagination & Seed Data
- **Relational columns** for filtered, joined, counted, constrained, or locked data; **`jsonb`** strictly for cohesive Zod-validated payloads (`discovery_rounds`, `product_definitions` lists, `roadmap_tasks.acceptance_criteria`, `prompt_records.included_context_refs`, `workflow_events.metadata`).
- **Pagination:** Keyset cursor pagination (`(updated_at DESC, id DESC)` on `projects`; `(created_at DESC, id DESC)` on `prompt_records`, `decision_log_entries`, `workflow_events`).
- **Seed Data:** Idempotent dev/test script using **ZeroPhase itself** as the illustrative project (aligned with `DESIGN.md`); never executed in production.

---

## 8. Required Database & Concurrency Tests (Vitest + Real PostgreSQL 15+)

1. **Migration & Trigger Validation:** Fresh schema migrate on empty PG 15+; verify `document_versions` `BEFORE UPDATE` trigger rejects content/identity/origin/dependency edits, permits single `approved_at` `NULL → timestamptz` transition, rejects second modification, permits `generation_attempt_id → NULL` on attempt delete, and rejects non-null reassignment.
2. **Cross-User Authorization Isolation:** `User A` vs `User B` across direct IDs, nested doc/task/prompt routes, exports, and mutations (verifying centralized ownership checks deny access without leaking existence).
3. **Cross-Project Composite FKs:** Attempt linking `task_dependencies`, `document_dependency_snapshots`, `prompt_records`, `agent_feedback_entries`, and `decision_log_entries` across two projects; assert DB rejection.
4. **Generation Fencing & Concurrency:**
   - Two simultaneous generation requests for the same `(project_id, target_key)` → only one acquires the active lock.
   - Stale worker holding an expired `fencing_token` attempts to renew lease, publish output, or settle reservation after a new worker acquired a higher token → all stale writes fail cleanly with zero quota double-charge.
   - Reusing an `idempotency_key` with a different `request_fingerprint` → rejected with conflict.
   - Upstream edit while a generation is running → fenced publish rejects stale dependency snapshot.
5. **Atomic Quota & Rate Limiting:** Parallel reservations hitting `effective_limit` never oversubscribe; expired reservation sweep restores quota cleanly; HMAC-SHA-256 rate-limit key rotation works seamlessly across overlapping windows.
6. **Workflow Gates & Cascade Deletion:** Upstream edit flips transitive descendants `out_of_sync` without overwriting content; roadmap unlock rejects `< 6` approved docs or mismatched dependency snapshots; project & account deletes cascade cleanly.

---

## 9. Requirement Enforcement Matrix

| Requirement | PostgreSQL Guarantee | Required Server-Side Enforcement |
| :--- | :--- | :--- |
| Auth & session minimization (`FR-001`) | `UNIQUE`, `FK`, `CHECK` | Better Auth `scrypt`, `disableIpTracking: true`, `userAgent` hook minimization |
| Single-owner isolation (`SEC-002`) | `projects.owner_id NOT NULL` | Centralized `owner_id = session.user.id` check on every protected operation |
| Cross-project integrity | **Yes** (composite FKs `(id, project_id)`) | Return `404`/`403` without leaking existence *(does not replace authz)* |
| Scope gate before `PRD.md` (`AC-002`) | `product_definitions` CHECK | Verify `status = 'approved'` before starting `PRD.md` generation |
| Immutable doc versions (`AC-003`) | **Yes** (`BEFORE UPDATE` trigger) | Insert new version row for every content edit/regeneration |
| Transitive `out_of_sync` (`AC-004`) | No (DAG traversal) | Single DB transaction using shared DAG constant |
| 6-doc roadmap unlock (`AC-005`) | No (cross-row check) | Transactional query confirming 6 `approved` + matching dependency snapshots |
| Fenced generation & idempotency | **Yes** (partial unique, `fencing_token`, unique `idempotency_key`) | Verify `request_fingerprint`, sweep expired leases, check fencing + dep snapshot on commit |
| Atomic beta quota cap (`FR-003a`) | `CHECK >= 0`, `UNIQUE generation_attempt_id` | `SELECT ... FOR UPDATE` on `usage_quota_periods`; separate from provider billing |
| Honest task progress (`FR-023`) | Column semantics | AI services have no write path to mark tasks `completed`/`verified` |

---

## 10. Deferred Decisions (Non-Blocking for `API.md` & `AGENTS.md`) `[DEFERRED]`

1. **Numeric Free-Beta Quotas & Reset Cadence:** `usage_quota_periods` supports any limit/period configuration.
2. **AI Provider, Models & Formal ZDR Policy:** Provider-independent `generation_attempts` metadata handles any provider.
3. **Production Hosting (`Railway` vs. `Render`) & Neon PG Provisioning:** Confirm exact PG version (`>= 15`) when provisioning.
4. **Off-Site Backup Storage Provider & Schedule:** Required before broad public beta; not provisioned yet.
5. **Final Retention Windows:** Align exact cleanup intervals (`sessions`, `verifications`, `rate_limit_buckets`, `workflow_events`) with `/privacy` prior to beta launch.
