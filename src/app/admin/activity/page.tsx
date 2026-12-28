import { redirect } from "next/navigation";
import { Activity } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";

function getActionBadgeStyle(action: string): string {
  if (action.includes("DELETED") || action.includes("ARCHIVED")) {
    return "bg-red-50 text-red-700 border-red-200/70";
  }
  if (action.includes("CREATED") || action.includes("IMPORTED")) {
    return "bg-[#E8F3ED] text-[#1F6B50] border-[#1F6B50]/20";
  }
  if (action.includes("UPDATED") || action.includes("DUPLICATED")) {
    return "bg-amber-50 text-amber-800 border-amber-200/70";
  }
  return "bg-[#F5F7F6] text-[#142C25] border-[#E5E9E7]";
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "S").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function formatDhakaTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default async function AdminActivityPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: { select: { name: true, email: true } },
      sheet: { select: { name: true } },
    },
  });

  return (
    <AppShell
      user={session.user}
      title="Activity Logs"
      subtitle="Recent audit trail across sheets, orders, products, and users"
      headerRight={
        <span className="rounded-full border border-[#E5E9E7] bg-white px-3 py-1 text-xs font-medium text-[#64748B]">
          Latest {logs.length} events
        </span>
      }
    >
      <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3.5">Time (BST)</th>
                <th className="px-4 py-3.5">User</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Sheet</th>
                <th className="px-5 py-3.5">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9E7]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F7F6] text-[#64748B]">
                      <Activity className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-[#142C25]">
                      No activity recorded yet
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Changes to sheets, orders, products, and users will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="transition hover:bg-[#F5F7F6]/60">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#64748B]">
                      {formatDhakaTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8F3ED] text-[11px] font-semibold text-[#1F6B50]">
                          {getInitials(log.user?.name, log.user?.email)}
                        </div>
                        <span className="text-xs font-medium text-[#142C25]">
                          {log.user?.name || log.user?.email || "System"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${getActionBadgeStyle(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      {log.sheet?.name ? (
                        <span className="rounded-md border border-[#E5E9E7] bg-[#F5F7F6] px-2 py-0.5 font-medium text-[#142C25]">
                          {log.sheet.name}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#64748B]">
                      {log.entityType}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
