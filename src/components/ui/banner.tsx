import * as React from 'react';
import {
  CheckCircle,
  Info,
  Warning,
  WarningOctagon,
  WifiSlash,
} from '@phosphor-icons/react/ssr';
import { cn } from '@/shared/utils/cn';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger' | 'offline';

const toneStyles: Record<BannerTone, { container: string; icon: string; Icon: typeof Info }> = {
  info: {
    container: 'border-border-subtle bg-surface text-foreground',
    icon: 'text-info',
    Icon: Info,
  },
  success: {
    container: 'border-border-subtle bg-surface text-foreground',
    icon: 'text-success',
    Icon: CheckCircle,
  },
  warning: {
    container: 'border-warning bg-surface text-foreground',
    icon: 'text-warning',
    Icon: Warning,
  },
  danger: {
    container: 'border-danger bg-surface text-foreground',
    icon: 'text-danger',
    Icon: WarningOctagon,
  },
  offline: {
    container: 'border-warning bg-surface-elevated text-foreground',
    icon: 'text-warning',
    Icon: WifiSlash,
  },
};

export interface BannerProps {
  tone?: BannerTone;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  role?: 'status' | 'alert';
}

export function Banner({
  tone = 'info',
  title,
  children,
  action,
  className,
  role,
}: BannerProps) {
  const meta = toneStyles[tone];
  const Icon = meta.Icon;
  const computedRole = role ?? (tone === 'danger' ? 'alert' : 'status');

  return (
    <div
      role={computedRole}
      className={cn(
        'flex flex-col gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-[14px] sm:flex-row sm:items-center sm:justify-between',
        meta.container,
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          size={16}
          weight="regular"
          aria-hidden="true"
          className={cn('mt-0.5 shrink-0', meta.icon)}
        />
        <div className="min-w-0 leading-[1.5]">
          {title && <p className="font-medium text-foreground">{title}</p>}
          <div className={cn('text-[13px] text-foreground-secondary', title && 'mt-0.5')}>
            {children}
          </div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
