import { prisma } from "./prisma";

const GENERAL_BADGES = [
  { name: "Beginner Drinker", description: "10 approved drinks. A modest start.", icon: "🍺", total: 10 },
  { name: "Beer Enjoyer", description: "50 approved drinks. Now we're talking.", icon: "🍻", total: 50 },
  { name: "Beer Legend", description: "100 approved drinks. The stuff of myths.", icon: "🏆", total: 100 },
] as const;

const FUNNEL_NAMES = ["funnel", "trechter"];

/**
 * Award badges based on APPROVED drinks only.
 * Covers the general badges above, "Funnel King" / "Shoe Warrior",
 * and the per-drink threshold badges created by the seed script.
 */
export async function checkAndAwardBadges(userId: string) {
  const [allDrinks, userBadges, drinkCounts, thresholdBadges] = await Promise.all([
    prisma.drink.findMany(),
    prisma.userBadge.findMany({ where: { userId }, include: { badge: true } }),
    prisma.drinkLog.groupBy({
      by: ["drinkId"],
      where: { userId, status: "APPROVED" },
      _count: { _all: true },
    }),
    prisma.badge.findMany({ where: { drinkId: { not: null }, threshold: { not: null } } }),
  ]);

  const owned = new Set(userBadges.map((ub) => ub.badgeId));
  const ownedNames = new Set(userBadges.map((ub) => ub.badge.name));
  const countFor = (drinkId: string | undefined) =>
    drinkId ? drinkCounts.find((d) => d.drinkId === drinkId)?._count._all ?? 0 : 0;

  const totalDrinks = drinkCounts.reduce((sum, d) => sum + d._count._all, 0);
  const funnel = allDrinks.find((d) => FUNNEL_NAMES.includes(d.name.toLowerCase()));
  const shoey = allDrinks.find((d) => d.name.toLowerCase() === "shoey");

  const named: { name: string; description: string; icon: string }[] = [];
  for (const b of GENERAL_BADGES) {
    if (totalDrinks >= b.total) named.push(b);
  }
  if (countFor(funnel?.id) >= 5) {
    named.push({ name: "Funnel King", description: "Completed 5 funnels.", icon: "🌀" });
  }
  if (countFor(shoey?.id) >= 1) {
    named.push({ name: "Shoe Warrior", description: "Completed your first shoey.", icon: "👟" });
  }

  for (const config of named) {
    if (ownedNames.has(config.name)) continue;
    const badge = await prisma.badge.upsert({
      where: { name: config.name },
      update: {},
      create: config,
    });
    if (owned.has(badge.id)) continue;
    await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
    owned.add(badge.id);
  }

  for (const badge of thresholdBadges) {
    if (owned.has(badge.id)) continue;
    if (countFor(badge.drinkId ?? undefined) >= (badge.threshold ?? Infinity)) {
      await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
      owned.add(badge.id);
    }
  }
}
