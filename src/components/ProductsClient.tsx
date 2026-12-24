"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Edit2, Archive, Upload, X } from "lucide-react";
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
  const [status, setStatus] = useState("all");
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [defaultPrice, setDefaultPrice] = useState(0);
  const [description, setDescription] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    const params = new URLSearchParams({ status, limit: "50" });
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/products?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setTotal(data.total || 0);
    }
  }, [search, status]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function openCreate() {
    setEditing(null);
    setName("");
    setSku("");
    setCategoryId("");
    setDefaultPrice(0);
    setDescription("");
    setModalOpen(true);
  }

  function openEdit(p: ProductItem) {
    setEditing(p);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.category?.id || "");
    setDefaultPrice(p.defaultPrice);
    setDescription(p.description || "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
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
    if (res.ok) {
      setModalOpen(false);
      setToast(editing ? "Product updated" : "Product created");
      setTimeout(() => setToast(null), 3000);
      fetchProducts();
    }
  }

  async function handleArchive(p: ProductItem) {
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (res.ok) {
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
      setToast(`Imported ${data.importedCount} products`);
      setTimeout(() => setToast(null), 3000);
      fetchProducts();
    }
    e.target.value = "";
  }

  return (
    <AppShell user={user} title="Product Catalogue">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-[#142C25] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or SKU..."
                className="w-full rounded-lg border border-[#E5E9E7] py-1.5 pl-9 pr-3 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <span className="text-xs text-[#64748B]">{total} products</span>
          </div>

          {user.role === "ADMIN" && (
            <div className="flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-xs font-medium text-[#142C25] hover:bg-[#F5F7F6]">
                <Upload className="h-3.5 w-3.5" />
                Import CSV/Excel
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
              <button
                onClick={openCreate}
                className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#195741]"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase text-[#64748B]">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Default Price</th>
                <th className="px-4 py-3">Status</th>
                {user.role === "ADMIN" && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9E7]">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F7F6]/60">
                  <td className="px-4 py-3 font-medium text-[#142C25]">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{p.sku}</td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">
                    {p.category?.name || "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatBDT(p.defaultPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.isActive
                          ? "bg-[#E8F3ED] text-[#1F6B50]"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  {user.role === "ADMIN" && (
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#E8F3ED] hover:text-[#1F6B50]"
                        title="Edit"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleArchive(p)}
                        className="rounded p-1.5 text-[#64748B] hover:bg-amber-50 hover:text-amber-700"
                        title={p.isActive ? "Deactivate" : "Activate"}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing ? "Edit Product" : "Add Product"}
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">SKU *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Default Price (৳) *</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={defaultPrice}
                    onChange={(e) => setDefaultPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm"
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
                <label className="mb-1 block text-xs font-medium">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
