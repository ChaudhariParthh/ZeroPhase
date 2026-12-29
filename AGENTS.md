# ZeroPhase — Coding Agent Instructions (`AGENTS.md`)

> **Document Status:** Approved v1.0 (Authoritative Coding-Agent Instructions)  
> **Brand Philosophy:** Idea → Plan → Build  
> **Operating Target:** ₹0 controlled beta (free-tier services only)  
> **Scope:** Authoritative engineering guardrails for all AI coding agents working in this repository.

---

## 1. Source of Truth & Execution Discipline

Read the relevant approved document(s) before designing or editing code. **Reference them—do not duplicate or contradict them:**

| Document | Status | Governs |
| :--- | :--- | :--- |
| [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) | Approved v1.3 | Product scope, personas, FRs/NFRs, MVP boundaries, approval gates |
| [DESIGN.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DESIGN.md) | Approved v1.2 | Visual identity, Concept 090, Light/Dark tokens, UX flows, states, WCAG 2.2 AA |
| [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp) | Authoritative | Landing page `/` composition, Obsidian/Ivory cadence, 4-block hero |
| [ARCHITECTURE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/ARCHITECTURE.md) | Approved v1.2 | Modular monolith, approved stack, `AiGateway`, OpenRouter Free, Render Free |
| [DATABASE.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/DATABASE.md) | Approved v1.2 | 23-table PostgreSQL 15+ schema, Drizzle, triggers, fencing, quotas |
| [API.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/API.md) | Approved v1.0 | 45 active MVP endpoints, SSE protocol, errors, timeouts, payload limits |

### Execution Rules
1. **Inspect before editing.** Read existing files and directory structure before proposing or applying changes.
2. **Scoped implementation only.** Implement strictly the explicitly requested task or approved phase. Stop at the task boundary.
3. **Surface contradictions first.** If a request conflicts with any approved document above, stop and report the conflict before writing code.
4. **No silent changes.** Never alter approved requirements, architecture, schema, API contracts, design tokens, or technology choices without explicit user approval.
5. **Ask before expanding scope.** Do not add unrequested features, speculative abstractions, BYOK, Redis, microservices, paid services, or background job queues.
6. **Preserve unrelated files.** Do not modify reference images, approved docs, installed skills (`.agents/`), or unrelated code unless explicitly instructed.
7. **Minimal dependencies.** Add packages only when required by the approved stack or task; verify compatibility with Next.js App Router, React, TypeScript strict mode, and Node.js runtime before installing.

---

## 2. Engineering Standards

- **Stack:** Next.js (App Router) + React + TypeScript (`strict: true`) modular monolith. No separate Python backend or extra microservices.
- **Repository Boundaries** (see `ARCHITECTURE.md` §2.2):
  - `src/app/*` — routing, layouts, Route Handlers (`export const runtime = "nodejs"` for DB/auth/AI/export routes; `await params` async `Promise<...>` per Next.js 15+).
  - `src/components/*` — reusable UI (`brand/`, `ui/`, `workspace/`, `documents/`, `prompts/`).
  - `src/server/*` — **strictly server-only** (`import "server-only"`): `auth/`, `db/`, `ai/`, `services/`, `observability/`, `env.ts`. Never import into Client Components.
  - `src/shared/*` — isomorphic Zod schemas, DAG constants, status enums, pure utils.
  - `src/styles/*` — 3-layer CSS tokens (`Primitive → Semantic → Component`) + Tailwind CSS.
- **Server / Client Boundaries:** Default to **Server Components**. Add `"use client"` only on interactive leaf components. Server Components call `src/server/services/*` directly—**never** make internal HTTP `fetch("/api/v1/...")` calls to self.
- **Type Safety & Validation:** No untyped `any` leaks. Validate all external inputs, env vars (`src/server/env.ts`), and structured AI outputs with **Zod** (`.strict()` on API request bodies to block mass assignment).
- **UI Primitives & Icons:** Use **Tailwind CSS + Radix UI primitives + `@phosphor-icons/react`** (`regular` weight, `1.5px` outline). Do not install competing icon sets or UI kits.
- **Error Handling & Logging:** Return standardized `{ error: { code, message, details?, requestId } }` envelopes (`API.md` §1.3) with `X-Request-Id`. Log structured JSON via `pino` and capture errors in Sentry. Never leak stack traces, SQL errors, provider keys, raw prompts, or pasted code logs.
- **Performance & Render Free (`512 MB RAM`, `0.1 CPU`):** Keep bundles lean. Lazy-load **CodeMirror 6** only in `Edit`/`Split` mode. Use streaming/chunked `fflate` ZIP construction for exports. Keep `pg.Pool` conservative (`max: 5–10`). Self-host `Inter` and `JetBrains Mono` via `next/font`. Prefer the simplest reliable implementation.

---

## 3. Design & UI Standards

- **Visual Direction:** Architectural editorial minimalism × precision developer tooling (`DESIGN.md`). Preserve **Obsidian `#0B0B0E`**, **Ivory `#F7F5EE`**, **Champagne `#D4B074`** (paired with accessible Deep Bronze `#7A5D2B` on Ivory), **Amber `#C2410C`** (paired with Warm Amber `#E07A47` on Obsidian), and **Slate `#475569`**.
- **Landing Page Authority:** Match [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp) closely (7-band alternating Obsidian/Ivory layout, 4-block hero visual). Use **ZeroPhase itself** as the clearly labeled illustrative project—never `Auvren`.
- **Distinct Brand Assets:** Keep the **3-block Concept 090 logo mark** (`<ZeroPhaseMark />`) separate from the **4-block landing hero illustration** (`<HeroBlocksVisual />`). Do not invent missing production asset paths.
- **Anti-AI-Slop Rules:** Reject glassmorphism, frosted-glass blurs, purple/blue AI gradients, sparkles, emoji icons, excessive rounded cards/nested borders, generic bento grids, heavy shadows, distracting looping animations, and fabricated testimonials/metrics.
- **Skill Usage:** Use `.agents/skills/ui-ux-pro-max/` (and companion skills when relevant) for targeted UX/a11y checks—treat outputs as advisory only; never override `DESIGN.md`.
- **Themes, A11y & States:** Default first-visit theme is **Dark Obsidian**; retain **Light Ivory** and persist `Light`/`Dark`/`System`. Target **WCAG 2.2 AA** across `375px`, `768px`, `1024px`, and `1440px` (≥ 4.5:1 text, ≥ 3:1 control/focus contrast, visible unobscured focus, keyboard tab/dialog handling, focusable Error Summary on failed forms, `prefers-reduced-motion: reduce` static fallbacks).
- **Honest UI States:** Implement loading (including Render Free cold-start wake-up), empty, success, error, offline, per-user/global quota-exhausted, and no-free-model-available states. Label task completions **`Done (Self-Reported)`**—never `"Verified"` or `"Tests Passing"`. Never present mock data as real production data.

---

## 4. Database & API Standards

- **Schema & Contracts:** Follow the approved **23-table** PostgreSQL 15+ schema (`DATABASE.md`) and **45 active MVP logical endpoints** (`API.md`). Do not add tables or duplicate Better Auth routes.
- **Drizzle & Neon:** Use **`drizzle-orm/node-postgres` + `pg.Pool`** (do **not** use `neon-http` for transactional writes). Use pooled `DATABASE_URL` at runtime and direct `DATABASE_URL_UNPOOLED` for `drizzle-kit migrate`, seeding, and `pg_dump`. Review every generated SQL migration manually before committing (triggers, partial unique indexes, composite FKs, PG 15+ `ON DELETE SET NULL (col)`).
- **Authorization:** PostgreSQL RLS is deferred for MVP. **Every** protected read, write, export, and generation must go through centralized `requireSession()` + `requireProjectOwner()` (`projects.owner_id = session.user.id`), returning `404` for missing or foreign IDs. Composite FKs protect integrity—they never replace authorization.
- **Immutability & Lifecycle:**
  - `document_versions` is immutable via `BEFORE UPDATE` trigger (only set-once `approved_at` and `generation_attempt_id → NULL` allowed). Content changes always insert a new version.
  - System-generated `decision_log_entries` (`scope_approval`, `document_approval`) are immutable while the project exists (`409` on delete); `manual` entries are deletable.
  - Preserve approval gates: approved `product_definitions` unlocks `PRD.md`; upstream docs unlock downstream docs; upstream edits flip transitive descendants and active roadmaps to `out_of_sync` **without overwriting content**; **all 6 current doc versions approved and dependency-matched** unlock roadmap generation.
  - Never silently overwrite approved or manually edited documents without explicit confirmation (`confirmOverwrite`).
- **Concurrency, Fencing & Quotas:** Use interactive DB transactions for:
  - `generation_attempts` active locks (`WHERE status = 'running'`), monotonic `fencing_token`, lease renewal, stale-lease sweep, and fenced commit (verify ownership, token, active lease, and upstream dependency snapshot before publishing).
  - `idempotency_key` + `request_fingerprint` (`409 IDEMPOTENCY_KEY_REUSED` on mismatched params).
  - Atomic `quota_reservations` settlement (`used` / `reserved`) via `SELECT ... FOR UPDATE`.
  - Optimistic concurrency (`expectedLockVersion` → `409 VERSION_CONFLICT`).
  - Reconcile lost SSE completions via `GET /api/v1/generations/:generationId`—persisted DB state is always authoritative.

---

## 5. Authentication & Security

- **Active Auth:** **Google OAuth via Better Auth** is the **only** active MVP authentication method. Keep email/password, password recovery, email verification, and **Resend** deferred (schema fields `accounts.password` and `verifications` stay dormant). Never implement insecure manual account recovery.
- **OAuth & Sessions:** Preserve Better Auth CSRF/state/PKCE protections and legitimate callback redirects (`/api/auth/callback/google` uses a generous `auth_oauth_cb` rate limit). Use `HttpOnly`, `Secure`, `SameSite=Lax` DB sessions. Enforce `session.freshAge` + explicit confirmation for `POST /api/auth/delete-user`.
- **Auth Rate Limiting:** Because `advanced.ipAddress.disableIpTracking: true` is enabled (`DATABASE.md` §6), the `/api/auth/[...all]` wrapper **must** enforce PostgreSQL **HMAC-SHA-256** (`RATE_LIMIT_HMAC_SECRET` + `key_version`) rate limits. Minimize `sessions.user_agent` via `databaseHooks.session.create.before`.
- **CSRF & Size Limits:** Enforce manual `Origin`/`Referer` checks on all state-changing `/api/v1/*` and `/api/auth/*` handlers (`403 INVALID_ORIGIN`). Enforce UTF-8 byte limits pre-Zod: **100 KB** JSON, **300 KB** Markdown edit, **50 KB** agent feedback (`413 REQUEST_TOO_LARGE`).
- **Secrets & Privacy:** Keep all credentials (`OPENROUTER_API_KEY`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `DATABASE_URL*`, `RATE_LIMIT_HMAC_SECRET`) strictly server-side. Never commit `.env` files, keys, or tokens. Maintain `.env.example` with placeholders only. Do not store sensitive project content in persistent `localStorage` (non-sensitive UI prefs only; optional tab-scoped `sessionStorage` drafts cleared on sign-out).
- **Untrusted Content:** Sanitize rendered Markdown (`rehype-sanitize`), sanitize ZIP entry paths (`X-Content-Type-Options: nosniff` on downloads), redact obvious secret patterns before forwarding feedback to `AiGateway`, and treat pasted agent output as untrusted data (delimiters alone are not sufficient prompt-injection defense; AI cannot invoke tools, approve docs, or mark tasks completed).

---

## 6. Strict Zero-Cost & AI Rules

- **₹0 Operating Target:** Controlled beta runs strictly on free-tier services (**Render Free**, **Neon Free**, **OpenRouter Free**, **Sentry Free**, **GitHub Actions Free**, `*.onrender.com`). Never provision paid services, trigger automatic upgrades, or introduce expenses without explicit user approval.
- **OpenRouter via `AiGateway`:** Use **`@openrouter/ai-sdk-provider`** behind `src/server/ai/` (`AiGateway`) with Vercel AI SDK + Zod. Keep `AI_PROVIDER=mock` as the default for local dev and automated CI/E2E tests.
- **Free-Only Guardrails:**
  - Allow only explicitly allowlisted **`:free`** model IDs (`OPENROUTER_ALLOWED_FREE_MODELS`).
  - Keep **`openrouter/free` dynamic routing DISABLED** (`OPENROUTER_DYNAMIC_ROUTER_ENABLED=false`) unless explicitly approved and verified.
  - Prohibit paid models, paid plugins, and paid fallback. Fail safely (`503 NO_ELIGIBLE_FREE_MODEL` / `MODEL_UNAVAILABLE`) if no eligible free model is available.
  - Enforce non-training / data-collection-denied routing (and `provider.zdr: true` where supported).
- **Configurable Provisional Quotas & Timeouts:**
  - Global provider budget: **`45 RPD`** (safety margin below OpenRouter's `50 RPD`, reset **00:00 UTC**) / **`15 RPM`** (below `20 RPM`).
  - Per-user budget: **`20 RPD`** · **`1` concurrent generation/user** · **`1` schema-repair retry**.
  - **Every** outbound provider attempt (initial, retry, schema-repair, failed) increments `rate_limit_buckets` (`openrouter_global_rpm`, `openrouter_global_rpd`, `openrouter_user_rpd`) **before** dispatch and is **not refunded** on upstream failure. Per-user `quota_reservations` release separately on systemic failure.
  - Provisional op timeouts: Discovery `60s`, Product Definition `120s`, Blueprint Doc `180s`, Roadmap `180s`, Prompt `120s`, Feedback `120s`. SSE heartbeat every `15s`.
  - When quotas are exhausted, keep existing documents readable, editable, copyable, and exportable.
- **No Unapproved Real AI Spend:** Never run live OpenRouter requests during automated tests without explicit authorization.

---

## 7. Testing & Verification

Run checks proportional to each implemented task before reporting completion:

- **Static & Build:** TypeScript check (`tsc --noEmit`), lint, and production Next.js build.
- **Unit (`Vitest`):** Zod schemas, DAG `out_of_sync` propagation, roadmap 6-doc gate, progress math, secret redaction, payload limits, mock AI adapter.
- **Integration (`Vitest` + real PostgreSQL 15+):** Fresh migrations, `document_versions` immutability trigger, composite cross-project FK rejection, cross-user isolation (`User A` vs `User B` → `404`), concurrent `generation_attempts` locks & stale `fencing_token` rejection, `idempotency_key` fingerprint conflicts, atomic quota reservations, global `45/15` provider budget enforcement, HMAC rate-limit rotation, cascading project/account deletes.
- **E2E, A11y & Responsive (`Playwright` + `@axe-core/playwright`):** Critical journeys with `AI_PROVIDER=mock` across Chromium/Firefox/WebKit; Dark & Light themes at **`375px`**, **`768px`**, **`1024px`**, and **`1440px`**; reduced-motion, keyboard focus, Error Summary focus, lost-SSE reconciliation, and quota-exhausted states.
- **Deployment Readiness:** Verify memory/bundle behavior stays compatible with Render Free (`512 MB RAM`, `0.1 CPU`).

**Honesty Rule:** Never fabricate test results, claim unexecuted commands passed, or mark externally executed coding work as independently verified.

---

## 8. Git & Documentation Discipline

- Keep changes minimal, cohesive, and strictly scoped to the task.
- Never overwrite unrelated user edits.
- Never `git commit`, `git push`, deploy, reset, or run destructive Git commands without explicit user authorization.
- Keep `.gitignore` covering `.env*` (except `.env.example`), build outputs, test artifacts, and temporary files.
- Keep `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, and `API.md` synchronized when approved changes occur, and explicitly log blockers or unresolved decisions.

---

## 9. Coding-Agent Reporting Contract

End every implementation task with a concise report covering:

1. **What was implemented**
2. **Files created or modified**
3. **Tests and checks actually executed** (exact commands)
4. **Results and known limitations** (failures, skipped checks, caveats)
5. **Manual setup required** (env vars, OAuth config, DB steps—never secrets)
6. **Remaining blockers** (or "None")

Stop at the requested task boundary and await the next instruction.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
