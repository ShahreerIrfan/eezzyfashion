"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, Plus, Minus, Trash2, Loader2, ChevronDown, Search } from "lucide-react";
import { calculateOrderTotals, formatBDT } from "@/lib/calculations";

export interface ProductOption {
  id: string;
  name: string;
  sku: string;
  defaultPrice: number;
  isActive: boolean;
}

export interface SheetAttributeDef {
  id: string;
  key: string;
  label: string;
  type: string;
  isRequired: boolean;
  defaultValue: string | null;
  options: string[] | null;
  showInTable: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  orderDate: string;
  customerName: string;
  contactPerson?: string | null;
  phoneNumber: string;
  deliveryAddress: string;
  notes: string | null;
  feedback: string | null;
  status: "PENDING" | "CONFIRMED";
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  advancedPayment?: number;
  commissionName?: string | null;
  commissionAmount?: number;
  grandTotal: number;
  items: Array<{
    id?: string;
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  customValues?: Array<{
    attributeId: string;
    value: unknown;
  }>;
}

interface OrderFormModalProps {
  open: boolean;
  sheetId: string;
  attributes: SheetAttributeDef[];
  products: ProductOption[];
  editingOrder: OrderRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

interface DraftItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
}

export function OrderFormModal({
  open,
  sheetId,
  attributes,
  products,
  editingOrder,
  onClose,
  onSaved,
}: OrderFormModalProps) {
  const [orderDate, setOrderDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customerName, setCustomerName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState<"PENDING" | "CONFIRMED">("PENDING");
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [advancedPayment, setAdvancedPayment] = useState(0);
  const [commissionName, setCommissionName] = useState("");
  const [commissionAmount, setCommissionAmount] = useState(0);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const productPickerRef = useRef<HTMLDivElement>(null);
  const productSearchInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingOrder) {
      setOrderDate(editingOrder.orderDate.slice(0, 10));
      setCustomerName(editingOrder.customerName);
      setContactPerson(editingOrder.contactPerson || "");
      setPhoneNumber(editingOrder.phoneNumber);
      setDeliveryAddress(editingOrder.deliveryAddress);
      setNotes(editingOrder.notes || "");
      setFeedback(editingOrder.feedback || "");
      setStatus(editingOrder.status);
      setDeliveryCharge(editingOrder.deliveryCharge);
      setAdvancedPayment(editingOrder.advancedPayment ?? 0);
      setCommissionName(editingOrder.commissionName || "");
      setCommissionAmount(editingOrder.commissionAmount ?? 0);
      setItems(
        editingOrder.items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          productSku: i.productSku,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        }))
      );
      const cvMap: Record<string, unknown> = {};
      for (const cv of editingOrder.customValues || []) {
        cvMap[cv.attributeId] = cv.value;
      }
      setCustomValues(cvMap);
    } else {
      setOrderDate(new Date().toISOString().slice(0, 10));
      setCustomerName("");
      setContactPerson("");
      setPhoneNumber("");
      setDeliveryAddress("");
      setNotes("");
      setFeedback("");
      setStatus("PENDING");
      setDeliveryCharge(0);
      setAdvancedPayment(0);
      setCommissionName("");
      setCommissionAmount(0);
      setItems([]);
      const defaults: Record<string, unknown> = {};
      for (const attr of attributes) {
        if (attr.defaultValue !== null) {
          defaults[attr.id] = attr.type === "CHECKBOX" ? attr.defaultValue === "true" : attr.defaultValue;
        }
      }
      setCustomValues(defaults);
    }
  }, [open, editingOrder, attributes]);

  useEffect(() => {
    if (!productDropdownOpen) return;
    const raf = requestAnimationFrame(() => {
      productSearchInputRef.current?.focus();
    });
    const onPointerDown = (e: MouseEvent) => {
      if (
        productPickerRef.current &&
        !productPickerRef.current.contains(e.target as Node)
      ) {
        setProductDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [productDropdownOpen]);

  const availableProducts = useMemo(() => {
    return products.filter(
      (p) => p.isActive && !items.some((i) => i.productId === p.id)
    );
  }, [products, items]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return availableProducts;
    return availableProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [availableProducts, productSearch]);

  const totals = useMemo(() => {
    if (items.length === 0) {
      return { totalQuantity: 0, subtotal: 0, grandTotal: Math.max(0, deliveryCharge) };
    }
    try {
      return calculateOrderTotals(
        items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        0,
        deliveryCharge
      );
    } catch {
      return { totalQuantity: 0, subtotal: 0, grandTotal: 0 };
    }
  }, [items, deliveryCharge]);

  function addProduct(product: ProductOption) {
    setItems((prev) => [
      ...prev,
      {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: 1,
        unitPrice: product.defaultPrice,
      },
    ]);
    setProductSearch("");
    setProductDropdownOpen(false);
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Please add at least one product to the order.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        orderDate,
        customerName,
        contactPerson: contactPerson.trim() || null,
        phoneNumber,
        deliveryAddress,
        notes: notes || null,
        feedback: feedback || null,
        status,
        discount: 0,
        deliveryCharge,
        advancedPayment,
        commissionName: commissionName.trim() || null,
        commissionAmount,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        customValues,
      };

      const url = editingOrder
        ? `/api/sheets/${sheetId}/orders/${editingOrder.id}`
        : `/api/sheets/${sheetId}/orders`;
      const method = editingOrder ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save order");
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save order");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5E9E7] px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#142C25]">
              {editingOrder ? `Edit Order ${editingOrder.orderNumber}` : "New Order"}
            </h2>
            <p className="text-xs text-[#64748B]">
              {editingOrder ? "Update order details and items" : "Order ID will be auto-generated"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Order Date *</label>
              <input
                type="date"
                required
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Order Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "PENDING" | "CONFIRMED")}
                className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              >
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Customer Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rahim Uddin"
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Contact Person</label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Optional contact person"
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Phone Number *</label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#142C25]">Delivery Address *</label>
            <textarea
              required
              rows={2}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House, Road, Area, District"
              className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
            />
          </div>

          {/* Multi-Product Selection */}
          <div className="rounded-xl border border-[#E5E9E7] bg-[#F5F7F6]/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#142C25]">Ordered Items *</h3>
              <span className="text-xs text-[#64748B]">Total Qty: {totals.totalQuantity}</span>
            </div>

            <div ref={productPickerRef} className="relative mb-3">
              <button
                type="button"
                disabled={availableProducts.length === 0}
                onClick={() => setProductDropdownOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={productDropdownOpen}
                className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-line-strong bg-surface px-3.5 text-left text-sm font-medium text-ink shadow-[0_1px_2px_rgba(15,46,36,0.03)] transition hover:border-brand/50 focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface-sunken/60 disabled:text-ink-muted"
              >
                <span className="truncate text-ink-muted">
                  {availableProducts.length === 0
                    ? products.some((p) => p.isActive)
                      ? "All active products are already added"
                      : "No active products available"
                    : "Select a product to add..."}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-ink-subtle transition-transform ${
                    productDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {productDropdownOpen && (
                <div
                  role="listbox"
                  className="animate-scale-in absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-elevated)]"
                >
                  {/* First option: Search product */}
                  <div className="border-b border-line-soft bg-surface-tint p-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                      <input
                        ref={productSearchInputRef}
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search product by name or SKU..."
                        aria-label="Search product"
                        className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                      />
                    </div>
                  </div>

                  {/* All matching active products */}
                  <div className="max-h-56 divide-y divide-line-soft overflow-y-auto">
                    {filteredProducts.length === 0 ? (
                      <div className="px-3.5 py-4 text-center text-xs text-ink-muted">
                        No products match &ldquo;{productSearch}&rdquo;
                      </div>
                    ) : (
                      filteredProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => addProduct(p)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition hover:bg-brand-soft/60"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-ink">{p.name}</span>
                            <span className="ml-2 font-mono text-xs text-ink-subtle">
                              {p.sku}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-brand">
                            {formatBDT(p.defaultPrice)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#E5E9E7] bg-white py-4 text-center text-xs text-[#64748B]">
                Select a product from the dropdown above to set its quantity and price.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={item.productId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E9E7] bg-white p-2.5"
                  >
                    <div className="min-w-[140px] flex-1">
                      <p className="text-sm font-medium text-[#142C25]">{item.productName}</p>
                      <p className="text-xs text-[#64748B]">{item.productSku}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(idx, { quantity: Math.max(1, item.quantity - 1) })
                        }
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#E5E9E7] hover:bg-[#F5F7F6]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, {
                            quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                          })
                        }
                        className="w-12 rounded border border-[#E5E9E7] py-1 text-center text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => updateItem(idx, { quantity: item.quantity + 1 })}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#E5E9E7] hover:bg-[#F5F7F6]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-xs text-[#64748B]">৳</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(idx, {
                            unitPrice: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-20 rounded border border-[#E5E9E7] px-2 py-1 text-right text-sm"
                      />
                    </div>

                    <div className="w-20 text-right text-sm font-semibold text-[#142C25]">
                      {formatBDT(item.quantity * item.unitPrice)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="rounded p-1 text-red-600 hover:bg-red-50"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Pricing Summary */}
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E5E9E7] pt-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-[#64748B]">Delivery Charge (৳)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={deliveryCharge}
                  onChange={(e) =>
                    setDeliveryCharge(Math.max(0, parseFloat(e.target.value) || 0))
                  }
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748B]">Advanced Payment (৳)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={advancedPayment}
                  onChange={(e) =>
                    setAdvancedPayment(Math.max(0, parseFloat(e.target.value) || 0))
                  }
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex flex-col justify-end text-right">
                <span className="text-xs text-[#64748B]">
                  Subtotal: {formatBDT(totals.subtotal)}
                </span>
                <span className="text-base font-bold text-[#1F6B50]">
                  Grand Total: {formatBDT(totals.grandTotal)}
                </span>
                {advancedPayment > 0 && (
                  <span className="text-xs font-semibold text-amber-700">
                    Due: {formatBDT(Math.max(0, totals.grandTotal - advancedPayment))}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Optional Commission */}
          <div className="rounded-xl border border-[#E5E9E7] bg-[#F5F7F6]/50 p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Commission (Optional)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#142C25]">
                  Commission Person Name
                </label>
                <input
                  type="text"
                  value={commissionName}
                  onChange={(e) => setCommissionName(e.target.value)}
                  placeholder="e.g. Referrer or agent name"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#142C25]">
                  Commission Amount (৳)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={commissionAmount}
                  onChange={(e) =>
                    setCommissionAmount(Math.max(0, parseFloat(e.target.value) || 0))
                  }
                  placeholder="0"
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal or delivery notes"
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#142C25]">
                Customer Feedback
              </label>
              <textarea
                rows={2}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Customer feedback after call/delivery"
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
              />
            </div>
          </div>

          {/* Sheet Custom Attributes */}
          {attributes.length > 0 && (
            <div className="space-y-3 border-t border-[#E5E9E7] pt-4">
              <h3 className="text-sm font-semibold text-[#142C25]">Custom Sheet Fields</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {attributes.map((attr) => {
                  const val = customValues[attr.id] ?? "";
                  return (
                    <div key={attr.id}>
                      <label className="mb-1 block text-xs font-medium text-[#142C25]">
                        {attr.label} {attr.isRequired && "*"}
                      </label>
                      {attr.type === "CHECKBOX" ? (
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) =>
                            setCustomValues((prev) => ({
                              ...prev,
                              [attr.id]: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1F6B50]"
                        />
                      ) : attr.type === "SINGLE_SELECT" && Array.isArray(attr.options) ? (
                        <select
                          required={attr.isRequired}
                          value={String(val)}
                          onChange={(e) =>
                            setCustomValues((prev) => ({ ...prev, [attr.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm"
                        >
                          <option value="">Select...</option>
                          {attr.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={
                            attr.type === "NUMBER" || attr.type === "CURRENCY"
                              ? "number"
                              : attr.type === "DATE"
                              ? "date"
                              : attr.type === "EMAIL"
                              ? "email"
                              : "text"
                          }
                          required={attr.isRequired}
                          value={String(val)}
                          onChange={(e) =>
                            setCustomValues((prev) => ({ ...prev, [attr.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E9E7] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E5E9E7] px-4 py-2 text-sm font-medium text-[#142C25] hover:bg-[#F5F7F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#1F6B50] px-5 py-2 text-sm font-medium text-white hover:bg-[#195741] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingOrder ? "Save Changes" : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
