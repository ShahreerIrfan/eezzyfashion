export type AccentKey = "brand" | "indigo" | "sky" | "violet" | "coral" | "emerald" | "amber";

export interface SheetAccentTheme {
  key: AccentKey;
  stripe: string;
  headerTint: string;
  iconBg: string;
  iconText: string;
  pillBg: string;
  pillText: string;
  pillBorder: string;
  hoverBorder: string;
  actionText: string;
  barFill: string;
  dot: string;
}

export const ACCENT_THEMES: Record<AccentKey, SheetAccentTheme> = {
  brand: {
    key: "brand",
    stripe: "from-[#1F6B50] via-[#2A8A67] to-[#34D399]",
    headerTint: "from-brand-soft/80 via-brand-soft/30 to-transparent",
    iconBg: "bg-gradient-to-br from-[#1F6B50] to-[#2A8A67] shadow-[0_6px_14px_-4px_rgba(31,107,80,0.45)]",
    iconText: "text-white",
    pillBg: "bg-brand-soft",
    pillText: "text-brand",
    pillBorder: "border-brand-soft-strong",
    hoverBorder: "hover:border-brand/50",
    actionText: "text-brand",
    barFill: "bg-gradient-to-r from-[#1F6B50] to-[#34D399]",
    dot: "bg-[#1F6B50]",
  },
  indigo: {
    key: "indigo",
    stripe: "from-indigo-600 via-indigo-500 to-blue-400",
    headerTint: "from-indigo-soft/90 via-indigo-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-indigo-600 to-indigo-500 shadow-[0_6px_14px_-4px_rgba(79,70,229,0.45)]",
    iconText: "text-white",
    pillBg: "bg-indigo-soft",
    pillText: "text-indigo-ink",
    pillBorder: "border-indigo-border",
    hoverBorder: "hover:border-indigo-400",
    actionText: "text-indigo-ink",
    barFill: "bg-gradient-to-r from-indigo-600 to-sky-400",
    dot: "bg-indigo-600",
  },
  sky: {
    key: "sky",
    stripe: "from-sky-600 via-sky-500 to-cyan-400",
    headerTint: "from-sky-soft/90 via-sky-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-sky-600 to-cyan-500 shadow-[0_6px_14px_-4px_rgba(2,132,199,0.45)]",
    iconText: "text-white",
    pillBg: "bg-sky-soft",
    pillText: "text-sky-ink",
    pillBorder: "border-sky-border",
    hoverBorder: "hover:border-sky-400",
    actionText: "text-sky-ink",
    barFill: "bg-gradient-to-r from-sky-600 to-cyan-400",
    dot: "bg-sky-600",
  },
  violet: {
    key: "violet",
    stripe: "from-violet-600 via-purple-500 to-fuchsia-400",
    headerTint: "from-violet-soft/90 via-violet-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-violet-600 to-purple-500 shadow-[0_6px_14px_-4px_rgba(124,58,237,0.45)]",
    iconText: "text-white",
    pillBg: "bg-violet-soft",
    pillText: "text-violet-ink",
    pillBorder: "border-violet-border",
    hoverBorder: "hover:border-violet-400",
    actionText: "text-violet-ink",
    barFill: "bg-gradient-to-r from-violet-600 to-fuchsia-400",
    dot: "bg-violet-600",
  },
  coral: {
    key: "coral",
    stripe: "from-orange-600 via-coral-solid to-amber-400",
    headerTint: "from-coral-soft/90 via-coral-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-orange-600 to-amber-500 shadow-[0_6px_14px_-4px_rgba(234,88,12,0.45)]",
    iconText: "text-white",
    pillBg: "bg-coral-soft",
    pillText: "text-coral-ink",
    pillBorder: "border-coral-border",
    hoverBorder: "hover:border-orange-400",
    actionText: "text-coral-ink",
    barFill: "bg-gradient-to-r from-orange-500 to-amber-400",
    dot: "bg-orange-600",
  },
  emerald: {
    key: "emerald",
    stripe: "from-emerald-600 via-emerald-500 to-teal-400",
    headerTint: "from-emerald-soft/90 via-emerald-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-emerald-600 to-teal-500 shadow-[0_6px_14px_-4px_rgba(5,150,105,0.45)]",
    iconText: "text-white",
    pillBg: "bg-emerald-soft",
    pillText: "text-emerald-ink",
    pillBorder: "border-emerald-border",
    hoverBorder: "hover:border-emerald-400",
    actionText: "text-emerald-ink",
    barFill: "bg-gradient-to-r from-emerald-600 to-teal-400",
    dot: "bg-emerald-600",
  },
  amber: {
    key: "amber",
    stripe: "from-amber-600 via-amber-500 to-yellow-400",
    headerTint: "from-amber-soft/90 via-amber-soft/35 to-transparent",
    iconBg: "bg-gradient-to-br from-amber-600 to-amber-500 shadow-[0_6px_14px_-4px_rgba(217,119,6,0.45)]",
    iconText: "text-white",
    pillBg: "bg-amber-soft",
    pillText: "text-amber-ink",
    pillBorder: "border-amber-border",
    hoverBorder: "hover:border-amber-400",
    actionText: "text-amber-ink",
    barFill: "bg-gradient-to-r from-amber-600 to-yellow-400",
    dot: "bg-amber-600",
  },
};

const ACCENT_ORDER: AccentKey[] = [
  "brand",
  "indigo",
  "coral",
  "sky",
  "violet",
  "emerald",
  "amber",
];

/** Returns a deterministic accent theme for a given sheet id or slug. */
export function getSheetAccent(seed: string): SheetAccentTheme {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return ACCENT_THEMES[ACCENT_ORDER[hash % ACCENT_ORDER.length]];
}

export function getAccentByIndex(index: number): SheetAccentTheme {
  return ACCENT_THEMES[ACCENT_ORDER[index % ACCENT_ORDER.length]];
}
