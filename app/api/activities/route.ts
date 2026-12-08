import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { VOTES_NEEDED } from "@/lib/verification";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activities = await prisma.activity.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, username: true, avatar: true },
        },
        drink: true,
        likes: {
          select: { userId: true },
        },
      },
    });

    const logIds = activities.map((a) => a.drinkLogId).filter((id): id is string => !!id);
    const logs = await prisma.drinkLog.findMany({
      where: { id: { in: logIds } },
      select: {
        id: true,
        status: true,
        photoUrl: true,
        votes: { select: { userId: true, approve: true } },
      },
    });
    const logById = new Map(logs.map((l) => [l.id, l]));

    const result = activities.map((activity) => {
      const log = activity.drinkLogId ? logById.get(activity.drinkLogId) : undefined;
      const myVote = log?.votes.find((v) => v.userId === user.id);
      return {
        ...activity,
        // Drinks logged before photo proof existed count as approved
        status: log?.status ?? "APPROVED",
        photoUrl: log?.photoUrl ?? null,
        yesVotes: log ? log.votes.filter((v) => v.approve).length : 0,
        noVotes: log ? log.votes.filter((v) => !v.approve).length : 0,
        myVote: myVote ? myVote.approve : null,
      };
    });

    return NextResponse.json({
      currentUserId: user.id,
      isAdmin: user.role === "ADMIN",
      votesNeeded: VOTES_NEEDED,
      activities: result,
    });
  } catch (error) {
    console.error("Get activities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
