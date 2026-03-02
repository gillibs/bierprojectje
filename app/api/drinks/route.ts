import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const drinks = await prisma.drink.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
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

    const { name, emoji, points } = await request.json();

    if (!name || !emoji || points == null) {
      return NextResponse.json({ error: "Name, emoji, and points required" }, { status: 400 });
    }

    const drink = await prisma.drink.create({
      data: { name, emoji, points },
    });

    return NextResponse.json(drink);
  } catch (error) {
    console.error("Create drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}