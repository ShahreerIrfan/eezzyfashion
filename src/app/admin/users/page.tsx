import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminUsersClient } from "@/components/AdminUsersClient";

export const instant = false;

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/");

  return <AdminUsersClient user={session.user} />;
}
