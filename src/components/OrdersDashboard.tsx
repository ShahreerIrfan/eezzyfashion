"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  Copy,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  X,
  ArrowLeft,
  PackagePlus,
} from "lucide-react";
import Link from "next/link";
import { AppShell, NavUser } from "@/components/AppShell";
import {
  OrderFormModal,
  OrderRecord,
  ProductOption,
  SheetAttributeDef,
} from "@/components/OrderFormModal";
import { formatBDT } from "@/lib/calculations";

export interface SheetSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface OrdersDashboardProps {
  user: NavUser;
  initialSheets: SheetSummary[];
}

export function OrdersDashboard({ user, initialSheets }: OrdersDashboardProps) {
  const [sheets, setSheets] = useState<SheetSummary[]>(initialSheets);
  const [activeSheetId, setActiveSheetId] = useState<string>(initialSheets[0]?.id || "");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [attributes, setAttributes] = useState<SheetAttributeDef[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "CONFIRMED" | "PENDING">("ALL");
  const [productFilter, setProductFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Modals
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [newSheetName, setNewSheetName] = useState("");
  const [newSheetDesc, setNewSheetDesc] = useState("");
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<OrderRecord | null>(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodSku, setProdSku] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodSaving, setProdSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeSheet = sheets.find((s) => s.id === activeSheetId) || null;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/products?limit=100");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }, []);

  const fetchSheetMeta = useCallback(async (sheetId: string) => {
    if (!sheetId) return;
    const res = await fetch(`/api/sheets/${sheetId}/attributes`);
    if (res.ok) {
      const data = await res.json();
      setAttributes(data.attributes || []);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!activeSheetId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        status: statusFilter,
      });
      if (search.trim()) params.set("search", search.trim());
      if (productFilter) params.set("productId", productFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/sheets/${activeSheetId}/orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [activeSheetId, page, statusFilter, search, productFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (activeSheetId) {
      fetchSheetMeta(activeSheetId);
    }
  }, [activeSheetId, fetchSheetMeta]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function handleToggleStatus(order: OrderRecord) {
    const nextStatus = order.status === "CONFIRMED" ? "PENDING" : "CONFIRMED";
    const res = await fetch(`/api/sheets/${activeSheetId}/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(`Order ${order.orderNumber} marked as ${nextStatus}`);
      fetchOrders();
    }
  }

  async function handleDuplicateOrder(order: OrderRecord) {
    const res = await fetch(`/api/sheets/${activeSheetId}/orders/${order.id}/duplicate`, {
      method: "POST",
    });
    if (res.ok) {
      showToast(`Order ${order.orderNumber} duplicated`);
      fetchOrders();
    }
  }

  async function handleDeleteOrder() {
    if (!confirmDeleteOrder) return;
    const res = await fetch(
      `/api/sheets/${activeSheetId}/orders/${confirmDeleteOrder.id}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      showToast(`Order ${confirmDeleteOrder.orderNumber} deleted`);
      setConfirmDeleteOrder(null);
      fetchOrders();
    }
  }

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSheetName, description: newSheetDesc }),
    });
    if (res.ok) {
      const data = await res.json();
      setSheets((prev) => [...prev, data.sheet]);
      setActiveSheetId(data.sheet.id);
      setNewSheetName("");
      setNewSheetDesc("");
      setAddSheetOpen(false);
      showToast(`Sheet "${data.sheet.name}" created`);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setProdSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: prodName,
          sku: prodSku,
          defaultPrice: Number(prodPrice) || 0,
          isActive: true,
        }),
      });
      if (res.ok) {
        setProdName("");
        setProdSku("");
        setProdPrice("");
        setAddProductOpen(false);
        showToast("Product added to catalogue");
        fetchProducts();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Failed to add product");
      }
    } finally {
      setProdSaving(false);
    }
  }

  return (
    <AppShell
      user={user}
      title={activeSheet ? activeSheet.name : "Order Management"}
      headerRight={
        <div className="flex items-center gap-2">
          <select
            value={activeSheetId}
            onChange={(e) => {
              setActiveSheetId(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm font-medium text-[#142C25] outline-none focus:border-[#1F6B50]"
            aria-label="Select Sheet"
          >
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {user.role === "ADMIN" && (
            <button
              onClick={() => setAddSheetOpen(true)}
              className="flex items-center gap-1 rounded-lg border border-[#E5E9E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#142C25] hover:bg-[#F5F7F6]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add Sheet</span>
            </button>
          )}
        </div>
      }
    >
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-[#142C25] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {!activeSheet ? (
        <div className="rounded-xl border border-[#E5E9E7] bg-white p-12 text-center">
          <FileSpreadsheet className="mx-auto mb-3 h-10 w-10 text-[#64748B]" />
          <h2 className="text-base font-semibold text-[#142C25]">No Sheets Available</h2>
          <p className="mt-1 text-sm text-[#64748B]">
            {user.role === "ADMIN"
              ? "Create your first sheet to start managing orders."
              : "Ask an administrator to assign you to a sheet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Sheet Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9E7] bg-white px-5 py-3.5 shadow-xs">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex items-center gap-1 rounded-lg border border-[#E5E9E7] px-2.5 py-1.5 text-xs font-medium text-[#64748B] transition hover:bg-[#F5F7F6] hover:text-[#142C25]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Sheets
              </Link>
              <div>
                <h2 className="text-base font-semibold text-[#142C25]">{activeSheet.name}</h2>
                {activeSheet.description && (
                  <p className="text-xs text-[#64748B]">{activeSheet.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-[#F5F7F6] px-3 py-1 font-medium text-[#142C25]">
                Total: {total}
              </span>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID, customer, phone..."
                  className="w-full rounded-lg border border-[#E5E9E7] py-1.5 pl-9 pr-3 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>

              <div className="flex rounded-lg border border-[#E5E9E7] bg-[#F5F7F6] p-0.5 text-xs font-medium">
                {(["ALL", "CONFIRMED", "PENDING"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`rounded-md px-3 py-1 transition ${
                      statusFilter === st
                        ? "bg-white text-[#142C25] shadow-xs"
                        : "text-[#64748B] hover:text-[#142C25]"
                    }`}
                  >
                    {st === "ALL" ? "All" : st === "CONFIRMED" ? "Confirmed" : "Pending"}
                  </button>
                ))}
              </div>

              <select
                value={productFilter}
                onChange={(e) => {
                  setProductFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-[#E5E9E7] bg-white px-2.5 py-1.5 text-xs text-[#142C25]"
              >
                <option value="">All Products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-[#E5E9E7] px-2.5 py-1.5 text-xs"
                title="From date"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-[#E5E9E7] px-2.5 py-1.5 text-xs"
                title="To date"
              />
            </div>

            <div className="flex items-center gap-2">
              {user.role === "ADMIN" && (
                <button
                  onClick={() => setAddProductOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-xs font-medium text-[#142C25] transition hover:bg-[#F5F7F6]"
                >
                  <PackagePlus className="h-3.5 w-3.5 text-[#1F6B50]" />
                  Add Product
                </button>
              )}
              {user.role === "ADMIN" && (
                <a
                  href={`/api/sheets/${activeSheetId}/export?format=xlsx&status=${statusFilter}&search=${encodeURIComponent(
                    search
                  )}`}
                  className="flex items-center gap-1.5 rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-xs font-medium text-[#142C25] hover:bg-[#F5F7F6]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Excel
                </a>
              )}
              <button
                onClick={() => {
                  setEditingOrder(null);
                  setOrderModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#195741]"
              >
                <Plus className="h-4 w-4" />
                New Order
              </button>
            </div>
          </div>

          {/* Record Count */}
          <div className="flex items-center justify-between px-1 text-xs text-[#64748B]">
            <span>
              Showing <strong>{orders.length}</strong> of <strong>{total}</strong> orders
            </span>
          </div>

          {/* Orders Table */}
          <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Customer & Delivery</th>
                    <th className="px-4 py-3">Ordered Items</th>
                    <th className="px-4 py-3 text-right">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9E7]">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={6} className="px-4 py-4">
                          <div className="h-4 w-full rounded bg-[#F5F7F6]" />
                        </td>
                      </tr>
                    ))
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-sm text-[#64748B]">
                        No orders found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F5F7F6]/60">
                        <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-xs font-semibold text-[#142C25]">
                          {order.orderNumber}
                        </td>
                        <td className="max-w-xs px-4 py-3 align-top">
                          <p className="font-semibold text-[#142C25]">{order.customerName}</p>
                          <p className="text-xs text-[#64748B]">
                            {order.phoneNumber} • {order.orderDate.slice(0, 10)}
                          </p>
                          <p className="mt-0.5 text-xs text-[#64748B]">{order.deliveryAddress}</p>
                          {order.notes && (
                            <p className="mt-1 rounded bg-[#F5F7F6] px-2 py-0.5 text-[11px] text-[#64748B]">
                              Note: {order.notes}
                            </p>
                          )}
                        </td>
                        <td className="max-w-sm px-4 py-3 align-top">
                          <div className="flex flex-wrap gap-1">
                            {order.items.map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center rounded-md border border-[#E5E9E7] bg-[#F5F7F6] px-2 py-0.5 text-xs font-medium text-[#142C25]"
                              >
                                {item.productSku} × {item.quantity}
                              </span>
                            ))}
                          </div>
                          {order.feedback && (
                            <p className="mt-1.5 text-xs italic text-[#64748B]">
                              &ldquo;{order.feedback}&rdquo;
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right align-top font-semibold text-[#142C25]">
                          {formatBDT(order.grandTotal)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <button
                            onClick={() => handleToggleStatus(order)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                              order.status === "CONFIRMED"
                                ? "bg-[#E8F3ED] text-[#1F6B50]"
                                : "bg-amber-50 text-amber-700"
                            }`}
                            title="Click to toggle status"
                          >
                            {order.status === "CONFIRMED" ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {order.status === "CONFIRMED" ? "Confirmed" : "Pending"}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingOrder(order);
                                setOrderModalOpen(true);
                              }}
                              className="rounded p-1.5 text-[#64748B] hover:bg-[#E8F3ED] hover:text-[#1F6B50]"
                              title="Edit order"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDuplicateOrder(order)}
                              className="rounded p-1.5 text-[#64748B] hover:bg-[#F5F7F6] hover:text-[#142C25]"
                              title="Duplicate order"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            {user.role === "ADMIN" && (
                              <button
                                onClick={() => setConfirmDeleteOrder(order)}
                                className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700"
                                title="Delete order"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#E5E9E7] px-4 py-3 text-xs text-[#64748B]">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded border border-[#E5E9E7] p-1 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded border border-[#E5E9E7] p-1 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Form Drawer */}
      {activeSheetId && (
        <OrderFormModal
          open={orderModalOpen}
          sheetId={activeSheetId}
          attributes={attributes}
          products={products}
          editingOrder={editingOrder}
          onClose={() => setOrderModalOpen(false)}
          onSaved={() => {
            showToast(editingOrder ? "Order updated" : "Order created");
            fetchOrders();
          }}
        />
      )}

      {/* Add Sheet Modal */}
      {addSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#142C25]">Create New Sheet</h3>
              <button onClick={() => setAddSheetOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleCreateSheet} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Sheet Name *</label>
                <input
                  type="text"
                  required
                  value={newSheetName}
                  onChange={(e) => setNewSheetName(e.target.value)}
                  placeholder="e.g. Panjabi Orders"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Description</label>
                <input
                  type="text"
                  value={newSheetDesc}
                  onChange={(e) => setNewSheetDesc(e.target.value)}
                  placeholder="Optional description"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSheetOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Create Sheet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Product Modal */}
      {addProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#142C25]">
                Add Product for {activeSheet?.name}
              </h3>
              <button onClick={() => setAddProductOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Product Name *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Jamdani Sharee"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">SKU / Code *</label>
                  <input
                    type="text"
                    required
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    placeholder="e.g. HD-2014"
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Default Price (৳) *</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="1500"
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddProductOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={prodSaving}
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {prodSaving ? "Saving..." : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDeleteOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-[#142C25]">Delete Order?</h3>
            <p className="mt-2 text-sm text-[#64748B]">
              Are you sure you want to delete order{" "}
              <strong>{confirmDeleteOrder.orderNumber}</strong>? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmDeleteOrder(null)}
                className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteOrder}
                className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
