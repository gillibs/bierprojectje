import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseDrinkInput } from "@/lib/drinks";
import { deletePhoto } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

/** Edit name, emoji, points or visibility. Point changes only apply to drinks logged from now on. */
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = parseDrinkInput(body, true);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const drink = await prisma.drink.update({ where: { id }, data: parsed.data });
    return NextResponse.json(drink);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json({ error: "A drink with this name already exists" }, { status: 409 });
      }
      if (error.code === "P2025") {
        return NextResponse.json({ error: "Drink not found" }, { status: 404 });
      }
    }
    console.error("Update drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * Delete a drink. Drinks that were already logged can't be deleted (that would wipe
 * people's history and points) — hide them instead.
 */
export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const drink = await prisma.drink.findUnique({
      where: { id },
      include: { _count: { select: { logs: true, activities: true } } },
    });
    if (!drink) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }
    if (drink._count.logs > 0 || drink._count.activities > 0) {
      return NextResponse.json(
        { error: `This drink was logged ${drink._count.logs} time(s). Hide it instead so nobody loses points.` },
        { status: 409 }
      );
    }

    const badges = await prisma.badge.findMany({ where: { drinkId: id }, select: { id: true } });
    await prisma.userBadge.deleteMany({ where: { badgeId: { in: badges.map((b) => b.id) } } });
    await prisma.badge.deleteMany({ where: { drinkId: id } });
    await prisma.drink.delete({ where: { id } });
    await deletePhoto(drink.imageUrl);
    await deletePhoto(drink.iconUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
