"use client";

// Client-side helpers for storing / sending the admin bearer token.
// IMPORTANT: this module must NOT import from `auth.ts` (which uses
// `next/headers` and is server-only). Keep it fully standalone so it
// can be bundled into client components.

const ADMIN_TOKEN_STORAGE_KEY = "wedding_admin_token";

export function getStoredAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  } catch {
    /* ignore */
  }
}

export function clearStoredAdminToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

// Client-side fetch wrapper that injects the Authorization header
export async function adminFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getStoredAdminToken();
  const headers = new Headers(init.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers });
}

export { ADMIN_TOKEN_STORAGE_KEY };
