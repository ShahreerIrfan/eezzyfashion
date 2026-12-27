"use client";

import { WorkspaceHeader, WorkspaceUser } from "@/components/dashboard/WorkspaceHeader";

export type NavUser = WorkspaceUser;

interface AppShellProps {
  user: NavUser;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  user,
  title,
  subtitle,
  headerRight,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <WorkspaceHeader user={user} />

      <main className="mx-auto w-full max-w-[1920px] px-[clamp(16px,3.125vw,60px)] pb-[clamp(24px,2.5vw,44px)] pt-[clamp(18px,1.5vw,28px)]">
        {(title || headerRight) && (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              {title && (
                <h1 className="truncate text-[clamp(22px,1.6vw,30px)] font-semibold tracking-[-0.025em] text-ink">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>
              )}
            </div>
            {headerRight && (
              <div className="flex flex-wrap items-center gap-2.5">
                {headerRight}
              </div>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
