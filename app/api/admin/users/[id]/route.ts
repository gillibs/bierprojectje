import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT, validatePassword, validateUsername } from "@/lib/users";

/**
 * Admin edits an account. Body may contain any of:
 * { username, password, role: "USER" | "ADMIN", unban: true }
 */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const data: { username?: string; passwordHash?: string; role?: string; bannedUntil?: null } = {};

    if (body.username !== undefined) {
      const username = validateUsername(body.username);
      if (typeof username !== "string") return NextResponse.json(username, { status: 400 });
      if (username !== target.username) {
        const taken = await prisma.user.findUnique({ where: { username } });
        if (taken) return NextResponse.json({ error: "Username already taken" }, { status: 409 });
      }
      data.username = username;
    }

    if (body.password !== undefined) {
      const password = validatePassword(body.password);
      if (typeof password !== "string") return NextResponse.json(password, { status: 400 });
      data.passwordHash = await bcrypt.hash(password, 10);
    }

    if (body.role !== undefined) {
      if (body.role !== "USER" && body.role !== "ADMIN") {
        return NextResponse.json({ error: "Role must be USER or ADMIN" }, { status: 400 });
      }
      if (target.role === "ADMIN" && body.role === "USER") {
        if (target.id === admin.id) {
          return NextResponse.json({ error: "You can't remove your own admin rights" }, { status: 400 });
        }
        const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
        if (adminCount <= 1) {
          return NextResponse.json({ error: "There must be at least one admin" }, { status: 400 });
        }
      }
      data.role = body.role;
    }

    if (body.unban === true) {
      data.bannedUntil = null;
    }

    const user = await prisma.user.update({ where: { id }, data, select: PUBLIC_USER_SELECT });
    return NextResponse.json(user);
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
