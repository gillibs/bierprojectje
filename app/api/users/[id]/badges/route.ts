import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const userBadges = await prisma.userBadge.findMany({
      where: { userId: id },
      include: { badge: true },
    });

    return NextResponse.json(userBadges);
  } catch (error) {
    console.error("Get user badges error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}