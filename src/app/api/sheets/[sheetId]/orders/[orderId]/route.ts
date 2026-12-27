import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSheetAccess } from "@/lib/rbac";
import { calculateOrderTotals } from "@/lib/calculations";
import { logActivity } from "@/lib/activity";

const updateOrderSchema = z.object({
  orderDate: z.string().min(1).optional(),
  customerName: z.string().trim().min(1).max(150).optional(),
  contactPerson: z.string().trim().max(150).nullable().optional(),
  phoneNumber: z.string().trim().min(1).max(40).optional(),
  deliveryAddress: z.string().trim().min(1).max(500).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  feedback: z.string().trim().max(1000).nullable().optional(),
  status: z.nativeEnum(OrderStatus).optional(),
  discount: z.number().min(0).optional(),
  deliveryCharge: z.number().min(0).optional(),
  advancedPayment: z.number().min(0).optional(),
  commissionName: z.string().trim().max(150).nullable().optional(),
  commissionAmount: z.number().min(0).optional(),
  isArchived: z.boolean().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPrice: z.number().min(0),
      })
    )
    .min(1)
    .optional(),
  customValues: z.record(z.string(), z.unknown()).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string; orderId: string }> }
) {
  const { sheetId, orderId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      sheetId,
      deletedAt: null,
      ...(authRes.user.role !== "ADMIN" ? { createdById: authRes.user.id } : {}),
    },
    include: {
      items: true,
      customValues: { include: { attribute: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      updatedBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      ...order,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      deliveryCharge: Number(order.deliveryCharge),
      advancedPayment: Number(order.advancedPayment),
      commissionName: order.commissionName,
      commissionAmount: Number(order.commissionAmount),
      grandTotal: Number(order.grandTotal),
      items: order.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string; orderId: string }> }
) {
  const { sheetId, orderId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const existing = await prisma.order.findFirst({
    where: {
      id: orderId,
      sheetId,
      deletedAt: null,
      ...(authRes.user.role !== "ADMIN" ? { createdById: authRes.user.id } : {}),
    },
    include: { items: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { items, customValues, orderDate, discount, deliveryCharge, ...rest } = parsed.data;

  let totals: ReturnType<typeof calculateOrderTotals> | null = null;
  let productMap = new Map<string, { id: string; name: string; sku: string }>();

  if (items) {
    try {
      totals = calculateOrderTotals(
        items,
        discount ?? Number(existing.discount),
        deliveryCharge ?? Number(existing.deliveryCharge)
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid order items" },
        { status: 400 }
      );
    }

    const productIds = totals.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, deletedAt: null },
      select: { id: true, name: true, sku: true },
    });
    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "One or more products were not found" },
        { status: 400 }
      );
    }
    productMap = new Map(products.map((p) => [p.id, p]));
  } else if (discount !== undefined || deliveryCharge !== undefined) {
    const newDiscount = discount ?? Number(existing.discount);
    const newDelivery = deliveryCharge ?? Number(existing.deliveryCharge);
    const currentSubtotal = Number(existing.subtotal);
    totals = {
      totalQuantity: existing.items.reduce((acc, i) => acc + i.quantity, 0),
      items: [],
      subtotal: currentSubtotal,
      discount: newDiscount,
      deliveryCharge: newDelivery,
      grandTotal: Math.max(0, currentSubtotal - newDiscount + newDelivery),
    };
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (items && totals) {
      await tx.orderItem.deleteMany({ where: { orderId } });
      await tx.orderItem.createMany({
        data: totals.items.map((item) => {
          const prod = productMap.get(item.productId)!;
          return {
            orderId,
            productId: prod.id,
            productName: prod.name,
            productSku: prod.sku,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          };
        }),
      });
    }

    if (customValues) {
      for (const [attributeId, value] of Object.entries(customValues)) {
        await tx.orderCustomFieldValue.upsert({
          where: { orderId_attributeId: { orderId, attributeId } },
          update: { value: value as Prisma.InputJsonValue },
          create: {
            orderId,
            attributeId,
            value: value as Prisma.InputJsonValue,
          },
        });
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        ...rest,
        ...(orderDate ? { orderDate: new Date(orderDate) } : {}),
        ...(totals
          ? {
              subtotal: totals.subtotal,
              discount: totals.discount,
              deliveryCharge: totals.deliveryCharge,
              grandTotal: totals.grandTotal,
            }
          : {}),
        updatedById: authRes.user.id,
      },
      include: { items: true },
    });
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    orderId: updated.id,
    action: "ORDER_UPDATED",
    entityType: "Order",
    entityId: updated.id,
    details: { status: updated.status, grandTotal: Number(updated.grandTotal) },
  });

  return NextResponse.json({
    order: {
      ...updated,
      subtotal: Number(updated.subtotal),
      discount: Number(updated.discount),
      deliveryCharge: Number(updated.deliveryCharge),
      advancedPayment: Number(updated.advancedPayment),
      commissionName: updated.commissionName,
      commissionAmount: Number(updated.commissionAmount),
      grandTotal: Number(updated.grandTotal),
    },
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string; orderId: string }> }
) {
  const { sheetId, orderId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const existing = await prisma.order.findFirst({
    where: { id: orderId, sheetId, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { deletedAt: new Date(), isArchived: true },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    orderId,
    action: "ORDER_DELETED",
    entityType: "Order",
    entityId: orderId,
    details: { orderNumber: existing.orderNumber },
  });

  return NextResponse.json({ success: true });
}
