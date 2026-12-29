import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateOrderTotals } from "@/lib/calculations";
import { STOREFRONT_BULK_CONFIG } from "@/lib/storefront";

const bulkInquirySchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(
      STOREFRONT_BULK_CONFIG.minQuantity,
      `Minimum bulk order quantity is ${STOREFRONT_BULK_CONFIG.minQuantity} pcs`
    ),
  customerName: z.string().trim().min(1, "Customer name is required").max(150),
  phoneNumber: z.string().trim().min(6, "Valid phone number is required").max(40),
  deliveryAddress: z.string().trim().min(3, "Delivery address is required").max(500),
  notes: z.string().trim().max(1000).nullable().optional(),
});

// Lightweight IP rate limiter for public bulk inquiries
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many inquiry requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = bulkInquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: firstErr || "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { productId, quantity, customerName, phoneNumber, deliveryAddress, notes } =
    parsed.data;

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      deletedAt: null,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      sku: true,
      defaultPrice: true,
      stockQuantity: true,
    },
  });

  if (!product) {
    return NextResponse.json(
      { error: "Selected saree is no longer available." },
      { status: 404 }
    );
  }

  if (product.stockQuantity > 0 && quantity > product.stockQuantity) {
    return NextResponse.json(
      {
        error: `Only ${product.stockQuantity} pcs are currently available in stock.`,
      },
      { status: 400 }
    );
  }

  // Route bulk saree inquiries to the Sharee Orders sheet (fallback to Wholesale Orders or first active sheet)
  const targetSheet =
    (await prisma.sheet.findFirst({
      where: { slug: "sharee-orders", deletedAt: null, isArchived: false },
      select: { id: true, name: true },
    })) ??
    (await prisma.sheet.findFirst({
      where: { slug: "wholesale-orders", deletedAt: null, isArchived: false },
      select: { id: true, name: true },
    })) ??
    (await prisma.sheet.findFirst({
      where: { deletedAt: null, isArchived: false },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true },
    }));

  if (!targetSheet) {
    return NextResponse.json(
      { error: "Order sheet is not configured yet." },
      { status: 500 }
    );
  }

  const session = await auth();
  const unitPrice = Number(product.defaultPrice);
  const totals = calculateOrderTotals([{ productId: product.id, quantity, unitPrice }], 0, 0);

  const noteParts = ["[Bulk Inquiry — Storefront]"];
  if (unitPrice <= 0) {
    noteParts.push("Pricing: On request");
  }
  if (notes) {
    noteParts.push(notes);
  }

  const order = await prisma.$transaction(async (tx) => {
    const count = await tx.order.count({ where: { sheetId: targetSheet.id } });
    const orderNumber = `ORD-${String(count + 1001).padStart(4, "0")}-${Date.now()
      .toString(36)
      .slice(-3)
      .toUpperCase()}`;

    const created = await tx.order.create({
      data: {
        orderNumber,
        sheetId: targetSheet.id,
        orderDate: new Date(),
        customerName,
        phoneNumber,
        deliveryAddress,
        notes: noteParts.join(" | "),
        status: OrderStatus.PENDING,
        subtotal: totals.subtotal,
        discount: 0,
        deliveryCharge: 0,
        advancedPayment: 0,
        commissionAmount: 0,
        grandTotal: totals.grandTotal,
        createdById: session?.user?.id ?? null,
        items: {
          create: [
            {
              productId: product.id,
              productName: product.name,
              productSku: product.sku,
              quantity,
              unitPrice,
              subtotal: totals.subtotal,
            },
          ],
        },
      },
      select: {
        id: true,
        orderNumber: true,
        grandTotal: true,
      },
    });

    await tx.activityLog.create({
      data: {
        sheetId: targetSheet.id,
        action: "BULK_INQUIRY_CREATED",
        entityType: "Order",
        entityId: created.id,
        details: {
          orderNumber: created.orderNumber,
          source: "storefront",
          productSku: product.sku,
          quantity,
        },
      },
    });

    return created;
  });

  return NextResponse.json(
    {
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        quantity,
        estimatedTotal: Number(order.grandTotal),
      },
    },
    { status: 201 }
  );
}
