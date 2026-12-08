import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const totalDrinks = await prisma.drinkLog.count({ where: { status: "APPROVED" } });
    const totalUsers = await prisma.user.count();

    const popularDrink = await prisma.drinkLog.groupBy({
      by: ['drinkId'],
      where: { status: 'APPROVED' },
      _count: { drinkId: true },
      orderBy: { _count: { drinkId: 'desc' } },
      take: 1,
    });

    let popularDrinkData = null;
    if (popularDrink.length > 0) {
      const drink = await prisma.drink.findUnique({
        where: { id: popularDrink[0].drinkId },
      });
      if (drink) {
        popularDrinkData = {
          name: drink.name,
          emoji: drink.emoji,
          iconUrl: drink.iconUrl,
          count: popularDrink[0]._count.drinkId,
        };
      }
    }

    return NextResponse.json({
      totalDrinks,
      totalUsers,
      popularDrink: popularDrinkData,
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}