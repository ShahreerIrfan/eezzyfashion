import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminSheetsClient } from "@/components/AdminSheetsClient";


export default async function AdminSheetsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return <AdminSheetsClient user={session.user} />;
}
