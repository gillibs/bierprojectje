import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Save the button order. Body: { ids: string[] } in the new order. */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const ids = body?.ids;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string")) {
      return NextResponse.json({ error: "ids must be a list of drink ids" }, { status: 400 });
    }

    await prisma.$transaction(
      ids.map((id: string, index: number) =>
        prisma.drink.update({ where: { id }, data: { order: index + 1 } })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reorder drinks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
