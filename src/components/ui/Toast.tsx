"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "./cn";

export type ToastTone = "success" | "error" | "info";

export interface ToastProps {
  message: string | null;
  tone?: ToastTone;
  onDismiss?: () => void;
}

const toneClasses: Record<
  ToastTone,
  { wrap: string; icon: React.ReactNode }
> = {
  success: {
    wrap: "bg-brand-deep text-white border-brand-glow/35",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-glow" />,
  },
  error: {
    wrap: "bg-[#3f0a17] text-white border-rose-400/40",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />,
  },
  info: {
    wrap: "bg-[#172554] text-white border-sky-400/40",
    icon: <Info className="h-4 w-4 shrink-0 text-sky-300" />,
  },
};

export function Toast({ message, tone = "success", onDismiss }: ToastProps) {
  if (!message) return null;
  const styles = toneClasses[tone];
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "animate-toast-in fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-[var(--shadow-elevated)]",
        styles.wrap
      )}
    >
      {styles.icon}
      <span className="leading-snug">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 cursor-pointer rounded p-0.5 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
