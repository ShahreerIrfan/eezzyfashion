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
  widthClass = "max-w-2xl",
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

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-brand-deep/50 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          "animate-slide-in-right flex h-full w-full flex-col border-l border-line bg-surface shadow-[var(--shadow-modal)]",
          widthClass
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-hero-gradient flex items-start justify-between gap-3 px-6 py-5 text-white">
          <div className="flex items-start gap-3">
            {icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
                {icon}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  {title}
                </h2>
                {badge}
              </div>
              {description && (
                <p className="mt-0.5 text-xs text-white/75">{description}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="cursor-pointer rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-canvas/55 px-6 py-5">
          {children}
        </div>

        {footer && (
          <div className="border-t border-line bg-surface px-6 py-4 shadow-[0_-6px_20px_-8px_rgba(15,46,36,0.12)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
