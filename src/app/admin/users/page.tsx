import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminUsersClient } from "@/components/AdminUsersClient";


export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return <AdminUsersClient user={session.user} />;
}
