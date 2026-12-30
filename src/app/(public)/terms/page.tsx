import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms governing the ZeroPhase controlled free beta, quota boundaries, manual coding-agent workflow, and user ownership of generated artifacts.',
};

const SECTIONS = [
  {
    id: 'beta',
    title: '1. Controlled Free Beta',
    body: 'ZeroPhase is provided as-is during the controlled free beta on free-tier infrastructure. Availability may include cold starts, daily rate limits (such as 45 global / 20 per-user free-tier AI requests per day), or temporary unavailability when no eligible free model is active. No paid subscription is billed without your explicit consent.',
  },
  {
    id: 'ownership',
    title: '2. Your Content & Exports',
    body: 'You retain control over your project ideas, edited specifications, roadmaps, and exported bundles. When AI quotas are exhausted, existing documents remain readable, editable, copyable, and exportable.',
  },
  {
    id: 'honest-status',
    title: '3. Honest Execution & Self-Reported Status',
    body: 'ZeroPhase MVP does not directly execute code, access your repository, or run automated test suites. Task completions are labeled "Done (Self-Reported)" to distinguish manual user confirmation from independent automated verification.',
  },
  {
    id: 'acceptable-use',
    title: '4. Acceptable Use',
    body: 'You agree not to abuse rate limits, attempt cross-user data access, submit malicious payloads, or paste production secrets and credentials into feedback logs. Untrusted agent output is treated strictly as data.',
  },
] as const;

export default function TermsPage() {
  return (
    <div className="mx-auto grid max-w-[var(--container-public-max)] grid-cols-1 gap-10 px-4 py-14 md:px-6 md:py-20 lg:grid-cols-12">
      <aside className="lg:col-span-3">
        <div className="lg:sticky lg:top-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted">
            On this page
          </p>
          <ul className="mt-3 space-y-2 border-l border-border-subtle pl-4 text-[13px] text-foreground-secondary">
            {SECTIONS.map(sec => (
              <li key={sec.id}>
                <a href={`#${sec.id}`} className="hover:text-foreground">
                  {sec.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <article className="max-w-[72ch] lg:col-span-9">
        <p className="font-mono text-[12px] text-brand">Last updated: 2026-12-29</p>
        <h1 className="mt-2 text-[28px] font-semibold leading-[1.18] tracking-[-0.025em] text-foreground md:text-[34px]">
          Terms of Service
        </h1>
        <p className="mt-3 text-[15px] leading-[1.6] text-foreground-secondary">
          These terms apply to builders using the ZeroPhase controlled free beta.
        </p>

        <div className="mt-10 space-y-8">
          {SECTIONS.map(sec => (
            <section key={sec.id} id={sec.id} className="border-t border-border-subtle pt-6">
              <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-foreground">
                {sec.title}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-foreground-secondary">
                {sec.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
