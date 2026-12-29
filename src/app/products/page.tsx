import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProductsClient } from "@/components/ProductsClient";


export default async function ProductsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role === "CUSTOMER") redirect("/customer/dashboard");

  return <ProductsClient user={session.user} />;
}
