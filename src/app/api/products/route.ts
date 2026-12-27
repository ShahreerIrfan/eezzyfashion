import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(150),
  sku: z.string().trim().min(1, "SKU is required").max(60),
  categoryId: z.string().nullable().optional(),
  defaultPrice: z.number().min(0, "Price cannot be negative"),
  compareAtPrice: z.number().min(0).nullable().optional(),
  costPrice: z.number().min(0).nullable().optional(),
  stockQuantity: z.number().int().min(0).default(0),
  brand: z.string().trim().max(80).nullable().optional(),
  fabric: z.string().trim().max(80).nullable().optional(),
  color: z.string().trim().max(80).nullable().optional(),
  size: z.string().trim().max(80).nullable().optional(),
  pattern: z.string().trim().max(80).nullable().optional(),
  occasion: z.string().trim().max(80).nullable().optional(),
  tags: z.string().trim().max(250).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  description: z.string().trim().max(10000).nullable().optional(),
  isActive: z.boolean().default(true),
});

function serializeProduct<
  T extends {
    defaultPrice: unknown;
    compareAtPrice: unknown;
    costPrice: unknown;
  },
>(p: T) {
  return {
    ...p,
    defaultPrice: Number(p.defaultPrice),
    compareAtPrice: p.compareAtPrice !== null && p.compareAtPrice !== undefined ? Number(p.compareAtPrice) : null,
    costPrice: p.costPrice !== null && p.costPrice !== undefined ? Number(p.costPrice) : null,
  };
}

export async function GET(req: NextRequest) {
  const authRes = await requireAuth();
  if (authRes.error) return authRes.error;

  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const categoryId = sp.get("categoryId") || "";
  const status = sp.get("status") || "all"; // all | active | inactive
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "20", 10) || 20));
  const skip = (page - 1) * limit;

  const where = {
    deletedAt: null,
    ...(status === "active" ? { isActive: true } : status === "inactive" ? { isActive: false } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { sku: { contains: search, mode: "insensitive" as const } },
            { brand: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
    prisma.productCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({
    products: products.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    categories,
  });
}

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existingSku = await prisma.product.findUnique({
    where: { sku: parsed.data.sku },
  });
  if (existingSku) {
    return NextResponse.json(
      { error: "A product with this SKU already exists" },
      { status: 409 }
    );
  }

  const product = await prisma.product.create({
    data: {
      name: parsed.data.name,
      sku: parsed.data.sku,
      categoryId: parsed.data.categoryId || null,
      defaultPrice: parsed.data.defaultPrice,
      compareAtPrice: parsed.data.compareAtPrice ?? null,
      costPrice: parsed.data.costPrice ?? null,
      stockQuantity: parsed.data.stockQuantity,
      brand: parsed.data.brand || null,
      fabric: parsed.data.fabric || null,
      color: parsed.data.color || null,
      size: parsed.data.size || null,
      pattern: parsed.data.pattern || null,
      occasion: parsed.data.occasion || null,
      tags: parsed.data.tags || null,
      imageUrl: parsed.data.imageUrl || null,
      description: parsed.data.description || null,
      isActive: parsed.data.isActive,
    },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  await logActivity({
    userId: authRes.user.id,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: product.id,
    details: { name: product.name, sku: product.sku },
  });

  return NextResponse.json(
    { product: serializeProduct(product) },
    { status: 201 }
  );
}
