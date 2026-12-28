import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  SareeDetailClient,
  StorefrontSareeDetail,
} from "@/components/storefront/SareeDetailClient";

export const dynamic = "force-dynamic";

export default async function SareeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);

  const product = await prisma.product.findFirst({
    where: {
      deletedAt: null,
      isActive: true,
      OR: [
        { sku: { equals: decoded, mode: "insensitive" } },
        { id: decoded },
      ],
    },
    select: {
      id: true,
      name: true,
      sku: true,
      size: true,
      fabric: true,
      color: true,
      pattern: true,
      defaultPrice: true,
      compareAtPrice: true,
      stockQuantity: true,
      imageUrl: true,
      description: true,
      tags: true,
      category: { select: { name: true } },
    },
  });

  if (!product) {
    notFound();
  }

  const serialized: StorefrontSareeDetail = {
    id: product.id,
    name: product.name,
    sku: product.sku,
    size: product.size,
    fabric: product.fabric,
    color: product.color,
    pattern: product.pattern,
    defaultPrice: Number(product.defaultPrice),
    compareAtPrice:
      product.compareAtPrice !== null ? Number(product.compareAtPrice) : null,
    stockQuantity: product.stockQuantity,
    imageUrl: product.imageUrl,
    description: product.description,
    tags: product.tags,
    categoryName: product.category?.name ?? null,
  };

  return <SareeDetailClient product={serialized} />;
}
