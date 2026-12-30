import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { headers } from 'next/headers';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ZeroPhase — Idea → Plan → Build',
    template: '%s · ZeroPhase',
  },
  description:
    'Architectural software planning platform that turns raw ideas into structured specs, roadmaps, and coding-agent prompts.',
};

/**
 * Minimal pre-hydration theme script (DESIGN.md §3.3, ARCHITECTURE.md §2.5).
 * Reads only the non-sensitive UI preference key `zp-theme` from localStorage.
 * Default first-visit theme is Dark Obsidian (`dark`).
 */
const THEME_INIT_SCRIPT = `(function(){try{var k='zp-theme';var v=window.localStorage.getItem(k);var t=(v==='light'||v==='dark'||v==='system')?v:'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const nonce = headerStore.get('x-nonce') ?? undefined;

  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
