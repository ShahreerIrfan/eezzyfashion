import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSheetAccess } from "@/lib/rbac";
import { calculateOrderTotals } from "@/lib/calculations";
import { logActivity } from "@/lib/activity";

const importOrderRowSchema = z.object({
  orderDate: z.string().optional(),
  customerName: z.string().trim().min(1),
  phoneNumber: z.string().trim().min(1),
  deliveryAddress: z.string().trim().min(1),
  notes: z.string().optional(),
  feedback: z.string().optional(),
  status: z.enum(["PENDING", "CONFIRMED"]).default("PENDING"),
  discount: z.number().min(0).default(0),
  deliveryCharge: z.number().min(0).default(0),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1),
        quantity: z.number().int().positive(),
        unitPrice: z.number().min(0).optional(),
      })
    )
    .min(1),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const rows = z.array(importOrderRowSchema).safeParse(body?.rows);
  if (!rows.success) {
    return NextResponse.json(
      { error: "Invalid import payload", details: rows.error.flatten() },
      { status: 400 }
    );
  }

  const allProducts = await prisma.product.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, sku: true, defaultPrice: true },
  });
  const skuMap = new Map(allProducts.map((p) => [p.sku.toLowerCase(), p]));

  const createdIds: string[] = [];
  const errors: Array<{ row: number; error: string }> = [];

  for (let i = 0; i < rows.data.length; i++) {
    const row = rows.data[i];
    try {
      const resolvedItems = row.items.map((item) => {
        const prod = skuMap.get(item.sku.toLowerCase());
        if (!prod) {
          throw new Error(`Product SKU "${item.sku}" not found`);
        }
        return {
          productId: prod.id,
          productName: prod.name,
          productSku: prod.sku,
          quantity: item.quantity,
          unitPrice: item.unitPrice ?? Number(prod.defaultPrice),
        };
      });

      const totals = calculateOrderTotals(
        resolvedItems.map((ri) => ({
          productId: ri.productId,
          quantity: ri.quantity,
          unitPrice: ri.unitPrice,
        })),
        row.discount,
        row.deliveryCharge
      );

      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${i + 1}`;
      const created = await prisma.order.create({
        data: {
          orderNumber,
          sheetId,
          orderDate: row.orderDate ? new Date(row.orderDate) : new Date(),
          customerName: row.customerName,
          phoneNumber: row.phoneNumber,
          deliveryAddress: row.deliveryAddress,
          notes: row.notes || null,
          feedback: row.feedback || null,
          status: row.status === "CONFIRMED" ? OrderStatus.CONFIRMED : OrderStatus.PENDING,
          subtotal: totals.subtotal,
          discount: totals.discount,
          deliveryCharge: totals.deliveryCharge,
          grandTotal: totals.grandTotal,
          createdById: authRes.user.id,
          updatedById: authRes.user.id,
          items: {
            create: totals.items.map((ti) => {
              const meta = resolvedItems.find((r) => r.productId === ti.productId)!;
              return {
                productId: ti.productId,
                productName: meta.productName,
                productSku: meta.productSku,
                quantity: ti.quantity,
                unitPrice: ti.unitPrice,
                subtotal: ti.subtotal,
              };
            }),
          },
        },
      });
      createdIds.push(created.id);
    } catch (err) {
      errors.push({
        row: i + 1,
        error: err instanceof Error ? err.message : "Failed to import row",
      });
    }
  }

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    action: "ORDERS_IMPORTED",
    entityType: "Order",
    details: { importedCount: createdIds.length, errorCount: errors.length },
  });

  return NextResponse.json({
    importedCount: createdIds.length,
    errors,
  });
}
