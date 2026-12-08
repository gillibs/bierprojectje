import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { blobAuth } from "@/lib/storage";

const ALLOWED = /^(proofs|drinks|icons)\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

/** Serves images from a private Vercel Blob store to logged-in users. */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = path.join("/");

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!ALLOWED.test(pathname)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { get } = await import("@vercel/blob");
    const result = await get(pathname, { access: "private", ...blobAuth() });
    if (!result || result.statusCode !== 200) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Get blob error:", error);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
