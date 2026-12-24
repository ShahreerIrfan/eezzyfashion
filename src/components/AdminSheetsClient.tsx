"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Archive,
  Trash2,
  Plus,
  Settings2,
  ExternalLink,
  Layers,
  X,
  CheckCircle2,
} from "lucide-react";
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

const DEFAULT_FIELDS = [
  "Order ID",
  "Order Date",
  "Customer Name",
  "Phone Number",
  "Delivery Address",
  "Ordered Items",
  "Price",
  "Status",
  "Notes",
  "Feedback",
];

export function AdminSheetsClient({ user }: { user: NavUser }) {
  const [sheets, setSheets] = useState<SheetRow[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<SheetRow | null>(null);
  const [attributes, setAttributes] = useState<AttrRow[]>([]);
  const [attrLabel, setAttrLabel] = useState("");
  const [attrType, setAttrType] = useState("TEXT");
  const [attrRequired, setAttrRequired] = useState(false);

  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [newSheetName, setNewSheetName] = useState("");
  const [newSheetDesc, setNewSheetDesc] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const loadAttributes = useCallback(async (sheet: SheetRow) => {
    setSelectedSheet(sheet);
    const res = await fetch(`/api/sheets/${sheet.id}/attributes`);
    if (res.ok) {
      const data = await res.json();
      setAttributes(data.attributes || []);
    }
  }, []);

  const fetchSheets = useCallback(async () => {
    const res = await fetch("/api/sheets?includeArchived=true");
    if (res.ok) {
      const data = await res.json();
      const list: SheetRow[] = data.sheets || [];
      setSheets(list);
      if (list.length > 0 && !selectedSheet) {
        loadAttributes(list[0]);
      }
    }
  }, [selectedSheet, loadAttributes]);

  useEffect(() => {
    fetchSheets();
  }, [fetchSheets]);

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSheetName, description: newSheetDesc }),
    });
    if (res.ok) {
      setNewSheetName("");
      setNewSheetDesc("");
      setAddSheetOpen(false);
      showToast("Sheet created");
      fetchSheets();
    }
  }

  async function handleDuplicate(sheetId: string) {
    const res = await fetch(`/api/sheets/${sheetId}/duplicate`, { method: "POST" });
    if (res.ok) {
      showToast("Sheet duplicated");
      fetchSheets();
    }
  }

  async function handleArchive(sheet: SheetRow) {
    const res = await fetch(`/api/sheets/${sheet.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !sheet.isArchived }),
    });
    if (res.ok) {
      showToast(sheet.isArchived ? "Sheet restored" : "Sheet archived");
      fetchSheets();
    }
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
      setAttrRequired(false);
      showToast("Custom field added");
      loadAttributes(selectedSheet);
    }
  }

  async function handleDeleteAttribute(attrId: string) {
    if (!selectedSheet) return;
    const res = await fetch(`/api/sheets/${selectedSheet.id}/attributes/${attrId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Custom field removed");
      loadAttributes(selectedSheet);
    }
  }

  return (
    <AppShell
      user={user}
      title="Sheets & Custom Fields"
      headerRight={
        <button
          onClick={() => setAddSheetOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-[#195741]"
        >
          <Plus className="h-4 w-4" />
          New Sheet
        </button>
      }
    >
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-[#142C25] px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#86EFAC]" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Sheets List */}
        <div className="rounded-xl border border-[#E5E9E7] bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E5E9E7] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142C25]">
              All Sheets ({sheets.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E5E9E7]">
            {sheets.map((s) => {
              const isSelected = selectedSheet?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => loadAttributes(s)}
                  className={`flex cursor-pointer items-center justify-between px-5 py-3.5 transition ${
                    isSelected
                      ? "border-l-4 border-l-[#1F6B50] bg-[#E8F3ED]/50"
                      : "hover:bg-[#F5F7F6]/70"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F3ED] text-[#1F6B50]">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#142C25]">{s.name}</span>
                        {s.isArchived && (
                          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                            Archived
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {s._count.orders} orders • {s._count.members} editors
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      href={`/?sheetId=${s.id}`}
                      className="rounded p-1.5 text-[#64748B] hover:bg-white hover:text-[#1F6B50]"
                      title="Open sheet orders"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleDuplicate(s.id)}
                      className="rounded p-1.5 text-[#64748B] hover:bg-white hover:text-[#142C25]"
                      title="Duplicate sheet"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleArchive(s)}
                      className="rounded p-1.5 text-[#64748B] hover:bg-amber-50 hover:text-amber-700"
                      title={s.isArchived ? "Restore" : "Archive"}
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sheet Configuration & Custom Attributes */}
        <div className="space-y-4 lg:col-span-7">
          {selectedSheet ? (
            <div className="rounded-xl border border-[#E5E9E7] bg-white p-6">
              <div className="mb-5 flex items-start justify-between border-b border-[#E5E9E7] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-[#1F6B50]" />
                    <h2 className="text-base font-semibold text-[#142C25]">
                      {selectedSheet.name} — Fields & Attributes
                    </h2>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {selectedSheet.description || "Configure custom fields for this sheet."}
                  </p>
                </div>
                <Link
                  href={`/?sheetId=${selectedSheet.id}`}
                  className="flex items-center gap-1 rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-xs font-medium text-[#142C25] hover:bg-[#F5F7F6]"
                >
                  Open Orders
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Default Fields */}
              <div className="mb-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Default Order Fields (Always Included)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_FIELDS.map((f) => (
                    <span
                      key={f}
                      className="rounded-md border border-[#E5E9E7] bg-[#F5F7F6] px-2.5 py-1 text-xs font-medium text-[#142C25]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add Custom Attribute */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Custom Sheet Fields
                </p>
                <form
                  onSubmit={handleAddAttribute}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E5E9E7] bg-[#F5F7F6]/60 p-3"
                >
                  <input
                    type="text"
                    required
                    value={attrLabel}
                    onChange={(e) => setAttrLabel(e.target.value)}
                    placeholder="Field label (e.g. Courier, Size, Color)"
                    className="min-w-[180px] flex-1 rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#1F6B50]"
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
                  <label className="flex items-center gap-1.5 px-1 text-xs font-medium text-[#142C25]">
                    <input
                      type="checkbox"
                      checked={attrRequired}
                      onChange={(e) => setAttrRequired(e.target.checked)}
                      className="accent-[#1F6B50]"
                    />
                    Required
                  </label>
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-lg bg-[#1F6B50] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#195741]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Field
                  </button>
                </form>

                <div className="divide-y divide-[#E5E9E7] rounded-lg border border-[#E5E9E7]">
                  {attributes.length === 0 ? (
                    <p className="p-6 text-center text-xs text-[#64748B]">
                      No custom fields added to this sheet yet.
                    </p>
                  ) : (
                    attributes.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between px-4 py-3 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#142C25]">{a.label}</span>
                          <span className="rounded bg-[#E8F3ED] px-2 py-0.5 text-[10px] font-semibold text-[#1F6B50]">
                            {a.type}
                          </span>
                          {a.isRequired && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                              Required
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteAttribute(a.id)}
                          className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700"
                          title="Delete field"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E5E9E7] bg-white p-12 text-center text-sm text-[#64748B]">
              Select a sheet on the left to manage its custom fields.
            </div>
          )}
        </div>
      </div>

      {addSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#142C25]">Create New Sheet</h3>
              <button onClick={() => setAddSheetOpen(false)}>
                <X className="h-4 w-4 text-[#64748B]" />
              </button>
            </div>
            <form onSubmit={handleCreateSheet} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Sheet Name *</label>
                <input
                  type="text"
                  required
                  value={newSheetName}
                  onChange={(e) => setNewSheetName(e.target.value)}
                  placeholder="e.g. Panjabi Orders"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Description</label>
                <input
                  type="text"
                  value={newSheetDesc}
                  onChange={(e) => setNewSheetDesc(e.target.value)}
                  placeholder="Optional description"
                  className="w-full rounded-lg border border-[#E5E9E7] px-3 py-2 text-sm outline-none focus:border-[#1F6B50]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSheetOpen(false)}
                  className="rounded-lg border border-[#E5E9E7] px-3 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1F6B50] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Create Sheet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
