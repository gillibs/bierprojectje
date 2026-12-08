/** Shared rules for usernames and passwords. */
export function validateUsername(value: unknown): string | { error: string } {
  const username = typeof value === "string" ? value.trim() : "";
  if (username.length < 3 || username.length > 24) {
    return { error: "Username must be 3–24 characters" };
  }
  return username;
}

export function validatePassword(value: unknown): string | { error: string } {
  const password = typeof value === "string" ? value : "";
  if (password.length < 6 || password.length > 100) {
    return { error: "Password must be at least 6 characters" };
  }
  return password;
}

/** Public sign-up is off unless ALLOW_REGISTRATION=true is set. Admins add people instead. */
export function registrationOpen() {
  return process.env.ALLOW_REGISTRATION === "true";
}

/** Fields that are safe to send to the browser (never the password hash). */
export const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  avatar: true,
  role: true,
  createdAt: true,
  bannedUntil: true,
  stats: true,
} as const;
