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
  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    credentials: "include",
    headers: { "content-type": "application/json", "x-requested-with": "ks-web" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export interface Me {
  id: string;
  displayName: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
  profileCompleted: boolean;
  memberId: string | null;
}
