import { prisma } from "./prisma";

function dayOnly(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Add points for an approved drink and update the streak.
 * `drankAt` is when the drink was logged (not when it was approved),
 * so a drink approved the next morning still counts for the right day.
 */
export async function updateStatsForDrink(userId: string, points: number, drankAt: Date = new Date()) {
  const drinkDay = dayOnly(drankAt);
  const existing = await prisma.userStats.findUnique({ where: { userId } });

  if (!existing) {
    await prisma.userStats.create({
      data: { userId, totalPoints: points, streak: 1, longestStreak: 1, lastDrinkDate: drinkDay },
    });
    return;
  }

  let streak = existing.streak;
  let lastDrinkDate = existing.lastDrinkDate;

  if (!existing.lastDrinkDate) {
    streak = 1;
    lastDrinkDate = drinkDay;
  } else {
    const last = dayOnly(existing.lastDrinkDate);
    const diffDays = Math.round((drinkDay.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak = existing.streak + 1;
      lastDrinkDate = drinkDay;
    } else if (diffDays > 1) {
      streak = 1;
      lastDrinkDate = drinkDay;
    } else if (diffDays === 0 && existing.streak === 0) {
      streak = 1;
    }
    // diffDays <= 0: same day or an older drink approved late -> streak unchanged
  }

  await prisma.userStats.update({
    where: { userId },
    data: {
      totalPoints: { increment: points },
      streak,
      longestStreak: Math.max(existing.longestStreak, streak),
      lastDrinkDate,
    },
  });
}
