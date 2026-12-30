'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, List } from '@phosphor-icons/react';
import { ZeroPhaseLockup } from '@/components/brand';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  ThemeToggle,
} from '@/components/ui';

const NAV_ITEMS = [
  { href: '/#problem', label: 'Product' },
  { href: '/workflow', label: 'Workflow' },
  { href: '/#capabilities', label: 'Features' },
  { href: '/#preview', label: 'Docs' },
  { href: '/#beta-cta', label: 'Pricing (Beta)' },
] as const;

export function PublicHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 h-[var(--topbar-height)] border-b border-[#2e2e36] bg-[#0b0b0e] text-[#f7f5ee]" data-theme="dark">
      <div className="mx-auto flex h-full max-w-[var(--container-public-max)] items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="shrink-0 rounded-[var(--radius-sm)]">
          <ZeroPhaseLockup markSize={24} variant="accent" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_ITEMS.map(item => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13px] font-medium text-[#a8a69e] transition-colors duration-[var(--duration-fast)] hover:text-[#f7f5ee]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle className="border-[#2e2e36] text-[#a8a69e] hover:border-[#666673] hover:bg-[#18181d] hover:text-[#f7f5ee]" />
          <Button variant="secondary" size="sm" asChild className="border-[#666673] text-[#f7f5ee] hover:bg-[#18181d]">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button variant="urgent" size="sm" asChild>
            <Link href="/login">
              <span>Get started</span>
              <ArrowRight size={14} weight="regular" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle className="border-[#2e2e36] text-[#a8a69e] hover:border-[#666673] hover:bg-[#18181d] hover:text-[#f7f5ee]" />
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="text-[#f7f5ee] hover:bg-[#18181d]"
              >
                <List size={20} weight="regular" aria-hidden="true" />
              </Button>
            </DrawerTrigger>
            <DrawerContent side="right" className="border-[#2e2e36] bg-[#0b0b0e] text-[#f7f5ee]" data-theme="dark">
              <DrawerTitle>Navigation</DrawerTitle>
              <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-1">
                {NAV_ITEMS.map(item => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-[var(--radius-sm)] px-3 py-3 text-[15px] font-medium text-[#f7f5ee] hover:bg-[#18181d]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-2.5 border-t border-[#2e2e36] pt-6">
                <Button variant="secondary" asChild className="w-full border-[#666673] text-[#f7f5ee]">
                  <Link href="/login" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button variant="urgent" asChild className="w-full">
                  <Link href="/login" onClick={() => setOpen(false)}>
                    <span>Get started</span>
                    <ArrowRight size={14} weight="regular" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
