import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSheetAccess } from "@/lib/rbac";
import { calculateOrderTotals } from "@/lib/calculations";
import { logActivity } from "@/lib/activity";

const createOrderSchema = z.object({
  orderDate: z.string().min(1),
  customerName: z.string().trim().min(1, "Customer name is required").max(150),
  contactPerson: z.string().trim().max(150).nullable().optional(),
  phoneNumber: z.string().trim().min(1, "Phone number is required").max(40),
  deliveryAddress: z.string().trim().min(1, "Delivery address is required").max(500),
  notes: z.string().trim().max(1000).nullable().optional(),
  feedback: z.string().trim().max(1000).nullable().optional(),
  status: z.nativeEnum(OrderStatus).default(OrderStatus.PENDING),
  discount: z.number().min(0).default(0),
  deliveryCharge: z.number().min(0).default(0),
  advancedPayment: z.number().min(0).default(0),
  commissionName: z.string().trim().max(150).nullable().optional(),
  commissionAmount: z.number().min(0).default(0),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPrice: z.number().min(0),
      })
    )
    .min(1, "At least one product is required"),
  customValues: z.record(z.string(), z.unknown()).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const status = sp.get("status") || "ALL"; // ALL | CONFIRMED | PENDING
  const productId = sp.get("productId") || "";
  const dateFrom = sp.get("dateFrom") || "";
  const dateTo = sp.get("dateTo") || "";
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "20", 10) || 20));
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = {
    sheetId,
    deletedAt: null,
    isArchived: false,
    ...(authRes.user.role !== "ADMIN" ? { createdById: authRes.user.id } : {}),
    ...(status === "CONFIRMED" || status === "PENDING" ? { status } : {}),
    ...(productId ? { items: { some: { productId } } } : {}),
    ...(dateFrom || dateTo
      ? {
          orderDate: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
    ...(search
      ? {
          OR: [
            { orderNumber: { contains: search, mode: "insensitive" } },
            { customerName: { contains: search, mode: "insensitive" } },
            { contactPerson: { contains: search, mode: "insensitive" } },
            { phoneNumber: { contains: search, mode: "insensitive" } },
            { deliveryAddress: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: [{ orderDate: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
      include: {
        items: true,
        customValues: {
          include: { attribute: true },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      discount: Number(o.discount),
      deliveryCharge: Number(o.deliveryCharge),
      advancedPayment: Number(o.advancedPayment),
      commissionName: o.commissionName,
      commissionAmount: Number(o.commissionAmount),
      grandTotal: Number(o.grandTotal),
      items: o.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  let totals;
  try {
    totals = calculateOrderTotals(
      parsed.data.items,
      parsed.data.discount,
      parsed.data.deliveryCharge
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid order items" },
      { status: 400 }
    );
  }

  const productIds = totals.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, deletedAt: null, isActive: true },
  });

  if (products.length !== productIds.length) {
    return NextResponse.json(
      { error: "One or more selected products are invalid or inactive" },
      { status: 400 }
    );
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  const order = await prisma.$transaction(async (tx) => {
    const count = await tx.order.count({ where: { sheetId } });
    const orderNumber = `ORD-${String(count + 1001).padStart(4, "0")}-${Date.now()
      .toString(36)
      .slice(-3)
      .toUpperCase()}`;

    const created = await tx.order.create({
      data: {
        orderNumber,
        sheetId,
        orderDate: new Date(parsed.data.orderDate),
        customerName: parsed.data.customerName,
        contactPerson: parsed.data.contactPerson || null,
        phoneNumber: parsed.data.phoneNumber,
        deliveryAddress: parsed.data.deliveryAddress,
        notes: parsed.data.notes || null,
        feedback: parsed.data.feedback || null,
        status: parsed.data.status,
        subtotal: totals.subtotal,
        discount: totals.discount,
        deliveryCharge: totals.deliveryCharge,
        advancedPayment: parsed.data.advancedPayment,
        commissionName: parsed.data.commissionName || null,
        commissionAmount: parsed.data.commissionAmount,
        grandTotal: totals.grandTotal,
        createdById: authRes.user.id,
        updatedById: authRes.user.id,
        items: {
          create: totals.items.map((item) => {
            const prod = productMap.get(item.productId)!;
            return {
              productId: prod.id,
              productName: prod.name,
              productSku: prod.sku,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
            };
          }),
        },
      },
      include: { items: true },
    });

    if (parsed.data.customValues) {
      const entries = Object.entries(parsed.data.customValues).filter(
        ([, val]) => val !== undefined && val !== ""
      );
      if (entries.length > 0) {
        await tx.orderCustomFieldValue.createMany({
          data: entries.map(([attributeId, value]) => ({
            orderId: created.id,
            attributeId,
            value: value as Prisma.InputJsonValue,
          })),
        });
      }
    }

    return created;
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    orderId: order.id,
    action: "ORDER_CREATED",
    entityType: "Order",
    entityId: order.id,
    details: { orderNumber: order.orderNumber, grandTotal: Number(order.grandTotal) },
  });

  return NextResponse.json(
    {
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        deliveryCharge: Number(order.deliveryCharge),
        advancedPayment: Number(order.advancedPayment),
        commissionName: order.commissionName,
        commissionAmount: Number(order.commissionAmount),
        grandTotal: Number(order.grandTotal),
      },
    },
    { status: 201 }
  );
}
