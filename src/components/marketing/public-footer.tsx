import Link from 'next/link';
import { ZeroPhaseLockup } from '@/components/brand';

export function PublicFooter() {
  return (
    <footer
      data-theme="dark"
      className="border-t border-[#2e2e36] bg-[#0b0b0e] py-10 text-[#a8a69e]"
    >
      <div className="mx-auto flex max-w-[var(--container-public-max)] flex-col gap-6 px-4 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex flex-col gap-1.5">
          <ZeroPhaseLockup markSize={20} variant="accent" />
          <p className="font-mono text-[12px] text-[#9e9c94]">
            Idea → Plan → Build · Controlled Free Beta (₹0 Target)
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-[13px]">
          <Link href="/workflow" className="hover:text-[#f7f5ee]">
            Workflow Demo
          </Link>
          <Link href="/privacy" className="hover:text-[#f7f5ee]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#f7f5ee]">
            Terms
          </Link>
          <Link href="/login" className="hover:text-[#f7f5ee]">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
