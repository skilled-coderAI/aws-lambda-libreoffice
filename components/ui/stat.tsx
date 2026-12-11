import * as React from "react";
import { cn } from "@/lib/utils";

/** A figure with its label and an optional change: `<Stat label="Revenue" value="$12,400" change="+8% this month" />`. */
export function Stat({ label, value, change, trend, icon }: { label: string; value: React.ReactNode; change?: string; trend?: "up" | "down"; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background p-5 shadow-sm">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {change ? <div className={cn("mt-1 text-xs", trend === "down" ? "text-danger" : "text-success")}>{change}</div> : null}
    </div>
  );
}

/** A friendly empty state with an optional action. */
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center gap-2 rounded-lg border border-dashed border-border p-10 text-center">
      <p className="font-medium">{title}</p>
      {description ? <p className="max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action}
    </div>
  );
}

/** A page's title row with its description and actions on the right. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex gap-2">{actions}</div> : null}
    </div>
  );
}

/** A small spinner for loading states. */
export function Spinner({ className }: { className?: string }) {
  return <span className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)} aria-label="Loading" />;
}
