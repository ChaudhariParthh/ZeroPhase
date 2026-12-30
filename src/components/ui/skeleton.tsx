import { cn } from '@/shared/utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-[var(--radius-xs)] bg-surface-elevated motion-reduce:animate-none',
        className,
      )}
    />
  );
}
