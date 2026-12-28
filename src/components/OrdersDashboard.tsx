"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  FileSpreadsheet,
  MapPin,
  PackagePlus,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";
import { CreateSheetDrawer, CreatedSheetResult } from "@/components/CreateSheetDrawer";
import {
  OrderFormModal,
  OrderRecord,
  ProductOption,
  SheetAttributeDef,
} from "@/components/OrderFormModal";
import {
  Badge,
  Button,
  ConfirmDialog,
  Drawer,
  FieldLabel,
  Input,
  Modal,
  TableSkeleton,
  Toast,
  cn,
  getSheetAccent,
} from "@/components/ui";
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
  const isAdmin = user.role === "ADMIN";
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

  // Drawers & Modals
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [viewingOrder, setViewingOrder] = useState<OrderRecord | null>(null);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<OrderRecord | null>(null);
  const [deletingOrder, setDeletingOrder] = useState(false);

  // Quick Add Product
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodSku, setProdSku] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodSaving, setProdSaving] = useState(false);
  const [prodError, setProdError] = useState<string | null>(null);

  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const activeSheet = sheets.find((s) => s.id === activeSheetId) || null;
  const activeAccent = activeSheet ? getSheetAccent(activeSheet.id) : null;

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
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
        setTotalPages(Math.max(1, data.totalPages || 1));
      } else {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not load orders", "error");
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
      notify(
        `Order ${order.orderNumber} marked as ${nextStatus === "CONFIRMED" ? "Confirmed" : "Pending"}`,
        "success"
      );
      if (viewingOrder?.id === order.id) {
        setViewingOrder({ ...order, status: nextStatus });
      }
      fetchOrders();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error || "Could not update status", "error");
    }
  }

  async function handleConfirmDeleteOrder() {
    if (!confirmDeleteOrder) return;
    setDeletingOrder(true);
    try {
      const res = await fetch(
        `/api/sheets/${activeSheetId}/orders/${confirmDeleteOrder.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        notify(`Deleted order ${confirmDeleteOrder.orderNumber}`, "success");
        if (viewingOrder?.id === confirmDeleteOrder.id) {
          setViewingOrder(null);
        }
        setConfirmDeleteOrder(null);
        fetchOrders();
      } else {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not delete order", "error");
      }
    } finally {
      setDeletingOrder(false);
    }
  }

  function handleSheetCreated(sheet: CreatedSheetResult) {
    setSheets((prev) => [
      ...prev,
      {
        id: sheet.id,
        name: sheet.name,
        slug: sheet.slug,
        description: sheet.description,
      },
    ]);
    setActiveSheetId(sheet.id);
    setPage(1);
    notify(`Sheet "${sheet.name}" created`, "success");
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setProdError(null);
    setProdSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: prodName.trim(),
          sku: prodSku.trim(),
          defaultPrice: Number(prodPrice) || 0,
          isActive: true,
        }),
      });
      if (res.ok) {
        setProdName("");
        setProdSku("");
        setProdPrice("");
        setAddProductOpen(false);
        notify("Product added to catalogue", "success");
        fetchProducts();
      } else {
        const data = await res.json().catch(() => ({}));
        setProdError(data.error || "Failed to add product");
      }
    } finally {
      setProdSaving(false);
    }
  }

  const hasActiveFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    Boolean(productFilter) ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setProductFilter("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  }

  function renderOrderDetailsDrawer() {
    if (!viewingOrder) return null;
    const adv = viewingOrder.advancedPayment ?? 0;
    const due = Math.max(0, viewingOrder.grandTotal - adv);
    const totalQty = viewingOrder.items.reduce((sum, i) => sum + i.quantity, 0);

    return (
      <Drawer
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
        title={viewingOrder.orderNumber}
        description={`${activeSheet?.name || "Order"} · ${viewingOrder.orderDate.slice(0, 10)}`}
        badge={
          <Badge variant={viewingOrder.status === "CONFIRMED" ? "emerald" : "amber"} dot>
            {viewingOrder.status === "CONFIRMED" ? "Confirmed" : "Pending"}
          </Badge>
        }
        widthClass="max-w-xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggleStatus(viewingOrder)}
              >
                Mark as {viewingOrder.status === "CONFIRMED" ? "Pending" : "Confirmed"}
              </Button>
              {isAdmin && (
                <Button
                  variant="dangerSoft"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setConfirmDeleteOrder(viewingOrder)}
                >
                  Delete
                </Button>
              )}
            </div>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="h-3.5 w-3.5" />}
              onClick={() => {
                const target = viewingOrder;
                setViewingOrder(null);
                setEditingOrder(target);
                setOrderModalOpen(true);
              }}
            >
              Edit order
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Customer & Delivery */}
          <section className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Customer & delivery
            </h3>
            <div className="divide-y divide-line-soft rounded-xl border border-line bg-surface-tint/60">
              <div className="flex items-start gap-3 px-4 py-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {viewingOrder.customerName}
                  </p>
                  {viewingOrder.contactPerson && (
                    <p className="mt-0.5 text-xs font-medium text-brand">
                      Contact person: {viewingOrder.contactPerson}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <Phone className="h-4 w-4 shrink-0 text-ink-subtle" />
                <p className="text-sm tabular-nums text-ink">{viewingOrder.phoneNumber}</p>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <Calendar className="h-4 w-4 shrink-0 text-ink-subtle" />
                <p className="text-sm tabular-nums text-ink">
                  {viewingOrder.orderDate.slice(0, 10)}
                </p>
              </div>
              <div className="flex items-start gap-3 px-4 py-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                <p className="text-sm text-ink">{viewingOrder.deliveryAddress}</p>
              </div>
            </div>
          </section>

          {/* Ordered Items Table */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Ordered items
              </h3>
              <span className="text-xs font-medium tabular-nums text-ink-subtle">
                Total qty: {totalQty}
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-tint text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-3.5 py-2.5">Product</th>
                    <th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-3 py-2.5 text-right">Unit price</th>
                    <th className="px-3.5 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {viewingOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-medium text-ink">{item.productName}</p>
                        <p className="font-mono text-[11px] text-ink-subtle">
                          {item.productSku}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-ink">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-ink-muted">
                        {formatBDT(item.unitPrice)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-ink">
                        {formatBDT(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Payment Summary */}
          <section className="space-y-2 rounded-xl border border-line bg-surface-tint/60 p-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBDT(viewingOrder.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Delivery charge</span>
              <span className="tabular-nums">{formatBDT(viewingOrder.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink">
              <span>Grand total</span>
              <span className="tabular-nums text-brand">{formatBDT(viewingOrder.grandTotal)}</span>
            </div>
            {adv > 0 && (
              <>
                <div className="flex justify-between text-xs font-medium text-emerald-ink">
                  <span>Advanced payment</span>
                  <span className="tabular-nums">{formatBDT(adv)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-amber-ink">
                  <span>Due amount</span>
                  <span className="tabular-nums">{formatBDT(due)}</span>
                </div>
              </>
            )}
          </section>

          {/* Commission */}
          {(viewingOrder.commissionName || (viewingOrder.commissionAmount ?? 0) > 0) && (
            <section className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-tint/60 px-4 py-3 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Commission
                </p>
                <p className="mt-0.5 font-medium text-ink">
                  {viewingOrder.commissionName || "—"}
                </p>
              </div>
              <p className="text-base font-bold tabular-nums text-ink">
                {formatBDT(viewingOrder.commissionAmount ?? 0)}
              </p>
            </section>
          )}

          {/* Notes & Feedback */}
          {(viewingOrder.notes || viewingOrder.feedback) && (
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {viewingOrder.notes && (
                <div className="rounded-xl border border-line-soft bg-surface-tint/60 p-3.5">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Notes
                  </p>
                  <p className="text-xs leading-relaxed text-ink-soft">
                    {viewingOrder.notes}
                  </p>
                </div>
              )}
              {viewingOrder.feedback && (
                <div className="rounded-xl border border-line-soft bg-surface-tint/60 p-3.5">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Customer feedback
                  </p>
                  <p className="text-xs italic leading-relaxed text-ink-soft">
                    &ldquo;{viewingOrder.feedback}&rdquo;
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Custom Sheet Attributes */}
          {viewingOrder.customValues && viewingOrder.customValues.length > 0 && (
            <section className="space-y-2.5 border-t border-line-soft pt-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Custom fields
              </h3>
              <div className="divide-y divide-line-soft rounded-xl border border-line bg-surface">
                {viewingOrder.customValues.map((cv) => {
                  const attr = attributes.find((a) => a.id === cv.attributeId);
                  if (!attr) return null;
                  const val =
                    typeof cv.value === "boolean"
                      ? cv.value
                        ? "Yes"
                        : "No"
                      : String(cv.value ?? "—");
                  return (
                    <div
                      key={cv.attributeId}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                    >
                      <span className="font-medium text-ink-muted">{attr.label}</span>
                      <span className="font-semibold text-ink">{val}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </Drawer>
    );
  }

  return (
    <AppShell
      user={user}
      title={activeSheet ? activeSheet.name : "Order Management"}
      subtitle={activeSheet?.description || undefined}
      headerRight={
        <div className="flex items-center gap-2">
          <select
            value={activeSheetId}
            onChange={(e) => {
              setActiveSheetId(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink outline-none transition hover:border-brand/50 focus:border-brand focus:ring-2 focus:ring-brand/15"
            aria-label="Select Sheet"
          >
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {isAdmin && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setAddSheetOpen(true)}
            >
              <span className="hidden sm:inline">New sheet</span>
            </Button>
          )}
        </div>
      }
    >
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      {!activeSheet ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-surface p-14 text-center">
          <FileSpreadsheet className="mx-auto mb-3 h-10 w-10 text-ink-subtle" />
          <h2 className="text-base font-semibold text-ink">No Sheets Available</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {isAdmin
              ? "Create your first sheet to start managing orders."
              : "Ask an administrator to assign you to a sheet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          {/* Sheet Subheader */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-tint/50 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-muted transition hover:border-line-strong hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All sheets
              </Link>
              <div className="flex items-center gap-2">
                {activeAccent && (
                  <span
                    aria-hidden="true"
                    className={cn("h-2.5 w-2.5 shrink-0 rounded-full", activeAccent.dot)}
                  />
                )}
                <h2 className="text-sm font-semibold text-ink">{activeSheet.name}</h2>
              </div>
              {isAdmin ? (
                <span className="hidden rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-muted sm:inline-flex">
                  {total.toLocaleString("en-BD")} {total === 1 ? "order" : "orders"}
                </span>
              ) : (
                <span className="hidden rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted sm:inline-flex">
                  My orders
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<PackagePlus className="h-3.5 w-3.5 text-brand" />}
                  onClick={() => {
                    setProdError(null);
                    setAddProductOpen(true);
                  }}
                >
                  Add product
                </Button>
              )}
              {isAdmin && (
                <a
                  href={`/api/sheets/${activeSheetId}/export?format=xlsx&status=${statusFilter}&search=${encodeURIComponent(
                    search
                  )}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-xs font-semibold text-ink transition hover:border-brand/50 hover:bg-surface-tint"
                >
                  <Download className="h-3.5 w-3.5 text-ink-subtle" />
                  Export
                </a>
              )}
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditingOrder(null);
                  setOrderModalOpen(true);
                }}
              >
                New order
              </Button>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID, customer, phone..."
                  aria-label="Search orders"
                  className="h-9 w-full rounded-lg border border-line bg-surface-tint/60 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle transition focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div
                className="inline-flex rounded-lg border border-line bg-surface-tint p-0.5 text-xs font-medium"
                role="tablist"
                aria-label="Order status filter"
              >
                {(["ALL", "CONFIRMED", "PENDING"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === st}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={cn(
                      "cursor-pointer rounded-md px-3 py-1 transition",
                      statusFilter === st
                        ? "bg-surface font-semibold text-ink shadow-[0_1px_2px_rgba(16,38,31,0.08)]"
                        : "text-ink-muted hover:text-ink"
                    )}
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
                aria-label="Filter by product"
                className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              >
                <option value="">All products</option>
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
                className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs text-ink focus:border-brand focus:outline-none"
                title="From date"
                aria-label="From date"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-line bg-surface px-2.5 text-xs text-ink focus:border-brand focus:outline-none"
                title="To date"
                aria-label="To date"
              />

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="cursor-pointer px-2 text-xs font-medium text-brand hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            {isAdmin ? (
              <span className="text-xs font-medium tabular-nums text-ink-subtle">
                Showing {orders.length} of {total}
              </span>
            ) : (
              <span className="text-xs font-medium text-ink-subtle">
                Showing your created orders
              </span>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-tint text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Ordered items</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {loading ? (
                  <TableSkeleton rows={5} columns={6} />
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <p className="text-sm font-semibold text-ink">
                        No orders found
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {hasActiveFilters
                          ? "Try adjusting or clearing your filters."
                          : "Create the first order in this sheet."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const adv = order.advancedPayment ?? 0;
                    const due = Math.max(0, order.grandTotal - adv);
                    return (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-surface-tint/70"
                      >
                        <td className="whitespace-nowrap px-5 py-3 align-middle">
                          <button
                            type="button"
                            onClick={() => setViewingOrder(order)}
                            className="cursor-pointer rounded border border-line bg-surface-tint px-2 py-0.5 font-mono text-xs font-semibold text-ink transition hover:border-brand/50 hover:bg-brand-soft hover:text-brand"
                          >
                            {order.orderNumber}
                          </button>
                          <p className="mt-1 text-[11px] tabular-nums text-ink-subtle">
                            {order.orderDate.slice(0, 10)}
                          </p>
                        </td>

                        <td className="max-w-[240px] px-4 py-3 align-middle">
                          <p className="truncate font-semibold text-ink">{order.customerName}</p>
                          <p className="mt-0.5 truncate text-xs tabular-nums text-ink-muted">
                            {order.phoneNumber}
                          </p>
                        </td>

                        <td className="max-w-sm px-4 py-3 align-middle">
                          <div className="flex flex-wrap gap-1.5">
                            {order.items.map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center rounded-md border border-line bg-surface-tint px-2 py-0.5 text-xs font-medium tabular-nums text-ink-soft"
                              >
                                {item.productSku} × {item.quantity}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right align-middle">
                          <p className="font-semibold tabular-nums text-ink">
                            {formatBDT(order.grandTotal)}
                          </p>
                          {adv > 0 && (
                            <p className="mt-0.5 text-[11px] font-medium tabular-nums text-amber-ink">
                              Due: {formatBDT(due)}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 align-middle">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(order)}
                            title="Click to toggle status"
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                              order.status === "CONFIRMED"
                                ? "border-emerald-border bg-emerald-soft text-emerald-ink hover:bg-emerald-100"
                                : "border-amber-border bg-amber-soft text-amber-ink hover:bg-amber-100"
                            )}
                          >
                            {order.status === "CONFIRMED" ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {order.status === "CONFIRMED" ? "Confirmed" : "Pending"}
                          </button>
                        </td>

                        <td className="whitespace-nowrap px-5 py-3 text-right align-middle">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingOrder(order)}
                              title="View order details"
                              aria-label={`View order ${order.orderNumber}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition hover:border-brand/50 hover:bg-brand-soft hover:text-brand"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingOrder(order);
                                setOrderModalOpen(true);
                              }}
                              title="Edit order"
                              aria-label={`Edit order ${order.orderNumber}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition hover:border-line-strong hover:bg-surface-sunken hover:text-ink"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrder(order)}
                                title="Delete order"
                                aria-label={`Delete order ${order.orderNumber}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink-subtle transition hover:border-danger-border hover:bg-danger-soft hover:text-danger-ink"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-line-soft md:hidden">
            {loading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-lg bg-surface-sunken" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-ink-muted">
                No orders found.
              </div>
            ) : (
              orders.map((order) => {
                const adv = order.advancedPayment ?? 0;
                const due = Math.max(0, order.grandTotal - adv);
                return (
                  <div key={order.id} className="space-y-2.5 px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-ink">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 font-semibold text-ink">
                          {order.customerName}
                        </p>
                        {order.contactPerson && (
                          <p className="text-xs text-brand">Contact: {order.contactPerson}</p>
                        )}
                        <p className="text-xs tabular-nums text-ink-muted">
                          {order.phoneNumber} · {order.orderDate.slice(0, 10)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold tabular-nums text-ink">
                          {formatBDT(order.grandTotal)}
                        </p>
                        {adv > 0 && (
                          <p className="text-[11px] font-medium tabular-nums text-amber-ink">
                            Due: {formatBDT(due)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {order.items.map((item, idx) => (
                        <span
                          key={idx}
                          className="rounded border border-line bg-surface-tint px-2 py-0.5 text-[11px] font-medium text-ink-soft"
                        >
                          {item.productSku} × {item.quantity}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(order)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          order.status === "CONFIRMED"
                            ? "border-emerald-border bg-emerald-soft text-emerald-ink"
                            : "border-amber-border bg-amber-soft text-amber-ink"
                        )}
                      >
                        {order.status === "CONFIRMED" ? "Confirmed" : "Pending"}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingOrder(order)}
                          aria-label={`View order ${order.orderNumber}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink-soft"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingOrder(order);
                            setOrderModalOpen(true);
                          }}
                          aria-label={`Edit order ${order.orderNumber}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink-soft"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteOrder(order)}
                            aria-label={`Delete order ${order.orderNumber}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger-border bg-danger-soft text-danger-ink"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-line bg-surface-tint/50 px-5 py-3 text-xs text-ink-muted">
              <span className="tabular-nums">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="xs"
                  disabled={page <= 1}
                  leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  disabled={page >= totalPages}
                  rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order Details Drawer */}
      {renderOrderDetailsDrawer()}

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
            notify(editingOrder ? "Order updated" : "Order created", "success");
            fetchOrders();
          }}
        />
      )}

      {/* Shared Create Sheet Drawer */}
      <CreateSheetDrawer
        open={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        onCreated={handleSheetCreated}
      />

      {/* Quick Add Product Modal */}
      <Modal
        open={addProductOpen}
        onClose={() => !prodSaving && setAddProductOpen(false)}
        title="Add product"
        description="Added to the shared catalogue and ready for any sheet."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddProductOpen(false)}
              disabled={prodSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="quick-add-product-form"
              variant="primary"
              size="sm"
              loading={prodSaving}
            >
              {prodSaving ? "Saving..." : "Add product"}
            </Button>
          </>
        }
      >
        <form id="quick-add-product-form" onSubmit={handleCreateProduct} className="space-y-4">
          {prodError && (
            <div className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
              {prodError}
            </div>
          )}
          <div>
            <FieldLabel htmlFor="qp-name" required>
              Product name
            </FieldLabel>
            <Input
              id="qp-name"
              required
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              placeholder="e.g. Jamdani Sharee"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="qp-sku" required>
                SKU / code
              </FieldLabel>
              <Input
                id="qp-sku"
                required
                value={prodSku}
                onChange={(e) => setProdSku(e.target.value)}
                placeholder="e.g. HD-2014"
                className="font-mono"
              />
            </div>
            <div>
              <FieldLabel htmlFor="qp-price" required>
                Default price (৳)
              </FieldLabel>
              <Input
                id="qp-price"
                type="number"
                min={0}
                step="0.01"
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="1500"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDeleteOrder)}
        onClose={() => setConfirmDeleteOrder(null)}
        onConfirm={handleConfirmDeleteOrder}
        loading={deletingOrder}
        tone="danger"
        title="Delete order?"
        confirmLabel="Delete"
        message={
          <>
            Are you sure you want to delete order{" "}
            <strong>{confirmDeleteOrder?.orderNumber}</strong>? This action cannot be undone.
          </>
        }
      />
    </AppShell>
  );
}
