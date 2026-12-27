import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSheetAccess } from "@/lib/rbac";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const sp = req.nextUrl.searchParams;
  const dateFrom = sp.get("dateFrom") || "";
  const dateTo = sp.get("dateTo") || "";
  const productId = sp.get("productId") || "";

  const orderWhere: Prisma.OrderWhereInput = {
    sheetId,
    deletedAt: null,
    isArchived: false,
    ...(authRes.user.role !== "ADMIN" ? { createdById: authRes.user.id } : {}),
    ...(productId ? { items: { some: { productId } } } : {}),
    ...(dateFrom || dateTo
      ? {
          orderDate: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };

  const orders = await prisma.order.findMany({
    where: orderWhere,
    select: {
      id: true,
      orderDate: true,
      status: true,
      grandTotal: true,
      items: {
        select: {
          productId: true,
          productName: true,
          productSku: true,
          quantity: true,
          subtotal: true,
        },
      },
    },
    orderBy: { orderDate: "asc" },
  });

  const totalOrders = orders.length;
  const confirmedOrders = orders.filter((o) => o.status === OrderStatus.CONFIRMED).length;
  const pendingOrders = totalOrders - confirmedOrders;
  const confirmationRate = totalOrders > 0 ? Math.round((confirmedOrders / totalOrders) * 100) : 0;

  let confirmedValue = 0;
  let totalQuantity = 0;

  const productMap = new Map<
    string,
    { productId: string; name: string; sku: string; quantity: number; revenue: number; orders: number }
  >();
  const dailyMap = new Map<string, { date: string; orders: number; confirmed: number; revenue: number }>();

  for (const order of orders) {
    const val = Number(order.grandTotal);
    if (order.status === OrderStatus.CONFIRMED) {
      confirmedValue += val;
    }

    const dayKey = order.orderDate.toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(dayKey) || { date: dayKey, orders: 0, confirmed: 0, revenue: 0 };
    dayEntry.orders += 1;
    if (order.status === OrderStatus.CONFIRMED) {
      dayEntry.confirmed += 1;
      dayEntry.revenue += val;
    }
    dailyMap.set(dayKey, dayEntry);

    for (const item of order.items) {
      totalQuantity += item.quantity;
      const pEntry = productMap.get(item.productId) || {
        productId: item.productId,
        name: item.productName,
        sku: item.productSku,
        quantity: 0,
        revenue: 0,
        orders: 0,
      };
      pEntry.quantity += item.quantity;
      pEntry.revenue += Number(item.subtotal);
      pEntry.orders += 1;
      productMap.set(item.productId, pEntry);
    }
  }

  const productMix = Array.from(productMap.values()).sort((a, b) => b.quantity - a.quantity);
  const dailyTrends = Array.from(dailyMap.values());

  return NextResponse.json({
    summary: {
      totalOrders,
      confirmedOrders,
      pendingOrders,
      confirmedValue,
      totalQuantity,
      confirmationRate,
    },
    productMix,
    dailyTrends,
  });
}
