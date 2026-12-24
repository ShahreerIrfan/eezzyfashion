"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Edit2,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Search,
  Shield,
  UserCheck,
  UserX,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";
import {
  Badge,
  Button,
  ConfirmDialog,
  Drawer,
  FieldLabel,
  Input,
  TableSkeleton,
  Toast,
  cn,
} from "@/components/ui";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
  isActive: boolean;
  sheetMembers: Array<{ sheet: { id: string; name: string } }>;
}

const MAX_VISIBLE_SHEET_CHIPS = 2;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function AdminUsersClient({ user }: { user: NavUser }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [sheets, setSheets] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);
  const [sheetSearch, setSheetSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Deactivate confirm state
  const [toggleTarget, setToggleTarget] = useState<UserRow | null>(null);
  const [toggling, setToggling] = useState(false);

  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [uRes, sRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/sheets"),
      ]);
      if (!uRes.ok) {
        const data = await uRes.json().catch(() => ({}));
        setLoadError(data.error || "Could not load users.");
        return;
      }
      const uData = await uRes.json();
      setUsers(uData.users || []);
      if (sRes.ok) {
        const sData = await sRes.json();
        setSheets(sData.sheets || []);
      }
    } catch {
      setLoadError("Network error while loading users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [uRes, sRes] = await Promise.all([
          fetch("/api/users"),
          fetch("/api/sheets"),
        ]);
        if (!active) return;
        if (!uRes.ok) {
          const data = await uRes.json().catch(() => ({}));
          setLoadError(data.error || "Could not load users.");
          return;
        }
        const uData = await uRes.json();
        if (!active) return;
        setLoadError(null);
        setUsers(uData.users || []);
        if (sRes.ok) {
          const sData = await sRes.json();
          if (active) setSheets(sData.sheets || []);
        }
      } catch {
        if (active) setLoadError("Network error while loading users.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      const id = requestAnimationFrame(() => nameInputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [drawerOpen]);

  const stats = useMemo(() => {
    const admins = users.filter((u) => u.role === "ADMIN").length;
    const active = users.filter((u) => u.isActive).length;
    return {
      total: users.length,
      admins,
      editors: users.length - admins,
      active,
    };
  }, [users]);

  const filteredSheets = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase();
    if (!q) return sheets;
    return sheets.filter((s) => s.name.toLowerCase().includes(q));
  }, [sheets, sheetSearch]);

  const allFilteredSelected =
    filteredSheets.length > 0 &&
    filteredSheets.every((s) => selectedSheets.includes(s.id));

  function openCreate() {
    setEditingUser(null);
    setFormError(null);
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setRole("EDITOR");
    setSelectedSheets([]);
    setSheetSearch("");
    setDrawerOpen(true);
  }

  function openEdit(u: UserRow) {
    setEditingUser(u);
    setFormError(null);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setShowPassword(false);
    setRole(u.role);
    setSelectedSheets(u.sheetMembers.map((m) => m.sheet.id));
    setSheetSearch("");
    setDrawerOpen(true);
  }

  function toggleSelectAllFiltered() {
    if (allFilteredSelected) {
      const filteredIds = new Set(filteredSheets.map((s) => s.id));
      setSelectedSheets((prev) => prev.filter((id) => !filteredIds.has(id)));
    } else {
      setSelectedSheets((prev) => {
        const next = new Set(prev);
        for (const s of filteredSheets) next.add(s.id);
        return Array.from(next);
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setFormError("Enter the user's full name.");
      nameInputRef.current?.focus();
      return;
    }
    if (!editingUser && !trimmedEmail) {
      setFormError("Enter an email address.");
      return;
    }
    if (!editingUser && password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }
    if (editingUser && password.length > 0 && password.length < 6) {
      setFormError("New password must be at least 6 characters.");
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : "/api/users";
      const method = editingUser ? "PATCH" : "POST";
      const payload = editingUser
        ? {
            name: trimmedName,
            role,
            ...(password.length > 0 ? { password } : {}),
            sheetIds: role === "EDITOR" ? selectedSheets : [],
          }
        : {
            name: trimmedName,
            email: trimmedEmail,
            password,
            role,
            sheetIds: role === "EDITOR" ? selectedSheets : [],
          };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Could not save user.");
        return;
      }

      setDrawerOpen(false);
      notify(
        editingUser ? `Updated "${trimmedName}"` : `Created "${trimmedName}"`,
        "success"
      );
      fetchAll();
    } catch {
      setFormError("Network error while saving user.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmToggle() {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const nextActive = !toggleTarget.isActive;
      const res = await fetch(`/api/users/${toggleTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not update user status", "error");
        return;
      }
      notify(
        nextActive
          ? `Enabled "${toggleTarget.name}"`
          : `Deactivated "${toggleTarget.name}"`,
        "success"
      );
      setToggleTarget(null);
      fetchAll();
    } catch {
      notify("Network error while updating status", "error");
    } finally {
      setToggling(false);
    }
  }

  function handleStatusAction(u: UserRow) {
    if (u.isActive) {
      setToggleTarget(u);
    } else {
      // Enabling does not remove access — confirm directly for clarity or toggle cleanly
      setToggleTarget(u);
    }
  }

  return (
    <AppShell
      user={user}
      title="Users & Roles"
      subtitle="Control who can sign in and which sheets they can edit"
      headerRight={
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreate}
        >
          Add user
        </Button>
      }
    >
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      <div className="space-y-4">
        {/* Compact Summary Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-ink-muted">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
            <span>
              <strong className="text-ink">{stats.total}</strong>{" "}
              {stats.total === 1 ? "user" : "users"}
            </span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <span>
              <strong className="text-ink">{stats.admins}</strong>{" "}
              {stats.admins === 1 ? "admin" : "admins"}
            </span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <span>
              <strong className="text-ink">{stats.editors}</strong>{" "}
              {stats.editors === 1 ? "editor" : "editors"}
            </span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <span>
              <strong className="text-emerald-ink">{stats.active}</strong> active
            </span>
          </div>
          <span className="text-ink-subtle">
            Editors only see sheets assigned to them.
          </span>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-tint text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Assigned sheets</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {loading ? (
                  <TableSkeleton rows={4} columns={5} />
                ) : loadError ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center">
                      <p className="text-sm font-medium text-danger-ink">{loadError}</p>
                      <Button variant="outline" size="xs" className="mt-3" onClick={fetchAll}>
                        Retry
                      </Button>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center text-sm text-ink-muted">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const visibleSheets = u.sheetMembers.slice(0, MAX_VISIBLE_SHEET_CHIPS);
                    const overflowCount = u.sheetMembers.length - visibleSheets.length;
                    const allSheetNames = u.sheetMembers.map((m) => m.sheet.name).join(", ");

                    return (
                      <tr
                        key={u.id}
                        className={cn(
                          "transition-colors hover:bg-surface-tint/70",
                          !u.isActive && "opacity-70"
                        )}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                                u.role === "ADMIN"
                                  ? "bg-brand-soft text-brand"
                                  : "bg-surface-sunken text-ink-soft"
                              )}
                            >
                              {getInitials(u.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">{u.name}</p>
                              <p className="truncate text-xs text-ink-muted">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <Badge
                            variant={u.role === "ADMIN" ? "brand" : "neutral"}
                            pill={false}
                          >
                            {u.role === "ADMIN" ? "Admin" : "Editor"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          {u.role === "ADMIN" ? (
                            <span className="text-xs font-medium text-ink-soft">
                              All sheets
                            </span>
                          ) : u.sheetMembers.length === 0 ? (
                            <span className="text-xs text-ink-subtle">
                              None assigned
                            </span>
                          ) : (
                            <div
                              className="flex flex-wrap items-center gap-1.5"
                              title={allSheetNames}
                            >
                              {visibleSheets.map((m) => (
                                <span
                                  key={m.sheet.id}
                                  className="inline-flex rounded-md border border-line bg-surface-tint px-2 py-0.5 text-xs font-medium text-ink-soft"
                                >
                                  {m.sheet.name}
                                </span>
                              ))}
                              {overflowCount > 0 && (
                                <span className="inline-flex rounded-md bg-surface-sunken px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-muted">
                                  +{overflowCount}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <Badge variant={u.isActive ? "emerald" : "danger"} dot>
                            {u.isActive ? "Active" : "Disabled"}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-surface-sunken hover:text-ink"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              Manage
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusAction(u)}
                              aria-label={u.isActive ? `Deactivate ${u.name}` : `Enable ${u.name}`}
                              title={u.isActive ? "Deactivate user" : "Enable user"}
                              className={cn(
                                "cursor-pointer rounded-md p-1.5 text-ink-subtle transition",
                                u.isActive
                                  ? "hover:bg-danger-soft hover:text-danger-ink"
                                  : "hover:bg-emerald-soft hover:text-emerald-ink"
                              )}
                            >
                              {u.isActive ? (
                                <UserX className="h-3.5 w-3.5" />
                              ) : (
                                <UserCheck className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="divide-y divide-line-soft md:hidden">
            {loading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-surface-sunken" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-ink-muted">
                No users found.
              </div>
            ) : (
              users.map((u) => {
                const visibleSheets = u.sheetMembers.slice(0, MAX_VISIBLE_SHEET_CHIPS);
                const overflowCount = u.sheetMembers.length - visibleSheets.length;
                return (
                  <div key={u.id} className="space-y-2.5 px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                            u.role === "ADMIN"
                              ? "bg-brand-soft text-brand"
                              : "bg-surface-sunken text-ink-soft"
                          )}
                        >
                          {getInitials(u.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{u.name}</p>
                          <p className="truncate text-xs text-ink-muted">{u.email}</p>
                        </div>
                      </div>
                      <Badge variant={u.isActive ? "emerald" : "danger"} dot>
                        {u.isActive ? "Active" : "Disabled"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={u.role === "ADMIN" ? "brand" : "neutral"} pill={false}>
                        {u.role === "ADMIN" ? "Admin" : "Editor"}
                      </Badge>
                      {u.role === "ADMIN" ? (
                        <span className="text-xs text-ink-muted">All sheets</span>
                      ) : u.sheetMembers.length === 0 ? (
                        <span className="text-xs text-ink-subtle">No sheets</span>
                      ) : (
                        <>
                          {visibleSheets.map((m) => (
                            <span
                              key={m.sheet.id}
                              className="rounded border border-line bg-surface-tint px-1.5 py-0.5 text-[11px] text-ink-soft"
                            >
                              {m.sheet.name}
                            </span>
                          ))}
                          {overflowCount > 0 && (
                            <span className="rounded bg-surface-sunken px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-muted">
                              +{overflowCount}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium text-ink-soft hover:bg-surface-sunken"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusAction(u)}
                        className={cn(
                          "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium",
                          u.isActive
                            ? "text-danger-ink hover:bg-danger-soft"
                            : "text-emerald-ink hover:bg-emerald-soft"
                        )}
                      >
                        {u.isActive ? "Deactivate" : "Enable"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Create / Edit User Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editingUser ? "Manage user" : "Add user"}
        description={
          editingUser
            ? editingUser.email
            : "Create an Admin or Editor account."
        }
        widthClass="max-w-lg"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              size="md"
              onClick={() => setDrawerOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="user-drawer-form"
              variant="primary"
              size="md"
              loading={saving}
            >
              {saving ? "Saving..." : editingUser ? "Save changes" : "Create user"}
            </Button>
          </div>
        }
      >
        <form id="user-drawer-form" onSubmit={handleSubmit} className="space-y-6" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-ink"
            >
              {formError}
            </div>
          )}

          {/* Account details */}
          <fieldset className="space-y-4">
            <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Account
            </legend>
            <div>
              <FieldLabel htmlFor="user-name" required>
                Full name
              </FieldLabel>
              <Input
                ref={nameInputRef}
                id="user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arif Hossain"
              />
            </div>

            {!editingUser && (
              <div>
                <FieldLabel htmlFor="user-email" required>
                  Email address
                </FieldLabel>
                <Input
                  id="user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@eezzyfashion.com"
                />
              </div>
            )}

            <div>
              <FieldLabel htmlFor="user-password" required={!editingUser}>
                {editingUser ? "New password (optional)" : "Password"}
              </FieldLabel>
              <div className="relative">
                <input
                  id="user-password"
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    editingUser
                      ? "Leave blank to keep current password"
                      : "Minimum 6 characters"
                  }
                  className="h-10 w-full rounded-xl border border-line-strong bg-surface pl-3.5 pr-10 text-sm text-ink placeholder:text-ink-subtle/75 focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-ink-subtle hover:bg-surface-sunken hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </fieldset>

          {/* Role Selection Cards */}
          <fieldset className="space-y-3 border-t border-line-soft pt-5">
            <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Role
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("EDITOR")}
                aria-pressed={role === "EDITOR"}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-lg border p-3.5 text-left transition",
                  role === "EDITOR"
                    ? "border-brand bg-brand-soft/60 ring-1 ring-brand/30"
                    : "border-line bg-surface hover:border-line-strong"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <Layers className="h-4 w-4 text-ink-subtle" />
                    Editor
                  </span>
                  {role === "EDITOR" && (
                    <Check className="h-4 w-4 text-brand" />
                  )}
                </div>
                <p className="mt-1 text-xs leading-snug text-ink-muted">
                  Create and edit orders inside assigned sheets only.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole("ADMIN")}
                aria-pressed={role === "ADMIN"}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-lg border p-3.5 text-left transition",
                  role === "ADMIN"
                    ? "border-brand bg-brand-soft/60 ring-1 ring-brand/30"
                    : "border-line bg-surface hover:border-line-strong"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <Shield className="h-4 w-4 text-brand" />
                    Admin
                  </span>
                  {role === "ADMIN" && (
                    <Check className="h-4 w-4 text-brand" />
                  )}
                </div>
                <p className="mt-1 text-xs leading-snug text-ink-muted">
                  Full access to all sheets, products, users, and logs.
                </p>
              </button>
            </div>
          </fieldset>

          {/* Searchable Sheet Checklist for Editors */}
          {role === "EDITOR" && (
            <fieldset className="space-y-2.5 border-t border-line-soft pt-5">
              <div className="flex items-center justify-between">
                <legend className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Sheet access ({selectedSheets.length} selected)
                </legend>
                {filteredSheets.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleSelectAllFiltered}
                    className="cursor-pointer text-xs font-semibold text-brand hover:underline"
                  >
                    {allFilteredSelected ? "Clear visible" : "Select all"}
                  </button>
                )}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={sheetSearch}
                  onChange={(e) => setSheetSearch(e.target.value)}
                  placeholder="Filter sheets..."
                  aria-label="Filter sheets"
                  className="h-9 w-full rounded-lg border border-line bg-surface-tint/60 pl-8 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div className="max-h-52 divide-y divide-line-soft overflow-y-auto rounded-lg border border-line bg-surface">
                {filteredSheets.length === 0 ? (
                  <p className="px-3 py-5 text-center text-xs text-ink-muted">
                    {sheets.length === 0
                      ? "No active sheets available."
                      : `No sheets match "${sheetSearch}".`}
                  </p>
                ) : (
                  filteredSheets.map((s) => {
                    const checked = selectedSheets.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm transition",
                          checked ? "bg-brand-soft/45" : "hover:bg-surface-tint"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedSheets((prev) =>
                              e.target.checked
                                ? [...prev, s.id]
                                : prev.filter((id) => id !== s.id)
                            )
                          }
                          className="h-4 w-4 rounded accent-brand"
                        />
                        <span className="truncate font-medium text-ink">{s.name}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </fieldset>
          )}
        </form>
      </Drawer>

      {/* Deactivate / Enable Confirmation */}
      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        loading={toggling}
        tone={toggleTarget?.isActive ? "danger" : "brand"}
        title={toggleTarget?.isActive ? "Deactivate user?" : "Enable user?"}
        confirmLabel={toggleTarget?.isActive ? "Deactivate" : "Enable"}
        message={
          toggleTarget?.isActive ? (
            <>
              <strong>{toggleTarget.name}</strong> will no longer be able to sign in. Their past orders and activity logs stay intact.
            </>
          ) : (
            <>
              Restore sign-in access for <strong>{toggleTarget?.name}</strong>?
            </>
          )
        }
      />
    </AppShell>
  );
}
