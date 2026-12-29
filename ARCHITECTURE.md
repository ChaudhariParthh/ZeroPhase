# ZeroPhase — System Architecture Document (`ARCHITECTURE.md`)

> **Document Status:** Approved v1.2 (Architecture Source of Truth — Google OAuth-Only MVP & Finalized Beta Policies)  
> **Product Source of Truth:** [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) (Approved v1.3)  
> **Visual & UX Source of Truth:** [DESIGN.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DESIGN.md) (Approved v1.2)  
> **Authoritative Landing Reference:** [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp)  
> **Implementation Status:** Approved specification only — no application code, frameworks, packages, databases, or external services have been initialized or provisioned.

---

## Classification Legend

- **`[CONFIRMED]`** — Explicitly approved stakeholder decision governing ZeroPhase MVP.
- **`[VERIFIED]`** — Official documentation, free-tier limit, or policy verified on 2026-12-29.
- **`[RECOMMENDED]`** — Architectural recommendation aligned with approved decisions.
- **`[ASSUMPTION]`** — Working engineering assumption where exact figures are pending beta/benchmarking.
- **`[DEFERRED]`** — Intentionally deferred implementation decision; **not** an architecture blocker for `DATABASE.md` or `API.md`.

---

## 1. Approved Technology Stack & Evaluation

### 1.1 Approved MVP Stack (Modular Monolith) `[CONFIRMED]`

| Layer | Approved Choice | Role & Rationale |
| :--- | :--- | :--- |
| **Language** | **TypeScript (strict mode)** end-to-end | Shared types and Zod schemas across UI, API, ORM, and AI outputs. No Python backend is needed for MVP. |
| **Web & API Framework** | **Next.js (App Router) + React** | Modular monolith: Server Components by default, Client Components strictly at interactive leaves, Route Handlers for REST and streaming AI endpoints. |
| **Styling & UI Primitives** | **Tailwind CSS + Radix UI primitives** | Implements `DESIGN.md`'s 3-layer Light/Dark CSS tokens (`Obsidian #0B0B0E`, `Ivory #F7F5EE`, `Champagne #D4B074`) with accessible unstyled primitives. |
| **Icons** | **`@phosphor-icons/react`** | Approved Phosphor Icons family, tree-shakable ES imports, `regular` (`1.5px`) outline weight. |
| **Database** | **PostgreSQL hosted on Neon** | Relational integrity for single-owner projects, 6-doc DAG state, roadmap tasks, rate limits, usage counters, and atomic quota reservations. |
| **ORM & Migrations** | **Drizzle ORM + `drizzle-kit`** | SQL-transparent, zero heavy native query-engine binary, strict TS inference, versioned migrations. |
| **Authentication** | **Better Auth** (self-hosted in Postgres) | **Google OAuth only** for initial MVP (`session.freshAge` enforced for account deletion). Email/password, password recovery, and verification remain dormant/deferred without removing schema compatibility. |
| **Transactional Email** | **Deferred (Resend post-MVP)** `[DEFERRED]` | Removed from active MVP dependencies & env requirements to keep initial beta strictly ₹0 (Resend Free requires a custom domain to email external users `[VERIFIED]`). |
| **Markdown Edit / Render** | **CodeMirror 6** (lazy-loaded) + **`react-markdown` / `remark-gfm` / `rehype-sanitize`** | Lightweight, accessible Markdown editing (loaded only in `Edit`/`Split` mode) and XSS-safe GFM rendering (`SEC-003`). |
| **File / ZIP Export** | Browser `Blob` (`.md`) + **`fflate`** (`.zip`) | Zero-dependency, lightweight client/server ZIP generation without temp disk storage. |
| **Animation / Visuals** | **CSS Transitions + Inline SVG** | GPU-composited `transform`/`opacity` respecting `@media (prefers-reduced-motion: reduce)`. Distinct 3-block Concept 090 mark & 4-block hero visual. |
| **AI Abstraction** | **Vercel AI SDK Core (`ai` + `@ai-sdk/react`)** + **`@openrouter/ai-sdk-provider`** behind internal **`AiGateway`** + **Zod** | **OpenRouter (`:free` models only)** is the primary controlled-beta provider behind the provider-independent `AiGateway`. Paid models, paid plugins, and paid fallback are prohibited. `AI_PROVIDER=mock` preserved for dev/CI. |
| **Rate Limiting & Quotas** | **PostgreSQL-backed** counters, atomic reservations & locks | Supports both **global provider request budgets** (incl. retries/schema-repairs/failed calls) and **per-user beta quotas** with zero external Redis dependency. |
| **Jobs & Streaming** | **Direct HTTP Streaming + `AbortSignal`** + persisted checkpoints | Immediate streaming UX with checkpointed resume for multi-doc flows. No separate background queue in MVP. |
| **Testing** | **Vitest** + **Playwright** (`@axe-core/playwright`) + **Lighthouse CI** | Unit, Postgres integration, cross-browser E2E (using mock AI adapter), WCAG 2.2 AA scans, and performance budgets. |
| **CI/CD & Observability** | **GitHub Actions** + **Sentry** + **`pino`** JSON logs | Automated quality gates, error tracking, and redacted structured telemetry. |
| **Hosting** | **Initial Candidate: Render Free** (`*.onrender.com`) `[CONFIRMED]` | Targets **₹0** controlled beta (`512 MB RAM`, `0.1 CPU`, `750 hrs/mo`, sleeps after 15 min w/ ~30–60s cold start). Paid hosting (`Render Starter $7/mo`, `Railway Hobby $5/mo min`, `Vercel Pro $20/mo/seat`) deferred until explicitly approved. |

### 1.2 Alternatives Evaluated & Key Trade-Offs

| Category | Decision | Alternatives Considered | Why Not Selected for MVP |
| :--- | :--- | :--- | :--- |
| **App Architecture** | Next.js Modular Monolith | Separate SPA + Express/Fastify; Python FastAPI | Extra CORS, auth-cookie, deployment, and schema-duplication overhead without a justified scaling need. |
| **Rate Limiting / Cache** | **PostgreSQL-backed** | **Upstash Redis** (`[DEFERRED]`) | Unnecessary external infrastructure and secret/failure surface for early beta traffic. Deferred until measured load justifies it. |
| **Database** | Neon PostgreSQL | **Supabase** (`500 MB` DB, pauses after **7 days** inactivity `[VERIFIED]`) | Neon free tier offers **1 GB** storage and wake-on-request instead of a 7-day pause requiring manual restore. |
| **ORM** | Drizzle ORM | **Prisma** | Heavier runtime engine layer and slower cold starts; Drizzle keeps SQL explicit and bundles lean. |
| **Auth** | Better Auth | **Auth.js (v5)**; **Clerk** | Auth.js requires manual Credentials/password/reset boilerplate `[VERIFIED]`. Clerk introduces per-MAU lock-in and externalized user data. |
| **Markdown Editor** | CodeMirror 6 (lazy) | **Monaco Editor**; **TipTap WYSIWYG** | Monaco is multi-megabyte and heavy on mobile. WYSIWYG risks mutating portable raw GFM Markdown (`NFR-004`). |
| **Hosting** | Railway / Render (shortlisted) | **Vercel Hobby**; **Vercel Pro** | **Vercel Hobby** prohibits commercial use under Section 4 ToS `[VERIFIED]`. **Vercel Pro** starts at `$20/mo/seat` `[VERIFIED]`. |
| **Animation** | CSS + Inline SVG | **GSAP**; **Three.js** | Avoids extra bundle weight for Concept 090's 3-block mark and single-pass 4-block hero entrance. |

### 1.3 Verified Free-Tier Limits & ₹0 Blockers `[VERIFIED]`

| Service | Free Tier Snapshot (`₹0/mo`) | Critical Caveat / Operational Limit |
| :--- | :--- | :--- |
| **Render Free** *(initial hosting candidate)* | `$0/mo` · **512 MB RAM** · **0.1 CPU** · 750 hrs/mo · `*.onrender.com` subdomain | Sleeps after **15 min** inactivity (`~30–60s` cold start); docs explicitly state **not meant for production**; shared-proxy timeouts can interrupt long idle SSE streams. |
| **Neon PostgreSQL Free** | `$0/mo` · **1 GB** storage · 100 CU-hrs/mo · 5 GB egress · 10 branches · 6-hr history | Suspends compute after **5 min** inactivity (fast wake-up latency). |
| **OpenRouter Free Tier** | `$0/mo` · **20 RPM** globally · **50 RPD** (`< $10` lifetime credits) | **Failed/blocked calls count toward the 50 RPD cap** `[VERIFIED]`. Purchasing `$10+` credits unlocks 1,000 RPD but is **prohibited under strict ₹0** without approval. |
| **Better Auth + Google OAuth** | `$0/mo` (self-hosted in Postgres) | Works on `*.onrender.com`. Google OAuth "Testing" mode caps at 100 test users; public launch requires verification + `/privacy` URL. |
| **Resend Free** | `$0/mo` · **3,000 emails/mo** · **100/day** · 3 domains · 30-day logs | **`[₹0 BLOCKER]`** `onboarding@resend.dev` **only sends to the Resend account owner**. Emailing external beta users requires a **verified custom domain** (DNS SPF/DKIM). |
| **Sentry Developer Free** | `$0/mo` · 1 user · **5,000 errors/mo** · 5M spans · **50 replays/mo** · 30-day retention | No overage billing; excess events are dropped. |
| **GitHub Actions Free** | `$0/mo` · `$12/mo` compute (`~2,000 Linux mins/mo`) private repos · 500 MB storage | Public repos unlimited; Windows = 2x, macOS = 10x multiplier. |

*(Paid options—Render Starter `$7/mo`, Railway Hobby `$5/mo` min credit, Vercel Pro `$20/mo/seat`, custom domain `~$10–15/yr`—are **deferred** until explicitly approved. Snapshots verified on 2026-12-29.)*

---

## 2. Application Architecture

### 2.1 High-Level System Architecture (Modular Monolith)

```mermaid
flowchart TB
  subgraph Client["Browser Client (Desktop & Mobile 375px–1440px)"]
    PublicUI["Public Pages<br/>(/, /workflow, /login, /signup, /privacy, /terms)"]
    WorkspaceUI["Authenticated Workspace<br/>(Dashboard, Discovery, Docs, Roadmap, Prompts, Settings)"]
    TabDraft["Memory State + Optional Tab-Scoped Draft<br/>(sessionStorage, cleared on sign-out)"]
  end

  subgraph App["ZeroPhase Modular Monolith (Next.js App Router, Node.js Runtime)"]
    AuthMod["Auth Module<br/>(Better Auth: Google OAuth + Email/Password)"]
    CoreAPI["Route Handlers & Server Actions<br/>(Zod validation, Ownership guard, Idempotency)"]
    Domain["Domain Services<br/>(Projects, Discovery, Blueprints, Roadmap, Prompts, Quotas, RateLimit)"]
    AiGW["Provider-Independent AiGateway<br/>(Prompt Versioning, Context Assembly, Stream/Retry, Redaction)"]
    ExportMod["Export Module<br/>(GFM Markdown & fflate ZIP)"]
    EmailAdp["Email Adapter<br/>(Password Reset / Verification)"]
  end

  subgraph Data["Single Data Store (Zero External Redis in MVP)"]
    PG[("PostgreSQL (Neon)<br/>Entities, Rate-Limit Buckets,<br/>Quota Ledger, Generation Checkpoints & Locks")]
  end

  subgraph External["External Providers (Server-Side Secrets Only)"]
    LLM["AI Provider API (Deferred)<br/>(OpenAI / Anthropic / Gemini Paid)"]
    Google["Google OAuth 2.0"]
    Resend["Resend Transactional Email"]
    Sentry["Sentry Error & Perf Telemetry"]
  end

  PublicUI --> CoreAPI
  WorkspaceUI --> CoreAPI
  WorkspaceUI <--> TabDraft
  CoreAPI --> AuthMod
  CoreAPI --> Domain
  CoreAPI --> ExportMod
  AuthMod --> Google
  AuthMod --> EmailAdp --> Resend
  Domain --> PG
  Domain --> AiGW --> LLM
  App --> Sentry
```

### 2.2 Modular Boundaries & Repository Structure `[RECOMMENDED]`

```text
ZeroPhase/
├── design-references/              # Authoritative visual references (landing-page.webp)
├── PRD.md                          # Product source of truth (Approved v1.1)
├── DESIGN.md                       # Visual & UX source of truth (Approved v1.0)
├── ARCHITECTURE.md                 # Approved v1.0 (this document)
├── DATABASE.md                     # Future: Drizzle schema, constraints, indexes
├── API.md                          # Future: REST/streaming contracts & error codes
├── AGENTS.md                       # Future: Coding-agent instructions & guardrails
├── src/
│   ├── app/                        # Next.js App Router (routing + layouts ONLY)
│   │   ├── (public)/               # /, /workflow, /privacy, /terms
│   │   ├── (auth)/                 # /login, /signup, /forgot-password, /reset-password
│   │   ├── (workspace)/            # /projects, /projects/new, /projects/[id]/*, /settings
│   │   └── api/
│   │       ├── auth/[...all]/      # Better Auth handler
│   │       ├── health/             # Liveness & DB readiness endpoint
│   │       └── v1/                 # Versioned REST & streaming Route Handlers
│   ├── components/
│   │   ├── brand/                  # Concept 090 (3-block) mark & Hero (4-block) visual
│   │   ├── ui/                     # Accessible Radix-backed primitives styled to DESIGN.md
│   │   ├── workspace/              # Shell, stage stepper, agent switcher, quota meter
│   │   ├── documents/              # Doc queue, preview, lazy CodeMirror editor, outline
│   │   └── prompts/                # Task/agent selector, prompt well, feedback composer
│   ├── server/                     # SERVER-ONLY (`import 'server-only'`)
│   │   ├── auth/                   # Better Auth config & session/ownership guards
│   │   ├── db/                     # Neon/pg pool, Drizzle schema, migrations
│   │   ├── ai/                     # Provider-independent AiGateway, adapters, prompt versions
│   │   ├── services/               # project, discovery, blueprint, roadmap, prompt, quota, rateLimit
│   │   ├── email/                  # EmailAdapter interface + Resend implementation
│   │   └── observability/          # Structured pino logger + Sentry redaction helpers
│   ├── shared/                     # Isomorphic TypeScript (client & server safe)
│   │   ├── schemas/                # Zod schemas (inputs, AI outputs, DTOs)
│   │   ├── constants/              # Doc dependency DAG, agent presets, status enums
│   │   └── utils/                  # Progress math, token estimates, Markdown TOC
│   └── styles/                     # 3-layer CSS tokens (Dark Obsidian default + Light Ivory)
└── tests/
    ├── unit/                       # Vitest: DAG staleness, unlock gates, redaction, Zod
    ├── integration/                # Vitest + Postgres: ownership, rate limits, quota locks
    └── e2e/                        # Playwright + axe-core: flows & responsive checks
```

### 2.3 Server vs. Client Boundaries
- **Server Components by default** for public pages, initial workspace reads, and static Markdown previews.
- **Client Components strictly at interactive leaves:** Theme toggle, workflow tabs, discovery forms, lazy-loaded CodeMirror 6 editor, streaming AI viewers, copy buttons, dialogs/drawers, and task controls.
- **`server-only` import guard** prevents any `src/server/*` module or secret from entering browser bundles.

### 2.4 Request & Response Lifecycle
1. **Standard CRUD:** Client → Route Handler / Server Action → **Session Check** → **PostgreSQL Rate Limit** → **Zod Validation** → **Domain Service** (`owner_id = session.user.id`) → **PostgreSQL** → Typed JSON.
2. **AI Streaming Request:** Client (`AbortController` + `Idempotency-Key`) → Route Handler → **Session + PG Rate Limit + Atomic Quota Reservation & Generation Lock (DB tx)** → `AiGateway` streams tokens/structured objects → Validate final output via Zod → **Persist result & dependency snapshot independently** → Finalize quota usage & release lock. On error/disconnect: record failure/stale status, release lock, void/refund uncompleted reservation per policy, and preserve prior valid content.

### 2.5 State Management & Browser Storage Privacy Strategy
- **Server State (Source of Truth):** PostgreSQL via Server Components and one minimal client fetching/revalidation layer (no Redux/Zustand sprawl).
- **Sensitive Content & Browser Storage Policy:** Avoid storing sensitive project content (raw ideas, full Markdown specs, pasted agent outputs/error logs) in persistent `localStorage`.
  - Keep unsaved edits in **in-memory React state** paired with `beforeunload` and route-change confirmation guards.
  - If short-lived accidental-refresh recovery is enabled, scope it strictly to **tab-scoped `sessionStorage`** (never shared across tabs or persisted indefinitely on shared machines), label it clearly, and **purge all drafts on sign-out**.
  - `localStorage` is restricted strictly to non-sensitive UI preferences (e.g., `theme`: `dark` / `light` / `system`, sidebar collapsed state).
- **Theme Hydration:** Minimal inline pre-hydration script reads `theme` (defaulting to **Dark Obsidian `#0B0B0E`** per `DESIGN.md` Section 3.3) to prevent FOUC.

### 2.6 Environment Configuration (`src/server/env.ts` — Zod Validated at Boot)
- **Database:** `DATABASE_URL` (pooled runtime), `DATABASE_URL_UNPOOLED` (migrations).
- **Auth & App URL:** `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_FRESH_AGE_SECONDS` *(default e.g. `900`–`86400`; must be `> 0`)*. *(Resend email vars deferred until email/password activation.)*
- **AI (Provider-Independent, OpenRouter Primary Free-Tier):** `AI_PROVIDER` (`mock` | `openrouter`), `OPENROUTER_API_KEY` (strictly server-side), `OPENROUTER_ALLOWED_FREE_MODELS` (comma-separated explicit `:free` allowlist), `OPENROUTER_MODEL_FAST`, `OPENROUTER_MODEL_REASONING`, `OPENROUTER_DYNAMIC_ROUTER_ENABLED=false` *(keep `openrouter/free` disabled unless explicitly approved & verified)*, `OPENROUTER_ALLOW_TRAINING=false`. *(Paid models, paid plugins, and paid fallback are prohibited at boot.)*
- **Provisional Beta Quotas & Timeouts (Configurable):**
  - `OPENROUTER_GLOBAL_RPD_LIMIT=45` *(safety margin below OpenRouter's 50 RPD free-tier cap; reset **00:00 UTC** `[VERIFIED]`)*
  - `OPENROUTER_GLOBAL_RPM_LIMIT=15` *(safety margin below OpenRouter's 20 RPM free-tier cap `[VERIFIED]`)*
  - `BETA_MAX_USER_REQUESTS_PER_DAY=20` · `BETA_MAX_CONCURRENT_GENS_PER_USER=1` · `AI_MAX_SCHEMA_REPAIR_RETRIES=1`
  - `AI_TIMEOUT_DISCOVERY_SEC=60` · `AI_TIMEOUT_PRODUCT_DEF_SEC=120` · `AI_TIMEOUT_DOC_SEC=180` · `AI_TIMEOUT_ROADMAP_SEC=180` · `AI_TIMEOUT_PROMPT_SEC=120` · `AI_TIMEOUT_FEEDBACK_SEC=120`
  - `RATE_LIMIT_AI_PER_MIN`, `RATE_LIMIT_AUTH_PER_MIN`, `RATE_LIMIT_HMAC_SECRET`, `RATE_LIMIT_HMAC_KEY_VERSION`.
- **Observability:** `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_APP_URL`.
*(No Redis environment variables exist in MVP.)*

---

## 3. AI Architecture (Provider-Independent)

### 3.1 `AiGateway` Design `[CONFIRMED]`

```mermaid
flowchart LR
  Svc["Domain Services<br/>(Discovery, Docs, Roadmap, Prompts, Feedback)"]
  Ctx["Context Assembler<br/>(Targeted excerpts, dependency versions, token budget)"]
  Guard["Input/Output Safety<br/>(Secret redaction, data framing, Zod validation)"]
  Ver["Prompt Registry<br/>(Versioned templates in git)"]
  GW["AiGateway Interface<br/>- runStructured(task, schema, ctx)<br/>- streamMarkdown(task, ctx, signal)"]
  Adp["AI SDK Adapter<br/>(Env-selected provider — Deferred)"]

  Svc --> Ctx --> Guard --> GW
  Ver --> GW
  GW --> Adp
  Adp --> OpenAI["OpenAI API"]
  Adp --> Anthropic["Anthropic API"]
  Adp --> Gemini["Google Gemini Paid / Vertex"]
```

- **Primary Controlled-Beta Provider: OpenRouter Free Tier (`:free`) `[CONFIRMED]`:**
  - Uses **`@openrouter/ai-sdk-provider`** behind `AiGateway` (preserving Vercel AI SDK + Zod + `AI_PROVIDER=mock` for dev/CI).
  - **Strict Allowlist & Zero-Cost Guardrail:** `OPENROUTER_MODEL_FAST` and `OPENROUTER_MODEL_REASONING` must be explicitly listed in `OPENROUTER_ALLOWED_FREE_MODELS` and **end with `:free`**. The dynamic router (`openrouter/free`) is **disabled by default** (`OPENROUTER_DYNAMIC_ROUTER_ENABLED=false`) and may only be enabled after explicit approval and privacy/capability/zero-cost verification. Startup validation rejects any non-allowlisted or non-`:free` model ID. **Paid models, paid plugins, and paid fallback are prohibited**—if no eligible free model is available, fail safely (`NO_ELIGIBLE_FREE_MODEL` / `MODEL_UNAVAILABLE`).
  - **Privacy & Routing Controls `[VERIFIED]`:** OpenRouter does **not** store prompts/completions by default (in-flight CSAM screening applies platform-wide) and separates privacy settings for **free vs. paid** models. ZeroPhase enforces **non-training / data-collection-denied routing** (and `provider.zdr: true` where supported) so third-party endpoints that train on inputs are blocked.
  - **Structured Outputs `[VERIFIED]`:** OpenRouter supports `json_schema` / structured outputs + optional Response Healing on compatible models, **but not all `:free` models enforce strict schemas natively**. Filter candidates for `Structured Outputs` support during integration/benchmarking; keep Zod validation + **1 bounded repair retry** (counted against global provider RPD budget!).
  - **Candidate Free-Model Families (To Benchmark at Integration — Not Hard-Locked):** Verified `:free` variants from Gemini Flash, Llama, and Liquid families as available at integration time. Final model IDs remain `[DEFERRED]`.
  - **Global Rate-Limit Constraints `[VERIFIED]`:** OpenRouter enforces **20 RPM** and **50 RPD** (`< $10` lifetime credits), resetting daily at **00:00 UTC**. ZeroPhase sets provisional safety margins of **`15 RPM` / `45 RPD` global**, **`20 RPD` per user**, and **`1` concurrent generation per user**. Failed/blocked/retry calls **count toward the 50 RPD cap**.
- **Logical Model Routing:** Abstract calls into `FAST` (discovery round formatting, feedback triage, prompt formatting) and `REASONING` (product definition, 6 blueprint docs, roadmap generation).
- **Prompt Versioning:** Store prompts in `src/server/ai/prompts/<workflow>.v<N>.ts`; record `prompt_version`, logical tier, provider/model ID, and token counts in internal usage logs.
- **Context Window & Token Management:** Pass targeted summaries/excerpts and direct upstream dependencies rather than dumping all 6 full documents into every prompt.
- **Structured Output Validation:** Use Zod with `Output.object()`. On schema failure, run **one** bounded repair retry before returning a safe retryable error.
- **Prompt-Injection Defense in Depth:** Treat all external coding-agent outputs and error logs as **untrusted data**. XML/markdown delimiters (`<untrusted_agent_output>...</untrusted_agent_output>`) are a **secondary aid only, never a sufficient defense**. Security relies on layered controls:
  1. **Least-privilege AI execution:** AI outputs have **zero** ability to invoke tools, execute SQL, approve documents, modify ownership, or mark roadmap tasks completed/verified.
  2. **Strict schema & type enforcement:** Zod validates every structured response before persistence.
  3. **Safe rendering:** `rehype-sanitize` strips scripts/HTML/event handlers before browser render.
  4. **Sensitive-data redaction:** UI warns against pasting secrets; server runs regex redaction for obvious key patterns (`sk-...`, `AIza...`, `ghp_...`, Bearer tokens) before calling the provider.
- **Usage Tracking & Cost Controls:** Record estimated input/output tokens per generation in PostgreSQL to calibrate post-beta pricing and enforce configurable beta limits.

---

## 4. Workflow Integrity, PostgreSQL Guardrails & Generation Recovery

All invariants are enforced server-side inside PostgreSQL transactions *(exact table DDL/indexes deferred to `DATABASE.md`; endpoint contracts deferred to `API.md`)*.

### 4.1 PostgreSQL-Backed Rate Limiting & Quota Control (Replaces Redis)
- **Rate Limiting:** Store lightweight fixed-window or token-bucket counters keyed by `(scope, identifier, window_start)` in PostgreSQL (e.g., auth attempts by IP/email hash, AI triggers by `user_id`). Atomic `INSERT ... ON CONFLICT DO UPDATE` checks limits in one round-trip. Periodically prune expired windows opportunistically or via lightweight scheduled cleanup.
- **Atomic Quota Reservations:** Before initiating any AI call, execute a single DB transaction to verify `ai_generations_used + ai_generations_reserved < limit` for the active billing/beta period and atomically increment `ai_generations_reserved` (creating a reservation linked to `generation_id` and `expires_at`).
  - On **success:** convert reservation to committed `ai_generations_used` inside the same transaction that persists the generated artifact.
  - On **systemic provider failure / cancellation before commit:** release reservation back to available quota so users are not penalized for outages.
  - On **expired/abandoned reservation:** recovery sweep (triggered lazily on the user's next quota check + periodic cleanup) marks stale reservations `expired` and restores reserved quota if no output committed.

### 4.2 Resumable Generation & Failure Recovery
> **Honest Execution Boundary:** MVP uses **direct HTTP streaming with persisted checkpoints**, *not* durable background execution. If a user closes the browser tab or loses connectivity mid-stream, the **in-flight HTTP generation stops** — ZeroPhase does **not** claim generation continues detached in the background. Instead, the workflow safely **resumes from the last valid persisted checkpoint**.

1. **Independent Per-Document Persistence:** Every blueprint document (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) is validated and committed to PostgreSQL immediately upon completion.
2. **Generation Attempt Tracking:** Every AI execution creates a tracked record with: `generation_id`, `target_type` (`discovery` | `product_def` | `document` | `roadmap` | `prompt` | `feedback`), `target_key`, `status` (`running` | `completed` | `failed` | `cancelled` | `stale`), `attempt_number`, `error_code` / `error_summary` (sanitized), `dependency_versions` snapshot (versions/hashes of upstream inputs used), `started_at`, and `expires_at` lease.
3. **Checkpoint Resume:** If a sequential multi-document run fails on doc #4 (`DATABASE.md`), docs #1–#3 remain persisted and intact. Clicking **Resume** skips completed documents and retries strictly from doc #4.
4. **No Silent Overwrites of Approved Docs:** Regenerating an `approved` document (or one with manual user edits) requires an explicit confirmation flag from the user after a warning dialog (`DESIGN.md` Section 10.1); server rejects unconfirmed overwrite attempts.
5. **Idempotency & Duplicate Prevention:** Clients pass an `Idempotency-Key` header on generation requests. PostgreSQL enforces a unique active-lock constraint on `(project_id, target_key)` where `status = 'running'` and `expires_at > NOW()`, blocking double-clicks and concurrent tabs from firing duplicate paid AI calls or double-charging quota.
6. **Stale / Abandoned Attempt Recovery:** If a server restart or dropped connection leaves a `running` lock behind, once `expires_at` elapses the lock automatically becomes recoverable: the stale attempt is marked `stale`, its uncompleted reservation is released, the last valid document text stays untouched, and the user can cleanly retry.

### 4.3 Core Domain Invariants
- **Single-Owner Projects (`SEC-002`):** Every protected query/mutation scopes strictly to `owner_id = session.user.id`.
- **Explicit Scope Approval Gate (`AC-002`):** Blueprint generation blocked unless `product_definition.approved_at IS NOT NULL`.
- **Document Dependency DAG & Out-of-Sync (`AC-003`, `AC-004`):** `PRD` → `DESIGN` & `ARCHITECTURE` → `DATABASE` → `API` → `AGENTS`. Updating an upstream doc transactionally marks existing downstream descendants `out_of_sync` (clearing `approved_at`) without overwriting their Markdown.
- **6-Document Roadmap Unlock Gate (`AC-005`):** Roadmap generation requires all **6** blueprint documents in `status = 'approved'` (zero `not_generated`, `generated`, or `out_of_sync`).
- **Honest Task Progress (`FR-023`):** Completion % derives solely from user-updated task statuses; AI endpoints cannot mark tasks completed/verified.
- **Optimistic Concurrency on Manual Edits:** Markdown saves check expected `version` / `updated_at` so two open tabs cannot silently overwrite each other.

---

## 5. Security, Privacy & Reliability

- **Trust Boundaries:** Browser, external AI outputs, and user-pasted coding-agent logs are untrusted. Authorization, rate limiting, quota math, DAG rules, and provider secrets live strictly in `src/server/*`.
- **Authentication & Password Hashing `[VERIFIED]`:** **Better Auth** uses **`scrypt`** by default (native Node.js memory-hard hashing), with optional override via `emailAndPassword.password` (`hash` / `verify`) if `argon2id` is later desired. Sessions use `HttpOnly`, `Secure`, `SameSite=Lax` DB-backed cookies with CSRF origin checks, Google OAuth, and non-enumerating password recovery emails via Resend.
- **Input Validation & Safe Rendering:** Zod validation on every API boundary; `react-markdown` + `rehype-sanitize` strict allowlist (`SEC-003`) stripping raw HTML, scripts, iframes, and `javascript:` URLs.
- **Security Headers:** Strict CSP (nonce for theme pre-hydration script, no `unsafe-eval` in production), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and HTTPS/HSTS.
- **Secret Protection & Telemetry Redaction:** Provider API keys, OAuth secrets, and DB URLs never leave server runtime. Redact prompt bodies, pasted code logs, auth headers, and emails from `pino` logs and Sentry events.
- **Backup & Data Deletion:** Neon provides 6-hour history on the free tier `[VERIFIED]`; add scheduled encrypted `pg_dump` backups before scaling beyond early beta. Project/account deletion executes transactional cascading deletes (`ON DELETE CASCADE`) across all user-owned records and sessions.

---

## 6. Frontend Architecture (`DESIGN.md` Aligned)

- **Authoritative Visual Reference:** Implement `/` directly against [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp), preserving the 7-band alternating Obsidian (`#0B0B0E`) / Ivory (`#F7F5EE`) layout, 5-step workflow, `Product in Action` interactive switcher, 5-column capabilities, and final CTA — using **ZeroPhase itself** as the clearly labeled illustrative project (replacing `Auvren`).
- **Distinct Brand Assets:** Keep the **3-block Concept 090 logo mark** (`<ZeroPhaseMark />`) cleanly separated from the landing hero's **4-block architectural illustration** (`<HeroBlocksVisual />`).
- **Themes & Typography:** Default first-visit theme is **Dark Obsidian (`#0B0B0E`)** with retained Light Ivory (`#F7F5EE`) and persisted `Light`/`Dark`/`System` preference. Self-host `Inter` and `JetBrains Mono` via `next/font` (zero CLS).
- **Document & Prompt UX:** Dynamically `import()` **CodeMirror 6** only in `Edit`/`Split` mode. Keep Markdown preview lightweight. Use in-memory unsaved-edit guards (+ optional tab-scoped `sessionStorage` recovery cleared on sign-out). Clipboard copy uses `navigator.clipboard.writeText` with `aria-live="polite"` feedback.
- **Motion & Accessibility:** Pure CSS GPU-composited transitions (`transform`, `opacity`, `--ease-arch`) wrapped in `@media (prefers-reduced-motion: no-preference)`. Under `reduce`, render resting states immediately. Target WCAG 2.2 AA across `375px`, `768px`, `1024px`, and `1440px`.

---

## 7. Testing, Deployment, Cost Structure & Future Scaling

### 7.1 Testing Strategy
- **Unit (`Vitest`):** Dependency DAG, transitive `out_of_sync` logic, 6-doc roadmap unlock gate, progress math, Zod schemas, secret redaction, prompt-context trimming.
- **Integration (`Vitest` + real PostgreSQL):** Single-owner isolation, Better Auth sessions, PG rate limiting, atomic quota reservations, stale-lock recovery, idempotency, optimistic edit conflicts, cascading deletes, Drizzle migrations.
- **E2E, Cross-Browser & A11y (`Playwright` + `@axe-core/playwright`):** Chromium, Firefox, WebKit across critical journeys using deterministic `AI_PROVIDER=mock`. Scan both Dark & Light themes at `375px`, `768px`, `1024px`, and `1440px` (reduced-motion, keyboard focus, Error Summary, password paste).
- **Performance:** Lighthouse CI on `/` and representative workspace views (targets: LCP `< 2.5s`, CLS `< 0.1`, INP `< 200ms`).

### 7.2 Environments & CI/CD
- **Local Dev:** Node.js + local Postgres (or Neon dev branch) + `AI_PROVIDER=mock` default.
- **Preview / Staging:** Ephemeral PR preview + isolated Neon DB branch (free tier includes up to 10 branches `[VERIFIED]`) + mock or tightly capped AI quota.
- **Production (Free Beta):** Isolated Neon production DB, verified Resend domain, production Google OAuth callback, Sentry enabled, configured beta quotas.
- **CI/CD (GitHub Actions):** PR runs `typecheck` → `lint` → `unit` → `integration` (Postgres service) → `build` → `Playwright E2E + axe-core`. Merge to `main` applies backward-compatible migrations, deploys, and verifies `/api/health`.

### 7.3 ₹0 Controlled-Beta Hosting & Cost Separation

| Cost Category | Dev / Preview | Controlled Beta Target (`₹0`) | Deferred Paid Option (Requires Approval) |
| :--- | :--- | :--- | :--- |
| **App Hosting** | `₹0` (local) | **Render Free (`₹0/mo`)** — `512 MB RAM`, `0.1 CPU`, `*.onrender.com`, 15-min idle sleep | Render Starter (`$7/mo`), Railway Hobby (`$5/mo` min credit), Vercel Pro (`$20/mo/seat`) |
| **Neon PostgreSQL** | `₹0` (Free) | **`₹0/mo`** (1 GB, 100 CU-hrs/mo, 6-hr history) | Launch PAYG (`$0.106/CU-hr`, `$0.35/GB-mo`) |
| **OpenRouter AI** | `₹0` (`mock`) | **`₹0/mo`** (`:free` allowlist only; **20 RPM / 50 RPD** global cap) | `$10+` lifetime credit bump (`1,000 RPD`) or paid models |
| **Resend Email** | `₹0` (Free) | **`₹0/mo`** *(**Blocker:** `onboarding@resend.dev` only delivers to account owner until a custom domain is verified)* | Custom domain (`~$10–15/yr`) or Pro (`$20/mo` for 50k emails) |
| **Sentry** | `₹0` (Developer) | **`₹0/mo`** (5k errors/mo, 50 replays/mo) | Team (`$29/mo` / `$26/mo` annual) |
| **GitHub Actions** | `₹0` (Free) | **`₹0/mo`** (`$12/mo` compute ≈ 2k Linux mins) | Metered overage |
| **Domain Name** | — | **Deferred** (use `*.onrender.com` initially) | `~$10–15/yr` (also unlocks external Resend emails) |
| **Total Operating Target** | **`₹0/mo`** | **`₹0/mo`** *(subject to free-tier caps, cold starts & Resend domain constraint)* | Approved only upon scaling trigger |

### 7.4 Future Scaling Options (Explicitly Post-MVP)
- **Redis (e.g., Upstash):** Add only if measured Postgres write contention or multi-instance latency justifies offloading rate-limit buckets / ephemeral caching.
- **Durable Background Job Queue (e.g., Trigger.dev / Inngest):** Add only if users need detached multi-document generation that continues after closing the browser tab.
- **Multi-Region / Read Replicas & Paid Neon History:** Add when beta growth requires higher uptime SLA or multi-day point-in-time recovery.
- **Team Collaboration / RBAC / Direct Agent Integrations:** Out of MVP scope (`PRD.md` Section 23).

---

## 8. Key Architectural Trade-Offs

1. **Modular Monolith vs. Microservices:** Fast MVP velocity and minimal infra cost; trade-off is shared CPU/RAM until traffic justifies extracting workers.
2. **PostgreSQL Rate Limiting vs. Redis:** Zero extra service, zero Redis failure mode, and strong transactional integrity for quota math; trade-off is slightly higher DB write load (negligible at early beta scale, clean seam to introduce Redis later).
3. **Resumable HTTP Streaming vs. Durable Queue:** Zero worker/queue cost and instant streaming; trade-off is closing the browser interrupts active generation (mitigated by independent per-document persistence and checkpoint resume).
4. **Better Auth vs. Managed Auth (Clerk):** Full data ownership, zero per-MAU lock-in, native `scrypt` + Google OAuth; trade-off is self-managing migrations, OAuth verification, and Resend delivery.
5. **Deferred Hosting (Railway vs. Render):** Prevents locking into a hosting bill or platform assumption before measuring actual Next.js + CodeMirror + streaming memory/CPU footprint.

---

## 9. Deferred Implementation Decisions (Non-Blocking for `API.md` & `AGENTS.md`) `[DEFERRED]`

1. **Final OpenRouter `:free` Model IDs:** Benchmark and lock allowlisted `FAST` and `REASONING` `:free` models (filtering for `Structured Outputs` and non-training routing) during AI integration.
2. **Email Sending Domain (`[₹0 BLOCKER]`):** Decide how to handle external user password-reset/verification emails on Resend Free (existing domain vs. controlled-beta manual recovery vs. approved domain purchase).
3. **Numeric Free-Beta Quotas & Reset Cadence:** Finalize per-user caps and align with OpenRouter's global `20 RPM / 50 RPD` free-tier cap.
4. **Paid Hosting & Credit Upgrades:** Defer `Render Starter`, `Railway Hobby`, `Vercel Pro`, and OpenRouter `$10` credit bump (`1,000 RPD`) until explicitly approved.
5. **Concept 090 Production Assets:** Finalize master SVG lockup, optical favicon, app icons, and Open Graph image assets.
