"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Package,
  ShoppingBag,
} from "lucide-react";
import { formatBDT } from "@/lib/calculations";
import { STOREFRONT_COPY, StorefrontCurrentUser } from "./storefront-content";
import { StorefrontHeader } from "./StorefrontHeader";
import { StorefrontFooter } from "./StorefrontFooter";
import { useStorefrontLang } from "./useStorefrontLang";
import { clearStorefrontCart, useStorefrontCart } from "./useStorefrontCart";

function VisaBadge() {
  return (
    <span className="inline-flex h-7 items-center rounded border border-[#D8E0EC] bg-white px-2 text-[11px] font-black italic tracking-tight text-[#1A1F71]">
      VISA
    </span>
  );
}

function MastercardBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded border border-[#D8E0EC] bg-white px-2 text-[10px] font-bold text-[#101624]">
      <span className="inline-flex items-center">
        <span className="h-3.5 w-3.5 rounded-full bg-[#EB001B]" />
        <span className="-ml-1.5 h-3.5 w-3.5 rounded-full bg-[#F79E1B]/90" />
      </span>
      <span>Mastercard</span>
    </span>
  );
}

function BkashBadge() {
  return (
    <span className="inline-flex h-7 items-center rounded border border-[#F2C6D8] bg-[#FFF5F9] px-2 text-[11px] font-bold text-[#D12053]">
      bKash
    </span>
  );
}

function NagadBadge() {
  return (
    <span className="inline-flex h-7 items-center rounded border border-[#FCD9C2] bg-[#FFF7F2] px-2 text-[11px] font-bold text-[#EC5922]">
      Nagad
    </span>
  );
}

const CHECKOUT_COPY = {
  en: {
    backToSarees: "Back to Saree Collection",
    heading: "Bulk Order Checkout",
    subtitle: "Complete your delivery details and choose a preferred payment option.",
    emptyTitle: "Your checkout cart is empty",
    emptySubtitle: "Add sarees to your cart before proceeding to checkout.",
    browseSarees: "Browse Wholesale Sarees",
    shippingTitle: "Customer & Delivery Details",
    customerNameLabel: "Customer / Organization Name",
    customerNamePlaceholder: "e.g. Rahim Uddin / Al-Falah Foundation",
    phoneLabel: "Phone Number",
    phonePlaceholder: "017XXXXXXXX",
    addressLabel: "Delivery Address",
    addressPlaceholder: "House, Road, Area, District",
    instructionsLabel: "Additional Instructions",
    instructionsPlaceholder: "Preferred delivery date, packaging notes, or Zakat distribution instructions (optional)",
    paymentTitle: "Payment Method",
    codTitle: "Cash on Delivery (COD)",
    codSubtitle: "Pay cash upon delivery of your wholesale bulk order.",
    cardTitle: "Card / Mobile Banking (Visa, Mastercard, bKash, Nagad)",
    cardSubtitle: "Our wholesale desk will share a secure payment link or invoice after confirmation.",
    acceptedLabel: "Accepted payment methods:",
    summaryTitle: "Order Summary",
    pcs: "pcs",
    itemsWord: "products",
    priceOnRequest: "Price on request",
    subtotal: "Subtotal",
    totalQty: "Total Quantity",
    delivery: "Delivery Charge",
    deliveryNote: "Confirmed by team",
    paymentSelected: "Payment Method",
    total: "Estimated Total",
    placeOrder: "Place Bulk Order",
    submitting: "Submitting Order...",
    requiredError: "Please fill in customer name, phone number, and delivery address.",
    networkError: "Unable to submit order right now. Please try again.",
    secureNote: "Secure & encrypted bulk checkout",
    successTitle: "Bulk Order Placed Successfully!",
    successMessage:
      "Thank you! Your wholesale bulk order has been recorded. Our team will contact you shortly to confirm delivery and payment.",
    referenceLabel: "Order Reference",
    viewDashboard: "View in Dashboard",
    continueShopping: "Continue Browsing Sarees",
  },
  bn: {
    backToSarees: "শাড়ি সংগ্রহে ফিরে যান",
    heading: "বাল্ক অর্ডার চেকআউট",
    subtitle: "ডেলিভারির তথ্য দিন এবং আপনার পছন্দের পেমেন্ট পদ্ধতি নির্বাচন করুন।",
    emptyTitle: "আপনার চেকআউট কার্ট খালি",
    emptySubtitle: "চেকআউট করার আগে অনুগ্রহ করে কার্টে শাড়ি যোগ করুন।",
    browseSarees: "পাইকারি শাড়ি দেখুন",
    shippingTitle: "গ্রাহক ও ডেলিভারি তথ্য",
    customerNameLabel: "গ্রাহক বা প্রতিষ্ঠানের নাম",
    customerNamePlaceholder: "যেমন: রহিম উদ্দিন / আল-ফালাহ ফাউন্ডেশন",
    phoneLabel: "মোবাইল নম্বর",
    phonePlaceholder: "017XXXXXXXX",
    addressLabel: "ডেলিভারি ঠিকানা",
    addressPlaceholder: "বাড়ি, রোড, এলাকা, জেলা",
    instructionsLabel: "অতিরিক্ত নির্দেশনা",
    instructionsPlaceholder: "ডেলিভারির তারিখ বা যাকাত প্যাকেজিং নির্দেশনা (ঐচ্ছিক)",
    paymentTitle: "পেমেন্ট পদ্ধতি",
    codTitle: "ক্যাশ অন ডেলিভারি (COD)",
    codSubtitle: "পণ্য হাতে পেয়ে ডেলিভারির সময় নগদ টাকা পরিশোধ করুন।",
    cardTitle: "কার্ড / মোবাইল ব্যাংকিং (Visa, Mastercard, bKash, Nagad)",
    cardSubtitle: "অর্ডার নিশ্চিত হওয়ার পর আমাদের টিম আপনাকে নিরাপদ পেমেন্ট লিংক/ইনভয়েস পাঠাবে।",
    acceptedLabel: "গ্রহণযোগ্য পেমেন্ট মাধ্যম:",
    summaryTitle: "অর্ডার সামারি",
    pcs: "পিস",
    itemsWord: "টি পণ্য",
    priceOnRequest: "আলোচনা সাপেক্ষ",
    subtotal: "সাবটোটাল",
    totalQty: "মোট পরিমাণ",
    delivery: "ডেলিভারি চার্জ",
    deliveryNote: "টিম নিশ্চিত করবে",
    paymentSelected: "পেমেন্ট পদ্ধতি",
    total: "আনুমানিক মোট",
    placeOrder: "বাল্ক অর্ডার কনফার্ম করুন",
    submitting: "অর্ডার জমা হচ্ছে...",
    requiredError: "অনুগ্রহ করে নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা লিখুন।",
    networkError: "এই মুহূর্তে অর্ডার জমা দেওয়া যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
    secureNote: "নিরাপদ ও এনক্রিপ্টেড বাল্ক চেকআউট",
    successTitle: "বাল্ক অর্ডার সফলভাবে জমা হয়েছে!",
    successMessage:
      "ধন্যবাদ! আপনার পাইকারি অর্ডারটি সংরক্ষিত হয়েছে। ডেলিভারি ও পেমেন্ট নিশ্চিত করতে আমাদের টিম শীঘ্রই যোগাযোগ করবে।",
    referenceLabel: "অর্ডার রেফারেন্স",
    viewDashboard: "ড্যাশবোর্ডে দেখুন",
    continueShopping: "আরও শাড়ি দেখুন",
  },
} as const;

export function CheckoutClient({
  currentUser,
}: {
  currentUser: StorefrontCurrentUser | null;
}) {
  const { lang, toggleLang } = useStorefrontLang();
  const { items, totalProducts, totalPieces } = useStorefrontCart();

  const headerCopy = STOREFRONT_COPY[lang];
  const copy = CHECKOUT_COPY[lang];

  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD_MFS">("COD");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);

  const pricedTotal = items.reduce(
    (sum, item) => sum + (item.defaultPrice > 0 ? item.defaultPrice * item.quantity : 0),
    0
  );
  const hasAnyUnpriced = items.some((item) => item.defaultPrice <= 0);
  const totalDisplay =
    pricedTotal > 0 && !hasAnyUnpriced ? formatBDT(pricedTotal) : copy.priceOnRequest;

  async function handleSubmit(e: React.FormEvent) {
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
          paymentMethod,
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
    } catch {
      setError(copy.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#FFF8EF] text-[#101624] ${
        lang === "bn" ? "font-bengali" : "font-sans"
      }`}
    >
      <StorefrontHeader
        lang={lang}
        onToggleLang={toggleLang}
        copy={headerCopy}
        currentUser={currentUser}
      />

      <main className="mx-auto w-full max-w-[1460px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href="/#saree"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064725] transition hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{copy.backToSarees}</span>
        </Link>

        <div className="mt-3">
          <h1
            className={`font-bold text-[#064725] ${
              lang === "bn"
                ? "font-bengali text-2xl sm:text-3xl"
                : "font-serif text-2xl tracking-[-0.02em] sm:text-3xl"
            }`}
          >
            {copy.heading}
          </h1>
          <p className="mt-1 text-sm text-[#505B6B]">{copy.subtitle}</p>
        </div>

        {orderRef ? (
          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#BBE2CE] bg-white p-8 text-center shadow-[0_8px_28px_rgba(6,71,37,0.08)]">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#064725]" />
            <h2 className="mt-4 font-serif text-2xl font-bold text-[#064725]">
              {copy.successTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#303640]">
              {copy.successMessage}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#BBE2CE] bg-[#F1FAF5] px-4 py-2 text-sm">
              <span className="text-[#505B6B]">{copy.referenceLabel}:</span>
              <span className="font-mono font-bold text-[#064725]">{orderRef}</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {currentUser && (
                <Link
                  href={currentUser.role === "CUSTOMER" ? "/customer/dashboard" : "/dashboard"}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#064725] px-6 text-sm font-semibold text-white transition hover:bg-[#04361c]"
                >
                  {copy.viewDashboard}
                </Link>
              )}
              <Link
                href="/#saree"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#064725]/60 bg-white px-6 text-sm font-semibold text-[#064725] transition hover:bg-[#FFF8EF]"
              >
                {copy.continueShopping}
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E6DDD0] bg-white px-6 py-16 text-center shadow-[0_4px_16px_rgba(20,30,22,0.04)]">
            <ShoppingBag className="mx-auto h-12 w-12 text-[#9BA3AE]" strokeWidth={1.5} />
            <h2 className="mt-4 font-serif text-xl font-bold text-[#064725]">
              {copy.emptyTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#505B6B]">{copy.emptySubtitle}</p>
            <Link
              href="/#saree"
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#064725] px-6 text-sm font-semibold text-white transition hover:bg-[#04361c]"
            >
              <span>{copy.browseSarees}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start"
          >
            {/* Left Column: Customer Form + Payment Method */}
            <div className="space-y-6 lg:col-span-7">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Shipping & Contact Card */}
              <section className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-[0_4px_16px_rgba(20,30,22,0.04)]">
                <h2 className="font-serif text-lg font-bold text-[#064725]">
                  {copy.shippingTitle}
                </h2>

                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="co-name"
                        className="mb-1.5 block text-xs font-semibold text-[#101624]"
                      >
                        {copy.customerNameLabel} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="co-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={copy.customerNamePlaceholder}
                        className="h-11 w-full rounded-xl border border-[#D8D0C3] bg-white px-3.5 text-sm outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="co-phone"
                        className="mb-1.5 block text-xs font-semibold text-[#101624]"
                      >
                        {copy.phoneLabel} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="co-phone"
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder={copy.phonePlaceholder}
                        className="h-11 w-full rounded-xl border border-[#D8D0C3] bg-white px-3.5 text-sm outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="co-address"
                      className="mb-1.5 block text-xs font-semibold text-[#101624]"
                    >
                      {copy.addressLabel} <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="co-address"
                      rows={2}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder={copy.addressPlaceholder}
                      className="w-full rounded-xl border border-[#D8D0C3] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="co-notes"
                      className="mb-1.5 block text-xs font-semibold text-[#101624]"
                    >
                      {copy.instructionsLabel}
                    </label>
                    <textarea
                      id="co-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={copy.instructionsPlaceholder}
                      className="w-full rounded-xl border border-[#D8D0C3] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
                    />
                  </div>
                </div>
              </section>

              {/* Payment Method Card */}
              <section className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-[0_4px_16px_rgba(20,30,22,0.04)]">
                <h2 className="font-serif text-lg font-bold text-[#064725]">
                  {copy.paymentTitle}
                </h2>

                <div className="mt-4 space-y-3">
                  {/* Cash on Delivery */}
                  <label
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition ${
                      paymentMethod === "COD"
                        ? "border-[#064725] bg-[#F4FAF6] ring-1 ring-[#064725]"
                        : "border-[#E6DDD0] bg-white hover:border-[#064725]/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="mt-1 h-4 w-4 accent-[#064725]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Banknote className="h-4.5 w-4.5 text-[#064725]" />
                        <span className="text-sm font-bold text-[#101624]">
                          {copy.codTitle}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#505B6B]">{copy.codSubtitle}</p>
                    </div>
                  </label>

                  {/* Card / MFS */}
                  <label
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition ${
                      paymentMethod === "CARD_MFS"
                        ? "border-[#064725] bg-[#F4FAF6] ring-1 ring-[#064725]"
                        : "border-[#E6DDD0] bg-white hover:border-[#064725]/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CARD_MFS"
                      checked={paymentMethod === "CARD_MFS"}
                      onChange={() => setPaymentMethod("CARD_MFS")}
                      className="mt-1 h-4 w-4 accent-[#064725]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4.5 w-4.5 text-[#064725]" />
                          <span className="text-sm font-bold text-[#101624]">
                            {copy.cardTitle}
                          </span>
                        </div>
                      </div>
                      <p className="mt-0.5 text-xs text-[#505B6B]">{copy.cardSubtitle}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <VisaBadge />
                        <MastercardBadge />
                        <BkashBadge />
                        <NagadBadge />
                      </div>
                    </div>
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F1ECE2] pt-4 text-xs text-[#64748B]">
                  <span>{copy.acceptedLabel}</span>
                  <VisaBadge />
                  <MastercardBadge />
                  <BkashBadge />
                  <NagadBadge />
                </div>
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-[0_4px_16px_rgba(20,30,22,0.04)] lg:sticky lg:top-28 lg:col-span-5">
              <h2 className="font-serif text-lg font-bold text-[#064725]">
                {copy.summaryTitle}
              </h2>

              <div className="mt-4 max-h-[340px] divide-y divide-[#F1ECE2] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 py-3 first:pt-0">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#FAF4EC]">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9BA3AE]">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#101624]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {item.sku} · {item.quantity} {copy.pcs}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-[#064725]">
                      {item.defaultPrice > 0
                        ? formatBDT(item.defaultPrice * item.quantity)
                        : copy.priceOnRequest}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#EFE8DC] pt-4 text-xs">
                <div className="flex justify-between text-[#505B6B]">
                  <span>
                    {copy.totalQty} ({totalProducts} {copy.itemsWord})
                  </span>
                  <span className="font-semibold tabular-nums text-[#101624]">
                    {totalPieces} {copy.pcs}
                  </span>
                </div>
                <div className="flex justify-between text-[#505B6B]">
                  <span>{copy.subtotal}</span>
                  <span className="font-semibold tabular-nums text-[#101624]">
                    {totalDisplay}
                  </span>
                </div>
                <div className="flex justify-between text-[#505B6B]">
                  <span>{copy.delivery}</span>
                  <span className="font-medium text-[#064725]">{copy.deliveryNote}</span>
                </div>
                <div className="flex justify-between text-[#505B6B]">
                  <span>{copy.paymentSelected}</span>
                  <span className="font-medium text-[#101624]">
                    {paymentMethod === "COD" ? copy.codTitle : "Visa / Mastercard / MFS"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#EFE8DC] pt-3 text-base font-bold text-[#064725]">
                  <span>{copy.total}</span>
                  <span className="tabular-nums">{totalDisplay}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#064725] px-5 text-sm font-semibold text-white transition hover:bg-[#04361c] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? copy.submitting : copy.placeOrder}</span>
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>{copy.secureNote}</span>
              </p>
            </aside>
          </form>
        )}
      </main>

      <StorefrontFooter lang={lang} />
    </div>
  );
}
