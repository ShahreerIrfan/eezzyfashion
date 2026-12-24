"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  Users,
  Settings,
  Activity,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Layers,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/components/ui";

export interface NavUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "EDITOR";
}

interface AppShellProps {
  user: NavUser;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AppShell({
  user,
  title,
  subtitle,
  headerRight,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!profileOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profileOpen, mobileOpen]);

  const workspaceItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/products", label: "Products", icon: Package },
  ];

  const adminItems =
    user.role === "ADMIN"
      ? [
          { href: "/admin/sheets", label: "Sheets & Fields", icon: Settings },
          { href: "/admin/users", label: "Users & Roles", icon: Users },
          { href: "/admin/activity", label: "Activity Logs", icon: Activity },
        ]
      : [];

  const renderNavLink = (item: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = item.icon;
    const active =
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        title={collapsed ? item.label : undefined}
        className={cn(
          "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-glow/60",
          collapsed && "justify-center px-0",
          active
            ? "bg-gradient-to-r from-[#2A8A67] to-[#1F6B50] text-white shadow-[0_6px_16px_-4px_rgba(52,211,153,0.4)] ring-1 ring-white/20"
            : "text-[#C7DDD4] hover:bg-white/10 hover:text-white"
        )}
      >
        {active && !collapsed && (
          <span
            aria-hidden="true"
            className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-glow shadow-[0_0_10px_rgba(52,211,153,0.9)]"
          />
        )}
        <Icon
          className={cn(
            "h-[18px] w-[18px] shrink-0 transition-transform duration-150",
            active
              ? "text-white"
              : "text-[#8FB8A8] group-hover:scale-105 group-hover:text-brand-glow"
          )}
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {active && !collapsed && (
          <span
            aria-hidden="true"
            className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-glow shadow-[0_0_8px_#34D399]"
          />
        )}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-transparent text-ink">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-40 bg-brand-deep/55 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Deep Green Gradient Sidebar */}
      <aside
        className={cn(
          "bg-sidebar-gradient fixed inset-y-0 left-0 z-50 flex flex-col text-white shadow-[var(--shadow-sidebar)] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen",
          collapsed ? "w-[76px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link
            href="/"
            className={cn(
              "flex min-w-0 items-center gap-3 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-glow/60 rounded-lg",
              collapsed && "mx-auto"
            )}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#34D399] to-[#10B981] text-brand-deep shadow-[0_6px_16px_-4px_rgba(52,211,153,0.55)]">
              <Layers className="h-5 w-5 stroke-[2.25]" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold tracking-tight text-white">
                  EezzyFashion
                </p>
                <p className="truncate text-[11px] font-medium text-[#9EC2B3]">
                  Order Suite
                </p>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden cursor-pointer rounded-lg p-1.5 text-[#9EC2B3] transition hover:bg-white/10 hover:text-white lg:block"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="cursor-pointer rounded-lg p-1.5 text-[#9EC2B3] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="hidden justify-center pt-3 lg:flex">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="cursor-pointer rounded-lg p-1.5 text-[#9EC2B3] transition hover:bg-white/10 hover:text-white"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main navigation">
          <div className="space-y-1.5">
            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7DA897]">
                Workspace
              </p>
            )}
            {workspaceItems.map(renderNavLink)}
          </div>

          {adminItems.length > 0 && (
            <div className="space-y-1.5 border-t border-white/10 pt-5">
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7DA897]">
                  Administration
                </p>
              )}
              {adminItems.map(renderNavLink)}
            </div>
          )}
        </nav>

        {/* User Footer Card */}
        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/[0.07] p-2.5 ring-1 ring-white/10">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-xs font-bold text-brand-deep">
                {getInitials(user.name, user.email)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user.name || user.email}
                </p>
                <p className="flex items-center gap-1 truncate text-[10px] font-medium uppercase tracking-wider text-brand-glow">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  {user.role}
                </p>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            title={collapsed ? "Sign Out" : undefined}
            className={cn(
              "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#C7DDD4] transition hover:bg-rose-500/20 hover:text-rose-200",
              collapsed && "justify-center px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line/80 bg-surface/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="cursor-pointer rounded-xl border border-line bg-surface p-2 text-ink-muted shadow-xs transition hover:border-brand/40 hover:text-brand lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="hidden truncate text-xs text-ink-muted sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerRight}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface py-1.5 pl-1.5 pr-2.5 shadow-[0_1px_2px_rgba(15,46,36,0.04)] transition hover:border-brand/45 hover:bg-surface-tint focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/20"
              >
                <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-brand-gradient text-xs font-bold text-white shadow-xs">
                  {getInitials(user.name, user.email)}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-semibold leading-tight text-ink">
                    {user.name || user.email}
                  </p>
                  <p
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      user.role === "ADMIN" ? "text-brand" : "text-indigo-ink"
                    )}
                  >
                    {user.role}
                  </p>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-ink-subtle sm:block" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    className="animate-scale-in absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-[var(--shadow-elevated)]"
                  >
                    <div className="rounded-xl bg-gradient-to-br from-brand-soft/80 to-surface-tint px-3.5 py-3">
                      <p className="truncate text-xs font-bold text-ink">
                        {user.name || "User"}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {user.email}
                      </p>
                      <span
                        className={cn(
                          "mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                          user.role === "ADMIN"
                            ? "border-brand-soft-strong bg-surface text-brand"
                            : "border-indigo-border bg-indigo-soft text-indigo-ink"
                        )}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {user.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="mt-1.5 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-danger-ink transition hover:bg-danger-soft"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
