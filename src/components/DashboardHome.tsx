"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { CreateSheetDrawer, CreatedSheetResult } from "@/components/CreateSheetDrawer";
import { Button, ConfirmDialog, Toast } from "@/components/ui";
import { WorkspaceHeader, WorkspaceUser } from "@/components/dashboard/WorkspaceHeader";
import { DashboardIntro } from "@/components/dashboard/DashboardIntro";
import { SummaryCard } from "@/components/dashboard/SummaryCard";
import {
  SheetSortOption,
  SheetToolbar,
  SheetViewMode,
} from "@/components/dashboard/SheetToolbar";
import { DashboardSheetItem, SheetCard } from "@/components/dashboard/SheetCard";
import { CreateSheetCard } from "@/components/dashboard/CreateSheetCard";
import { SheetList } from "@/components/dashboard/SheetList";

export type DashboardSheetCard = DashboardSheetItem;

function formatTwoDigit(value: number): string {
  return String(value).padStart(2, "0");
}

function getDhakaGreeting(): string {
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    hour12: false,
  }).format(new Date());
  const hour = Number.parseInt(hourStr, 10);
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getGreetingName(user: WorkspaceUser): string {
  const raw = (user.name || user.email?.split("@")[0] || "there").trim();
  if (raw.toLowerCase() === "system administrator") return "Admin";
  return raw.split(/\s+/)[0];
}

export function DashboardHome({
  user,
  initialSheets,
}: {
  user: WorkspaceUser;
  initialSheets: DashboardSheetItem[];
}) {
  const router = useRouter();
  const isAdmin = user.role === "ADMIN";
  const [sheets, setSheets] = useState<DashboardSheetItem[]>(initialSheets);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SheetSortOption>("default");
  const [viewMode, setViewMode] = useState<SheetViewMode>("grid");

  const [createOpen, setCreateOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<DashboardSheetItem | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DashboardSheetItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const greeting = useMemo(() => getDhakaGreeting(), []);
  const greetingName = useMemo(() => getGreetingName(user), [user]);

  const totalOrders = useMemo(
    () => sheets.reduce((sum, s) => sum + s.orderCount, 0),
    [sheets]
  );

  const visibleSheets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? sheets.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            (s.description || "").toLowerCase().includes(q)
        )
      : sheets;

    const list = [...filtered];
    if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "name-desc") list.sort((a, b) => b.name.localeCompare(a.name));
    if (sort === "orders-desc") list.sort((a, b) => b.orderCount - a.orderCount);
    if (sort === "orders-asc") list.sort((a, b) => a.orderCount - b.orderCount);
    return list;
  }, [sheets, search, sort]);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  function handleCreatedSheet(sheet: CreatedSheetResult) {
    setSheets((prev) => [
      ...prev,
      {
        id: sheet.id,
        name: sheet.name,
        slug: sheet.slug,
        description: sheet.description ?? null,
        orderCount: 0,
      },
    ]);
    notify(`Created "${sheet.name}"`, "success");
    router.refresh();
  }

  async function handleDuplicateSheet(sheet: DashboardSheetItem) {
    try {
      const res = await fetch(`/api/sheets/${sheet.id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(data.error || "Could not duplicate sheet", "error");
        return;
      }
      setSheets((prev) => [
        ...prev,
        {
          id: data.sheet.id,
          name: data.sheet.name,
          slug: data.sheet.slug,
          description: data.sheet.description ?? null,
          orderCount: 0,
        },
      ]);
      notify(`Duplicated "${sheet.name}"`, "success");
      router.refresh();
    } catch {
      notify("Network error while duplicating sheet", "error");
    }
  }

  async function handleConfirmArchive() {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      const res = await fetch(`/api/sheets/${archiveTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not archive sheet", "error");
        return;
      }
      setSheets((prev) => prev.filter((s) => s.id !== archiveTarget.id));
      notify(`Archived "${archiveTarget.name}"`, "success");
      setArchiveTarget(null);
      router.refresh();
    } catch {
      notify("Network error while archiving sheet", "error");
    } finally {
      setArchiving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/sheets/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error || "Could not delete sheet", "error");
        return;
      }
      setSheets((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      notify(`Deleted "${deleteTarget.name}"`, "success");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      notify("Network error while deleting sheet", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <WorkspaceHeader user={user} />

      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      <main className="mx-auto w-full max-w-[1920px] space-y-[clamp(20px,1.75vw,32px)] px-[clamp(16px,3.125vw,60px)] pb-[clamp(28px,2.5vw,48px)] pt-[clamp(20px,1.75vw,34px)]">
        {/* Welcome & Actions */}
        <DashboardIntro
          greeting={greeting}
          name={greetingName}
          isAdmin={isAdmin}
          onCreateSheet={() => setCreateOpen(true)}
        />

        {/* Summary Row (3 equal panels) */}
        <section
          aria-label="Workspace summary"
          className="grid grid-cols-1 gap-[clamp(14px,1.25vw,24px)] md:grid-cols-3"
        >
          <SummaryCard
            title="Accessible Sheets"
            value={formatTwoDigit(sheets.length)}
            subtitle={isAdmin ? "Active order sheets" : "Assigned order sheets"}
            imageSrc="/eezzyfashion/illustrations/summary-accessible-sheets.png"
            imageAlt="Accessible sheets illustration"
            imageWidth={408}
            imageHeight={331}
            priority
          />
          <SummaryCard
            title="Total Orders"
            value={formatTwoDigit(totalOrders)}
            subtitle={isAdmin ? "Across all sheets" : "Across assigned sheets"}
            imageSrc="/eezzyfashion/illustrations/summary-total-orders.png"
            imageAlt="Total orders illustration"
            imageWidth={374}
            imageHeight={377}
            priority
          />
          <SummaryCard
            title="Access Level"
            value={isAdmin ? "Admin" : "Editor"}
            subtitle={isAdmin ? "Full workspace access" : "Assigned sheet access"}
            imageSrc="/eezzyfashion/illustrations/summary-access-level.png"
            imageAlt="Access level shield illustration"
            imageWidth={334}
            imageHeight={386}
            priority
          />
        </section>

        {/* Order Sheets Section */}
        <section
          aria-label="Order sheets"
          className="space-y-[clamp(14px,1.1vw,20px)]"
        >
          <SheetToolbar
            count={visibleSheets.length}
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />

          {sheets.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-create-border bg-create-tile px-6 py-16 text-center">
              <h3 className="text-lg font-semibold text-ink">
                No Order Sheets Available
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                {isAdmin
                  ? "Create your first sheet to start organizing customer orders."
                  : "Ask an administrator to assign you access to a sheet."}
              </p>
              {isAdmin && (
                <Button
                  className="mt-5"
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setCreateOpen(true)}
                >
                  Create New Sheet
                </Button>
              )}
            </div>
          ) : visibleSheets.length === 0 ? (
            <div className="rounded-[18px] border border-line bg-surface px-6 py-14 text-center shadow-[var(--shadow-card)]">
              <Search className="mx-auto mb-3 h-7 w-7 text-ink-subtle" />
              <h3 className="text-base font-semibold text-ink">
                No matching sheets
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                No order sheets matched &ldquo;{search}&rdquo;.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setSearch("")}
              >
                Clear Search
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-[clamp(14px,1.25vw,24px)] md:grid-cols-2 lg:grid-cols-3">
              {visibleSheets.map((sheet, idx) => (
                <SheetCard
                  key={sheet.id}
                  sheet={sheet}
                  isAdmin={isAdmin}
                  priority={idx < 6}
                  onDuplicate={isAdmin ? handleDuplicateSheet : undefined}
                  onArchive={isAdmin ? (s) => setArchiveTarget(s) : undefined}
                  onDelete={isAdmin ? (s) => setDeleteTarget(s) : undefined}
                />
              ))}
              {isAdmin && (
                <CreateSheetCard onClick={() => setCreateOpen(true)} />
              )}
            </div>
          ) : (
            <SheetList
              sheets={visibleSheets}
              isAdmin={isAdmin}
              onCreateSheet={() => setCreateOpen(true)}
            />
          )}
        </section>
      </main>

      {/* Shared Create Sheet Drawer */}
      <CreateSheetDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreatedSheet}
      />

      {/* Archive Confirmation */}
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
        loading={archiving}
        tone="amber"
        title="Archive sheet?"
        confirmLabel="Archive"
        message={
          <>
            Archive <strong>{archiveTarget?.name}</strong>? Existing orders stay preserved and you can restore it from Manage Fields anytime.
          </>
        }
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        tone="danger"
        title="Delete sheet?"
        confirmLabel="Delete sheet"
        message={
          <>
            Delete <strong>{deleteTarget?.name}</strong>? It will be removed from the sheet list for all users.
          </>
        }
      />
    </div>
  );
}
