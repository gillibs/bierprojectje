import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { resolveDrinkLog } from "@/lib/verification";

/** Admin override: approve or reject a pending drink without waiting for votes. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (typeof body?.approve !== "boolean") {
      return NextResponse.json({ error: "approve must be true or false" }, { status: 400 });
    }

    const status = await resolveDrinkLog(id, body.approve);
    if (!status) {
      return NextResponse.json({ error: "This drink was already decided" }, { status: 409 });
    }
    return NextResponse.json({ status });
  } catch (error) {
    console.error("Resolve drink error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
