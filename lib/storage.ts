import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

/**
 * Photo storage.
 * - On Vercel (or whenever BLOB_READ_WRITE_TOKEN is set) photos go to Vercel Blob.
 * - Locally they are saved in ./uploads and served through /api/photos/[file].
 */

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // Vercel limits request bodies to ~4.5MB
export const ALLOWED_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const LOCAL_FILE_PATTERN = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

export async function savePhoto(file: File, folder = "proofs"): Promise<string> {
  const ext = ALLOWED_PHOTO_TYPES[file.type];
  if (!ext) throw new Error("Unsupported image type");
  const fileName = `${randomUUID()}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${folder}/${fileName}`, file, {
      access: "public",
      contentType: file.type,
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Photo storage is not configured. Connect a Vercel Blob store to this project (it sets BLOB_READ_WRITE_TOKEN)."
    );
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, fileName), bytes);
  return `/api/photos/${fileName}`;
}

export async function deletePhoto(url: string | null | undefined) {
  if (!url) return;
  try {
    if (url.startsWith("/api/photos/")) {
      const name = url.slice("/api/photos/".length);
      if (LOCAL_FILE_PATTERN.test(name)) {
        await fs.unlink(path.join(LOCAL_UPLOAD_DIR, name));
      }
    } else if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(url);
    }
  } catch (error) {
    console.error("Delete photo error:", error);
  }
}
