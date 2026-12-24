import * as React from "react";
import { cn } from "./cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  tinted?: boolean;
}

export function Card({
  className,
  interactive = false,
  tinted = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line/90 shadow-[var(--shadow-card)]",
        tinted ? "bg-surface-tint" : "bg-surface",
        interactive &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]",
        className
      )}
      {...props}
    />
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "default" | "brand" | "indigo" | "sky" | "amber" | "violet" | "coral";
}

const headerTones: Record<NonNullable<CardHeaderProps["tone"]>, string> = {
  default: "bg-surface-tint/70",
  brand: "bg-gradient-to-r from-brand-soft/85 via-brand-soft/40 to-surface",
  indigo: "bg-gradient-to-r from-indigo-soft/85 via-indigo-soft/40 to-surface",
  sky: "bg-gradient-to-r from-sky-soft/85 via-sky-soft/40 to-surface",
  amber: "bg-gradient-to-r from-amber-soft/90 via-amber-soft/40 to-surface",
  violet: "bg-gradient-to-r from-violet-soft/85 via-violet-soft/40 to-surface",
  coral: "bg-gradient-to-r from-coral-soft/85 via-coral-soft/40 to-surface",
};

export function CardHeader({
  className,
  tone = "default",
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-t-2xl border-b border-line-soft px-5 py-4",
        headerTones[tone],
        className
      )}
      {...props}
    />
  );
}

export function CardBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-b-2xl border-t border-line-soft bg-surface-tint/60 px-5 py-3.5",
        className
      )}
      {...props}
    />
  );
}
