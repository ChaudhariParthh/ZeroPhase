'use client';

import * as React from 'react';
import { Monitor, Moon, Sun } from '@phosphor-icons/react';
import {
  DEFAULT_THEME_PREFERENCE,
  type ThemePreference,
} from '@/shared/constants/statuses';
import { cn } from '@/shared/utils/cn';

const STORAGE_KEY = 'zp-theme';

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  dark: 'light',
  light: 'system',
  system: 'dark',
};

const THEME_LABELS: Record<ThemePreference, string> = {
  dark: 'Dark theme',
  light: 'Light theme',
  system: 'System theme',
};

function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): ThemePreference {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light' || attr === 'system') {
    return attr;
  }
  return DEFAULT_THEME_PREFERENCE;
}

function getServerThemeSnapshot(): ThemePreference {
  return DEFAULT_THEME_PREFERENCE;
}

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const theme = React.useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const cycleTheme = () => {
    const next = NEXT_THEME[theme];
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  };

  const Icon = theme === 'light' ? Sun : theme === 'system' ? Monitor : Moon;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`Switch theme (current: ${THEME_LABELS[theme]})`}
      title={THEME_LABELS[theme]}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle bg-transparent text-foreground-secondary transition-colors duration-[var(--duration-fast)] ease-[var(--ease-arch)] hover:border-border-control hover:bg-surface-elevated hover:text-foreground',
        className,
      )}
    >
      <Icon size={16} weight="regular" aria-hidden="true" />
    </button>
  );
}
