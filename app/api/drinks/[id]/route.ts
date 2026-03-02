import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest, context: any) {
  const { params } = context;
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const updates = await request.json();

    const drink = await prisma.drink.update({
      where: { id },
      data: updates,
    });

    return NextResponse.json(drink);
  } catch (error) {
    console.error("Update drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}