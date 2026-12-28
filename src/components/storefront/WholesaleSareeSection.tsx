"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Package, Search, SlidersHorizontal, X } from "lucide-react";
import {
  SAREE_SECTION_COPY,
  STOREFRONT_BULK_CONFIG,
  SareeFilterOptions,
  StorefrontSareeProduct,
} from "@/lib/storefront";
import { StorefrontLang } from "./storefront-content";
import { SareeProductCard } from "./SareeProductCard";
import { BulkInquiryModal } from "./BulkInquiryModal";

interface WholesaleSareeSectionProps {
  lang: StorefrontLang;
  initialProducts: StorefrontSareeProduct[];
  initialHasMore: boolean;
  initialFilters: SareeFilterOptions;
  initialLoadError?: boolean;
}

type SortValue = "newest" | "name-asc" | "name-desc" | "price-asc" | "price-desc";

export function WholesaleSareeSection({
  lang,
  initialProducts,
  initialHasMore,
  initialFilters,
  initialLoadError = false,
}: WholesaleSareeSectionProps) {
  const copy = SAREE_SECTION_COPY[lang];

  const [products, setProducts] = useState<StorefrontSareeProduct[]>(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [filterOptions, setFilterOptions] = useState<SareeFilterOptions>(initialFilters);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(initialLoadError);

  // Search & filters
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortValue>("newest");
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  // Selected quantities preserved across language switches & pagination
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Bulk inquiry modal
  const [inquiryProduct, setInquiryProduct] = useState<StorefrontSareeProduct | null>(null);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!filterMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filterMenuOpen]);

  const fetchSarees = useCallback(
    async (
      offset: number,
      append: boolean,
      overrides?: {
        search?: string;
        sort?: SortValue;
        fabric?: string;
        color?: string;
        size?: string;
      }
    ) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(false);

      const qSearch = overrides?.search !== undefined ? overrides.search : debouncedSearch;
      const qSort = overrides?.sort !== undefined ? overrides.sort : sort;
      const qFabric = overrides?.fabric !== undefined ? overrides.fabric : fabric;
      const qColor = overrides?.color !== undefined ? overrides.color : color;
      const qSize = overrides?.size !== undefined ? overrides.size : size;

      try {
        const params = new URLSearchParams({
          offset: String(offset),
          limit: String(
            append
              ? STOREFRONT_BULK_CONFIG.loadMoreLimit
              : STOREFRONT_BULK_CONFIG.initialLimit
          ),
          sort: qSort,
        });
        if (qSearch) params.set("search", qSearch);
        if (qFabric) params.set("fabric", qFabric);
        if (qColor) params.set("color", qColor);
        if (qSize) params.set("size", qSize);

        const res = await fetch(`/api/storefront/sarees?${params.toString()}`);
        if (!res.ok) {
          setError(true);
          return;
        }
        const data = await res.json();
        const nextProducts: StorefrontSareeProduct[] = data.products || [];
        setProducts((prev) => (append ? [...prev, ...nextProducts] : nextProducts));
        setHasMore(Boolean(data.hasMore));
        if (data.filters) {
          setFilterOptions(data.filters);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedSearch, sort, fabric, color, size]
  );

  function handleSearchChange(nextVal: string) {
    setSearchInput(nextVal);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      const trimmed = nextVal.trim();
      setDebouncedSearch(trimmed);
      void fetchSarees(0, false, { search: trimmed });
    }, 280);
  }

  function handleQuantityChange(productId: string, nextQty: number) {
    setQuantities((prev) => ({ ...prev, [productId]: nextQty }));
  }

  function getQuantity(productId: string): number {
    return quantities[productId] ?? STOREFRONT_BULK_CONFIG.defaultQuantity;
  }

  function handleResetFilters() {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    setSearchInput("");
    setDebouncedSearch("");
    setSort("newest");
    setFabric("");
    setColor("");
    setSize("");
    setFilterMenuOpen(false);
    void fetchSarees(0, false, {
      search: "",
      sort: "newest",
      fabric: "",
      color: "",
      size: "",
    });
  }

  const activeFilterCount =
    (sort !== "newest" ? 1 : 0) + (fabric ? 1 : 0) + (color ? 1 : 0) + (size ? 1 : 0);

  return (
    <section
      id="saree"
      aria-labelledby="wholesale-saree-heading"
      className="w-full scroll-mt-[74px] border-t border-[#EFE5D6] bg-[#FFF8EF] py-12 sm:py-16 lg:scroll-mt-[90px] lg:py-20"
    >
      <div
        id="collection"
        className="mx-auto w-full max-w-[1460px] scroll-mt-[74px] px-4 sm:px-6 lg:scroll-mt-[90px] lg:px-10"
      >
        {/* Section Header + Search & Filter Toolbar */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="wholesale-saree-heading"
              className={`font-bold text-[#064725] ${
                lang === "bn"
                  ? "font-bengali text-[clamp(26px,2.8vw,40px)] leading-[1.2]"
                  : "font-serif text-[clamp(28px,3.1vw,44px)] leading-[1.12] tracking-[-0.02em]"
              }`}
            >
              {copy.heading}
            </h2>
            <p className="mt-1.5 text-[clamp(14px,1.05vw,17px)] text-[#303640]">
              {copy.subtitle}
            </p>
          </div>

          {/* Search & Sort/Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="h-11 w-full rounded-[10px] border border-[#D8D0C3] bg-white pl-10 pr-8 text-sm text-[#101624] placeholder:text-[#788292] outline-none transition focus:border-[#064725] focus:ring-2 focus:ring-[#064725]/15"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#64748B] hover:text-[#101624]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterMenuOpen((v) => !v)}
                aria-expanded={filterMenuOpen}
                aria-haspopup="true"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#D8D0C3] bg-white px-4 text-sm font-semibold text-[#064725] transition hover:border-[#064725]/60 hover:bg-[#FAF4EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725]/30"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{copy.sortAndFilter}</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#064725] px-1.5 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {filterMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setFilterMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-[#E6DDD0] bg-white p-4 shadow-[0_18px_40px_-10px_rgba(16,22,36,0.18)]">
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="saree-sort"
                          className="mb-1 block text-xs font-semibold text-[#303640]"
                        >
                          {copy.sortLabel}
                        </label>
                        <select
                          id="saree-sort"
                          value={sort}
                          onChange={(e) => {
                            const next = e.target.value as SortValue;
                            setSort(next);
                            void fetchSarees(0, false, { sort: next });
                          }}
                          className="h-9 w-full rounded-lg border border-[#D8D0C3] bg-white px-2.5 text-xs font-medium text-[#101624] outline-none focus:border-[#064725]"
                        >
                          <option value="newest">{copy.sortOptions.newest}</option>
                          <option value="name-asc">{copy.sortOptions.nameAsc}</option>
                          <option value="name-desc">{copy.sortOptions.nameDesc}</option>
                          <option value="price-asc">{copy.sortOptions.priceAsc}</option>
                          <option value="price-desc">{copy.sortOptions.priceDesc}</option>
                        </select>
                      </div>

                      {filterOptions.fabrics.length > 0 && (
                        <div>
                          <label
                            htmlFor="saree-fabric"
                            className="mb-1 block text-xs font-semibold text-[#303640]"
                          >
                            {copy.fabricLabel}
                          </label>
                          <select
                            id="saree-fabric"
                            value={fabric}
                            onChange={(e) => {
                              const next = e.target.value;
                              setFabric(next);
                              void fetchSarees(0, false, { fabric: next });
                            }}
                            className="h-9 w-full rounded-lg border border-[#D8D0C3] bg-white px-2.5 text-xs font-medium text-[#101624] outline-none focus:border-[#064725]"
                          >
                            <option value="">{copy.allOption}</option>
                            {filterOptions.fabrics.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {filterOptions.colors.length > 0 && (
                        <div>
                          <label
                            htmlFor="saree-color"
                            className="mb-1 block text-xs font-semibold text-[#303640]"
                          >
                            {copy.colorLabel}
                          </label>
                          <select
                            id="saree-color"
                            value={color}
                            onChange={(e) => {
                              const next = e.target.value;
                              setColor(next);
                              void fetchSarees(0, false, { color: next });
                            }}
                            className="h-9 w-full rounded-lg border border-[#D8D0C3] bg-white px-2.5 text-xs font-medium text-[#101624] outline-none focus:border-[#064725]"
                          >
                            <option value="">{copy.allOption}</option>
                            {filterOptions.colors.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {filterOptions.sizes.length > 0 && (
                        <div>
                          <label
                            htmlFor="saree-size"
                            className="mb-1 block text-xs font-semibold text-[#303640]"
                          >
                            {copy.sizeLabel}
                          </label>
                          <select
                            id="saree-size"
                            value={size}
                            onChange={(e) => {
                              const next = e.target.value;
                              setSize(next);
                              void fetchSarees(0, false, { size: next });
                            }}
                            className="h-9 w-full rounded-lg border border-[#D8D0C3] bg-white px-2.5 text-xs font-medium text-[#101624] outline-none focus:border-[#064725]"
                          >
                            <option value="">{copy.allOption}</option>
                            {filterOptions.sizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {activeFilterCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="w-full cursor-pointer rounded-lg border border-[#D8D0C3] py-1.5 text-xs font-semibold text-[#064725] transition hover:bg-[#FFF8EF]"
                        >
                          {copy.resetFilters}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid / States */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-[16px] border border-[#E6DDD0] bg-white p-4"
                >
                  <div className="aspect-[4/3] w-full rounded-[12px] bg-[#F3ECE0]" />
                  <div className="mt-4 h-5 w-2/3 rounded bg-[#EFE7DA]" />
                  <div className="mt-2 h-3.5 w-1/3 rounded bg-[#F3ECE0]" />
                  <div className="mt-4 h-10 w-full rounded-full bg-[#F3ECE0]" />
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <div className="h-8 rounded-[7px] bg-[#F3ECE0]" />
                    <div className="h-8 rounded-[7px] bg-[#F3ECE0]" />
                    <div className="h-8 rounded-[7px] bg-[#F3ECE0]" />
                  </div>
                  <div className="mt-3 h-11 w-full rounded-[10px] bg-[#E6DDD0]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[16px] border border-[#E6DDD0] bg-white px-6 py-14 text-center">
              <p className="font-serif text-lg font-bold text-[#064725]">{copy.errorTitle}</p>
              <button
                type="button"
                onClick={() => void fetchSarees(0, false)}
                className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#064725] px-5 text-sm font-semibold text-white transition hover:bg-[#04361c]"
              >
                {copy.retry}
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-[16px] border border-[#E6DDD0] bg-white px-6 py-14 text-center">
              <Package className="mx-auto h-10 w-10 text-[#8B949E]" strokeWidth={1.5} />
              <h3 className="mt-3 font-serif text-lg font-bold text-[#064725]">
                {copy.emptyTitle}
              </h3>
              <p className="mt-1 text-sm text-[#505B6B]">{copy.emptySubtitle}</p>
              {(debouncedSearch || activeFilterCount > 0) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#064725]/60 bg-white px-5 text-sm font-semibold text-[#064725] transition hover:bg-[#FFF8EF]"
                >
                  {copy.clearSearch}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <SareeProductCard
                    key={product.id}
                    product={product}
                    quantity={getQuantity(product.id)}
                    onQuantityChange={handleQuantityChange}
                    onRequestQuote={(p) => setInquiryProduct(p)}
                    copy={copy}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => void fetchSarees(products.length, true)}
                    className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[10px] border border-[#064725]/60 bg-white px-7 text-sm font-semibold text-[#064725] transition hover:bg-[#064725] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064725]/40 disabled:opacity-60"
                  >
                    {loadingMore ? copy.loadingMore : copy.viewMoreSarees}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bulk Inquiry Modal */}
      <BulkInquiryModal
        key={inquiryProduct?.id || "closed"}
        open={Boolean(inquiryProduct)}
        product={inquiryProduct}
        quantity={inquiryProduct ? getQuantity(inquiryProduct.id) : STOREFRONT_BULK_CONFIG.defaultQuantity}
        copy={copy.modal}
        pcsUnit={copy.pcsUnit}
        priceOnRequest={copy.priceOnRequest}
        onClose={() => setInquiryProduct(null)}
      />
    </section>
  );
}
