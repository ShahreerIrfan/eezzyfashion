import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddProductClient } from "@/components/AddProductClient";

export default async function AddProductPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/products");
  }

  const categories = await prisma.productCategory.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return <AddProductClient user={session.user} categories={categories} />;
}
