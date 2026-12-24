"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Archive, Trash2, Plus, Settings2 } from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";

interface SheetRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isArchived: boolean;
  _count: { orders: number; members: number };
}

interface AttrRow {
  id: string;
  label: string;
  key: string;
  type: string;
  isRequired: boolean;
  showInTable: boolean;
}

export function AdminSheetsClient({ user }: { user: NavUser }) {
  const [sheets, setSheets] = useState<SheetRow[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<SheetRow | null>(null);
  const [attributes, setAttributes] = useState<AttrRow[]>([]);
  const [attrLabel, setAttrLabel] = useState("");
  const [attrType, setAttrType] = useState("TEXT");
  const [attrRequired, setAttrRequired] = useState(false);

  const fetchSheets = useCallback(async () => {
    const res = await fetch("/api/sheets?includeArchived=true");
    if (res.ok) {
      const data = await res.json();
      setSheets(data.sheets || []);
    }
  }, []);

  useEffect(() => {
    fetchSheets();
  }, [fetchSheets]);

  async function loadAttributes(sheet: SheetRow) {
    setSelectedSheet(sheet);
    const res = await fetch(`/api/sheets/${sheet.id}/attributes`);
    if (res.ok) {
      const data = await res.json();
      setAttributes(data.attributes || []);
    }
  }

  async function handleDuplicate(sheetId: string) {
    await fetch(`/api/sheets/${sheetId}/duplicate`, { method: "POST" });
    fetchSheets();
  }

  async function handleArchive(sheet: SheetRow) {
    await fetch(`/api/sheets/${sheet.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !sheet.isArchived }),
    });
    fetchSheets();
  }

  async function handleAddAttribute(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSheet) return;
    const res = await fetch(`/api/sheets/${selectedSheet.id}/attributes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: attrLabel,
        type: attrType,
        isRequired: attrRequired,
      }),
    });
    if (res.ok) {
      setAttrLabel("");
      loadAttributes(selectedSheet);
    }
  }

  async function handleDeleteAttribute(attrId: string) {
    if (!selectedSheet) return;
    await fetch(`/api/sheets/${selectedSheet.id}/attributes/${attrId}`, {
      method: "DELETE",
    });
    loadAttributes(selectedSheet);
  }

  return (
    <AppShell user={user} title="Sheets & Custom Attributes">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E9E7] bg-white">
          <div className="border-b border-[#E5E9E7] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142C25]">All Sheets</h2>
          </div>
          <div className="divide-y divide-[#E5E9E7]">
            {sheets.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <a
                    href={`/?sheetId=${s.id}`}
                    className="font-medium text-[#1F6B50] hover:underline"
                  >
                    {s.name}
                  </a>{" "}
                  {s.isArchived && (
                      <span className="ml-1.5 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
                        Archived
                      </span>
                    )}
                  <p className="text-xs text-[#64748B]">
                    {s._count.orders} orders • {s._count.members} editors
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => loadAttributes(s)}
                    className="rounded p-1.5 text-[#64748B] hover:bg-[#E8F3ED] hover:text-[#1F6B50]"
                    title="Manage custom attributes"
                  >
                    <Settings2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDuplicate(s.id)}
                    className="rounded p-1.5 text-[#64748B] hover:bg-[#F5F7F6]"
                    title="Duplicate sheet"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleArchive(s)}
                    className="rounded p-1.5 text-[#64748B] hover:bg-amber-50 hover:text-amber-700"
                    title={s.isArchived ? "Unarchive" : "Archive"}
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E9E7] bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-[#142C25]">
            {selectedSheet
              ? `Custom Attributes — ${selectedSheet.name}`
              : "Select a sheet to manage custom attributes"}
          </h2>

          {selectedSheet && (
            <div className="space-y-4">
              <form onSubmit={handleAddAttribute} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  required
                  value={attrLabel}
                  onChange={(e) => setAttrLabel(e.target.value)}
                  placeholder="Field label (e.g. Courier)"
                  className="flex-1 rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                />
                <select
                  value={attrType}
                  onChange={(e) => setAttrType(e.target.value)}
                  className="rounded-lg border border-[#E5E9E7] bg-white px-2.5 py-1.5 text-sm"
                >
                  <option value="TEXT">Text</option>
                  <option value="LONG_TEXT">Long Text</option>
                  <option value="NUMBER">Number</option>
                  <option value="CURRENCY">Currency</option>
                  <option value="DATE">Date</option>
                  <option value="CHECKBOX">Checkbox</option>
                  <option value="PHONE">Phone</option>
                  <option value="EMAIL">Email</option>
                </select>
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={attrRequired}
                    onChange={(e) => setAttrRequired(e.target.checked)}
                  />
                  Required
                </label>
                <button
                  type="submit"
                  className="flex items-center gap-1 rounded-lg bg-[#1F6B50] px-3 py-1.5 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="divide-y divide-[#E5E9E7] rounded-lg border border-[#E5E9E7]">
                {attributes.length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#64748B]">
                    No custom attributes yet. Default order fields are always included.
                  </p>
                ) : (
                  attributes.map((a) => (
                    <div key={a.id} className="flex items-center justify-between px-3 py-2.5 text-sm">
                      <div>
                        <span className="font-medium text-[#142C25]">{a.label}</span>
                        <span className="ml-2 rounded bg-[#F5F7F6] px-1.5 py-0.5 text-[10px] text-[#64748B]">
                          {a.type}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteAttribute(a.id)}
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
