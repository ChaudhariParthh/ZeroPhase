'use client';

import * as React from 'react';
import { X } from '@phosphor-icons/react';
import { cn } from '@/shared/utils/cn';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'danger';
  persistent?: boolean;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastMessage, 'id'>) => void;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(item => item.id !== id));
  }, []);

  const notify = React.useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastMessage = { ...toast, id };
      setToasts(prev => [...prev.slice(-2), entry]);

      if (!toast.persistent && toast.tone !== 'danger') {
        window.setTimeout(() => {
          setToasts(prev => prev.filter(item => item.id !== id));
        }, 4000);
      }
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:w-[360px]"
      >
        {toasts.map(item => (
          <div
            key={item.id}
            role={item.tone === 'danger' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex items-start justify-between gap-3 rounded-[var(--radius-md)] border bg-surface px-4 py-3 text-[13px] text-foreground shadow-[var(--popover-shadow)]',
              item.tone === 'danger'
                ? 'border-danger'
                : item.tone === 'success'
                  ? 'border-success'
                  : 'border-border-subtle',
            )}
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-foreground-secondary">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-[var(--radius-xs)] p-1 text-foreground-secondary hover:bg-surface-elevated hover:text-foreground"
            >
              <X size={14} weight="regular" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
