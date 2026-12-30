import { cn } from '@/shared/utils/cn';

export interface ZeroPhaseMarkProps {
  className?: string;
  size?: number;
  variant?: 'mono' | 'accent';
  title?: string;
}

/**
 * Placeholder inline geometry for Concept 090 (DESIGN.md §2.1).
 * Three ascending 30-degree isometric architectural blocks (Idea -> Plan -> Build).
 * Production master SVG / optical favicon / app icons remain deferred.
 */
export function ZeroPhaseMark({
  className,
  size = 24,
  variant = 'accent',
  title = 'ZeroPhase',
}: ZeroPhaseMarkProps) {
  const isAccent = variant === 'accent';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Block 1: Idea (lowest foundation block) */}
      <polygon
        points="2,21 7,18.2 12,21 7,23.8"
        fill={isAccent ? 'var(--zp-ivory)' : 'currentColor'}
        fillOpacity={isAccent ? 0.85 : 0.72}
      />
      <polygon
        points="2,21 7,23.8 7,28.5 2,25.7"
        fill="currentColor"
        fillOpacity={0.38}
      />
      <polygon
        points="7,23.8 12,21 12,25.7 7,28.5"
        fill="currentColor"
        fillOpacity={0.56}
      />

      {/* Block 2: Plan (mid stepped block) */}
      <polygon
        points="11,16 16,13.2 21,16 16,18.8"
        fill={isAccent ? 'var(--zp-ivory)' : 'currentColor'}
        fillOpacity={isAccent ? 0.94 : 0.85}
      />
      <polygon
        points="11,16 16,18.8 16,28.5 11,25.7"
        fill="currentColor"
        fillOpacity={0.44}
      />
      <polygon
        points="16,18.8 21,16 21,25.7 16,28.5"
        fill="currentColor"
        fillOpacity={0.64}
      />

      {/* Block 3: Build (tallest capstone block with Champagne accent) */}
      <polygon
        points="20,9.5 25,6.7 30,9.5 25,12.3"
        fill={isAccent ? 'var(--zp-champagne)' : 'currentColor'}
      />
      <polygon
        points="20,9.5 25,12.3 25,28.5 20,25.7"
        fill={isAccent ? 'var(--zp-ivory)' : 'currentColor'}
        fillOpacity={isAccent ? 0.28 : 0.5}
      />
      <polygon
        points="25,12.3 30,9.5 30,25.7 25,28.5"
        fill={isAccent ? 'var(--zp-champagne)' : 'currentColor'}
        fillOpacity={isAccent ? 0.48 : 0.72}
      />
    </svg>
  );
}

export interface ZeroPhaseLockupProps {
  className?: string;
  markSize?: number;
  variant?: 'mono' | 'accent';
}

export function ZeroPhaseLockup({
  className,
  markSize = 24,
  variant = 'accent',
}: ZeroPhaseLockupProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <ZeroPhaseMark size={markSize} variant={variant} title="" />
      <span className="font-sans text-[17px] font-semibold tracking-[-0.025em] text-foreground">
        ZeroPhase
      </span>
    </span>
  );
}
