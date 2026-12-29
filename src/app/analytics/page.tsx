import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AnalyticsClient } from "@/components/AnalyticsClient";


export default async function AnalyticsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "CUSTOMER") redirect("/customer/dashboard");

  const sheets = await prisma.sheet.findMany({
    where:
      session.user.role === "ADMIN"
        ? { deletedAt: null, isArchived: false }
        : {
            deletedAt: null,
            isArchived: false,
            members: { some: { userId: session.user.id } },
          },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return <AnalyticsClient user={session.user} sheets={sheets} />;
}
