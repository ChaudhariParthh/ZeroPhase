import { cn } from '@/shared/utils/cn';

const HERO_STEPS = [
  {
    num: '01',
    line1: 'Idea',
    line2: 'Capture',
    x: 24,
    y: 238,
    height: 112,
    topColor: '#f3eee2',
    sideLight: '#232329',
    sideDark: '#121216',
    delayMs: 0,
  },
  {
    num: '02',
    line1: 'Plan',
    line2: '& Define',
    x: 132,
    y: 196,
    height: 154,
    topColor: '#f7f3e8',
    sideLight: '#2a2a31',
    sideDark: '#141419',
    delayMs: 90,
  },
  {
    num: '03',
    line1: 'Design',
    line2: '& Architect',
    x: 240,
    y: 142,
    height: 208,
    topColor: '#e8d2a6',
    sideLight: '#2e2b24',
    sideDark: '#151412',
    delayMs: 180,
  },
  {
    num: '04',
    line1: 'Build',
    line2: 'with Prompts',
    x: 348,
    y: 80,
    height: 270,
    topColor: '#d4b074',
    sideLight: '#362e20',
    sideDark: '#181511',
    delayMs: 270,
  },
] as const;

export interface HeroBlocksVisualProps {
  className?: string;
}

/**
 * Distinct 4-block landing hero illustration matching `design-references/landing-page.webp`.
 * Strictly separate from the 3-block Concept 090 logo mark (<ZeroPhaseMark />).
 * Single-pass architectural entrance; static under prefers-reduced-motion.
 */
export function HeroBlocksVisual({ className }: HeroBlocksVisualProps) {
  return (
    <div
      className={cn('relative w-full max-w-[520px] select-none', className)}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 490 370"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <pattern
            id="zp-hero-grid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke="var(--zp-dark-border-subtle)"
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
          </pattern>
        </defs>

        {/* Subtle architectural blueprint grid backdrop */}
        <rect x="0" y="0" width="490" height="360" fill="url(#zp-hero-grid)" />

        {/* Baseline datum rule */}
        <line
          x1="8"
          y1="350"
          x2="482"
          y2="350"
          stroke="var(--zp-champagne)"
          strokeOpacity="0.28"
          strokeWidth="1"
        />

        {/* Rising isometric blueprint guide line */}
        <line
          x1="60"
          y1="226"
          x2="438"
          y2="36"
          stroke="var(--zp-champagne)"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Four ascending architectural blocks */}
        {HERO_STEPS.map(step => {
          const w = 96;
          const dx = 22;
          const dy = 14;
          const left = step.x;
          const top = step.y;
          const bottom = step.y + step.height;

          return (
            <g
              key={step.num}
              className="zp-hero-block"
              style={{ animationDelay: `${step.delayMs}ms` }}
            >
              {/* Top plane */}
              <polygon
                points={`${left},${top} ${left + dx},${top - dy} ${left + w + dx},${top - dy} ${left + w},${top}`}
                fill={step.topColor}
                stroke="#0b0b0e"
                strokeOpacity="0.22"
                strokeWidth="0.8"
              />
              {/* Right bevel face */}
              <polygon
                points={`${left + w},${top} ${left + w + dx},${top - dy} ${left + w + dx},${bottom - dy} ${left + w},${bottom}`}
                fill={step.sideDark}
                stroke="var(--zp-dark-border-subtle)"
                strokeWidth="0.8"
              />
              {/* Front face */}
              <polygon
                points={`${left},${top} ${left + w},${top} ${left + w},${bottom} ${left},${bottom}`}
                fill={step.sideLight}
                stroke="var(--zp-dark-border-subtle)"
                strokeWidth="0.8"
              />
              {/* Top hairline highlight */}
              <line
                x1={left}
                y1={top}
                x2={left + w}
                y2={top}
                stroke={step.topColor}
                strokeOpacity="0.7"
                strokeWidth="1.2"
              />
              {/* Step numeral */}
              <text
                x={left + 12}
                y={top + 24}
                fill={step.num === '04' ? 'var(--zp-champagne)' : 'var(--zp-ivory)'}
                fontFamily="var(--font-mono)"
                fontSize="12"
                fontWeight="500"
              >
                {step.num}
              </text>
              {/* Step caption */}
              <text
                x={left + 12}
                y={top + 43}
                fill="var(--zp-ivory)"
                fontFamily="var(--font-sans)"
                fontSize="11.5"
                fontWeight="500"
              >
                {step.line1}
              </text>
              <text
                x={left + 12}
                y={top + 57}
                fill="var(--zp-dark-text-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="10.5"
                fontWeight="400"
              >
                {step.line2}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
