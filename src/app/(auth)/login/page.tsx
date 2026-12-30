import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ZeroPhaseMark } from '@/components/brand/ZeroPhaseMark';
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button';
import { getSession } from '@/server/auth/session';

export const metadata: Metadata = {
  title: 'Sign in — ZeroPhase',
};

export const dynamic = 'force-dynamic';

/**
 * Google-only login (P05-T04). No email/password forms, no forgot-password
 * routes (AGENTS.md §5: email/password deferred; Google OAuth is the only
 * active MVP auth method).
 */
export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect('/projects');
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-[420px]">
        <div className="flex flex-col items-center text-center">
          <ZeroPhaseMark size={40} variant="accent" />
          <h1 className="mt-6 text-[24px] font-semibold tracking-[-0.01em] text-foreground">
            Sign in to ZeroPhase
          </h1>
          <p className="mt-2 text-[14px] leading-[1.6] text-foreground-secondary">
            Plan software with structured discovery, blueprint documents, and
            coding-agent prompts — from idea to build.
          </p>
        </div>

        <div className="mt-8">
          <GoogleSignInButton />
        </div>

        <p className="mt-6 text-center text-[13px] leading-[1.6] text-foreground-tertiary">
          By continuing you agree to the{' '}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            Privacy Policy
          </Link>
          . Google account only — no password sign-up in the free beta.
        </p>

        <p className="mt-4 text-center text-[13px] text-foreground-tertiary">
          New here?{' '}
          <Link href="/signup" className="text-foreground underline underline-offset-2">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
