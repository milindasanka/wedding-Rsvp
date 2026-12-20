import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { WEDDING, generateToken } from "@/lib/constants";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  const guests = await db.guest.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ ok: true, guests });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const details = String(body?.details || "").trim() || null;

    // if (!name || !email) {
    //   return NextResponse.json(
    //     { ok: false, error: "Name and email are required" },
    //     { status: 400 },
    //   );
    // }
    // Basic email sanity check
    // if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    //   return NextResponse.json(
    //     { ok: false, error: "Invalid email format" },
    //     { status: 400 },
    //   );
    // }

    // Generate a unique token (retry on collision)
    let token = generateToken();
    let attempts = 0;
    while (await db.guest.findUnique({ where: { token } })) {
      token = generateToken();
      attempts++;
      if (attempts > 10) break;
    }

    const guest = await db.guest.create({
      data: { name, email, details, token },
    });

    // Build the shareable RSVP link
    const origin = WEDDING.rsvpLinkBase || new URL(req.url).origin;
    const link = `${origin}/?token=${guest.token}`;

    return NextResponse.json({ ok: true, guest, link });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: "Failed to create guest" },
      { status: 500 },
    );
  }
}
