import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activityId = id;

    const existingLike = await prisma.activityLike.findUnique({
      where: {
        activityId_userId: {
          activityId,
          userId: user.id,
        },
      },
    });

    if (existingLike) {
      // Unlike
      await prisma.activityLike.delete({
        where: { id: existingLike.id },
      });
      return NextResponse.json({ liked: false });
    } else {
      // Like
      await prisma.activityLike.create({
        data: {
          activityId,
          userId: user.id,
        },
      });
      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error("Like activity error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}