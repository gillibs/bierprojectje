/**
 * Shrink a photo in the browser before uploading.
 * Phone photos are often 3–10 MB; this turns them into a ~200–500 KB JPEG,
 * which uploads fast and stays under Vercel's request size limit.
 */
export async function compressImage(file: File, maxSize = 1600, quality = 0.8): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) return file;
    return new File([blob], "proof.jpg", { type: "image/jpeg" });
  } catch {
    // e.g. HEIC on a browser that can't decode it: send the original
    return file;
  }
}

/**
 * Prepare an icon that replaces an emoji: max 256px, saved as PNG so
 * transparent backgrounds stay transparent.
 */
export async function prepareIcon(file: File, maxSize = 256): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    return blob ? new File([blob], "icon.png", { type: "image/png" }) : file;
  } catch {
    return file;
  }
}
