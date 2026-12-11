"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Tabs from a list of { id, label, content }. */
export function Tabs({ tabs, initial }: { tabs: { id: string; label: string; content: React.ReactNode }[]; initial?: string }) {
  const [active, setActive] = React.useState(initial ?? tabs[0]?.id);
  return (
    <div className="grid gap-4">
      <div role="tablist" className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium", active === t.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tabs.find((t) => t.id === active)?.content}</div>
    </div>
  );
}
