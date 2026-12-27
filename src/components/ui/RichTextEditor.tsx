"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  RemoveFormatting,
  Underline,
} from "lucide-react";
import { cn } from "@/components/ui";

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

function normalizeEmptyHtml(html: string): string {
  const stripped = html
    .replace(/<br\s*\/?>/gi, "")
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/<div>\s*<\/div>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return stripped.length === 0 ? "" : html;
}

export function stripHtmlTags(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

const TOOLBAR_ACTIONS = [
  { label: "Bold", icon: Bold, command: "bold" },
  { label: "Italic", icon: Italic, command: "italic" },
  { label: "Underline", icon: Underline, command: "underline" },
  { label: "Heading", icon: Heading3, command: "formatBlock", arg: "H3" },
  { label: "Bullet List", icon: List, command: "insertUnorderedList" },
  { label: "Numbered List", icon: ListOrdered, command: "insertOrderedList" },
  { label: "Insert Link", icon: Link2, command: "createLink" },
  { label: "Clear Formatting", icon: RemoveFormatting, command: "clear" },
] as const;

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = "Write a detailed product description...",
  minHeightClass = "min-h-[160px]",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEmpty, setIsEmpty] = useState(() => normalizeEmptyHtml(value) === "");

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value || "";
      setIsEmpty(normalizeEmptyHtml(value) === "");
    }
  }, [value]);

  function emitChange() {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerHTML;
    const normalized = normalizeEmptyHtml(raw);
    setIsEmpty(normalized === "");
    onChange(normalized);
  }

  function exec(command: string, arg?: string) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    emitChange();
  }

  function handleToolbarAction(command: string, arg?: string) {
    if (command === "createLink") {
      const url = window.prompt("Enter link URL (https://...):");
      if (!url) return;
      const safeUrl = url.trim();
      if (!/^https?:\/\//i.test(safeUrl)) return;
      exec("createLink", safeUrl);
      return;
    }
    if (command === "clear") {
      exec("removeFormat");
      exec("formatBlock", "P");
      return;
    }
    exec(command, arg);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line-control bg-surface transition focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15">
      {/* Toolbar */}
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="flex flex-wrap items-center gap-1 border-b border-line bg-surface-tint px-3 py-2"
      >
        {TOOLBAR_ACTIONS.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.label}
              type="button"
              title={btn.label}
              aria-label={btn.label}
              onMouseDown={(e) => {
                // Keep selection inside contentEditable
                e.preventDefault();
                handleToolbarAction(btn.command, "arg" in btn ? btn.arg : undefined);
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
            </button>
          );
        })}
      </div>

      {/* Editable Area */}
      <div className="relative">
        {isEmpty && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-3 text-sm text-ink-subtle"
          >
            {placeholder}
          </div>
        )}
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Product description"
          onInput={emitChange}
          onBlur={emitChange}
          className={cn(
            "w-full px-4 py-3 text-sm leading-relaxed text-ink focus:outline-none [&_a]:text-brand [&_a]:underline [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-bold [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5",
            minHeightClass
          )}
        />
      </div>
    </div>
  );
}
