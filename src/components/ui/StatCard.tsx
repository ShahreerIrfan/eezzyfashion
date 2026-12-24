import * as React from "react";
import { cn } from "./cn";

export type StatTone =
  | "brand"
  | "emerald"
  | "amber"
  | "indigo"
  | "sky"
  | "violet"
  | "coral"
  | "danger";

export interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  tone?: StatTone;
  className?: string;
}

const toneMap: Record<
  StatTone,
  {
    surface: string;
    border: string;
    icon: string;
    value: string;
    glow: string;
  }
> = {
  brand: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#F2F9F6] to-[#E0F2EA]",
    border: "border-brand-soft-strong",
    icon: "bg-gradient-to-br from-[#1F6B50] to-[#2A8A67] text-white shadow-[0_6px_14px_-4px_rgba(31,107,80,0.45)]",
    value: "text-brand-deep",
    glow: "bg-[#34D399]/20",
  },
  emerald: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#F0FDF7] to-[#D9FBE9]",
    border: "border-emerald-border",
    icon: "bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-[0_6px_14px_-4px_rgba(5,150,105,0.45)]",
    value: "text-emerald-ink",
    glow: "bg-emerald-400/20",
  },
  amber: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#FFFBF0] to-[#FEF0C7]",
    border: "border-amber-border",
    icon: "bg-gradient-to-br from-amber-600 to-amber-500 text-white shadow-[0_6px_14px_-4px_rgba(217,119,6,0.45)]",
    value: "text-amber-ink",
    glow: "bg-amber-400/20",
  },
  indigo: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#F5F7FF] to-[#E0E7FF]",
    border: "border-indigo-border",
    icon: "bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-[0_6px_14px_-4px_rgba(79,70,229,0.45)]",
    value: "text-indigo-ink",
    glow: "bg-indigo-400/20",
  },
  sky: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#F2FAFF] to-[#DBEFFE]",
    border: "border-sky-border",
    icon: "bg-gradient-to-br from-sky-600 to-cyan-500 text-white shadow-[0_6px_14px_-4px_rgba(2,132,199,0.45)]",
    value: "text-sky-ink",
    glow: "bg-sky-400/20",
  },
  violet: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#F8F5FF] to-[#EAE3FF]",
    border: "border-violet-border",
    icon: "bg-gradient-to-br from-violet-600 to-purple-500 text-white shadow-[0_6px_14px_-4px_rgba(124,58,237,0.45)]",
    value: "text-violet-ink",
    glow: "bg-violet-400/20",
  },
  coral: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#FFF8F3] to-[#FFE7D4]",
    border: "border-coral-border",
    icon: "bg-gradient-to-br from-orange-600 to-amber-500 text-white shadow-[0_6px_14px_-4px_rgba(234,88,12,0.45)]",
    value: "text-coral-ink",
    glow: "bg-orange-400/20",
  },
  danger: {
    surface: "bg-gradient-to-br from-[#FFFFFF] via-[#FFF5F7] to-[#FFE0E6]",
    border: "border-danger-border",
    icon: "bg-gradient-to-br from-rose-600 to-rose-500 text-white shadow-[0_6px_14px_-4px_rgba(225,29,72,0.45)]",
    value: "text-danger-ink",
    glow: "bg-rose-400/20",
  },
};

export function StatCard({
  label,
  value,
  helper,
  icon,
  tone = "brand",
  className,
}: StatCardProps) {
  const styles = toneMap[tone];
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-4.5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]",
        styles.surface,
        styles.border,
        className
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl",
          styles.glow
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            {label}
          </p>
          <p
            className={cn(
              "mt-1.5 text-2xl font-bold tracking-tight tabular-nums",
              styles.value
            )}
          >
            {value}
          </p>
          {helper && (
            <p className="mt-1 text-xs leading-snug text-ink-muted">{helper}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            styles.icon
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
