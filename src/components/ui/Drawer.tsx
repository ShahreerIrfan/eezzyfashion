"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  widthClass?: string;
  variant?: "clean" | "brand";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  icon,
  badge,
  widthClass = "max-w-lg",
  variant = "clean",
  children,
  footer,
}: DrawerProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isBrand = variant === "brand";

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          "animate-slide-in-right flex h-full w-full flex-col border-l border-line bg-surface shadow-[0_0_40px_rgba(16,38,31,0.16)]",
          widthClass
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-4 border-b px-6 py-4",
            isBrand
              ? "bg-brand-deep border-brand-mid text-white"
              : "border-line bg-surface text-ink"
          )}
        >
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <div
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  isBrand
                    ? "bg-white/10 text-white"
                    : "bg-brand-soft text-brand"
                )}
              >
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={cn(
                    "text-base font-semibold tracking-tight",
                    isBrand ? "text-white" : "text-ink"
                  )}
                >
                  {title}
                </h2>
                {badge}
              </div>
              {description && (
                <p
                  className={cn(
                    "mt-0.5 text-xs",
                    isBrand ? "text-white/75" : "text-ink-muted"
                  )}
                >
                  {description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className={cn(
              "cursor-pointer rounded-md p-1.5 transition",
              isBrand
                ? "text-white/80 hover:bg-white/15 hover:text-white"
                : "text-ink-subtle hover:bg-surface-sunken hover:text-ink"
            )}
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="sticky bottom-0 border-t border-line bg-surface-tint px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
