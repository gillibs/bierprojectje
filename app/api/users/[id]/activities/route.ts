import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const activities = await prisma.activity.findMany({
      where: { userId: id },
      include: { drink: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const logIds = activities.map((a) => a.drinkLogId).filter((x): x is string => !!x);
    const logs = await prisma.drinkLog.findMany({
      where: { id: { in: logIds } },
      select: { id: true, status: true },
    });
    const statusById = new Map(logs.map((l) => [l.id, l.status]));

    return NextResponse.json(
      activities.map((a) => ({
        ...a,
        status: (a.drinkLogId && statusById.get(a.drinkLogId)) || "APPROVED",
      }))
    );
  } catch (error) {
    console.error("Get user activities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
