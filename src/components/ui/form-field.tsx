import * as React from 'react';
import { cn } from '@/shared/utils/cn';

export interface FormFieldProps {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  helperText,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-[12px] font-medium tracking-[0.02em] text-foreground"
      >
        {label}
        {required && (
          <span className="ml-1 text-urgent" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[12px] text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-[12px] text-foreground-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface FormErrorItem {
  fieldId: string;
  message: string;
}

export interface ErrorSummaryProps {
  title?: string;
  errors: FormErrorItem[];
  className?: string;
}

/**
 * WCAG 2.2 AA focusable Error Summary (DESIGN.md §6.2).
 * Call `.focus()` on the returned ref when a multi-field form submission fails.
 */
export const ErrorSummary = React.forwardRef<HTMLDivElement, ErrorSummaryProps>(
  ({ title = 'Please fix the following issues', errors, className }, ref) => {
    if (errors.length === 0) return null;

    return (
      <div
        ref={ref}
        role="alert"
        tabIndex={-1}
        className={cn(
          'rounded-[var(--radius-md)] border border-danger bg-surface px-4 py-3 text-[14px] text-foreground',
          className,
        )}
      >
        <p className="font-medium text-danger">{title}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px]">
          {errors.map(item => (
            <li key={`${item.fieldId}-${item.message}`}>
              <a
                href={`#${item.fieldId}`}
                className="underline decoration-border-control underline-offset-2 hover:text-brand"
              >
                {item.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);
ErrorSummary.displayName = 'ErrorSummary';
