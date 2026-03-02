import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const activities = await prisma.activity.findMany({
      where: { userId: id },
      include: { drink: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Get user activities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}