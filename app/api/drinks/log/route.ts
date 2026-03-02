import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { drinkId } = await request.json();

    if (!drinkId) {
      return NextResponse.json({ error: "Drink ID required" }, { status: 400 });
    }

    const drink = await prisma.drink.findUnique({
      where: { id: drinkId },
    });

    if (!drink || !drink.active) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }

    // Create drink log
    await prisma.drinkLog.create({
      data: {
        userId: user.id,
        drinkId,
        points: drink.points,
      },
    });

    // Create activity
    await prisma.activity.create({
      data: {
        userId: user.id,
        drinkId,
        points: drink.points,
      },
    });

    // Update user stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastDrink = user.stats?.lastDrinkDate;
    const isNewDay = !lastDrink || lastDrink < today;

    await prisma.userStats.upsert({
      where: { userId: user.id },
      update: {
        totalPoints: { increment: drink.points },
        streak: isNewDay ? { increment: 1 } : undefined,
        longestStreak: isNewDay && (user.stats?.streak || 0) + 1 > (user.stats?.longestStreak || 0)
          ? (user.stats?.streak || 0) + 1
          : undefined,
        lastDrinkDate: new Date(),
      },
      create: {
        userId: user.id,
        totalPoints: drink.points,
        streak: 1,
        longestStreak: 1,
        lastDrinkDate: new Date(),
      },
    });

    // Check for badges
    await checkAndAwardBadges(user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Log drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function checkAndAwardBadges(userId: string) {
  const stats = await prisma.userStats.findUnique({
    where: { userId },
  });

  if (!stats) return;

  const badges = await prisma.badge.findMany();

  for (const badge of badges) {
    const hasBadge = await prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });

    if (hasBadge) continue;

    let shouldAward = false;

    if (badge.name === "Beginner Drinker" && stats.totalPoints >= 10) {
      shouldAward = true;
    } else if (badge.name === "Beer Enjoyer" && stats.totalPoints >= 50) {
      shouldAward = true;
    } else if (badge.name === "Beer Legend" && stats.totalPoints >= 100) {
      shouldAward = true;
    } else if (badge.name === "Funnel King") {
      const trechterLogs = await prisma.drinkLog.count({
        where: {
          userId,
          drink: { name: "Trechter" },
        },
      });
      if (trechterLogs >= 5) shouldAward = true;
    } else if (badge.name === "Shoe Warrior") {
      const shoeyLogs = await prisma.drinkLog.count({
        where: {
          userId,
          drink: { name: "Shoey" },
        },
      });
      if (shoeyLogs >= 1) shouldAward = true;
    }

    if (shouldAward) {
      await prisma.userBadge.create({
        data: {
          userId,
          badgeId: badge.id,
        },
      });
    }
  }
}