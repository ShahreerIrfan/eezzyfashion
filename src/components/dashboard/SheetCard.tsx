"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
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
  const href = `/dashboard?sheetId=${sheet.id}`;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <article className="group relative flex min-h-[clamp(128px,8.8vw,164px)] items-stretch justify-between gap-3 rounded-[14px] border border-line bg-surface p-[clamp(14px,1vw,18px)] shadow-[var(--shadow-card)] transition-shadow duration-150 hover:shadow-[var(--shadow-card-hover)]">
      {/* Top-right context menu */}
      <div className="absolute right-3 top-3 z-10">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={`More actions for ${sheet.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className={cn(
            "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-line-control bg-surface text-ink-muted transition hover:border-brand/40 hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
            menuOpen && "border-brand/40 bg-canvas text-ink"
          )}
        >
          <Ellipsis className="h-3.5 w-3.5" strokeWidth={2.25} />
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
              className="animate-scale-in absolute right-0 z-20 mt-1.5 w-44 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-[var(--shadow-elevated)]"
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

      {/* Left: Title, description, order pill, Open Sheet split button */}
      <div className="flex min-w-0 flex-1 flex-col items-start justify-between">
        <div className="w-full pr-6">
          <h3 className="truncate text-[clamp(15px,1vw,17.5px)] font-bold leading-[1.22] tracking-[-0.02em] text-ink">
            {sheet.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[clamp(11.5px,0.78vw,13px)] text-ink-muted">
            {sheet.description || "Order management sheet"}
          </p>

          {isAdmin && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line-control bg-surface px-2.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-soft">
              <Package
                className="h-3 w-3 shrink-0 text-ink-muted"
                strokeWidth={1.75}
              />
              <span>
                {sheet.orderCount} {sheet.orderCount === 1 ? "Order" : "Orders"}
              </span>
            </div>
          )}
        </div>

        <Link
          href={href}
          className="group/btn mt-2.5 inline-flex items-stretch overflow-hidden rounded-[8px] border-[1.5px] border-[#006838] bg-[#FAFDFB] transition hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
        >
          <span className="flex items-center px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#0B3C35]">
            Open Sheet
          </span>
          <span className="flex items-center justify-center bg-[#006838] px-2.5 text-white transition-colors group-hover/btn:bg-[#00552D]">
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:translate-x-0.5" strokeWidth={2.2} />
          </span>
        </Link>
      </div>

      {/* Right: 3D folder illustration */}
      <div className="flex shrink-0 items-center justify-center self-center pt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={folder.src}
          alt={folder.alt}
          width={folder.width}
          height={folder.height}
          loading={priority ? "eager" : "lazy"}
          className="ef-illustration-blend aspect-[396/336] w-[clamp(72px,5.8vw,108px)] object-contain"
        />
      </div>
    </article>
  );
}
