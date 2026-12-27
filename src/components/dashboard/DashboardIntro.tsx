"use client";

import Link from "next/link";
import { Plus, SlidersHorizontal } from "lucide-react";

interface DashboardIntroProps {
  greeting: string;
  name: string;
  isAdmin: boolean;
  onCreateSheet: () => void;
}

export function DashboardIntro({
  greeting,
  name,
  isAdmin,
  onCreateSheet,
}: DashboardIntroProps) {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[clamp(26px,2.1vw,40px)] font-semibold leading-[1.18] tracking-[-0.025em] text-ink">
            {greeting}, {name}
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/eezzyfashion/illustrations/waving-hand.png"
            alt=""
            width={38}
            height={38}
            className="h-[clamp(24px,2vw,38px)] w-[clamp(24px,2vw,38px)] shrink-0 object-contain"
          />
        </div>
        <p className="mt-1 text-[clamp(13.5px,1.05vw,20px)] text-ink-muted">
          Here&apos;s an overview of your order workspace.
        </p>
      </div>

      {isAdmin && (
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/sheets"
            className="inline-flex h-[clamp(38px,2.6vw,48px)] items-center gap-2 rounded-[10px] border border-line-control bg-surface px-[clamp(14px,1.15vw,22px)] text-[clamp(13px,0.88vw,16px)] font-medium text-ink shadow-[0_1px_2px_rgba(16,22,36,0.04)] transition hover:border-brand/45 hover:bg-surface-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
          >
            <SlidersHorizontal
              className="h-[clamp(15px,0.95vw,18px)] w-[clamp(15px,0.95vw,18px)] text-ink-soft"
              strokeWidth={1.8}
            />
            <span>Manage Fields</span>
          </Link>

          <button
            type="button"
            onClick={onCreateSheet}
            className="bg-brand-gradient inline-flex h-[clamp(38px,2.6vw,48px)] cursor-pointer items-center gap-2 rounded-[10px] px-[clamp(16px,1.25vw,24px)] text-[clamp(13px,0.88vw,16px)] font-medium text-white shadow-[var(--shadow-btn-primary)] transition hover:brightness-105 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45"
          >
            <Plus
              className="h-[clamp(15px,0.95vw,18px)] w-[clamp(15px,0.95vw,18px)]"
              strokeWidth={1.8}
            />
            <span>Create Sheet</span>
          </button>
        </div>
      )}
    </section>
  );
}
