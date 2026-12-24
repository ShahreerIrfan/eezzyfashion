"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Users,
  Settings,
  Activity,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Layers,
  User as UserIcon,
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
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ user, title, headerRight, children }: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
    { href: "/products", label: "Products", icon: Package, adminOnly: false },
    { href: "/analytics", label: "Analytics", icon: BarChart3, adminOnly: false },
    { href: "/admin/sheets", label: "Sheets & Fields", icon: Settings, adminOnly: true },
    { href: "/admin/users", label: "Users & Roles", icon: Users, adminOnly: true },
    { href: "/admin/activity", label: "Activity Logs", icon: Activity, adminOnly: true },
  ].filter((item) => !item.adminOnly || user.role === "ADMIN");

  return (
    <div className="flex min-h-screen bg-[#F5F7F6] text-[#142C25]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E5E9E7] bg-white transition-all duration-200 lg:static ${
          collapsed ? "w-16" : "w-60"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#E5E9E7] px-3">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F6B50] text-white">
              <Layers className="h-4 w-4" />
            </div>
            {!collapsed && (
              <span className="truncate text-sm font-semibold tracking-tight text-[#142C25]">
                EezzyFashion
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1 text-[#64748B] hover:bg-[#F5F7F6] lg:block"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F5F7F6] lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#E8F3ED] text-[#1F6B50]"
                    : "text-[#64748B] hover:bg-[#F5F7F6] hover:text-[#142C25]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E5E9E7] p-2">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E9E7] bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F5F7F6] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            {title && (
              <h1 className="text-base font-semibold text-[#142C25] sm:text-lg">
                {title}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-3">
            {headerRight}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 rounded-lg border border-[#E5E9E7] bg-white px-2.5 py-1.5 text-sm hover:bg-[#F5F7F6]"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F3ED] text-[#1F6B50]">
                  <UserIcon className="h-3.5 w-3.5" />
                </div>
                <span className="hidden max-w-[120px] truncate font-medium sm:inline">
                  {user.name || user.email}
                </span>
                <span className="rounded bg-[#E8F3ED] px-1.5 py-0.5 text-[10px] font-semibold text-[#1F6B50]">
                  {user.role}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-[#E5E9E7] bg-white p-1.5 shadow-md">
                  <div className="border-b border-[#E5E9E7] px-2.5 py-2">
                    <p className="truncate text-xs font-semibold text-[#142C25]">
                      {user.name || "User"}
                    </p>
                    <p className="truncate text-xs text-[#64748B]">{user.email}</p>
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
