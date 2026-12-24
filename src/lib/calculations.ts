export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CalculatedOrderTotals {
  totalQuantity: number;
  items: Array<OrderItemInput & { subtotal: number }>;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  grandTotal: number;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotals(
  items: OrderItemInput[],
  discount: number,
  deliveryCharge: number
): CalculatedOrderTotals {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one product");
  }

  const seenProducts = new Set<string>();
  let totalQuantity = 0;
  let subtotal = 0;

  const calculatedItems = items.map((item) => {
    if (!item.productId) {
      throw new Error("Product ID is required");
    }
    if (seenProducts.has(item.productId)) {
      throw new Error("Duplicate product entries are not allowed in a single order");
    }
    seenProducts.add(item.productId);

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error("Quantity must be a positive integer");
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      throw new Error("Unit price cannot be negative");
    }

    const itemSubtotal = roundMoney(item.quantity * item.unitPrice);
    totalQuantity += item.quantity;
    subtotal = roundMoney(subtotal + itemSubtotal);

    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: roundMoney(item.unitPrice),
      subtotal: itemSubtotal,
    };
  });

  if (!Number.isFinite(discount) || discount < 0) {
    throw new Error("Discount cannot be negative");
  }
  if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
    throw new Error("Delivery charge cannot be negative");
  }

  const safeDiscount = roundMoney(discount);
  const safeDelivery = roundMoney(deliveryCharge);
  const grandTotal = roundMoney(Math.max(0, subtotal - safeDiscount + safeDelivery));

  return {
    totalQuantity,
    items: calculatedItems,
    subtotal,
    discount: safeDiscount,
    deliveryCharge: safeDelivery,
    grandTotal,
  };
}

export function formatBDT(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (!Number.isFinite(num)) return "৳0";
  return `৳${num.toLocaleString("en-BD", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
