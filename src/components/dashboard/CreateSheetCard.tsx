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
      className="group flex min-h-[clamp(154px,12vw,230px)] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[clamp(12px,0.95vw,18px)] border-[1.5px] border-dashed border-create-border bg-create-tile p-[clamp(18px,1.5vw,28px)] text-center transition hover:border-brand hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <span className="mb-1 flex h-[clamp(44px,3.2vw,60px)] w-[clamp(44px,3.2vw,60px)] items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:scale-105 group-hover:bg-brand group-hover:text-white">
        <Plus className="h-[clamp(20px,1.4vw,26px)] w-[clamp(20px,1.4vw,26px)]" strokeWidth={1.85} />
      </span>
      <span className="text-[clamp(15px,1.15vw,22px)] font-semibold tracking-[-0.015em] text-ink">
        Create New Sheet
      </span>
      <span className="text-[clamp(12.5px,0.9vw,17px)] text-ink-muted">
        Start organizing a new collection.
      </span>
    </button>
  );
}
