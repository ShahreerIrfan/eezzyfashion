"use client";

import { ArrowUpDown, ChevronDown, LayoutGrid, List, Search } from "lucide-react";
import { cn } from "@/components/ui";

export type SheetSortOption =
  | "default"
  | "name-asc"
  | "name-desc"
  | "orders-desc"
  | "orders-asc";

export type SheetViewMode = "grid" | "list";

interface SheetToolbarProps {
  count: number;
  search: string;
  onSearchChange: (value: string) => void;
  sort: SheetSortOption;
  onSortChange: (value: SheetSortOption) => void;
  viewMode: SheetViewMode;
  onViewModeChange: (value: SheetViewMode) => void;
}

export function SheetToolbar({
  count,
  search,
  onSearchChange,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
}: SheetToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Left: Title + count pill */}
      <div className="flex items-center gap-2.5">
        <h2 className="text-[clamp(18px,1.25vw,24px)] font-semibold tracking-[-0.02em] text-ink">
          Order Sheets
        </h2>
        <span className="inline-flex h-[clamp(22px,1.45vw,28px)] min-w-[clamp(22px,1.45vw,28px)] items-center justify-center rounded-full bg-[#E8EDF1] px-2 text-[clamp(11px,0.78vw,15px)] font-semibold tabular-nums text-ink-soft">
          {count}
        </span>
      </div>

      {/* Right: Search + Sort + Grid/List toggle */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div className="relative min-w-[200px] flex-1 sm:w-[clamp(220px,19.8vw,380px)] sm:flex-initial">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-[clamp(15px,1vw,19px)] w-[clamp(15px,1vw,19px)] -translate-y-1/2 text-ink-muted"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search sheets..."
            aria-label="Search sheets"
            className="h-[clamp(38px,2.5vw,48px)] w-full rounded-[10px] border border-line-control bg-surface pl-[clamp(36px,2.3vw,44px)] pr-3.5 text-[clamp(13px,0.88vw,16px)] text-ink placeholder:text-ink-subtle shadow-[0_1px_2px_rgba(16,22,36,0.03)] transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>

        {/* Sort dropdown */}
        <div className="relative">
          <ArrowUpDown
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-[clamp(14px,0.9vw,17px)] w-[clamp(14px,0.9vw,17px)] -translate-y-1/2 text-ink-soft"
            strokeWidth={1.75}
          />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SheetSortOption)}
            aria-label="Sort sheets"
            className="h-[clamp(38px,2.5vw,48px)] cursor-pointer appearance-none rounded-[10px] border border-line-control bg-surface pl-[clamp(32px,2vw,38px)] pr-[clamp(30px,2vw,36px)] text-[clamp(13px,0.88vw,16px)] font-medium text-ink shadow-[0_1px_2px_rgba(16,22,36,0.03)] transition hover:border-brand/45 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          >
            <option value="default">Sort</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="orders-desc">Most Orders</option>
            <option value="orders-asc">Fewest Orders</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 h-[clamp(14px,0.9vw,17px)] w-[clamp(14px,0.9vw,17px)] -translate-y-1/2 text-ink-muted"
            strokeWidth={1.85}
          />
        </div>

        {/* Grid / List Toggle */}
        <div
          role="group"
          aria-label="View mode"
          className="inline-flex h-[clamp(38px,2.5vw,48px)] overflow-hidden rounded-[10px] border border-line-control bg-surface shadow-[0_1px_2px_rgba(16,22,36,0.03)]"
        >
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            className={cn(
              "inline-flex w-[clamp(38px,2.6vw,50px)] cursor-pointer items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40",
              viewMode === "grid"
                ? "bg-brand-toggle text-brand"
                : "text-ink-muted hover:bg-canvas hover:text-ink"
            )}
          >
            <LayoutGrid
              className="h-[clamp(16px,1vw,19px)] w-[clamp(16px,1vw,19px)]"
              strokeWidth={1.85}
            />
          </button>
          <span aria-hidden="true" className="w-px bg-line-control" />
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            className={cn(
              "inline-flex w-[clamp(38px,2.6vw,50px)] cursor-pointer items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40",
              viewMode === "list"
                ? "bg-brand-toggle text-brand"
                : "text-ink-muted hover:bg-canvas hover:text-ink"
            )}
          >
            <List
              className="h-[clamp(16px,1vw,19px)] w-[clamp(16px,1vw,19px)]"
              strokeWidth={1.8}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
