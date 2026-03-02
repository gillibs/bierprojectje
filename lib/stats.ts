import { prisma } from "./prisma";

export async function updateStatsForDrink(userId: string, drinkId: string, points: number) {
  const today = new Date();
  const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const existing = await prisma.userStats.findUnique({ where: { userId } });

  let streak = 1;
  let longestStreak = 1;
  let totalPoints = points;
  let lastDrinkDate: Date | null = todayDateOnly;

  if (existing) {
    totalPoints = existing.totalPoints + points;
    longestStreak = existing.longestStreak;

    if (existing.lastDrinkDate) {
      const last = new Date(
        existing.lastDrinkDate.getFullYear(),
        existing.lastDrinkDate.getMonth(),
        existing.lastDrinkDate.getDate()
      );
      const diffDays = Math.floor((todayDateOnly.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        streak = existing.streak;
      } else if (diffDays === 1) {
        streak = existing.streak + 1;
      } else {
        streak = 1;
      }
    } else {
      streak = 1;
    }

    if (streak > longestStreak) {
      longestStreak = streak;
    }

    await prisma.userStats.update({
      where: { userId },
      data: {
        totalPoints,
        streak,
        longestStreak,
        lastDrinkDate: todayDateOnly
      }
    });
  } else {
    await prisma.userStats.create({
      data: {
        userId,
        totalPoints,
        streak,
        longestStreak,
        lastDrinkDate: todayDateOnly
      }
    });
  }
}

