'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/shared/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'urgent' | 'destructive' | 'destructive-outline';
export type ButtonSize = 'sm' | 'md' | 'hero' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-fill text-brand-fill-foreground hover:opacity-90 active:opacity-80',
  secondary:
    'bg-transparent text-foreground border border-border-control hover:bg-surface-elevated active:bg-surface',
  ghost:
    'bg-transparent text-foreground-secondary hover:text-foreground hover:bg-surface-elevated active:bg-surface',
  urgent:
    'bg-urgent-fill text-urgent-fill-foreground hover:opacity-90 active:opacity-80',
  destructive:
    'bg-danger-fill text-danger-fill-foreground hover:opacity-90 active:opacity-80',
  'destructive-outline':
    'bg-transparent text-danger border border-danger hover:bg-surface-elevated',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] min-h-[36px] md:min-h-0',
  md: 'h-[var(--btn-height-md)] px-4 text-[14px] min-h-[var(--btn-height-touch)] md:min-h-[var(--btn-height-md)]',
  hero: 'h-[var(--btn-height-hero)] px-5 text-[14px] min-h-[var(--btn-height-touch)] md:min-h-[var(--btn-height-hero)]',
  icon: 'h-[var(--btn-height-md)] w-[var(--btn-height-md)] p-0 min-h-[var(--btn-height-touch)] min-w-[var(--btn-height-touch)] md:min-h-0 md:min-w-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      asChild = false,
      loading = false,
      disabled,
      type = 'button',
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isDisabled = disabled || loading;

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        disabled={asChild ? undefined : isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--btn-radius)] font-medium whitespace-nowrap transition-colors duration-[var(--duration-fast)] ease-[var(--ease-arch)]',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-[var(--btn-disabled-opacity)]',
          'aria-disabled:pointer-events-none aria-disabled:opacity-[var(--btn-disabled-opacity)]',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {children}
      </Comp>
    );
  },
);
Button.displayName = 'Button';
