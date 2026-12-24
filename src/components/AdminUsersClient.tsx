"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
  isActive: boolean;
  sheetMembers: Array<{ sheet: { id: string; name: string } }>;
}

export function AdminUsersClient({ user }: { user: NavUser }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [sheets, setSheets] = useState<Array<{ id: string; name: string }>>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);

  const fetchAll = useCallback(async () => {
    const [uRes, sRes] = await Promise.all([fetch("/api/users"), fetch("/api/sheets")]);
    if (uRes.ok) {
      const uData = await uRes.json();
      setUsers(uData.users || []);
    }
    if (sRes.ok) {
      const sData = await sRes.json();
      setSheets(sData.sheets || []);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, sheetIds: selectedSheets }),
    });
    if (res.ok) {
      setModalOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      setSelectedSheets([]);
      fetchAll();
    }
  }

  async function toggleActive(u: UserRow) {
    await fetch(`/api/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    fetchAll();
  }

  return (
    <AppShell
      user={user}
      title="Users & Sheet Access"
      headerRight={
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      }
    >
      <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase text-[#64748B]">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Assigned Sheets</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9E7]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-xs text-[#64748B]">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded bg-[#E8F3ED] px-2 py-0.5 text-xs font-semibold text-[#1F6B50]">
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#64748B]">
                  {u.role === "ADMIN"
                    ? "All Sheets"
                    : u.sheetMembers.map((m) => m.sheet.name).join(", ") || "None"}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(u)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      u.isActive ? "bg-[#E8F3ED] text-[#1F6B50]" : "bg-red-50 text-red-700"
                    }`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">Create User</h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "ADMIN" | "EDITOR")}
                className="w-full rounded-lg border border-[#E5E9E7] bg-white px-3 py-2 text-sm"
              >
                <option value="EDITOR">Editor</option>
                <option value="ADMIN">Admin</option>
              </select>
              {role === "EDITOR" && (
                <div className="space-y-1.5 rounded-lg border border-[#E5E9E7] p-3">
                  <p className="text-xs font-medium text-[#64748B]">Assign Sheets:</p>
                  {sheets.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-xs">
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
                      />
                      {s.name}
                    </label>
                  ))}
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
