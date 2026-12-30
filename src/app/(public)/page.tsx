import Link from 'next/link';
import {
  ArrowRight,
  ClipboardText,
  Code,
  FileText,
  GitBranch,
  Lightbulb,
  ListChecks,
  MagnifyingGlass,
  Play,
  SquaresFour,
  Stack,
  TerminalWindow,
} from '@phosphor-icons/react/ssr';
import { HeroBlocksVisual } from '@/components/brand';
import { ProductInAction } from '@/components/marketing/product-in-action';
import { Button } from '@/components/ui';

const HERO_ANCHORS = [
  { label: 'Structured planning', Icon: Lightbulb },
  { label: 'AI-powered discovery', Icon: MagnifyingGlass },
  { label: 'Blueprint documents', Icon: FileText },
  { label: 'Actionable prompts', Icon: TerminalWindow },
] as const;

const WORKFLOW_STEPS = [
  {
    num: '1. Describe',
    desc: 'Share your idea, goals, constraints and audience.',
    Icon: Lightbulb,
    highlight: false,
  },
  {
    num: '2. Discover',
    desc: 'Answer context-aware questions to refine requirements.',
    Icon: ClipboardText,
    highlight: false,
  },
  {
    num: '3. Generate',
    desc: 'Get complete blueprint documents (PRD, Design, Architecture, Database, API, Agents).',
    Icon: Stack,
    highlight: false,
  },
  {
    num: '4. Plan',
    desc: 'Receive a phased roadmap with tasks, dependencies and acceptance criteria.',
    Icon: ListChecks,
    highlight: false,
  },
  {
    num: '5. Build',
    desc: 'Use personalized coding prompts and iterate with feedback from your coding agent.',
    Icon: Code,
    highlight: true,
  },
] as const;

const CAPABILITIES = [
  {
    title: 'Requirement Discovery',
    desc: 'Uncover missing details with context-aware AI questions.',
    Icon: MagnifyingGlass,
  },
  {
    title: 'Blueprint Suite',
    desc: 'Get PRD, Design, Architecture, Database, API and Agent rules in a consistent flow.',
    Icon: Stack,
  },
  {
    title: 'Implementation Roadmap',
    desc: 'A clear, phased plan with tasks, dependencies and acceptance criteria.',
    Icon: GitBranch,
  },
  {
    title: 'Coding Prompts',
    desc: 'Task-specific, agent-ready prompts for Codex, Antigravity, Cursor and more.',
    Icon: Code,
  },
  {
    title: 'Project Workspace',
    desc: 'Keep your idea, documents, progress and prompt history in one place.',
    Icon: SquaresFour,
  },
] as const;

/**
 * Authoritative 7-band alternating Obsidian / Ivory landing page
 * matching `design-references/landing-page.webp` and `DESIGN.md` §8.1.
 */
export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Band 1: Hero (Obsidian) */}
      <section data-theme="dark" className="bg-[#0b0b0e] text-[#f7f5ee]">
        <div className="mx-auto grid max-w-[var(--container-public-max)] grid-cols-1 gap-10 px-4 pb-12 pt-14 md:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-16 lg:pt-20">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#d4b074]" aria-hidden="true" />
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#d4b074]">
                AI-Powered Planning Platform
              </p>
            </div>
            <h1 className="mt-5 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#f7f5ee] md:text-[48px]">
              Turn ideas into structured development{' '}
              <span className="italic text-[#f7f5ee]">plans.</span>
            </h1>
            <p className="mt-5 max-w-[50ch] text-[15px] leading-[1.6] text-[#a8a69e] md:text-[16px]">
              Transform raw software ideas into clear requirements, blueprint documents,
              implementation roadmaps and coding prompts — before you start building.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button variant="urgent" size="hero" asChild>
                <Link href="/login">
                  <span>Start for free (Beta)</span>
                  <ArrowRight size={15} weight="regular" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="secondary"
                size="hero"
                asChild
                className="border-[#666673] text-[#f7f5ee] hover:bg-[#18181d]"
              >
                <Link href="/workflow">
                  <span>See the workflow</span>
                  <Play size={14} weight="regular" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <HeroBlocksVisual />
          </div>
        </div>

        {/* Hero anchor strip */}
        <div className="border-t border-[#2e2e36]">
          <div className="mx-auto grid max-w-[var(--container-public-max)] grid-cols-2 md:grid-cols-4">
            {HERO_ANCHORS.map(({ label, Icon }, idx) => (
              <div
                key={label}
                className={`flex items-center gap-2.5 px-4 py-4 text-[13px] font-medium text-[#f7f5ee] md:px-6 ${
                  idx > 0 ? 'md:border-l md:border-[#2e2e36]' : ''
                }`}
              >
                <Icon size={16} weight="regular" aria-hidden="true" className="shrink-0 text-[#d4b074]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 2: The Problem (Ivory) */}
      <section id="problem" data-theme="light" className="bg-[#f7f5ee] py-16 text-[#0b0b0e] md:py-24">
        <div className="mx-auto grid max-w-[var(--container-public-max)] grid-cols-1 gap-8 px-4 md:px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6 lg:border-r lg:border-[#d8d3c5] lg:pr-10">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#7a5d2b]">
              The Problem
            </p>
            <h2 className="mt-3 text-[26px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#0b0b0e] md:text-[32px]">
              Building with AI is fast. But without a plan, it often leads to rework.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="max-w-[54ch] text-[16px] leading-[1.65] text-[#475569] md:text-[18px]">
              Most builders jump straight into coding — with unclear requirements, missing
              technical decisions and no structured roadmap. ZeroPhase brings{' '}
              <span className="italic text-[#7a5d2b]">
                structure, clarity and direction
              </span>{' '}
              before implementation.
            </p>
          </div>
        </div>
      </section>

      {/* Band 3: The Workflow (Obsidian) */}
      <section data-theme="dark" className="bg-[#0b0b0e] py-16 text-[#f7f5ee] md:py-24">
        <div className="mx-auto max-w-[var(--container-public-max)] px-4 md:px-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#d4b074]">
            The Workflow
          </p>
          <h2 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#f7f5ee] md:text-[34px]">
            Idea → Plan → Build
          </h2>
          <p className="mt-2 max-w-[56ch] text-[15px] text-[#a8a69e]">
            A systematic flow that turns your idea into a build-ready development blueprint.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map(({ num, desc, Icon, highlight }) => (
              <div
                key={num}
                className={`flex flex-col gap-3 rounded-[var(--radius-md)] border p-5 ${
                  highlight
                    ? 'border-[#d4b074] bg-[#18181d]'
                    : 'border-[#2e2e36] bg-[#121216]'
                }`}
              >
                <Icon
                  size={20}
                  weight="regular"
                  aria-hidden="true"
                  className={highlight ? 'text-[#d4b074]' : 'text-[#a8a69e]'}
                />
                <h3 className="text-[15px] font-semibold text-[#f7f5ee]">{num}</h3>
                <p className="text-[13px] leading-[1.55] text-[#a8a69e]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Product in Action (Ivory) */}
      <section id="preview" data-theme="light" className="bg-[#f7f5ee] py-16 text-[#0b0b0e] md:py-24">
        <div className="mx-auto max-w-[var(--container-public-max)] px-4 md:px-6">
          <div className="mb-10 max-w-[64ch]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#7a5d2b]">
              Product in Action
            </p>
            <h2 className="mt-3 text-[26px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#0b0b0e] md:text-[32px]">
              From a raw idea to a build-ready project.
            </h2>
          </div>
          <ProductInAction />
        </div>
      </section>

      {/* Band 5: Key Capabilities (Obsidian) */}
      <section id="capabilities" data-theme="dark" className="bg-[#0b0b0e] py-16 text-[#f7f5ee] md:py-24">
        <div className="mx-auto max-w-[var(--container-public-max)] px-4 md:px-6">
          <div className="max-w-[60ch]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#d4b074]">
              Key Capabilities
            </p>
            <h2 className="mt-3 text-[26px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#f7f5ee] md:text-[32px]">
              Everything you need to plan and build better software with AI.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {CAPABILITIES.map(({ title, desc, Icon }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[#2e2e36] bg-[#121216] p-5"
              >
                <Icon size={18} weight="regular" aria-hidden="true" className="text-[#d4b074]" />
                <h3 className="text-[14px] font-semibold text-[#f7f5ee]">{title}</h3>
                <p className="text-[13px] leading-[1.55] text-[#a8a69e]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 6: Final CTA (Ivory) */}
      <section id="beta-cta" data-theme="light" className="bg-[#f7f5ee] py-16 text-[#0b0b0e] md:py-24">
        <div className="mx-auto grid max-w-[var(--container-public-max)] grid-cols-1 gap-8 px-4 md:px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#0b0b0e] md:text-[36px]">
              Start turning your ideas into build-ready plans.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-[1.6] text-[#475569]">
              Join the controlled free beta (₹0 operating target) and plan your next
              software project with structure, clarity and the right AI prompts.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="urgent" size="hero" asChild>
                <Link href="/login">
                  <span>Get started for free (Beta)</span>
                  <ArrowRight size={15} weight="regular" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="secondary"
                size="hero"
                asChild
                className="border-[#767b84] text-[#0b0b0e] hover:bg-[#efece3]"
              >
                <Link href="/workflow">
                  <span>View full workflow</span>
                  <Play size={14} weight="regular" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
