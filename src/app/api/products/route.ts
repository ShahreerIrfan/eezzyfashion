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
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
});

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
    products: products.map((p) => ({
      ...p,
      defaultPrice: Number(p.defaultPrice),
    })),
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
    { product: { ...product, defaultPrice: Number(product.defaultPrice) } },
    { status: 201 }
  );
}
