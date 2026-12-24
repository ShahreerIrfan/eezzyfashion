"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  Plus,
  ArrowRight,
  X,
  Layers,
  Search,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";

export interface DashboardSheetCard {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  orderCount: number;
}

export function DashboardHome({
  user,
  initialSheets,
}: {
  user: NavUser;
  initialSheets: DashboardSheetCard[];
}) {
  const router = useRouter();
  const [sheets, setSheets] = useState<DashboardSheetCard[]>(initialSheets);
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const totalOrders = useMemo(
    () => sheets.reduce((sum, s) => sum + s.orderCount, 0),
    [sheets]
  );

  const filteredSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sheets;
    return sheets.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q)
    );
  }, [sheets, query]);

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create sheet");
        return;
      }
      setSheets((prev) => [
        ...prev,
        {
          id: data.sheet.id,
          name: data.sheet.name,
          slug: data.sheet.slug,
          description: data.sheet.description,
          orderCount: 0,
        },
      ]);
      setName("");
      setDescription("");
      setAddOpen(false);
      setToast(`Sheet "${data.sheet.name}" created`);
      setTimeout(() => setToast(null), 3000);
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell
      user={user}
      title="Dashboard"
      subtitle="Select an order sheet to view and manage its orders"
      headerRight={
        user.role === "ADMIN" ? (
          <button
            onClick={() => {
              setError(null);
              setAddOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#195741]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Sheet</span>
          </button>
        ) : null
      }
    >
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#142C25] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#86EFAC]" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Compact Summary Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Accessible Sheets</p>
              <p className="text-xl font-bold tracking-tight text-[#142C25]">
                {sheets.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Total Orders</p>
              <p className="text-xl font-bold tracking-tight text-[#142C25]">
                {totalOrders}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div>
              <p className="text-xs font-medium text-[#64748B]">Signed in as</p>
              <p className="truncate text-sm font-semibold text-[#142C25]">
                {user.name || user.email}
              </p>
            </div>
            <span className="rounded-full bg-[#E8F3ED] px-3 py-1 text-xs font-semibold text-[#1F6B50]">
              {user.role}
            </span>
          </div>
        </div>

        {/* Section Header + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#142C25]">
              Your Order Sheets
            </h2>
            <p className="text-xs text-[#64748B]">
              Each sheet maintains independent orders and custom fields.
            </p>
          </div>
          {sheets.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter sheets..."
                className="w-full rounded-lg border border-[#E5E9E7] bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
              />
            </div>
          )}
        </div>

        {/* Sheet Cards Grid */}
        {sheets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfd6d3] bg-white p-14 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F7F6] text-[#64748B]">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-[#142C25]">
              No Sheets Available
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#64748B]">
              {user.role === "ADMIN"
                ? "Create your first sheet to start organizing and tracking orders."
                : "Ask an administrator to assign you access to a sheet."}
            </p>
            {user.role === "ADMIN" && (
              <button
                onClick={() => setAddOpen(true)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#195741]"
              >
                <Plus className="h-4 w-4" />
                Create First Sheet
              </button>
            )}
          </div>
        ) : filteredSheets.length === 0 ? (
          <div className="rounded-xl border border-[#E5E9E7] bg-white p-10 text-center text-sm text-[#64748B]">
            No sheets match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSheets.map((sheet) => (
              <Link
                key={sheet.id}
                href={`/?sheetId=${sheet.id}`}
                className="group flex flex-col justify-between rounded-xl border border-[#E5E9E7] bg-white p-5 transition-all hover:border-[#1F6B50] hover:shadow-sm"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50] transition group-hover:bg-[#1F6B50] group-hover:text-white">
                      <Layers className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-[#E5E9E7] bg-[#F5F7F6] px-2.5 py-0.5 text-xs font-medium text-[#142C25]">
                      {sheet.orderCount} {sheet.orderCount === 1 ? "order" : "orders"}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#142C25] transition group-hover:text-[#1F6B50]">
                    {sheet.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {sheet.description || "Manage orders, customer details, and delivery status."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E5E9E7] pt-3.5 text-xs font-semibold text-[#1F6B50]">
                  <span>Open Sheet</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create New Sheet Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E9E7] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#142C25]">
                  Create New Sheet
                </h3>
                <p className="text-xs text-[#64748B]">
                  New sheets include all default order fields automatically.
                </p>
              </div>
              <button
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSheet} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Sheet Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Panjabi Orders"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description of what this sheet tracks"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-4 py-2 text-sm font-medium text-[#142C25] hover:bg-[#F5F7F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-[#1F6B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#195741] disabled:opacity-60"
                >
                  {creating ? "Creating..." : "Create Sheet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
