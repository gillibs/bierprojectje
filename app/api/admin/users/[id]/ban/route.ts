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

    const { days } = await request.json();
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