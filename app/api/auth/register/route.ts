import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setAuthCookie } from "@/lib/auth";
import { registrationOpen, validatePassword, validateUsername } from "@/lib/users";

export async function POST(request: NextRequest) {
  try {
    if (!registrationOpen()) {
      return NextResponse.json({ error: "Sign-up is closed. Ask the admin for an account." }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const username = validateUsername(body.username);
    if (typeof username !== "string") return NextResponse.json(username, { status: 400 });
    const password = validatePassword(body.password);
    if (typeof password !== "string") return NextResponse.json(password, { status: 400 });

    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ error: "Username already taken" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { username, passwordHash } });
    await prisma.userStats.create({ data: { userId: user.id } });

    await setAuthCookie({
      userId: user.id,
      username: user.username,
      role: user.role as "USER" | "ADMIN",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
