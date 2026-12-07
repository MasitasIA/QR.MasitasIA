"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
    >
      {toast ? (
        <div
          role="status"
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-border-subtle bg-surface px-4 py-3 text-sm font-medium text-main shadow-lg transition-all"
        >
          {toast.type === "success" ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar notificación"
            className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-subtle hover:text-main cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
