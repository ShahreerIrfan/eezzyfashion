import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  AddProductClient,
  ProductFormInitialData,
} from "@/components/AddProductClient";

export const dynamic = "force-dynamic";

export default async function EditProductQueryPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/products");
  }

  const { id } = await searchParams;
  if (!id) {
    redirect("/products");
  }

  const [product, categories] = await Promise.all([
    prisma.product.findFirst({
      where: { id, deletedAt: null },
    }),
    prisma.productCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) {
    redirect("/products");
  }

  const initialProduct: ProductFormInitialData = {
    id: product.id,
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId,
    defaultPrice: Number(product.defaultPrice),
    compareAtPrice:
      product.compareAtPrice !== null ? Number(product.compareAtPrice) : null,
    costPrice: product.costPrice !== null ? Number(product.costPrice) : null,
    stockQuantity: product.stockQuantity,
    fabric: product.fabric,
    color: product.color,
    size: product.size,
    pattern: product.pattern,
    tags: product.tags,
    imageUrl: product.imageUrl,
    description: product.description,
    isActive: product.isActive,
  };

  return (
    <AddProductClient
      user={session.user}
      categories={categories}
      initialProduct={initialProduct}
    />
  );
}
