"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LogOut,
  Package,
  ShoppingBag,
} from "lucide-react";
import { formatBDT } from "@/lib/calculations";
import {
  STOREFRONT_COPY,
  StorefrontCurrentUser,
  StorefrontLang,
} from "./storefront-content";
import { StorefrontHeader } from "./StorefrontHeader";
import { StorefrontFooter } from "./StorefrontFooter";

const LANG_STORAGE_KEY = "eezzyfashion_storefront_lang";
const LANG_CHANGE_EVENT = "eezzyfashion-lang-change";

function subscribeLang(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_CHANGE_EVENT, callback);
  };
}

function getClientLang(): StorefrontLang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function getServerLang(): StorefrontLang {
  return "en";
}

export interface CustomerOrderItem {
  id: string;
  orderNumber: string;
  orderDate: string;
  status: "PENDING" | "CONFIRMED";
  deliveryAddress: string;
  grandTotal: number;
  items: Array<{
    id: string;
    productName: string;
    productSku: string;
    quantity: number;
  }>;
}

const CUSTOMER_COPY = {
  en: {
    badge: "CUSTOMER PORTAL",
    welcomePrefix: "Welcome,",
    subtitle: "Track your bulk wholesale inquiries and order status.",
    browseSarees: "Browse Sarees",
    signOut: "Sign Out",
    totalInquiries: "Total Inquiries",
    pendingLabel: "Pending Review",
    confirmedLabel: "Confirmed",
    ordersTitle: "Your Bulk Orders & Inquiries",
    emptyTitle: "No bulk inquiries yet",
    emptySubtitle:
      "Select any saree from our Wholesale Saree Collection and submit a bulk quote request.",
    orderId: "Order ID",
    date: "Date",
    items: "Items",
    delivery: "Delivery Address",
    total: "Estimated Total",
    priceOnRequest: "Price on request",
    status: "Status",
    pending: "Pending",
    confirmed: "Confirmed",
    pcs: "pcs",
  },
  bn: {
    badge: "কাস্টমার পোর্টাল",
    welcomePrefix: "স্বাগতম,",
    subtitle: "আপনার পাঠানো বাল্ক ইনকোয়ারি ও অর্ডারের অবস্থা দেখুন।",
    browseSarees: "শাড়ি দেখুন",
    signOut: "সাইন আউট",
    totalInquiries: "মোট ইনকোয়ারি",
    pendingLabel: "অপেক্ষমাণ",
    confirmedLabel: "নিশ্চিতকৃত",
    ordersTitle: "আপনার বাল্ক অর্ডার ও ইনকোয়ারিসমূহ",
    emptyTitle: "এখনো কোনো বাল্ক ইনকোয়ারি নেই",
    emptySubtitle:
      "আমাদের পাইকারি শাড়ি সংগ্রহ থেকে পছন্দের শাড়ি বেছে নিয়ে বাল্ক কোটেশন অনুরোধ পাঠান।",
    orderId: "অর্ডার আইডি",
    date: "তারিখ",
    items: "পণ্যসমূহ",
    delivery: "ডেলিভারি ঠিকানা",
    total: "আনুমানিক মোট",
    priceOnRequest: "আলোচনা সাপেক্ষ",
    status: "অবস্থা",
    pending: "পেন্ডিং",
    confirmed: "কনফার্মড",
    pcs: "পিস",
  },
} as const;

export function CustomerDashboardClient({
  user,
  orders,
}: {
  user: StorefrontCurrentUser;
  orders: CustomerOrderItem[];
}) {
  const lang = useSyncExternalStore(subscribeLang, getClientLang, getServerLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function handleToggleLang() {
    const next: StorefrontLang = lang === "en" ? "bn" : "en";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }

  const headerCopy = STOREFRONT_COPY[lang];
  const copy = CUSTOMER_COPY[lang];
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;
  const confirmedCount = orders.filter((o) => o.status === "CONFIRMED").length;

  return (
    <div
      className={`min-h-screen bg-[#FFF8EF] text-[#101624] ${
        lang === "bn" ? "font-bengali" : "font-sans"
      }`}
    >
      <StorefrontHeader
        lang={lang}
        onToggleLang={handleToggleLang}
        copy={headerCopy}
        currentUser={user}
      />

      <main className="mx-auto w-full max-w-[1460px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12">
        {/* Welcome Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-[0_4px_16px_rgba(20,30,22,0.04)] sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center rounded-[5px] bg-[#f5e4bb] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#073c22]">
              {copy.badge}
            </span>
            <h1
              className={`mt-2 font-bold text-[#073c22] ${
                lang === "bn" ? "font-bengali text-2xl sm:text-3xl" : "font-serif text-2xl sm:text-3xl"
              }`}
            >
              {copy.welcomePrefix} {user.name || user.email}
            </h1>
            <p className="mt-1 text-sm text-[#505B6B]">{copy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/#saree"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#064725] px-4 text-xs font-semibold text-white transition hover:bg-[#04361c]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{copy.browseSarees}</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D8D0C3] bg-white px-4 text-xs font-semibold text-[#303640] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{copy.signOut}</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-[0_2px_10px_rgba(20,30,22,0.03)]">
            <p className="text-xs font-medium text-[#505B6B]">{copy.totalInquiries}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-[#073c22]">
              {String(orders.length).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-[0_2px_10px_rgba(20,30,22,0.03)]">
            <p className="text-xs font-medium text-[#505B6B]">{copy.pendingLabel}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-amber-700">
              {String(pendingCount).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-[0_2px_10px_rgba(20,30,22,0.03)]">
            <p className="text-xs font-medium text-[#505B6B]">{copy.confirmedLabel}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-700">
              {String(confirmedCount).padStart(2, "0")}
            </p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white shadow-[0_4px_16px_rgba(20,30,22,0.04)]">
          <div className="border-b border-[#EFE8DC] px-5 py-4">
            <h2
              className={`text-base font-bold text-[#073c22] ${
                lang === "bn" ? "font-bengali" : "font-serif"
              }`}
            >
              {copy.ordersTitle}
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <Package className="mx-auto h-10 w-10 text-[#9BA3AE]" strokeWidth={1.5} />
              <h3 className="mt-3 font-serif text-lg font-bold text-[#073c22]">
                {copy.emptyTitle}
              </h3>
              <p className="mt-1 text-sm text-[#505B6B]">{copy.emptySubtitle}</p>
              <Link
                href="/#saree"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#064725] px-5 text-xs font-semibold text-white transition hover:bg-[#04361c]"
              >
                <span>{copy.browseSarees}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EFE8DC] bg-[#FAF4EC] text-[11px] font-semibold uppercase tracking-wider text-[#505B6B]">
                    <th className="px-5 py-3">{copy.orderId}</th>
                    <th className="px-4 py-3">{copy.date}</th>
                    <th className="px-4 py-3">{copy.items}</th>
                    <th className="hidden px-4 py-3 md:table-cell">{copy.delivery}</th>
                    <th className="px-4 py-3 text-right">{copy.total}</th>
                    <th className="px-5 py-3 text-right">{copy.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE2]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FFFDF9]">
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-[#073c22]">
                        {order.orderNumber}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#505B6B]">
                        {order.orderDate.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {order.items.map((item) => (
                            <span
                              key={item.id}
                              className="inline-flex items-center rounded-md border border-[#E6DDD0] bg-[#FAF4EC] px-2 py-0.5 text-xs font-medium text-[#101624]"
                            >
                              {item.productSku} × {item.quantity} {copy.pcs}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="hidden max-w-xs truncate px-4 py-3.5 text-xs text-[#505B6B] md:table-cell">
                        {order.deliveryAddress}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs font-bold tabular-nums text-[#073c22]">
                        {order.grandTotal > 0
                          ? formatBDT(order.grandTotal)
                          : copy.priceOnRequest}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        {order.status === "CONFIRMED" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {copy.confirmed}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Clock className="h-3 w-3" />
                            {copy.pending}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <StorefrontFooter lang={lang} />
    </div>
  );
}
