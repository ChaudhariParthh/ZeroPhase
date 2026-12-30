'use client';

import * as React from 'react';
import { Check, Copy } from '@phosphor-icons/react';
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';

const WORKFLOW_STEPS = [
  {
    id: '1',
    short: '1. Idea',
    title: 'Capture raw software idea',
    detail: 'Describe the problem, objectives, constraints, target audience, and your technical experience level so discovery questions adapt accordingly.',
    artifact: 'Title: ZeroPhase\nStage: discovery\nExperience: intermediate\nTarget Agent: cursor',
  },
  {
    id: '2',
    short: '2. Discovery',
    title: 'Structured AI requirement discovery',
    detail: 'Answer 3–6 focused questions per round (with suggested defaults and optional skips). Completed rounds stay preserved as auditable history.',
    artifact: 'Round 1 (3 questions):\n- Who is the single project owner in MVP?\n- Which auth method ships first?\n- What is the strict monthly operating budget?',
  },
  {
    id: '3',
    short: '3. Scope Gate',
    title: 'Approve Product Definition & MVP scope',
    detail: 'Review Confirmed Requirements, In-Scope MVP, Out-of-Scope, and Assumptions. Explicit human approval unlocks PRD.md generation.',
    artifact: 'Status: approved\nDecision Log: scope_approval recorded\nUnlocked: PRD.md generation',
  },
  {
    id: '4',
    short: '4. PRD',
    title: 'Generate & approve PRD.md',
    detail: 'Grounded directly in the approved Product Definition. Immutable version history records every AI draft and manual edit.',
    artifact: 'PRD.md v1 · Approved\nDownstream unlocked: DESIGN.md, ARCHITECTURE.md',
  },
  {
    id: '5',
    short: '5. Design & Arch',
    title: 'Generate DESIGN.md & ARCHITECTURE.md',
    detail: 'Both read approved PRD.md. Any upstream edit marks descendants Out of Sync without overwriting your text.',
    artifact: 'DESIGN.md v1 (Obsidian/Ivory/Champagne)\nARCHITECTURE.md v1 (Next.js modular monolith)',
  },
  {
    id: '6',
    short: '6. DB, API & Agents',
    title: 'Complete DATABASE.md, API.md & AGENTS.md',
    detail: 'Each doc tracks exact upstream version snapshots. DATABASE.md depends on both DESIGN.md and ARCHITECTURE.md.',
    artifact: 'DATABASE.md: 23 tables · PG 15+\nAPI.md: 45 active logical endpoints\nAGENTS.md: Coding-agent guardrails',
  },
  {
    id: '7',
    short: '7. Roadmap',
    title: 'Unlock phased implementation roadmap',
    detail: 'Strictly locked until all 6 blueprint docs are approved and dependency-synchronized. Acyclic task dependencies are validated server-side.',
    artifact: 'Gate: 6/6 approved & synchronized\nRoadmap v1: 14 phases · 73 tasks\nProgress label: Done (Self-Reported)',
  },
  {
    id: '8',
    short: '8. Prompts',
    title: 'Generate agent-tailored coding prompt',
    detail: 'Choose a task and coding agent (Codex, Antigravity, Cursor, Claude Code, Generic). Copy the prompt directly into your IDE.',
    artifact: 'Target: Codex\nContext: PRD §FR-015, DATABASE §17–20\nManual step: Copy -> Run in IDE -> Return output',
  },
  {
    id: '9',
    short: '9. Feedback',
    title: 'Submit output & iterate safely',
    detail: 'Paste errors or summaries (capped at 50 KB, secrets redacted). AI diagnoses gaps and produces a chained follow-up prompt without ever auto-marking tasks verified.',
    artifact: 'Feedback: error_log (untrusted data framed)\nFollow-up: Prompt Iteration #2 linked via parent_prompt_id\nTask status: updated manually by user only',
  },
] as const;

export function WorkflowDemo() {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <Tabs defaultValue="1" className="w-full">
      <TabsList aria-label="9-step workflow demonstration">
        {WORKFLOW_STEPS.map(step => (
          <TabsTrigger key={step.id} value={step.id}>
            {step.short}
          </TabsTrigger>
        ))}
      </TabsList>

      {WORKFLOW_STEPS.map(step => (
        <TabsContent key={step.id} value={step.id} className="pt-8">
          <div className="grid grid-cols-1 gap-8 border-b border-border-subtle pb-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-brand">
                Step 0{step.id} of 09 · Illustrative example
              </p>
              <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.015em] text-foreground">
                {step.title}
              </h2>
              <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.6] text-foreground-secondary">
                {step.detail}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-[var(--radius-md)] border border-border-subtle bg-code">
                <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-foreground-muted">
                    ZeroPhase Artifact Preview
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(step.id, step.artifact)}
                  >
                    {copiedId === step.id ? (
                      <>
                        <Check size={14} aria-hidden="true" className="text-success" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap p-4 font-mono text-[13px] leading-[1.65] text-foreground">
                  {step.artifact}
                </pre>
              </div>
              <span className="sr-only" aria-live="polite">
                {copiedId === step.id ? `Step ${step.id} artifact copied` : ''}
              </span>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
