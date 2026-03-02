import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.userStats.update({
      where: { userId: id },
      data: {
        totalPoints: 0,
        streak: 0,
        longestStreak: 0,
        lastDrinkDate: null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reset points error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}