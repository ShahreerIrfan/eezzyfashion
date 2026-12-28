import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STOREFRONT_BULK_CONFIG } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const search = sp.get("search")?.trim() || "";
    const sort = sp.get("sort") || "newest";
    const fabric = sp.get("fabric")?.trim() || "";
    const color = sp.get("color")?.trim() || "";
    const size = sp.get("size")?.trim() || "";
    const offset = Math.max(0, parseInt(sp.get("offset") || "0", 10) || 0);
    const limit = Math.min(
      48,
      Math.max(1, parseInt(sp.get("limit") || String(STOREFRONT_BULK_CONFIG.initialLimit), 10) || 8)
    );

    const baseCategoryWhere: Prisma.ProductWhereInput = {
      deletedAt: null,
      isActive: true,
      category: {
        is: {
          slug: "sharee",
        },
      },
    };

    const where: Prisma.ProductWhereInput = {
      ...baseCategoryWhere,
      ...(fabric ? { fabric: { equals: fabric, mode: "insensitive" } } : {}),
      ...(color ? { color: { equals: color, mode: "insensitive" } } : {}),
      ...(size ? { size: { equals: size, mode: "insensitive" } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
              { fabric: { contains: search, mode: "insensitive" } },
              { color: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { createdAt: "desc" },
      { sku: "desc" },
    ];
    if (sort === "name-asc") orderBy = [{ name: "asc" }];
    if (sort === "name-desc") orderBy = [{ name: "desc" }];
    if (sort === "price-asc") orderBy = [{ defaultPrice: "asc" }, { name: "asc" }];
    if (sort === "price-desc") orderBy = [{ defaultPrice: "desc" }, { name: "asc" }];

    const [products, total, attributeRows] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: offset,
        take: limit,
        select: {
          id: true,
          name: true,
          sku: true,
          size: true,
          fabric: true,
          color: true,
          pattern: true,
          defaultPrice: true,
          stockQuantity: true,
          imageUrl: true,
        },
      }),
      prisma.product.count({ where }),
      prisma.product.findMany({
        where: baseCategoryWhere,
        select: { fabric: true, color: true, size: true },
      }),
    ]);

    const fabrics = Array.from(
      new Set(attributeRows.map((r) => r.fabric?.trim()).filter((v): v is string => Boolean(v)))
    ).sort();
    const colors = Array.from(
      new Set(attributeRows.map((r) => r.color?.trim()).filter((v): v is string => Boolean(v)))
    ).sort();
    const sizes = Array.from(
      new Set(attributeRows.map((r) => r.size?.trim()).filter((v): v is string => Boolean(v)))
    ).sort();

    return NextResponse.json(
      {
        products: products.map((p) => ({
          ...p,
          defaultPrice: Number(p.defaultPrice),
        })),
        total,
        hasMore: offset + products.length < total,
        filters: { fabrics, colors, sizes },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    console.error("Failed to fetch storefront sarees:", err);
    return NextResponse.json(
      { error: "Unable to load wholesale saree collection." },
      { status: 500 }
    );
  }
}
