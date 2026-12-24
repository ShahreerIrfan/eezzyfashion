"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  X,
  Users,
  ShieldCheck,
  UserCheck,
  Edit2,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
  isActive: boolean;
  sheetMembers: Array<{ sheet: { id: string; name: string } }>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function AdminUsersClient({ user }: { user: NavUser }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [sheets, setSheets] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/sheets"),
      ]);
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsers(uData.users || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        setSheets(sData.sheets || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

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

  function openCreate() {
    setEditingUser(null);
    setError(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("EDITOR");
    setSelectedSheets([]);
    setModalOpen(true);
  }

  function openEdit(u: UserRow) {
    setEditingUser(u);
    setError(null);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setRole(u.role);
    setSelectedSheets(u.sheetMembers.map((m) => m.sheet.id));
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : "/api/users";
      const method = editingUser ? "PATCH" : "POST";
      const payload = editingUser
        ? {
            name,
            role,
            ...(password.trim() ? { password } : {}),
            sheetIds: role === "EDITOR" ? selectedSheets : [],
          }
        : {
            name,
            email,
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
        setError(data.error || "Failed to save user");
        return;
      }

      setModalOpen(false);
      showToast(editingUser ? "User updated" : "User account created");
      fetchAll();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(u: UserRow) {
    const res = await fetch(`/api/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (res.ok) {
      showToast(u.isActive ? `${u.name} disabled` : `${u.name} enabled`);
      fetchAll();
    }
  }

  return (
    <AppShell
      user={user}
      title="Users & Sheet Access"
      subtitle="Create editor accounts and assign sheet-level permissions"
      headerRight={
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#195741]"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add User</span>
        </button>
      }
    >
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#142C25] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#86EFAC]" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Compact Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Total Users</p>
              <p className="text-xl font-bold text-[#142C25]">{stats.total}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Admins</p>
              <p className="text-xl font-bold text-[#142C25]">{stats.admins}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F7F6] text-[#142C25]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Editors</p>
              <p className="text-xl font-bold text-[#142C25]">{stats.editors}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#1F6B50]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">Active</p>
              <p className="text-xl font-bold text-[#142C25]">{stats.active}</p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Assigned Sheets</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E7]">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-4 w-full rounded bg-[#F5F7F6]" />
                      </td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-[#64748B]"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="transition hover:bg-[#F5F7F6]/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F3ED] text-xs font-semibold text-[#1F6B50]">
                            {getInitials(u.name)}
                          </div>
                          <div>
                            <p className="font-medium text-[#142C25]">{u.name}</p>
                            <p className="text-xs text-[#64748B]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            u.role === "ADMIN"
                              ? "bg-[#E8F3ED] text-[#1F6B50]"
                              : "bg-[#F5F7F6] text-[#142C25]"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {u.role === "ADMIN" ? (
                          <span className="rounded-full bg-[#E8F3ED] px-2.5 py-0.5 text-xs font-medium text-[#1F6B50]">
                            All Sheets
                          </span>
                        ) : u.sheetMembers.length === 0 ? (
                          <span className="text-xs text-[#64748B]">
                            No sheets assigned
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {u.sheetMembers.map((m) => (
                              <span
                                key={m.sheet.id}
                                className="rounded-md border border-[#E5E9E7] bg-[#F5F7F6] px-2 py-0.5 text-xs font-medium text-[#142C25]"
                              >
                                {m.sheet.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => toggleActive(u)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                            u.isActive
                              ? "bg-[#E8F3ED] text-[#1F6B50] hover:bg-[#d7ebdf]"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                          title="Click to toggle status"
                        >
                          {u.isActive ? "Active" : "Disabled"}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          onClick={() => openEdit(u)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E9E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#142C25] transition hover:bg-[#F5F7F6]"
                        >
                          <Edit2 className="h-3.5 w-3.5 text-[#1F6B50]" />
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E9E7] bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#142C25]">
                  {editingUser ? "Edit User & Access" : "Create User"}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {editingUser
                    ? "Update role, password, or assigned sheets."
                    : "Create a new Admin or Editor account."}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5F7F6]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Arif Hossain"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="user@eezzyfashion.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  {editingUser ? "New Password (optional)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={6}
                  placeholder={editingUser ? "Leave blank to keep current" : "Minimum 6 characters"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50] focus:ring-2 focus:ring-[#E8F3ED]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#142C25]">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "ADMIN" | "EDITOR")}
                  className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                >
                  <option value="EDITOR">Editor (Assigned sheets only)</option>
                  <option value="ADMIN">Admin (Full access)</option>
                </select>
              </div>

              {role === "EDITOR" && (
                <div className="space-y-2 rounded-xl border border-[#E5E9E7] bg-[#F5F7F6]/60 p-3.5">
                  <p className="text-xs font-semibold text-[#142C25]">
                    Assign Sheet Access
                  </p>
                  {sheets.length === 0 ? (
                    <p className="text-xs text-[#64748B]">No active sheets available.</p>
                  ) : (
                    <div className="max-h-40 space-y-1.5 overflow-y-auto">
                      {sheets.map((s) => (
                        <label
                          key={s.id}
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-[#142C25] transition hover:bg-[#E8F3ED]/60"
                        >
                          <input
                            type="checkbox"
                            checked={selectedSheets.includes(s.id)}
                            onChange={(e) =>
                              setSelectedSheets((prev) =>
                                e.target.checked
                                  ? [...prev, s.id]
                                  : prev.filter((id) => id !== s.id)
                              )
                            }
                            className="h-3.5 w-3.5 accent-[#1F6B50]"
                          />
                          {s.name}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-4 py-2 text-sm font-medium text-[#142C25] hover:bg-[#F5F7F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1F6B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#195741] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
