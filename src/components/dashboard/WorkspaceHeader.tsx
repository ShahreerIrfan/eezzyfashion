"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Activity,
  Bell,
  Box,
  ChevronDown,
  FileSliders,
  Folder,
  LogOut,
  Menu,
  Package,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/components/ui";

export interface WorkspaceUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "EDITOR" | "CUSTOMER";
}

interface WorkspaceHeaderProps {
  user: WorkspaceUser;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function WorkspaceHeader({ user }: WorkspaceHeaderProps) {
  const pathname = usePathname();
  const isAdmin = user.role === "ADMIN";
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const navItems = [
    {
      href: "/products",
      label: "Overview",
      icon: Box,
      active: pathname.startsWith("/products"),
    },
    {
      href: "/",
      label: "Order Sheets",
      icon: Folder,
      active: pathname === "/",
    },
    ...(isAdmin
      ? [
          {
            href: "/admin/sheets",
            label: "Manage Fields",
            icon: FileSliders,
            active: pathname.startsWith("/admin/sheets"),
          },
          {
            href: "/admin/users",
            label: "Users",
            icon: Users,
            active: pathname.startsWith("/admin/users"),
          },
        ]
      : []),
  ];

  const displayName = user.name || user.email || "User";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-surface">
      <div className="mx-auto flex h-[clamp(64px,4.9vw,94px)] w-full max-w-[1920px] items-center justify-between gap-4 px-[clamp(16px,3.125vw,60px)]">
        {/* Left: Brand mark + wordmark */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:gap-3"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/eezzyfashion/brand/eezzyfashion-mark.svg"
            alt="EezzyFashion"
            width={40}
            height={40}
            className="h-[clamp(28px,2.1vw,40px)] w-[clamp(28px,2.1vw,40px)] shrink-0 object-contain"
          />
          <span className="text-[clamp(17px,1.25vw,24px)] font-bold tracking-[-0.025em] text-ink">
            EezzyFashion
          </span>
        </Link>

        {/* Center: Primary horizontal nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex xl:gap-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-[10px] px-[clamp(12px,1.05vw,20px)] py-[clamp(8px,0.58vw,11px)] text-[clamp(13px,0.95vw,18px)] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                  item.active
                    ? "bg-brand-soft font-semibold text-brand"
                    : "text-ink-soft hover:bg-canvas hover:text-ink"
                )}
              >
                <Icon
                  className={cn(
                    "h-[clamp(16px,1.05vw,20px)] w-[clamp(16px,1.05vw,20px)] shrink-0",
                    item.active ? "text-brand" : "text-ink-muted"
                  )}
                  strokeWidth={1.65}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Utilities + user profile */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
          {isAdmin ? (
            <Link
              href="/admin/activity"
              aria-label="Notifications and activity logs"
              title="Activity Logs"
              className="relative inline-flex h-[clamp(34px,2.2vw,42px)] w-[clamp(34px,2.2vw,42px)] items-center justify-center rounded-lg text-ink-soft transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Bell
                className="h-[clamp(17px,1.15vw,22px)] w-[clamp(17px,1.15vw,22px)]"
                strokeWidth={1.65}
              />
              <span
                aria-hidden="true"
                className="absolute right-[7px] top-[7px] h-[7px] w-[7px] rounded-full bg-brand ring-2 ring-surface"
              />
            </Link>
          ) : (
            <span
              aria-hidden="true"
              className="relative inline-flex h-[clamp(34px,2.2vw,42px)] w-[clamp(34px,2.2vw,42px)] items-center justify-center rounded-lg text-ink-soft"
            >
              <Bell
                className="h-[clamp(17px,1.15vw,22px)] w-[clamp(17px,1.15vw,22px)]"
                strokeWidth={1.65}
              />
              <span className="absolute right-[7px] top-[7px] h-[7px] w-[7px] rounded-full bg-brand ring-2 ring-surface" />
            </span>
          )}

          {isAdmin && (
            <Link
              href="/admin/sheets"
              aria-label="Settings and sheet fields"
              title="Manage Sheets & Fields"
              className="hidden h-[clamp(34px,2.2vw,42px)] w-[clamp(34px,2.2vw,42px)] items-center justify-center rounded-lg text-ink-soft transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:inline-flex"
            >
              <Settings
                className="h-[clamp(17px,1.15vw,22px)] w-[clamp(17px,1.15vw,22px)]"
                strokeWidth={1.65}
              />
            </Link>
          )}

          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-line sm:block"
          />

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((p) => !p)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label={`Account menu for ${displayName}`}
              className="flex cursor-pointer items-center gap-2 rounded-full py-1 pl-0.5 pr-1 text-left transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:gap-2.5 sm:pr-2"
            >
              <span className="flex h-[clamp(32px,2.35vw,44px)] w-[clamp(32px,2.35vw,44px)] shrink-0 items-center justify-center rounded-full bg-brand text-[clamp(11px,0.8vw,15px)] font-semibold text-white">
                {getInitials(user.name, user.email)}
              </span>
              <span className="hidden max-w-[200px] truncate text-[clamp(13px,0.92vw,17px)] font-medium text-ink sm:block">
                {displayName}
              </span>
              <ChevronDown
                className="hidden h-[clamp(14px,0.95vw,18px)] w-[clamp(14px,0.95vw,18px)] text-ink-muted sm:block"
                strokeWidth={1.85}
              />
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
                  className="animate-scale-in absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-[var(--shadow-elevated)]"
                >
                  <div className="border-b border-line-soft px-3 py-2.5">
                    <p className="truncate text-xs font-semibold text-ink">
                      {displayName}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-md bg-brand-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                      {user.role}
                    </span>
                  </div>
                  <Link
                    href="/products"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-canvas hover:text-ink"
                  >
                    <Package className="h-3.5 w-3.5 text-ink-muted" />
                    Products Catalogue
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin/activity"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-canvas hover:text-ink"
                    >
                      <Activity className="h-3.5 w-3.5 text-ink-muted" />
                      Activity Logs
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-line-soft px-3 py-2 text-xs font-medium text-danger-ink transition hover:bg-danger-soft"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((m) => !m)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-soft transition hover:bg-canvas lg:hidden"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line bg-surface px-4 py-3 lg:hidden"
        >
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    item.active
                      ? "bg-brand-soft font-semibold text-brand"
                      : "text-ink-soft hover:bg-canvas hover:text-ink"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.65} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin/activity"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-canvas hover:text-ink"
              >
                <Activity className="h-4 w-4 shrink-0" strokeWidth={1.65} />
                <span>Activity Logs</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
