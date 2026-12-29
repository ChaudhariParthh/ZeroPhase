# ZeroPhase — Design System & UX Specification (`DESIGN.md`)

> **Document Status:** Approved v1.2 (Visual & UX Source of Truth — Google OAuth-Only MVP Alignment)  
> **Product Source of Truth:** [PRD.md](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/PRD.md) (Approved v1.3)  
> **Brand Philosophy:** Idea → Plan → Build  
> **Visual Direction:** Architectural Editorial Minimalism × Precision Developer Tooling  
> **Implementation Status:** Specification only — no application code, assets, frameworks, or dependencies have been created or installed.

---

## 1. Design Philosophy & Rationale

ZeroPhase transforms ambiguous software ideas into rigorous specifications, phased roadmaps, and agent-ready prompts before a single line of application code is written. Its interface must embody the discipline it teaches.

### 1.1 Core Design Principles
1. **Architecture over Decoration** — Structure is communicated through Swiss grid alignment, crisp `1px` hairline dividers, typographic scale, and intentional negative space rather than shadows, gradients, or floating cards.
2. **Editorial Clarity Meets Tooling Precision** — Long-form planning documents (`PRD.md`, `ARCHITECTURE.md`) read with the calm focus of a technical monograph; operational views (Roadmap, Prompt History, Status) operate with the crisp density of a developer console.
3. **Structured Progression (`Idea → Plan → Build`)** — Every screen visually reinforces where the user is in the planning lifecycle, what gate is currently active, and what single next action moves the project forward.
4. **Honest Visual Semantics** — Because ZeroPhase MVP relies on manual copy/paste execution and user-reported status, the UI never implies automated verification. "User-Reported Complete" and "Independently Verified" are semantically and visually distinct.
5. **Restraint Over Novelty** — One unmistakable brand gesture (Concept 090's three ascending architectural blocks) paired with quiet, high-contrast surfaces keeps attention on the user's software blueprint.

### 1.2 Conceptual References (Principles, Not Templates)
- **Linear:** Keyboard-first discipline, hairline-separated list rows, low-glare dark surfaces, compact status iconography.
- **Vercel:** High-contrast monochrome authority, crisp geometric spacing, technical typography.
- **Raycast:** Precision command/action clarity, sharp focus indicators, immediate state feedback.
- **Swiss Editorial Design:** Asymmetric grids, generous margins, strong typographic hierarchy, rule-based organization.

### 1.3 Anti-AI-Slop Standards (Explicitly Rejected)
| Rejected Pattern | Why It Fails ZeroPhase | ZeroPhase Alternative |
| :--- | :--- | :--- |
| Glassmorphism & frosted-glass blurs | Reduces contrast on text-heavy specs and feels trendy/ephemeral. | Solid, opaque architectural surfaces separated by `1px` hairline rules. |
| Purple / blue "AI glow" gradients | Signals generic AI wrapper templates rather than serious engineering tools. | Obsidian `#0B0B0E`, Ivory `#F7F5EE`, and restrained Champagne `#D4B074` accents. |
| Excessive rounded cards & nested boxes | Wastes horizontal width and obscures hierarchy in complex workspaces. | Flat panes, `border-b`/`border-r` dividers, and restrained `4px–8px` radii. |
| Decorative sparkles & emoji icons | Undermines technical credibility and renders inconsistently across OSes. | Consistent outline SVG icons (Phosphor Icons) + semantic text labels. |
| Generic bento grids without purpose | Forces unrelated content into artificial rectangles. | Linear/editorial layouts and functional split-panes driven by reading/editing flow. |
| Floating elements & heavy drop shadows | Competes with dense Markdown specs and prompt blocks. | Subtle elevation reserved strictly for transient overlays (menus, dialogs, drawers). |
| Excessive badges & status pills | Turns every row into visual noise. | Quiet inline monospace tags and single-line status dots/icons with clear labels. |
| Repetitive card-based page layouts | Makes Discovery, Docs, Roadmap, and Settings feel monotonous. | Purpose-built layouts per task (ruled intake form, document reader/editor, phase ledger, prompt split-pane). |
| Oversized display copy without hierarchy | Pushes real product value below the fold. | Disciplined editorial scale with strong weight and tracking contrast. |
| Distracting, continuous animations | Interferes with focused reading, editing, and coding preparation. | Purposeful, short micro-transitions and reduced-motion-safe Concept 090 signature motion. |
| Fabricated social proof / template landing pages | Violates honesty principle; ZeroPhase is pre-beta. | Architectural visual narrative built from real workflow artifacts and interactive demos. |

---

## 2. Brand Identity & Concept 090 Logo System

### 2.1 Logo Concept: Concept 090
- **Mark Description:** Three ascending isometric architectural blocks rising left-to-right, representing ZeroPhase's core philosophy: **Idea → Plan → Build** (raw foundation → structured blueprint → executable build step).
- **Geometric Discipline:** Clean monoline or crisp stepped-plane isometric geometry with consistent projection angle (`30°`), equal horizontal step spacing, and crisp edge legibility down to `16×16px`.
- **Clear Space:** Minimum clear space equal to `1×` the width of one block on all four sides.
- **Minimum Sizes:** Primary lockup (mark + wordmark) `≥ 112px` wide; standalone mark `≥ 16px` (`16×16px` favicon uses a simplified optical cut with heavier stroke/gap balance so blocks never blur together).
- **Wordmark:** `ZeroPhase` set in `Inter` SemiBold (`600`), tight tracking (`-0.025em`), sentence-camel casing (`ZeroPhase`, never `ZEROPHASE` or `Zerophase` in the primary lockup).

### 2.2 Required Brand Assets Checklist
*(No asset files currently exist in this repository. Do not reference invented file paths until design assets are produced and committed.)*

| Asset | Purpose | Format Needed | Status |
| :--- | :--- | :--- | :--- |
| Primary Lockup (Light BG) | Header/landing/docs on Ivory `#F7F5EE` (Obsidian mark + wordmark). | SVG | Not yet created |
| Primary Lockup (Dark BG) | Header/landing/workspace on Obsidian `#0B0B0E` (Ivory mark + wordmark). | SVG | Not yet created |
| Accent Mark (Dark BG) | Special editorial moments on Obsidian (stepped Champagne `#D4B074` top/edge accent). | SVG | Not yet created |
| Standalone Mark (Monochrome) | Compact sidebar header, collapsed rail, watermarks (single-color `currentColor`). | SVG | Not yet created |
| Favicon (Optical Small) | Browser tabs (`16×16`, `32×32`, SVG adaptive light/dark via `prefers-color-scheme`). | SVG, ICO | Not yet created |
| App Icon / Touch Icon | Apple Touch Icon (`180×180`), PWA/manifest icons (`192×192`, `512×512`). | PNG | Not yet created |
| Open Graph / Social Card | Link previews (`1200×630`) showing Concept 090, `ZeroPhase`, and `Idea → Plan → Build`. | PNG / SVG source | Not yet created |
| Monochrome Print/Export Mark | Subtle header mark for exported Markdown summaries/future PDFs. | SVG | Not yet created |

---

## 3. Color System (Light & Dark Themes)

Built on a **three-layer token architecture**: `Primitive → Semantic → Component`. All contrast ratios below were verified mathematically against **WCAG 2.2 AA** (`≥ 4.5:1` for normal text, `≥ 3.0:1` for large text, UI boundaries, and focus indicators).

### 3.1 Primitive Brand Palette
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--zp-obsidian` | `#0B0B0E` | Primary dark canvas & primary light-mode ink. |
| `--zp-ivory` | `#F7F5EE` | Primary light canvas & primary dark-mode ink. |
| `--zp-champagne` | `#D4B074` | Architectural signature accent (dark-mode text/focus/accents; light-mode filled badges with Obsidian ink). |
| `--zp-bronze-700` | `#7A5D2B` | Accessible darkened Champagne companion for text/icons on Ivory (`5.62:1`). |
| `--zp-amber-700` | `#C2410C` | Brand warning / urgent gate / action accent on light backgrounds (`4.75:1` on Ivory). |
| `--zp-amber-400` | `#E07A47` | Lifted warm amber companion for text/icons on Obsidian (`6.59:1`). |
| `--zp-slate-600` | `#475569` | Secondary editorial ink on light surfaces (`6.95:1` on Ivory). |

> **Accessibility Adaptation Note:** Raw Champagne `#D4B074` on Ivory `#F7F5EE` is only `1.88:1` (fails AA for text/icons). Raw Amber `#C2410C` on Obsidian `#0B0B0E` is `3.8:1` (passes non-text/large text, fails normal text). The semantic tokens below automatically pair `#7A5D2B` (light) and `#E07A47` (dark) for text/icons while preserving the exact brand hues where contrast passes.

### 3.2 Semantic Tokens — Light & Dark

| Semantic Token | Light Theme (Ivory Canvas) | Verified Contrast (Light) | Dark Theme (Obsidian Canvas) | Verified Contrast (Dark) |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F7F5EE` (Ivory) | Base | `#0B0B0E` (Obsidian) | Base |
| `--bg-surface` | `#FFFFFF` | Base elevated | `#121216` | Base elevated |
| `--bg-surface-elevated` | `#EFECE3` (Warm Stone) | Base subtle/hover | `#18181D` | Base subtle/hover |
| `--bg-code` | `#EFECE3` | Code/prompt well | `#141419` | Code/prompt well |
| `--text-primary` | `#0B0B0E` (Obsidian) | **18.02:1** on canvas | `#F7F5EE` (Ivory) | **18.02:1** on canvas |
| `--text-secondary` | `#475569` (Slate) | **6.95:1** on canvas / **7.58:1** on surface | `#A8A69E` (Warm Gray) | **8.06:1** on canvas / **7.66:1** on surface |
| `--text-muted` | `#525A66` | **6.39:1** on canvas | `#9E9C94` | **6.43:1** on elevated |
| `--border-subtle` | `#D8D3C5` | Decorative divider (`1.37:1`) | `#2E2E36` | Decorative divider (`1.46:1`) |
| `--border-control` | `#767B84` | **3.90:1** on canvas / **4.25:1** on white | `#666673` | **3.48:1** on canvas / **3.13:1** on elevated |
| `--accent-brand` | `#7A5D2B` (Deep Bronze) | **5.62:1** on canvas | `#D4B074` (Champagne) | **9.60:1** on canvas / **8.64:1** on elevated |
| `--accent-brand-fill` | `#0B0B0E` (text `#F7F5EE`) | **18.02:1** | `#F7F5EE` (text `#0B0B0E`) | **18.02:1** |
| `--accent-champagne-badge` | `#D4B074` (text `#0B0B0E`) | **9.60:1** | `#D4B074` (text `#0B0B0E`) | **9.60:1** |
| `--action-urgent` | `#C2410C` (Amber) | **4.75:1** on canvas / **5.18:1** w/ `#FFF` | `#E07A47` (Warm Amber) | **6.59:1** on canvas |
| `--status-success` | `#166534` | **6.54:1** on canvas | `#6EE7B7` | **12.89:1** on canvas |
| `--status-warning` | `#92400E` | **6.50:1** on canvas | `#FBBF24` | **11.77:1** on canvas |
| `--status-danger` | `#B91C1C` | **5.93:1** on canvas | `#FCA5A5` | **10.36:1** on canvas |
| `--status-danger-fill` | `#DC2626` (text `#FFFFFF`) | **4.83:1** | `#DC2626` (text `#FFFFFF`) | **4.83:1** |
| `--status-info` | `#1D4ED8` | **6.14:1** on canvas | `#93C5FD` | **10.90:1** on canvas |
| `--focus-ring` | `#0B0B0E` (`2px` + `2px` offset) | **18.02:1** on canvas | `#D4B074` (`2px` + `2px` offset) | **8.64:1** on elevated |

### 3.3 Theme Strategy
- **Default First-Visit Theme:** **Dark Obsidian (`#0B0B0E`)** is the approved default theme for first-time visitors.
- **Light Mode & Persistence:** Retain **Light mode (Ivory `#F7F5EE`)** and persist the user's explicit theme preference (`Light` / `Dark` / `System`) in account/browser preferences (`PRD.md` Section 9.2).

---

## 4. Typography System

- **Interface Sans (`--font-sans`):** `Inter`, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Technical Mono (`--font-mono`):** `JetBrains Mono`, fallback `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`.
- **Numeric Discipline:** Apply `font-variant-numeric: tabular-nums;` to progress percentages, task IDs (`FR-015`), quota counters, line numbers, and timestamps.
- **Readable Measure:** Long-form Markdown specs and editorial prose cap at `65ch–72ch` (`max-width: 72ch`) so lines never span edge-to-edge on `1440px+` displays.

| Token | Font | Desktop Size | Mobile (`375px`) | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `display` | Inter | `48px` (`3rem`) | `32px` (`2rem`) | `600` | `1.10` | `-0.03em` | Landing hero headline only. |
| `h1` | Inter | `32px` (`2rem`) | `26px` (`1.625rem`) | `600` | `1.18` | `-0.025em` | Page titles (Dashboard, Workflow, Legal). |
| `h2` | Inter | `22px` (`1.375rem`) | `20px` (`1.25rem`) | `600` | `1.25` | `-0.015em` | Section headers, Markdown H2, phase titles. |
| `h3` | Inter | `17px` (`1.0625rem`) | `16px` (`1rem`) | `600` | `1.35` | `-0.01em` | Subsections, panel titles, dialog headings. |
| `body` | Inter | `15px` (`0.9375rem`) | `16px` (`1rem`) | `400` | `1.60` | `0` | Primary prose, discovery answers, descriptions. *(16px floor on mobile prevents iOS zoom & improves legibility.)* |
| `ui` | Inter | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `400–500` | `1.45` | `0` | Buttons, inputs, list items, tabs, nav links. |
| `label` | Inter | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `500` | `1.35` | `0.02em` | Form labels, table headers, section eyebrow labels. |
| `micro` | Inter | `11px` (`0.6875rem`) | `11px` (`0.6875rem`) | `500` | `1.30` | `0.04em` | Uppercase metadata tags *(never for essential body prose or actions)*. |
| `code` | JetBrains Mono | `13.5px` (`0.84375rem`) | `13px` (`0.8125rem`) | `400` | `1.65` | `0` | Generated prompts, Markdown editor source, code blocks, API schemas. |
| `mono-id` | JetBrains Mono | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `500` | `1.40` | `0.01em` | Filenames (`PRD.md`), IDs (`AC-005`, `TASK-04`), keyboard hints (`⌘K`). |

---

## 5. Layout Grids, Spacing, Borders & Elevation

### 5.1 Spacing Scale (4px Base / 8px Rhythm)
`--space-1: 4px` · `--space-2: 8px` · `--space-3: 12px` · `--space-4: 16px` · `--space-5: 20px` · `--space-6: 24px` · `--space-8: 32px` · `--space-10: 40px` · `--space-12: 48px` · `--space-16: 64px` · `--space-20: 80px` · `--space-24: 96px`

### 5.2 Responsive Breakpoints
| Breakpoint | Width | Grid / Layout Strategy |
| :--- | :--- | :--- |
| **Mobile** | `375px` (`< 768px`) | Single column; `16px` outer gutters; sticky slim header (`56px`); workspace nav collapses to drawer/sheet; split-panes become segmented view toggles (`Edit` / `Preview`, `Tasks` / `Detail`). |
| **Tablet** | `768px` (`768–1023px`) | 8-column grid; `24px` gutters; collapsible left project rail (overlay drawer); single-pane document/prompt view with quick toggle. |
| **Laptop** | `1024px` (`1024–1439px`) | 12-column grid; `24px` gutters; fixed `220px` workspace sidebar; split-panes enabled where minimum pane width `≥ 360px`. |
| **Desktop** | `1440px` (`≥ 1440px`) | 12-column grid; max public editorial container `1200px`; workspace fills viewport width (`max-width: 1600px` centered or fluid) with `240px` sidebar, primary pane, and optional `360px–420px` inspector/outline rail. |

### 5.3 Borders, Radii & Elevation
- **Borders:** Prefer `1px solid var(--border-subtle)` structural hairlines (top/bottom/left/right) to define regions. Interactive inputs, outlined buttons, and toggle tracks use `1px solid var(--border-control)` (`≥ 3:1`).
- **Radii (Restrained Architectural Geometry):**
  - `--radius-none: 0px` — Full-bleed bands, structural pane dividers, editorial table rows.
  - `--radius-xs: 2px` — Inline code spans, progress bar tracks.
  - `--radius-sm: 4px` — Buttons, inputs, status tags, keyboard hints, compact menus.
  - `--radius-md: 6px` — Panels, code/prompt wells, tooltips, alert banners.
  - `--radius-lg: 8px` — Dialogs, drawers (sheet corners), landing demo frame.
  - *Avoid `rounded-2xl` / `rounded-3xl` / pill-shaped buttons* (except true circular status dots or theme toggle knobs).
- **Elevation (Flat-First):**
  - Canvas/panes/list rows: **No shadow** (separated by hairline border + subtle tonal shift).
  - Dropdowns/Popovers/Tooltips: `1px solid var(--border-subtle)` + restrained ambient shadow (`0 4px 12px rgba(0, 0, 0, 0.10)` light / `0 6px 18px rgba(0, 0, 0, 0.45)` dark).
  - Dialogs/Drawers: `1px solid var(--border-control)` + solid scrim (`rgba(11, 11, 14, 0.55)` light / `rgba(0, 0, 0, 0.72)` dark).

### 5.4 Iconography
- **Approved Icon Family:** **Phosphor Icons** (`regular` weight, `1.5px` visual stroke, outline style exclusively at a given hierarchy level) is the approved icon family. The specific implementation package will be selected during `ARCHITECTURE.md`.
- **Sizes:** `--icon-sm: 14px` (inline metadata/badges), `--icon-md: 16px` (buttons, nav rows, inputs), `--icon-lg: 20px` (empty-state anchors, headers).
- **Semantics:** Decorative icons beside text labels carry `aria-hidden="true"`. Standalone icon-only buttons require `aria-label` (and tooltip where helpful). Never use emojis as UI icons.

---

## 6. Component Specifications

Every interactive component shares consistent states: **Default, Hover, Active/Pressed, Focus-Visible (`2px` `--focus-ring` + `2px` offset), Disabled (`opacity: 0.48`, `cursor: not-allowed`, no hover shift), and Loading (where async)**.

### 6.1 Buttons
- **Primary:** `--accent-brand-fill` background, high-contrast inverse text (`18.02:1`), `36px` height (`40px` hero / `44px` minimum mobile tap target), `--radius-sm`, `font-weight: 500`. Used for the single primary action per region (e.g., *Approve Product Definition*, *Generate Prompt*).
- **Secondary / Outline:** Transparent fill, `1px solid var(--border-control)`, `--text-primary` text, subtle `--bg-surface-elevated` hover.
- **Ghost / Quiet:** No border, `--text-secondary` text → `--text-primary` + `--bg-surface-elevated` on hover (toolbar actions, copy, sidebar links).
- **Destructive:** Outlined `--status-danger` by default; solid `--status-danger-fill` (`#DC2626` w/ `#FFFFFF`) reserved strictly for final confirmation inside destructive modals (*Delete Project*, *Delete Account*).
- **Pressed Stability:** Color/opacity shift within `80–120ms`; never scale or translate buttons on hover/press (prevents layout jitter).

### 6.2 Forms, Inputs & Validation
- **Inputs / Textareas / Selects:** `38px` single-line height (`44px` touch target on mobile), `--bg-surface` fill, `1px solid var(--border-control)`, `--radius-sm`. Labels always visible above fields (never placeholder-only). Helper text in `--text-muted` below field.
- **Password Fields:** Allow paste and browser password managers (`autocomplete="current-password"` / `"new-password"`), plus explicit accessible show/hide toggle (`aria-pressed`).
- **Validation Pattern (WCAG 2.2 AA):**
  - Validate on blur and submit (not aggressive per-keystroke errors).
  - Bind inline error text below the invalid field via `aria-describedby` + `aria-invalid="true"`.
  - On failed multi-field submit, render a **focusable Error Summary** (`role="alert"`, `tabindex="-1"`) at the top of the form listing anchor links to each invalid field, and move focus to the summary heading while retaining inline errors.

### 6.3 Navigation, Breadcrumbs & Tabs
- **Top Bar (Public & Dashboard):** Single `56px` hairline-bordered row (`border-b`), sticky with `scroll-padding-top: 72px` so keyboard focus is never obscured (WCAG 2.2 Focus Not Obscured).
- **Breadcrumbs:** Monospace-friendly slash separators (`/`) linking `Projects / [Project Name] / [Section] / [Item]`.
- **Tabs:** Underline tabs (`2px solid var(--accent-brand)` active indicator, no boxed pill bars), `ArrowLeft` / `ArrowRight` roving tabindex support.

### 6.4 Dialogs, Drawers & Tooltips
- **Confirmation Dialogs:** Max width `480px`, explicit title, concise consequence text (e.g., warning before overwriting manually edited Markdown), `Cancel` + named action button (never generic *OK* / *Yes*). Escape closes; focus traps inside and returns to trigger on close.
- **Drawers / Slide-Over Sheets:** Used for mobile workspace navigation, task detail inspection on `1024px`, and contextual diff/dependency checklists.
- **Tooltips:** Delayed `300ms` hover / immediate focus-visible, max `240px`, non-essential supplementary info only (never hide critical errors or instructions exclusively inside tooltips).

### 6.5 Tables, Lists & Editorial Rows
- Use **Swiss hairline rows** (`border-b: 1px solid var(--border-subtle)`, generous `12px–16px` vertical padding, hover tonal wash) instead of individual bordered card tiles for Projects list (table toggle), Decisions Log, Roadmap tasks, and Prompt History.
- Numeric columns right-aligned with `tabular-nums`. On `375px` mobile, multi-column rows reflow cleanly into stacked definition blocks (never clip essential titles or actions behind truncation without a full-detail path).

### 6.6 Markdown & Technical Content Components
- **Rendered Preview:** Clean editorial typography (`72ch` max width), distinct `1px` top/bottom rule on tables, monospace inline code with `--bg-code` well, crisp syntax-differentiated fenced code blocks with sticky filename/language bar and one-click `Copy` button.
- **Sanitization:** All rendered Markdown is sanitized (`PRD.md` `SEC-003`).
- **Prompt Output Well:** Full-width constrained `--bg-code` container with `1px solid var(--border-subtle)`, `JetBrains Mono` `13.5px`, `line-height: 1.65`, line-wrapped (`overflow-wrap: anywhere` inside scroll-safe box), header bar showing target agent badge + token/char estimate + **Copy Prompt** button (`Copied` feedback state for `2s` announced via `aria-live="polite"`).

### 6.7 Status, Approval & Progress Indicators
Always communicate status with **Icon + Text Label + Semantic Color** (never color alone):

| State | Visual Indicator | Usage |
| :--- | :--- | :--- |
| `Not Generated` / `Not Started` | Hollow circle `○` (`--text-muted`) | Unstarted doc or roadmap task. |
| `In Progress` / `Generating` | Half-filled / subtle pulse dot (`--accent-brand`) | Active task or running AI job. |
| `Generated (Needs Review)` | Filled ring / eye icon (`--status-info`) | Generated doc awaiting explicit user approval. |
| `Approved` | Solid check in circle (`--status-success`) | Explicitly approved Product Definition or Blueprint doc. |
| `Out of Sync` | Refresh/alert triangle (`--status-warning`) | Downstream doc stale after upstream edit. |
| `Blocked` | Stop/slash octagon (`--action-urgent`) | Task blocked by dependency or user-reported error. |
| `User-Reported Complete` | Checkmark + muted label **`Done (Self-Reported)`** (`--status-success`) | Task marked completed by user. **Never labeled "Verified" or "Tests Passing".** |
| `Independently Verified` | *(Reserved — Not active in MVP)* | Explicitly absent in MVP; documentation reserves double-check shield treatment for future automated verification. |

### 6.8 Notifications & Skeletons
- **Toasts:** Bottom-right stack (bottom-center above safe area on mobile), max 3 visible, auto-dismiss `4s` for benign confirmations (`Copied prompt`, `Saved draft`); errors persist until dismissed.
- **Inline Banners:** Persistent edge-to-edge or container-top hairline bars for `Out of Sync`, `Offline`, `Quota Exhausted`, and `Roadmap Locked` states.
- **Skeletons:** Flat neutral tonal blocks matching exact row/line heights (subtle opacity pulse, disabled under `prefers-reduced-motion`).

---

## 7. Cross-Cutting UI States Matrix

| State | Visual Behavior | User Recovery / Action |
| :--- | :--- | :--- |
| **Loading** | Structural skeletons for lists/panes; explicit phase text for AI jobs (*"Drafting ARCHITECTURE.md using approved PRD & DESIGN…"*). | Cancel button on long-running AI calls where safe. |
| **Empty** | Left-aligned editorial anchor: crisp SVG icon, plain-language headline explaining *why* it's empty, single primary CTA (and workflow context if gated). | Direct action button (*Create First Project*, *Start Discovery*, *Generate PRD.md*). |
| **Success** | Inline subtle confirmation (*"Saved at 14:22"*, *"Copied!"* announcement, approved gate transition with timestamp). | Clear next-step CTA (*Continue to DESIGN.md →*). |
| **Error** | Persistent inline banner with specific cause, zero silent loss of user-entered drafts/answers/feedback, and explicit **Retry** action. | Retry request, copy draft, or view details. |
| **Offline** | Top workspace banner: *"You're offline. Changes are kept locally in this tab until reconnected."* Disables AI generation actions with clear reason; allows reading & copying loaded docs. | Automatic reconnect detection + manual Retry. |
| **Quota-Exhausted (Per-User or Global Free Tier)** | Calm amber-accented inline notice distinguishing **personal beta limit** vs. **shared daily free-tier AI capacity exhausted** (or **no free model currently available**), showing exact reset timestamp when available and confirming existing docs/roadmaps remain readable, editable, copyable, and exportable. | Link to Account Settings → Beta Usage; show `Try again after [reset]` — never suggest unapproved paid upgrades or fall back to paid models. |
| **Cold-Start / Service Waking (Render Free)** | Honest subtle loading message when initial request stalls past ~3s: *"Waking up the free-tier workspace server — this can take up to a minute after inactivity."* | Keep navigation skeleton calm; retry button if wake-up times out. |

---

## 8. Public Pages Specification

### 8.1 Landing Page (`/`)
- **Authoritative Visual Reference:** [`design-references/landing-page.webp`](file:///d:/Parth/CyberParth/GITHUB/ZeroPhase/design-references/landing-page.webp) (verified and inspected). Future frontend implementation must closely preserve this approved visual composition, alternating Obsidian/Ivory cadence, and architectural hierarchy, subject to WCAG 2.2 AA accessibility, responsive breakpoints (`375px`, `768px`, `1024px`, `1440px`), and approved PRD functionality.
- **Illustrative Project Override:** Use **ZeroPhase itself** as the clearly labeled *"Illustrative example"* in the `Product in Action` workspace preview (replacing the `Auvren` example shown in the reference image).
- **Composition & Section Sequence (Preserved from Reference):**
  1. **Header (`56px`, Obsidian):** Concept 090 lockup (`ZeroPhase`) left · centered nav (`Product`, `Workflow`, `Features`, `Docs`, `Pricing (Beta)`) · right actions (`Sign in` outlined, `Get started →` Amber CTA).
  2. **Hero (Obsidian):** Asymmetric 2-column split. Left: Champagne rule + `AI-POWERED PLANNING PLATFORM` eyebrow, `Turn ideas into structured development plans.` (editorial italic emphasis on `plans.`), 3-line subtitle, `Start for free (Beta) →` primary CTA + `See the workflow ▶` secondary CTA. Right: **Four ascending isometric architectural blocks** (`01 Idea Capture`, `02 Plan & Define`, `03 Design & Architect`, `04 Build with Prompts`) with Champagne/Ivory top planes and subtle architectural gridlines. Bottom hero strip: 4 hairline-separated anchors (`Structured planning`, `AI-powered discovery`, `Blueprint documents`, `Actionable prompts`).
  3. **The Problem (Ivory):** 2-column editorial split with vertical hairline divider (`THE PROBLEM` eyebrow, bold headline *"Building with AI is fast. But without a plan, it often leads to rework."* left; explanatory copy with italic emphasis on *"structure, clarity and direction"* right).
  4. **The Workflow (Obsidian):** `THE WORKFLOW` eyebrow, `Idea → Plan → Build` heading, 5-step horizontal connected flow (`1. Describe` → `2. Discover` → `3. Generate` → `4. Plan` → `5. Build`) with outline icons and a Champagne-bordered highlight on step `5. Build`.
  5. **Product in Action (Ivory):** `PRODUCT IN ACTION` / *"From a raw idea to a build-ready project."* Left: 5 interactive vertical tabs (`Project workspace` active, `Blueprint documents`, `Implementation roadmap`, `Coding prompts`, `Iterative feedback`). Right: Framed dark-mode workspace preview showing the ZeroPhase sidebar, `Idea → Discovery → Scope → Documents → Roadmap → Build` stepper, and 6-item `Blueprint Documents` grid (`PRD.md` through `AGENTS.md`) featuring **ZeroPhase** as the illustrative project.
  6. **Key Capabilities (Obsidian):** `KEY CAPABILITIES` / *"Everything you need to plan and build better software with AI."* with subtle ascending-block watermark top-right, and 5 equal-width capability columns (`Requirement Discovery`, `Blueprint Suite`, `Implementation Roadmap`, `Coding Prompts`, `Project Workspace`).
  7. **Final CTA (Ivory):** Subtle ascending-block line-art illustration left, *"Start turning your ideas into build-ready plans."* headline, free-beta copy, and `Get started for free (Beta) →` + `View full workflow ▶` CTAs.
- **Responsive:** Multi-column sections stack cleanly on `< 1024px` (hero headline/CTAs first, ascending blocks below; 5-step workflow and 5-column capabilities reflow into 2-column tablet / 1-column mobile stacks).

```
+-----------------------------------------------------------------------+
| [Concept 090] ZeroPhase          Workflow  Blueprints  Sign in [Start]|
+-----------------------------------------------------------------------+
| FREE BETA · IDEA → PLAN → BUILD          |     [   ▲   ]              |
| Plan software rigorously before          |   [  ■■■  ]  Concept 090   |
| your coding agent writes a line.         | [ ■■■ ]      Architectural |
| Short value proposition (2 lines max).   | Idea → Plan → Build        |
| [Start Free Beta]  [Explore Workflow]    | (static under reduced-mo.) |
+-----------------------------------------------------------------------+
| 01 Discovery  |  02 Six-Doc Blueprint  |  03 Roadmap & Agent Prompts  |
| [ Illustrative artifact preview with real Markdown / prompt framing ] |
+-----------------------------------------------------------------------+
| PRD.md       — Scope, personas, FRs, acceptance criteria              |
| DESIGN.md    — UX flows, states, semantic design tokens               |
| ...                                                                   |
+-----------------------------------------------------------------------+
| Ready to plan your next build?                     [Start Free Beta]  |
| ZeroPhase · Privacy · Terms                                           |
+-----------------------------------------------------------------------+
```

### 8.2 Product Workflow Demonstration (`/workflow` or anchored interactive route)
- Dedicated deep-dive walkthrough (accessible directly from the landing CTA) showcasing the complete 9-step lifecycle from raw idea input through iterative coding-agent feedback using **ZeroPhase itself** as the clearly labeled **static illustrative example** (no account required, no fake live AI backend claim).
- Keyboard-navigable step tabs (`ArrowLeft`/`ArrowRight`), copyable sample prompt button to demonstrate the real copy/paste ergonomic.

### 8.3 Authentication Page (`/login`, `/signup`)
- **Layout:** Clean two-column split on desktop (`≥ 1024px`): Left (`40%`) Obsidian architectural panel with Concept 090 mark and concise philosophy statement (`Idea → Plan → Build`); Right (`60%`) centered `400px` panel on Ivory/theme canvas. Single-column centered on tablet/mobile.
- **Active MVP Method (`PRD.md` Approved):**
  - **Continue with Google** (official Google button styling, clean neutral border, clear accessible label) — **only active auth method for initial MVP**.
  - Honest single-line note: *"Email & password sign-in is deferred during the controlled beta."* Links to `/privacy` and `/terms`.
- **Deferred (Not Rendered in MVP):** Email/password registration, password input fields, and `/forgot-password` / `/reset-password` screens are deferred alongside Resend email integration.
- **Account Deletion Reauthentication UX (`/settings`):** Deleting an account requires explicit typed confirmation **plus** a fresh Google OAuth session (`freshAge`). If the user's session is older than `freshAge`, display a clear prompt to re-verify via Google OAuth before unlocking the final delete action.

### 8.4 Privacy & Legal Pages (`/privacy`, `/terms`)
- **Layout:** Editorial single-column reading layout (`max-width: 72ch`), sticky left table of contents on `≥ 1024px`, crisp `Last updated` monospace date, clear section disclosures covering Google OAuth/email data handling, provider-independent AI data processing disclaimer (pending provider selection), free-beta terms, and user-owned document export/deletion rights.

---

## 9. Authenticated Workspace Architecture & Pages

### 9.1 Workspace Shell & Persistent Navigation
ZeroPhase is **not a chatbot**. It uses a structured, three-zone productivity shell engineered for sequential planning and high-signal technical execution:

```
+--------------------------------------------------------------------------------+
| [≡] [090] ZeroPhase / InvoiceFlow v    Stage: 2/5 Blueprint    [Agent: Cursor] |
|                                        Docs: 4/6 Approved      [Theme] [User]  |
+-------------------+------------------------------------------------------------+
| PROJECT RAIL      | [Next Action Bar]  Review & approve ARCHITECTURE.md  [Open]|
| (240px desktop)   +------------------------------------------------------------+
|                   |                                                            |
| 1. Overview       |                                                            |
| 2. Discovery   ✓  |              PRIMARY WORKSPACE CONTENT PANE                |
| 3. Documents  4/6 |     (Document Split-Pane / Roadmap Ledger / Form View)     |
| 4. Roadmap    🔒  |                                                            |
| 5. Prompt History |                                                            |
|                   |                                                            |
| ----------------- |                                                            |
| Decisions Log     |                                                            |
| Project Settings  |                                                            |
| ----------------- |                                                            |
| Beta Quota 14/50  |                                                            |
+-------------------+------------------------------------------------------------+
```

- **Global Top Bar (`56px`):** Mobile menu toggle (`< 1024px`), Concept 090 mark, Project Switcher breadcrumb, compact **Stage Indicator** (`1 Discovery · 2 Scope · 3 Blueprint · 4 Roadmap · 5 Build`), active **Target Coding Agent switcher** (Codex / Google Antigravity / Cursor / Claude Code / Generic — updates default prompt formatting without locking historical prompts), Theme toggle, User menu.
- **Persistent Left Rail (`240px` desktop, drawer on `< 1024px`):** Numbered lifecycle navigation with honest completion/lock icons (`✓` Approved, `4/6` Count, `🔒` Locked until all 6 docs approved), `Decisions Log`, compact **Beta Usage meter** (`14 / 50 AI gens`), and link back to `All Projects`.
- **Contextual Next Recommended Action Bar:** Single thin `40px` hairline strip directly above the content pane surfacing the exact next gate (e.g., *"2 documents await approval before Roadmap unlocks"* + direct jump CTA). Hidden when unnecessary to avoid banner fatigue.

### 9.2 Authenticated Page Specifications

| Route | Purpose | Layout & Key Components | Primary Actions & Key States |
| :--- | :--- | :--- | :--- |
| **Projects Dashboard** (`/projects`) | Manage single-owner projects & resume planning. | Header with `New Project` primary CTA + search/filter (`Active` / `Archived`) + compact Swiss hairline table (default) / minimal grid toggle. Columns: Project (`title` + target agent), Stage, Blueprint (`X/6`), Progress (`User-Reported %`), Updated (`tabular-nums`), Overflow menu (`Open`, `Rename`, `Archive`, `Delete`). | Create, search, filter, archive, delete (confirmed dialog). Empty state welcomes builder with `Idea → Plan → Build` explanation and `Create First Project` CTA. |
| **New Project Creation** (`/projects/new`) | Capture raw idea context for tailored discovery. | Centered ruled editorial form (`max-width: 720px`) grouped into 3 clean sections: `01 Core Idea` (title, raw idea, objectives), `02 Constraints & Audience` (constraints, target audience), `03 Builder Profile` (experience level segmented selector: Non-Technical / Beginner / Intermediate / Senior; target coding agent selector). Live character guidance, no multi-page wizard friction. | `Create & Start Discovery` primary CTA; `Save Draft` recovery if offline/error; Error Summary on missing required fields. |
| **Project Overview** (`/projects/:id`) | Command summary of project brief, stage, gates, and recent decisions. | Asymmetric 2-column layout: Left (`65%`) Raw Idea summary, Approved Product Definition snapshot, Blueprint Readiness Ledger (`6` rows w/ status + direct open), Roadmap Progress (`0%` or `X/Y tasks — User-Reported`). Right (`35%`) Metadata rail (target agent, experience level, constraints), recent Decisions Log entries, Export All (`.zip`) button. | Resume next stage, export `.zip`, edit project metadata, switch target coding agent. |
| **AI Requirement Discovery** (`/projects/:id/discovery`) | Structured Q&A rounds to close requirement gaps (NOT a free-form chat wall). | Vertical editorial stack: Completed Round Accordion (collapsed by default to preserve focus) → Active Round (3–6 structured question blocks, each with question, why it matters, optional AI-suggested default chip to insert, answer textarea, `Skip optional` toggle) → Bottom action bar (`Submit Round & Analyze`, `Generate Product Definition`). | Multi-round Q&A, skip optional questions, request deeper round. Draft answers auto-saved locally to survive AI timeouts/errors. |
| **Product Definition & Scope Approval** (Gate within Discovery) | Mandatory human approval gate before unlocking Blueprint generation. | Crisp 4-section specification document: `Confirmed Requirements`, `In-Scope MVP`, `Explicit Out-of-Scope`, `Key Assumptions`. Inline editable. Sticky bottom/top **Approval Gate Bar** (`Request Revision`, `Approve Scope & Unlock Blueprints`). | Approving logs timestamp & Decision Log entry and unlocks `PRD.md` generation. |
| **Decisions Log** (`/projects/:id/decisions`) | Auditable record of product & architectural decisions. | Filterable Swiss hairline table (`Scope`, `Architecture`, `Data`, `UX`, `Other`) with Title, Decision, Rationale, Timestamp, and `+ Add Manual Decision` slide-over drawer. | Auto-populates on scope/doc approvals; supports manual entries and deletion with confirm. |
| **Blueprint Document Workspace** (`/projects/:id/documents/:docType?`) | Generate, review, edit, approve, and export all 6 specs. | **See Section 10.1 deep-dive below.** | Sequential generation, edit, preview, approve, regenerate, staleness warnings, `.md` / `.zip` export. |
| **Implementation Roadmap** (`/projects/:id/roadmap`) | Phased build plan with dependencies, milestones, and user-reported progress. | **When Locked (`< 6` docs approved):** Clean architectural lock panel listing the exact 6 documents with `Approved` / `Needs Review` / `Out of Sync` / `Not Generated` status and direct jump links to each blocker.<br>**When Unlocked:** Summary bar (Active Phase, Overall `User-Reported` Completion %, Milestone indicator, Filter by status/phase) + Expandable Phase Ledgers with ordered task rows (`TASK-01`, title, dependencies, status icon+label, `Blocked` indicator, quick `Prompt` button). | Generate roadmap once all 6 approved; edit task title/description; reorder tasks; manual status toggle (`Not Started`, `In Progress`, `Blocked`, `Done (Self-Reported)`). |
| **Task Details** (Drawer / `/projects/:id/roadmap/:taskId`) | Inspect acceptance criteria, dependencies, notes, and launch prompt loop. | Right-side `480px–600px` split/drawer on desktop (full page on `375px`): Task ID & status selector, Dependencies list (clickable links), Acceptance Criteria checklist (user-checkable, labeled *Self-Reported*), Personal Notes textarea, Direct CTA: **Generate / Open Coding Prompt**. | Change task status, add notes, inspect blockers, open prompt workspace pre-selected to this task. |
| **Coding Prompt Generation & Feedback** (`/projects/:id/prompts`) | Generate copy-paste prompts and analyze external agent feedback. | **See Section 10.2 deep-dive below.** | Agent-aware generation, one-click copy, feedback paste, diagnosis + follow-up prompt. |
| **Prompt History** (`/projects/:id/prompts/history`) | Chronological, filterable audit trail of prompts and iterative feedback. | Search + filters (`Task`, `Target Agent`, `Has Feedback`). Hairline list grouped by date; selecting an entry opens full read-only prompt + feedback + diagnosis in a right-hand detail pane with `Copy Prompt` and `Continue Iteration`. | Filter, inspect threaded follow-ups (`parent_prompt_id`), copy any historical prompt. |
| **Account Settings & Beta Usage** (`/settings`) | Manage profile, theme, defaults, beta quotas, and data rights. | Ruled section layout (`max-width: 720px`): `Profile & Auth` (email, sign-in method badge: Google / Email), `Defaults` (experience level, default coding agent, Theme: Light/Dark/System), `Free Beta Usage & Quotas` (horizontal hairline meters for *Projects Created* and *AI Generations Used / Limit*, period reset date, configurable-limit note), `Data & Danger Zone` (Export Account Data, Delete Account with typed-confirmation modal). | Save preferences, switch theme immediately, view exact quota status, delete account safely. |

---

## 10. Document & Prompt Workspace Deep-Dives

### 10.1 Blueprint Document Workspace (`/projects/:id/documents/:docType?`)
- **Three-Pane Architecture (Desktop `≥ 1440px`):**
  1. **Document Queue (`220px`):** Ordered dependency list (`1. PRD.md` → `2. DESIGN.md` & `3. ARCHITECTURE.md` → `4. DATABASE.md` → `5. API.md` → `6. AGENTS.md`) with visual vertical dependency connector line and status icon (`Not Generated`, `Generating`, `Needs Review`, `Approved`, `Out of Sync`).
  2. **Primary Editor / Reader (`flex: 1`, centered `72ch` in Preview):**
     - Sticky Document Toolbar (`48px`): Filename (`JetBrains Mono`), status badge, segmented toggle (`Preview` | `Edit` | `Split` on `≥ 1280px`), `Copy Markdown`, `Export .md`, `Regenerate`, and primary `Approve Document` button.
     - **Unsaved Changes:** Subtle dot indicator (`Unsaved changes`) beside filename + `Save Changes` button + browser/route navigation confirmation guard (*"Discard unsaved edits to ARCHITECTURE.md?"*).
     - **Dependency Warning Banner:** When upstream doc changes, display a persistent top hairline banner: *"`PRD.md` was updated after this document was generated. Review consistency or regenerate using updated context."* (Never auto-overwrites user edits.)
  3. **Collapsible Context / Outline Rail (`240px`, toggled on `< 1440px`):** Document table of contents (anchor headings for long specs) + **Upstream Context** links + **Downstream Impact** list.
- **Workflows & Recovery:**
  - **Regeneration Confirmation:** Dialog warns if manual edits exist, offers optional custom instruction textarea (e.g., *"Simplify database relations for MVP"*), and confirms overwrite vs. cancel.
  - **Generation Progress & Partial Failure Recovery:** Streaming/progress indicator shows active document step. If generation fails mid-suite (e.g., on `DATABASE.md`), `PRD.md`–`ARCHITECTURE.md` remain saved and intact; failed document displays inline retry banner preserving prior content.
  - **Long-Document Readability:** Sticky toolbar + sticky heading outline + `scroll-padding-top: 112px` so anchor jumps and keyboard focus stay clear of sticky chrome.

### 10.2 Prompt & Feedback Workspace (`/projects/:id/prompts`)
- **Two-Pane Productivity Layout (Desktop `≥ 1024px`, stacked tabs on `< 1024px`):**
  - **Left Column (`340px` — Configuration & Context Preview):**
    - Task selector dropdown (grouped by phase, showing status icons).
    - Target Coding Agent selector (`Codex`, `Google Antigravity`, `Cursor`, `Claude Code`, `Generic`).
    - **Included Context Checklist (Read-Only Disclosure):** Transparently shows which approved blueprint excerpts are bundled (e.g., `PRD.md §FR-004`, `DATABASE.md §Project`, `AGENTS.md`) + `Experience Level` badge. Reinforces ZeroPhase's context-aware value without bloating the UI.
    - Primary button: `Generate Task Prompt` (shows quota cost subtly if low on beta quota).
  - **Right Column (`flex: 1` — Prompt Output & Feedback Loop):**
    - **Prompt Viewer:** Clean `JetBrains Mono` well with structured headers (`Objective`, `Context & Constraints`, `Instructions`, `Acceptance Criteria`) + prominent one-click **`Copy Prompt`** button (`Copied — paste into [Agent]` live announcement).
    - **Honest Execution Notice:** Quiet single-line caption: *"Manual workflow: paste into your coding agent, then return here with output or errors."*
    - **Iterative Feedback Composer (Progressive Disclosure — below prompt):** Collapsible/visible panel titled **`Submit Agent Output / Errors`**. Large monospace textarea (with subtle security reminder: *"Do not paste production secrets or API keys."*), category chips (`Error / Stack Trace`, `Partial Progress`, `Summary for Review`), and **`Analyze & Refine Prompt`** button.
    - **AI Response & Next Step:** Renders concise diagnosis + copyable **Follow-Up Prompt** linked chronologically to parent prompt (`Iteration #2`). Includes explicit user-only checklist for acceptance criteria and a manual **`Mark Task Done (Self-Reported)`** button—never auto-marks verified.

---

## 11. Motion, Signature Animation & Accessibility

### 11.1 Motion Tokens & Physics
Purposeful, architectural motion—never bouncy, decorative, or blocking:
- `--duration-instant: 80ms` — Pressed feedback, focus ring transitions.
- `--duration-fast: 150ms` — Hover washes, copy confirmations, tab underline shifts.
- `--duration-base: 220ms` — Drawers, dialogs, dropdown fades, accordion expand.
- `--duration-slow: 360ms` — Landing entrance stagger & stage transitions.
- `--ease-arch: cubic-bezier(0.22, 1, 0.36, 1)` — Crisp deceleration with zero overshoot (reflects heavy architectural mass settling precisely into place).
- **Performance Rule:** Animate GPU-composited properties only (`transform`, `opacity`). Avoid animating `width`, `height`, `top`, `left`, or expensive `backdrop-filter`.

### 11.2 Signature Animation: Concept 090 Ascending Blocks
- **Where Used:** Landing page hero visual (once on initial mount) and subtle single-pass milestone confirmation when a user unlocks the Roadmap (`6/6` docs approved). *Never loops continuously inside the workspace.*
- **Choreography:** The three isometric blocks (`Idea` → `Plan` → `Build`) enter sequentially from `translateY(12px), opacity: 0` → `translateY(0), opacity: 1` (`duration: 420ms`, `stagger: 90ms`, `--ease-arch`). Optional subtle scroll-linked settle on the hero limited to `translateY` only.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`):** Skip all vertical translation and stagger; render all three blocks immediately in their final, crisp resting state at `opacity: 1`. Zero autoplay loops.

### 11.3 Keyboard Interactions & Focus Management
- **Global Shortcuts (Recommended, non-conflicting):**
  - `⌘K` / `Ctrl+K` — Quick project/section/doc jump palette *(optional P1 polish)*.
  - `Esc` — Close active dialog, drawer, menu, or tooltip and return focus to trigger.
  - `⌘S` / `Ctrl+S` — Save active Markdown document edits.
  - `ArrowLeft` / `ArrowRight` — Switch tabs inside tablists (`Documents`, `Workflow Demo`).
- **Focus Visibility:** Every focusable control displays `2px solid var(--focus-ring)` with `2px` offset (`≥ 8.64:1` dark / `18.02:1` light). Never strip `outline` without an accessible replacement.
- **Focus Not Obscured (WCAG 2.2 AA):** Apply `scroll-padding-top` matching sticky header + toolbar heights (`72px` standard, `112px` document editor) and `scroll-padding-bottom` matching sticky action bars.

### 11.4 WCAG 2.2 AA Compliance Checklist (Pre-Implementation Targets)
- [ ] All normal body/UI text achieves `≥ 4.5:1` contrast in **both** Light and Dark themes (verified in Section 3.2).
- [ ] All input borders, interactive control boundaries, meaningful icons, and focus rings achieve `≥ 3.0:1` contrast.
- [ ] Color is never the sole indicator of status (paired with icon + text label).
- [ ] Authentication supports Google OAuth, password managers, paste (`onpaste` never blocked), and password show/hide toggle (`WCAG 2.2 Accessible Authentication`).
- [ ] Failed forms retain inline `aria-describedby` errors and focus a linked Error Summary (`role="alert"`).
- [ ] All copy/save/status-change confirmations announce cleanly via polite `aria-live` region.
- [ ] Text reflows cleanly at `375px` width and `200%` zoom without clipping or horizontal scrolling (except inside explicit code/table scroll containers).
- [ ] Minimum interactive hit target `44×44px` on touch/mobile breakpoints; `36px+` comfortable desktop targets.
- [ ] `prefers-reduced-motion: reduce` disables all non-essential transitions, scroll motion, and skeleton pulses.
- [ ] Responsive layout specs reviewed for **`375px`**, **`768px`**, **`1024px`**, and **`1440px`**.

---

## 12. UI/UX Pro Max Skill Validation & Decisions Log

### 12.1 Skills & Searches Executed
- **Skills inspected:** `ui-ux-pro-max` (primary), `brand`, `design`, `design-system`, `ui-styling`.
- **Targeted `search.py` queries executed:**
  1. `"developer tools SaaS workspace" --domain product`
  2. `"editorial minimalism swiss grid" --domain style`
  3. `"monochromatic dark mode high contrast" --domain style`
  4. `"developer technical monospace Inter" --domain typography`
  5. `"readable text measure markdown editor" --domain ux`
  6. `"keyboard focus contrast reduced motion" --domain ux`
  7. `"accessible authentication password" --domain ux`
  8. `"error summary validation inline" --domain ux`
  9. `"subtle reveal stagger" --domain gsap`
  10. `"minimal direct product demo" --domain landing`
  11. `"navigation document copy check" --domain icons`

### 12.2 Recommendations Accepted, Adapted, or Rejected
| Recommendation (Source) | Decision | Rationale |
| :--- | :--- | :--- |
| Minimalism & Swiss Style + Dark Mode (OLED) for developer tools (`product` / `style`) | **Accepted** | Matches ZeroPhase's architectural editorial direction and developer-tooling focus. |
| Three-layer token architecture: Primitive → Semantic → Component (`design-system`) | **Accepted** | Enables clean Light/Dark parity and future stack independence without hardcoded hex drift. |
| Inter + JetBrains Mono separation (`typography`) | **Accepted** | Cleanly distinguishes prose/UI (`Inter`) from filenames, prompts, and technical specs (`JetBrains Mono`). |
| Phosphor Icons outline family (`icons` / `ui-ux-pro-max`) | **Accepted** | Consistent geometric stroke weight; explicitly avoids emojis as icons. |
| Accessible Authentication + Error Summary + Focus Not Obscured (`ux`) | **Accepted** | Directly fulfills WCAG 2.2 AA requirements for auth, forms, and sticky editor toolbars. |
| `65ch–72ch` readable text measure + `16px` mobile body floor (`ux`) | **Accepted** | Essential for long-form Markdown blueprints and mobile readability. |
| Subtle stagger motion `250–400ms`, `y: 8–16px`, `prefers-reduced-motion` (`gsap`) | **Adapted** | Used strictly for Concept 090 hero entrance & milestone unlock; **no** continuous scroll-reveal traps or `SplitText` char animations. |
| Product Demo + Features landing pattern (`landing`) | **Adapted** | Converted to static/interactive illustrative workflow artifacts (no autoplay video, no fabricated social proof). |
| Glassmorphism / frosted-glass surfaces & vibrant blue/orange palette (`product` SaaS default) | **Rejected** | Conflicts directly with ZeroPhase's Obsidian/Ivory/Champagne brand palette and anti-AI-slop rules. |
| Pure `#000000` OLED + neon glows (`dark-mode-oled`) | **Rejected** | Obsidian `#0B0B0E` feels warmer, more architectural, and avoids harsh halation on long reading sessions. |
| Serif body / drop caps (`editorial-grid-magazine`) | **Rejected** | Drop caps and newsprint serifs hurt technical scannability; ZeroPhase takes Swiss *grid discipline* without magazine ornamentation. |
| All-monospace UI (`Brutalist Raw` / `Terminal CLI`) | **Rejected** | Hurts readability for non-technical founders, students, and long PRDs. |
| Bento Box Grid secondary style (`product`) | **Rejected** | Replaced with functional split-panes and hairline ledgers. |
| Direct Tailwind/shadcn implementation specs (`ui-styling`) | **Deferred** | Tech stack is intentionally undecided until `ARCHITECTURE.md`. |

---

## 13. Deferred & Pending Items

1. **Concept 090 Production Assets:** Final master SVG, optical small-size favicon, and production brand assets will be prepared later.
2. **Numeric Beta Quota Thresholds & Reset Cadence:** Free-beta usage limits remain configurable; exact quotas and reset cadence will be decided during AI integration.
3. **Phosphor Icons Implementation Package & Tech Stack:** Specific Phosphor Icons package and UI component primitives will be selected during `ARCHITECTURE.md`.

