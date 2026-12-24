"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Archive,
  ArchiveRestore,
  AlignLeft,
  Calendar,
  CheckSquare,
  Copy,
  ExternalLink,
  Hash,
  ListChecks,
  ListFilter,
  Lock,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Trash2,
  Type,
  Banknote,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";
import { CreateSheetDrawer, CreatedSheetResult } from "@/components/CreateSheetDrawer";
import {
  Badge,
  Button,
  ConfirmDialog,
  FieldLabel,
  Input,
  Skeleton,
  Toast,
  cn,
  getSheetAccent,
} from "@/components/ui";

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
  "Price (BDT)",
  "Status",
  "Notes",
  "Feedback",
];

interface FieldTypeOption {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FIELD_TYPE_OPTIONS: FieldTypeOption[] = [
  { value: "TEXT", label: "Text", icon: Type },
  { value: "LONG_TEXT", label: "Long text", icon: AlignLeft },
  { value: "NUMBER", label: "Number", icon: Hash },
  { value: "CURRENCY", label: "Currency (৳)", icon: Banknote },
  { value: "DATE", label: "Date", icon: Calendar },
  { value: "PHONE", label: "Phone", icon: Phone },
  { value: "EMAIL", label: "Email", icon: Mail },
  { value: "CHECKBOX", label: "Checkbox", icon: CheckSquare },
];

const FIELD_TYPE_MAP: Record<string, FieldTypeOption> = {
  ...Object.fromEntries(FIELD_TYPE_OPTIONS.map((o) => [o.value, o])),
  SINGLE_SELECT: { value: "SINGLE_SELECT", label: "Single select", icon: ListFilter },
  MULTI_SELECT: { value: "MULTI_SELECT", label: "Multi select", icon: ListChecks },
};

function getFieldTypeMeta(type: string): FieldTypeOption {
  return (
    FIELD_TYPE_MAP[type] ?? {
      value: type,
      label: type.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
      icon: Type,
    }
  );
}

export function AdminSheetsClient({ user }: { user: NavUser }) {
  const [sheets, setSheets] = useState<SheetRow[]>([]);
  const [loadingSheets, setLoadingSheets] = useState(true);
  const [sheetsError, setSheetsError] = useState<string | null>(null);

  const [tab, setTab] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [selectedSheetId, setSelectedSheetId] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const [attributes, setAttributes] = useState<AttrRow[]>([]);
  const [loadingAttrs, setLoadingAttrs] = useState(false);
  const [attrsError, setAttrsError] = useState<string | null>(null);

  // Add field form
  const [attrLabel, setAttrLabel] = useState("");
  const [attrType, setAttrType] = useState("TEXT");
  const [attrRequired, setAttrRequired] = useState(false);
  const [addingAttr, setAddingAttr] = useState(false);
  const [attrFormError, setAttrFormError] = useState<string | null>(null);

  // Drawers, menus & dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<SheetRow | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [deleteAttrTarget, setDeleteAttrTarget] = useState<AttrRow | null>(null);
  const [deletingAttr, setDeletingAttr] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const attrInputRef = useRef<HTMLInputElement>(null);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  const fetchSheets = useCallback(async () => {
    setSheetsError(null);
    setLoadingSheets(true);
    try {
      const res = await fetch("/api/sheets?includeArchived=true");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSheetsError(data.error || "Could not load sheets.");
        return;
      }
      const data = await res.json();
      const list: SheetRow[] = data.sheets || [];
      setSheets(list);
      setSelectedSheetId((prev) => {
        if (prev && list.some((s) => s.id === prev)) return prev;
        const firstActive = list.find((s) => !s.isArchived);
        return firstActive?.id ?? list[0]?.id ?? null;
      });
    } catch {
      setSheetsError("Network error while loading sheets.");
    } finally {
      setLoadingSheets(false);
    }
  }, []);

  const fetchAttributes = useCallback(async (sheetId: string) => {
    setAttrsError(null);
    setLoadingAttrs(true);
    try {
      const res = await fetch(`/api/sheets/${sheetId}/attributes`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setAttrsError(data.error || "Could not load fields.");
        setAttributes([]);
        return;
      }
      const data = await res.json();
      setAttributes(data.attributes || []);
    } catch {
      setAttrsError("Network error while loading fields.");
    } finally {
      setLoadingAttrs(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/sheets?includeArchived=true");
        if (!active) return;
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setSheetsError(data.error || "Could not load sheets.");
          return;
        }
        const data = await res.json();
        if (!active) return;
        const list: SheetRow[] = data.sheets || [];
        setSheets(list);
        setSelectedSheetId((prev) => {
          if (prev && list.some((s) => s.id === prev)) return prev;
          const firstActive = list.find((s) => !s.isArchived);
          return firstActive?.id ?? list[0]?.id ?? null;
        });
      } catch {
        if (active) setSheetsError("Network error while loading sheets.");
      } finally {
        if (active) setLoadingSheets(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedSheetId) {
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/sheets/${selectedSheetId}/attributes`);
        if (!active) return;
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setAttrsError(data.error || "Could not load fields.");
          setAttributes([]);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setAttrsError(null);
        setAttributes(data.attributes || []);
      } catch {
        if (active) setAttrsError("Network error while loading fields.");
      } finally {
        if (active) setLoadingAttrs(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedSheetId]);

  useEffect(() => {
    if (!openMenuId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenuId]);

  const activeCount = useMemo(
    () => sheets.filter((s) => !s.isArchived).length,
    [sheets]
  );
  const archivedCount = useMemo(
    () => sheets.filter((s) => s.isArchived).length,
    [sheets]
  );

  const visibleSheets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sheets.filter((s) => {
      const matchesTab = tab === "active" ? !s.isArchived : s.isArchived;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q)
      );
    });
  }, [sheets, tab, search]);

  const selectedSheet = useMemo(
    () => sheets.find((s) => s.id === selectedSheetId) ?? null,
    [sheets, selectedSheetId]
  );

  function handleSelectSheet(sheet: SheetRow) {
    if (sheet.id !== selectedSheetId) {
      setLoadingAttrs(true);
      setAttrsError(null);
      setSelectedSheetId(sheet.id);
    }
    setMobileShowDetail(true);
    setAttrFormError(null);
    setOpenMenuId(null);
  }

  function handleCreatedSheet(created: CreatedSheetResult) {
    const newRow: SheetRow = {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description ?? null,
      isArchived: false,
      _count: { orders: 0, members: 0 },
    };
    setSheets((prev) => [...prev, newRow]);
    setTab("active");
    setSearch("");
    setSelectedSheetId(created.id);
    setMobileShowDetail(true);
    notify(`Created "${created.name}"`, "success");
    setTimeout(() => attrInputRef.current?.focus(), 200);
  }

  async function handleDuplicate(sheet: SheetRow) {
    setOpenMenuId(null);
    try {
      const res = await fetch(`/api/sheets/${sheet.id}/duplicate`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not duplicate sheet", "error");
        return;
      }
      const data = await res.json();
      notify(`Duplicated "${sheet.name}"`, "success");
      await fetchSheets();
      if (data.sheet?.id) {
        setTab("active");
        setSelectedSheetId(data.sheet.id);
      }
    } catch {
      notify("Network error while duplicating sheet", "error");
    }
  }

  async function handleConfirmArchive() {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      const nextArchived = !archiveTarget.isArchived;
      const res = await fetch(`/api/sheets/${archiveTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: nextArchived }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not update sheet status", "error");
        return;
      }
      setSheets((prev) =>
        prev.map((s) =>
          s.id === archiveTarget.id ? { ...s, isArchived: nextArchived } : s
        )
      );
      notify(
        nextArchived
          ? `Archived "${archiveTarget.name}"`
          : `Restored "${archiveTarget.name}"`,
        "success"
      );
      setArchiveTarget(null);
    } catch {
      notify("Network error while updating sheet", "error");
    } finally {
      setArchiving(false);
    }
  }

  async function handleAddAttribute(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSheet) return;
    const label = attrLabel.trim();
    if (!label) {
      setAttrFormError("Enter a field label.");
      attrInputRef.current?.focus();
      return;
    }

    setAttrFormError(null);
    setAddingAttr(true);
    try {
      const res = await fetch(`/api/sheets/${selectedSheet.id}/attributes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          type: attrType,
          isRequired: attrRequired,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAttrFormError(data.error || "Could not add field.");
        return;
      }
      setAttrLabel("");
      setAttrRequired(false);
      notify(`Added field "${label}"`, "success");
      await fetchAttributes(selectedSheet.id);
    } catch {
      setAttrFormError("Network error while adding field.");
    } finally {
      setAddingAttr(false);
    }
  }

  async function handleConfirmDeleteAttr() {
    if (!selectedSheet || !deleteAttrTarget) return;
    setDeletingAttr(true);
    try {
      const res = await fetch(
        `/api/sheets/${selectedSheet.id}/attributes/${deleteAttrTarget.id}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not delete field", "error");
        return;
      }
      setAttributes((prev) => prev.filter((a) => a.id !== deleteAttrTarget.id));
      notify(`Removed field "${deleteAttrTarget.label}"`, "success");
      setDeleteAttrTarget(null);
    } catch {
      notify("Network error while deleting field", "error");
    } finally {
      setDeletingAttr(false);
    }
  }

  return (
    <AppShell
      user={user}
      title="Sheets & Fields"
      subtitle="Manage order sheets and their custom fields"
      headerRight={
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setCreateOpen(true)}
        >
          New sheet
        </Button>
      }
    >
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      {/* Master-Detail Workspace */}
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="grid min-h-[640px] grid-cols-1 lg:grid-cols-12">
          {/* LEFT: Master Sheet List */}
          <section
            aria-label="Sheet list"
            className={cn(
              "flex flex-col border-b border-line bg-surface-tint/40 lg:col-span-5 lg:border-b-0 lg:border-r xl:col-span-4",
              mobileShowDetail ? "hidden lg:flex" : "flex"
            )}
          >
            {/* Search & Tabs */}
            <div className="space-y-3 border-b border-line bg-surface px-4 pt-4 pb-0">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search sheets..."
                  aria-label="Search sheets"
                  className="h-9 w-full rounded-lg border border-line bg-surface-tint/60 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle transition focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div className="flex items-center gap-5" role="tablist" aria-label="Sheet status">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "active"}
                  onClick={() => setTab("active")}
                  className={cn(
                    "cursor-pointer border-b-2 pb-2.5 text-xs font-semibold transition",
                    tab === "active"
                      ? "border-brand text-brand"
                      : "border-transparent text-ink-muted hover:text-ink"
                  )}
                >
                  Active
                  <span
                    className={cn(
                      "ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      tab === "active"
                        ? "bg-brand-soft text-brand"
                        : "bg-surface-sunken text-ink-muted"
                    )}
                  >
                    {activeCount}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "archived"}
                  onClick={() => setTab("archived")}
                  className={cn(
                    "cursor-pointer border-b-2 pb-2.5 text-xs font-semibold transition",
                    tab === "archived"
                      ? "border-brand text-brand"
                      : "border-transparent text-ink-muted hover:text-ink"
                  )}
                >
                  Archived
                  <span
                    className={cn(
                      "ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      tab === "archived"
                        ? "bg-brand-soft text-brand"
                        : "bg-surface-sunken text-ink-muted"
                    )}
                  >
                    {archivedCount}
                  </span>
                </button>
              </div>
            </div>

            {/* List Body */}
            <div className="flex-1 divide-y divide-line-soft overflow-y-auto">
              {loadingSheets ? (
                <div className="space-y-4 p-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-3/5" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                  ))}
                </div>
              ) : sheetsError ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-medium text-danger-ink">{sheetsError}</p>
                  <Button
                    variant="outline"
                    size="xs"
                    className="mt-3"
                    onClick={fetchSheets}
                  >
                    Retry
                  </Button>
                </div>
              ) : visibleSheets.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-sm font-semibold text-ink">
                    {search.trim()
                      ? "No matching sheets"
                      : tab === "archived"
                      ? "No archived sheets"
                      : "No active sheets"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {search.trim()
                      ? `Nothing matched "${search}".`
                      : tab === "archived"
                      ? "Archived sheets appear here and can be restored anytime."
                      : "Create your first sheet to get started."}
                  </p>
                  {search.trim() ? (
                    <Button
                      variant="outline"
                      size="xs"
                      className="mt-4"
                      onClick={() => setSearch("")}
                    >
                      Clear search
                    </Button>
                  ) : tab === "active" ? (
                    <Button
                      variant="primary"
                      size="xs"
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                      className="mt-4"
                      onClick={() => setCreateOpen(true)}
                    >
                      New sheet
                    </Button>
                  ) : null}
                </div>
              ) : (
                visibleSheets.map((s) => {
                  const isSelected = selectedSheetId === s.id;
                  const accent = getSheetAccent(s.id);
                  const menuOpen = openMenuId === s.id;

                  return (
                    <div
                      key={s.id}
                      onClick={() => handleSelectSheet(s)}
                      className={cn(
                        "group relative flex cursor-pointer items-start justify-between gap-2 px-4 py-3.5 transition-colors",
                        isSelected
                          ? "bg-brand-soft/55 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-brand"
                          : "bg-surface hover:bg-surface-tint"
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                            s.isArchived ? "bg-ink-subtle/45" : accent.dot
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                "truncate text-sm font-semibold",
                                isSelected ? "text-brand-deep" : "text-ink"
                              )}
                            >
                              {s.name}
                            </p>
                            {s.isArchived && (
                              <span className="shrink-0 rounded border border-line bg-surface-sunken px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                                Archived
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                            {s.description || "No description"}
                          </p>
                          <div className="mt-1.5 flex items-center gap-3 text-[11px] font-medium tabular-nums text-ink-subtle">
                            <span>
                              {s._count.orders} {s._count.orders === 1 ? "order" : "orders"}
                            </span>
                            <span aria-hidden="true" className="text-line-strong">
                              ·
                            </span>
                            <span>
                              {s._count.members} {s._count.members === 1 ? "editor" : "editors"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Overflow Menu */}
                      <div
                        className="relative shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenMenuId(menuOpen ? null : s.id)}
                          aria-label={`Actions for ${s.name}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          className={cn(
                            "flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-subtle transition hover:bg-surface-sunken hover:text-ink",
                            menuOpen && "bg-surface-sunken text-ink"
                          )}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {menuOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenuId(null)}
                              aria-hidden="true"
                            />
                            <div
                              role="menu"
                              className="animate-scale-in absolute right-0 z-20 mt-1 w-44 rounded-lg border border-line bg-surface p-1 shadow-[var(--shadow-elevated)]"
                            >
                              <Link
                                href={`/?sheetId=${s.id}`}
                                role="menuitem"
                                onClick={() => setOpenMenuId(null)}
                                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-ink transition hover:bg-surface-tint"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-ink-subtle" />
                                Open orders
                              </Link>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleDuplicate(s)}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-ink transition hover:bg-surface-tint"
                              >
                                <Copy className="h-3.5 w-3.5 text-ink-subtle" />
                                Duplicate
                              </button>
                              <div className="my-1 border-t border-line-soft" />
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setArchiveTarget(s);
                                }}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition",
                                  s.isArchived
                                    ? "text-brand hover:bg-brand-soft"
                                    : "text-amber-ink hover:bg-amber-soft"
                                )}
                              >
                                {s.isArchived ? (
                                  <>
                                    <ArchiveRestore className="h-3.5 w-3.5" />
                                    Restore sheet
                                  </>
                                ) : (
                                  <>
                                    <Archive className="h-3.5 w-3.5" />
                                    Archive sheet
                                  </>
                                )}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT: Selected Sheet Detail Panel */}
          <section
            aria-label="Sheet details"
            className={cn(
              "flex flex-col bg-surface lg:col-span-7 xl:col-span-8",
              mobileShowDetail ? "flex" : "hidden lg:flex"
            )}
          >
            {!selectedSheet ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <p className="text-sm font-semibold text-ink">No sheet selected</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Select a sheet from the list to configure its fields.
                </p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col">
                {/* Mobile Back Bar */}
                <div className="border-b border-line-soft bg-surface-tint px-4 py-2.5 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-brand"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    All sheets
                  </button>
                </div>

                {/* Sheet Detail Header */}
                <div className="flex flex-col gap-4 border-b border-line px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-3 w-3 shrink-0 rounded-full",
                          selectedSheet.isArchived
                            ? "bg-ink-subtle/45"
                            : getSheetAccent(selectedSheet.id).dot
                        )}
                      />
                      <h2 className="text-xl font-bold tracking-tight text-ink">
                        {selectedSheet.name}
                      </h2>
                      <Badge
                        variant={selectedSheet.isArchived ? "neutral" : "emerald"}
                        dot
                      >
                        {selectedSheet.isArchived ? "Archived" : "Active"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">
                      {selectedSheet.description || "No description added for this sheet."}
                    </p>
                    <p className="mt-2 text-xs font-medium tabular-nums text-ink-subtle">
                      {selectedSheet._count.orders}{" "}
                      {selectedSheet._count.orders === 1 ? "order" : "orders"}
                      <span className="mx-2 text-line-strong">·</span>
                      {selectedSheet._count.members}{" "}
                      {selectedSheet._count.members === 1 ? "assigned editor" : "assigned editors"}
                      <span className="mx-2 text-line-strong">·</span>
                      {attributes.length}{" "}
                      {attributes.length === 1 ? "custom field" : "custom fields"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/?sheetId=${selectedSheet.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink transition hover:border-brand/50 hover:bg-surface-tint hover:text-brand"
                    >
                      Open orders
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Content Sections */}
                <div className="flex-1 divide-y divide-line-soft px-6 py-2">
                  {/* Default Locked Fields */}
                  <div className="py-5">
                    <div className="mb-2.5 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-ink-subtle" />
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Default fields (locked)
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {DEFAULT_FIELDS.map((field, i) => (
                        <span key={field}>
                          <span className="font-medium text-ink-soft">{field}</span>
                          {i < DEFAULT_FIELDS.length - 1 && (
                            <span className="mx-1.5 text-line-strong">·</span>
                          )}
                        </span>
                      ))}
                    </p>
                  </div>

                  {/* Custom Fields Table */}
                  <div className="py-5">
                    <div className="mb-3 flex items-baseline justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          Custom fields
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Extra columns captured only on {selectedSheet.name}.
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-ink-subtle">
                        {attributes.length} total
                      </span>
                    </div>

                    {loadingAttrs ? (
                      <div className="space-y-2.5 rounded-lg border border-line p-4">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    ) : attrsError ? (
                      <div className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger-ink">
                        {attrsError}
                      </div>
                    ) : attributes.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-line-strong bg-surface-tint/50 px-4 py-7 text-center">
                        <p className="text-sm font-medium text-ink">
                          No custom fields yet
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Use the form below to add fields like Courier, Size, or Advance Payment.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-lg border border-line">
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-line bg-surface-tint text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                                <th className="px-4 py-2.5">Label</th>
                                <th className="px-4 py-2.5">Type</th>
                                <th className="px-4 py-2.5">Requirement</th>
                                <th className="px-4 py-2.5 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-line-soft">
                              {attributes.map((attr) => {
                                const meta = getFieldTypeMeta(attr.type);
                                const TypeIcon = meta.icon;
                                return (
                                  <tr
                                    key={attr.id}
                                    className="transition-colors hover:bg-surface-tint/60"
                                  >
                                    <td className="px-4 py-3 font-medium text-ink">
                                      {attr.label}
                                    </td>
                                    <td className="px-4 py-3">
                                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
                                        <TypeIcon className="h-3.5 w-3.5 text-ink-subtle" />
                                        {meta.label}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3">
                                      {attr.isRequired ? (
                                        <Badge variant="amber" pill={false}>
                                          Required
                                        </Badge>
                                      ) : (
                                        <span className="text-xs text-ink-subtle">
                                          Optional
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      <button
                                        type="button"
                                        onClick={() => setDeleteAttrTarget(attr)}
                                        aria-label={`Delete ${attr.label}`}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-subtle transition hover:bg-danger-soft hover:text-danger-ink"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span className="hidden sm:inline">Delete</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Add Field Form */}
                  <div className="py-5">
                    <h3 className="mb-3 text-sm font-semibold text-ink">
                      Add a field
                    </h3>
                    <form
                      onSubmit={handleAddAttribute}
                      noValidate
                      className="rounded-lg border border-line bg-surface-tint/60 p-4"
                    >
                      {attrFormError && (
                        <div className="mb-3 rounded-md border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
                          {attrFormError}
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="max-w-sm">
                          <FieldLabel htmlFor="attr-label" required>
                            Field label
                          </FieldLabel>
                          <Input
                            ref={attrInputRef}
                            id="attr-label"
                            value={attrLabel}
                            onChange={(e) => {
                              setAttrLabel(e.target.value);
                              if (attrFormError) setAttrFormError(null);
                            }}
                            placeholder="e.g. Courier name"
                          />
                        </div>

                        <div>
                          <FieldLabel>Field type</FieldLabel>
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {FIELD_TYPE_OPTIONS.map((opt) => {
                              const OptIcon = opt.icon;
                              const active = attrType === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setAttrType(opt.value)}
                                  className={cn(
                                    "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition",
                                    active
                                      ? "border-brand bg-brand-soft text-brand"
                                      : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                                  )}
                                >
                                  <OptIcon className="h-3.5 w-3.5 shrink-0" />
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-3.5">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={attrRequired}
                            onClick={() => setAttrRequired((r) => !r)}
                            className={cn(
                              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
                              attrRequired ? "bg-brand" : "bg-line-strong"
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform",
                                attrRequired ? "translate-x-4" : "translate-x-0"
                              )}
                            />
                          </button>
                          <span className="text-xs font-medium text-ink-soft">
                            Required when creating an order
                          </span>
                        </label>

                        <Button
                          type="submit"
                          variant="outline"
                          size="sm"
                          loading={addingAttr}
                          leftIcon={<Plus className="h-3.5 w-3.5" />}
                        >
                          Add field
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Shared Create Sheet Drawer */}
      <CreateSheetDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreatedSheet}
      />

      {/* Archive / Restore Confirmation */}
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
        loading={archiving}
        tone={archiveTarget?.isArchived ? "brand" : "amber"}
        title={archiveTarget?.isArchived ? "Restore sheet?" : "Archive sheet?"}
        confirmLabel={archiveTarget?.isArchived ? "Restore" : "Archive"}
        message={
          archiveTarget?.isArchived ? (
            <>
              Restore <strong>{archiveTarget.name}</strong> to the active sheet list? Editors assigned to it will see it again.
            </>
          ) : (
            <>
              Archive <strong>{archiveTarget?.name}</strong>? Existing orders stay preserved, and you can restore the sheet anytime.
            </>
          )
        }
      />

      {/* Delete Custom Field Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteAttrTarget)}
        onClose={() => setDeleteAttrTarget(null)}
        onConfirm={handleConfirmDeleteAttr}
        loading={deletingAttr}
        tone="danger"
        title="Delete custom field?"
        confirmLabel="Delete field"
        message={
          <>
            Remove <strong>{deleteAttrTarget?.label}</strong> from{" "}
            <strong>{selectedSheet?.name}</strong>? Saved values for this field will also be deleted.
          </>
        }
      />
    </AppShell>
  );
}
