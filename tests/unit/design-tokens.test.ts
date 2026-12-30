import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const tokensCss = readFileSync(
  path.resolve(process.cwd(), 'src/styles/tokens.css'),
  'utf-8',
);
const globalsCss = readFileSync(
  path.resolve(process.cwd(), 'src/styles/globals.css'),
  'utf-8',
);

function parseHexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex).map(channel => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('design system tokens (P02-T01)', () => {
  it('defines all required primitive brand colors', () => {
    expect(tokensCss).toContain('--zp-obsidian: #0b0b0e;');
    expect(tokensCss).toContain('--zp-ivory: #f7f5ee;');
    expect(tokensCss).toContain('--zp-champagne: #d4b074;');
    expect(tokensCss).toContain('--zp-bronze-700: #7a5d2b;');
    expect(tokensCss).toContain('--zp-amber-700: #c2410c;');
    expect(tokensCss).toContain('--zp-amber-400: #e07a47;');
    expect(tokensCss).toContain('--zp-slate-600: #475569;');
  });

  it('defines Dark default, Light, and System themes plus component tokens', () => {
    expect(tokensCss).toContain("[data-theme='dark']");
    expect(tokensCss).toContain("[data-theme='light']");
    expect(tokensCss).toContain('@media (prefers-color-scheme: light)');
    expect(tokensCss).toContain("[data-theme='system']");
    expect(tokensCss).toContain('--btn-height-md: 36px;');
    expect(tokensCss).toContain('--input-height: 38px;');
    expect(tokensCss).toContain('--topbar-height: 56px;');
    expect(tokensCss).toContain('--code-radius: var(--radius-md);');
    expect(tokensCss).toContain('--dialog-max-width: 480px;');
  });

  it('defines Inter/JetBrains Mono stacks, motion tokens, and reduced-motion rules', () => {
    expect(tokensCss).toContain('--font-sans:');
    expect(tokensCss).toContain("'Inter'");
    expect(tokensCss).toContain('--font-mono:');
    expect(tokensCss).toContain("'JetBrains Mono'");
    expect(tokensCss).toContain('--ease-arch: cubic-bezier(0.22, 1, 0.36, 1);');
    expect(tokensCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(tokensCss).toContain('animation-duration: 0.01ms !important;');
  });

  it('maps tokens into Tailwind CSS v4 and sets unobscured focus styles', () => {
    expect(globalsCss).toContain("@import 'tailwindcss';");
    expect(globalsCss).toContain("@import './tokens.css';");
    expect(globalsCss).toContain('@theme inline {');
    expect(globalsCss).toContain('--color-canvas: var(--bg-canvas);');
    expect(globalsCss).toContain('--color-brand: var(--accent-brand);');
    expect(globalsCss).toContain('scroll-padding-top: var(--scroll-padding-top);');
    expect(globalsCss).toContain(':focus-visible');
    expect(globalsCss).not.toContain('backdrop-filter');
    expect(tokensCss).not.toContain('backdrop-filter');
  });

  it('meets WCAG 2.2 AA contrast ratios across Dark Obsidian and Light Ivory', () => {
    // Dark Obsidian pairs
    expect(contrastRatio('#f7f5ee', '#0b0b0e')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#a8a69e', '#0b0b0e')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#9e9c94', '#18181d')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#d4b074', '#0b0b0e')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#d4b074', '#18181d')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#e07a47', '#0b0b0e')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#666673', '#0b0b0e')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#666673', '#18181d')).toBeGreaterThanOrEqual(3.0);

    // Light Ivory pairs
    expect(contrastRatio('#0b0b0e', '#f7f5ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#475569', '#f7f5ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#525a66', '#f7f5ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#7a5d2b', '#f7f5ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#c2410c', '#f7f5ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#767b84', '#f7f5ee')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#767b84', '#ffffff')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#ffffff', '#dc2626')).toBeGreaterThanOrEqual(4.5);
  });
});
