"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Edit2,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Search,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";
import { AppShell, NavUser } from "@/components/AppShell";
import {
  Badge,
  Button,
  Drawer,
  FieldLabel,
  Input,
  Modal,
  Select,
  TableSkeleton,
  Toast,
  cn,
} from "@/components/ui";
import { formatBDT } from "@/lib/calculations";
import { RichTextEditor, stripHtmlTags } from "@/components/ui/RichTextEditor";

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  defaultPrice: number;
  description: string | null;
  imageUrl?: string | null;
  brand?: string | null;
  fabric?: string | null;
  color?: string | null;
  size?: string | null;
  isActive: boolean;
  category: { id: string; name: string } | null;
}

interface ImportResult {
  importedCount: number;
  errors: Array<{ row: number; error: string }>;
}

const SUPPORTED_COLUMNS = [
  { name: "Name", required: true, note: "Product title" },
  { name: "SKU", required: true, note: "Unique code (e.g. HD-2014)" },
  { name: "Price", required: true, note: "Default sale price in BDT" },
  { name: "Category", required: false, note: "Auto-created if missing" },
  { name: "Description", required: false, note: "Optional short note" },
];

export function ProductsClient({ user }: { user: NavUser }) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Add / Edit drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [defaultPrice, setDefaultPrice] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Import modal
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importFileName, setImportFileName] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams({
        status,
        page: String(page),
        limit: "25",
      });
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter) params.set("categoryId", categoryFilter);
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLoadError(data.error || "Could not load products.");
        return;
      }
      const data = await res.json();
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setTotal(data.total || 0);
      setTotalPages(Math.max(1, data.totalPages || 1));
    } catch {
      setLoadError("Network error while loading products.");
    } finally {
      setLoading(false);
    }
  }, [search, status, categoryFilter, page]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams({
          status,
          page: String(page),
          limit: "25",
        });
        if (search.trim()) params.set("search", search.trim());
        if (categoryFilter) params.set("categoryId", categoryFilter);
        const res = await fetch(`/api/products?${params.toString()}`);
        if (!active) return;
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setLoadError(data.error || "Could not load products.");
          return;
        }
        const data = await res.json();
        if (!active) return;
        setLoadError(null);
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setTotal(data.total || 0);
        setTotalPages(Math.max(1, data.totalPages || 1));
      } catch {
        if (active) setLoadError("Network error while loading products.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [search, status, categoryFilter, page]);

  useEffect(() => {
    if (drawerOpen) {
      const id = requestAnimationFrame(() => nameInputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [drawerOpen]);

  function openEdit(p: ProductItem) {
    setEditing(p);
    setFormError(null);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.category?.id || "");
    setDefaultPrice(String(p.defaultPrice));
    setDescription(p.description || "");
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSku = sku.trim();
    const priceNum = Number(defaultPrice);

    if (!trimmedName) {
      setFormError("Enter a product name.");
      nameInputRef.current?.focus();
      return;
    }
    if (!trimmedSku) {
      setFormError("Enter a unique SKU code.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError("Price must be 0 or higher.");
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          sku: trimmedSku,
          categoryId: categoryId || null,
          defaultPrice: priceNum,
          description: description.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Could not save product.");
        return;
      }
      setDrawerOpen(false);
      notify(editing ? `Updated "${trimmedName}"` : `Added "${trimmedName}"`, "success");
      fetchProducts();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(p: ProductItem) {
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not update product status", "error");
        return;
      }
      notify(
        p.isActive ? `Deactivated "${p.name}"` : `Restored "${p.name}"`,
        "success"
      );
      fetchProducts();
    } catch {
      notify("Network error while updating product", "error");
    }
  }

  function openImport() {
    setImportFileName(null);
    setImportError(null);
    setImportResult(null);
    setImportOpen(true);
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setImportFileName(file.name);
    setImportError(null);
    setImportResult(null);
    setImporting(true);

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer);
      const ws = wb.Sheets[wb.SheetNames[0]];
      if (!ws) {
        setImportError("No worksheet found in the selected file.");
        return;
      }
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
      if (raw.length === 0) {
        setImportError("The selected file has no data rows.");
        return;
      }

      const rows = raw.map((r) => ({
        name: String(r.Name ?? r.name ?? "").trim(),
        sku: String(r.SKU ?? r.sku ?? "").trim(),
        category:
          r.Category ?? r.category
            ? String(r.Category ?? r.category).trim()
            : undefined,
        defaultPrice: Number(r.Price ?? r.defaultPrice ?? 0),
        description:
          r.Description ?? r.description
            ? String(r.Description ?? r.description).trim()
            : undefined,
      }));

      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setImportError(data.error || "Import failed. Check your column names.");
        return;
      }

      setImportResult({
        importedCount: data.importedCount ?? 0,
        errors: Array.isArray(data.errors) ? data.errors : [],
      });
      fetchProducts();
    } catch {
      setImportError("Could not read this file. Upload a valid CSV or Excel (.xlsx) file.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <AppShell
      user={user}
      title="Products"
      subtitle="Shared catalogue across all order sheets"
    >
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        {/* Compact Toolbar */}
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or SKU..."
                aria-label="Search products"
                className="h-9 w-full rounded-lg border border-line bg-surface-tint/60 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle transition focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>

            {/* Status Tabs */}
            <div
              className="inline-flex rounded-lg border border-line bg-surface-tint p-0.5 text-xs font-medium"
              role="tablist"
              aria-label="Product status"
            >
              {(["all", "active", "inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={status === st}
                  onClick={() => {
                    setStatus(st);
                    setPage(1);
                  }}
                  className={cn(
                    "cursor-pointer rounded-md px-3 py-1 capitalize transition",
                    status === st
                      ? "bg-surface font-semibold text-ink shadow-[0_1px_2px_rgba(16,38,31,0.08)]"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            {categories.length > 0 && (
              <div className="w-40">
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by category"
                  className="h-9 w-full cursor-pointer rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="mr-1 text-xs font-medium tabular-nums text-ink-subtle">
              {total.toLocaleString("en-BD")} {total === 1 ? "item" : "items"}
            </span>
            {user.role === "ADMIN" && (
              <>
                <Button variant="outline" size="sm" leftIcon={<Upload className="h-3.5 w-3.5" />} onClick={openImport}>
                  Import
                </Button>
                <Link href="/products/add">
                  <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                    Add product
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-tint text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Default price</th>
                <th className="px-4 py-3">Status</th>
                {user.role === "ADMIN" && (
                  <th className="px-5 py-3 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {loading ? (
                <TableSkeleton rows={6} columns={user.role === "ADMIN" ? 6 : 5} />
              ) : loadError ? (
                <tr>
                  <td colSpan={user.role === "ADMIN" ? 6 : 5} className="px-5 py-12 text-center">
                    <p className="text-sm font-medium text-danger-ink">{loadError}</p>
                    <Button variant="outline" size="xs" className="mt-3" onClick={fetchProducts}>
                      Retry
                    </Button>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={user.role === "ADMIN" ? 6 : 5} className="px-5 py-14 text-center">
                    <p className="text-sm font-semibold text-ink">
                      {search.trim() || categoryFilter || status !== "all"
                        ? "No matching products"
                        : "No products yet"}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {search.trim() || categoryFilter || status !== "all"
                        ? "Try clearing your search or changing the status filter."
                        : user.role === "ADMIN"
                        ? "Add your first product or import a CSV/Excel catalogue."
                        : "Products added by an admin will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p.id}
                    className={cn(
                      "transition-colors hover:bg-surface-tint/70",
                      !p.isActive && "opacity-70"
                    )}
                  >
                    <td className="px-5 py-3.5 align-top">
                      <div className="flex items-start gap-3">
                        {p.imageUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-line object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{p.name}</p>
                          {(p.fabric || p.color || p.size) && (
                            <p className="mt-0.5 text-[11px] font-medium text-ink-subtle">
                              {[p.fabric, p.color, p.size].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          {p.description && (
                            <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-ink-muted">
                              {stripHtmlTags(p.description)}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <span className="inline-flex rounded border border-line bg-surface-tint px-2 py-0.5 font-mono text-xs font-medium text-ink-soft">
                        {p.sku}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-ink-muted">
                      {p.category?.name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right align-top font-semibold tabular-nums text-ink">
                      {formatBDT(p.defaultPrice)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <Badge variant={p.isActive ? "emerald" : "neutral"} dot>
                        {p.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    {user.role === "ADMIN" && (
                      <td className="whitespace-nowrap px-5 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                            className="cursor-pointer rounded-md p-1.5 text-ink-subtle transition hover:bg-surface-sunken hover:text-ink"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p)}
                            aria-label={p.isActive ? `Deactivate ${p.name}` : `Restore ${p.name}`}
                            title={p.isActive ? "Deactivate" : "Restore"}
                            className={cn(
                              "cursor-pointer rounded-md p-1.5 text-ink-subtle transition",
                              p.isActive
                                ? "hover:bg-amber-soft hover:text-amber-ink"
                                : "hover:bg-brand-soft hover:text-brand"
                            )}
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

        {/* Mobile List */}
        <div className="divide-y divide-line-soft md:hidden">
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-sunken" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-ink-muted">
              No products found.
            </div>
          ) : (
            products.map((p) => (
              <div key={p.id} className="space-y-2 px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{p.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      <span className="font-mono">{p.sku}</span>
                      {p.category?.name ? ` · ${p.category.name}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                    {formatBDT(p.defaultPrice)}
                  </p>
                </div>
                {p.description && (
                  <p className="line-clamp-2 text-xs text-ink-muted">{stripHtmlTags(p.description)}</p>
                )}
                <div className="flex items-center justify-between">
                  <Badge variant={p.isActive ? "emerald" : "neutral"} dot>
                    {p.isActive ? "Active" : "Inactive"}
                  </Badge>
                  {user.role === "ADMIN" && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-ink-soft hover:bg-surface-sunken"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p)}
                        className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-surface-sunken"
                      >
                        {p.isActive ? "Deactivate" : "Restore"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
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
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="xs"
                disabled={page >= totalPages}
                rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Product Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editing ? "Edit product" : "Add product"}
        description={
          editing
            ? `Updating ${editing.sku}. Existing orders keep their saved prices.`
            : "Added to the global catalogue and available in every sheet."
        }
        widthClass="max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              size="md"
              onClick={() => setDrawerOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="product-drawer-form"
              variant="primary"
              size="md"
              loading={saving}
            >
              {saving ? "Saving..." : editing ? "Save changes" : "Add product"}
            </Button>
          </div>
        }
      >
        <form id="product-drawer-form" onSubmit={handleSave} className="space-y-6" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-ink"
            >
              {formError}
            </div>
          )}

          {/* Group: Identity */}
          <fieldset className="space-y-4">
            <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Product details
            </legend>
            <div>
              <FieldLabel htmlFor="prod-name" required>
                Name
              </FieldLabel>
              <Input
                ref={nameInputRef}
                id="prod-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jamdani Sharee"
              />
            </div>
            <div>
              <FieldLabel htmlFor="prod-sku" required>
                SKU / code
              </FieldLabel>
              <Input
                id="prod-sku"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. HD-2014"
                className="font-mono"
              />
            </div>
          </fieldset>

          {/* Group: Pricing & Category */}
          <fieldset className="space-y-4 border-t border-line-soft pt-5">
            <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Pricing & grouping
            </legend>
            <div>
              <FieldLabel htmlFor="prod-price" required>
                Default sale price
              </FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-muted">
                  ৳
                </span>
                <input
                  id="prod-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={defaultPrice}
                  onChange={(e) => setDefaultPrice(e.target.value)}
                  placeholder="0.00"
                  className="h-10 w-full rounded-xl border border-line-strong bg-surface pl-8 pr-3.5 text-sm font-medium tabular-nums text-ink placeholder:text-ink-subtle/75 focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                />
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Used as the default unit price in new orders.
              </p>
            </div>
            <div>
              <FieldLabel htmlFor="prod-category">Category</FieldLabel>
              <Select
                id="prod-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </fieldset>

          {/* Group: Notes */}
          <fieldset className="space-y-3 border-t border-line-soft pt-5">
            <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Notes
            </legend>
            <div>
              <FieldLabel htmlFor="prod-desc">Description</FieldLabel>
              <RichTextEditor
                id="prod-desc"
                value={description}
                onChange={setDescription}
                minHeightClass="min-h-[120px]"
                placeholder="Fabric, size range, or internal note (optional)"
              />
            </div>
          </fieldset>
        </form>
      </Drawer>

      {/* Import CSV / Excel Modal */}
      <Modal
        open={importOpen}
        onClose={() => !importing && setImportOpen(false)}
        title="Import products"
        description="Upload a CSV or Excel (.xlsx, .xls) file to add or update products by SKU."
        size="md"
        footer={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(false)}
            disabled={importing}
          >
            {importResult ? "Done" : "Close"}
          </Button>
        }
      >
        <div className="space-y-5">
          {/* Supported columns */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Supported columns
            </p>
            <div className="divide-y divide-line-soft rounded-lg border border-line bg-surface-tint/60">
              {SUPPORTED_COLUMNS.map((col) => (
                <div
                  key={col.name}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-ink">{col.name}</span>
                    {col.required && (
                      <span className="text-[10px] font-semibold text-danger-ink">
                        required
                      </span>
                    )}
                  </div>
                  <span className="text-ink-muted">{col.note}</span>
                </div>
              ))}
            </div>
          </div>

          {/* File picker / progress */}
          <div className="rounded-lg border border-dashed border-line-strong bg-surface p-5 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleImportFile}
              className="hidden"
            />
            <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-ink-subtle" />
            <p className="text-sm font-medium text-ink">
              {importing
                ? `Importing ${importFileName}...`
                : importFileName
                ? importFileName
                : "Choose a spreadsheet file"}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Matching SKUs are updated; new SKUs are created.
            </p>
            {importing ? (
              <div className="mx-auto mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-surface-sunken">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-brand" />
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                leftIcon={<Upload className="h-3.5 w-3.5" />}
                onClick={() => fileInputRef.current?.click()}
              >
                {importFileName ? "Choose another file" : "Select file"}
              </Button>
            )}
          </div>

          {/* Error or Result */}
          {importError && (
            <div
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-ink"
            >
              {importError}
            </div>
          )}

          {importResult && (
            <div className="space-y-2 rounded-lg border border-line bg-surface-tint p-3.5 text-xs">
              <p className="font-semibold text-emerald-ink">
                Imported {importResult.importedCount}{" "}
                {importResult.importedCount === 1 ? "product" : "products"} successfully.
              </p>
              {importResult.errors.length > 0 && (
                <div className="space-y-1 border-t border-line-soft pt-2 text-danger-ink">
                  <p className="font-semibold">
                    {importResult.errors.length}{" "}
                    {importResult.errors.length === 1 ? "row" : "rows"} failed:
                  </p>
                  <ul className="max-h-28 list-inside list-disc space-y-0.5 overflow-y-auto">
                    {importResult.errors.map((err, i) => (
                      <li key={i}>
                        Row {err.row}: {err.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </AppShell>
  );
}
