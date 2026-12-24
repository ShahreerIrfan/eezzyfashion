"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tone?: "brand" | "danger" | "indigo" | "amber";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const sizeClasses: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
};

const headerToneClasses: Record<NonNullable<ModalProps["tone"]>, string> = {
  brand: "from-brand-soft/90 via-brand-soft/35 to-surface",
  danger: "from-danger-soft via-danger-soft/40 to-surface",
  indigo: "from-indigo-soft via-indigo-soft/40 to-surface",
  amber: "from-amber-soft via-amber-soft/40 to-surface",
};

const iconToneClasses: Record<NonNullable<ModalProps["tone"]>, string> = {
  brand: "bg-brand-gradient text-white shadow-[0_6px_14px_-4px_rgba(31,107,80,0.4)]",
  danger: "bg-gradient-to-br from-rose-600 to-rose-500 text-white shadow-[0_6px_14px_-4px_rgba(225,29,72,0.4)]",
  indigo: "bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-[0_6px_14px_-4px_rgba(79,70,229,0.4)]",
  amber: "bg-gradient-to-br from-amber-600 to-amber-500 text-white shadow-[0_6px_14px_-4px_rgba(217,119,6,0.4)]",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  tone = "brand",
  size = "md",
  children,
  footer,
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/50 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          "animate-scale-in flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-modal)]",
          sizeClasses[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-3 border-b border-line-soft bg-gradient-to-r px-6 py-4.5",
            headerToneClasses[tone]
          )}
        >
          <div className="flex items-start gap-3">
            {icon && (
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  iconToneClasses[tone]
                )}
              >
                {icon}
              </div>
            )}
            <div>
              <h3 className="text-base font-bold tracking-tight text-ink">
                {title}
              </h3>
              {description && (
                <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-ink-subtle transition hover:bg-surface-sunken/80 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-line-soft bg-surface-tint/80 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
