import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (user.id === id) {
      return NextResponse.json({ error: "You can't ban yourself" }, { status: 400 });
    }

    const { days } = await request.json().catch(() => ({ days: 1 }));
    if (!Number.isFinite(days) || days <= 0 || days > 365) {
      return NextResponse.json({ error: "Days must be between 1 and 365" }, { status: 400 });
    }
    const bannedUntil = new Date();
    bannedUntil.setDate(bannedUntil.getDate() + days);

    await prisma.user.update({
      where: { id },
      data: { bannedUntil },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Ban user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}