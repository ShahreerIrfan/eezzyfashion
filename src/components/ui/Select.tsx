import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => {
    return (
      <div className="w-full">
        <div className="relative">
          <select
            ref={ref}
            className={cn(
              "h-10 w-full cursor-pointer appearance-none rounded-xl border bg-surface pl-3.5 pr-9 text-sm font-medium text-ink shadow-[0_1px_2px_rgba(15,46,36,0.03)] transition-all duration-150 focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-surface-sunken/60 disabled:text-ink-muted",
              error
                ? "border-danger-solid focus:border-danger-solid focus:ring-danger-solid/20"
                : "border-line-strong hover:border-brand/45 focus:border-brand focus:ring-brand/15",
              className
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          />
        </div>
        {error && <p className="mt-1 text-xs font-medium text-danger-ink">{error}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";
