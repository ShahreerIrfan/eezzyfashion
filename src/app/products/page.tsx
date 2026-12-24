import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProductsClient } from "@/components/ProductsClient";

export const instant = false;

export default async function ProductsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return <ProductsClient user={session.user} />;
}
