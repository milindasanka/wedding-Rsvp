import { cookies, headers } from "next/headers";
import { WEDDING } from "./constants";

const TOKEN_NAME = "wedding_admin_token";
const TOKEN_TTL = 1000 * 60 * 60 * 8; // 8 hours

// Simple HMAC-style token using Web Crypto API
// Format: base64url(payload).base64url(signature)
async function sign(payload: object): Promise<string> {
  const enc = new TextEncoder();
  const data = JSON.stringify({ ...payload, exp: Date.now() + TOKEN_TTL });
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(WEDDING.adminTokenSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const b64 = (buf: ArrayBuffer) =>
    btoa(String.fromCharCode(...new Uint8Array(buf)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  return `${btoa(data).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}.${b64(sig)}`;
}

async function verify(token: string): Promise<boolean> {
  try {
    const [payloadB64, sigB64] = token.split(".");
    if (!payloadB64 || !sigB64) return false;
    const payload = JSON.parse(
      atob(payloadB64.replace(/-/g, "+").replace(/_/g, "/")),
    );
    if (!payload.exp || payload.exp < Date.now()) return false;
    if (payload.role !== "admin") return false;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(WEDDING.adminTokenSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const sigBuf = Uint8Array.from(
      atob(sigB64.replace(/-/g, "+").replace(/_/g, "/")),
      (c) => c.charCodeAt(0),
    );
    const payloadStr = JSON.stringify(payload);
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuf,
      enc.encode(payloadStr),
    );
    return ok;
  } catch {
    return false;
  }
}

export async function createAdminToken(): Promise<string> {
  return sign({ role: "admin" });
}

// Reads the admin token from EITHER:
//   1. Authorization: Bearer <token> header (preferred — works in iframes/preview)
//   2. wedding_admin_token cookie (fallback for same-origin contexts)
export async function isAdmin(): Promise<boolean> {
  const hdrs = await headers();
  const authHeader = hdrs.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token && (await verify(token))) return true;
  }
  const store = await cookies();
  const cookieToken = store.get(TOKEN_NAME)?.value;
  if (cookieToken && (await verify(cookieToken))) return true;
  return false;
}

export const ADMIN_COOKIE_NAME = TOKEN_NAME;
export const ADMIN_COOKIE_TTL = TOKEN_TTL;
export const ADMIN_TOKEN_STORAGE_KEY = TOKEN_NAME;
