import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";

export async function GET() {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const sheets = await prisma.sheet.findMany({
    where: { deletedAt: null, isArchived: false },
    orderBy: { sortOrder: "asc" },
    include: {
      orders: {
        where: { deletedAt: null, isArchived: false },
        select: {
          status: true,
          grandTotal: true,
          items: { select: { quantity: true } },
        },
      },
    },
  });

  let totalOrders = 0;
  let confirmedOrders = 0;
  let confirmedValue = 0;
  let totalQuantity = 0;

  const sheetBreakdown = sheets.map((s) => {
    const sTotal = s.orders.length;
    const sConfirmed = s.orders.filter((o) => o.status === OrderStatus.CONFIRMED).length;
    const sValue = s.orders
      .filter((o) => o.status === OrderStatus.CONFIRMED)
      .reduce((sum, o) => sum + Number(o.grandTotal), 0);
    const sQty = s.orders.reduce(
      (sum, o) => sum + o.items.reduce((q, i) => q + i.quantity, 0),
      0
    );

    totalOrders += sTotal;
    confirmedOrders += sConfirmed;
    confirmedValue += sValue;
    totalQuantity += sQty;

    return {
      sheetId: s.id,
      name: s.name,
      totalOrders: sTotal,
      confirmedOrders: sConfirmed,
      pendingOrders: sTotal - sConfirmed,
      confirmedValue: sValue,
      totalQuantity: sQty,
      confirmationRate: sTotal > 0 ? Math.round((sConfirmed / sTotal) * 100) : 0,
    };
  });

  return NextResponse.json({
    summary: {
      totalOrders,
      confirmedOrders,
      pendingOrders: totalOrders - confirmedOrders,
      confirmedValue,
      totalQuantity,
      confirmationRate: totalOrders > 0 ? Math.round((confirmedOrders / totalOrders) * 100) : 0,
    },
    sheetBreakdown,
  });
}
