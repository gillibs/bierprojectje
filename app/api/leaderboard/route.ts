import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        stats: true,
      },
      orderBy: {
        stats: {
          totalPoints: "desc",
        },
      },
    });

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      totalPoints: user.stats?.totalPoints || 0,
      streak: user.stats?.streak || 0,
    }));

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("Get leaderboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}