"use client";

import { useState } from "react";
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
} from "lucide-react";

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
        className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          active
            ? "bg-[#E8F3ED] text-[#1F6B50]"
            : "text-[#64748B] hover:bg-[#F5F7F6] hover:text-[#142C25]"
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 transition-colors ${
            active ? "text-[#1F6B50]" : "text-[#64748B] group-hover:text-[#142C25]"
          }`}
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7F6] text-[#142C25]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E5E9E7] bg-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen ${
          collapsed ? "w-[72px]" : "w-64"
        } ${mobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#E5E9E7] px-3.5">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F6B50] text-white shadow-xs">
              <Layers className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-[#142C25]">
                  EezzyFashion
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  Order Management
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-[#64748B] transition hover:bg-[#F5F7F6] hover:text-[#142C25] lg:block"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6] lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-5 overflow-y-auto p-3">
          <div className="space-y-1">
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]/80">
                Workspace
              </p>
            )}
            {workspaceItems.map(renderNavLink)}
          </div>

          {adminItems.length > 0 && (
            <div className="space-y-1 border-t border-[#E5E9E7] pt-4">
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]/80">
                  Administration
                </p>
              )}
              {adminItems.map(renderNavLink)}
            </div>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-[#E5E9E7] p-3">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            title={collapsed ? "Sign Out" : undefined}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E9E7] bg-white/95 px-4 backdrop-blur-xs lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="truncate text-base font-semibold tracking-tight text-[#142C25] sm:text-lg">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="hidden truncate text-xs text-[#64748B] sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {headerRight}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E9E7] bg-white py-1.5 pl-1.5 pr-2.5 text-sm transition hover:border-[#cfd6d3] hover:bg-[#F5F7F6]"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F3ED] text-xs font-semibold text-[#1F6B50]">
                  {getInitials(user.name, user.email)}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-semibold leading-tight text-[#142C25]">
                    {user.name || user.email}
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-[#1F6B50]">
                    {user.role}
                  </p>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-[#E5E9E7] bg-white p-1.5 shadow-lg">
                    <div className="border-b border-[#E5E9E7] px-3 py-2.5">
                      <p className="truncate text-xs font-semibold text-[#142C25]">
                        {user.name || "User"}
                      </p>
                      <p className="truncate text-[11px] text-[#64748B]">
                        {user.email}
                      </p>
                      <span className="mt-1.5 inline-block rounded-md bg-[#E8F3ED] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#1F6B50]">
                        {user.role}
                      </span>
                    </div>
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50"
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
