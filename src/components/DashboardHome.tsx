"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, Plus, ArrowRight, X, Layers } from "lucide-react";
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
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      if (res.ok) {
        const data = await res.json();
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
        router.refresh();
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell
      user={user}
      title="Dashboard"
      headerRight={
        user.role === "ADMIN" ? (
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-[#195741]"
          >
            <Plus className="h-4 w-4" />
            New Sheet
          </button>
        ) : null
      }
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-[#142C25]">Your Order Sheets</h2>
          <p className="text-sm text-[#64748B]">
            Select a sheet below to view, create, and manage its orders.
          </p>
        </div>

        {sheets.length === 0 ? (
          <div className="rounded-xl border border-[#E5E9E7] bg-white p-12 text-center">
            <FileSpreadsheet className="mx-auto mb-3 h-10 w-10 text-[#64748B]" />
            <h3 className="text-base font-semibold text-[#142C25]">No Sheets Available</h3>
            <p className="mt-1 text-sm text-[#64748B]">
              {user.role === "ADMIN"
                ? "Create your first sheet to start managing orders."
                : "Ask an administrator to assign you access to a sheet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sheets.map((sheet) => (
              <Link
                key={sheet.id}
                href={`/?sheetId=${sheet.id}`}
                className="group flex flex-col justify-between rounded-xl border border-[#E5E9E7] bg-white p-5 transition hover:border-[#1F6B50] hover:shadow-sm"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F3ED] text-[#1F6B50]">
                      <Layers className="h-4 w-4" />
                    </div>
                    <span className="rounded-full bg-[#F5F7F6] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                      {sheet.orderCount} {sheet.orderCount === 1 ? "order" : "orders"}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#142C25] group-hover:text-[#1F6B50]">
                    {sheet.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">
                    {sheet.description || "Manage orders, customer details, and status."}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#1F6B50]">
                  <span>Open Sheet</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#142C25]">Create New Sheet</h3>
              <button onClick={() => setAddOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleCreateSheet} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Sheet Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Panjabi Orders"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white disabled:opacity-60"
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
