import * as React from 'react';
import { cn } from '@/shared/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || props['aria-invalid'] || undefined}
        className={cn(
          'flex w-full rounded-[var(--input-radius)] border border-border-control bg-surface px-3 text-[14px] text-foreground placeholder:text-foreground-muted',
          'h-[var(--input-height-touch)] md:h-[var(--input-height)]',
          'transition-colors duration-[var(--duration-instant)] ease-[var(--ease-arch)]',
          'disabled:cursor-not-allowed disabled:opacity-[var(--btn-disabled-opacity)]',
          invalid && 'border-danger',
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={invalid || props['aria-invalid'] || undefined}
        className={cn(
          'flex min-h-[88px] w-full rounded-[var(--input-radius)] border border-border-control bg-surface px-3 py-2.5 text-[14px] leading-[1.55] text-foreground placeholder:text-foreground-muted',
          'transition-colors duration-[var(--duration-instant)] ease-[var(--ease-arch)]',
          'disabled:cursor-not-allowed disabled:opacity-[var(--btn-disabled-opacity)]',
          invalid && 'border-danger',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';
