import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES, deletePhoto, savePhoto, storageErrorMessage } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

/**
 * ?kind=photo (default) -> picture that fills the whole drink button (imageUrl)
 * ?kind=icon            -> small PNG shown instead of the emoji everywhere (iconUrl)
 */
function fieldFor(request: NextRequest): "imageUrl" | "iconUrl" {
  return request.nextUrl.searchParams.get("kind") === "icon" ? "iconUrl" : "imageUrl";
}

/** Upload or replace the button photo or icon. */
export async function POST(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const field = fieldFor(request);
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const drink = await prisma.drink.findUnique({ where: { id } });
    if (!drink) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }

    const form = await request.formData().catch(() => null);
    const image = form?.get("image");
    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json({ error: "Choose an image" }, { status: 400 });
    }
    if (!ALLOWED_PHOTO_TYPES[image.type]) {
      return NextResponse.json({ error: "Image must be a PNG, JPG or WebP" }, { status: 400 });
    }
    if (image.size > MAX_PHOTO_BYTES) {
      return NextResponse.json({ error: "Image is too large (max 4 MB)" }, { status: 413 });
    }

    let url: string;
    try {
      url = await savePhoto(image, field === "iconUrl" ? "icons" : "drinks");
    } catch (error) {
      console.error("Save drink image error:", error);
      return NextResponse.json({ error: storageErrorMessage(error) }, { status: 500 });
    }
    const updated = await prisma.drink.update({ where: { id }, data: { [field]: url } });
    await deletePhoto(drink[field]);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Upload drink image error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Remove the button photo or icon. */
export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const field = fieldFor(request);
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const drink = await prisma.drink.findUnique({ where: { id } });
    if (!drink) {
      return NextResponse.json({ error: "Drink not found" }, { status: 404 });
    }

    const updated = await prisma.drink.update({ where: { id }, data: { [field]: null } });
    await deletePhoto(drink[field]);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Remove drink image error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
