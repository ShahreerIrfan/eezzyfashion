"use client";

import { useSyncExternalStore } from "react";
import { STOREFRONT_BULK_CONFIG, StorefrontSareeProduct } from "@/lib/storefront";

export interface StorefrontCartItem {
  productId: string;
  name: string;
  sku: string;
  size: string | null;
  defaultPrice: number;
  stockQuantity: number;
  imageUrl: string | null;
  quantity: number;
}

const CART_STORAGE_KEY = "eezzyfashion_bulk_cart";
const CART_CHANGE_EVENT = "eezzyfashion-cart-change";
const EMPTY_CART: StorefrontCartItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: StorefrontCartItem[] = EMPTY_CART;

function subscribeCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_CHANGE_EVENT, callback);
  };
}

function getClientCart(): StorefrontCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_CART;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCart(): StorefrontCartItem[] {
  return EMPTY_CART;
}

function writeCart(items: StorefrontCartItem[]) {
  try {
    const serialized = JSON.stringify(items);
    cachedRaw = serialized;
    cachedParsed = items;
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function addItemToCart(product: StorefrontSareeProduct, quantity: number) {
  const minQty = STOREFRONT_BULK_CONFIG.minQuantity;
  const maxQty = product.stockQuantity > 0 ? product.stockQuantity : undefined;
  const safeQty = Math.max(minQty, Math.floor(quantity));

  const current = getClientCart();
  const existing = current.find((c) => c.productId === product.id);
  if (existing) {
    let merged = existing.quantity + safeQty;
    if (maxQty !== undefined && merged > maxQty) merged = maxQty;
    writeCart(
      current.map((c) =>
        c.productId === product.id
          ? {
              ...c,
              name: product.name,
              defaultPrice: product.defaultPrice,
              stockQuantity: product.stockQuantity,
              imageUrl: product.imageUrl,
              quantity: merged,
            }
          : c
      )
    );
    return;
  }

  const finalQty = maxQty !== undefined ? Math.min(safeQty, maxQty) : safeQty;
  writeCart([
    ...current,
    {
      productId: product.id,
      name: product.name,
      sku: product.sku,
      size: product.size,
      defaultPrice: product.defaultPrice,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl,
      quantity: finalQty,
    },
  ]);
}

export function updateCartItemQuantity(productId: string, nextQty: number) {
  const minQty = STOREFRONT_BULK_CONFIG.minQuantity;
  const current = getClientCart();
  writeCart(
    current.map((item) => {
      if (item.productId !== productId) return item;
      const maxQty = item.stockQuantity > 0 ? item.stockQuantity : undefined;
      let clamped = Math.max(minQty, Math.floor(nextQty));
      if (maxQty !== undefined && clamped > maxQty) clamped = maxQty;
      return { ...item, quantity: clamped };
    })
  );
}

export function removeCartItem(productId: string) {
  const current = getClientCart();
  writeCart(current.filter((item) => item.productId !== productId));
}

export function clearStorefrontCart() {
  writeCart([]);
}

export function useStorefrontCart() {
  const items = useSyncExternalStore(subscribeCart, getClientCart, getServerCart);
  const totalProducts = items.length;
  const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, totalProducts, totalPieces };
}
