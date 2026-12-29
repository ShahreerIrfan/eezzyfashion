"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { addItemToCart } from "./useStorefrontCart";
import { triggerFlyToCart } from "./fly-to-cart";
import { formatBDT } from "@/lib/calculations";
import {
  SAREE_SECTION_COPY,
  STOREFRONT_BULK_CONFIG,
  StorefrontSareeProduct,
} from "@/lib/storefront";
import {
  STOREFRONT_COPY,
  StorefrontCurrentUser,
  StorefrontLang,
} from "./storefront-content";
import { StorefrontHeader } from "./StorefrontHeader";
import { StorefrontFooter } from "./StorefrontFooter";
import { BulkInquiryModal } from "./BulkInquiryModal";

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

export interface StorefrontSareeDetail extends StorefrontSareeProduct {
  compareAtPrice: number | null;
  description: string | null;
  tags: string | null;
  categoryName: string | null;
}

const DETAIL_COPY = {
  en: {
    backToCollection: "Back to Saree Collection",
    collectionBadge: "ZAKAT & BULK COLLECTION",
    skuLabel: "Model / SKU",
    mrpLabel: "Regular Price",
    attributesTitle: "Product Specifications",
    sizeLabel: "Length / Size",
    fabricLabel: "Fabric / Material",
    colorLabel: "Color",
    patternLabel: "Pattern / Style",
    stockLabel: "Available Stock",
    descriptionTitle: "Product Description",
    defaultDescription:
      "Carefully selected quality saree suitable for Zakat distribution, charity, and wholesale bulk orders across Bangladesh.",
    wholesaleGuarantee:
      "Available for bulk wholesale orders with nationwide delivery.",
  },
  bn: {
    backToCollection: "শাড়ি সংগ্রহে ফিরে যান",
    collectionBadge: "যাকাত ও পাইকারি সংগ্রহ",
    skuLabel: "মডেল / SKU",
    mrpLabel: "নিয়মিত মূল্য",
    attributesTitle: "পণ্যের বিবরণ ও বৈশিষ্ট্য",
    sizeLabel: "দৈর্ঘ্য / সাইজ",
    fabricLabel: "কাপড় / ফ্যাব্রিক",
    colorLabel: "রঙ",
    patternLabel: "নকশা / প্যাটার্ন",
    stockLabel: "উপলব্ধ স্টক",
    descriptionTitle: "বিস্তারিত বর্ণনা",
    defaultDescription:
      "যাকাত বিতরণ, দান এবং সমগ্র বাংলাদেশে পাইকারি বাল্ক অর্ডারের জন্য বাছাইকৃত মানসম্মত শাড়ি।",
    wholesaleGuarantee:
      "সমগ্র বাংলাদেশে ডেলিভারিসহ পাইকারি বাল্ক অর্ডারের জন্য উপলব্ধ।",
  },
} as const;

export function SareeDetailClient({
  product,
  currentUser = null,
}: {
  product: StorefrontSareeDetail;
  currentUser?: StorefrontCurrentUser | null;
}) {
  const lang = useSyncExternalStore(subscribeLang, getClientLang, getServerLang);
  const [quantity, setQuantity] = useState<number>(STOREFRONT_BULK_CONFIG.defaultQuantity);
  const [draftValue, setDraftValue] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const imageFrameRef = useRef<HTMLDivElement>(null);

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
  const sectionCopy = SAREE_SECTION_COPY[lang];
  const detailCopy = DETAIL_COPY[lang];

  const minQty = STOREFRONT_BULK_CONFIG.minQuantity;
  const maxQty = product.stockQuantity > 0 ? product.stockQuantity : undefined;
  const hasPrice = product.defaultPrice > 0;

  function clampQuantity(raw: number): number {
    if (!Number.isFinite(raw)) return minQty;
    let next = Math.max(minQty, Math.floor(raw));
    if (maxQty !== undefined && next > maxQty) next = maxQty;
    return next;
  }

  const rawSpecs: Array<{ label: string; value: string | null }> = [
    { label: detailCopy.skuLabel, value: product.sku },
    { label: detailCopy.sizeLabel, value: product.size },
    { label: detailCopy.fabricLabel, value: product.fabric },
    { label: detailCopy.colorLabel, value: product.color },
    { label: detailCopy.patternLabel, value: product.pattern },
    {
      label: detailCopy.stockLabel,
      value:
        product.stockQuantity > 0
          ? `${product.stockQuantity} ${sectionCopy.pcsUnit}`
          : null,
    },
  ];
  const specs = rawSpecs.filter((s): s is { label: string; value: string } => Boolean(s.value));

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
        currentUser={currentUser}
      />

      <main className="mx-auto w-full max-w-[1460px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
        <Link
          href="/#saree"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064725] transition hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{detailCopy.backToCollection}</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Left: Product Image */}
          <div className="flex lg:col-span-5">
            <div className="flex aspect-[4/3.2] w-full flex-col overflow-hidden rounded-[20px] border border-[#E6DDD0] bg-white p-3.5 shadow-[0_6px_24px_rgba(20,30,22,0.05)] lg:aspect-auto lg:h-full lg:max-h-[540px]">
              <div
                ref={imageFrameRef}
                className="relative h-full min-h-[280px] w-full flex-1 overflow-hidden rounded-[14px] bg-[#FAF4EC]"
              >
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={`${product.name} (${product.sku})`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 94vw, 40vw"
                    className="object-contain p-3"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#9BA3AE]">
                    <Package className="h-14 w-14" strokeWidth={1.5} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Details & Bulk Order Controls */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-[5px] bg-[#f5e4bb] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.075em] text-[#073c22]">
                  {detailCopy.collectionBadge}
                </div>
              </div>

              <h1
                className={`mt-2.5 font-bold text-[#064725] ${
                  lang === "bn"
                    ? "font-bengali text-2xl sm:text-3xl"
                    : "font-serif text-2xl tracking-[-0.02em] sm:text-3xl"
                }`}
              >
                {product.name}
              </h1>

              {/* Price Panel */}
              <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-4 rounded-xl border border-[#E6DDD0] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(20,30,22,0.03)]">
                <div>
                  <p className="text-[11.5px] font-medium text-[#505B6B]">
                    {sectionCopy.wholesalePriceLabel}
                  </p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums text-[#064725]">
                    {hasPrice
                      ? formatBDT(product.defaultPrice)
                      : sectionCopy.priceOnRequest}
                  </p>
                </div>
                {product.compareAtPrice && product.compareAtPrice > product.defaultPrice && (
                  <div className="text-right">
                    <p className="text-xs text-[#64748B]">{detailCopy.mrpLabel}</p>
                    <p className="text-sm font-medium tabular-nums text-[#64748B] line-through">
                      {formatBDT(product.compareAtPrice)}
                    </p>
                  </div>
                )}
              </div>

              {/* Specifications (compact row & columns) */}
              <div className="mt-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#505B6B]">
                  {detailCopy.attributesTitle}
                </h2>
                <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-xl border border-[#E6DDD0] bg-white px-3 py-2"
                    >
                      <dt className="text-[10.5px] font-medium text-[#64748B]">
                        {spec.label}
                      </dt>
                      <dd className="mt-0.5 truncate text-xs font-semibold text-[#101624]" title={spec.value}>
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Description (2-column list layout) */}
              <div className="mt-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#505B6B]">
                  {detailCopy.descriptionTitle}
                </h2>
                {product.description ? (
                  <div
                    className="mt-1.5 text-[13px] leading-relaxed text-[#303640] [&_a]:text-[#064725] [&_a]:underline [&_h3]:mb-1 [&_h3]:font-serif [&_h3]:text-sm [&_h3]:font-bold [&_ol]:my-1.5 [&_ol]:grid [&_ol]:grid-cols-1 [&_ol]:list-decimal [&_ol]:gap-x-6 [&_ol]:gap-y-1 [&_ol]:pl-5 sm:[&_ol]:grid-cols-2 [&_p]:mb-1.5 [&_ul]:my-1.5 [&_ul]:grid [&_ul]:grid-cols-1 [&_ul]:list-disc [&_ul]:gap-x-6 [&_ul]:gap-y-1 [&_ul]:pl-5 sm:[&_ul]:grid-cols-2"
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                ) : (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#303640]">
                    {detailCopy.defaultDescription}
                  </p>
                )}
              </div>

              {/* Bulk Quantity Box */}
              <div className="mt-4 rounded-2xl border border-[#E6DDD0] bg-white p-4 shadow-[0_4px_16px_rgba(20,30,22,0.04)]">
                <p className="mb-2 text-xs font-semibold text-[#505B6B]">
                  {sectionCopy.bulkQuantityLabel}
                </p>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex h-11 flex-1 items-center justify-between rounded-full border border-[#D8D0C3] bg-white px-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftValue(null);
                        setQuantity(clampQuantity(quantity - STOREFRONT_BULK_CONFIG.quantityStep));
                      }}
                      disabled={quantity <= minQty}
                      aria-label="Decrease quantity"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#064725] transition hover:bg-[#FFF8EF] disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={draftValue !== null ? draftValue : String(quantity)}
                      onFocus={() => setDraftValue(String(quantity))}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, "");
                        setDraftValue(digits);
                        if (digits !== "") {
                          const parsed = parseInt(digits, 10);
                          if (!Number.isNaN(parsed)) setQuantity(parsed);
                        }
                      }}
                      onBlur={() => {
                        const raw =
                          draftValue !== null ? parseInt(draftValue || "0", 10) : quantity;
                        setDraftValue(null);
                        setQuantity(clampQuantity(raw));
                      }}
                      aria-label={sectionCopy.bulkQuantityLabel}
                      className="w-28 rounded-md bg-transparent px-2 py-1 text-center text-base font-bold tabular-nums text-[#101624] outline-none transition focus:bg-[#FAF4EC]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDraftValue(null);
                        setQuantity(clampQuantity(quantity + STOREFRONT_BULK_CONFIG.quantityStep));
                      }}
                      disabled={maxQty !== undefined && quantity >= maxQty}
                      aria-label="Increase quantity"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#064725] transition hover:bg-[#FFF8EF] disabled:opacity-35"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:w-64">
                    {STOREFRONT_BULK_CONFIG.presets.map((preset) => {
                      const selected = quantity === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setDraftValue(null);
                            setQuantity(preset);
                          }}
                          className={`h-11 cursor-pointer rounded-[9px] border text-xs font-semibold tabular-nums transition ${
                            selected
                              ? "border-[#064725] bg-[#064725] text-white"
                              : "border-[#D8D0C3] bg-white text-[#064725] hover:border-[#064725]/60 hover:bg-[#FFF8EF]"
                          }`}
                        >
                          {preset} {sectionCopy.pcsUnit}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      const safeQty = clampQuantity(quantity);
                      if (safeQty !== quantity) setQuantity(safeQty);
                      addItemToCart(product, safeQty);
                      triggerFlyToCart(imageFrameRef.current, product.imageUrl);
                      setJustAdded(true);
                      setTimeout(() => setJustAdded(false), 1600);
                    }}
                    className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#064725] px-5 text-sm font-semibold text-white transition hover:bg-[#04361c]"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>{sectionCopy.addedToCart}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        <span>{sectionCopy.addToCart}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const safeQty = clampQuantity(quantity);
                      if (safeQty !== quantity) setQuantity(safeQty);
                      setModalOpen(true);
                    }}
                    className="group flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#064725]/60 bg-white px-5 text-sm font-semibold text-[#064725] transition hover:bg-[#FFF8EF]"
                  >
                    <span>{sectionCopy.requestBulkQuote}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>

                <p className="mt-3 flex items-center gap-1.5 text-xs text-[#505B6B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#064725]" />
                  <span>{detailCopy.wholesaleGuarantee}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <StorefrontFooter lang={lang} />

      <BulkInquiryModal
        key={`${product.id}-${modalOpen}`}
        open={modalOpen}
        product={product}
        quantity={clampQuantity(quantity)}
        copy={sectionCopy.modal}
        pcsUnit={sectionCopy.pcsUnit}
        priceOnRequest={sectionCopy.priceOnRequest}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
