import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Delete all activity likes first (due to foreign key)
    await prisma.activityLike.deleteMany();

    // Delete all activities
    await prisma.activity.deleteMany();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete activities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}