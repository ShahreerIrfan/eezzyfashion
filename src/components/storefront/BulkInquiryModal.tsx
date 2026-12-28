"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, Package, X } from "lucide-react";
import { formatBDT } from "@/lib/calculations";
import { SareeSectionCopy, StorefrontSareeProduct } from "@/lib/storefront";

interface BulkInquiryModalProps {
  open: boolean;
  product: StorefrontSareeProduct | null;
  quantity: number;
  copy: SareeSectionCopy["modal"];
  pcsUnit: string;
  priceOnRequest: string;
  onClose: () => void;
}

export function BulkInquiryModal({
  open,
  product,
  quantity,
  copy,
  pcsUnit,
  priceOnRequest,
  onClose,
}: BulkInquiryModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  if (!open || !product) return null;

  const hasPrice = product.defaultPrice > 0;
  const estimatedTotal = hasPrice ? product.defaultPrice * quantity : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setError(null);

    if (!customerName.trim() || !phoneNumber.trim() || !deliveryAddress.trim()) {
      setError(copy.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/storefront/bulk-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          customerName: customerName.trim(),
          phoneNumber: phoneNumber.trim(),
          deliveryAddress: deliveryAddress.trim(),
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || copy.networkError);
        return;
      }

      setSubmittedRef(data.order?.orderNumber || "Recorded");
      setCustomerName("");
      setPhoneNumber("");
      setDeliveryAddress("");
      setNotes("");
    } catch {
      setError(copy.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#062414]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-inquiry-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-[18px] border border-[#E6DDD0] bg-white p-5 shadow-[0_24px_60px_-12px_rgba(6,71,37,0.28)] sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EFE8DC] pb-4">
          <div>
            <h3
              id="bulk-inquiry-title"
              className="font-serif text-xl font-bold text-[#064725]"
            >
              {copy.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#505B6B]">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={copy.closeButton}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E6DDD0] text-[#505B6B] transition hover:bg-[#FFF8EF] hover:text-[#064725]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Product Summary */}
        <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-[#EAE1D3] bg-[#FFF8EF] p-3">
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E6DDD0] bg-white">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="80px"
                className="object-contain p-1"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#8B949E]">
                <Package className="h-6 w-6" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-sm font-bold text-[#064725]">
              {product.name}
            </p>
            <p className="mt-0.5 text-xs text-[#505B6B]">
              {copy.skuLabel}: <span className="font-semibold text-[#101624]">{product.sku}</span>
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="text-[#505B6B]">
                {copy.selectedQtyLabel}:{" "}
                <strong className="font-semibold text-[#064725]">
                  {quantity} {pcsUnit}
                </strong>
              </span>
              <span className="text-[#505B6B]">
                {copy.estimatedTotalLabel}:{" "}
                <strong className="font-semibold text-[#064725]">
                  {estimatedTotal !== null ? formatBDT(estimatedTotal) : priceOnRequest}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {submittedRef ? (
          <div className="mt-5 rounded-xl border border-[#BBE2CE] bg-[#F1FAF5] p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#064725]" />
            <h4 className="mt-3 font-serif text-lg font-bold text-[#064725]">
              {copy.successTitle}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[#303640]">
              {copy.successMessage}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#BBE2CE] bg-white px-3.5 py-1.5 text-xs">
              <span className="text-[#505B6B]">{copy.referenceLabel}:</span>
              <span className="font-mono font-bold text-[#064725]">{submittedRef}</span>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#064725] px-6 text-sm font-semibold text-white transition hover:bg-[#04361c]"
              >
                {copy.closeButton}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="bulk-customer-name"
                className="mb-1 block text-xs font-semibold text-[#101624]"
              >
                {copy.customerNameLabel} <span className="text-red-600">*</span>
              </label>
              <input
                id="bulk-customer-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={copy.customerNamePlaceholder}
                className="h-10 w-full rounded-lg border border-[#D8D0C3] bg-white px-3 text-sm text-[#101624] outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
              />
            </div>

            <div>
              <label
                htmlFor="bulk-phone"
                className="mb-1 block text-xs font-semibold text-[#101624]"
              >
                {copy.phoneLabel} <span className="text-red-600">*</span>
              </label>
              <input
                id="bulk-phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={copy.phonePlaceholder}
                className="h-10 w-full rounded-lg border border-[#D8D0C3] bg-white px-3 text-sm text-[#101624] outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
              />
            </div>

            <div>
              <label
                htmlFor="bulk-address"
                className="mb-1 block text-xs font-semibold text-[#101624]"
              >
                {copy.addressLabel} <span className="text-red-600">*</span>
              </label>
              <textarea
                id="bulk-address"
                rows={2}
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder={copy.addressPlaceholder}
                className="w-full rounded-lg border border-[#D8D0C3] bg-white px-3 py-2 text-sm text-[#101624] outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
              />
            </div>

            <div>
              <label
                htmlFor="bulk-notes"
                className="mb-1 block text-xs font-semibold text-[#101624]"
              >
                {copy.instructionsLabel}
              </label>
              <textarea
                id="bulk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={copy.instructionsPlaceholder}
                className="w-full rounded-lg border border-[#D8D0C3] bg-white px-3 py-2 text-sm text-[#101624] outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE8DC] pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#D8D0C3] bg-white px-4 text-xs font-semibold text-[#303640] transition hover:bg-[#FFF8EF]"
              >
                {copy.cancelButton}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#064725] px-5 text-xs font-semibold text-white transition hover:bg-[#04361c] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{submitting ? copy.submittingButton : copy.submitButton}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
