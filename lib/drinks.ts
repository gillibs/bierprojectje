/** Validation for drink fields coming from the admin panel. */
export type DrinkInput = { name?: unknown; emoji?: unknown; points?: unknown; active?: unknown };

export function parseDrinkInput(body: DrinkInput, partial: boolean) {
  const data: { name?: string; emoji?: string; points?: number; active?: boolean } = {};

  if (body.name !== undefined || !partial) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 40) return { error: "Name is required (max 40 characters)" };
    data.name = name;
  }
  if (body.emoji !== undefined || !partial) {
    const emoji = typeof body.emoji === "string" ? body.emoji.trim() : "";
    if (emoji.length > 16) return { error: "Emoji is too long" };
    data.emoji = emoji || "🍺";
  }
  if (body.points !== undefined || !partial) {
    const points = Number(body.points);
    if (!Number.isInteger(points) || points < 0 || points > 1000) {
      return { error: "Points must be a whole number between 0 and 1000" };
    }
    data.points = points;
  }
  if (body.active !== undefined) {
    if (typeof body.active !== "boolean") return { error: "active must be true or false" };
    data.active = body.active;
  }
  return { data };
}
