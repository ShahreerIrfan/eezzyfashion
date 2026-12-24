import * as React from "react";
import { cn } from "./cn";

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: "brand" | "indigo" | "amber" | "sky";
  className?: string;
}

const toneClasses: Record<NonNullable<EmptyStateProps["tone"]>, string> = {
  brand: "bg-brand-soft text-brand border-brand-soft-strong",
  indigo: "bg-indigo-soft text-indigo-ink border-indigo-border",
  amber: "bg-amber-soft text-amber-ink border-amber-border",
  sky: "bg-sky-soft text-sky-ink border-sky-border",
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "brand",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border",
          toneClasses[tone]
        )}
      >
        {icon}
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
