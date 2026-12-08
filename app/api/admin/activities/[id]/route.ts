import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deletePhoto } from "@/lib/storage";

/**
 * Admin removes one feed item. If the drink was already approved,
 * its points are taken off the user's total again.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const activity = await prisma.activity.findUnique({ where: { id } });
    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    const log = activity.drinkLogId
      ? await prisma.drinkLog.findUnique({ where: { id: activity.drinkLogId } })
      : null;

    let pointsRemoved = 0;
    await prisma.$transaction(async (tx) => {
      await tx.activityLike.deleteMany({ where: { activityId: id } });
      await tx.activity.delete({ where: { id } });

      if (log) {
        if (log.status === "APPROVED") {
          const stats = await tx.userStats.findUnique({ where: { userId: log.userId } });
          if (stats) {
            pointsRemoved = Math.min(log.points, stats.totalPoints);
            await tx.userStats.update({
              where: { userId: log.userId },
              data: { totalPoints: stats.totalPoints - pointsRemoved },
            });
          }
        }
        await tx.vote.deleteMany({ where: { drinkLogId: log.id } });
        await tx.drinkLog.delete({ where: { id: log.id } });
      }
    });

    await deletePhoto(log?.photoUrl);

    return NextResponse.json({ success: true, pointsRemoved });
  } catch (error) {
    console.error("Delete activity error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
