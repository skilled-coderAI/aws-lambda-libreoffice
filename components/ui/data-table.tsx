"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Button } from "./button";

export interface Column<T> {
  key: string;
  header: string;
  /** What the cell shows; the row's value at `key` when left out. */
  cell?: (row: T) => React.ReactNode;
  /** The value to sort and search by; the row's value at `key` when left out. */
  value?: (row: T) => string | number;
  sortable?: boolean;
  className?: string;
}

/**
 * A table with search, sorting and pages, all in the browser. `rows` are plain objects; `actions` renders a last
 * cell per row (edit / delete buttons). Filters beyond search go in `toolbar`.
 */
export function DataTable<T extends { id: string }>({
  rows,
  columns,
  pageSize = 10,
  searchPlaceholder = "Search…",
  toolbar,
  actions,
  empty = "Nothing here yet.",
}: {
  rows: T[];
  columns: Column<T>[];
  pageSize?: number;
  searchPlaceholder?: string;
  toolbar?: React.ReactNode;
  actions?: (row: T) => React.ReactNode;
  empty?: string;
}) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = React.useState(0);
  const valueOf = (row: T, column: Column<T>) => (column.value ? column.value(row) : ((row as Record<string, unknown>)[column.key] as string | number) ?? "");

  const shown = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q ? rows.filter((row) => columns.some((c) => String(valueOf(row, c)).toLowerCase().includes(q))) : rows;
    if (sort) {
      const column = columns.find((c) => c.key === sort.key);
      if (column) list = [...list].sort((a, b) => (valueOf(a, column) > valueOf(b, column) ? sort.dir : -sort.dir));
    }
    return list;
  }, [rows, columns, query, sort]);
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = shown.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder={searchPlaceholder} value={query} onChange={(e) => (setQuery(e.target.value), setPage(0))} />
        </div>
        {toolbar}
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={cn("px-4 py-2.5 font-medium", c.className)}>
                  {c.sortable ? (
                    <button
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 }))}
                    >
                      {c.header}
                      {sort?.key === c.key ? sort.dir === 1 ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" /> : null}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
              {actions ? <th className="px-4 py-2.5" /> : null}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-10 text-center text-muted-foreground">
                  {empty}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id} className="border-t border-border hover:bg-muted/30">
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-4 py-2.5", c.className)}>
                      {c.cell ? c.cell(row) : String(valueOf(row, c))}
                    </td>
                  ))}
                  {actions ? <td className="px-4 py-2.5 text-right">{actions(row)}</td> : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 ? (
        <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
          <span>
            Page {current + 1} of {pages}
          </span>
          <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
