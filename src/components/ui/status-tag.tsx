import {
  CheckCircle,
  Circle,
  CircleHalf,
  Eye,
  Lock,
  Prohibit,
  Warning,
} from '@phosphor-icons/react/ssr';
import { TASK_COMPLETED_LABEL } from '@/shared/constants/statuses';
import { cn } from '@/shared/utils/cn';

export type StatusKind =
  | 'not_generated'
  | 'not_started'
  | 'in_progress'
  | 'generating'
  | 'draft'
  | 'approved'
  | 'out_of_sync'
  | 'blocked'
  | 'completed'
  | 'locked';

const STATUS_META: Record<
  StatusKind,
  { label: string; colorClass: string; Icon: typeof Circle }
> = {
  not_generated: {
    label: 'Not Generated',
    colorClass: 'text-foreground-muted',
    Icon: Circle,
  },
  not_started: {
    label: 'Not Started',
    colorClass: 'text-foreground-muted',
    Icon: Circle,
  },
  in_progress: {
    label: 'In Progress',
    colorClass: 'text-brand',
    Icon: CircleHalf,
  },
  generating: {
    label: 'Generating',
    colorClass: 'text-brand',
    Icon: CircleHalf,
  },
  draft: {
    label: 'Needs Review',
    colorClass: 'text-info',
    Icon: Eye,
  },
  approved: {
    label: 'Approved',
    colorClass: 'text-success',
    Icon: CheckCircle,
  },
  out_of_sync: {
    label: 'Out of Sync',
    colorClass: 'text-warning',
    Icon: Warning,
  },
  blocked: {
    label: 'Blocked',
    colorClass: 'text-urgent',
    Icon: Prohibit,
  },
  completed: {
    label: TASK_COMPLETED_LABEL,
    colorClass: 'text-success',
    Icon: CheckCircle,
  },
  locked: {
    label: 'Locked',
    colorClass: 'text-foreground-muted',
    Icon: Lock,
  },
};

export interface StatusTagProps {
  status: StatusKind;
  label?: string;
  className?: string;
}

/**
 * Honest semantic status indicator (DESIGN.md §6.7).
 * Always pairs Icon + Text Label + Semantic Color.
 * Completed tasks default to `Done (Self-Reported)` — never "Verified".
 */
export function StatusTag({ status, label, className }: StatusTagProps) {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-[12px] font-medium whitespace-nowrap',
        meta.colorClass,
        className,
      )}
    >
      <Icon size={14} weight="regular" aria-hidden="true" className="shrink-0" />
      <span>{label ?? meta.label}</span>
    </span>
  );
}
