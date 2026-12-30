# ZeroPhase — Incremental Implementation Plan (`IMPLEMENTATION_PLAN.md`)

> **Document Status:** Approved v1.0 (Implementation Roadmap Baseline)  
> **Brand Philosophy:** Idea → Plan → Build  
> **Operating Target:** ₹0 controlled beta (free-tier services only; `AI_PROVIDER=mock` default in dev/CI)  
> **Source of Truth Baseline:** [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) (Approved v1.3) · [DESIGN.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DESIGN.md) (Approved v1.2) · [ARCHITECTURE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/ARCHITECTURE.md) (Approved v1.2) · [DATABASE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DATABASE.md) (Approved v1.2) · [API.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/API.md) (Approved v1.0) · [AGENTS.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/AGENTS.md) (Approved v1.0) · [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp)  
> **Planning vs. Implementation Status:** Planning & specification documents are **Approved**. **Actual application implementation: 25 fully verified / 73 tasks (`P01-P05` `Completed`; `MS-01` verified on Neon PostgreSQL 18.7; `MS-02` verified with real Google sign-in — 56 unit / 20 integration / 8 Playwright tests, typecheck, lint, and production build pass).**

---

## 1. Execution Principles & Scope Discipline

- **Single-Task Prompts:** Each task ID (`P01-T01` … `P14-T06`) is scoped to fit one focused AI coding-agent prompt with minimal context loading.
- **Zero-Cost Default:** Local dev and CI run with `AI_PROVIDER=mock` and local/free Postgres. Live OpenRouter requests are strictly opt-in during Phase 09 benchmarking and manual beta verification.
- **No Unapproved Scope:** Preserves the **23-table** PostgreSQL 15+ schema, **45 active MVP logical endpoints**, Google OAuth-only auth, `openrouter/free` disabled, Render Free (`512 MB RAM`, `0.1 CPU`), and strict exclusion of Redis, BYOK, microservices, Resend/email-password, and durable background queues.
- **Honest Status Tracking:** Mark tasks complete **only** after their documented checks actually pass. Planning completion does not equal software completion.

---

## 2. Phase Summary Table

| Phase | Name | Dependencies | Tasks | Complexity | Manual Setup | Visual Gate | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **P01** | Repository & Application Foundation | None | 5 | Low | — | — | `Completed` |
| **P02** | Design System, UI Primitives & Brand Assets | P01 | 5 | Medium | — | Concept 090 SVG (later) | `Completed` |
| **P03** | Public Pages & Authoritative Landing Page | P02 | 4 | Medium | — | `landing-page.webp` (Approved) | `Completed` |
| **P04** | Database Schema, Triggers & Neon Integration | P01 | 6 | High | `MS-01` | — | `Completed` |
| **P05** | Google OAuth, Better Auth & Security Guardrails | P02, P04 | 5 | High | `MS-02` | — | `Completed` |
| **P06** | Workspace Shell, Projects CRUD & Decisions Log | P02, P05 | 5 | Medium | — | `VR-01` | `Not Started` |
| **P07** | `AiGateway`, Mock AI, Fencing & Quota Engine | P04, P05 | 6 | High | — | — | `Not Started` |
| **P08** | Discovery Rounds & Product Scope Approval Gate | P06, P07 | 5 | Medium | — | `VR-02` | `Not Started` |
| **P09** | OpenRouter Free Integration & Global Budgets | P07 | 4 | High | `MS-03` | — | `Not Started` |
| **P10** | Blueprint Document Workspace, Versioning & DAG | P08 | 6 | High | — | `VR-03` | `Not Started` |
| **P11** | Implementation Roadmap & Task Management | P10 | 5 | High | — | `VR-04` | `Not Started` |
| **P12** | Coding Prompts, Agent Feedback & History | P11 | 6 | High | — | `VR-05` | `Not Started` |
| **P13** | Exports, Account Settings, Theme & Deletion | P06, P10, P11, P12 | 5 | Medium | — | `VR-06` | `Not Started` |
| **P14** | QA Hardening, CI/CD, Render Free & Beta Audit | P03, P09, P13 | 6 | High | `MS-04`, `MS-05`, `MS-06` | — | `Not Started` |
| **Total** | **14 Implementation Phases** | — | **73** | — | **6 Checkpoints** | **6 New Gates** | **0% Impl.** |

---

## 3. Manual Setup Checkpoints

Do not provision external services before reaching the phase that requires them. All secrets live strictly in `.env.local` (never committed).

| ID | Phase | Manual Action Required | Prerequisites & Config | Verification Check | Deferrable w/ Mock/Local? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`MS-01`** | P04 | Create **Neon Free** Postgres project (`>= PG 15`) and/or local Docker Postgres | Copy pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED`; verify `SELECT version();` is **15+**. | **Completed (2026-12-30):** Neon Free PostgreSQL **18.7** (branch `br-bold-rice-bsd30pd0`, db `neondb`); pooled + direct URLs both connect to the same DB/branch; `.env.local` git-ignored; `drizzle-kit migrate` applied `0000_yielding_vance_astro` via direct URL; **23** tables, **76** indexes, **45** FKs, **47** CHECKs, **2** immutability/append-only triggers, `generation_fencing_seq`; 13/13 real-Postgres integration tests pass; `/api/health` returns `200 {"status":"ok","db":"up"}`. | Yes for local dev/CI (use local PG 15+ container); required before P14 staging/prod. |
| **`MS-02`** | P05 | Configure **Google Cloud OAuth 2.0** client | Consent screen (Testing mode, <= 100 users), minimal scopes (`openid email profile`), redirect URI `http://localhost:3000/api/auth/callback/google`. Add `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. | **Completed (2026-12-30):** Real Google OAuth sign-in verified on production build (`http://localhost:3000`); OAuth redirect URL uses `redirect_uri=http://localhost:3000/api/auth/callback/google`, PKCE `code_challenge`, `state`, scopes `email profile openid`; sign-in created `users` + Google `accounts` + default `user_preferences` (`intermediate`/`cursor`/`dark`) + `sessions` rows with `ip_address=NULL` and `user_agent=NULL`; `get-session` persisted, `/login` redirected to `/projects`, sign-out revoked the session while preserving the user. | Partially (integration tests can mock session helpers); required for real OAuth E2E. |
| **`MS-03`** | P09 | Generate **OpenRouter API key** & configure free-only privacy | Set account privacy to block training/data collection (free models). Put `OPENROUTER_API_KEY` in `.env.local`; keep `AI_PROVIDER=mock` for CI. | Manual opt-in benchmark validates allowlisted `:free` model IDs + structured output. | **Yes** (CI & dev run 100% on `AI_PROVIDER=mock`). Required before real beta AI. |
| **`MS-04`** | P14 | Configure **GitHub Actions** & **Sentry Free** | Add repo secrets for CI test DB (`DATABASE_URL` not needed for mock CI container); create Sentry Developer Free project and set `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`. | PR workflow passes; test redacted error appears in Sentry. | Yes until P14 hardening/deploy. |
| **`MS-05`** | P14 | Create **Render Free** web service (`*.onrender.com`) | Node runtime (`512 MB RAM`, `0.1 CPU`), production env vars (all approved secrets + prod Neon URLs + prod Google OAuth redirect URI). | Live `/api/health` `200`, Google OAuth login works, cold-start/memory/SSE benchmark recorded. | Required only at P14 beta deployment. |
| **`MS-06`** | P14 *(Pre-Broad Beta)* | Configure **encrypted off-site `pg_dump` backups** | Select storage destination & schedule (`DATABASE.md` §7.3), store backup keys with least privilege. | Test restore into a fresh Neon branch verifying row counts & triggers. | Deferrable during tiny private smoke testing; **mandatory before broad public beta**. |

---

## 4. Visual-Reference Checkpoints

Before implementing major authenticated screens, obtain user sign-off on layout/visual references (wireframes or reference images). **Do not generate images in this plan.**

| ID | Before Phase | Screens Covered | Current Reference Status |
| :--- | :--- | :--- | :--- |
| *Approved* | P03 | Public Landing Page (`/`) | **Approved:** [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp) + `DESIGN.md` §8.1. |
| **`VR-01`** | P06 | Projects Dashboard (`/projects`), New Project (`/projects/new`), Overview & Decisions Log | Text spec in `DESIGN.md` §9.1–9.2; **visual reference approval recommended** before coding UI. |
| **`VR-02`** | P08 | AI Discovery Q&A & Product Definition Scope Approval Gate | Text spec in `DESIGN.md` §9.2; **visual reference approval recommended**. |
| **`VR-03`** | P10 | 3-Pane Blueprint Document Workspace (Queue, CodeMirror/Preview, Outline, Out-of-Sync banner) | Text spec in `DESIGN.md` §10.1; **visual reference approval recommended**. |
| **`VR-04`** | P11 | Implementation Roadmap (Locked 6-doc panel, Phase Ledger, Task Details Drawer) | Text spec in `DESIGN.md` §9.2; **visual reference approval recommended**. |
| **`VR-05`** | P12 | 2-Pane Coding Prompt & Feedback Workspace + Prompt History | Text spec in `DESIGN.md` §10.2; **visual reference approval recommended**. |
| **`VR-06`** | P13 | Account Settings, Theme Switcher, Free-Beta Quota Meters & Delete Account Re-Auth | Text spec in `DESIGN.md` §9.2; **visual reference approval recommended**. |

*(Concept 090 final master SVG/favicon/app icon assets remain deferred; P02 implements clean inline placeholder geometry matching `DESIGN.md` §2.1 proportions until final assets arrive.)*

---

## 5. Detailed Phase & Task Breakdown

### Phase 01 — Repository & Application Foundation (`P01`)
- **Objective:** Scaffold the Next.js App Router + TypeScript strict modular monolith baseline with env validation, logging, shared contracts, and test tooling.
- **Dependencies:** None.
- **Tables / Endpoints:** None / `#1 GET /api/health` (stub liveness).
- **Manual Setup:** None.
- **Tasks:**
  - `P01-T01` (`Completed`): Initialize Next.js App Router + React + TypeScript (`strict: true`), ESLint, Prettier, `.gitignore` (protecting `.env*`), and `.env.example` (placeholders only) matching `ARCHITECTURE.md` §2.2 directory layout.
  - `P01-T02` (`Completed`): Install core foundation dependencies only (`zod`, `server-only`, `pino`, `tailwind`, `@radix-ui/*` placeholder setup delayed to P02) and verify Next.js + TS compatibility.
  - `P01-T03` (`Completed`): Create `src/server/env.ts` (Zod boot validation for all approved env vars, rejecting non-`:free` AI models if `AI_PROVIDER=openrouter` and ensuring `OPENROUTER_DYNAMIC_ROUTER_ENABLED=false`) + `src/server/observability/logger.ts` (`pino` redaction).
  - `P01-T04` (`Completed`): Create `src/shared/` core constants (6 doc types, dependency DAG, agent presets, status enums, payload caps `100 KB / 300 KB / 50 KB`) and standardized API error/response helper (`X-Request-Id`, `{ data, meta }`, `{ error }`).
  - `P01-T05` (`Completed`): Add `src/app/api/health/route.ts` (stub DB check ready for P04), configure Vitest + Playwright config skeletons, and verify `tsc --noEmit`, lint, and `next build`.
- **Expected Files:** `package.json`, `tsconfig.json`, `next.config.*`, `.gitignore`, `.env.example`, `src/server/env.ts`, `src/server/observability/logger.ts`, `src/shared/constants/*`, `src/shared/api/envelope.ts`, `src/app/api/health/route.ts`, `vitest.config.ts`, `playwright.config.ts`.
- **Verification / Gate:** `tsc --noEmit`, lint, `next build`, and unit tests for env validation & DAG constants pass.
- **Risks & Recovery:** Dependency version mismatches with latest Next.js/React → pin compatible versions before writing code.

---

### Phase 02 — Design System, UI Primitives & Brand Assets (`P02`)
- **Objective:** Implement `DESIGN.md`'s 3-layer Obsidian/Ivory token system, typography, accessible Radix UI primitives, Phosphor Icons, and Concept 090 / 4-block hero SVG components.
- **Dependencies:** P01.
- **Tables / Endpoints:** None.
- **Manual Setup:** None.
- **Tasks:**
  - `P02-T01` (`Completed`): Implement `src/styles/tokens.css` (`Primitive → Semantic → Component` for Dark Obsidian `#0B0B0E` default and Light Ivory `#F7F5EE` with verified WCAG 2.2 AA values), Tailwind CSS theme mapping, and motion tokens (`--ease-arch`, `prefers-reduced-motion`).
  - `P02-T02` (`Completed`): Configure `next/font` self-hosted `Inter` and `JetBrains Mono` in root layout + minimal pre-hydration inline theme script (`localStorage` UI-only pref, default `dark`, CSP nonce hook ready).
  - `P02-T03` (`Completed`): Install `@phosphor-icons/react` and Radix UI primitives; build `src/components/ui/` core controls (Button, Input, Textarea, Select, FormField + focusable Error Summary, Badge/StatusTag with `Done (Self-Reported)` label, Banner, Toast w/ `aria-live`, Skeleton).
  - `P02-T04` (`Completed`): Build interactive overlay & nav primitives (Dialog, Drawer/Sheet, Underline Tabs w/ roving tabindex, Tooltip, DropdownMenu) with focus trap, Escape handling, and `scroll-padding-top`.
  - `P02-T05` (`Completed`): Create `<ZeroPhaseMark />` (3-block Concept 090 mark) and `<HeroBlocksVisual />` (distinct 4-block hero illustration matching `landing-page.webp`), plus a temporary/dev-only visual test check for contrast & states (removed or gated before prod).
- **Expected Files:** `src/styles/*`, `src/app/layout.tsx`, `src/components/ui/*`, `src/components/brand/ZeroPhaseMark.tsx`, `src/components/brand/HeroBlocksVisual.tsx`.
- **Verification / Gate:** Component unit/render tests pass; contrast & keyboard focus verified in Light & Dark themes; `next build` succeeds.
- **Risks & Recovery:** Raw `#D4B074` on Ivory or `#C2410C` on Obsidian fails AA → strictly bind semantic tokens (`#7A5D2B` light / `#E07A47` dark).

---

### Phase 03 — Public Pages & Authoritative Landing Page (`P03`)
- **Objective:** Build the public marketing and legal surface matching `design-references/landing-page.webp` closely, with ZeroPhase itself as the clearly labeled illustrative project.
- **Dependencies:** P02.
- **Tables / Endpoints:** None.
- **Manual Setup:** None.
- **Tasks:**
  - `P03-T01` (`Completed`): Build landing header (`56px`, Obsidian) and 7-band alternating Obsidian/Ivory `/` page (`Hero` w/ 4-block animation + static reduced-motion fallback, `The Problem`, `5-Step Workflow`, `Product in Action`, `Key Capabilities`, `Final CTA`, Footer).
  - `P03-T02` (`Completed`): Build interactive `Product in Action` 5-tab workspace preview (clearly labeled *"Illustrative example"*, featuring **ZeroPhase itself**—never `Auvren`) with copyable sample prompt.
  - `P03-T03` (`Completed`): Build `/workflow` static 9-step interactive demonstration route (keyboard-navigable tabs) and `/privacy` + `/terms` editorial legal pages (`72ch` measure, sticky TOC, transparent ₹0 beta / Google OAuth / OpenRouter non-training disclosures).
  - `P03-T04` (`Completed`): Run Playwright visual, responsive (`375px`, `768px`, `1024px`, `1440px`), reduced-motion, and `@axe-core/playwright` checks on all public routes in Dark & Light themes.
- **Expected Files:** `src/app/(public)/page.tsx`, `src/app/(public)/workflow/page.tsx`, `src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx`, `src/components/marketing/*`.
- **Verification / Gate:** Visually matches `design-references/landing-page.webp`; zero axe critical/serious issues; zero horizontal overflow at `375px`; `next build` passes.
- **Risks & Recovery:** Layout drift from reference image → compare side-by-side screenshots at `1440px` and `375px` before closing task.

---

### Phase 04 — Database Schema, Triggers & Neon Integration (`P04`)
- **Objective:** Implement the approved 23-table PostgreSQL 15+ Drizzle schema, immutability trigger, composite FKs, fencing sequence, migrations, dev seed, and real Postgres integration tests.
- **Dependencies:** P01.
- **Tables / Endpoints:** **All 23 approved tables** (`DATABASE.md` §3) / `#1 GET /api/health` upgraded to live `SELECT 1`.
- **Manual Setup:** **`MS-01`** (Local PG 15+ or Neon Free project + dual URLs).
- **Tasks:**
  - `P04-T01` (`Completed`): Configure `drizzle-orm/node-postgres` + `pg.Pool` (`max: 5–10`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`, graceful `SIGTERM` close) using pooled `DATABASE_URL` and `drizzle.config.ts` using direct `DATABASE_URL_UNPOOLED` (loads `.env.local` via `process.loadEnvFile`).
  - `P04-T02` (`Completed`): Define Drizzle schema modules for Domains A–C (12 tables: `users`, `sessions`, `accounts`, `verifications`, `user_preferences`, `projects`, `discovery_rounds`, `product_definitions`, `decision_log_entries`, `project_documents`, `document_versions`, `document_dependency_snapshots`) with composite FKs and `CHECK` constraints. *(Verified on Neon PG 18.7.)*
  - `P04-T03` (`Completed`): Define Drizzle schema modules for Domains D–F (11 tables: `generation_attempts` + `generation_fencing_seq`, `usage_quota_periods`, `quota_reservations`, `rate_limit_buckets`, `roadmaps`, `roadmap_phases`, `roadmap_tasks`, `task_dependencies`, `prompt_records`, `agent_feedback_entries`, `workflow_events`) with partial unique indexes and PG 15+ `ON DELETE SET NULL (col)`. *(Verified on Neon PG 18.7.)*
  - `P04-T04` (`Completed`): Generate initial SQL migration via `drizzle-kit generate`, manually add/review `document_versions` `BEFORE UPDATE` immutability trigger (allowing only set-once `approved_at` and `generation_attempt_id → NULL`), circular FKs, partial unique index, and sequence; verify PG 15+ migration cleanly on empty DB. *(Applied `0000_yielding_vance_astro` cleanly via `drizzle-kit migrate` on Neon PG 18.7.)*
  - `P04-T05` (`Completed`): Upgrade `/api/health` to real DB ping + add `src/server/db/seed.ts` (idempotent dev-only seed using ZeroPhase itself, never executed in prod) + expired-record cleanup service (`sessions`, `verifications`, `rate_limit_buckets`, stale leases). *(Live production server verified `/api/health` → `200 {"status":"ok","db":"up"}`.)*
  - `P04-T06` (`Completed`): Write real-Postgres Vitest integration tests verifying fresh migration, `document_versions` trigger (reject content/identity/origin/reassign edits, allow single `approved_at` & cascade delete), cross-project composite FK rejection, and cascading project/user deletes. *(5/5 schema tests + 8/8 auth-security tests pass on Neon PG 18.7; destructive checks run inside rolled-back transactions.)*
- **Expected Files:** `drizzle.config.ts`, `drizzle/0000_*.sql`, `src/server/db/index.ts`, `src/server/db/schema/*`, `src/server/db/seed.ts`, `src/server/services/cleanup.ts`, `tests/integration/db-schema.test.ts`.
- **Verification / Gate:** All DB migration, trigger, FK, and cascade tests pass on PostgreSQL 15+.
- **Risks & Recovery:** Circular FK ordering or non-`IMMUTABLE` index predicate → manually inspect generated SQL before applying; never run `drizzle-kit` against pooled `DATABASE_URL`.

---

### Phase 05 — Google OAuth, Better Auth & Security Guardrails (`P05`)
- **Objective:** Wire Google OAuth-only Better Auth, privacy-minimized sessions, HMAC-SHA-256 rate limiting, manual CSRF Origin checks, centralized ownership helpers, and Google-only auth UI.
- **Dependencies:** P02, P04.
- **Tables / Endpoints:** `users`, `sessions`, `accounts`, `verifications` (dormant), `user_preferences`, `rate_limit_buckets` / `#2–#6` (`/api/auth/*`).
- **Manual Setup:** **`MS-02`** (Google OAuth credentials & localhost callback).
- **Tasks:**
  - `P05-T01` (`Completed`): Configure `src/server/auth/index.ts` with Better Auth Drizzle adapter (plural table mapping), explicit `baseURL`, Google OAuth only (email/password disabled), `advanced.ipAddress.disableIpTracking: true`, `databaseHooks.session.create.before` minimizing `ipAddress` and `user_agent` to `null`, `session.freshAge`, `user.deleteUser.enabled: true`, and `user_preferences` creation hook on first sign-in. *(Verified: real Google sign-in session row has `ip_address=NULL`, `user_agent=NULL`; `auth-config.test.ts` covers hook + options.)*
  - `P05-T02` (`Completed`): Implement `src/server/services/rate-limit.ts` (PostgreSQL `INSERT ... ON CONFLICT DO UPDATE`, **HMAC-SHA-256** with `RATE_LIMIT_HMAC_SECRET` + `key_version` rotation across overlapping windows) and `src/server/http/security.ts` (manual `Origin`/`Referer` CSRF check, UTF-8 byte-limit guard `100 KB / 300 KB / 50 KB`, security headers/CSP). *(Verified: rotation math fixed and covered by unit + real-DB HMAC-storage integration tests.)*
  - `P05-T03` (`Completed`): Build `src/app/api/auth/[...all]/route.ts` wrapper (`runtime = "nodejs"`) enforcing Origin checks & rate limiting (generous `auth_oauth_cb` limit on `/callback/google`!) before delegating to `toNextJsHandler(auth)`. *(Verified live: `auth` scope allows 20 then returns `429` + `Retry-After`; `auth_oauth_cb` callback allows 25 requests without `429`; cross-origin POST rejected `403 INVALID_ORIGIN`.)*
  - `P05-T04` (`Completed`): Implement centralized `requireSession()` (`401`) and `requireProjectOwner(projectId, userId)` (`404` on missing/foreign IDs) + Google-only `/login` and `/signup` pages (no email/password forms or forgot-password routes). *(Verified: `/login` and `/signup` render Google-only UI; fresh/stale `freshAgeElapsed` unit-tested; real-Postgres cross-user `404` and unauthenticated `401` tested; signed-in `/login` redirects `307` to `/projects`.)*
  - `P05-T05` (`Completed`): Write integration tests covering unauthenticated `401`, CSRF `403 INVALID_ORIGIN`, HMAC key rotation, burst rate limiting `429` + `Retry-After` on auth wrapper, session IP/UA minimization, and generous OAuth callback handling. *(Verified: 12 unit files / 56 tests + 3 integration files / 20 real-Neon tests pass, including burst `429`, callback scope, HMAC bucket storage, sign-out revocation, stale-session deletion rejection, fresh-session isolated deletion + cascade, and cross-user `404`; Playwright 8/8, typecheck, lint, and production build pass.)*
- **Expected Files:** `src/server/auth/*`, `src/server/services/rate-limit.ts`, `src/server/http/security.ts`, `src/app/api/auth/[...all]/route.ts`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`, `src/middleware.ts` (optional CSP/headers only—no DB queries in Edge), `tests/integration/auth-security.test.ts`.
- **Verification / Gate:** Google OAuth flow verified manually (`MS-02`); all auth/rate-limit/CSRF/minimization tests pass.
- **Risks & Recovery:** Next.js Route Handlers have no built-in CSRF checks; Edge middleware cannot run `pg` → keep auth/DB logic strictly in Node.js runtime handlers.

---

### Phase 06 — Workspace Shell, Projects CRUD & Decisions Log (`P06`)
- **Objective:** Deliver the persistent 3-zone authenticated workspace shell, Projects Dashboard, New Project intake, Overview, User Preferences API, and Decisions Log.
- **Dependencies:** P02, P05. **Visual Checkpoint:** **`VR-01`**.
- **Tables / Endpoints:** `user_preferences`, `projects`, `project_documents` (seeded 6 rows), `decision_log_entries`, `workflow_events` / `#11–#12`, `#14` (base), `#15–#19`, `#26–#28`.
- **Manual Setup:** None.
- **Tasks:**
  - `P06-T01` (`Not Started`): Implement `src/server/services/preferences.ts` + `src/server/services/projects.ts` (keyset pagination, atomic creation inserting 6 `project_documents` rows + `project_created` event, project-cap enforcement, `confirmTitle` cascading delete) and `src/server/services/decisions.ts` (immutable system approvals vs deletable manual entries).
  - `P06-T02` (`Not Started`): Create Route Handlers `#11–#12` (`/api/v1/preferences`), `#15–#19` (`/api/v1/projects*`), `#26–#28` (`/api/v1/projects/:id/decisions*`), and baseline `#14` (`/api/v1/usage/quota`).
  - `P06-T03` (`Not Started`): Build authenticated 3-zone workspace shell (`56px` top bar w/ project breadcrumb, stage indicator, coding-agent switcher, theme toggle, user menu; `240px` left rail w/ numbered lifecycle & lock icons + quota meter; `40px` Next Recommended Action bar; mobile drawer).
  - `P06-T04` (`Not Started`): Build `/projects` Dashboard (Swiss hairline table + grid toggle, search/status filter, create/rename/archive/delete modal), `/projects/new` intake form (Error Summary, offline draft note), `/projects/:id` Overview, and `/projects/:id/decisions` slide-over drawer.
  - `P06-T05` (`Not Started`): Write integration & E2E tests for cross-user `404` isolation (`User A` vs `User B`), mass-assignment rejection (`400`), project limit `429`, immutable decision `409` delete rejection, and cascading project delete.
- **Expected Files:** `src/server/services/{preferences,projects,decisions}.ts`, `src/app/api/v1/preferences/route.ts`, `src/app/api/v1/usage/quota/route.ts`, `src/app/api/v1/projects/**`, `src/components/workspace/*`, `src/app/(workspace)/projects/**`.
- **Verification / Gate:** Full CRUD + cross-user isolation + responsive (`375/768/1024/1440`) checks pass.

---

### Phase 07 — `AiGateway`, Mock AI, Fencing & Quota Engine (`P07`)
- **Objective:** Build the provider-independent `AiGateway`, deterministic mock AI adapter, monotonic `fencing_token` lock/lease/recovery service, atomic `quota_reservations` ledger, and SSE streaming protocol.
- **Dependencies:** P04, P05.
- **Tables / Endpoints:** `generation_attempts`, `usage_quota_periods`, `quota_reservations`, `rate_limit_buckets` / `#48–#49` (`/api/v1/generations/:generationId*`).
- **Manual Setup:** None (`AI_PROVIDER=mock`).
- **Tasks:**
  - `P07-T01` (`Not Started`): Implement `src/server/ai/gateway.ts` interface, versioned prompt registry (`src/server/ai/prompts/`), secret-pattern redactor (`sk-...`, `AIza...`, `ghp_...`, Bearer), untrusted data delimiter framing, and Zod structured-output runner (`1` bounded repair retry).
  - `P07-T02` (`Not Started`): Implement deterministic `src/server/ai/adapters/mock.ts` supporting streaming Markdown and valid structured outputs for all 6 AI workflows (with fault-injection switches for timeout, malformed JSON, and lost-stream tests).
  - `P07-T03` (`Not Started`): Implement `src/server/services/generations.ts` (acquire lock + `fencing_token`, `idempotency_key` + `request_fingerprint` check, `1` concurrent gen/user check, conditional lease renewal, stale-lease sweep, fenced commit verifying ownership/token/lease/dependencies, cancel/fail release).
  - `P07-T04` (`Not Started`): Implement `src/server/services/quotas.ts` (`SELECT ... FOR UPDATE` on `usage_quota_periods`, atomic reservation/settlement/release distinct from provider request counters) + SSE streaming helper (`15s` `: ping` heartbeat, `AbortSignal`, per-op `60s–180s` timeouts, `data-generation-completed` **only after DB commit**).
  - `P07-T05` (`Not Started`): Create Route Handlers `#48 GET /api/v1/generations/:generationId` and `#49 POST /api/v1/generations/:generationId/cancel`.
  - `P07-T06` (`Not Started`): Write unit & real-Postgres concurrency tests: duplicate lock rejection, `idempotency_key` mismatch `409`, stale `fencing_token` write rejection, upstream dependency change mid-flight rejection, parallel reservation cap, lease expiry sweep, and secret redaction.
- **Expected Files:** `src/server/ai/**`, `src/server/services/{generations,quotas}.ts`, `src/server/http/sse.ts`, `src/app/api/v1/generations/**`, `tests/integration/generations-fencing.test.ts`.
- **Verification / Gate:** All fencing, idempotency, concurrency, quota, and mock-SSE tests pass with zero external AI calls.

---

### Phase 08 — Discovery Rounds & Product Scope Approval Gate (`P08`)
- **Objective:** Implement structured multi-round AI requirement discovery and the mandatory Product Definition & MVP Scope Approval Gate unlocking `PRD.md`.
- **Dependencies:** P06, P07. **Visual Checkpoint:** **`VR-02`**.
- **Tables / Endpoints:** `discovery_rounds`, `product_definitions`, `decision_log_entries`, `workflow_events` / `#20–#25`.
- **Manual Setup:** None (`AI_PROVIDER=mock`).
- **Tasks:**
  - `P08-T01` (`Not Started`): Create Zod schemas & discovery/product-definition prompt templates (`v1`) adapted to `experience_level` (3–6 focused questions/round + optional suggested defaults).
  - `P08-T02` (`Not Started`): Implement `src/server/services/discovery.ts` (round streaming creation, open-round answer/skip updates blocking edits on closed rounds, Product Definition synthesis stream, optimistic inline edits invalidating `PRD.md`+descendants if previously approved, atomic Scope Approval logging `scope_approval` decision).
  - `P08-T03` (`Not Started`): Create Route Handlers `#20–#25` (`/api/v1/projects/:id/discovery*`, `.../product-definition*`).
  - `P08-T04` (`Not Started`): Build `/projects/:id/discovery` UI (collapsed completed rounds accordion, active structured question cards, suggested default insert chips, optional tab-scoped `sessionStorage` draft recovery cleared on sign-out, editable Product Definition 4-section gate & sticky `Approve Scope & Unlock Blueprints` bar).
  - `P08-T05` (`Not Started`): Write integration & E2E tests covering multi-round Q&A, scope approval unlocking `PRD.md`, optimistic edit `409 VERSION_CONFLICT`, and editing an approved definition flipping `PRD.md` `out_of_sync`.
- **Expected Files:** `src/shared/schemas/discovery.ts`, `src/server/ai/prompts/discovery.v1.ts`, `src/server/services/discovery.ts`, `src/app/api/v1/projects/[projectId]/discovery/**`, `src/app/api/v1/projects/[projectId]/product-definition/**`, `src/app/(workspace)/projects/[projectId]/discovery/page.tsx`.
- **Verification / Gate:** Full discovery-to-approval flow works end-to-end with mock AI and passes a11y + responsive checks.

---

### Phase 09 — OpenRouter Free Integration & Global Budgets (`P09`)
- **Objective:** Wire `@openrouter/ai-sdk-provider` behind `AiGateway` with strict free-only allowlists, privacy routing, and atomic pre-dispatch global/per-user provider request budgets.
- **Dependencies:** P07.
- **Tables / Endpoints:** `rate_limit_buckets` (`openrouter_global_rpm`, `openrouter_global_rpd`, `openrouter_user_rpd`) / `#14 GET /api/v1/usage/quota` completed.
- **Manual Setup:** **`MS-03`** (OpenRouter API key + non-training privacy settings; live testing strictly opt-in).
- **Tasks:**
  - `P09-T01` (`Not Started`): Install `@openrouter/ai-sdk-provider` and Vercel AI SDK packages; implement `src/server/ai/adapters/openrouter.ts` enforcing explicit `:free` allowlist, `OPENROUTER_DYNAMIC_ROUTER_ENABLED=false` guard, non-training/ZDR routing, and prohibiting paid fallback/plugins.
  - `P09-T02` (`Not Started`): Integrate atomic pre-dispatch budget checks in `src/server/services/provider-budget.ts` (`openrouter_global_rpd=45`, `openrouter_global_rpm=15`, `openrouter_user_rpd=20`; **every** outbound call incl. retries/schema-repairs/failures increments and is **not refunded**), returning `429 PROVIDER_QUOTA_EXHAUSTED` or `503 NO_ELIGIBLE_FREE_MODEL` / `MODEL_UNAVAILABLE` with UTC `00:00` reset metadata.
  - `P09-T03` (`Not Started`): Complete `#14 GET /api/v1/usage/quota` response (`userRequests`, `projects`, `globalProviderBudget`, reset timestamps) and wire UI quota-exhausted / no-free-model-available honest states (keeping existing docs readable/editable/copyable/exportable).
  - `P09-T04` (`Not Started`): Write unit/integration tests with stubbed HTTP transport proving paid/non-allowlisted models fail closed, `openrouter/free` stays blocked when flag is false, retries consume global budget, and `45/15/20` caps never oversubscribe under concurrency. Add an **opt-in manual benchmark script** (never run in CI) to shortlist final `:free` model IDs when authorized.
- **Expected Files:** `src/server/ai/adapters/openrouter.ts`, `src/server/services/provider-budget.ts`, `scripts/benchmark-openrouter.ts` (manual only), `tests/integration/openrouter-guardrails.test.ts`.
- **Verification / Gate:** Automated suite passes with zero real OpenRouter spend; manual opt-in benchmark documents eligible `:free` model candidates prior to beta launch.

---

### Phase 10 — Blueprint Document Workspace, Versioning & DAG (`P10`)
- **Objective:** Implement sequential generation, immutable versioning, explicit approval, downstream `out_of_sync` propagation, and the 3-pane CodeMirror 6 + sanitized Markdown Document Workspace.
- **Dependencies:** P08. **Visual Checkpoint:** **`VR-03`**.
- **Tables / Endpoints:** `project_documents`, `document_versions`, `document_dependency_snapshots`, `decision_log_entries`, `roadmaps` (out_of_sync flip), `workflow_events` / `#29–#34`.
- **Manual Setup:** None (`AI_PROVIDER=mock`).
- **Tasks:**
  - `P10-T01` (`Not Started`): Create versioned prompt templates (`v1`) for all 6 documents (`PRD`, `DESIGN`, `ARCHITECTURE`, `DATABASE`, `API`, `AGENTS`) with targeted upstream context assembly (keeping token budgets lean).
  - `P10-T02` (`Not Started`): Implement `src/server/services/documents.ts` (scope gate for `PRD.md`, upstream parent check, `confirmOverwrite` guard, new immutable `document_versions` + `document_dependency_snapshots` insert on edit/gen, transitive `out_of_sync` invalidation without overwriting text, version-specific approval checking snapshot consistency, `roadmap_unlocked` event on 6th approval).
  - `P10-T03` (`Not Started`): Create Route Handlers `#29–#34` (`/api/v1/projects/:id/documents*`).
  - `P10-T04` (`Not Started`): Implement lazy-loaded **CodeMirror 6** Markdown editor (`Edit`/`Split` only) + sanitized `react-markdown` / `remark-gfm` / `rehype-sanitize` preview (`72ch`, sticky code header/copy) + heading outline extractor.
  - `P10-T05` (`Not Started`): Build 3-pane `/projects/:id/documents/[docType]` UI (220px dependency queue, sticky 48px toolbar, Preview/Edit/Split, unsaved-edit warning + route guard, regeneration overwrite dialog w/ custom instruction, persistent `Out of Sync` banner, lost-SSE reconciliation via `#48`, version history panel).
  - `P10-T06` (`Not Started`): Write integration & E2E tests for `PRD` scope gate, sequential parent gate, immutability, `confirmOverwrite`, transitive invalidation preserving text, stale version approval rejection, XSS sanitization, and partial-failure checkpoint resume.
- **Expected Files:** `src/server/ai/prompts/blueprint-doc.v1.ts`, `src/server/services/documents.ts`, `src/app/api/v1/projects/[projectId]/documents/**`, `src/components/documents/*`, `src/app/(workspace)/projects/[projectId]/documents/**`.
- **Verification / Gate:** Full 6-doc lifecycle, XSS check, lazy CodeMirror bundle split, and responsive (`375/768/1024/1440`) checks pass.

---

### Phase 11 — Implementation Roadmap & Task Management (`P11`)
- **Objective:** Enforce the strict 6-document approval + dependency-sync unlock gate, generate phased roadmaps, validate acyclic task dependencies, and track honest self-reported task progress.
- **Dependencies:** P10. **Visual Checkpoint:** **`VR-04`**.
- **Tables / Endpoints:** `roadmaps`, `roadmap_phases`, `roadmap_tasks`, `task_dependencies`, `workflow_events` / `#37–#42`.
- **Manual Setup:** None (`AI_PROVIDER=mock`).
- **Tasks:**
  - `P11-T01` (`Not Started`): Create Zod schemas & `roadmap.v1.ts` prompt template + server-side topological cycle detector utility in `src/shared/utils/dag.ts`.
  - `P11-T02` (`Not Started`): Implement `src/server/services/roadmap.ts` (strict 6-doc approved + snapshot-match gate returning `blockingDocuments`, transactional roadmap creation superseding prior versions, task update maintaining `(status='completed')=(completed_at IS NOT NULL)`, dependency replacement w/ cycle check, transactional phase reorder, pure self-reported progress math).
  - `P11-T03` (`Not Started`): Create Route Handlers `#37–#42` (`/api/v1/projects/:id/roadmap*`).
  - `P11-T04` (`Not Started`): Build `/projects/:id/roadmap` UI (locked 6-doc blocker panel w/ direct links; unlocked summary bar, phase ledgers, status filters, `Blocked` badges, **`Done (Self-Reported)`** label, reorder controls w/ keyboard buttons) + Task Details drawer/page (`/projects/:id/roadmap/[taskId]`).
  - `P11-T05` (`Not Started`): Write integration & E2E tests for `409 ROADMAP_LOCKED` (`< 6` docs or mismatched snapshot), cycle rejection `409 TASK_CYCLE_DETECTED`, cross-project task dependency rejection, reorder atomicity, and progress %.
- **Expected Files:** `src/shared/schemas/roadmap.ts`, `src/shared/utils/dag.ts`, `src/server/ai/prompts/roadmap.v1.ts`, `src/server/services/roadmap.ts`, `src/app/api/v1/projects/[projectId]/roadmap/**`, `src/components/roadmap/*`, `src/app/(workspace)/projects/[projectId]/roadmap/**`.
- **Verification / Gate:** Gate lock/unlock, cycle checks, honest progress labels, and responsive checks pass.

---

### Phase 12 — Coding Prompts, Agent Feedback & Prompt History (`P12`)
- **Objective:** Deliver context-aware, coding-agent-tailored prompt generation (copy/paste), iterative untrusted-output feedback diagnosis with chained follow-up prompts, and filterable Prompt History.
- **Dependencies:** P11. **Visual Checkpoint:** **`VR-05`**.
- **Tables / Endpoints:** `prompt_records`, `agent_feedback_entries` / `#43–#47`.
- **Manual Setup:** None (`AI_PROVIDER=mock`).
- **Tasks:**
  - `P12-T01` (`Not Started`): Build targeted blueprint-excerpt context extractor (`src/server/ai/context/task-context.ts`) + agent-specific prompt presets/templates (`codex`, `antigravity`, `cursor`, `claude_code`, `generic`) + `feedback.v1.ts`.
  - `P12-T02` (`Not Started`): Implement `src/server/services/prompts.ts` (immutable `prompt_records`, `parent_prompt_id` chaining, `included_context_refs`, keyset-paginated history) and `src/server/services/feedback.ts` (`50 KB` byte cap, secret regex redaction, untrusted data framing, AI diagnosis + optional chained follow-up prompt; zero write path to `roadmap_tasks.status`).
  - `P12-T03` (`Not Started`): Create Route Handlers `#43–#47` (`/api/v1/projects/:id/prompts*`, `.../tasks/:taskId/prompts/generate`, `.../feedback`).
  - `P12-T04` (`Not Started`): Build 2-pane `/projects/:id/prompts` UI (task selector, target agent selector, transparent read-only context checklist, `JetBrains Mono` prompt well, one-click Copy w/ `aria-live`, manual workflow caption, collapsible feedback composer w/ secret warning, diagnosis + follow-up prompt, manual `Mark Task Done (Self-Reported)` button).
  - `P12-T05` (`Not Started`): Build `/projects/:id/prompts/history` view (search, task/agent/feedback filters, date-grouped hairline list, threaded detail pane w/ Copy & Continue Iteration).
  - `P12-T06` (`Not Started`): Write integration & E2E tests covering prompt generation + copy + history persistence, `50 KB` `413` cap, secret redaction before `AiGateway`, prompt-injection boundary test (AI output cannot mark task completed/verified), and chained follow-up iteration.
- **Expected Files:** `src/server/ai/context/task-context.ts`, `src/server/ai/prompts/{task-prompt,feedback}.v1.ts`, `src/server/services/{prompts,feedback}.ts`, `src/app/api/v1/projects/[projectId]/prompts/**`, `src/app/api/v1/projects/[projectId]/tasks/[taskId]/prompts/generate/route.ts`, `src/components/prompts/*`, `src/app/(workspace)/projects/[projectId]/prompts/**`.
- **Verification / Gate:** Full prompt-copy-feedback loop passes integration, E2E, a11y, and security checks.

---

### Phase 13 — Exports, Account Settings, Theme Persistence & Account Deletion (`P13`)
- **Objective:** Implement low-memory Markdown, project ZIP, and secret-free account ZIP exports, plus `/settings` with theme persistence, beta quota meters, and fresh-OAuth account deletion.
- **Dependencies:** P06, P10, P11, P12. **Visual Checkpoint:** **`VR-06`**.
- **Tables / Endpoints:** All owned user/project tables (read export, cascading delete) / `#35`, `#36`, `#13`, `#6` UI wiring.
- **Manual Setup:** None.
- **Tasks:**
  - `P13-T01` (`Not Started`): Install `fflate` and implement `src/server/export/` low-memory streaming/chunked ZIP builders with path traversal / Zip Slip sanitization and `X-Content-Type-Options: nosniff` (strictly excluding `accounts.password`, OAuth tokens, session tokens, `verifications`, secrets, and internal security metadata).
  - `P13-T02` (`Not Started`): Create Route Handlers `#35` (`.../documents/:docType/export`), `#36` (`.../projects/:id/export`), and `#13` (`GET /api/v1/account/export`).
  - `P13-T03` (`Not Started`): Build `/settings` UI (`720px` ruled layout): Google profile badge, default experience level & coding agent, `Light`/`Dark`/`System` theme selector (persisted to `user_preferences` + `localStorage`), Free Beta Quota & Global Provider Budget meters (reset UTC timestamp), Export Account Data button.
  - `P13-T04` (`Not Started`): Wire Danger Zone account deletion (`POST /api/auth/delete-user`) enforcing typed confirmation + `session.freshAge` check (`403 FRESH_SESSION_REQUIRED` prompts Google OAuth re-authentication), purging `sessionStorage` drafts on sign-out/delete.
  - `P13-T05` (`Not Started`): Write tests verifying owner-only export isolation (`404`), secret-free account export contents, Zip Slip sanitization, memory-safe chunking, theme persistence across reload, and fresh-session deletion cascade.
- **Expected Files:** `src/server/export/*`, `src/app/api/v1/account/export/route.ts`, `src/app/api/v1/projects/[projectId]/export/route.ts`, `src/app/api/v1/projects/[projectId]/documents/[docType]/export/route.ts`, `src/app/(workspace)/settings/page.tsx`, `tests/integration/exports-account.test.ts`.
- **Verification / Gate:** All export, settings, and account-deletion tests pass; account ZIP excludes all credentials/tokens.

---

### Phase 14 — QA Hardening, CI/CD, Render Free Deployment & Beta Audit (`P14`)
- **Objective:** Execute full cross-browser, WCAG 2.2 AA, security, performance, and memory hardening; wire CI/CD & Sentry; deploy controlled beta on Render Free; verify production readiness.
- **Dependencies:** P03, P09, P13.
- **Tables / Endpoints:** All 23 tables & 45 active endpoints verified end-to-end.
- **Manual Setup:** **`MS-04`** (GitHub Actions + Sentry Free), **`MS-05`** (Render Free + Neon Prod + Google OAuth Prod URI), **`MS-06`** (off-site encrypted backups before broad public beta).
- **Tasks:**
  - `P14-T01` (`Not Started`): Run comprehensive security audit verifying CSP headers, CSRF Origin checks on all state-changing routes, payload byte caps (`100/300/50 KB`), mass-assignment rejection, secret redaction, `rehype-sanitize`, and zero sensitive content in `localStorage` or logs.
  - `P14-T02` (`Not Started`): Complete Playwright cross-browser suite (Chromium, Firefox, WebKit) + `@axe-core/playwright` WCAG 2.2 AA audit across **`375px`**, **`768px`**, **`1024px`**, and **`1440px`** in Dark & Light themes (including reduced-motion, keyboard-only nav, Error Summary focus, lost-SSE reconciliation, offline banner, and quota-exhausted states).
  - `P14-T03` (`Not Started`): Add GitHub Actions CI workflow (`.github/workflows/ci.yml`): `typecheck` → `lint` → `unit` → `integration` (PG 15+ service container) → `build` → `Playwright E2E + axe-core` (`AI_PROVIDER=mock`).
  - `P14-T04` (`Not Started`): Integrate Sentry Free SDK (server + client scrubbing hooks for prompts/logs/auth headers, minimal replay sampling inside `50/mo` cap) and add protected internal cleanup cron/command for expired `sessions`, `verifications`, `rate_limit_buckets`, and stale leases.
  - `P14-T05` (`Not Started`): Deploy controlled beta to **Render Free** (`*.onrender.com`, `MS-05`), apply reviewed prod migrations against Neon direct URL, finalize `/privacy` retention windows, and benchmark **RAM (`<= 512 MB`), CPU (`0.1`), cold-start wake-up UX, and SSE `15s` heartbeat stability**.
  - `P14-T06` (`Not Started`): Execute final production audit (all 45 routes, 23 tables, real Google OAuth smoke test, opt-in capped OpenRouter smoke test if approved, Lighthouse CI targets, backup restore test for `MS-06` before broad beta) and record results honestly.
- **Expected Files:** `.github/workflows/ci.yml`, `src/instrumentation.ts` / `sentry.*.config.ts`, `Dockerfile` (if needed for Render), `docs/BETA_AUDIT_CHECKLIST.md` (optional run log), `tests/e2e/*`.
- **Verification / Gate:** All release gates (`QG-1`–`QG-4`) green; zero unmitigated critical/high security or a11y defects; memory stays comfortably under `512 MB RAM`.

---

## 6. Critical Implementation Path

```text
P01 → P04 → P05 → P06 → P07 → P08 → P10 → P11 → P12 → P13 → P14
 │     │           │           │
 └→P02─┴→P03───────┘           └→P09 (parallelizable with P08/P10–P12 before P14)
```

*(P03 public landing page and P09 OpenRouter adapter run in parallel with the core authenticated workspace path once their direct dependencies are met, keeping the mock-first flow unblocked.)*

---

## 7. Incremental Quality Gates & Final Release Criteria

| Gate | Trigger | Mandatory Pass Criteria |
| :--- | :--- | :--- |
| **`QG-1` (Per-Task)** | End of every task | `tsc --noEmit`, lint, relevant Vitest tests, scoped diff check, honest report per `AGENTS.md` §9. |
| **`QG-2` (Foundation & Security)** | End of P05 & P07 | Real PG 15+ migration/trigger/composite-FK tests; auth CSRF/rate-limit/HMAC/ownership `404` tests; fencing/idempotency/quota race tests. |
| **`QG-3` (Core Product Loop)** | End of P12 | Mocked E2E: Sign in → Create → Discover → Approve Scope → 6-Doc Approve (w/ invalidation test) → Roadmap Unlock → Prompt Copy → Feedback Chain → `Done (Self-Reported)`. |
| **`QG-4` (Controlled-Beta Release)** | End of P14 | `QG-1`–`QG-3` green in CI across Chromium/Firefox/WebKit; axe WCAG 2.2 AA clean at `375/768/1024/1440` (Dark/Light, reduced-motion); Lighthouse targets checked; Render Free RAM `< 512 MB` & SSE heartbeat verified; `OPENROUTER_DYNAMIC_ROUTER_ENABLED=false`; **₹0** paid services provisioned; off-site backups tested (`MS-06`) before broad public beta. |

---

## 8. Requirements-to-Phase Coverage Matrix

| Approved Requirement / Area | Phase(s) |
| :--- | :--- |
| `FR-001` (Google OAuth via Better Auth) · `FR-002` (Email/Pass deferred) | P04, P05, P13 |
| `FR-003` (Preferences & Theme) · `FR-003a` (Free-beta quotas & visibility) | P06, P07, P09, P13 |
| `FR-004`, `FR-005` (Projects intake, list, archive, delete) | P06 |
| `FR-006`–`FR-009` (Discovery rounds & Scope Approval Gate) | P08 |
| `FR-010`–`FR-014` (6 docs, DAG order, edit, version, out-of-sync, exports) | P10, P13 |
| `FR-015`, `FR-015a`, `FR-016`, `FR-017` (6-doc unlock, tasks, reorder) | P11 |
| `FR-018`–`FR-020` (Personalized prompts, copy/paste, history) | P12 |
| `FR-021`–`FR-023` (Feedback loop, honest self-reported status) | P11, P12 |
| `FR-024` (Decisions Log — immutable approvals, deletable manual) | P06, P08, P10 |
| `NFR-001`–`NFR-007` (UX responsiveness, ₹0 target, GFM, WCAG 2.2 AA, browsers) | P02, P03, P10, P14 |
| `SEC-001`–`SEC-006` (TLS, isolation, XSS, prompt-injection, secrets, privacy) | P04, P05, P07, P09, P10, P12, P14 |
| Landing Page (`design-references/landing-page.webp`), Concept 090, 4-block hero | P02, P03 |
| Account Export (`GET /api/v1/account/export`) & Fresh-OAuth Deletion | P05, P13 |
| OpenRouter Free-Only (`45 RPD / 15 RPM` global, `20 RPD` user, `1` concurrent) | P07, P09, P14 |
| SSE Recovery, Fencing, Idempotency & Lost-Stream Reconciliation | P07, P10, P14 |

---

## 9. Key Project Risks & Recovery Approach

1. **OpenRouter `:free` Model Availability / Schema Quality:** Free models rotate and vary in strict `json_schema` support → `AiGateway` allowlist + mock dev/CI + Zod `1` repair retry + honest `503 NO_ELIGIBLE_FREE_MODEL` fallback without paid drift.
2. **Global `50 RPD` OpenRouter Cap (`45 RPD` app budget):** Restricts live testing volume → minimize live requests during dev/CI (`AI_PROVIDER=mock`), gate controlled beta tightly, and keep non-AI features usable when exhausted.
3. **Render Free Cold Starts (`30–60s`), `512 MB RAM` & SSE Drops:** Lazy-load CodeMirror 6, stream/chunk `fflate` ZIPs, cap `pg.Pool` (`max: 5–10`), send `15s` SSE `: ping`, display calm wake-up UI, and reconcile lost completions via `GET /api/v1/generations/:generationId`.
4. **Google OAuth "Testing" Mode Cap (100 users):** Sufficient for controlled beta; initiate Google OAuth verification before opening beyond test users.
5. **Visual Drift on Authenticated Screens:** Mitigated by **`VR-01`–`VR-06`** approval checkpoints prior to coding major workspace views.
6. **Neon Free 6-Hour History:** Mitigated by mandatory off-site encrypted `pg_dump` (`MS-06`) before broad public beta.

---

## 10. Recommended First Implementation Task

Begin with **`P01-T01`**: scaffold the Next.js App Router + React + TypeScript (`strict: true`) modular-monolith foundation matching `ARCHITECTURE.md` §2.2, including `.gitignore` and `.env.example` (placeholders only), with zero paid services or external provisioning.

