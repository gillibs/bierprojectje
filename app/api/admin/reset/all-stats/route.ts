import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deletePhoto } from "@/lib/storage";

export async function POST() {
	try {
		const user = await getCurrentUser();
		if (!user || user.role !== "ADMIN") {
			return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
		}

		// Reset user stats
		await prisma.userStats.updateMany({
			data: {
				totalPoints: 0,
				streak: 0,
				longestStreak: 0,
				lastDrinkDate: null,
			},
		});

		// Delete activity likes, activities, drink logs and badges
		await prisma.activityLike.deleteMany();
		await prisma.activity.deleteMany();
		const photos = await prisma.drinkLog.findMany({
			where: { photoUrl: { not: null } },
			select: { photoUrl: true },
		});
		await prisma.vote.deleteMany();
		await prisma.drinkLog.deleteMany();
		await Promise.all(photos.map((p) => deletePhoto(p.photoUrl)));
		await prisma.userBadge.deleteMany();

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Reset all-stats error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}

