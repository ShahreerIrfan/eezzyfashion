import * as React from "react";
import { cn } from "./cn";

export function FieldLabel({
  className,
  required,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-xs font-semibold tracking-wide text-ink-soft",
        className
      )}
      {...props}
    >
      {children}
      {required && <span className="ml-0.5 text-danger-solid">*</span>}
    </label>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, error, ...props }, ref) => {
    const input = (
      <input
        ref={ref}
        className={cn(
          "h-10 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle/75 shadow-[0_1px_2px_rgba(15,46,36,0.03)] transition-all duration-150 focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-surface-sunken/60 disabled:text-ink-muted",
          error
            ? "border-danger-solid focus:border-danger-solid focus:ring-danger-solid/20"
            : "border-line-strong hover:border-brand/45 focus:border-brand focus:ring-brand/15",
          Boolean(leftIcon) && "pl-10",
          className
        )}
        {...props}
      />
    );

    if (!leftIcon && !error) return input;

    return (
      <div className="w-full">
        <div className="relative">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle">
              {leftIcon}
            </span>
          )}
          {input}
        </div>
        {error && <p className="mt-1 text-xs font-medium text-danger-ink">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          className={cn(
            "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle/75 shadow-[0_1px_2px_rgba(15,46,36,0.03)] transition-all duration-150 focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-surface-sunken/60 disabled:text-ink-muted",
            error
              ? "border-danger-solid focus:border-danger-solid focus:ring-danger-solid/20"
              : "border-line-strong hover:border-brand/45 focus:border-brand focus:ring-brand/15",
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs font-medium text-danger-ink">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
