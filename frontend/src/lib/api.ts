// One place for the API contract. Every backend response uses the same
// envelope: { success, message, data, meta?, error? }.

export interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PageMeta;
  error?: { code: string; fields?: Record<string, string> };
}

export interface PageMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

const TOKEN_KEY = "builtech.token";

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<Envelope<T>> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`/api/v1${path}`, { ...init, headers });
  let body: Envelope<T> | null = null;
  try {
    body = (await res.json()) as Envelope<T>;
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok || !body?.success) {
    if (res.status === 401) tokenStore.clear();
    throw new ApiError(body?.message ?? `Permintaan gagal (${res.status}).`, res.status, body?.error?.code);
  }
  return body;
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, payload?: unknown) =>
  api<T>(path, { method: "POST", body: payload ? JSON.stringify(payload) : undefined });
export const put = <T>(path: string, payload?: unknown) =>
  api<T>(path, { method: "PUT", body: payload ? JSON.stringify(payload) : undefined });
export const del = <T>(path: string) => api<T>(path, { method: "DELETE" });

export function qs(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
