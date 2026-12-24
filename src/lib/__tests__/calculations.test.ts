import { describe, it, expect } from "vitest";
import { calculateOrderTotals, formatBDT } from "../calculations";

describe("calculateOrderTotals", () => {
  it("calculates subtotal, grand total, and total quantity accurately", () => {
    const result = calculateOrderTotals(
      [
        { productId: "p1", quantity: 5, unitPrice: 1200 },
        { productId: "p2", quantity: 3, unitPrice: 850 },
      ],
      150,
      100
    );

    expect(result.totalQuantity).toBe(8);
    expect(result.subtotal).toBe(8550);
    expect(result.grandTotal).toBe(8500);
  });

  it("rejects duplicate products in a single order", () => {
    expect(() =>
      calculateOrderTotals(
        [
          { productId: "p1", quantity: 1, unitPrice: 500 },
          { productId: "p1", quantity: 2, unitPrice: 500 },
        ],
        0,
        0
      )
    ).toThrow("Duplicate product entries");
  });

  it("rejects negative unit prices and non-positive quantities", () => {
    expect(() =>
      calculateOrderTotals([{ productId: "p1", quantity: 0, unitPrice: 100 }], 0, 0)
    ).toThrow("Quantity must be a positive integer");

    expect(() =>
      calculateOrderTotals([{ productId: "p1", quantity: 1, unitPrice: -10 }], 0, 0)
    ).toThrow("Unit price cannot be negative");
  });

  it("formats BDT currency", () => {
    expect(formatBDT(1500)).toContain("৳");
  });
});
