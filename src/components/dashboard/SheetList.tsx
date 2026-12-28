"use client";

import Link from "next/link";
import { ExternalLink, Package, Plus } from "lucide-react";
import { DashboardSheetItem } from "./SheetCard";
import { getSheetFolderAsset } from "./sheet-folder-asset";

interface SheetListProps {
  sheets: DashboardSheetItem[];
  isAdmin: boolean;
  onCreateSheet: () => void;
}

export function SheetList({ sheets, isAdmin, onCreateSheet }: SheetListProps) {
  return (
    <div className="overflow-hidden rounded-[clamp(12px,0.95vw,18px)] border border-line bg-surface shadow-[var(--shadow-card)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface-tint text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-3.5">Sheet</th>
              <th className="hidden px-4 py-3.5 md:table-cell">Description</th>
              {isAdmin && <th className="px-4 py-3.5">Orders</th>}
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {sheets.map((sheet) => {
              const folder = getSheetFolderAsset(sheet);
              return (
                <tr
                  key={sheet.id}
                  className="transition-colors hover:bg-surface-tint/70"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={folder.src}
                        alt={folder.alt}
                        width={folder.width}
                        height={folder.height}
                        loading="lazy"
                        className="ef-illustration-blend aspect-[396/336] h-10 w-auto shrink-0 object-contain"
                      />
                      <span className="font-semibold text-ink">{sheet.name}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3.5 text-sm text-ink-muted md:table-cell">
                    {sheet.description || "Order management sheet"}
                  </td>
                  {isAdmin && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm font-medium tabular-nums text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <Package className="h-4 w-4 text-ink-muted" strokeWidth={1.65} />
                        {sheet.orderCount} {sheet.orderCount === 1 ? "Order" : "Orders"}
                      </span>
                    </td>
                  )}
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <Link
                      href={`/dashboard?sheetId=${sheet.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                      Open Sheet
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.95} />
                    </Link>
                  </td>
                </tr>
              );
            })}
            {isAdmin && (
              <tr>
                <td colSpan={4} className="bg-create-tile px-5 py-3">
                  <button
                    type="button"
                    onClick={onCreateSheet}
                    className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand hover:underline"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.85} />
                    Create New Sheet
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
