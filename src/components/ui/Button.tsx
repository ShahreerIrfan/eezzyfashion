"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "inverse"
  | "secondary"
  | "outline"
  | "soft"
  | "ghost"
  | "danger"
  | "dangerSoft";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-gradient text-white shadow-[var(--shadow-btn-primary)] hover:brightness-110 active:brightness-95 focus-visible:ring-brand/40",
  inverse:
    "bg-surface text-brand-deep shadow-[0_10px_24px_-6px_rgba(0,0,0,0.28)] hover:bg-emerald-soft hover:text-brand active:bg-brand-soft focus-visible:ring-white/60",
  secondary:
    "bg-ink text-white shadow-sm hover:bg-ink-soft active:bg-brand-deep focus-visible:ring-ink/30",
  outline:
    "border border-line-strong bg-surface text-ink shadow-[0_1px_2px_rgba(15,46,36,0.04)] hover:border-brand/50 hover:bg-surface-tint hover:text-brand focus-visible:ring-brand/30",
  soft:
    "border border-brand-soft-strong bg-brand-soft text-brand hover:bg-[#d5ece1] focus-visible:ring-brand/30",
  ghost:
    "text-ink-muted hover:bg-surface-sunken/80 hover:text-ink focus-visible:ring-brand/25",
  danger:
    "bg-gradient-to-br from-danger-solid to-danger-hover text-white shadow-[0_4px_12px_-3px_rgba(225,29,72,0.45)] hover:brightness-110 focus-visible:ring-danger-solid/40",
  dangerSoft:
    "border border-danger-border bg-danger-soft text-danger-ink hover:bg-rose-100 focus-visible:ring-danger-solid/30",
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs gap-1 rounded-lg",
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-9.5 px-4 text-sm gap-2 rounded-xl",
  lg: "h-11 px-5 text-sm gap-2 rounded-xl",
  icon: "h-8.5 w-8.5 rounded-lg p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold tracking-[-0.005em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-55",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);
Button.displayName = "Button";
