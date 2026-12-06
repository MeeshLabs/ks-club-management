import type { Me } from "../types/auth";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: { message?: string; code?: string } | null,
  ) {
    super(body?.message ?? `Request failed (${status})`);
  }
}

/** fetch wrapper: sends the session cookie and the header the API requires on changes. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { "x-requested-with": "ks-web" };
  if (init.body !== undefined) headers["content-type"] = "application/json";

  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    credentials: "include",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export type { Me } from "../types/auth";
