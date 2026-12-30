import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/ssr';
import { WorkflowDemo } from '@/components/marketing/workflow-demo';
import { Button } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Workflow Demonstration',
  description:
    'Static 9-step walkthrough showing how ZeroPhase takes a raw software idea through discovery, 6 blueprint documents, roadmap unlock, and iterative coding-agent prompts.',
};

export default function WorkflowPage() {
  return (
    <div className="mx-auto max-w-[var(--container-public-max)] px-4 py-14 md:px-6 md:py-20">
      <div className="max-w-[68ch]">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brand">
          Static Interactive Walkthrough · No Account Required
        </p>
        <h1 className="mt-3 text-[28px] font-semibold leading-[1.16] tracking-[-0.025em] text-foreground md:text-[36px]">
          Inside the 9-step ZeroPhase workflow.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-foreground-secondary md:text-[16px]">
          Use the keyboard-navigable tabs below (Arrow Left / Arrow Right) to inspect
          every approval gate and artifact, using ZeroPhase itself as the illustrative
          example.
        </p>
      </div>

      <div className="mt-10">
        <WorkflowDemo />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-8">
        <p className="text-[14px] text-foreground-secondary">
          Ready to plan your own project in the controlled free beta?
        </p>
        <Button variant="urgent" asChild>
          <Link href="/login">
            <span>Sign in with Google</span>
            <ArrowRight size={14} weight="regular" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
