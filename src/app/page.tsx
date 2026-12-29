import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StorefrontLanding } from "@/components/storefront/StorefrontLanding";
import { StorefrontCurrentUser } from "@/components/storefront/storefront-content";
import {
  STOREFRONT_BULK_CONFIG,
  SareeFilterOptions,
  StorefrontSareeProduct,
} from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function StorefrontHomePage() {
  let currentUser: StorefrontCurrentUser | null = null;
  try {
    const session = await auth();
    if (session?.user?.id) {
      currentUser = {
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      };
    }
  } catch {
    // Ignore session lookup errors on public storefront
  }

  let initialSarees: StorefrontSareeProduct[] = [];
  let initialHasMore = false;
  let initialFilters: SareeFilterOptions = { fabrics: [], colors: [], sizes: [] };
  let initialLoadError = false;

  try {
    const baseWhere = {
      deletedAt: null,
      isActive: true,
      category: {
        is: {
          slug: "sharee",
        },
      },
    };

    const [products, total, attributeRows] = await Promise.all([
      prisma.product.findMany({
        where: baseWhere,
        orderBy: [{ createdAt: "desc" }, { sku: "desc" }],
        take: STOREFRONT_BULK_CONFIG.initialLimit,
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
      prisma.product.count({ where: baseWhere }),
      prisma.product.findMany({
        where: baseWhere,
        select: { fabric: true, color: true, size: true },
      }),
    ]);

    initialSarees = products.map((p) => ({
      ...p,
      defaultPrice: Number(p.defaultPrice),
    }));
    initialHasMore = products.length < total;
    initialFilters = {
      fabrics: Array.from(
        new Set(attributeRows.map((r) => r.fabric?.trim()).filter((v): v is string => Boolean(v)))
      ).sort(),
      colors: Array.from(
        new Set(attributeRows.map((r) => r.color?.trim()).filter((v): v is string => Boolean(v)))
      ).sort(),
      sizes: Array.from(
        new Set(attributeRows.map((r) => r.size?.trim()).filter((v): v is string => Boolean(v)))
      ).sort(),
    };
  } catch (err) {
    console.error("Error loading storefront sarees:", err);
    initialLoadError = true;
  }

  return (
    <StorefrontLanding
      initialSarees={initialSarees}
      initialHasMore={initialHasMore}
      initialFilters={initialFilters}
      initialLoadError={initialLoadError}
      currentUser={currentUser}
    />
  );
}
