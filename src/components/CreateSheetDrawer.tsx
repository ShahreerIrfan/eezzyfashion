"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Lock, Plus } from "lucide-react";
import { Drawer, Button, FieldLabel, Textarea, cn, getSheetAccent } from "@/components/ui";

export interface CreatedSheetResult {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder?: number;
  isArchived?: boolean;
}

interface CreateSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated: (sheet: CreatedSheetResult) => void;
}

const DEFAULT_SHEET_FIELDS = [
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

const NAME_MAX = 80;
const DESC_MAX = 300;

export function CreateSheetDrawer({
  open,
  onClose,
  onCreated,
}: CreateSheetDrawerProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus the first field once drawer mounts
    const id = requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  function handleClose() {
    if (submitting) return;
    setFieldError(null);
    setApiError(null);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName) {
      setFieldError("Enter a sheet name.");
      nameInputRef.current?.focus();
      return;
    }
    if (trimmedName.length > NAME_MAX) {
      setFieldError(`Sheet name must be ${NAME_MAX} characters or fewer.`);
      nameInputRef.current?.focus();
      return;
    }
    if (trimmedDesc.length > DESC_MAX) {
      setApiError(`Description must be ${DESC_MAX} characters or fewer.`);
      return;
    }

    setFieldError(null);
    setApiError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          description: trimmedDesc || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApiError(data.error || "Could not create sheet. Please try again.");
        return;
      }

      const created: CreatedSheetResult = data.sheet;
      setName("");
      setDescription("");
      onCreated(created);
      onClose();
    } catch {
      setApiError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const previewName = name.trim() || "Untitled sheet";
  const previewDesc =
    description.trim() || "No description provided.";
  const previewAccent = getSheetAccent(previewName);

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      title="New order sheet"
      description="Create an independent workspace for a group of orders."
      widthClass="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="shared-create-sheet-form"
            variant="primary"
            size="md"
            loading={submitting}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            {submitting ? "Creating..." : "Create sheet"}
          </Button>
        </div>
      }
    >
      <form
        id="shared-create-sheet-form"
        onSubmit={handleSubmit}
        className="space-y-6"
        noValidate
      >
        {apiError && (
          <div
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-ink"
          >
            {apiError}
          </div>
        )}

        {/* Sheet Name */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <FieldLabel htmlFor="create-sheet-name" required className="mb-0">
              Sheet name
            </FieldLabel>
            <span
              className={cn(
                "text-[11px] tabular-nums",
                name.length > NAME_MAX ? "font-semibold text-danger-ink" : "text-ink-subtle"
              )}
            >
              {name.length}/{NAME_MAX}
            </span>
          </div>
          <input
            ref={nameInputRef}
            id="create-sheet-name"
            type="text"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder="e.g. Panjabi Orders"
            aria-invalid={Boolean(fieldError)}
            className={cn(
              "h-12 w-full rounded-lg border bg-surface px-4 text-base font-medium text-ink placeholder:font-normal placeholder:text-ink-subtle/75 transition focus:outline-none focus:ring-2",
              fieldError
                ? "border-danger-solid focus:border-danger-solid focus:ring-danger-solid/20"
                : "border-line-strong hover:border-brand/50 focus:border-brand focus:ring-brand/20"
            )}
          />
          {fieldError ? (
            <p className="mt-1.5 text-xs font-medium text-danger-ink">
              {fieldError}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-ink-muted">
              Shown in the sidebar sheet list and order headers.
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <FieldLabel htmlFor="create-sheet-desc" className="mb-0">
              Description
            </FieldLabel>
            <span
              className={cn(
                "text-[11px] tabular-nums",
                description.length > DESC_MAX ? "font-semibold text-danger-ink" : "text-ink-subtle"
              )}
            >
              {description.length}/{DESC_MAX}
            </span>
          </div>
          <Textarea
            id="create-sheet-desc"
            rows={3}
            maxLength={DESC_MAX}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What kind of orders belong here? (optional)"
          />
        </div>

        {/* Live List Preview */}
        <div className="border-t border-line-soft pt-5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Preview in sheet list
          </p>
          <div className="flex items-start gap-3 rounded-lg border border-line bg-surface-tint px-3.5 py-3">
            <span
              aria-hidden="true"
              className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", previewAccent.dot)}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={cn(
                    "truncate text-sm font-semibold",
                    name.trim() ? "text-ink" : "text-ink-subtle"
                  )}
                >
                  {previewName}
                </p>
                <span className="shrink-0 text-[11px] tabular-nums text-ink-muted">
                  0 orders
                </span>
              </div>
              <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                {previewDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Default fields note */}
        <div className="rounded-lg border border-line-soft bg-surface-tint/70 px-4 py-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            <Lock className="h-3.5 w-3.5 text-ink-subtle" />
            <span>Included default fields</span>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            {DEFAULT_SHEET_FIELDS.join(" · ")}. You can add custom fields right after creating this sheet.
          </p>
        </div>
      </form>
    </Drawer>
  );
}
