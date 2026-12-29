import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CustomerDashboardClient,
  CustomerOrderItem,
} from "@/components/storefront/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  if (session.user.role !== "CUSTOMER") {
    redirect("/dashboard");
  }

  const orders = await prisma.order.findMany({
    where: {
      createdById: session.user.id,
      deletedAt: null,
      isArchived: false,
    },
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      orderNumber: true,
      orderDate: true,
      status: true,
      deliveryAddress: true,
      grandTotal: true,
      items: {
        select: {
          id: true,
          productName: true,
          productSku: true,
          quantity: true,
        },
      },
    },
  });

  const serialized: CustomerOrderItem[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    orderDate: o.orderDate.toISOString(),
    status: o.status,
    deliveryAddress: o.deliveryAddress,
    grandTotal: Number(o.grandTotal),
    items: o.items,
  }));

  return <CustomerDashboardClient user={session.user} orders={serialized} />;
}
