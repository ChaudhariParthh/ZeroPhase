import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ZeroPhaseMark } from '@/components/brand/ZeroPhaseMark';
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button';
import { getSession } from '@/server/auth/session';

export const metadata: Metadata = {
  title: 'Create account — ZeroPhase',
};

export const dynamic = 'force-dynamic';

export default async function SignupPage() {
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
            Get started with ZeroPhase
          </h1>
          <p className="mt-2 text-[14px] leading-[1.6] text-foreground-secondary">
            Connect your Google account to start your ₹0 controlled-beta workspace.
          </p>
        </div>

        <div className="mt-8">
          <GoogleSignInButton label="Continue with Google to Sign Up" />
        </div>

        <p className="mt-6 text-center text-[13px] leading-[1.6] text-foreground-tertiary">
          Zero password required. Secured by Google OAuth and Better Auth with
          minimized session telemetry.
        </p>

        <p className="mt-4 text-center text-[13px] text-foreground-tertiary">
          Already have an account?{' '}
          <Link href="/login" className="text-foreground underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
