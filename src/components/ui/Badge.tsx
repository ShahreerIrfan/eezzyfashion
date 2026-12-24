import * as React from "react";
import { cn } from "./cn";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "emerald"
  | "amber"
  | "danger"
  | "indigo"
  | "sky"
  | "violet"
  | "coral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  pill?: boolean;
  size?: "sm" | "md";
}

const variantStyles: Record<BadgeVariant, { box: string; dot: string }> = {
  neutral: {
    box: "bg-surface-sunken/80 text-ink-soft border-line",
    dot: "bg-ink-subtle",
  },
  brand: {
    box: "bg-brand-soft text-brand border-brand-soft-strong",
    dot: "bg-brand",
  },
  emerald: {
    box: "bg-emerald-soft text-emerald-ink border-emerald-border",
    dot: "bg-emerald-solid",
  },
  amber: {
    box: "bg-amber-soft text-amber-ink border-amber-border",
    dot: "bg-amber-solid",
  },
  danger: {
    box: "bg-danger-soft text-danger-ink border-danger-border",
    dot: "bg-danger-solid",
  },
  indigo: {
    box: "bg-indigo-soft text-indigo-ink border-indigo-border",
    dot: "bg-indigo-solid",
  },
  sky: {
    box: "bg-sky-soft text-sky-ink border-sky-border",
    dot: "bg-sky-solid",
  },
  violet: {
    box: "bg-violet-soft text-violet-ink border-violet-border",
    dot: "bg-violet-solid",
  },
  coral: {
    box: "bg-coral-soft text-coral-ink border-coral-border",
    dot: "bg-coral-solid",
  },
};

export function Badge({
  className,
  variant = "neutral",
  dot = false,
  pill = true,
  size = "sm",
  children,
  ...props
}: BadgeProps) {
  const styles = variantStyles[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap border font-semibold leading-none",
        pill ? "rounded-full" : "rounded-lg",
        size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
        styles.box,
        className
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", styles.dot)}
        />
      )}
      {children}
    </span>
  );
}
