import jwt from "jsonwebtoken";
import { cookies, headers } from "next/headers";
import { prisma } from "./prisma";

const JWT_COOKIE_NAME = "bierlegends_token";
const JWT_EXPIRES_DAYS = 7;

export type JWTPayload = {
  userId: string;
  username: string;
  role: "USER" | "ADMIN";
};

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: `${JWT_EXPIRES_DAYS}d` });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JWTPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  let token: string | undefined | null;

  if (cookieStore && typeof (cookieStore as any).get === "function") {
    token = (cookieStore as any).get(JWT_COOKIE_NAME)?.value;
  } else {
    const cookieHeader = headers().get("cookie") || "";
    const match = cookieHeader
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${JWT_COOKIE_NAME}=`));
    token = match ? match.split("=")[1] : null;
  }
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      stats: true
    }
  });

  if (!user) return null;
  if (user.bannedUntil && user.bannedUntil > new Date()) {
    return null;
  }

  return user;
}

export async function setAuthCookie(payload: JWTPayload) {
  const token = signToken(payload);
  const cookieStore = await cookies();
  if (cookieStore && typeof (cookieStore as any).set === "function") {
    (cookieStore as any).set(JWT_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: JWT_EXPIRES_DAYS * 24 * 60 * 60
    });
    return;
  }
  // Fallback: nothing to do server-side if cookie API isn't available
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  if (cookieStore && typeof (cookieStore as any).delete === "function") {
    (cookieStore as any).delete(JWT_COOKIE_NAME);
  }
}

