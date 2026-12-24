import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrdersDashboard } from "@/components/OrdersDashboard";

export const instant = false;

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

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
    },
  });

  return <OrdersDashboard user={session.user} initialSheets={sheets} />;
}
