import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSheetAccess } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string; orderId: string }> }
) {
  const { sheetId, orderId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const source = await prisma.order.findFirst({
    where: { id: orderId, sheetId, deletedAt: null },
    include: { items: true, customValues: true },
  });

  if (!source) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const duplicated = await prisma.$transaction(async (tx) => {
    const count = await tx.order.count({ where: { sheetId } });
    const orderNumber = `ORD-${String(count + 1001).padStart(4, "0")}-${Date.now()
      .toString(36)
      .slice(-3)
      .toUpperCase()}`;

    const created = await tx.order.create({
      data: {
        orderNumber,
        sheetId,
        orderDate: new Date(),
        customerName: source.customerName,
        contactPerson: source.contactPerson,
        phoneNumber: source.phoneNumber,
        deliveryAddress: source.deliveryAddress,
        notes: source.notes,
        feedback: null,
        status: OrderStatus.PENDING,
        subtotal: source.subtotal,
        discount: source.discount,
        deliveryCharge: source.deliveryCharge,
        advancedPayment: source.advancedPayment,
        grandTotal: source.grandTotal,
        createdById: authRes.user.id,
        updatedById: authRes.user.id,
        items: {
          create: source.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            productSku: item.productSku,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
        },
      },
      include: { items: true },
    });

    if (source.customValues.length > 0) {
      await tx.orderCustomFieldValue.createMany({
        data: source.customValues.map((cv) => ({
          orderId: created.id,
          attributeId: cv.attributeId,
          value: cv.value as object,
        })),
      });
    }

    return created;
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    orderId: duplicated.id,
    action: "ORDER_DUPLICATED",
    entityType: "Order",
    entityId: duplicated.id,
    details: { sourceOrderId: source.id, orderNumber: duplicated.orderNumber },
  });

  return NextResponse.json({ order: duplicated }, { status: 201 });
}
