'use client';

import * as React from 'react';
import {
  ChatText,
  Check,
  CheckCircle,
  Circle,
  Code,
  Copy,
  FileText,
  GitBranch,
  Layout,
  Lock,
  Stack,
} from '@phosphor-icons/react';
import { ZeroPhaseLockup } from '@/components/brand';
import { cn } from '@/shared/utils/cn';

type PreviewTabId = 'workspace' | 'documents' | 'roadmap' | 'prompts' | 'feedback';

const PREVIEW_TABS: Array<{
  id: PreviewTabId;
  label: string;
  Icon: typeof Layout;
}> = [
  { id: 'workspace', label: 'Project workspace', Icon: Layout },
  { id: 'documents', label: 'Blueprint documents', Icon: Stack },
  { id: 'roadmap', label: 'Implementation roadmap', Icon: GitBranch },
  { id: 'prompts', label: 'Coding prompts', Icon: Code },
  { id: 'feedback', label: 'Iterative feedback', Icon: ChatText },
];

const SAMPLE_DOCS = [
  { file: 'PRD.md', desc: 'Product requirements', status: 'approved' as const },
  { file: 'DESIGN.md', desc: 'UI/UX and design system', status: 'approved' as const },
  { file: 'ARCHITECTURE.md', desc: 'System design and stack', status: 'draft' as const },
  { file: 'DATABASE.md', desc: 'Data model and schema', status: 'locked' as const },
  { file: 'API.md', desc: 'Endpoints and contracts', status: 'locked' as const },
  { file: 'AGENTS.md', desc: 'Coding rules and guardrails', status: 'locked' as const },
];

const SAMPLE_PROMPT = `Task: P04-T02 — Implement Drizzle schema (Domains A–C)
Context: DATABASE.md §3.1–3.3 · PRD.md §FR-001..FR-014
Constraints:
- PostgreSQL 15+ via drizzle-orm/node-postgres
- Composite FKs (entity_id, project_id) on child tables
- Preserve text + CHECK constraints (no native ENUMs)
Acceptance Criteria:
- All 12 tables match DATABASE.md column definitions
- tsc --noEmit and drizzle-kit generate succeed`;

export function ProductInAction() {
  const [activeTab, setActiveTab] = React.useState<PreviewTabId>('workspace');
  const [copied, setCopied] = React.useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_PROMPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
      {/* Vertical tab selector */}
      <div className="lg:col-span-4">
        <div
          role="tablist"
          aria-label="Product preview views"
          aria-orientation="vertical"
          className="flex flex-col border-l border-[#d8d3c5]"
        >
          {PREVIEW_TABS.map(({ id, label, Icon }, index) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                id={`preview-tab-${id}`}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls={`preview-panel-${id}`}
                onClick={() => setActiveTab(id)}
                onKeyDown={event => {
                  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                    event.preventDefault();
                    const next = PREVIEW_TABS[(index + 1) % PREVIEW_TABS.length]!;
                    setActiveTab(next.id);
                    document.getElementById(`preview-tab-${next.id}`)?.focus();
                  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                    event.preventDefault();
                    const prev =
                      PREVIEW_TABS[(index - 1 + PREVIEW_TABS.length) % PREVIEW_TABS.length]!;
                    setActiveTab(prev.id);
                    document.getElementById(`preview-tab-${prev.id}`)?.focus();
                  }
                }}
                className={cn(
                  'flex items-center gap-3 border-l-2 py-3.5 pl-4 pr-3 text-left text-[14px] font-medium transition-colors duration-[var(--duration-fast)] ease-[var(--ease-arch)]',
                  isActive
                    ? '-ml-[1px] border-[#c2410c] bg-[#efece3] text-[#0b0b0e]'
                    : 'border-transparent text-[#475569] hover:bg-[#efece3]/60 hover:text-[#0b0b0e]',
                )}
              >
                <Icon
                  size={16}
                  weight="regular"
                  aria-hidden="true"
                  className={isActive ? 'text-[#c2410c]' : 'text-[#525a66]'}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 pl-4 font-mono text-[11px] uppercase tracking-[0.04em] text-[#525a66]">
          Illustrative example · ZeroPhase
        </p>
      </div>

      {/* Framed dark-mode workspace preview */}
      <div
        data-theme="dark"
        id={`preview-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`preview-tab-${activeTab}`}
        className="overflow-hidden rounded-[var(--radius-lg)] border border-[#2e2e36] bg-[#0b0b0e] text-[#f7f5ee] lg:col-span-8"
      >
        {/* Mock chrome bar */}
        <div className="flex items-center justify-between border-b border-[#2e2e36] bg-[#121216] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <ZeroPhaseLockup markSize={18} variant="accent" />
            <span className="font-mono text-[11px] text-[#9e9c94]">
              Projects / <span className="text-[#f7f5ee]">ZeroPhase</span>
            </span>
          </div>
          <span className="rounded-[var(--radius-sm)] border border-[#d4b074]/40 bg-[#d4b074]/10 px-2 py-0.5 font-mono text-[11px] text-[#d4b074]">
            Illustrative example
          </span>
        </div>

        <div className="grid min-h-[340px] grid-cols-1 md:grid-cols-[176px_1fr]">
          {/* Mini left rail */}
          <div className="hidden border-r border-[#2e2e36] bg-[#121216]/60 p-3 text-[12px] md:flex md:flex-col md:gap-1">
            {['Overview', 'Discovery', 'Documents', 'Roadmap', 'Prompts', 'History'].map(
              item => (
                <div
                  key={item}
                  className={cn(
                    'rounded-[var(--radius-xs)] px-2.5 py-1.5 font-medium',
                    (activeTab === 'workspace' && item === 'Overview') ||
                      (activeTab === 'documents' && item === 'Documents') ||
                      (activeTab === 'roadmap' && item === 'Roadmap') ||
                      (activeTab === 'prompts' && item === 'Prompts') ||
                      (activeTab === 'feedback' && item === 'History')
                      ? 'bg-[#18181d] text-[#f7f5ee]'
                      : 'text-[#9e9c94]',
                  )}
                >
                  {item}
                </div>
              ),
            )}
          </div>

          {/* Main preview body */}
          <div className="flex flex-col gap-5 p-5">
            {activeTab === 'workspace' && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[17px] font-semibold text-[#f7f5ee]">
                      ZeroPhase — Software Planning Platform
                    </h3>
                    <p className="mt-1 text-[13px] text-[#a8a69e]">
                      Turn raw ideas into specs, phased roadmaps, and agent-ready prompts.
                    </p>
                  </div>
                  <span className="rounded-[var(--radius-sm)] bg-[#d4b074] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0b0b0e]">
                    Planning
                  </span>
                </div>

                {/* Compact stepper */}
                <div className="flex flex-wrap items-center gap-2 border-y border-[#2e2e36] py-3 font-mono text-[11px]">
                  {['Idea', 'Discovery', 'Scope', 'Documents', 'Roadmap', 'Build'].map(
                    (step, idx) => (
                      <React.Fragment key={step}>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1',
                            idx < 3
                              ? 'text-[#6ee7b7]'
                              : idx === 3
                                ? 'text-[#d4b074]'
                                : 'text-[#9e9c94]',
                          )}
                        >
                          {idx < 3 ? (
                            <CheckCircle size={12} weight="regular" aria-hidden="true" />
                          ) : (
                            <Circle size={12} weight="regular" aria-hidden="true" />
                          )}
                          {step}
                        </span>
                        {idx < 5 && <span className="text-[#2e2e36]">→</span>}
                      </React.Fragment>
                    ),
                  )}
                </div>

                <div>
                  <p className="mb-2.5 text-[12px] font-medium text-[#a8a69e]">
                    Blueprint Documents (2/6 approved)
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {SAMPLE_DOCS.map(doc => (
                      <div
                        key={doc.file}
                        className="rounded-[var(--radius-sm)] border border-[#2e2e36] bg-[#121216] p-3"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[12px] font-medium text-[#f7f5ee]">
                            {doc.file}
                          </span>
                          {doc.status === 'approved' ? (
                            <CheckCircle size={13} className="text-[#6ee7b7]" aria-hidden="true" />
                          ) : doc.status === 'draft' ? (
                            <FileText size={13} className="text-[#93c5fd]" aria-hidden="true" />
                          ) : (
                            <Lock size={13} className="text-[#9e9c94]" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-[#9e9c94]">{doc.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'documents' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#2e2e36] pb-3">
                  <span className="font-mono text-[13px] font-medium text-[#f7f5ee]">
                    ARCHITECTURE.md · v2
                  </span>
                  <span className="font-mono text-[11px] text-[#93c5fd]">Needs Review</span>
                </div>
                <div className="space-y-2 rounded-[var(--radius-md)] border border-[#2e2e36] bg-[#141419] p-4 font-mono text-[12px] leading-[1.6] text-[#a8a69e]">
                  <p className="text-[#f7f5ee]"># System Architecture</p>
                  <p>- Modular monolith: Next.js App Router + TypeScript strict</p>
                  <p>- Database: Neon PostgreSQL 15+ via Drizzle ORM</p>
                  <p>- Auth: Better Auth (Google OAuth only in MVP)</p>
                  <p>- AI: OpenRouter Free (:free allowlist) behind AiGateway</p>
                </div>
                <p className="text-[12px] text-[#9e9c94]">
                  Dependency snapshot: linked to approved PRD.md v1 &amp; DESIGN.md v1.
                </p>
              </div>
            )}

            {activeTab === 'roadmap' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#2e2e36] pb-3">
                  <span className="text-[14px] font-semibold text-[#f7f5ee]">
                    Phase 04 — Database Schema &amp; Migrations
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#d4b074]">
                    User-Reported
                  </span>
                </div>
                {[
                  { code: 'TASK-01', title: 'Configure pg.Pool & drizzle.config.ts', state: 'Done (Self-Reported)', color: 'text-[#6ee7b7]' },
                  { code: 'TASK-02', title: 'Define Domains A–C (12 tables)', state: 'In Progress', color: 'text-[#d4b074]' },
                  { code: 'TASK-03', title: 'Define Domains D–F (11 tables)', state: 'Blocked by TASK-02', color: 'text-[#e07a47]' },
                ].map(task => (
                  <div
                    key={task.code}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e2e36] py-2.5 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[12px] text-[#9e9c94]">{task.code}</span>
                      <span className="text-[#f7f5ee]">{task.title}</span>
                    </div>
                    <span className={cn('font-mono text-[11px]', task.color)}>
                      {task.state}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'prompts' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[12px] text-[#d4b074]">
                    Target Agent: Cursor · Context: 2 approved excerpts
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[#666673] px-2.5 py-1 font-mono text-[11px] text-[#f7f5ee] hover:bg-[#18181d]"
                  >
                    {copied ? (
                      <>
                        <Check size={12} aria-hidden="true" className="text-[#6ee7b7]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy prompt</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-md)] border border-[#2e2e36] bg-[#141419] p-4 font-mono text-[12px] leading-[1.65] text-[#f7f5ee]">
                  {SAMPLE_PROMPT}
                </pre>
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Sample prompt copied to clipboard' : ''}
                </span>
                <p className="text-[12px] text-[#9e9c94]">
                  Manual workflow: paste into your coding agent, then return with output or errors.
                </p>
              </div>
            )}

            {activeTab === 'feedback' && (
              <div className="flex flex-col gap-3">
                <p className="font-mono text-[12px] text-[#9e9c94]">
                  Iteration #2 · Untrusted agent output analyzed
                </p>
                <div className="rounded-[var(--radius-md)] border border-[#2e2e36] bg-[#141419] p-3 font-mono text-[12px] text-[#fca5a5]">
                  ERROR: foreign key constraint &quot;fk_doc_ver&quot; cannot be implemented (missing UNIQUE(id, project_id))
                </div>
                <div className="rounded-[var(--radius-md)] border border-[#d4b074]/40 bg-[#18181d] p-3 text-[13px] text-[#f7f5ee]">
                  <p className="font-medium text-[#d4b074]">Diagnosis &amp; Follow-Up</p>
                  <p className="mt-1 text-[12px] text-[#a8a69e]">
                    Add UNIQUE (id, project_id) on parent table `project_documents` before adding the composite foreign key. Copy Iteration #2 prompt to apply cleanly.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
