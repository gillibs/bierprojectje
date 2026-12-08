import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES, savePhoto, storageErrorMessage } from "@/lib/storage";

/**
 * Log a drink. A photo is required; the drink starts as PENDING and only
 * earns points once friends approve it (see /api/drinks/log/[id]/vote).
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json({ error: "Send the drink as a form with a photo" }, { status: 400 });
    }

    const drinkId = form.get("drinkId");
    const photo = form.get("photo");

    if (typeof drinkId !== "string" || !drinkId) {
      return NextResponse.json({ error: "Drink ID required" }, { status: 400 });
    }
    if (!(photo instanceof File) || photo.size === 0) {
      return NextResponse.json({ error: "A photo is required as proof" }, { status: 400 });
    }
    if (!ALLOWED_PHOTO_TYPES[photo.type]) {
      return NextResponse.json({ error: "Photo must be a JPG, PNG or WebP image" }, { status: 400 });
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return NextResponse.json({ error: "Photo is too large (max 4 MB)" }, { status: 413 });
    }

    const drink = await prisma.drink.findUnique({ where: { id: drinkId } });
    if (!drink || !drink.active) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }

    let photoUrl: string;
    try {
      photoUrl = await savePhoto(photo);
    } catch (error) {
      console.error("Save photo error:", error);
      return NextResponse.json({ error: storageErrorMessage(error) }, { status: 500 });
    }

    const log = await prisma.drinkLog.create({
      data: {
        userId: user.id,
        drinkId,
        points: drink.points,
        status: "PENDING",
        photoUrl,
      },
    });

    await prisma.activity.create({
      data: {
        userId: user.id,
        drinkId,
        points: drink.points,
        drinkLogId: log.id,
      },
    });

    return NextResponse.json({ success: true, status: "PENDING" });
  } catch (error) {
    console.error("Log drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
