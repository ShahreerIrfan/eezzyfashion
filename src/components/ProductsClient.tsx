"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit2,
  Archive,
  Upload,
  X,
  Package,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import * as XLSX from "xlsx";
import { AppShell, NavUser } from "@/components/AppShell";
import { formatBDT } from "@/lib/calculations";

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  defaultPrice: number;
  description: string | null;
  isActive: boolean;
  category: { id: string; name: string } | null;
}

export function ProductsClient({ user }: { user: NavUser }) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [defaultPrice, setDefaultPrice] = useState(0);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status, limit: "50" });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setTotal(data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function openCreate() {
    setEditing(null);
    setError(null);
    setName("");
    setSku("");
    setCategoryId("");
    setDefaultPrice(0);
    setDescription("");
    setModalOpen(true);
  }

  function openEdit(p: ProductItem) {
    setEditing(p);
    setError(null);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.category?.id || "");
    setDefaultPrice(p.defaultPrice);
    setDescription(p.description || "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sku,
          categoryId: categoryId || null,
          defaultPrice: Number(defaultPrice),
          description: description || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save product");
        return;
      }
      setModalOpen(false);
      showToast(editing ? "Product updated" : "Product added to catalogue");
      fetchProducts();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(p: ProductItem) {
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (res.ok) {
      showToast(p.isActive ? "Product deactivated" : "Product activated");
      fetchProducts();
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
    const rows = raw.map((r) => ({
      name: String(r.Name || r.name || ""),
      sku: String(r.SKU || r.sku || ""),
      category: r.Category || r.category ? String(r.Category || r.category) : undefined,
      defaultPrice: Number(r.Price || r.defaultPrice || 0),
      description: r.Description ? String(r.Description) : undefined,
    }));

    const res = await fetch("/api/products/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows }),
    });
    if (res.ok) {
      const data = await res.json();
      showToast(`Imported ${data.importedCount} products`);
      fetchProducts();
    }
    e.target.value = "";
  }

  return (
    <AppShell
      user={user}
      title="Product Catalogue"
      subtitle="Centralized products shared across all order sheets"
      headerRight={
        user.role === "ADMIN" ? (
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#195741]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Product</span>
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

      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[240px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="w-full rounded-lg border border-[#E5E9E7] py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
              />
            </div>

            <div className="flex rounded-lg border border-[#E5E9E7] bg-[#F5F7F6] p-0.5 text-xs font-medium">
              {(["all", "active", "inactive"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatus(st)}
                  className={`rounded-md px-3 py-1 capitalize transition ${
                    status === st
                      ? "bg-white text-[#142C25] shadow-xs"
                      : "text-[#64748B] hover:text-[#142C25]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <span className="rounded-full bg-[#F5F7F6] px-2.5 py-1 text-xs font-medium text-[#64748B]">
              {total} {total === 1 ? "product" : "products"}
            </span>
          </div>

          {user.role === "ADMIN" && (
            <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E5E9E7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#142C25] transition hover:bg-[#F5F7F6]">
              <Upload className="h-3.5 w-3.5 text-[#1F6B50]" />
              Import CSV / Excel
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">SKU</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5 text-right">Default Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  {user.role === "ADMIN" && (
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E7]">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-5 py-4">
                        <div className="h-4 w-full rounded bg-[#F5F7F6]" />
                      </td>
                    </tr>
                  ))
                ) : products.length === 0 ? (
                  <tr>
                    <td
                      colSpan={user.role === "ADMIN" ? 6 : 5}
                      className="px-5 py-14 text-center"
                    >
                      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F7F6] text-[#64748B]">
                        <Package className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium text-[#142C25]">
                        No products found
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {user.role === "ADMIN"
                          ? "Add your first product or import from CSV/Excel."
                          : "No products match your current filter."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="transition hover:bg-[#F5F7F6]/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F3ED] text-[#1F6B50]">
                            <Package className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-[#142C25]">{p.name}</p>
                            {p.description && (
                              <p className="line-clamp-1 max-w-xs text-xs text-[#64748B]">
                                {p.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md border border-[#E5E9E7] bg-[#F5F7F6] px-2 py-0.5 font-mono text-xs font-medium text-[#142C25]">
                          {p.sku}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748B]">
                        {p.category?.name || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#142C25]">
                        {formatBDT(p.defaultPrice)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            p.isActive
                              ? "bg-[#E8F3ED] text-[#1F6B50]"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      {user.role === "ADMIN" && (
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEdit(p)}
                              className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-[#E8F3ED] hover:text-[#1F6B50]"
                              title="Edit product"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(p)}
                              className={`rounded-lg p-1.5 transition ${
                                p.isActive
                                  ? "text-[#64748B] hover:bg-amber-50 hover:text-amber-700"
                                  : "text-[#64748B] hover:bg-[#E8F3ED] hover:text-[#1F6B50]"
                              }`}
                              title={p.isActive ? "Deactivate" : "Restore"}
                            >
                              {p.isActive ? (
                                <Archive className="h-3.5 w-3.5" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E9E7] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#142C25]">
                  {editing ? "Edit Product" : "Add Product"}
                </h3>
                <p className="text-xs text-[#64748B]">
                  Available across all order sheets when active.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jamdani Sharee"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                    SKU / Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. HD-2014"
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                    Default Price (৳) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={defaultPrice}
                    onChange={(e) => setDefaultPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional notes or details"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-4 py-2 text-sm font-medium text-[#142C25] hover:bg-[#F5F7F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1F6B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#195741] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
