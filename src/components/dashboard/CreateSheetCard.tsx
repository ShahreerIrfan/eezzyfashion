"use client";

import { Plus } from "lucide-react";

interface CreateSheetCardProps {
  onClick: () => void;
}

export function CreateSheetCard({ onClick }: CreateSheetCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[clamp(128px,8.8vw,164px)] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-create-border bg-create-tile p-[clamp(14px,1vw,18px)] text-center transition hover:border-brand hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <span className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:scale-105 group-hover:bg-brand group-hover:text-white">
        <Plus className="h-5 w-5" strokeWidth={1.85} />
      </span>
      <span className="text-[clamp(14px,0.95vw,16.5px)] font-semibold tracking-[-0.015em] text-ink">
        Create New Sheet
      </span>
      <span className="text-[clamp(11.5px,0.78vw,13px)] text-ink-muted">
        Start organizing a new collection.
      </span>
    </button>
  );
}
