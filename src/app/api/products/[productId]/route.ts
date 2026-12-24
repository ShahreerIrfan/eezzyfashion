import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const updateProductSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  sku: z.string().trim().min(1).max(60).optional(),
  categoryId: z.string().nullable().optional(),
  defaultPrice: z.number().min(0).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  const { productId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const product = await prisma.product.update({
    where: { id: productId },
    data: parsed.data,
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  await logActivity({
    userId: authRes.user.id,
    action: "PRODUCT_UPDATED",
    entityType: "Product",
    entityId: product.id,
    details: parsed.data,
  });

  return NextResponse.json({
    product: { ...product, defaultPrice: Number(product.defaultPrice) },
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  const { productId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: false, deletedAt: new Date() },
  });

  await logActivity({
    userId: authRes.user.id,
    action: "PRODUCT_ARCHIVED",
    entityType: "Product",
    entityId: productId,
  });

  return NextResponse.json({ success: true });
}
