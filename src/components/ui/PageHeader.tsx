import * as React from "react";
import { cn } from "./cn";

export interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: "surface" | "hero";
  className?: string;
}

export function PageHeader({
  title,
  description,
  icon,
  badges,
  actions,
  variant = "surface",
  className,
}: PageHeaderProps) {
  const isHero = variant === "hero";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl px-6 py-5 shadow-[var(--shadow-card)]",
        isHero
          ? "bg-hero-gradient border border-brand-mid text-white"
          : "border border-line bg-gradient-to-r from-surface via-surface to-brand-soft/40",
        className
      )}
    >
      {isHero && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-brand-glow/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-indigo-400/20 blur-3xl"
          />
        </>
      )}
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          {icon && (
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                isHero
                  ? "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs"
                  : "bg-brand-gradient text-white shadow-[0_6px_14px_-4px_rgba(31,107,80,0.4)]"
              )}
            >
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                className={cn(
                  "text-xl font-bold tracking-tight",
                  isHero ? "text-white" : "text-ink"
                )}
              >
                {title}
              </h2>
              {badges}
            </div>
            {description && (
              <p
                className={cn(
                  "mt-1 text-sm",
                  isHero ? "text-white/80" : "text-ink-muted"
                )}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
    </div>
  );
}
