"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Eye, Minus, Package, Plus, ShoppingBag } from "lucide-react";
import { formatBDT } from "@/lib/calculations";
import {
  STOREFRONT_BULK_CONFIG,
  SareeSectionCopy,
  StorefrontSareeProduct,
} from "@/lib/storefront";
import { addItemToCart } from "./useStorefrontCart";
import { triggerFlyToCart } from "./fly-to-cart";

interface SareeProductCardProps {
  product: StorefrontSareeProduct;
  quantity: number;
  onQuantityChange: (productId: string, nextQty: number) => void;
  onRequestQuote: (product: StorefrontSareeProduct) => void;
  copy: SareeSectionCopy;
}

export function SareeProductCard({
  product,
  quantity,
  onQuantityChange,
  onRequestQuote,
  copy,
}: SareeProductCardProps) {
  const minQty = STOREFRONT_BULK_CONFIG.minQuantity;
  const maxQty = product.stockQuantity > 0 ? product.stockQuantity : undefined;
  const hasPrice = product.defaultPrice > 0;
  const [draftValue, setDraftValue] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const imageFrameRef = useRef<HTMLDivElement>(null);

  const isBelowMin = quantity < minQty;
  const isAboveStock = maxQty !== undefined && quantity > maxQty;

  function clampQuantity(raw: number): number {
    if (!Number.isFinite(raw)) return minQty;
    let next = Math.max(minQty, Math.floor(raw));
    if (maxQty !== undefined && next > maxQty) {
      next = maxQty;
    }
    return next;
  }

  function handleStep(delta: number) {
    setDraftValue(null);
    const next = clampQuantity(quantity + delta);
    onQuantityChange(product.id, next);
  }

  function handleInputChange(val: string) {
    const digits = val.replace(/[^\d]/g, "");
    setDraftValue(digits);
    if (digits === "") return;
    const parsed = parseInt(digits, 10);
    if (!Number.isNaN(parsed)) {
      onQuantityChange(product.id, parsed);
    }
  }

  function handleInputBlur() {
    const raw = draftValue !== null ? parseInt(draftValue || "0", 10) : quantity;
    setDraftValue(null);
    onQuantityChange(product.id, clampQuantity(raw));
  }

  const metaParts: string[] = [];
  if (product.size) metaParts.push(product.size);
  if (product.sku && !product.name.toLowerCase().includes(product.sku.toLowerCase())) {
    metaParts.push(product.sku);
  }
  const metaLine = metaParts.join(" · ");

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#E6DDD0] bg-white p-4 shadow-[0_4px_16px_rgba(20,30,22,0.04)] transition-shadow duration-150 hover:shadow-[0_8px_24px_rgba(6,71,37,0.08)]">
      <div>
        {/* Product Image Frame */}
        <div
          ref={imageFrameRef}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#FAF4EC]"
        >
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={`${product.name} (${product.sku})`}
              fill
              loading="lazy"
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 23vw"
              className="object-contain p-2 transition-transform duration-200 hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#9BA3AE]">
              <Package className="h-10 w-10" strokeWidth={1.5} />
            </div>
          )}
        </div>

        {/* Product Title & Length/SKU + More Details */}
        <div className="mt-3.5">
          <h3 className="line-clamp-1 font-serif text-[18px] font-bold leading-snug text-[#064725]">
            {product.name}
          </h3>
          <div className="mt-0.5 flex min-h-[22px] items-center justify-between gap-2">
            <p className="truncate text-[13px] text-[#505B6B]">
              {metaLine || product.sku}
            </p>
            <Link
              href={`/saree/${encodeURIComponent(product.sku)}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-[#064725] transition hover:bg-[#FFF8EF] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725]/40"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.moreDetails}</span>
            </Link>
          </div>
        </div>

        {/* Wholesale Price */}
        <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#F2ECE2] pt-3">
          <span className="text-[13px] text-[#505B6B]">{copy.wholesalePriceLabel}</span>
          <span className="text-[14.5px] font-bold tabular-nums text-[#064725]">
            {hasPrice ? formatBDT(product.defaultPrice) : copy.priceOnRequest}
          </span>
        </div>
      </div>

      {/* Quantity Selector & CTA */}
      <div className="mt-3.5">
        <p className="mb-1.5 text-[12.5px] text-[#505B6B]">{copy.bulkQuantityLabel}</p>

        {/* Stepper Input */}
        <div className="flex h-10 items-center justify-between rounded-full border border-[#D8D0C3] bg-white px-1.5">
          <button
            type="button"
            onClick={() => handleStep(-STOREFRONT_BULK_CONFIG.quantityStep)}
            disabled={quantity <= minQty}
            aria-label={`Decrease quantity for ${product.name}`}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#064725] transition hover:bg-[#FFF8EF] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>

          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={draftValue !== null ? draftValue : String(quantity)}
            onFocus={() => setDraftValue(String(quantity))}
            onChange={(e) => handleInputChange(e.target.value)}
            onBlur={handleInputBlur}
            aria-label={`${copy.bulkQuantityLabel} for ${product.name}`}
            className="w-24 rounded-md bg-transparent px-2 py-1 text-center text-sm font-bold tabular-nums text-[#101624] outline-none transition focus:bg-[#FAF4EC]"
          />

          <button
            type="button"
            onClick={() => handleStep(STOREFRONT_BULK_CONFIG.quantityStep)}
            disabled={maxQty !== undefined && quantity >= maxQty}
            aria-label={`Increase quantity for ${product.name}`}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#064725] transition hover:bg-[#FFF8EF] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>

        {(isBelowMin || isAboveStock) && (
          <p className="mt-1 text-[11px] font-medium text-red-600">
            {isBelowMin
              ? copy.minQtyError
              : `${copy.stockLimitError} (${maxQty} ${copy.pcsUnit})`}
          </p>
        )}

        {/* Quick Presets */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {STOREFRONT_BULK_CONFIG.presets.map((preset) => {
            const selected = quantity === preset;
            const disabled = maxQty !== undefined && preset > maxQty;
            return (
              <button
                key={preset}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setDraftValue(null);
                  onQuantityChange(product.id, preset);
                }}
                className={`h-8 cursor-pointer rounded-[7px] border text-[12px] font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725]/40 disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected
                    ? "border-[#064725] bg-[#064725] text-white"
                    : "border-[#D8D0C3] bg-white text-[#064725] hover:border-[#064725]/60 hover:bg-[#FFF8EF]"
                }`}
              >
                {preset} {copy.pcsUnit}
              </button>
            );
          })}
        </div>

        {/* Add to Cart + Quick Quote */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const safeQty = clampQuantity(quantity);
              if (safeQty !== quantity) {
                onQuantityChange(product.id, safeQty);
              }
              addItemToCart(product, safeQty);
              triggerFlyToCart(imageFrameRef.current, product.imageUrl);
              setJustAdded(true);
              setTimeout(() => setJustAdded(false), 1600);
            }}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#064725] px-3 text-[13px] font-semibold text-white transition hover:bg-[#04361c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725] focus-visible:ring-offset-2"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{copy.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>{copy.addToCart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            title={copy.requestBulkQuote}
            aria-label={`${copy.requestBulkQuote} for ${product.name}`}
            onClick={() => {
              const safeQty = clampQuantity(quantity);
              if (safeQty !== quantity) {
                onQuantityChange(product.id, safeQty);
              }
              onRequestQuote(product);
            }}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#064725]/45 bg-white text-[#064725] transition hover:border-[#064725] hover:bg-[#FFF8EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725]/40"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
