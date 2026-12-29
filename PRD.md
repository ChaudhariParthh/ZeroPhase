# ZeroPhase — Product Requirements Document (PRD)

> **Document Status:** Approved v1.3 (Product Source of Truth — Google OAuth-Only MVP & Finalized Beta Policies)  
> **Brand Philosophy:** Idea → Plan → Build  
> **Repository State:** Greenfield (no existing application code, frameworks, or dependencies)

---

## Classification Legend

Every requirement, scope decision, and design note in this document is tagged to distinguish confirmed facts from recommendations and open decisions:

- **`[CONFIRMED]`** — Explicitly specified in the ZeroPhase product brief and constraints.
- **`[RECOMMENDED]`** — Proposed by Product Management / Software Architecture for MVP viability, usability, and production readiness; subject to stakeholder sign-off.
- **`[ASSUMPTION]`** — Working assumption made where details are not yet specified.
- **`[NEEDS APPROVAL]`** — Open product, business, or architectural decision requiring explicit user approval before downstream design (`DESIGN.md`, `ARCHITECTURE.md`) or implementation.

---

## 1. Product Overview and Vision

### 1.1 Product Positioning
**ZeroPhase** is an AI-powered software development planning platform. `[CONFIRMED]`

### 1.2 Core Purpose
ZeroPhase transforms raw software ideas into structured development blueprints, technical specifications, implementation roadmaps, and personalized coding prompts **before** application code is written. `[CONFIRMED]`

### 1.3 Product Vision
ZeroPhase solves the widespread problem of builders starting software development with AI coding agents without sufficient planning, clear requirements, technical architecture, or structured implementation instructions. Instead of immediately generating application code, ZeroPhase guides users to understand, define, plan, and prepare their software projects systematically—bridging the gap between a raw idea and reliable AI-assisted execution. `[CONFIRMED]`

### 1.4 Product Principles
1. **Planning before implementation** — Enforce structured discovery and specification before code generation. `[CONFIRMED]`
2. **Context-aware AI assistance** — Ground every question, document, and prompt in the user's actual project context rather than generic templates. `[CONFIRMED]`
3. **Human-in-the-loop approval** — Require explicit user approval before locking major product or architectural decisions. `[CONFIRMED]`
4. **Structured, incremental development** — Break work into logical phases, tasks, dependencies, and verifiable milestones. `[CONFIRMED]`
5. **Cross-document consistency** — Maintain alignment across all generated specifications (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`). `[CONFIRMED]`
6. **Agent-agnostic compatibility** — Support multiple AI coding environments (e.g., Codex, Google Antigravity, Cursor, Claude Code, and other assistants) without vendor lock-in. `[CONFIRMED]`
7. **Honest state representation** — Never fabricate implementation progress, test results, or verification outcomes. `[CONFIRMED]`
8. **Developer-focused craft** — Deliver a clean, high-signal, professional workspace without premature over-engineering. `[CONFIRMED]`

---

## 2. Problem Statement

AI coding agents can generate code rapidly, but their output quality degrades sharply when given vague, under-specified, or contradictory instructions. Today, builders face several recurring failure modes:

- **Premature coding ("vibe-coding" trap):** Users jump straight into prompting a coding agent with a one-sentence idea, resulting in architectural drift, missing edge cases, broken data models, and costly rewrites. `[CONFIRMED]`
- **Context fragmentation:** Requirements, design notes, database schemas, and past agent prompts live across scattered chat threads, sticky notes, and ad-hoc markdown files. `[RECOMMENDED]`
- **Generic prompting:** Users—especially non-technical founders, students, and solo builders—do not know how to structure technical specifications or write context-rich, phase-appropriate prompts for different coding agents. `[CONFIRMED]`
- **Broken feedback loops:** When a coding agent produces an error or partial implementation, users struggle to translate that output into an accurate next prompt that preserves architectural constraints. `[CONFIRMED]`

---

## 3. Value Proposition

| User Segment | Core Pain Point | ZeroPhase Value Proposition |
| :--- | :--- | :--- |
| **AI-Assisted & Independent Developers** | Spending more time fixing AI-generated spaghetti code than building. | Turns a rough concept into an interconnected spec suite, phased roadmap, and agent-ready prompts in minutes. `[CONFIRMED]` |
| **Non-Technical Founders & Product Builders** | Cannot translate a business idea into technical architecture or evaluate agent output. | Uses guided AI discovery to surface hidden decisions in plain language and produces clear blueprints any coding agent can follow. `[CONFIRMED]` |
| **Students & Aspiring Developers** | Overwhelmed by how to structure a real-world project from scratch. | Teaches structured software planning (`Idea → Plan → Build`) with experience-level-adapted explanations and step-by-step tasks. `[CONFIRMED]` |
| **Indie Hackers** | Need to ship MVPs fast without over-engineering or losing scope discipline. | Enforces explicit MVP boundaries and generates sequential, copy-paste-ready build prompts. `[CONFIRMED]` |
| **Small Software Teams** | Misaligned specs and inconsistent AI usage across contributors. | Centralizes project specs, decisions, and prompt history in one persistent workspace *(multi-user collaboration deferred post-MVP)*. `[CONFIRMED]` / `[RECOMMENDED]` |

---

## 4. Target Users and Personas

### 4.1 Target User Segments `[CONFIRMED]`
- Independent developers
- AI-assisted developers
- Non-technical founders
- Students and aspiring developers
- Indie hackers
- Product builders
- Small software teams

### 4.2 Primary Personas `[RECOMMENDED]`

1. **Alex — The AI-First Indie Hacker (Technical, Speed-Focused)**
   - **Profile:** Full-stack developer using Cursor, Claude Code, or Antigravity to ship SaaS products solo.
   - **Goal:** Lock down MVP scope, database schema, and API contracts before opening the IDE so the coding agent executes cleanly on the first pass.
   - **Key Need:** Fast requirement discovery, high-signal technical specs, and task-by-task prompts tailored to their chosen agent.

2. **Maya — The Non-Technical Founder (Low Technical Fluency, Vision-Focused)**
   - **Profile:** Domain expert building a prototype with AI coding tools; unfamiliar with schemas, auth flows, or API design.
   - **Goal:** Understand what decisions actually matter and get reliable instructions to paste into an AI coding assistant without breaking the app.
   - **Key Need:** Jargon-free clarification questions, clear trade-off explanations, and beginner-friendly prompts with error-troubleshooting support.

3. **Sam — The CS Student / Aspiring Builder (Learning-Focused)**
   - **Profile:** Building a capstone or portfolio project using Codex or Antigravity.
   - **Goal:** Learn how real software is planned (PRD → Design → Architecture → DB → API) and avoid getting stuck mid-build.
   - **Key Need:** Educational clarity in specs, explicit dependencies between tasks, and guided recovery when the coding agent hits an error.

4. **Jordan — Small Team Tech Lead (Post-MVP Primary, MVP Evaluator)**
   - **Profile:** Leads a 2–5 person product team adopting AI coding workflows.
   - **Goal:** Standardize planning artifacts (`PRD.md`, `AGENTS.md`) before delegating implementation tasks.
   - **Key Need:** Exportable, versioned markdown specs in MVP; shared team workspaces and RBAC in Post-MVP.

---

## 5. User Journeys and User Stories

### 5.1 End-to-End Core User Journey (MVP) `[CONFIRMED]` / `[RECOMMENDED]`

```
[1. Sign Up / Sign In]
        │
        ▼
[2. Create Project] ──► Enter raw idea, objectives, constraints, experience level, audience, target agent
        │
        ▼
[3. AI Requirement Discovery] ──► Answer contextual Q&A rounds to resolve ambiguities & define MVP boundaries
        │
        ▼
[4. Approve Product Definition] ──► User explicitly reviews & approves structured scope before doc generation
        │
        ▼
[5. Generate Blueprint Docs] ──► Sequential generation: PRD.md → DESIGN.md → ARCHITECTURE.md → DATABASE.md → API.md → AGENTS.md
        │                           (Review / Edit / Approve at key gates)
        ▼
[6. Review Implementation Roadmap] ──► Phases, tasks, dependencies, milestones, acceptance criteria
        │
        ▼
[7. Generate Task Prompt] ──► Copy context-aware prompt tailored to target coding agent → Paste into external agent
        │
        ▼
[8. Iterative Feedback Loop] ──► Paste agent output / errors / summary → Refine next prompt or mark task complete
```

### 5.2 Core User Stories `[CONFIRMED]` / `[RECOMMENDED]`

| Story ID | Persona | User Story | Priority |
| :--- | :--- | :--- | :--- |
| **US-01** | All Users | As a user, I want to create an account and sign in securely so my projects, specs, and prompt history persist across sessions. | P0 (MVP) |
| **US-02** | All Users | As a user, I want to describe my raw software idea along with my constraints, experience level, and target audience so the platform tailors its guidance to me. | P0 (MVP) |
| **US-03** | Non-Technical / Indie | As a user, I want the AI to ask focused clarification questions about gaps and trade-offs in my idea so I don't miss critical requirements before building. | P0 (MVP) |
| **US-04** | All Users | As a user, I want to review and explicitly approve the refined product definition and MVP boundaries before full technical specs are generated. | P0 (MVP) |
| **US-05** | All Users | As a user, I want ZeroPhase to generate interconnected blueprint documents (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) in dependency order so they stay consistent. | P0 (MVP) |
| **US-06** | All Users | As a user, I want to view, edit, copy, regenerate, and export generated documents as Markdown so I can refine details and use them in my repo. | P0 (MVP) |
| **US-07** | All Users | As a user, I want my project broken into phases, tasks, dependencies, and acceptance criteria so I know the exact build order. | P0 (MVP) |
| **US-08** | AI-Assisted Dev | As a user, I want to generate a tailored coding prompt for a specific task and coding agent (Cursor, Claude Code, Codex, Antigravity, etc.) and copy it with one click. | P0 (MVP) |
| **US-09** | All Users | As a user, I want to paste an error, summary, or output from my coding agent back into ZeroPhase to get a refined follow-up prompt or troubleshooting guidance. | P0 (MVP) |
| **US-10** | All Users | As a user, I want to track task completion status and view my decision and prompt history in one organized project workspace. | P0 (MVP) |
| **US-11** | Indie / Team | As a user, I want to see when an upstream document edit makes downstream documents potentially stale so I can regenerate or review them. | P1 (MVP) |
| **US-12** | Small Team | As a team lead, I want to invite teammates with role-based permissions to collaborate on a shared project workspace. | P2 (Post-MVP) |

---

## 6. Functional Requirements

### 6.1 Authentication & Account Management
- **FR-001 `[CONFIRMED]`:** Users shall be able to sign in and sign out of a personal ZeroPhase account using **Google OAuth** via Better Auth *(only active authentication method for initial MVP)*.
- **FR-002 `[DEFERRED]`:** Email/password registration, password recovery, email verification, and Resend transactional email integration are **deferred beyond initial MVP** to preserve the ₹0 operating-cost target (schema compatibility retained for future activation; no insecure manual account recovery).
- **FR-003 `[RECOMMENDED]`:** Users shall be able to update basic profile preferences, including default experience level and preferred coding agent(s).
- **FR-003a `[CONFIRMED]`:** During the ₹0 controlled beta, users shall be able to view their current usage against configurable limits (provisional defaults: `20` provider requests/day per user, `1` concurrent generation/user, shared global OpenRouter free-tier cap `45 RPD / 15 RPM` with safety margin) within Account Settings and quota-gated actions. *(No paid billing or subscription checkout in MVP.)*

### 6.2 Project Creation & Configuration
- **FR-004 `[CONFIRMED]`:** Authenticated users shall be able to create a new project by providing:
  - Project title
  - Raw software idea description
  - Core objectives / goals
  - Constraints (e.g., timeline, budget, technical constraints, compliance)
  - User experience level (e.g., Non-Technical, Beginner, Intermediate, Senior/Advanced)
  - Intended target audience
  - Primary target coding agent(s) (e.g., Codex, Google Antigravity, Cursor, Claude Code, Generic) `[RECOMMENDED]`
- **FR-005 `[CONFIRMED]`:** Users shall be able to view a list of their projects, open any project workspace, rename a project, and archive or delete a project (with explicit confirmation).

### 6.3 AI Requirement Discovery
- **FR-006 `[CONFIRMED]`:** Upon project creation, the system shall analyze the raw idea and generate contextual clarification questions targeting missing requirements, ambiguities, edge cases, and key product decisions.
- **FR-007 `[RECOMMENDED]`:** Clarification questions shall be presented in structured, manageable rounds (e.g., 3–6 focused questions per round) rather than overwhelming walls of text, with optional AI-suggested default answers.
- **FR-008 `[CONFIRMED]`:** Users shall be able to answer questions, skip optional questions, or request another round of discovery before locking the product definition.
- **FR-009 `[CONFIRMED]`:** The system shall synthesize the raw idea and discovery answers into a structured **Product Definition Summary** (including explicit MVP vs. Post-MVP boundaries) and require explicit user approval before generating downstream documents.

### 6.4 Blueprint Document Generation & Management
- **FR-010 `[CONFIRMED]`:** ZeroPhase shall support generating the following interconnected project documents:
  1. `PRD.md`
  2. `DESIGN.md`
  3. `ARCHITECTURE.md`
  4. `DATABASE.md`
  5. `API.md`
  6. `AGENTS.md`
- **FR-011 `[RECOMMENDED]`:** Documents shall be generated in dependency order (see Section 12), passing approved upstream summaries/documents as context to downstream generation so terminology, entities, endpoints, and scope remain consistent.
- **FR-012 `[CONFIRMED]`:** Users shall be able to review, inline-edit (Markdown), copy to clipboard, and regenerate any individual document.
- **FR-013 `[CONFIRMED]`:** Users shall be able to export individual documents as `.md` files and export the entire project blueprint (all generated documents + roadmap summary) as a `.zip` archive. `[RECOMMENDED]`
- **FR-014 `[RECOMMENDED]`:** When a user edits or regenerates an upstream document (e.g., `PRD.md`), the system shall flag dependent downstream documents (e.g., `DATABASE.md`, `API.md`) as **Potentially Out of Sync** and offer a one-click action to regenerate or check consistency.

### 6.5 Implementation Roadmap
- **FR-015 `[CONFIRMED]`:** Once **all six blueprint documents** (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) have been explicitly **approved** by the user, ZeroPhase shall unlock and generate a structured implementation roadmap organized into:
  - Development phases
  - Ordered tasks within each phase
  - Task dependencies
  - Milestones
  - Per-task acceptance criteria
- **FR-015a `[RECOMMENDED]`:** If any of the six blueprint documents is unapproved or marked `Out of Sync`, the roadmap generation gate shall clearly list the blocking document(s) and link directly to them.
- **FR-016 `[CONFIRMED]`:** Users shall be able to manually update task status (`Not Started`, `In Progress`, `Blocked`, `Completed`) and add personal notes to tasks.
- **FR-017 `[RECOMMENDED]`:** Users shall be able to edit task titles/descriptions or reorder tasks within a phase if their plan evolves.

### 6.6 Personalized Coding Prompt Generation
- **FR-018 `[CONFIRMED]`:** For any roadmap task, users shall be able to generate a context-aware, task-specific coding prompt tailored to:
  - Target coding environment (Codex, Google Antigravity, Cursor, Claude Code, or Generic AI Assistant)
  - User experience level
  - Relevant excerpts/constraints from approved blueprint documents (`PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`)
  - Task acceptance criteria and prior completed tasks
- **FR-019 `[CONFIRMED]`:** Users shall be able to copy any generated prompt to the clipboard with one click for manual pasting into their external coding agent.
- **FR-020 `[CONFIRMED]`:** All generated prompts shall be saved in a chronological **Prompt History** associated with the task and project.

### 6.7 Iterative Coding-Agent Feedback Workflow
- **FR-021 `[CONFIRMED]`:** Users shall be able to submit feedback on a task after running a prompt in their external coding agent, including:
  - Pasting coding-agent output or code summary
  - Pasting error logs or stack traces
  - Describing partial progress, blockers, or deviations
- **FR-022 `[CONFIRMED]`:** ZeroPhase shall analyze the submitted feedback against the task's acceptance criteria and project specifications to generate:
  - A diagnosis or clarification of the issue/gap
  - A refined follow-up prompt (or next-step prompt) ready to copy/paste
- **FR-023 `[CONFIRMED]`:** ZeroPhase shall **never** automatically mark a task as verified or completed based solely on prompt generation or user-pasted text without explicit user confirmation.

### 6.8 Project Decisions Log
- **FR-024 `[CONFIRMED]`:** The workspace shall maintain a structured **Decisions Log** recording key product and architectural choices made during discovery and document approval (e.g., approved MVP scope, selected patterns, deferred features).

---

## 7. Feature Prioritization

Prioritization uses MoSCoW + P0–P3 tiers to separate MVP essentials from post-MVP enhancements:

| Priority | Tier | Features | Rationale |
| :--- | :--- | :--- | :--- |
| **P0** | **Must-Have (MVP)** | Google OAuth + Email/Password Auth & Persistence; Project Creation; AI Requirement Discovery Q&A; Product Definition Approval Gate; Sequential Generation & Approval of 6 Core Docs (required to unlock Roadmap); Markdown Viewer/Editor/Copy/Export; Implementation Roadmap & Manual Progress Tracking; Personalized Prompt Generator (Copy/Paste); Iterative Feedback & Follow-up Prompting; Prompt & Decision History; Configurable Free-Beta Usage Limits & Quota Visibility. | Delivers the complete `Idea → Plan → Build` loop with no dead ends and sustainable free-beta guardrails. `[CONFIRMED]` / `[RECOMMENDED]` |
| **P1** | **Should-Have (MVP Polish)** | Downstream staleness indicators ("Out of Sync" badge on upstream edit); `.zip` bulk export of all project docs; Prompt formatting presets per coding agent; Structured onboarding/empty states; Offline & quota-exhausted messaging. | High user value and low complexity; prevents spec drift and improves usability. `[RECOMMENDED]` |
| **P2** | **Could-Have (Post-MVP)** | Document version history & diff viewer; AI-assisted targeted section editing (edit only one section instead of full regen); Project templates / starter blueprints; Team workspaces & RBAC. | Valuable for power users and teams, but adds state and UI complexity not required for initial validation. `[RECOMMENDED]` |
| **P3** | **Won't-Have in MVP (Future)** | Direct IDE/CLI/MCP integrations (Cursor, Antigravity, Claude Code, Codex); GitHub/GitLab repo sync & PR creation; Automated code/test verification; Paid billing, subscriptions & invoicing engine. | Explicitly excluded by MVP constraints (free beta with configurable limits; no direct external agent access; no premature pricing/infra lock-in). `[CONFIRMED]` |

---

## 8. Non-Functional Requirements

- **NFR-001 (Responsiveness & Latency) `[RECOMMENDED]`:** Standard UI navigation and CRUD operations (saving edits, updating task status, copying prompts) should feel instantaneous (< 500 ms perceived response). Long-running AI operations (discovery analysis, document generation, roadmap creation) must use clear progress/streaming or asynchronous status indicators so the UI never appears frozen.
- **NFR-002 (Reliability & Autosave) `[RECOMMENDED]`:** User-edited document content and discovery answers must be reliably persisted without silent data loss (e.g., explicit save feedback and unsaved-changes warnings).
- **NFR-003 (Availability & Zero-Cost Target) `[CONFIRMED]`:** Target **₹0 development and operating costs** for the initial controlled beta using free-tier services only (no automatic paid upgrades, paid AI fallback, or unapproved expenses). Because free-tier hosting and free-tier AI models include cold starts, daily caps, and variable upstream capacity, **₹0 cost is a firm constraint while high-availability SLAs (e.g., ≥ 99.5% uptime) are deferred until paid infrastructure is approved.** When free allowances are exhausted, ZeroPhase gracefully restricts AI generation while keeping existing data readable, editable, copyable, and exportable.
- **NFR-004 (Portability & Standards) `[CONFIRMED]`:** All generated documents must be valid, clean, human-readable GitHub-Flavored Markdown (GFM) with no proprietary lock-in formatting.
- **NFR-005 (Accessibility) `[CONFIRMED]`:** Web UI must target **WCAG 2.2 Level AA** standards: keyboard navigability, semantic landmarks, visible unobscured focus, ≥ 4.5:1 normal-text contrast, accessible authentication (password managers + paste + Google OAuth), reduced-motion support, and accessible form labels/error announcements.
- **NFR-006 (Browser Support) `[RECOMMENDED]`:** Support latest stable versions of Chrome, Edge, Firefox, and Safari on desktop viewports (primary developer workflow), with responsive usability on tablet/mobile viewports.
- **NFR-007 (Scalability) `[RECOMMENDED]`:** Architecture should separate web/API concerns from long-running AI generation workloads so concurrent generation requests do not block standard workspace operations.

---

## 9. Public and Authenticated Pages

### 9.1 Public Pages `[RECOMMENDED]`
1. **Landing Page (`/`):**
   - Clear value proposition ("Idea → Plan → Build"), visual walkthrough of the 3-stage workflow, supported coding agent compatibility badges (Codex, Google Antigravity, Cursor, Claude Code), and primary CTAs ("Start Planning", "Sign In").
2. **Authentication Pages (`/login`, `/signup`, `/forgot-password`):**
   - Clean, minimal sign-in, registration, and account recovery flows.
3. **Legal & Trust Pages (`/privacy`, `/terms`):**
   - Standard privacy policy and terms of service explaining how project ideas and AI prompts are handled.

### 9.2 Authenticated Pages `[RECOMMENDED]`
1. **Projects Dashboard (`/projects`):**
   - List/grid of user's projects showing project title, current stage (Discovery / Docs / Roadmap / Building), progress %, last updated timestamp, and "New Project" CTA.
2. **New Project Wizard (`/projects/new`):**
   - Structured intake form for raw idea, objectives, constraints, experience level, target audience, and preferred coding agent.
3. **Project Workspace (`/projects/:id`):**
   - Unified workspace with persistent navigation tabs/sections (see Section 10).
4. **Account Settings (`/settings`):**
   - Profile details, default experience level, default target coding agent, **free-beta usage & quota summary**, theme preference (Light / Dark / System), and account deletion/export options.

---

## 10. Project Workspace Requirements

The Project Workspace is the central hub of ZeroPhase. `[CONFIRMED]`

### 10.1 Workspace Navigation & Views `[RECOMMENDED]`
1. **Overview / Brief:** Displays the original raw idea, constraints, experience level, target audience, approved Product Definition Summary, overall progress summary, and a **Decisions Log**.
2. **Discovery:** Interactive Q&A interface for AI requirement discovery, showing completed rounds, open questions, and the "Approve Product Definition" gate.
3. **Documents:** Split or tabbed view listing the 6 blueprint documents (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) with status badges (`Not Generated`, `Generated`, `Approved`, `Out of Sync`), Markdown preview/edit toggle, copy, regenerate, and export actions.
4. **Roadmap & Build:** Phase-by-phase task tree/list with status controls, dependencies, acceptance criteria, and direct "Generate Prompt" / "Submit Agent Feedback" actions per task.
5. **Prompt History:** Chronological, filterable log of all generated coding prompts and submitted coding-agent feedback across the project.

---

## 11. AI Requirement-Discovery Workflow

```
[Raw Idea Input] ──► [AI Gap Analysis] ──► [Clarification Round (3-6 Questions)]
                                                    │
                          ┌─────────────────────────┴─────────────────────────┐
                          ▼                                                   ▼
             [User Answers / Skips]                              [Request Deeper Discovery]
                          │                                                   │
                          └─────────────────────────┬─────────────────────────┘
                                                    ▼
                                   [Draft Product Definition & MVP Scope]
                                                    │
                                                    ▼
                                    [USER APPROVAL GATE (Explicit)]
                                      ├── Edit / Request Revision
                                      └── Approve ──► Unlock Document Generation
```

### Workflow Rules `[CONFIRMED]` / `[RECOMMENDED]`
1. **Context-Driven Questioning:** Questions must specifically address ambiguities in the user's idea (e.g., user roles, core data entities, auth needs, MVP vs. nice-to-have boundaries, monetization/compliance constraints) rather than generic checklists. `[CONFIRMED]`
2. **Adaptive Language:** Question phrasing and trade-off explanations must adapt to the user's declared **experience level** (plain language for non-technical founders; architectural precision for senior developers). `[CONFIRMED]`
3. **Approval Gate:** The system must present a structured **Product Definition Summary**—explicitly listing **Confirmed Requirements**, **In-Scope MVP**, **Out-of-Scope**, and **Key Assumptions**—and require explicit user approval before generating `PRD.md` and technical specs. `[CONFIRMED]`

---

## 12. Document Generation and Dependency Workflow

### 12.1 Document Dependency Graph `[RECOMMENDED]`

```
[Approved Product Definition]
            │
            ▼
       1. PRD.md  (Product source of truth: scope, personas, FRs, NFRs, acceptance criteria)
            │
      ┌─────┴──────────────────┐
      ▼                        ▼
 2. DESIGN.md            3. ARCHITECTURE.md
 (UX flows, pages,       (System components, boundaries,
  UI states, components)  patterns, reliability, security)
      │                        │
      └─────┬──────────────────┘
            ▼
      4. DATABASE.md  (Entities, relationships, constraints, indexing strategy)
            │
            ▼
      5. API.md       (Endpoints/contracts, payloads, auth, error schemas)
            │
            ▼
      6. AGENTS.md    (Coding-agent instructions, conventions, guardrails, build order)
```

### 12.2 Generation & Consistency Rules `[CONFIRMED]` / `[RECOMMENDED]`
1. **Sequential Context Passing:** Each document is generated using the approved Product Definition plus all upstream documents it depends on, ensuring consistent entity names, feature IDs, and scope boundaries. `[CONFIRMED]` / `[RECOMMENDED]`
2. **User Review & Editability:** After generation, users can review, manually edit Markdown, or regenerate any document with optional custom instructions (e.g., "Simplify the schema" or "Add role-based permissions"). `[CONFIRMED]`
3. **Staleness Detection (MVP P1):** If an upstream document (e.g., `PRD.md` or `DATABASE.md`) is modified or regenerated, downstream documents are marked `Out of Sync` with a prompt offering to regenerate them using the updated upstream context. `[RECOMMENDED]`
4. **No Silent Overwrites:** Regenerating a document that has manual user edits must warn the user before replacing their edits. `[RECOMMENDED]`
5. **Roadmap Unlock Gate:** Implementation roadmap generation remains locked until **all six blueprint documents** (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) have explicit user approval. Editing an upstream document marks dependent docs `Out of Sync` so the user can review/re-approve before regenerating or updating the roadmap. `[CONFIRMED]`

---

## 13. Personalized Prompt Generation Workflow

### 13.1 Inputs to Prompt Generation `[CONFIRMED]`
- Selected **Task** (title, description, dependencies, acceptance criteria)
- **Target Coding Agent** (e.g., Codex, Google Antigravity, Cursor, Claude Code, Generic)
- **User Experience Level**
- **Relevant Blueprint Context** (targeted excerpts from `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`—avoiding bloated full-doc dumps where not needed) `[RECOMMENDED]`
- **Recent Task Context** (prior completed tasks and any prior feedback on the current task) `[CONFIRMED]`

### 13.2 Prompt Output Structure `[RECOMMENDED]`
Each generated prompt should be cleanly formatted for copy/paste and include:
1. **Role & Objective:** What the coding agent is implementing in this step.
2. **Context & Constraints:** Relevant architectural rules, schema/API contracts, and non-goals (so the agent does not over-build).
3. **Step-by-Step Instructions:** Concrete implementation instructions adapted for the target agent's style.
4. **Verification / Acceptance Criteria:** Exact checks the user/agent should verify before marking the task done.

### 13.3 Delivery Constraint `[CONFIRMED]`
- MVP supports **manual copy/paste only** (one-click "Copy Prompt" button). ZeroPhase does **not** assume direct API, CLI, or filesystem access to external coding agents.

---

## 14. Iterative Coding-Agent Feedback Workflow

```
[User Pastes Prompt into External Coding Agent]
                    │
                    ▼
[External Agent Produces Code / Output / Error]
                    │
                    ▼
[User Pastes Output, Error, or Summary into ZeroPhase Task]
                    │
                    ▼
[ZeroPhase Analyzes Feedback vs. Task Acceptance Criteria & Specs]
        ├── Error / Blocker ──► Diagnosis + Refined Fix Prompt (Copy/Paste)
        ├── Partial Progress ──► Gap Summary + Next-Step Prompt (Copy/Paste)
        └── Looks Complete ──► Checklist for User to Verify ──► User Manually Marks Task "Completed"
```

### Workflow Rules `[CONFIRMED]`
- Users can submit text, error logs, stack traces, or implementation summaries up to a reasonable size limit.
- ZeroPhase must **never** claim a task is verified, tested, or passing unless the user explicitly confirms they observed it passing.

---

## 15. Project Progress Tracking Requirements

- **FR-PT-01 `[CONFIRMED]`:** Progress is tracked at the **Phase** and **Task** levels based on explicit user-updated task statuses (`Not Started`, `In Progress`, `Blocked`, `Completed`).
- **FR-PT-02 `[RECOMMENDED]`:** The workspace displays:
  - Overall project completion percentage (`Completed Tasks / Total Tasks`).
  - Current active phase and next recommended task (respecting task dependencies).
  - Document readiness status (`X of 6 blueprint documents generated/approved`).
- **FR-PT-03 `[CONFIRMED]`:** All progress metrics reflect **only** recorded user updates and generated artifacts—never fabricated implementation status.

---

## 16. Roles, Permissions, and Resource Ownership

### 16.1 MVP Ownership Model `[CONFIRMED]` / `[RECOMMENDED]`
- **Single-Owner Resource Model:** In MVP, every Project, Discovery Session, Document, Roadmap, Task, Decision Log entry, and Prompt History record is strictly owned by a single authenticated `User`.
- **Authorization Rule:** Every API/data access must enforce ownership checks (`resource.ownerId == currentUser.id`). Unauthenticated requests to workspace resources must be rejected (`401`); cross-user access must be rejected (`403` / `404`).

### 16.2 Post-MVP Role Expansion `[RECOMMENDED]`
- **Team Roles (Deferred to Post-MVP):** `Owner`, `Editor`, `Viewer` roles per shared workspace.

---

## 17. Data Requirements

*Note: Per project constraints, no specific database engine or provider is selected in this PRD. The following defines logical data entities and relationships.* `[CONFIRMED]`

### 17.1 Core Logical Entities `[RECOMMENDED]`
1. **User:** `id`, `email`, `auth_provider` (`google` | `email_password`), `display_name`, `default_experience_level`, `default_coding_agent`, `theme_preference`, `created_at`, `updated_at`.
2. **BetaUsageRecord:** `id`, `user_id` (FK → User), `period_start`, `period_end`, `ai_generations_used`, `ai_generations_limit` *(configurable)*, `projects_count`, `projects_limit` *(configurable)*, `updated_at`.
3. **Project:** `id`, `owner_id` (FK → User), `title`, `raw_idea`, `objectives`, `constraints`, `experience_level`, `target_audience`, `target_coding_agent`, `stage` (`discovery` | `definition_review` | `docs` | `roadmap` | `active`), `status` (`active` | `archived`), `created_at`, `updated_at`.
4. **DiscoverySession / QuestionRound:** `id`, `project_id`, `round_number`, `questions_json`, `answers_json`, `product_definition_summary`, `approved_at`.
5. **DecisionLogEntry:** `id`, `project_id`, `category` (`scope` | `architecture` | `data` | `ux` | `other`), `title`, `decision`, `rationale`, `created_at`.
6. **ProjectDocument:** `id`, `project_id`, `doc_type` (`PRD` | `DESIGN` | `ARCHITECTURE` | `DATABASE` | `API` | `AGENTS`), `content_markdown`, `status` (`not_generated` | `generated` | `approved` | `out_of_sync`), `version`, `last_generated_at`, `last_edited_at`, `approved_at`.
7. **RoadmapPhase:** `id`, `project_id`, `order_index`, `title`, `description`, `milestone_summary`.
8. **RoadmapTask:** `id`, `phase_id`, `project_id`, `order_index`, `title`, `description`, `depends_on_task_ids`, `acceptance_criteria`, `status` (`not_started` | `in_progress` | `blocked` | `completed`), `user_notes`, `updated_at`.
9. **PromptRecord:** `id`, `task_id`, `project_id`, `target_agent`, `prompt_text`, `feedback_input`, `ai_diagnosis`, `parent_prompt_id` (for iterative follow-ups), `created_at`.

### 17.2 Data Retention & Export `[RECOMMENDED]`
- Users must be able to export all project documents in plain Markdown (`.md` / `.zip`).
- Deleting a project or account must cleanly delete or anonymize associated user-owned records in accordance with privacy requirements.

---

## 18. Potential Integrations

### 18.1 MVP Approach `[CONFIRMED]`
- **No direct external coding-agent integrations** in MVP. Compatibility with Codex, Google Antigravity, Cursor, Claude Code, and other assistants is achieved via **agent-tailored prompt formatting** and **manual copy/paste** + **Markdown export**.

### 18.2 Post-MVP Integration Candidates `[RECOMMENDED]` / `[NEEDS APPROVAL]`
- **GitHub / GitLab:** Export blueprint docs directly to a repository, read repo structure for context-aware follow-up prompts.
- **MCP (Model Context Protocol) Server:** Expose ZeroPhase specs and roadmap tasks directly to MCP-compatible coding agents.
- **IDE Extensions / CLI:** Pull tasks and push implementation summaries directly from Cursor, VS Code, or terminal agents.

---

## 19. AI Reliability and Failure Handling

Because ZeroPhase relies on generative AI for discovery, document generation, and prompting, failure modes must be handled gracefully:

1. **Provider Timeouts / Rate Limits / Outages `[RECOMMENDED]`:**
   - Return clear, actionable error messages (e.g., "AI generation timed out. Your inputs are saved—click Retry.") without losing user-entered form data or discovery answers.
2. **Malformed or Incomplete AI Output `[RECOMMENDED]`:**
   - Validate structured AI responses (e.g., discovery question lists, roadmap phases/tasks) against expected schemas before saving. Retry or fall back gracefully on parse failures.
3. **Context Window / Token Limits `[RECOMMENDED]`:**
   - Use structured summaries and targeted document excerpts rather than blindly stuffing all documents into every prompt, preventing truncation or degraded output quality.
4. **Hallucination & Fabrication Guardrails `[CONFIRMED]`:**
   - System prompts must instruct AI never to invent user-confirmed requirements, existing codebase files, or test results, and to surface uncertainties as explicit `[ASSUMPTION]` or `[NEEDS APPROVAL]` items.
5. **Partial Generation Recovery `[RECOMMENDED]`:**
   - If generating a multi-document suite fails on document #4 (`DATABASE.md`), preserve documents #1–#3 and allow the user to retry from document #4 without restarting from scratch.

---

## 20. Loading, Empty, Success, and Error States

Every primary workspace view must explicitly handle all four UI states `[RECOMMENDED]`:

| View | Loading State | Empty State | Success State | Error State |
| :--- | :--- | :--- | :--- | :--- |
| **Projects Dashboard** | Skeleton cards for project list. | Clear welcome card + "Create Your First Project" CTA explaining `Idea → Plan → Build`. | Project cards with stage, progress %, and quick open. | Non-blocking banner with "Retry loading projects". |
| **AI Discovery** | Step-by-step progress indicator ("Analyzing your idea for gaps..."). | Prompt to start discovery if not yet initiated. | Structured question cards + "Approve Product Definition" summary view. | Preserve user's typed answers locally/in draft; show "Retry AI analysis" button. |
| **Documents** | Per-document generation spinner/streaming preview with cancel/retry option. | Explain dependency order + "Generate [Doc]" CTA (or disable with tooltip if upstream doc not ready). | Rendered Markdown preview + Edit, Copy, Export, Regenerate controls. | Show error banner on failed generation without erasing any existing saved version. |
| **Roadmap & Tasks** | Phase/task skeleton list. | "Approve your blueprint documents to generate your implementation roadmap." | Expandable phases, status toggles, acceptance criteria, and "Generate Prompt" button. | Inline error alert if status update or roadmap generation fails, with retry. |
| **Prompt & Feedback** | "Crafting tailored prompt for [Agent]..." indicator. | "Select a task and target coding agent to generate your first build prompt." | Formatted prompt block with one-click Copy + "Copied!" toast + feedback input box. | Preserve pasted feedback text; show retry option if refinement fails. |

*Cross-cutting states across all AI-enabled views:* Offline connectivity banners (preserving unsaved local drafts) and beta **quota-exhausted** notices (clearly displaying usage vs. limit and reset timing, without blocking access to existing documents or copy/export). `[CONFIRMED]` / `[RECOMMENDED]`

---

## 21. Security and Privacy Requirements

- **SEC-001 (Transport & Storage Encryption) `[RECOMMENDED]`:** Enforce HTTPS/TLS for all client-server traffic and encryption at rest for stored user data and project documents.
- **SEC-002 (Strict Resource Isolation) `[CONFIRMED]`:** Enforce server-side authorization on every project, document, task, and prompt endpoint so users can only access their own resources.
- **SEC-003 (Input Sanitization & XSS Prevention) `[CONFIRMED]`:** Sanitize all user-authored and AI-generated Markdown before rendering in the browser to prevent XSS attacks.
- **SEC-004 (Prompt Injection Resilience) `[RECOMMENDED]`:** Treat user-pasted coding-agent outputs and error logs as untrusted data within AI prompts (clear delimiter separation) to reduce prompt-injection risk.
- **SEC-005 (Secret & Credential Hygiene) `[CONFIRMED]`:** Never expose AI provider API keys or internal service credentials to the client browser. Warn users not to paste production secrets/API keys into feedback boxes. `[RECOMMENDED]`
- **SEC-006 (Data Privacy & AI Training Policy) `[NEEDS APPROVAL]`:** AI integration must be **provider-independent** (`[CONFIRMED]`). Once a provider is selected, clearly disclose in Privacy Policy whether third-party AI providers retain or train on project ideas/prompts, and prefer zero-data-retention / non-training API configurations where available. `[RECOMMENDED]`

---

## 22. MVP Scope

The MVP is strictly scoped to deliver the complete **Idea → Plan → Build** loop for individual builders using manual copy/paste `[CONFIRMED]` / `[RECOMMENDED]`:

1. **User Authentication & Persistence:** Google OAuth + email/password sign up/sign in, sign out, password recovery (for email/password accounts), single-owner project persistence, and user profile preferences.
2. **Free-Beta Usage Limits & Quota Visibility:** Configurable per-user usage limits (projects, AI generations) with transparent usage indicators in Settings and quota-gated actions. *(No paid billing engine in MVP.)*
3. **Project Management:** Create, list, open, rename, archive/delete projects.
4. **Project Intake:** Capture raw idea, objectives, constraints, experience level, target audience, and target coding agent.
5. **AI Requirement Discovery:** Multi-round contextual Q&A + explicit user approval of Product Definition & MVP boundaries.
6. **Blueprint Document Suite:** Sequential generation of `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, and `AGENTS.md` with Markdown view/edit, copy, regenerate, `.md`/`.zip` export, upstream staleness indicators, and **all-six-document approval required** to unlock the Implementation Roadmap.
7. **Implementation Roadmap:** Phased tasks with dependencies, milestones, acceptance criteria, and manual status tracking (`Not Started`, `In Progress`, `Blocked`, `Completed`).
8. **Personalized Prompt Generator:** Context-aware, agent-tailored prompt generation per task + one-click clipboard copy + Prompt History.
9. **Iterative Agent Feedback Loop:** Paste external coding-agent output/errors/summaries to get AI diagnosis and refined follow-up prompts.
10. **Decisions Log:** Track key product and architectural decisions per project.

---

## 23. Explicit Out-of-Scope Features (Deferred Beyond MVP)

The following are **explicitly excluded from MVP** to prevent over-engineering `[CONFIRMED]` / `[RECOMMENDED]`:

1. **Direct External Coding-Agent Integrations:** No direct API, IDE extension, CLI, or MCP connection to Cursor, Claude Code, Codex, Antigravity, or other agents.
2. **Git / Repository Sync:** No GitHub/GitLab OAuth, repo scanning, automatic commits, or pull request creation.
3. **Team Collaboration & RBAC:** No multi-user workspaces, member invitations, comments, or role-based access control.
4. **Automated Code Verification:** No running tests, linters, or builds against user codebases.
5. **Automatic Cross-Doc Diff-Patching:** No silent/automatic rewriting of downstream documents on minor user edits (replaced in MVP by explicit `Out of Sync` flags + user-triggered regeneration).
6. **Paid Billing & Subscription Engine:** Deferred beyond MVP; MVP launches as a **free beta with configurable usage limits**.
7. **Custom Organization Templates & Marketplace:** No user-created reusable document/prompt template marketplace.

---

## 24. Measurable Success Criteria

*Note: All numeric targets below are **provisional until beta validation** (`[RECOMMENDED]` / `[NEEDS APPROVAL]`) since no baseline product metrics exist yet.*

| Metric | Definition | Proposed Target (90 Days Post-Launch) |
| :--- | :--- | :--- |
| **Discovery-to-Approval Rate** | % of created projects that complete AI discovery and approve a Product Definition. | ≥ 65% `[RECOMMENDED]` |
| **Blueprint Completion Rate** | % of approved projects that generate all 6 core blueprint documents. | ≥ 55% `[RECOMMENDED]` |
| **Build Activation Rate** | % of projects with a roadmap that generate and copy at least 3 task prompts. | ≥ 45% `[RECOMMENDED]` |
| **Feedback Loop Usage** | % of active building users who use the iterative feedback flow at least once. | ≥ 30% `[RECOMMENDED]` |
| **AI Generation Reliability** | % of AI generation requests completing cleanly without unhandled failures. | ≥ 98% `[RECOMMENDED]` |
| **User Satisfaction (Qualitative)** | Post-planning user rating on blueprint clarity and prompt usefulness. | ≥ 4.2 / 5.0 `[RECOMMENDED]` |

---

## 25. Feature Acceptance Criteria

- **AC-001 (Project Creation & Persistence):** Given an authenticated user, when they submit a new project with a title, raw idea, experience level, and target coding agent, then the project is persisted, appears in their Projects Dashboard, and survives page reload/re-login.
- **AC-002 (Requirement Discovery & Approval Gate):** Given a newly created project, when AI discovery runs, then the user receives contextual clarification questions; and blueprint document generation remains locked until the user explicitly approves the synthesized Product Definition Summary.
- **AC-003 (Sequential Document Generation):** Given an approved Product Definition, when the user generates blueprint documents, then `PRD.md` is generated first, downstream documents (`DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) incorporate upstream context, and all 6 can be viewed, edited, copied, and exported as valid Markdown.
- **AC-004 (Staleness Warning):** Given generated downstream documents, when the user edits and saves `PRD.md`, then dependent documents display an `Out of Sync` indicator without automatically overwriting the user's existing downstream edits.
- **AC-005 (Roadmap Unlock & Manual Progress):** Given fewer than all six blueprint documents approved, when the user attempts to generate the roadmap, then the action remains locked and lists the unapproved/out-of-sync documents. Once **all six** blueprint documents (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) are explicitly approved, generating the roadmap displays phases, ordered tasks, dependencies, milestones, and acceptance criteria, and changing a task's status updates the project progress indicator accurately.
- **AC-006 (Personalized Prompt Copy/Paste):** Given a roadmap task, when the user selects a target coding agent (e.g., Cursor, Claude Code, Codex, Google Antigravity) and clicks "Generate Prompt", then a context-aware prompt is produced, saved to Prompt History, and copied cleanly to the clipboard via one click.
- **AC-007 (Iterative Feedback):** Given a task with a generated prompt, when the user pastes an error log or agent output and requests refinement, then ZeroPhase returns a contextual diagnosis and a refined follow-up prompt without falsely marking the task as completed.
- **AC-008 (Resource Isolation):** Given User A and User B, when User B attempts to access User A's project, document, or prompt ID directly, then the system denies access.

---

## 26. Risks and Dependencies

### 26.1 Key Risks
1. **Cross-Document Drift:** As users manually edit one document, other documents may become inconsistent. *Mitigation:* Dependency-ordered generation + `Out of Sync` badges + user-triggered regeneration. `[RECOMMENDED]`
2. **AI Context Bloat / Cost Spikes:** Passing all 6 full documents into every prompt generation call increases latency, cost, and context dilution. *Mitigation:* Extract targeted summaries and task-relevant sections per prompt. `[RECOMMENDED]`
3. **Generic or Over-Engineered AI Outputs:** AI may suggest overly complex architectures for simple ideas. *Mitigation:* Enforce MVP boundaries, experience-level calibration, and `AGENTS.md` / `PRD.md` anti-over-engineering instructions. `[CONFIRMED]`
4. **AI Provider Downtime or Rate Limits:** External LLM outages block core value. *Mitigation:* Graceful error states, retry without data loss, and provider-agnostic AI abstraction layer in architecture. `[RECOMMENDED]`

### 26.2 Key Dependencies
- **AI Architecture:** Provider-independent AI abstraction layer; specific AI/LLM provider selection is **deferred** (`[NEEDS APPROVAL]`).
- **Technology Stack & Hosting:** Frontend, backend, database, authentication, and hosting choices will be **evaluated during `ARCHITECTURE.md`** (`[NEEDS APPROVAL]`).
- **Beta Quota Configuration:** Exact numeric free-beta limits (projects, AI generations per period) to be finalized before public beta launch (`[NEEDS APPROVAL]`).

---

## 27. Assumptions and Unresolved Product Decisions

### 27.1 Approved Decisions `[CONFIRMED]`
The following product decisions have been explicitly approved and govern `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, and `API.md`:

1. **Authentication:** **Google OAuth only** via Better Auth for initial MVP (email/password, password recovery, email verification, and Resend deferred; compatibility preserved in schema).
2. **Account Deletion & Export:** Explicit confirmation + fresh Google OAuth session (`freshAge`) required for account deletion; secure account data export included in MVP.
3. **Monetization & Cost Target:** **₹0 controlled beta** using free-tier services only with configurable provisional quotas (`45 RPD / 15 RPM` global provider budget, `20 RPD` per user, `1` concurrent generation/user, `1` repair retry).
4. **AI Architecture:** Provider-independent `AiGateway` with **OpenRouter `:free` allowlisted models only** (`openrouter/free` dynamic router **disabled** unless explicitly approved). Paid models, paid plugins, paid fallback, and automatic upgrades prohibited.
5. **Decision History:** System-generated approval decisions are immutable while the project exists; manual decisions are deletable; historical approvals are superseded by new decisions.
6. **Technology Stack & Hosting:** Next.js modular monolith, Neon Postgres, Drizzle, Better Auth, Tailwind/Radix, Phosphor Icons, CodeMirror 6, Vercel AI SDK; **Render Free** as initial hosting candidate.
7. **Roadmap Unlock Gate:** **All six** blueprint documents (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `AGENTS.md`) must be explicitly approved and synchronized before unlocking roadmap generation.
8. **Success Metrics & MVP Boundaries:** Provisional metrics pending beta validation; single-owner projects and manual coding-agent copy/paste workflows remain firm MVP requirements.

### 27.2 Important Assumptions `[ASSUMPTION]`
1. **English-First UI & Specs:** Initial UI and generated documentation/prompts will be in English unless otherwise requested.
2. **Web Application Form Factor:** ZeroPhase will be delivered primarily as a desktop-first responsive web SaaS application (with full responsive support down to 375px mobile).
3. **User-Provided Coding Execution:** Users have access to their own external coding environment (e.g., Cursor, Claude Code, Codex, Google Antigravity) and will manually copy/paste prompts and outputs.
4. **User-Reported Progress:** All task completion metrics reflect explicit user status updates and are clearly distinguished from independently verified results.

### 27.3 Remaining Open Decisions Requiring Stakeholder Approval `[NEEDS APPROVAL]`
1. **Final OpenRouter `:free` Model IDs:** Benchmark and lock explicit allowlisted `FAST`/`REASONING` `:free` models (filtering for `Structured Outputs` and non-training routing) during AI integration.
2. **When to Activate Email/Password + Resend:** Trigger to verify a custom domain and enable email/password registration/recovery post-MVP.
3. **When to Exit ₹0 Tier:** Trigger to approve custom domain, always-on hosting, or OpenRouter `$10` credit bump (`1,000 RPD`).
4. **Post-Beta Pricing Model & KPI Calibration:** Finalizing pricing tiers and numeric KPI targets after collecting controlled-beta baseline data.

