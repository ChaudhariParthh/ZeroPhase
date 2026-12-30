'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export interface GoogleSignInButtonProps {
  label?: string;
  className?: string;
}

/**
 * Google-only OAuth entry point (AGENTS.md §5: Google OAuth is the only
 * active MVP authentication method). Posts to Better Auth's social sign-in
 * endpoint and follows the redirect to Google's consent screen.
 */
export function GoogleSignInButton({ label = 'Continue with Google', className }: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/sign-in/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'google', callbackURL: '/projects' }),
      });

      if (!response.ok) {
        setError('Could not start Google sign-in. Please try again.');
        setLoading(false);
        return;
      }

      const data = (await response.json()) as { url?: string; redirect?: boolean };
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError('Google sign-in did not return a redirect. Please try again.');
      setLoading(false);
    } catch {
      setError('Network error starting Google sign-in. Check your connection.');
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <Button
        variant="secondary"
        size="md"
        onClick={handleGoogleSignIn}
        loading={loading}
        className="w-full"
      >
        {loading ? 'Redirecting…' : label}
      </Button>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
