/** Joins class names, skipping empty ones: cn("p-2", active && "bg-muted"). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function formatDate(value: string | number | Date): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

/** A short random id for new records. */
export function newId(prefix = ""): string {
  return prefix + Math.random().toString(36).slice(2, 10);
}
