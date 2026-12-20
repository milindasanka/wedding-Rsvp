import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const guest = await db.guest.findUnique({ where: { token } });
  if (!guest) {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired invitation link" },
      { status: 404 },
    );
  }
  // Mark as viewed (once)
  if (!guest.viewedAt) {
    await db.guest
      .update({ where: { id: guest.id }, data: { viewedAt: new Date() } })
      .catch(() => {});
  }
  return NextResponse.json({
    ok: true,
    guest: {
      id: guest.id,
      name: guest.name,
      details: guest.details,
      status: guest.status,
      plusOne: guest.plusOne,
      message: guest.message,
    },
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const guest = await db.guest.findUnique({ where: { token } });
  if (!guest) {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired invitation link" },
      { status: 404 },
    );
  }
  try {
    const body = await req.json();
    const status = String(body?.status || "").trim();
    if (!["attending", "declined"].includes(status)) {
      return NextResponse.json(
        { ok: false, error: "Invalid RSVP status" },
        { status: 400 },
      );
    }
    const plusOne = Math.max(0, Math.min(5, Number(body?.plusOne) || 0));
    const message =
      typeof body?.message === "string"
        ? body.message.trim().slice(0, 500)
        : null;

    const updated = await db.guest.update({
      where: { id: guest.id },
      data: { status, plusOne, message, respondedAt: new Date() },
    });

    return NextResponse.json({
      ok: true,
      guest: {
        id: updated.id,
        name: updated.name,
        status: updated.status,
        plusOne: updated.plusOne,
        message: updated.message,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to submit RSVP" },
      { status: 500 },
    );
  }
}
