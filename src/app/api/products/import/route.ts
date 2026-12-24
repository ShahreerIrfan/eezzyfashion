import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const importProductSchema = z.object({
  name: z.string().trim().min(1),
  sku: z.string().trim().min(1),
  category: z.string().trim().optional(),
  defaultPrice: z.number().min(0),
  description: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = z.array(importProductSchema).safeParse(body?.rows);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product import rows", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  let importedCount = 0;
  const errors: Array<{ row: number; error: string }> = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    try {
      let categoryId: string | null = null;
      if (row.category) {
        const slug = row.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const cat = await prisma.productCategory.upsert({
          where: { slug },
          update: {},
          create: { name: row.category, slug },
        });
        categoryId = cat.id;
      }

      await prisma.product.upsert({
        where: { sku: row.sku },
        update: {
          name: row.name,
          categoryId,
          defaultPrice: row.defaultPrice,
          description: row.description || null,
          isActive: true,
          deletedAt: null,
        },
        create: {
          name: row.name,
          sku: row.sku,
          categoryId,
          defaultPrice: row.defaultPrice,
          description: row.description || null,
          isActive: true,
        },
      });
      importedCount += 1;
    } catch (err) {
      errors.push({
        row: i + 1,
        error: err instanceof Error ? err.message : "Failed to import product",
      });
    }
  }

  await logActivity({
    userId: authRes.user.id,
    action: "PRODUCTS_IMPORTED",
    entityType: "Product",
    details: { importedCount, errorCount: errors.length },
  });

  return NextResponse.json({ importedCount, errors });
}
