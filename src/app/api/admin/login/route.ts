import { NextRequest, NextResponse } from "next/server";
import { WEDDING } from "@/lib/constants";
import {
  createAdminToken,
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_TTL,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = String(body?.password || "");
    if (!password) {
      return NextResponse.json(
        { ok: false, error: "Password is required" },
        { status: 400 },
      );
    }
    if (password !== WEDDING.adminPassword) {
      return NextResponse.json(
        { ok: false, error: "Invalid password" },
        { status: 401 },
      );
    }
    const token = await createAdminToken();
    const res = NextResponse.json({ ok: true, token });
    // Still set the cookie for same-origin contexts; the bearer token
    // in localStorage is the primary mechanism for iframe/preview windows.
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(ADMIN_COOKIE_TTL / 1000),
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Server error" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
