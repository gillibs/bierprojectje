import { prisma } from "./prisma";

const BADGE_CONFIG = {
  BEGINNER_DRINKER: {
    name: "Beginner Drinker",
    description: "Logged 10 drinks. A modest start.",
    icon: "🍺"
  },
  BEER_ENJOYER: {
    name: "Beer Enjoyer",
    description: "Logged 50 drinks. Now we're talking.",
    icon: "🍻"
  },
  BEER_LEGEND: {
    name: "Beer Legend",
    description: "Logged 100 drinks. The stuff of myths.",
    icon: "🏆"
  },
  FUNNEL_KING: {
    name: "Funnel King",
    description: "Completed 5 Trechters.",
    icon: "🌀"
  },
  SHOE_WARRIOR: {
    name: "Shoe Warrior",
    description: "Completed your first Shoey.",
    icon: "👟"
  }
} as const;

export async function checkAndAwardBadges(userId: string) {
  const [stats, allDrinks, userBadges] = await Promise.all([
    prisma.userStats.findUnique({ where: { userId } }),
    prisma.drink.findMany(),
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true }
    })
  ]);

  if (!stats) return;

  const ownedNames = new Set(userBadges.map((ub) => ub.badge.name));

  const drinkCounts = await prisma.drinkLog.groupBy({
    by: ["drinkId"],
    where: { userId },
    _count: { _all: true }
  });

  const totalDrinks = drinkCounts.reduce((sum, d) => sum + d._count._all, 0);

  const trechter = allDrinks.find((d) => d.name.toLowerCase() === "trechter");
  const shoey = allDrinks.find((d) => d.name.toLowerCase() === "shoey");

  const trechterCount =
    trechter?.id &&
    drinkCounts.find((d) => d.drinkId === trechter.id)?._count._all;

  const shoeyCount =
    shoey?.id &&
    drinkCounts.find((d) => d.drinkId === shoey.id)?._count._all;

  const toCreate: { config: (typeof BADGE_CONFIG)[keyof typeof BADGE_CONFIG] }[] = [];

  if (totalDrinks >= 10 && !ownedNames.has(BADGE_CONFIG.BEGINNER_DRINKER.name)) {
    toCreate.push({ config: BADGE_CONFIG.BEGINNER_DRINKER });
  }
  if (totalDrinks >= 50 && !ownedNames.has(BADGE_CONFIG.BEER_ENJOYER.name)) {
    toCreate.push({ config: BADGE_CONFIG.BEER_ENJOYER });
  }
  if (totalDrinks >= 100 && !ownedNames.has(BADGE_CONFIG.BEER_LEGEND.name)) {
    toCreate.push({ config: BADGE_CONFIG.BEER_LEGEND });
  }
  if ((trechterCount ?? 0) >= 5 && !ownedNames.has(BADGE_CONFIG.FUNNEL_KING.name)) {
    toCreate.push({ config: BADGE_CONFIG.FUNNEL_KING });
  }
  if ((shoeyCount ?? 0) >= 1 && !ownedNames.has(BADGE_CONFIG.SHOE_WARRIOR.name)) {
    toCreate.push({ config: BADGE_CONFIG.SHOE_WARRIOR });
  }

  if (!toCreate.length) return;

  for (const { config } of toCreate) {
    let badge = await prisma.badge.findUnique({ where: { name: config.name } });
    if (!badge) {
      badge = await prisma.badge.create({
        data: {
          name: config.name,
          description: config.description,
          icon: config.icon
        }
      });
    }

    await prisma.userBadge.create({
      data: {
        userId,
        badgeId: badge.id
      }
    });
  }
}


