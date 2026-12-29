"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatBDT } from "@/lib/calculations";
import { STOREFRONT_BULK_CONFIG } from "@/lib/storefront";
import { StorefrontCurrentUser, StorefrontLang } from "./storefront-content";
import {
  clearStorefrontCart,
  removeCartItem,
  updateCartItemQuantity,
  useStorefrontCart,
} from "./useStorefrontCart";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: StorefrontLang;
  currentUser?: StorefrontCurrentUser | null;
}

const CART_COPY = {
  en: {
    title: "Shopping Cart",
    checkoutTitle: "Bulk Checkout",
    pcs: "pcs",
    itemsWord: "items",
    emptyTitle: "Your cart is empty",
    emptySubtitle:
      "Add wholesale sarees with your desired bulk quantities to submit a combined order.",
    browseSarees: "Browse Sarees",
    priceOnRequest: "Price on request",
    subtotal: "Subtotal",
    delivery: "Delivery",
    deliveryNote: "Calculated at checkout",
    totalQty: "Total Quantity",
    total: "Total",
    proceedCheckout: "Proceed to Checkout",
    backToCart: "Back to Cart",
    clearCart: "Clear Cart",
    customerNameLabel: "Customer / Organization Name",
    customerNamePlaceholder: "e.g. Rahim Uddin / Al-Falah Foundation",
    phoneLabel: "Phone Number",
    phonePlaceholder: "017XXXXXXXX",
    addressLabel: "Delivery Address",
    addressPlaceholder: "House, Road, Area, District",
    instructionsLabel: "Additional Instructions",
    instructionsPlaceholder: "Delivery notes or Zakat packaging instructions (optional)",
    placeOrder: "Submit Bulk Order",
    submitting: "Submitting...",
    requiredError: "Please fill in customer name, phone number, and delivery address.",
    networkError: "Unable to submit order right now. Please try again.",
    successTitle: "Bulk Order Submitted!",
    successMessage:
      "Your multi-item bulk order has been received. Our wholesale team will contact you shortly.",
    referenceLabel: "Order Reference",
    viewDashboard: "View in Dashboard",
    done: "Done",
    secureNote: "Secure & encrypted bulk checkout",
  },
  bn: {
    title: "শপিং কার্ট",
    checkoutTitle: "বাল্ক চেকআউট",
    pcs: "পিস",
    itemsWord: "টি পণ্য",
    emptyTitle: "আপনার কার্ট খালি",
    emptySubtitle:
      "একসাথে অর্ডার করতে পছন্দের শাড়ি ও পরিমাণ কার্টে যোগ করুন।",
    browseSarees: "শাড়ি দেখুন",
    priceOnRequest: "আলোচনা সাপেক্ষ",
    subtotal: "সাবটোটাল",
    delivery: "ডেলিভারি",
    deliveryNote: "চেকআউটে নির্ধারিত হবে",
    totalQty: "মোট পরিমাণ",
    total: "মোট",
    proceedCheckout: "চেকআউট করুন",
    backToCart: "কার্টে ফিরে যান",
    clearCart: "কার্ট খালি করুন",
    customerNameLabel: "গ্রাহক বা প্রতিষ্ঠানের নাম",
    customerNamePlaceholder: "যেমন: রহিম উদ্দিন / আল-ফালাহ ফাউন্ডেশন",
    phoneLabel: "মোবাইল নম্বর",
    phonePlaceholder: "017XXXXXXXX",
    addressLabel: "ডেলিভারি ঠিকানা",
    addressPlaceholder: "বাড়ি, রোড, এলাকা, জেলা",
    instructionsLabel: "অতিরিক্ত নির্দেশনা",
    instructionsPlaceholder: "ডেলিভারি বা যাকাত প্যাকেজিং সংক্রান্ত নির্দেশনা (ঐচ্ছিক)",
    placeOrder: "বাল্ক অর্ডার জমা দিন",
    submitting: "জমা হচ্ছে...",
    requiredError: "অনুগ্রহ করে নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা লিখুন।",
    networkError: "এই মুহূর্তে অর্ডার জমা দেওয়া যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
    successTitle: "বাল্ক অর্ডার জমা হয়েছে!",
    successMessage:
      "আপনার মাল্টি-আইটেম বাল্ক অর্ডারটি সংরক্ষিত হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।",
    referenceLabel: "অর্ডার রেফারেন্স",
    viewDashboard: "ড্যাশবোর্ডে দেখুন",
    done: "সম্পন্ন",
    secureNote: "নিরাপদ ও এনক্রিপ্টেড বাল্ক চেকআউট",
  },
} as const;

export function CartDrawer({
  open,
  onClose,
  lang,
  currentUser,
}: CartDrawerProps) {
  const { items, totalProducts, totalPieces } = useStorefrontCart();
  const copy = CART_COPY[lang];

  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  if (!open || typeof document === "undefined") return null;

  const pricedTotal = items.reduce(
    (sum, item) => sum + (item.defaultPrice > 0 ? item.defaultPrice * item.quantity : 0),
    0
  );
  const hasAnyUnpriced = items.some((item) => item.defaultPrice <= 0);
  const totalDisplay =
    pricedTotal > 0 && !hasAnyUnpriced ? formatBDT(pricedTotal) : copy.priceOnRequest;

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !phoneNumber.trim() || !deliveryAddress.trim()) {
      setError(copy.requiredError);
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/storefront/bulk-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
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
      setOrderRef(data.order?.orderNumber || "Recorded");
      clearStorefrontCart();
      setStep("success");
    } catch {
      setError(copy.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (step === "success") setStep("cart");
    setError(null);
    onClose();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={step === "checkout" ? copy.checkoutTitle : copy.title}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) handleClose();
      }}
    >
      <div className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#EFEFEF] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#101624]">
              {step === "checkout" ? copy.checkoutTitle : copy.title}
            </h2>
            {totalProducts > 0 && step !== "success" && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#064725] px-1.5 text-[11px] font-bold tabular-nums text-white">
                {totalProducts}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#505B6B] transition hover:bg-[#F5F7F6] hover:text-[#101624]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {step === "success" ? (
            <div className="mt-8 rounded-2xl border border-[#BBE2CE] bg-[#F1FAF5] p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#064725]" />
              <h3 className="mt-3 font-serif text-xl font-bold text-[#064725]">
                {copy.successTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#303640]">
                {copy.successMessage}
              </p>
              {orderRef && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#BBE2CE] bg-white px-3.5 py-1.5 text-xs">
                  <span className="text-[#505B6B]">{copy.referenceLabel}:</span>
                  <span className="font-mono font-bold text-[#064725]">{orderRef}</span>
                </div>
              )}
              <div className="mt-6 flex flex-col gap-2">
                {currentUser && (
                  <Link
                    href={currentUser.role === "CUSTOMER" ? "/customer/dashboard" : "/dashboard"}
                    onClick={handleClose}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[#064725] px-5 text-xs font-semibold text-white transition hover:bg-[#04361c]"
                  >
                    {copy.viewDashboard}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#D8D0C3] bg-white px-5 text-xs font-semibold text-[#303640] transition hover:bg-[#FFF8EF]"
                >
                  {copy.done}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF8EF] text-[#064725]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-[#064725]">
                {copy.emptyTitle}
              </h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#505B6B]">
                {copy.emptySubtitle}
              </p>
              <Link
                href="/#saree"
                onClick={handleClose}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#064725] px-5 text-xs font-semibold text-white transition hover:bg-[#04361c]"
              >
                {copy.browseSarees}
              </Link>
            </div>
          ) : step === "cart" ? (
            <div className="divide-y divide-[#F1F1F1]">
              {items.map((item) => {
                const minQty = STOREFRONT_BULK_CONFIG.minQuantity;
                const maxQty = item.stockQuantity > 0 ? item.stockQuantity : undefined;
                return (
                  <div key={item.productId} className="flex gap-3.5 py-4 first:pt-1">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#FAF4EC]">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9BA3AE]">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#101624]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[#64748B]">
                            {item.sku}
                            {item.size ? ` · ${item.size}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="cursor-pointer rounded p-1 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex h-8 items-center rounded-md border border-[#E2E8F0] bg-white">
                          <button
                            type="button"
                            disabled={item.quantity <= minQty}
                            onClick={() =>
                              updateCartItemQuantity(
                                item.productId,
                                item.quantity - STOREFRONT_BULK_CONFIG.quantityStep
                              )
                            }
                            aria-label="Decrease"
                            className="inline-flex h-full w-7 cursor-pointer items-center justify-center text-[#505B6B] transition hover:bg-[#F8FAFC] hover:text-[#101624] disabled:opacity-35"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-10 border-x border-[#E2E8F0] px-2 text-center text-xs font-semibold tabular-nums text-[#101624]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={maxQty !== undefined && item.quantity >= maxQty}
                            onClick={() =>
                              updateCartItemQuantity(
                                item.productId,
                                item.quantity + STOREFRONT_BULK_CONFIG.quantityStep
                              )
                            }
                            aria-label="Increase"
                            className="inline-flex h-full w-7 cursor-pointer items-center justify-center text-[#505B6B] transition hover:bg-[#F8FAFC] hover:text-[#101624] disabled:opacity-35"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-[13.5px] font-bold tabular-nums text-[#101624]">
                          {item.defaultPrice > 0
                            ? formatBDT(item.defaultPrice * item.quantity)
                            : `${item.quantity} ${copy.pcs}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-3 text-right">
                <button
                  type="button"
                  onClick={clearStorefrontCart}
                  className="cursor-pointer text-xs font-medium text-[#64748B] hover:text-red-600 hover:underline"
                >
                  {copy.clearCart}
                </button>
              </div>
            </div>
          ) : (
            <form id="cart-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-3.5">
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#064725] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{copy.backToCart}</span>
              </button>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#101624]">
                  {copy.customerNameLabel} <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={copy.customerNamePlaceholder}
                  className="h-10 w-full rounded-lg border border-[#D8D0C3] bg-white px-3 text-sm outline-none focus:border-[#064725]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#101624]">
                  {copy.phoneLabel} <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={copy.phonePlaceholder}
                  className="h-10 w-full rounded-lg border border-[#D8D0C3] bg-white px-3 text-sm outline-none focus:border-[#064725]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#101624]">
                  {copy.addressLabel} <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={copy.addressPlaceholder}
                  className="w-full rounded-lg border border-[#D8D0C3] bg-white px-3 py-2 text-sm outline-none focus:border-[#064725]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#101624]">
                  {copy.instructionsLabel}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={copy.instructionsPlaceholder}
                  className="w-full rounded-lg border border-[#D8D0C3] bg-white px-3 py-2 text-sm outline-none focus:border-[#064725]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== "success" && (
          <div className="border-t border-[#EFEFEF] bg-white px-6 py-5">
            <div className="mb-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#505B6B]">
                <span>
                  {copy.subtotal} ({totalProducts} {copy.itemsWord} · {totalPieces} {copy.pcs})
                </span>
                <span className="font-semibold tabular-nums text-[#101624]">
                  {totalDisplay}
                </span>
              </div>
              <div className="flex justify-between text-[#505B6B]">
                <span>{copy.delivery}</span>
                <span className="font-medium text-[#064725]">{copy.deliveryNote}</span>
              </div>
              <div className="flex justify-between border-t border-[#F1F1F1] pt-2 text-[15px] font-bold text-[#101624]">
                <span>{copy.total}</span>
                <span className="tabular-nums">{totalDisplay}</span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#064725] px-4 text-sm font-semibold text-white transition hover:bg-[#04361c]"
              >
                {copy.proceedCheckout}
              </button>
            ) : (
              <button
                type="submit"
                form="cart-checkout-form"
                disabled={submitting}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#064725] px-4 text-sm font-semibold text-white transition hover:bg-[#04361c] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? copy.submitting : copy.placeOrder}</span>
              </button>
            )}

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>{copy.secureNote}</span>
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
