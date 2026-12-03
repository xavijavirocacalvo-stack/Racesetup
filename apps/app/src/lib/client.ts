"use client";

export type ApiFail = { error: string; details?: Record<string, string[] | undefined> };

/** fetch JSON contra la API propia. Lanza ApiFail en errores. */
export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { error: (data as ApiFail).error ?? `Error ${res.status}`, details: (data as ApiFail).details } as ApiFail;
  return data as T;
}
