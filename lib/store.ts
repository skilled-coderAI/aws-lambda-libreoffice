import { newId } from "./utils";

/**
 * An in-memory collection with seed data, kept on globalThis so it survives hot reloads. The app's data lives here
 * unless the request names a database: create one collection per resource in lib/data.ts and use it from API routes
 * and server components.
 */
export interface Collection<T extends { id: string }> {
  list(): T[];
  get(id: string): T | undefined;
  create(input: Omit<T, "id">): T;
  update(id: string, patch: Partial<Omit<T, "id">>): T | undefined;
  remove(id: string): boolean;
}

export function collection<T extends { id: string }>(name: string, seed: T[]): Collection<T> {
  const store = globalThis as unknown as { __collections?: Record<string, Map<string, unknown>> };
  store.__collections ??= {};
  if (!store.__collections[name]) store.__collections[name] = new Map(seed.map((item) => [item.id, item]));
  const items = store.__collections[name] as Map<string, T>;
  return {
    list: () => Array.from(items.values()),
    get: (id) => items.get(id),
    create: (input) => {
      const item = { ...input, id: newId() } as T;
      items.set(item.id, item);
      return item;
    },
    update: (id, patch) => {
      const current = items.get(id);
      if (!current) return undefined;
      const next = { ...current, ...patch, id } as T;
      items.set(id, next);
      return next;
    },
    remove: (id) => items.delete(id),
  };
}
