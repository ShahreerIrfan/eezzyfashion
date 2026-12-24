"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  Plus,
  ArrowRight,
  Layers,
  Search,
  ClipboardList,
  ShieldCheck,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import { AppShell, NavUser } from "@/components/AppShell";
import {
  Badge,
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  StatCard,
  Textarea,
  Toast,
  cn,
  getAccentByIndex,
} from "@/components/ui";

export interface DashboardSheetCard {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  orderCount: number;
}

function getDhakaTodayLabel(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function DashboardHome({
  user,
  initialSheets,
}: {
  user: NavUser;
  initialSheets: DashboardSheetCard[];
}) {
  const router = useRouter();
  const [sheets, setSheets] = useState<DashboardSheetCard[]>(initialSheets);
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const totalOrders = useMemo(
    () => sheets.reduce((sum, s) => sum + s.orderCount, 0),
    [sheets]
  );

  const greetingName = useMemo(() => {
    const raw = (user.name || user.email?.split("@")[0] || "there").trim();
    if (raw.toLowerCase() === "system administrator") return "Admin";
    return raw.split(/\s+/)[0];
  }, [user.name, user.email]);

  const filteredSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sheets;
    return sheets.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q)
    );
  }, [sheets, query]);

  const todayLabel = useMemo(() => getDhakaTodayLabel(), []);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3200);
  }

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create sheet");
        return;
      }
      setSheets((prev) => [
        ...prev,
        {
          id: data.sheet.id,
          name: data.sheet.name,
          slug: data.sheet.slug,
          description: data.sheet.description,
          orderCount: 0,
        },
      ]);
      setName("");
      setDescription("");
      setAddOpen(false);
      notify(`Sheet "${data.sheet.name}" created`, "success");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell
      user={user}
      title="Dashboard"
      subtitle="Multi-sheet order workspace"
      headerRight={
        user.role === "ADMIN" ? (
          <Button
            variant="primary"
            size="sm"
            aria-label="New Sheet"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setError(null);
              setAddOpen(true);
            }}
            className="px-2.5 sm:px-3"
          >
            <span className="hidden sm:inline">New Sheet</span>
          </Button>
        ) : null
      }
    >
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onDismiss={() => setToast(null)}
      />

      <div className="space-y-7">
        {/* Welcome Hero Banner */}
        <section className="bg-hero-gradient relative overflow-hidden rounded-3xl px-6 py-7 text-white shadow-[var(--shadow-elevated)] sm:px-8 sm:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-brand-glow/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-indigo-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-10 hidden h-28 w-28 rotate-12 rounded-3xl border border-white/10 bg-white/5 sm:block"
          />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/95 ring-1 ring-white/20 backdrop-blur-xs">
                <CalendarDays className="h-3.5 w-3.5 text-brand-glow" />
                <span>{todayLabel} · Asia/Dhaka</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back, {greetingName}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D2EBE0]">
                {user.role === "ADMIN"
                  ? "Manage all your EezzyFashion order sheets, add custom fields, and control editor access from one workspace."
                  : "Open any of your assigned order sheets below to create, update, and confirm customer orders."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {user.role === "ADMIN" && (
                <>
                  <Button
                    variant="inverse"
                    size="lg"
                    onClick={() => {
                      setError(null);
                      setAddOpen(true);
                    }}
                    leftIcon={<Plus className="h-4 w-4 text-brand" />}
                  >
                    Create New Sheet
                  </Button>
                  <Link
                    href="/admin/sheets"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/25"
                  >
                    <Sparkles className="h-4 w-4 text-brand-glow" />
                    Manage Fields
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Vivid Summary Stat Cards (Real Data Only) */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Accessible Sheets"
            value={sheets.length}
            helper={
              user.role === "ADMIN"
                ? "Active sheets"
                : "Assigned to you"
            }
            icon={<Layers className="h-5 w-5" />}
            tone="brand"
          />
          <StatCard
            label="Total Orders"
            value={totalOrders.toLocaleString("en-BD")}
            helper="Across active sheets"
            icon={<ClipboardList className="h-5 w-5" />}
            tone="indigo"
          />
          <StatCard
            label="Access Role"
            value={user.role === "ADMIN" ? "Admin" : "Editor"}
            helper={
              user.role === "ADMIN"
                ? "Full sheet & user control"
                : "Assigned sheets only"
            }
            icon={<ShieldCheck className="h-5 w-5" />}
            tone={user.role === "ADMIN" ? "violet" : "sky"}
          />
        </section>

        {/* Sheets Directory Section */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <FileSpreadsheet className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-bold tracking-tight text-ink">
                  Your Order Sheets
                </h3>
                <p className="text-xs text-ink-muted">
                  Each sheet holds independent orders and custom attributes.
                </p>
              </div>
            </div>

            {sheets.length > 0 && (
              <div className="w-full sm:w-72">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sheets by name..."
                  aria-label="Search sheets"
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
            )}
          </div>

          {sheets.length === 0 ? (
            <EmptyState
              icon={<FileSpreadsheet className="h-7 w-7" />}
              title="No Order Sheets Yet"
              description={
                user.role === "ADMIN"
                  ? "Create your first sheet (for example, Sharee Orders or Wholesale Orders) to start tracking orders."
                  : "Ask an administrator to assign you access to at least one order sheet."
              }
              tone="brand"
              action={
                user.role === "ADMIN" ? (
                  <Button
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() => {
                      setError(null);
                      setAddOpen(true);
                    }}
                  >
                    Create First Sheet
                  </Button>
                ) : undefined
              }
            />
          ) : filteredSheets.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching sheets"
              description={`No order sheets matched "${query}". Try a different search term.`}
              tone="indigo"
              action={
                <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                  Clear Search
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSheets.map((sheet, idx) => {
                const accent = getAccentByIndex(idx);
                return (
                  <Link
                    key={sheet.id}
                    href={`/?sheetId=${sheet.id}`}
                    className={cn(
                      "group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/25",
                      accent.hoverBorder
                    )}
                  >
                    {/* Coloured Top Accent Stripe */}
                    <div
                      aria-hidden="true"
                      className={cn("h-1.5 w-full bg-gradient-to-r", accent.stripe)}
                    />

                    {/* Tinted Card Header */}
                    <div
                      className={cn(
                        "flex items-center justify-between gap-3 bg-gradient-to-br px-5 pt-5 pb-3",
                        accent.headerTint
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
                          accent.iconBg,
                          accent.iconText
                        )}
                      >
                        <Layers className="h-5 w-5" />
                      </div>

                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tabular-nums",
                          accent.pillBg,
                          accent.pillText,
                          accent.pillBorder
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", accent.dot)}
                        />
                        {sheet.orderCount.toLocaleString("en-BD")}{" "}
                        {sheet.orderCount === 1 ? "order" : "orders"}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="flex-1 px-5 pb-4">
                      <h4 className="text-[17px] font-bold tracking-tight text-ink transition-colors group-hover:text-brand-deep">
                        {sheet.name}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                        {sheet.description ||
                          "View, search, add, and confirm customer orders for this sheet."}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-line-soft bg-surface-tint/60 px-5 py-3 text-xs font-bold">
                      <span className={accent.actionText}>Open Orders</span>
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 group-hover:translate-x-0.5",
                          accent.pillBg,
                          accent.pillText,
                          accent.pillBorder
                        )}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Create New Sheet Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create New Sheet"
        description="Every new sheet automatically includes all default order fields."
        icon={<Layers className="h-4.5 w-4.5" />}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="create-sheet-form"
              size="sm"
              loading={creating}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Create Sheet
            </Button>
          </>
        }
      >
        <form id="create-sheet-form" onSubmit={handleCreateSheet} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-ink">
              {error}
            </div>
          )}

          <div>
            <FieldLabel htmlFor="sheet-name" required>
              Sheet Name
            </FieldLabel>
            <Input
              id="sheet-name"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Panjabi Orders"
            />
          </div>

          <div>
            <FieldLabel htmlFor="sheet-desc">Description</FieldLabel>
            <Textarea
              id="sheet-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description of what orders this sheet tracks"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line-soft bg-surface-tint p-3">
            <span className="mr-1 text-[11px] font-semibold text-ink-muted">
              Included:
            </span>
            <Badge variant="brand">Order ID</Badge>
            <Badge variant="emerald">Status</Badge>
            <Badge variant="sky">Customer</Badge>
            <Badge variant="indigo">Items</Badge>
            <Badge variant="amber">BDT Price</Badge>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
