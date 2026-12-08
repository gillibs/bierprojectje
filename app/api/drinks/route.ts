import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseDrinkInput } from "@/lib/drinks";

/** Active drinks for the drink buttons. Admins can pass ?all=1 to also get hidden drinks. */
export async function GET(request: NextRequest) {
  try {
    const all = request.nextUrl.searchParams.get("all") === "1";
    if (all) {
      const user = await getCurrentUser();
      if (!user || user.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      const drinks = await prisma.drink.findMany({
        orderBy: [{ order: "asc" }, { name: "asc" }],
        include: { _count: { select: { logs: true } } },
      });
      return NextResponse.json(
        drinks.map(({ _count, ...d }) => ({ ...d, logCount: _count.logs }))
      );
    }

    const drinks = await prisma.drink.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });
    return NextResponse.json(drinks);
  } catch (error) {
    console.error("Get drinks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = parseDrinkInput(body, false);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const last = await prisma.drink.findFirst({ orderBy: { order: "desc" } });
    const drink = await prisma.drink.create({
      data: {
        name: parsed.data.name!,
        emoji: parsed.data.emoji!,
        points: parsed.data.points!,
        order: (last?.order ?? 0) + 1,
      },
    });

    return NextResponse.json(drink);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "A drink with this name already exists" }, { status: 409 });
    }
    console.error("Create drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
