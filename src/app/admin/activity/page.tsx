import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";

export const instant = false;

export default async function AdminActivityPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/");

  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: { select: { name: true, email: true } },
      sheet: { select: { name: true } },
    },
  });

  return (
    <AppShell user={session.user} title="Activity Logs">
      <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase text-[#64748B]">
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Sheet</th>
              <th className="px-4 py-3">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9E7]">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-[#64748B]">
                  {log.createdAt.toISOString().replace("T", " ").slice(0, 19)}
                </td>
                <td className="px-4 py-3 text-xs font-medium">
                  {log.user?.name || log.user?.email || "System"}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-[#1F6B50]">{log.action}</td>
                <td className="px-4 py-3 text-xs text-[#64748B]">
                  {log.sheet?.name || "—"}
                </td>
                <td className="px-4 py-3 text-xs text-[#64748B]">{log.entityType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
