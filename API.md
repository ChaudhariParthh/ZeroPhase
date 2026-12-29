# ZeroPhase — API Design & Contract Specification (`API.md`)

> **Document Status:** Approved v1.0 (API Source of Truth — Google OAuth-Only MVP & Finalized Beta Policies)  
> **Product Source of Truth:** [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) (Approved v1.3)  
> **Visual & UX Source of Truth:** [DESIGN.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DESIGN.md) (Approved v1.2)  
> **Architecture Source of Truth:** [ARCHITECTURE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/ARCHITECTURE.md) (Approved v1.2)  
> **Database Source of Truth:** [DATABASE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DATABASE.md) (Approved v1.2)  
> **Implementation Status:** Specification only — no application code, route handlers, schemas, packages, or external services have been created or provisioned.

---

## Classification Legend

- **`[CONFIRMED]`** — Approved decision/requirement inherited from `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, or `DATABASE.md`.
- **`[VERIFIED]`** — Official Next.js, Better Auth, or Vercel AI SDK contract verified via documentation lookup on 2026-12-29.
- **`[RECOMMENDED]`** — API architect recommendation for MVP clarity, security, and maintainability.
- **`[DEFERRED]`** — Intentionally deferred implementation choice (AI provider, numeric quotas, hosting); non-blocking for `AGENTS.md`.

---

## 1. API Architecture & Conventions

### 1.1 Next.js App Router Route Handlers & Internal Boundaries
- **Versioning & Base Path:** All custom ZeroPhase endpoints live under **`/api/v1/...`**. Better Auth mounts under **`/api/auth/[...all]`** via `toNextJsHandler(auth)` `[VERIFIED]`. Health check lives unversioned at **`/api/health`**.
- **Async Route Params `[VERIFIED]`:** Per Next.js 15+ App Router contract, dynamic route handler `params` are typed and awaited as `Promise<{ ... }>` (`const { projectId } = await params`).
- **Server Components vs. HTTP API:**
  - **Server Components** call `src/server/services/*` directly with the verified Better Auth session — **never** issuing redundant internal `fetch("/api/v1/...")` requests to localhost/self.
  - **Client Components & External Browser Requests** call `/api/v1/*` Route Handlers (REST JSON, downloads, or SSE streams).
- **Runtime:** Node.js runtime (`export const runtime = "nodejs"`) for all database, Better Auth, export, and AI streaming routes (required by `pg.Pool` / `drizzle-orm/node-postgres` and `scrypt`).

### 1.2 Request & Response Conventions
- **Content Types:**
  - Standard JSON API: `application/json; charset=utf-8`
  - AI Streaming: `text/event-stream; charset=utf-8` (SSE compatible with Vercel AI SDK UI Data Stream Protocol `[VERIFIED]`)
  - Exports: `text/markdown; charset=utf-8` (`.md`) or `application/zip` (`.zip`) with `Content-Disposition: attachment`
- **Success Envelope (JSON):**
  ```json
  {
    "data": { ... },
    "meta": {
      "requestId": "req_01JXYZ...",
      "nextCursor": "eyJ...",
      "hasMore": false
    }
  }
  ```
  *(Single-resource and mutation responses omit `nextCursor`/`hasMore`.)*
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "DOC_APPROVAL_REQUIRED",
      "message": "All six blueprint documents must be approved before unlocking the roadmap.",
      "details": { "blockingDocuments": ["DATABASE", "API", "AGENTS"] },
      "requestId": "req_01JXYZ..."
    }
  }
  ```
  *(Never expose stack traces, raw SQL errors, DB constraint names, provider keys, or internal file paths.)*
- **Field Casing & Validation:** JSON uses `camelCase` DTOs mapped strictly to `snake_case` Drizzle columns in `src/server/services/*`. Every request body, path param, and query string is parsed through **Zod `.strict()`** schemas so unknown/privileged fields (`ownerId`, `approvedAt`, `fencingToken`, `completedAt`, `aiGenerationsLimit`) are **rejected** (mass-assignment protection).
- **Request IDs:** Every response includes `X-Request-Id` (echoing a valid client UUID/ULID header or generating a server ID) propagated into `pino` logs and error payloads.

### 1.3 Standardized Error Codes & HTTP Status Matrix

| HTTP Status | Error Code(s) | Meaning |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_STATE_TRANSITION`, `PAYLOAD_TOO_LARGE` | Malformed request, Zod validation failure, unknown fields, or invalid transition |
| `401` | `UNAUTHENTICATED`, `SESSION_EXPIRED` | Missing, invalid, or expired Better Auth session cookie |
| `403` | `INVALID_ORIGIN`, `EMAIL_NOT_VERIFIED` | Cross-origin CSRF failure or unverified account gate *(not used for cross-user IDs)* |
| `404` | `NOT_FOUND` | Resource missing **or** owned by another user *(prevents existence enumeration)* |
| `409` | `VERSION_CONFLICT`, `IDEMPOTENCY_KEY_REUSED`, `GENERATION_IN_PROGRESS`, `OVERWRITE_CONFIRMATION_REQUIRED`, `SCOPE_NOT_APPROVED`, `UPSTREAM_NOT_READY`, `DEPENDENCY_OUT_OF_SYNC`, `ROADMAP_LOCKED`, `TASK_CYCLE_DETECTED`, `LEASE_LOST`, `DEPENDENCY_CHANGED` | Optimistic lock mismatch, active/conflicting generation, workflow gate unmet, or DAG violation |
| `413` | `REQUEST_TOO_LARGE` | Request body or pasted feedback exceeds configured size cap |
| `429` | `RATE_LIMITED`, `BETA_QUOTA_EXCEEDED`, `PROJECT_LIMIT_REACHED`, `PROVIDER_QUOTA_EXCEEDED` | Rate limit, per-user beta cap, or **global OpenRouter free-tier RPM/RPD cap** exhausted (`Retry-After` / reset timestamp included) |
| `502` | `AI_PROVIDER_ERROR`, `AI_INVALID_OUTPUT`, `EMAIL_DELIVERY_FAILED` | Upstream AI failure, failed schema repair retry, or email adapter failure |
| `503` | `SERVICE_UNAVAILABLE`, `NO_ELIGIBLE_FREE_MODEL`, `MODEL_UNAVAILABLE` | DB unreachable, health degraded, or no allowlisted `:free` OpenRouter model currently available (no paid fallback!) |
| `504` | `AI_TIMEOUT` | Upstream AI call exceeded server timeout budget |

### 1.4 Pagination, Filtering, Sorting & Concurrency
- **Keyset Cursor Pagination:** List endpoints accept `?limit=20&cursor=<opaque_base64>` (`limit` min `1`, max `100`, default `20`). Cursors encode `(sortTimestamp, id)` matching `DATABASE.md` indexes — no `OFFSET`.
- **Idempotency:** AI generation `POST` endpoints accept/require **`Idempotency-Key`** (`16–128` safe ASCII chars). Server computes `request_fingerprint` (SHA-256 of canonical normalized request params). Reusing the key with differing parameters returns `409 IDEMPOTENCY_KEY_REUSED`.
- **Optimistic Concurrency:** Editable resources (`product_definitions`, `project_documents`) require `expectedLockVersion` (`integer`). Mismatches return `409 VERSION_CONFLICT` with current `lockVersion` and `updatedAt` so the UI preserves user edits without silent overwrite.

---

## 2. Endpoint Inventory & Detailed Contracts

### Endpoint Count Summary (45 Active MVP Logical Endpoints)
| Domain | Count | Route Prefix |
| :--- | :--- | :--- |
| A. Health & Auth (Google OAuth via Better Auth) | 6 | `/api/health`, `/api/auth/*` |
| B. User Preferences, Account Export & Usage | 4 | `/api/v1/preferences`, `/api/v1/account/*`, `/api/v1/usage/*` |
| C. Projects | 5 | `/api/v1/projects` |
| D. Discovery & Product Definition | 6 | `/api/v1/projects/:projectId/discovery*`, `.../product-definition*` |
| E. Project Decisions | 3 | `/api/v1/projects/:projectId/decisions*` |
| F. Blueprint Documents, Versions & Exports | 8 | `/api/v1/projects/:projectId/documents*`, `.../export` |
| G. Roadmap, Phases & Tasks | 6 | `/api/v1/projects/:projectId/roadmap*`, `.../tasks*` |
| H. Prompts & Agent Feedback | 5 | `/api/v1/projects/:projectId/prompts*`, `.../feedback` |
| I. AI Generation Control & Recovery | 2 | `/api/v1/generations/:generationId*` |
| **Total** | **45** *(1 health + 5 active Better Auth routes + **39** custom `/api/v1` routes)* | — |

*(Deferred post-MVP email/password Better Auth routes—`/api/auth/sign-up/email`, `/api/auth/sign-in/email`, `/api/auth/request-password-reset`, `/api/auth/reset-password`—are **inactive** in MVP.)*

---

### 2.1 Domain A — Health & Authentication (Better Auth Reused Endpoints)

*Better Auth handles auth logic natively via `app/api/auth/[...all]/route.ts` wrapped in a ZeroPhase pre-handler enforcing **Origin checks** and **PostgreSQL HMAC-SHA-256 rate limiting** before delegating to `toNextJsHandler(auth)` `[CONFIRMED]` `[VERIFIED]`.*

| # | Method & Path | Purpose | Auth | Rate-Limit Scope | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `GET /api/health` | Liveness + lightweight `SELECT 1` DB readiness | Public | None (or light IP) | Returns `200 { status: "ok", db: "up" }` or `503`; no secrets/version leaks |
| 2 | `POST /api/auth/sign-in/social` | Start Google OAuth flow (`provider: "google"`) | Public | `auth_oauth` (HMAC IP) | Minimal scopes (`openid`, `email`, `profile`); creates default `user_preferences` on first login |
| 3 | `GET /api/auth/callback/google` | Google OAuth callback `[VERIFIED]` | Public (OAuth state) | Generous `auth_oauth_cb` | Verifies state/PKCE, links `accounts`, redirects to `/projects` (never blocks legitimate redirects) |
| 4 | `POST /api/auth/sign-out` | Revoke current DB session | Session | `api_write` | Deletes `sessions` row; clears cookie |
| 5 | `GET /api/auth/get-session` | Inspect current session | Public/Session | None | Returns `{ user, session }` or `null`; never leaks `accounts.password` or OAuth tokens |
| 6 | `POST /api/auth/delete-user` | Delete authenticated account `[VERIFIED]` | **Fresh Google OAuth session (`freshAge`)** | `auth_sensitive` | Requires `user.deleteUser.enabled: true` + `freshAge > 0` (`403 FRESH_SESSION_REQUIRED` if stale → prompt Google re-auth) + explicit confirmation; cascades all owned data via `ON DELETE CASCADE` |

*(Deferred/inactive: email/password sign-up/sign-in, password reset, email verification, and Resend delivery. Note: `POST /api/auth/delete-user` does **not** use email confirmation while Resend is deferred; it enforces Better Auth's supported `session.freshAge` recent Google OAuth check `[VERIFIED]`.)*

---

### 2.2 Domain B — User Preferences, Account Export & Beta Usage (4 Endpoints)

#### 11. `GET /api/v1/preferences`
- **Purpose:** Fetch current user's defaults (`defaultExperienceLevel`, `defaultCodingAgent`, `themePreference`).
- **Auth/Ownership:** Session required (`user_preferences.user_id = session.user.id`).
- **Response `200`:**
  ```json
  { "data": { "defaultExperienceLevel": "intermediate", "defaultCodingAgent": "cursor", "themePreference": "dark", "updatedAt": "2026-12-29T08:00:00Z" }, "meta": { "requestId": "req_..." } }
  ```
- **Errors:** `401`.

#### 12. `PATCH /api/v1/preferences`
- **Purpose:** Update user defaults & theme preference (Light / Dark / System).
- **Auth/Ownership:** Session required.
- **Body (Zod `.strict()`):** Any subset of `{ defaultExperienceLevel, defaultCodingAgent, themePreference }`.
- **Response `200`:** Updated preferences object.
- **Transaction:** Upsert into `user_preferences`.
- **Errors:** `400`, `401`, `403`, `429`.

#### 13. `GET /api/v1/account/export` `[CONFIRMED]`
- **Purpose:** Export portable JSON + Markdown bundle (`.zip`) of the authenticated user's profile, preferences, projects, specs, roadmaps, decisions, and prompt history (`DESIGN.md` Section 9.2).
- **Auth/Ownership:** Session required; strictly scoped to `owner_id = session.user.id`. Excludes `accounts.password`, OAuth tokens, session tokens, `verifications`, provider secrets, and internal security metadata.
- **Resource & Memory Safety:** Uses streaming/chunked `fflate` ZIP construction with safe sanitized paths (no Zip Slip) and bounded batch reads compatible with **Render Free's `512 MB RAM`** ceiling.
- **Response `200`:** `application/zip` (`X-Content-Type-Options: nosniff`).
- **Errors:** `401`, `429`.

#### 14. `GET /api/v1/usage/quota`
- **Purpose:** Retrieve current free-beta usage vs. configurable per-user limits, **global OpenRouter free-tier availability**, and reset timestamps (`FR-003a`).
- **Auth/Ownership:** Session required.
- **Response `200`:**
  ```json
  {
    "data": {
      "periodStart": "2026-12-29T00:00:00Z",
      "periodEnd": "2026-12-30T00:00:00Z",
      "userRequests": { "usedToday": 4, "dailyLimit": 20, "remaining": 16, "concurrentActive": 0, "concurrentLimit": 1 },
      "projects": { "used": 2, "limit": 5, "remaining": 3 },
      "globalProviderBudget": {
        "provider": "openrouter_free",
        "dailyLimit": 45,
        "dailyUpstreamCap": 50,
        "dailyRemaining": 31,
        "rpmLimit": 15,
        "rpmRemaining": 14,
        "dailyResetsAt": "2026-12-30T00:00:00Z",
        "eligibleFreeModelAvailable": true
      },
      "limitsAreConfigurable": true
    },
    "meta": { "requestId": "req_..." }
  }
  ```
  *(Provisional approved defaults: `45 RPD / 15 RPM` global safety budget below OpenRouter's `50 RPD / 20 RPM` cap resetting **00:00 UTC** `[VERIFIED]`; `20 RPD` per user; `1` concurrent generation/user. Provider request accounting counts retries & failed calls separately from user-facing generation quota reservations.)*
- **Transaction:** Runs lazy expired-reservation sweep before computing `reserved`/`remaining`.
- **Errors:** `401`.

---

### 2.3 Domain C — Projects (5 Endpoints)

#### 15. `GET /api/v1/projects`
- **Purpose:** List owner's projects with stage, blueprint approval count (`X/6`), and user-reported roadmap progress %.
- **Auth/Ownership:** Session; filters `owner_id = session.user.id`.
- **Query:** `status=active|archived` (default `active`), `q` (max 80 chars, title search), `sort=updated_desc|created_desc|title_asc`, `limit`, `cursor`.
- **Response `200`:** `{ data: ProjectSummary[], meta: { requestId, nextCursor, hasMore } }`.
- **Errors:** `400`, `401`.

#### 16. `POST /api/v1/projects`
- **Purpose:** Create a new project and initialize all 6 blueprint document rows in `not_generated`.
- **Auth/Ownership:** Session; server sets `owner_id = session.user.id`.
- **Body (Zod `.strict()`):** `{ title (1..120), rawIdea (20..10000), objectives (<=4000), constraints (<=4000), experienceLevel, targetAudience (<=1000), targetCodingAgent }`.
- **Response `201`:** Created project + `stage: "discovery"`.
- **Transaction:** Lock/check active project count vs `effective_projects_limit` → insert `projects` → insert 6 `project_documents` rows (`PRD`, `DESIGN`, `ARCHITECTURE`, `DATABASE`, `API`, `AGENTS`) → insert `workflow_events` (`project_created`).
- **Errors:** `400`, `401`, `403`, `429 PROJECT_LIMIT_REACHED`.

#### 17. `GET /api/v1/projects/:projectId`
- **Purpose:** Fetch full Project Overview (brief, approved scope snapshot, 6-doc readiness, user-reported task progress, recent decisions).
- **Auth/Ownership:** Session + `owner_id` check (`404` otherwise).
- **Response `200`:** `{ data: ProjectDetail, meta }`.
- **Errors:** `401`, `404`.

#### 18. `PATCH /api/v1/projects/:projectId`
- **Purpose:** Rename, update brief metadata, switch `targetCodingAgent`, or archive/unarchive project.
- **Auth/Ownership:** Session + `owner_id` check.
- **Body (Zod `.strict()`):** Optional `{ title, objectives, constraints, experienceLevel, targetAudience, targetCodingAgent, status }`. *(Cannot directly mutate `stage` or `ownerId`.)*
- **Response `200`:** Updated project.
- **Transaction:** Update `projects`; append `workflow_events` if `status` changed to `archived`.
- **Errors:** `400`, `401`, `403`, `404`, `429`.

#### 19. `DELETE /api/v1/projects/:projectId`
- **Purpose:** Permanently delete a project and all dependent records via `ON DELETE CASCADE`.
- **Auth/Ownership:** Session + `owner_id` check.
- **Body (Zod `.strict()`):** `{ confirmTitle: string }` (must match trimmed project title to prevent accidental deletion).
- **Response `200`:** `{ data: { deleted: true, projectId }, meta }`.
- **Errors:** `400`, `401`, `403`, `404`.

---

### 2.4 Domain D — Discovery & Product Definition (6 Endpoints)

#### 20. `GET /api/v1/projects/:projectId/discovery`
- **Purpose:** Fetch all ordered `discovery_rounds` and current `product_definitions` state.
- **Auth/Ownership:** Session + project ownership.
- **Response `200`:** `{ data: { rounds: DiscoveryRound[], productDefinition: ProductDefinition | null }, meta }`.

#### 21. `POST /api/v1/projects/:projectId/discovery/rounds` *(AI Stream / Generation)*
- **Purpose:** Generate the next contextual clarification round (3–6 structured questions tailored to experience level).
- **Headers:** `Idempotency-Key` recommended/required.
- **Body (Zod `.strict()`):** `{ focusNote?: string (<=1000) }`.
- **Response `200` (`text/event-stream`):** Streams lifecycle events & structured questions (Section 4). On commit: persists new `discovery_rounds` row (`round_number = max + 1`, `status: 'open'`), settles quota.
- **Errors:** `401`, `404`, `409 GENERATION_IN_PROGRESS | IDEMPOTENCY_KEY_REUSED`, `429`, `502`, `504`.

#### 22. `PATCH /api/v1/projects/:projectId/discovery/rounds/:roundId`
- **Purpose:** Save user answers/skips for an open discovery round (`responses_json`), without overwriting previously completed rounds.
- **Body (Zod `.strict()`):** `{ responses: [{ questionId, answer (<=4000), skipped }], completeRound?: boolean }`.
- **Response `200`:** Updated `discovery_rounds` row.
- **Validation:** Reject edits if `round.status !== 'open'` (`409 INVALID_STATE_TRANSITION`). Verify every `questionId` exists in `questions_json`.
- **Errors:** `400`, `401`, `404`, `409`.

#### 23. `POST /api/v1/projects/:projectId/product-definition/generate` *(AI Stream / Generation)*
- **Purpose:** Synthesize raw idea + completed discovery rounds into a structured `product_definitions` draft (`summaryMarkdown`, `confirmedRequirements`, `inScopeMvp`, `outOfScope`, `keyAssumptions`).
- **Headers:** `Idempotency-Key`.
- **Body (Zod `.strict()`):** `{ revisionNote?: string (<=2000), confirmOverwrite?: boolean }`.
- **Validation:** Requires at least 1 answered/skipped round (or explicit skip confirmation). If `product_definitions.status === 'approved'`, requires `confirmOverwrite: true`.
- **Response `200` (`text/event-stream`):** Streams synthesis; atomically increments `version`, sets `status: 'draft'`, clears `approved_at`, sets project `stage = 'definition_review'`.
- **Errors:** `400`, `401`, `404`, `409 OVERWRITE_CONFIRMATION_REQUIRED | GENERATION_IN_PROGRESS`, `429`, `502`, `504`.

#### 24. `PATCH /api/v1/projects/:projectId/product-definition`
- **Purpose:** Inline edit Product Definition sections before approval (or request revision).
- **Body (Zod `.strict()`):** `{ expectedLockVersion, summaryMarkdown?, confirmedRequirements?, inScopeMvp?, outOfScope?, keyAssumptions? }`.
- **Response `200`:** Updated `product_definitions` row with incremented `lockVersion` (editing an approved definition increments `version`, clears `approved_at`, sets `status: 'draft'`, and marks `PRD.md` + descendants `out_of_sync`!).
- **Transaction:** `SELECT ... FOR UPDATE`, check `expectedLockVersion`, update definition, invalidate `PRD` → descendants if previously approved.
- **Errors:** `400`, `401`, `404`, `409 VERSION_CONFLICT`.

#### 25. `POST /api/v1/projects/:projectId/product-definition/approve`
- **Purpose:** Explicit **Scope Approval Gate** unlocking `PRD.md` generation (`AC-002`).
- **Body (Zod `.strict()`):** `{ expectedVersion: number, expectedLockVersion: number }`.
- **Response `200`:** Approved `product_definitions` row (`status: "approved"`, `approvedAt`, `approvedVersion`).
- **Transaction:** Verify lock & version → set `status='approved'`, `approved_version=version`, `approved_at=NOW()` → advance `projects.stage = 'docs'` (if still in discovery/definition_review) → insert `decision_log_entries` (`source: 'scope_approval'`) + `workflow_events` (`scope_approved`).
- **Errors:** `400`, `401`, `404`, `409 VERSION_CONFLICT`.

---

### 2.5 Domain E — Project Decisions (3 Endpoints)

#### 26. `GET /api/v1/projects/:projectId/decisions`
- **Purpose:** List Decisions Log entries (`category` filter, cursor pagination).
- **Query:** `category=scope|architecture|data|ux|other`, `limit`, `cursor`.
- **Response `200`:** `{ data: DecisionLogEntry[], meta }`.

#### 27. `POST /api/v1/projects/:projectId/decisions`
- **Purpose:** Add a manual decision entry (`source` forced server-side to `'manual'`).
- **Body (Zod `.strict()`):** `{ category, title (1..160), decision (<=4000), rationale (<=4000), relatedDocType?, relatedVersionId? }`.
- **Response `201`:** Created entry.

#### 28. `DELETE /api/v1/projects/:projectId/decisions/:decisionId`
- **Purpose:** Delete a manual decision entry (approval-generated records preserved for audit trail, or require explicit check).
- **Errors:** `401`, `404`, `409 INVALID_STATE_TRANSITION` if `source !== 'manual'`.

---

### 2.6 Domain F — Blueprint Documents, Versions & Exports (8 Endpoints)

*Valid `:docType` values: `PRD`, `DESIGN`, `ARCHITECTURE`, `DATABASE`, `API`, `AGENTS`.*

#### 29. `GET /api/v1/projects/:projectId/documents`
- **Purpose:** Retrieve status summary of all 6 blueprint documents, upstream dependency status, `outOfSyncReason`, and whether the 6-doc roadmap unlock gate is satisfied (`roadmapUnlocked: boolean`, `blockingDocuments: DocType[]`).
- **Response `200`:** `{ data: { documents: DocSummary[6], roadmapGate: { unlocked, blockingDocuments } }, meta }`.

#### 30. `GET /api/v1/projects/:projectId/documents/:docType`
- **Purpose:** Retrieve current head version Markdown, `lockVersion`, `hasManualEdits`, dependency snapshot links, and upstream/downstream status for one document.
- **Response `200`:** `{ data: DocumentDetail, meta }`.

#### 31. `GET /api/v1/projects/:projectId/documents/:docType/versions`
- **Purpose:** List immutable version history (`versionNumber`, `origin`, `changeSummary`, `approvedAt`, `createdAt`, `contentSha256`) with cursor pagination.
- **Query:** `limit`, `cursor`, `includeContent=false` (default false to keep list lean).
- **Response `200`:** `{ data: DocumentVersionSummary[], meta }`.

#### 32. `POST /api/v1/projects/:projectId/documents/:docType/generate` *(AI Stream / Generation)*
- **Purpose:** Generate or regenerate a specific blueprint document sequentially with upstream context snapshots (`AC-003`).
- **Headers:** `Idempotency-Key`.
- **Body (Zod `.strict()`):** `{ customInstructions?: string (<=2000), confirmOverwrite?: boolean }`.
- **Enforcement:**
  - `PRD`: requires `product_definitions.status === 'approved'` (`409 SCOPE_NOT_APPROVED`).
  - Downstream docs: require direct parent doc(s) to have `current_version_id IS NOT NULL` (`409 UPSTREAM_NOT_READY`).
  - If current doc is `approved` or `has_manual_edits === true` and `!confirmOverwrite` → `409 OVERWRITE_CONFIRMATION_REQUIRED`.
- **Response `200` (`text/event-stream`):** Streams Markdown chunks; on fenced commit inserts new immutable `document_versions` + `document_dependency_snapshots`, advances `project_documents` (`status='draft'`, `approved_version_id=NULL`), marks existing transitive descendants `out_of_sync` (preserving their text!), marks active `roadmaps` `out_of_sync`, logs `workflow_events`, settles quota.

#### 33. `PUT /api/v1/projects/:projectId/documents/:docType`
- **Purpose:** Save manual Markdown edits by inserting a **new immutable `document_versions` row** (`origin: 'user_edit'`).
- **Body (Zod `.strict()`):** `{ contentMarkdown (<=300000 chars), changeSummary? (<=500), expectedLockVersion: number, confirmOverwriteApproved?: boolean }`.
- **Transaction:** `SELECT ... FOR UPDATE` on `project_documents`; check `expectedLockVersion`; require `confirmOverwriteApproved: true` if editing an `approved` doc; compute `contentSha256` (no-op if identical to head!); insert version + copy upstream snapshots; set `has_manual_edits = true`, `status = 'draft'`, `approved_version_id = NULL`; mark transitive descendants + active `roadmaps` `out_of_sync`; log `workflow_events`.
- **Response `200`:** Updated document detail with new `versionNumber` & `lockVersion`.
- **Errors:** `400`, `401`, `404`, `409 VERSION_CONFLICT | OVERWRITE_CONFIRMATION_REQUIRED`, `413`.

#### 34. `POST /api/v1/projects/:projectId/documents/:docType/approve`
- **Purpose:** Explicitly approve a **specific** `versionId` (must equal `current_version_id` and have synchronized upstream snapshots).
- **Body (Zod `.strict()`):** `{ versionId: uuid, expectedLockVersion: number }`.
- **Transaction:** Verify `current_version_id === versionId` & `expectedLockVersion`; verify every `document_dependency_snapshots` row for `versionId` matches upstream's current `approved_version_id` (else `409 DEPENDENCY_OUT_OF_SYNC`); set `document_versions.approved_at = COALESCE(approved_at, NOW())` (single allowed trigger transition); update `project_documents` (`status='approved'`, `approved_version_id=versionId`); insert `decision_log_entries` + `workflow_events` (`doc_approved`, and `roadmap_unlocked` if all 6 are now approved!).
- **Response `200`:** `{ data: { document: DocumentDetail, roadmapUnlocked: boolean }, meta }`.

#### 35. `GET /api/v1/projects/:projectId/documents/:docType/export`
- **Purpose:** Download current Markdown document as `<DOC_TYPE>.md` (`Content-Type: text/markdown; charset=utf-8`, `Content-Disposition: attachment; filename="PRD.md"`, `X-Content-Type-Options: nosniff`).
- **Query:** `versionId?` (optional historical export).
- **Errors:** `401`, `404`.

#### 36. `GET /api/v1/projects/:projectId/export`
- **Purpose:** Download entire project blueprint as `<project-slug>-blueprint.zip` (all generated `.md` files + `ROADMAP.md` summary if unlocked) via `fflate`.
- **Response `200`:** `application/zip` with safe sanitized archive filenames (prevent Zip Slip / path traversal).
- **Errors:** `401`, `404`, `429`.

---

### 2.7 Domain G — Roadmap, Phases & Tasks (6 Endpoints)

#### 37. `GET /api/v1/projects/:projectId/roadmap`
- **Purpose:** Retrieve active/out-of-sync roadmap, ordered phases, tasks, normalized `task_dependencies`, milestone summaries, and derived **user-reported** progress metrics. When locked, returns `gate.unlocked: false` with exact `blockingDocuments`.
- **Response `200`:** `{ data: { gate, roadmap, phases, progress: { totalTasks, completedSelfReported, blocked, inProgress, percentComplete, label: "user_reported" } }, meta }`.

#### 38. `POST /api/v1/projects/:projectId/roadmap/generate` *(AI Stream / Generation)*
- **Purpose:** Generate phased roadmap with tasks, dependencies, milestones, and acceptance criteria (**strictly gated on all 6 docs approved & synchronized**, `AC-005`).
- **Headers:** `Idempotency-Key`.
- **Body (Zod `.strict()`):** `{ customInstructions?: string (<=1500), confirmRegenerate?: boolean }`.
- **Transaction (Gate):** Verify `COUNT(status='approved') = 6` **and** every `document_dependency_snapshots` row matches upstream `approved_version_id`. Otherwise reject with `409 ROADMAP_LOCKED` listing `blockingDocuments`! On success: mark any prior roadmap `superseded`, insert `roadmaps` (`source_doc_versions` map of all 6 approved UUIDs), `roadmap_phases`, `roadmap_tasks`, validated acyclic `task_dependencies`, update `projects.stage = 'roadmap'`, settle quota.

#### 39. `GET /api/v1/projects/:projectId/roadmap/tasks/:taskId`
- **Purpose:** Fetch single task detail, acceptance criteria, dependencies (upstream blockers & downstream dependents), personal notes, and prompt count.
- **Errors:** `401`, `404`.

#### 40. `PATCH /api/v1/projects/:projectId/roadmap/tasks/:taskId`
- **Purpose:** Update task status (`not_started`, `in_progress`, `blocked`, `completed`), title/description, acceptance-criteria self-reported checkmarks, or personal notes. *(Never sets any "verified" flag.)*
- **Body (Zod `.strict()`):** Optional `{ status, title, description, userNotes, acceptanceCriteria }`.
- **Transaction:** Maintain invariant `(status = 'completed') = (completed_at IS NOT NULL)`; log `workflow_events` (`task_status_changed`); advance `projects.stage = 'active'` when first task starts/completes.
- **Errors:** `400`, `401`, `404`.

#### 41. `PATCH /api/v1/projects/:projectId/roadmap/tasks/:taskId/dependencies`
- **Purpose:** Update task dependency edges with server-side **cycle detection** (topological sort across roadmap tasks).
- **Body (Zod `.strict()`):** `{ dependsOnTaskIds: uuid[] }`.
- **Transaction:** Verify all IDs belong to same `project_id` & `roadmap_id`; reject self-dependency or cycle with `409 TASK_CYCLE_DETECTED`; replace rows in `task_dependencies`.

#### 42. `POST /api/v1/projects/:projectId/roadmap/phases/:phaseId/reorder`
- **Purpose:** Reorder tasks cleanly within a phase inside a single transaction.
- **Body (Zod `.strict()`):** `{ orderedTaskIds: uuid[] }` (must be exact permutation of tasks currently in `:phaseId`).
- **Response `200`:** Updated phase task order.

---

### 2.8 Domain H — Personalized Prompts & Agent Feedback (5 Endpoints)

#### 43. `GET /api/v1/projects/:projectId/prompts`
- **Purpose:** Chronological, filterable Prompt History (`taskId`, `targetAgent`, `hasFeedback`, keyset cursor pagination).
- **Query:** `taskId?`, `targetAgent?`, `hasFeedback?=true|false`, `limit`, `cursor`.
- **Response `200`:** `{ data: PromptRecordSummary[], meta }`.

#### 44. `GET /api/v1/projects/:projectId/prompts/:promptId`
- **Purpose:** Fetch full prompt text, `includedContextRefs`, `parentPromptId`, and linked `agent_feedback_entries`.
- **Errors:** `401`, `404`.

#### 45. `POST /api/v1/projects/:projectId/tasks/:taskId/prompts/generate` *(AI Stream / Generation)*
- **Purpose:** Generate context-aware, coding-agent-tailored prompt (`codex`, `antigravity`, `cursor`, `claude_code`, `generic`) using targeted excerpts from approved blueprint documents (`FR-018`).
- **Headers:** `Idempotency-Key`.
- **Body (Zod `.strict()`):** `{ targetAgent?, additionalContext?: string (<=2000), parentPromptId?: uuid }`. *(If `targetAgent` omitted, uses `projects.target_coding_agent`.)*
- **Response `200` (`text/event-stream`):** Streams formatted prompt; on fenced commit inserts immutable `prompt_records` row, settles quota. Never modifies `roadmap_tasks.status`.

#### 46. `POST /api/v1/projects/:projectId/prompts/:promptId/feedback` *(AI Stream / Generation)*
- **Purpose:** Submit external coding-agent output/errors/summary, run contextual AI diagnosis against task acceptance criteria, and optionally generate a chained follow-up prompt (`FR-021`, `FR-022`).
- **Headers:** `Idempotency-Key`.
- **Body (Zod `.strict()`):** `{ feedbackType: 'error_log'|'partial_progress'|'review_summary', submittedText (1..50000 chars), generateFollowUpPrompt: boolean (default true), targetAgent? }`.
- **Safety:** Treats `submittedText` strictly as untrusted data (server-side secret regex redaction + framing delimiters; AI output cannot mark task `completed` or `verified`).
- **Response `200` (`text/event-stream`):** Streams diagnosis + optional follow-up prompt; commits `agent_feedback_entries` (+ chained `prompt_records` with `parent_prompt_id = :promptId`), settles quota.

#### 47. `GET /api/v1/projects/:projectId/prompts/:promptId/feedback`
- **Purpose:** List feedback entries and AI diagnoses linked to a prompt.
- **Errors:** `401`, `404`.

---

### 2.9 Domain I — AI Generation Status & Cancellation (2 Endpoints)

#### 48. `GET /api/v1/generations/:generationId`
- **Purpose:** Poll/inspect generation lifecycle status (`running`, `completed`, `failed`, `cancelled`, `stale`), `checkpointRef`, sanitized `errorCode`/`errorSummary`, token counts, and `leaseExpiresAt`.
- **Auth/Ownership:** Session + `generation_attempts.user_id = session.user.id` (`404` otherwise). Runs stale-lease sweep if `status='running' AND lease_expires_at < NOW()`.
- **Response `200`:** `{ data: GenerationAttemptStatus, meta }`.

#### 49. `POST /api/v1/generations/:generationId/cancel`
- **Purpose:** Explicitly cancel an active `running` generation (fenced update), release reserved quota, and preserve prior valid persisted data.
- **Auth/Ownership:** Session + `user_id` ownership check.
- **Transaction:** Conditional `UPDATE ... WHERE id=$1 AND user_id=$2 AND status='running'`; signals server-side `AbortController` if hosted on same instance; marks `quota_reservations` `'released'` and decrements `ai_generations_reserved`.
- **Response `200`:** `{ data: { id, status: "cancelled" }, meta }`. *(Returns `409 INVALID_STATE_TRANSITION` if already `completed`/`failed`/`stale`.)*

*(Resuming an interrupted multi-doc workflow uses the same `/generate` endpoint with a new `Idempotency-Key`, skipping documents already persisted in `document_versions` / `checkpoint_ref` — no redundant resume-specific table or queue needed!)*

---

## 3. Workflow Enforcement Summary (API → DB Mapping)

| Rule | API Gate | Backing DB / Transaction Guarantee (`DATABASE.md`) |
| :--- | :--- | :--- |
| Scope approval before `PRD.md` | `POST .../documents/PRD/generate` checks `status='approved'` (`409 SCOPE_NOT_APPROVED`) | `product_definitions` CHECK + approval transaction |
| Sequential 6-doc generation | `.../documents/:docType/generate` checks direct upstream parents (`409 UPSTREAM_NOT_READY`) | `document_dependency_snapshots` composite FKs |
| Specific version approval | `.../documents/:docType/approve` requires `versionId` + `expectedLockVersion` | `document_versions` `BEFORE UPDATE` trigger (set-once `approved_at`) |
| No silent overwrite | `.../generate` & `PUT .../documents/:docType` require explicit overwrite flag if approved/edited | `project_documents.has_manual_edits`, `status`, `lock_version` |
| Downstream invalidation | Upstream save/regen flips transitive descendants + active roadmap to `out_of_sync` | Single DB tx; descendant Markdown untouched |
| 6-doc roadmap unlock | `POST .../roadmap/generate` returns `409 ROADMAP_LOCKED` with `blockingDocuments` | All 6 `status='approved'` + `document_dependency_snapshots` match upstream `approved_version_id` |
| Task DAG integrity | `PATCH .../dependencies` runs topological cycle check (`409 TASK_CYCLE_DETECTED`) | `task_dependencies` composite FKs + `task_id <> depends_on_task_id` |
| Honest self-reported progress | `PATCH .../tasks/:taskId` only; AI routes never write `roadmap_tasks.status` | `CHECK ((status='completed') = (completed_at IS NOT NULL))` |

---

## 4. AI Streaming Protocol & Recovery Contract

Built on **Vercel AI SDK** (`createUIMessageStream` / `createUIMessageStreamResponse` or `streamText` + `Output.object()`) over standard **`text/event-stream`** (`Cache-Control: no-cache, no-transform`, `X-Accel-Buffering: no`) `[VERIFIED]`.

### 4.1 Lifecycle SSE Events
Every streaming endpoint emits typed JSON `data-*` parts alongside text deltas:
1. `data-generation-started`: `{ generationId, targetKey, attemptNumber, fencingToken: string (opaque metadata only — never trusted back from client), leaseExpiresAt }`
2. `data-progress`: `{ stage: "assembling_context" | "calling_provider" | "validating_output" | "persisting", message }`
3. `text-delta` / partial object chunks (live Markdown or structured preview; **marked provisional until persisted**)
4. `data-generation-completed`: `{ generationId, persistedEntityId, versionNumber?, checkpointRef, quotaRemaining }` — **emitted ONLY after the fenced DB commit & quota settlement succeed**
5. `data-generation-error`: `{ generationId, code, message, retryable, quotaReleased: boolean }`

### 4.2 Cancellation, Disconnection & Checkpointed Resume
- **Resumable, NOT Durable Background Execution:** Closing the browser tab or aborting the request triggers `request.signal` (`AbortSignal`), which stops the upstream AI provider call immediately. ZeroPhase **never** claims generation continues detached in the background.
- **Disconnect Handling:** Server catches abort → runs conditional `UPDATE` marking attempt `cancelled` (if still `running` and fenced) → releases `quota_reservations` back to `ai_generations_used` pool → leaves any prior document/checkpoint untouched.
- **Mid-Flight Crash / Abandoned Attempt:** Once `lease_expires_at < NOW()`, the next request on `(project_id, target_key)` or cleanup sweep flips the row to `stale`, marks reservation `expired`, decrements `ai_generations_reserved`, and allows clean retry.
- **Fenced Commit Rule:** Before saving any output and settling quota, the transaction verifies `owner_id`, `fencing_token`, `status = 'running'`, `lease_expires_at > NOW()`, and unchanged upstream `dependency_snapshot`.
- **SSE Heartbeat & Lost-Completion Reconciliation:** Server emits a lightweight SSE comment heartbeat (`: ping\n\n`) every `15s` to reduce idle proxy drops on Render Free. **Persisted PostgreSQL state is authoritative:** if a client loses its SSE stream right as the server commits, the client immediately polls `GET /api/v1/generations/:generationId` (using the `generationId` received in `data-generation-started`) to reconcile `completed` status and load the persisted document/prompt without triggering a duplicate run.
- **Provisional Operation Timeouts (Configurable — Benchmarked on OpenRouter + Render Free):**
  - Discovery clarification: **`60s`** · Product definition: **`120s`** · Blueprint document: **`180s`** · Roadmap generation: **`180s`** · Coding prompt generation: **`120s`** · Feedback analysis: **`120s`**.
  - Lease duration tracks timeout + grace buffer; renewal runs conditionally on `fencing_token` + `status = 'running'`.
- **Timeouts & Provider Errors:** Hard server stream timeout per operation; **`1` bounded schema-repair retry** (counted against global `45 RPD / 15 RPM` budget); zero blind retries on `4xx`/quota errors. Safe error code returned without exposing provider payloads or secrets.

---

## 5. Security, Privacy & Abuse Controls

- **Better Auth Session Guard:** Centralized `requireSession()` reads cookies server-side via `auth.api.getSession({ headers })`. Unauthenticated requests → `401`.
- **Centralized Ownership Enforcement:** Every `/api/v1/projects/:projectId/*` handler calls `requireProjectOwner(projectId, session.user.id)` (`404` for both missing and foreign projects). No client-supplied `ownerId` or `userId` accepted.
- **CSRF & Origin Validation `[VERIFIED]`:** Next.js Route Handlers **do not** include automatic framework CSRF checks. All state-changing `/api/v1/*` and `/api/auth/*` handlers (`POST`, `PUT`, `PATCH`, `DELETE`) verify the `Origin` (or fallback `Referer`) header matches `BETTER_AUTH_URL` / allowlisted origins, rejecting mismatches with `403 INVALID_ORIGIN`. No wildcard CORS (`Access-Control-Allow-Origin: *`).
- **Mandatory Auth Route Rate Limiting:** Because `advanced.ipAddress.disableIpTracking: true` disables Better Auth's built-in IP rate limiter (`DATABASE.md` Sec. 6), ZeroPhase's `/api/auth/[...all]` wrapper **must** enforce PostgreSQL-backed `rate_limit_buckets` checks using **HMAC-SHA-256** (`RATE_LIMIT_HMAC_SECRET` + `key_version`) on sign-in, sign-up, OAuth init, password reset request, and reset submit routes.
- **Byte-Based Request Size Limits (Endpoint-Specific Override Generic):** Measured in UTF-8 bytes (`Content-Length` + stream byte guard) *before* Zod parsing, accounting for JSON envelope overhead separately from AI context/token budgets:
  - Standard JSON endpoints: **`100 KB`**
  - Blueprint Markdown edit (`PUT .../documents/:docType`): **`300 KB`**
  - External coding-agent feedback (`POST .../feedback`): **`50 KB`**
  - Oversized payloads return **`413 REQUEST_TOO_LARGE`**.
- **Safe Output & Untrusted Input Handling:** Sanitize Markdown on render (`rehype-sanitize`); set `X-Content-Type-Options: nosniff` on downloads; sanitize ZIP entry paths; apply regex secret redaction + data delimiters to `submittedText` before forwarding to `AiGateway`.
- **Secret Isolation:** AI keys, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `RATE_LIMIT_HMAC_SECRET`, and DB URLs exist strictly in `src/server/env.ts` (`server-only`).

---

## 6. External Integration Boundaries

| Integration | Boundary Module | Timeouts / Retries | Failure Handling & Required Env Vars |
| :--- | :--- | :--- | :--- |
| **Better Auth + Google OAuth** | `src/server/auth/` + `/api/auth/[...all]` | OAuth exchange `10s`; no auto-retry | Redirects to `/login?error=...` with safe message; `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_FRESH_AGE_SECONDS` |
| **Resend Email** | **Deferred post-MVP** `[DEFERRED]` | N/A in MVP | Removed from active MVP routes/dependencies alongside email/password auth |
| **OpenRouter Free Tier (`AiGateway`)** | `src/server/ai/` (`@openrouter/ai-sdk-provider`) | Per-op `60s–180s` timeout; `1` bounded schema-repair retry (**counts against global RPD/RPM budget**); `AbortSignal` | **Allowlisted `:free` models only; `openrouter/free` dynamic router disabled; NO paid fallback/plugins.** Checks `'openrouter_global_rpm'` (`15`) / `'openrouter_global_rpd'` (`45`, reset **00:00 UTC**) / `'openrouter_user_rpd'` (`20`) before every outbound call; returns `429 PROVIDER_QUOTA_EXHAUSTED` or `503 NO_ELIGIBLE_FREE_MODEL` / `MODEL_UNAVAILABLE`. |
| **Neon PostgreSQL Free** | `src/server/db/` (`node-postgres` `pg.Pool`) | `connectionTimeoutMillis: 5000`; no blind retry on non-idempotent writes | Return `503` on `/api/health` / connection loss; `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED` (direct) |

*(No external webhooks or direct coding-agent APIs are required in MVP.)*

---

## 7. Testing Strategy & Requirements Coverage Matrix

### 7.1 Required API Test Suites (Vitest + Playwright)
1. **Auth & Cross-User Isolation:** Unauthenticated `401`; `User A` requesting `User B`'s project, doc, version, roadmap, task, prompt, feedback, export, and generation IDs returns `404`.
2. **Input Validation & Mass Assignment:** Unknown keys rejected (`400`); oversized bodies rejected (`413`); invalid CSRF `Origin` rejected (`403`); conflicting `expectedLockVersion` returns `409`.
3. **Auth Abuse Prevention:** Rate-limit wrapper blocks burst `/api/auth/sign-in/email` and `/api/auth/request-password-reset` with `429` + `Retry-After` even with Better Auth `disableIpTracking: true`.
4. **Document & Roadmap Gates:** `PRD.md` blocked without approved scope; downstream doc blocked without upstream parent; approving stale version rejected (`409`); upstream edit marks descendants `out_of_sync` without overwriting text; roadmap blocked when `< 6` approved or dependency mismatch (`409 ROADMAP_LOCKED`).
5. **AI Streaming, Fencing & Recovery:** Duplicate `Idempotency-Key` with same payload dedupes; differing payload returns `409 IDEMPOTENCY_KEY_REUSED`; stale `fencing_token` rejected on commit; disconnect aborts & releases quota; `data-generation-completed` fires only after DB commit; quota exhaustion returns `429` without blocking read/copy/export.
6. **Deletion:** Project delete requires matching `confirmTitle` and cascades cleanly; `/api/auth/delete-user` cascades all owned data and invalidates session.

### 7.2 PRD Requirements → Endpoint Coverage Matrix
| PRD Requirement | Covered By Endpoint(s) |
| :--- | :--- |
| `FR-001`, `FR-002` (Google OAuth, Email/Pass, Reset) | `#2–#10` (`/api/auth/*`) |
| `FR-003`, `FR-003a` (Preferences & Beta Quota) | `#11`, `#12`, `#14` |
| `FR-004`, `FR-005` (Projects CRUD & Archive) | `#15–#19` |
| `FR-006`–`FR-009` (Discovery & Scope Gate) | `#20–#25` |
| `FR-010`–`FR-014` (6 Docs, Versions, Out-of-Sync, Exports) | `#29–#36` |
| `FR-015`–`FR-017` (6-Doc Roadmap Gate & Task Progress) | `#37–#42` |
| `FR-018`–`FR-020` (Personalized Prompts & History) | `#43–#45` |
| `FR-021`–`FR-023` (Feedback & Honest Progress) | `#40`, `#46`, `#47` |
| `FR-024` (Decisions Log) | `#26–#28` |
| `SEC-001`–`SEC-006`, Recovery & Quotas | `#14`, `#48`, `#49`, Auth Wrapper, `AiGateway` |

---

## 8. Major Trade-Offs, Resolved Approvals & Deferred Items

### 8.1 Major Design Trade-Offs
1. **Reusing Better Auth Routes + Thin Wrapper vs. Custom Auth Endpoints:** Avoids reimplementing security-critical auth while guaranteeing PostgreSQL HMAC rate limiting and Origin checks on every auth call (without breaking Google OAuth callback redirects).
2. **Returning `404` Instead of `403` for Foreign Resource IDs:** Prevents project/document ID enumeration at the minor cost of slightly less descriptive debugging errors for developers (distinguished safely in server logs).
3. **Inline SSE Streaming + DB Reconciliation vs. Polling-Only Jobs:** Gives real-time UX with zero queue infrastructure; trade-off is tab close aborts active HTTP stream (mitigated by resumable checkpoints & `GET /api/v1/generations/:generationId` reconciliation).
4. **Low-Memory `fflate` ZIP Export vs. Pre-Signed Object Storage:** Zero extra S3/R2 infra for KB-scale Markdown suites while staying safely inside Render Free's `512 MB RAM` limit.

### 8.2 Approved Policy Resolutions (`API.md` v1.0)
- **Authentication:** Google OAuth only in MVP; email/password, password recovery, email verification, and Resend deferred. Account deletion enforces explicit confirmation + fresh Google OAuth session (`session.freshAge`).
- **Decision Log Immutability:** System-generated approval decisions (`scope_approval`, `document_approval`) are immutable (`409` on delete); `manual` entries are deletable; historical approvals are superseded by new decisions.
- **OpenRouter Free-Only Routing:** Strict `:free` suffix allowlist; **`openrouter/free` dynamic router disabled** unless explicitly approved.
- **Provisional Quotas, Timeouts & Payload Caps:** `45 RPD / 15 RPM` global (00:00 UTC reset `[VERIFIED]`), `20 RPD` per user, `1` concurrent gen/user, `1` repair retry; `60s–180s` op timeouts; `100 KB / 300 KB / 50 KB` byte-based limits.
- **Account Export:** `GET /api/v1/account/export` **included in MVP**.

### 8.3 Contradictions Check & Deferred Items
- **Contradictions Found:** **None** — all 5 docs (`PRD.md` v1.3, `DESIGN.md` v1.2, `ARCHITECTURE.md` v1.2, `DATABASE.md` v1.2, `API.md` v1.0) are aligned.
- **Deferred (Non-Blocking for `AGENTS.md`):** Final OpenRouter `:free` allowlisted model IDs (post-benchmarking), post-MVP email/password + Resend + custom domain activation, paid hosting/credit exit triggers, and off-site backup provider.
