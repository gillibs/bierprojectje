import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

/**
 * Photo storage.
 * - On Vercel: Vercel Blob. Works with both kinds of Blob connection
 *   (BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID + Vercel OIDC) and with public or private stores.
 *   Private-store files are served through /api/blob/<path> (logged-in users only).
 * - Locally (no Blob configured): ./uploads, served through /api/photos/<file>.
 */

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // Vercel limits request bodies to ~4.5MB
export const ALLOWED_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const LOCAL_FILE_PATTERN = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;
export const PRIVATE_BLOB_PREFIX = "/api/blob/";

/** Read-write token, also when it was connected with a custom prefix (e.g. STORAGE_READ_WRITE_TOKEN). */
function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  const entry = Object.entries(process.env).find(
    ([key, value]) => key.endsWith("_READ_WRITE_TOKEN") && value?.startsWith("vercel_blob_")
  );
  return entry?.[1];
}

/** Store id for OIDC-based connections, also with a custom prefix. */
function blobStoreId(): string | undefined {
  if (process.env.BLOB_STORE_ID) return process.env.BLOB_STORE_ID;
  const entry = Object.entries(process.env).find(([key, value]) => key.endsWith("_STORE_ID") && value?.startsWith("store_"));
  return entry?.[1];
}

export function blobConfigured() {
  return Boolean(blobToken() || blobStoreId());
}

/** Options passed to every @vercel/blob call so custom env var names also work. */
export function blobAuth() {
  const token = blobToken();
  const storeId = blobStoreId();
  return {
    ...(token ? { token } : {}),
    ...(storeId ? { storeId } : {}),
  };
}

function isPrivateStoreError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /private/i.test(message);
}

export async function savePhoto(file: File, folder = "proofs"): Promise<string> {
  const ext = ALLOWED_PHOTO_TYPES[file.type];
  if (!ext) throw new Error("Unsupported image type");
  const fileName = `${randomUUID()}.${ext}`;

  if (blobConfigured()) {
    const { put } = await import("@vercel/blob");
    const pathname = `${folder}/${fileName}`;
    try {
      const blob = await put(pathname, file, { access: "public", contentType: file.type, ...blobAuth() });
      return blob.url;
    } catch (error) {
      if (!isPrivateStoreError(error)) throw error;
      // Private store: save privately and serve through our own (login-protected) route
      const blob = await put(pathname, file, { access: "private", contentType: file.type, ...blobAuth() });
      return `${PRIVATE_BLOB_PREFIX}${blob.pathname}`;
    }
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Photo storage is not connected. In Vercel: Storage → Blob → Connect to this project, then redeploy."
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
    } else if (blobConfigured()) {
      const { del } = await import("@vercel/blob");
      const target = url.startsWith(PRIVATE_BLOB_PREFIX) ? url.slice(PRIVATE_BLOB_PREFIX.length) : url;
      await del(target, blobAuth());
    }
  } catch (error) {
    console.error("Delete photo error:", error);
  }
}

/** Human-readable reason for a failed upload, shown to the admin. */
export function storageErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return `Could not save the image: ${message}`;
}
