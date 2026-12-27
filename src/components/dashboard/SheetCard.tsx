"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  Copy,
  Edit2,
  Ellipsis,
  ExternalLink,
  Package,
  Trash2,
} from "lucide-react";
import { cn } from "@/components/ui";
import { getSheetFolderAsset } from "./sheet-folder-asset";

export interface DashboardSheetItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  orderCount: number;
}

interface SheetCardProps {
  sheet: DashboardSheetItem;
  isAdmin: boolean;
  priority?: boolean;
  onDuplicate?: (sheet: DashboardSheetItem) => void;
  onArchive?: (sheet: DashboardSheetItem) => void;
  onDelete?: (sheet: DashboardSheetItem) => void;
}

export function SheetCard({
  sheet,
  isAdmin,
  priority = false,
  onDuplicate,
  onArchive,
  onDelete,
}: SheetCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const folder = getSheetFolderAsset(sheet);
  const href = `/?sheetId=${sheet.id}`;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <article className="group relative flex min-h-[clamp(154px,12vw,230px)] items-start gap-[clamp(14px,1.4vw,26px)] rounded-[clamp(12px,0.95vw,18px)] border border-line bg-surface p-[clamp(16px,1.45vw,28px)] shadow-[var(--shadow-card)] transition-shadow duration-150 hover:shadow-[var(--shadow-card-hover)]">
      {/* Top-right context menu */}
      <div className="absolute right-[clamp(12px,1.1vw,20px)] top-[clamp(12px,1vw,18px)] z-10">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={`More actions for ${sheet.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className={cn(
            "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
            menuOpen && "bg-canvas text-ink"
          )}
        >
          <Ellipsis className="h-[clamp(16px,1.05vw,20px)] w-[clamp(16px,1.05vw,20px)]" strokeWidth={2.35} />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              role="menu"
              className="animate-scale-in absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-[var(--shadow-elevated)]"
            >
              <Link
                href={href}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink transition hover:bg-canvas"
              >
                <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                Open Sheet
              </Link>
              {isAdmin && (
                <>
                  <Link
                    href="/admin/sheets"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink transition hover:bg-canvas"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-ink-muted" />
                    Manage Fields
                  </Link>
                  {onDuplicate && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onDuplicate(sheet);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink transition hover:bg-canvas"
                    >
                      <Copy className="h-3.5 w-3.5 text-ink-muted" />
                      Duplicate
                    </button>
                  )}
                  {onArchive && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onArchive(sheet);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-amber-ink transition hover:bg-amber-soft"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(sheet);
                      }}
                      className="mt-0.5 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-line-soft px-2.5 py-2 text-xs font-medium text-danger-ink transition hover:bg-danger-soft"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Left: 3D folder illustration (no colored container, preserved aspect ratio) */}
      <div className="shrink-0 self-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={folder.src}
          alt={folder.alt}
          width={folder.width}
          height={folder.height}
          loading={priority ? "eager" : "lazy"}
          className="ef-illustration-blend aspect-[396/336] w-[clamp(98px,9vw,174px)] object-contain"
        />
      </div>

      {/* Right: Content group */}
      <div className="flex min-w-0 flex-1 flex-col self-center pr-7">
        <h3 className="truncate text-[clamp(16px,1.25vw,24px)] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">
          {sheet.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-[clamp(12.5px,0.94vw,18px)] text-ink-muted">
          {sheet.description || "Order management sheet"}
        </p>

        <div className="mt-[clamp(6px,0.55vw,10px)] flex items-center gap-1.5 text-[clamp(12.5px,0.94vw,18px)] font-medium tabular-nums text-ink-soft">
          <Package
            className="h-[clamp(14px,0.95vw,18px)] w-[clamp(14px,0.95vw,18px)] shrink-0 text-ink-muted"
            strokeWidth={1.65}
          />
          <span>
            {sheet.orderCount} {sheet.orderCount === 1 ? "Order" : "Orders"}
          </span>
        </div>

        <div className="mt-[clamp(10px,0.85vw,16px)]">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 rounded-md text-[clamp(13px,0.94vw,18px)] font-semibold text-brand transition hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
          >
            <span>Open Sheet</span>
            <ExternalLink
              className="h-[clamp(13px,0.9vw,17px)] w-[clamp(13px,0.9vw,17px)] shrink-0"
              strokeWidth={1.95}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
