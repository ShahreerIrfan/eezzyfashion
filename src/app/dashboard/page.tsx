import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHome } from "@/components/DashboardHome";
import { OrdersDashboard } from "@/components/OrdersDashboard";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sheetId?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  if (session.user.role === "CUSTOMER") {
    redirect("/customer/dashboard");
  }

  const { sheetId } = await searchParams;

  const sheets = await prisma.sheet.findMany({
    where:
      session.user.role === "ADMIN"
        ? { deletedAt: null, isArchived: false }
        : {
            deletedAt: null,
            isArchived: false,
            members: { some: { userId: session.user.id } },
          },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: {
        select: {
          orders: {
            where: {
              deletedAt: null,
              isArchived: false,
              ...(session.user.role !== "ADMIN" ? { createdById: session.user.id } : {}),
            },
          },
        },
      },
    },
  });

  if (sheetId && sheets.some((s) => s.id === sheetId)) {
    const orderedSheets = [
      ...sheets.filter((s) => s.id === sheetId),
      ...sheets.filter((s) => s.id !== sheetId),
    ];
    return <OrdersDashboard user={session.user} initialSheets={orderedSheets} />;
  }

  return (
    <DashboardHome
      user={session.user}
      initialSheets={sheets.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        description: s.description,
        orderCount: s._count.orders,
      }))}
    />
  );
}
