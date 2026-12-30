import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Transparent privacy disclosures for the ZeroPhase controlled free beta: Google OAuth, privacy-minimized sessions, OpenRouter non-training routing, export and deletion rights.',
};

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview & Beta Target',
    body: 'ZeroPhase operates as a controlled free beta targeting ₹0 monthly operating cost using free-tier infrastructure (Neon PostgreSQL Free, Render Free, OpenRouter Free). We collect only the minimum data needed to run your single-owner software planning workspace.',
  },
  {
    id: 'auth',
    title: '2. Authentication & Session Minimization',
    body: 'MVP authentication uses Google OAuth via Better Auth with minimal scopes (openid, email, profile). Email/password login and transactional email are deferred. We disable IP address storage on session rows (disableIpTracking: true) and null out user-agent strings before persistence. Rate limiting uses keyed HMAC-SHA-256 hashes rather than raw IP addresses.',
  },
  {
    id: 'ai-processing',
    title: '3. AI Processing & Non-Training Routing',
    body: 'Local development and automated tests use mock mode with zero external AI calls. In live beta mode, requests route exclusively through explicitly allowlisted OpenRouter :free models with OPENROUTER_DYNAMIC_ROUTER_ENABLED=false and non-training/data-collection-denied routing enforced. Do not paste production secrets or API keys into prompts or feedback logs.',
  },
  {
    id: 'storage',
    title: '4. Browser Storage Policy',
    body: 'Persistent localStorage is strictly limited to non-sensitive UI preferences (such as theme selection: dark, light, or system). Sensitive project content and drafts are kept in memory or optional tab-scoped sessionStorage cleared on sign-out.',
  },
  {
    id: 'rights',
    title: '5. Export & Account Deletion Rights',
    body: 'You can export individual Markdown documents, a full project blueprint ZIP, or a secret-free account export bundle. Deleting your account requires explicit confirmation plus a fresh Google OAuth session and cascades removal of all owned projects, documents, roadmaps, prompts, and sessions.',
  },
] as const;

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-3 text-[15px] leading-[1.6] text-foreground-secondary">
          This policy explains what data ZeroPhase stores and how it is protected during
          the controlled free beta.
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
