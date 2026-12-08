import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluateVotes, VOTES_NEEDED } from "@/lib/verification";

/** Vote whether a drink is real (approve: true) or fake (approve: false). */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (typeof body?.approve !== "boolean") {
      return NextResponse.json({ error: "approve must be true or false" }, { status: 400 });
    }

    const log = await prisma.drinkLog.findUnique({ where: { id } });
    if (!log) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }
    if (log.userId === user.id) {
      return NextResponse.json({ error: "You can't vote on your own drink" }, { status: 403 });
    }
    if (log.status !== "PENDING") {
      return NextResponse.json({ error: "Voting on this drink is closed" }, { status: 409 });
    }

    try {
      await prisma.vote.create({
        data: { drinkLogId: id, userId: user.id, approve: body.approve },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return NextResponse.json({ error: "You already voted on this drink" }, { status: 409 });
      }
      throw error;
    }

    await evaluateVotes(id);

    const [votes, updated] = await Promise.all([
      prisma.vote.findMany({ where: { drinkLogId: id }, select: { approve: true } }),
      prisma.drinkLog.findUnique({ where: { id }, select: { status: true } }),
    ]);

    return NextResponse.json({
      status: updated?.status ?? "PENDING",
      yesVotes: votes.filter((v) => v.approve).length,
      noVotes: votes.filter((v) => !v.approve).length,
      votesNeeded: VOTES_NEEDED,
      myVote: body.approve,
    });
  } catch (error) {
    console.error("Vote error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
